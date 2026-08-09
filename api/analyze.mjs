const prompt = `Analyze this 2D floor plan. Return JSON only with id, name, building {width,height}, rooms [{id,type,name,bounds:{x,y,width,height},confidence}], doors and windows [{id,type,position:{x,y},width,roomIds,exterior}], furniture. Use meters and only room types: living, bedroom, kitchen, bathroom, dining, hallway, study, utility.`

export default async function handler(request, response) {
  if (request.method !== 'POST') return response.status(405).json({ error: 'Method not allowed' })
  if (!process.env.GEMINI_API_KEY) return response.status(503).json({ error: 'Gemini is not configured' })
  const { mimeType, data } = request.body || {}
  if (!['image/png', 'image/jpeg'].includes(mimeType) || typeof data !== 'string' || data.length > 14_000_000) return response.status(400).json({ error: 'Invalid plan image' })
  try {
    const gemini = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data } }] }], generationConfig: { responseMimeType: 'application/json', temperature: .1 } }), signal: AbortSignal.timeout(28000) })
    if (!gemini.ok) return response.status(502).json({ error: 'Gemini analysis failed' })
    const json = await gemini.json(), text = json.candidates?.[0]?.content?.parts?.[0]?.text
    if (!text) return response.status(422).json({ error: 'Gemini returned no scene' })
    return response.status(200).json(JSON.parse(text))
  } catch { return response.status(504).json({ error: 'Analysis timed out' }) }
}
