import { ZodError } from 'zod'
import { sceneGraphSchema, type SceneGraph } from '../types/sceneGraph'
import { modernApartment } from '../data/demos'
export type AnalysisState = 'missing-key' | 'timeout' | 'malformed' | 'unavailable'
export type AnalyzeResult = { scene: SceneGraph; mode: 'ai' | 'demo'; notice?: string; state?: AnalysisState }
const fallback = (notice: string, state: AnalysisState): AnalyzeResult => ({ scene: { ...modernApartment, name: 'Uploaded plan — demo interpretation', source: 'demo' }, mode: 'demo', notice, state })
export const normalizeScene = (input: unknown) => sceneGraphSchema.parse(input)

// The browser sends the image only to a same-origin serverless endpoint; GEMINI_API_KEY remains server-side.
export async function analyzePlan(file: File, request = fetch): Promise<AnalyzeResult> {
  if (!['image/png', 'image/jpeg'].includes(file.type)) throw new Error('Please upload a PNG or JPEG floor-plan image.')
  if (file.size > 10 * 1024 * 1024) throw new Error('This image is larger than 10 MB. Choose a smaller image.')
  const endpoint = import.meta.env.VITE_PLAN_ANALYZER_URL
  if (!endpoint) return fallback('AI analysis unavailable. Try Demo Mode or configure the Gemini serverless endpoint.', 'missing-key')
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const binary = new Uint8Array(await file.arrayBuffer()); let text = ''
      for (let offset = 0; offset < binary.length; offset += 0x8000) text += String.fromCharCode(...binary.subarray(offset, offset + 0x8000))
      const data = btoa(text)
      const response = await request(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mimeType: file.type, data }), signal: AbortSignal.timeout(30000) })
      if (!response.ok) throw new Error(response.status === 408 ? 'timeout' : 'unavailable')
      return { scene: normalizeScene({ ...(await response.json()), source: 'ai' }), mode: 'ai' }
    } catch (error) {
      if (attempt === 1) {
        if (error instanceof ZodError || error instanceof SyntaxError) return fallback('Unable to interpret the generated floor plan. Please try again.', 'malformed')
        if (error instanceof DOMException && error.name === 'TimeoutError') return fallback('Analysis timed out. Retry or continue in Demo Mode.', 'timeout')
        return fallback('AI analysis unavailable. Try Demo Mode or retry.', 'unavailable')
      }
    }
  }
  return fallback('AI analysis unavailable. Try Demo Mode or retry.', 'unavailable')
}
