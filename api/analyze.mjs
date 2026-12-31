const prompt = `Inspect the uploaded 2D architectural floor plan image carefully and extract ONLY what is visibly drawn and labeled in THIS specific image.

Strict grounding rules:
1. Read every visible title, room label, and dimension text verbatim. Do NOT invent a residential apartment or bedrooms if the image depicts an office, studio, café, classroom, or other layout.
2. Preserve the exact building width and height in meters if labeled (e.g. "12m x 6m" -> width: 12, height: 6). If unlabeled, estimate proportional meters from the visible room layout and set lower confidence (0.5).
3. Preserve each room's visible name, relative position (x, y from top-left 0,0), width, height, and closest room type from: living, bedroom, kitchen, bathroom, dining, hallway, study, utility (use "study" for offices/studios/meeting rooms, "kitchen" for pantries/bars, "bathroom" for washrooms/restrooms).
4. Ensure all room bounds are non-overlapping and fit strictly inside building { width, height }.
5. Only include doors, windows, and furniture that are visibly drawn or clearly implied by the labeled space; do not fabricate extra rooms.

Return valid JSON only (no markdown) matching:
{
  "id": "short-kebab-case-id",
  "name": "exact or descriptive title from image",
  "building": { "width": number, "height": number },
  "rooms": [{ "id": "string", "type": "living|bedroom|kitchen|bathroom|dining|hallway|study|utility", "name": "string", "bounds": { "x": number, "y": number, "width": number, "height": number }, "confidence": number }],
  "doors": [{ "id": "string", "type": "door", "position": { "x": number, "y": number }, "width": number, "roomIds": ["string"], "exterior": boolean }],
  "windows": [{ "id": "string", "type": "window", "position": { "x": number, "y": number }, "width": number, "roomIds": ["string"], "exterior": true }],
  "furniture": [{ "id": "string", "type": "string", "roomId": "string", "bounds": { "x": number, "y": number, "width": number, "height": number } }]
}`

const fail = (response, status, code, message) =>
  response.status(status).json({ success: false, error: { code, message } })

const transientUpstream = (status) => status === 408 || status >= 500

// Per-instance concurrency guard (no cross-visitor plan caching)
let activeRequests = 0
const MAX_CONCURRENT = 4
let cachedModel = null

async function resolveFlashModel(apiKey, exclude = []) {
  if (process.env.GEMINI_MODEL && !exclude.includes(process.env.GEMINI_MODEL)) {
    return process.env.GEMINI_MODEL
  }
  if (cachedModel && !exclude.includes(cachedModel)) return cachedModel
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`, {
      signal: AbortSignal.timeout(4000),
    })
    if (res.ok) {
      const data = await res.json()
      const names = (data.models || [])
        .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
        .map((m) => String(m.name || '').replace(/^models\//, ''))
      const flashModels = names.filter(
        (n) =>
          n.includes('flash') &&
          !n.includes('audio') &&
          !n.includes('tts') &&
          !n.includes('thinking') &&
          !exclude.includes(n),
      )
      const preferred = [
        'gemini-3.1-flash-lite',
        'gemini-2.5-flash-lite',
        'gemini-flash-lite-latest',
        'gemini-3.5-flash',
        'gemini-flash-latest',
      ]
      const found = preferred.find((p) => flashModels.includes(p)) || flashModels[0]
      if (found) {
        cachedModel = found
        return found
      }
    }
  } catch {
    // fall back below
  }
  return exclude.includes('gemini-3.5-flash') ? 'gemini-2.5-flash-lite' : 'gemini-3.5-flash'
}

function extractJsonText(raw) {
  const trimmed = raw.trim()
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i)
  return fenced ? fenced[1].trim() : trimmed
}

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    return fail(response, 405, 'METHOD_NOT_ALLOWED', 'Only POST requests are supported.')
  }
  if (!process.env.GEMINI_API_KEY) {
    return fail(response, 503, 'MISSING_API_KEY', 'Live vision AI is not configured on this server (GEMINI_API_KEY missing).')
  }

  const { mimeType, data } = request.body || {}
  if (
    !['image/png', 'image/jpeg'].includes(mimeType) ||
    typeof data !== 'string' ||
    !data.length ||
    data.length > 6_000_000
  ) {
    return fail(response, 400, 'INVALID_REQUEST', 'Upload a valid PNG or JPEG floor plan under 4 MB.')
  }

  if (activeRequests >= MAX_CONCURRENT) {
    return fail(response, 429, 'RATE_LIMITED', 'Analysis is busy right now. Please wait a moment and retry.')
  }

  let model = await resolveFlashModel(process.env.GEMINI_API_KEY)
  activeRequests += 1

  try {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const generationConfig = {
        responseMimeType: 'application/json',
        temperature: 0.1,
        ...(model.includes('2.5') || model.includes('gemini-3') ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
      }
      try {
        const gemini = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data } }] }],
              generationConfig,
            }),
            signal: AbortSignal.timeout(22000),
          },
        )

        if (!gemini.ok) {
          console.error('planmind_analyze_upstream_error', {
            status: gemini.status,
            model,
            attempt,
          })
          if (gemini.status === 429) {
            return fail(response, 429, 'RATE_LIMITED', 'AI quota limit reached. Please retry shortly or use Demo Mode.')
          }
          if (gemini.status === 401 || gemini.status === 403) {
            return fail(response, 503, 'AI_UNAVAILABLE', 'Live AI credentials could not be verified on this server. Use Demo Mode or contact the site owner.')
          }
          if (gemini.status === 404 || (transientUpstream(gemini.status) && attempt === 0)) {
            const failedModel = model
            cachedModel = null
            if (attempt === 0) {
              model = await resolveFlashModel(process.env.GEMINI_API_KEY, [failedModel])
              continue
            }
            return fail(response, 503, 'AI_UNAVAILABLE', 'Plan analysis is temporarily unavailable.')
          }
          return fail(response, gemini.status === 408 ? 408 : 503, 'AI_UNAVAILABLE', 'Plan analysis is temporarily unavailable.')
        }

        const json = await gemini.json()
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text
        if (!text) {
          console.error('planmind_analyze_empty_candidate', { model })
          return fail(response, 502, 'INVALID_AI_RESPONSE', 'Unable to interpret the generated floor plan.')
        }

        try {
          const parsed = JSON.parse(extractJsonText(text))
          return response.status(200).json({ success: true, plan: parsed })
        } catch {
          console.error('planmind_analyze_json_parse_error', { model })
          return fail(response, 502, 'INVALID_AI_RESPONSE', 'Unable to interpret the generated floor plan.')
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === 'TimeoutError') {
          console.error('planmind_analyze_timeout', { model, attempt })
          return fail(response, 408, 'ANALYSIS_TIMEOUT', 'Analysis timed out. Please retry.')
        }
        console.error('planmind_analyze_network_error', { model, attempt })
        if (attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 350))
          continue
        }
        return fail(response, 503, 'AI_UNAVAILABLE', 'Plan analysis is temporarily unavailable.')
      }
    }
    return fail(response, 503, 'AI_UNAVAILABLE', 'Configured vision model is unavailable. Use Demo Mode or retry later.')
  } finally {
    activeRequests = Math.max(0, activeRequests - 1)
  }
}
