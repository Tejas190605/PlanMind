const prompt = `Analyze this 2D floor plan. Return JSON only with id, name, building {width,height}, rooms [{id,type,name,bounds:{x,y,width,height},confidence}], doors and windows [{id,type,position:{x,y},width,roomIds,exterior}], furniture. Use meters and only room types: living, bedroom, kitchen, bathroom, dining, hallway, study, utility.`
const fail = (response, status, code, message) => response.status(status).json({ success: false, error: { code, message } })
const transient = (status) => status === 408 || status === 429 || status >= 500

export default async function handler(request, response) {
  if (request.method !== 'POST') return fail(response, 405, 'METHOD_NOT_ALLOWED', 'Only POST requests are supported.')
  if (!process.env.GEMINI_API_KEY) return fail(response, 503, 'MISSING_API_KEY', 'Live vision AI is not configured on this server (GEMINI_API_KEY missing).')
  const { mimeType, data } = request.body || {}
  if (!['image/png', 'image/jpeg'].includes(mimeType) || typeof data !== 'string' || !data.length || data.length > 14_000_000) return fail(response, 400, 'INVALID_REQUEST', 'Upload a valid PNG or JPEG floor plan under 10 MB.')
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const gemini = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data } }] }], generationConfig: { responseMimeType: 'application/json', temperature: .1 } }), signal: AbortSignal.timeout(28000) })
      if (!gemini.ok) {
        if (transient(gemini.status) && attempt === 0) { await new Promise((resolve) => setTimeout(resolve, 350)); continue }
        if (gemini.status === 429) return fail(response, 429, 'RATE_LIMITED', 'Analysis is busy. Please retry shortly.')
        if (gemini.status === 401 || gemini.status === 403) return fail(response, 503, 'AI_UNAVAILABLE', 'Plan analysis is temporarily unavailable.')
        return fail(response, gemini.status === 408 ? 408 : 503, 'AI_UNAVAILABLE', 'Plan analysis is temporarily unavailable.')
      }
      const json = await gemini.json(), text = json.candidates?.[0]?.content?.parts?.[0]?.text
      if (!text) return fail(response, 502, 'INVALID_AI_RESPONSE', 'Unable to interpret the generated floor plan.')
      try { return response.status(200).json({ success: true, plan: JSON.parse(text) }) } catch { return fail(response, 502, 'INVALID_AI_RESPONSE', 'Unable to interpret the generated floor plan.') }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'TimeoutError') return fail(response, 408, 'ANALYSIS_TIMEOUT', 'Analysis timed out. Please retry.')
      if (attempt === 0) { await new Promise((resolve) => setTimeout(resolve, 350)); continue }
      return fail(response, 503, 'AI_UNAVAILABLE', 'Plan analysis is temporarily unavailable.')
    }
  }
  return fail(response, 503, 'AI_UNAVAILABLE', 'Plan analysis is temporarily unavailable.')
}
