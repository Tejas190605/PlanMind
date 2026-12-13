import { ZodError } from 'zod'
import { sceneGraphSchema, type SceneGraph } from '../types/sceneGraph'
import { modernApartment } from '../data/demos'
export type AnalysisState = 'missing-key' | 'timeout' | 'malformed' | 'unavailable'
export type AnalyzeResult = { scene: SceneGraph; mode: 'ai' | 'demo'; notice?: string; state?: AnalysisState }
type ApiResponse = { success: boolean; plan?: unknown; error?: { code?: string; message?: string } }
const fallback = (notice: string, state: AnalysisState): AnalyzeResult => ({ scene: { ...modernApartment, name: 'Uploaded plan — demo interpretation', source: 'demo' }, mode: 'demo', notice, state })
const transient = (status: number) => status === 408 || status === 429 || status >= 500
export const normalizeScene = (input: unknown) => sceneGraphSchema.parse(input)

// This endpoint is same-origin in production; GEMINI_API_KEY remains server-side.
export async function analyzePlan(file: File, request = fetch): Promise<AnalyzeResult> {
  if (!['image/png', 'image/jpeg'].includes(file.type)) throw new Error('Please upload a PNG or JPEG floor-plan image.')
  if (file.size === 0) throw new Error('This image is empty.')
  if (file.size > 3 * 1024 * 1024) throw new Error('Choose an image under 3 MiB.')
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file)
      bitmap.close()
    } catch {
      throw new Error('This image could not be decoded. Choose another PNG or JPEG.')
    }
  }
  const endpoint = import.meta.env.VITE_PLAN_ANALYZER_URL || '/api/analyze'
  const binary = new Uint8Array(await file.arrayBuffer()); let text = ''
  for (let offset = 0; offset < binary.length; offset += 0x8000) text += String.fromCharCode(...binary.subarray(offset, offset + 0x8000))
  const body = JSON.stringify({ mimeType: file.type, data: btoa(text) })
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await request(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, signal: AbortSignal.timeout(30000) })
      const payload = await response.json() as ApiResponse
      if (response.ok && payload.success) return { scene: normalizeScene({ ...payload.plan as object, source: 'ai' }), mode: 'ai' }
      if (response.status === 408 || payload.error?.code === 'ANALYSIS_TIMEOUT') return fallback('Analysis timed out. Retry or continue in Demo Mode.', 'timeout')
      if (payload.error?.code === 'INVALID_AI_RESPONSE') return fallback('Unable to interpret the generated floor plan. Please try again.', 'malformed')
      if (!transient(response.status)) return fallback(payload.error?.message || 'Unable to analyze this floor plan.', 'unavailable')
      if (attempt === 0) continue
      return fallback(payload.error?.message || 'AI analysis unavailable. Try Demo Mode or retry.', 'unavailable')
    } catch (error) {
      if (error instanceof ZodError || error instanceof SyntaxError) return fallback('Unable to interpret the generated floor plan. Please try again.', 'malformed')
      if (error instanceof DOMException && error.name === 'TimeoutError') return fallback('Analysis timed out. Retry or continue in Demo Mode.', 'timeout')
      if (attempt === 1) return fallback('AI analysis unavailable. Try Demo Mode or retry.', 'unavailable')
    }
  }
  return fallback('AI analysis unavailable. Try Demo Mode or retry.', 'unavailable')
}
