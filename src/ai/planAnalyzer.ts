import { ZodError } from 'zod'
import { sceneGraphSchema, type SceneGraph } from '../types/sceneGraph'

export type AnalysisState = 'missing-key' | 'timeout' | 'malformed' | 'unavailable'
export type AnalyzeResult =
  | { status: 'success'; scene: SceneGraph; mode: 'ai' }
  | { status: 'error'; state: AnalysisState; message: string; retryable: boolean }

type ApiResponse = { success: boolean; plan?: unknown; error?: { code?: string; message?: string } }

const failResult = (state: AnalysisState, message: string, retryable = true): AnalyzeResult => ({
  status: 'error',
  state,
  message,
  retryable,
})

const transient = (status: number) => status === 408 || status === 429 || status >= 500
export const normalizeScene = (input: unknown) => sceneGraphSchema.parse(input)

const localAnalysisCache = new Map<string, SceneGraph>()

async function prepareImagePayload(file: File): Promise<{ mimeType: 'image/png' | 'image/jpeg'; data: string }> {
  let targetBlob: Blob = file
  let mimeType: 'image/png' | 'image/jpeg' = file.type === 'image/png' ? 'image/png' : 'image/jpeg'

  // Compress large images (> 1.4 MiB) on an offscreen canvas so base64 JSON stays safely within Vercel's 4.5 MB limit
  if (
    file.size > 1.4 * 1024 * 1024 &&
    typeof createImageBitmap === 'function' &&
    typeof document !== 'undefined'
  ) {
    try {
      const bitmap = await createImageBitmap(file)
      const maxDim = 1600
      const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height))
      const w = Math.max(1, Math.round(bitmap.width * scale))
      const h = Math.max(1, Math.round(bitmap.height * scale))
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(bitmap, 0, 0, w, h)
        const compressed = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, 'image/jpeg', 0.85),
        )
        if (compressed && compressed.size < file.size) {
          targetBlob = compressed
          mimeType = 'image/jpeg'
        }
      }
      bitmap.close()
    } catch {
      // Fall back to original file bytes if canvas compression is unavailable
    }
  }

  const binary = new Uint8Array(await targetBlob.arrayBuffer())
  let text = ''
  for (let offset = 0; offset < binary.length; offset += 0x8000) {
    text += String.fromCharCode(...binary.subarray(offset, offset + 0x8000))
  }
  return { mimeType, data: btoa(text) }
}

async function hashPayload(mimeType: string, data: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle?.digest) {
    const bytes = new TextEncoder().encode(`${mimeType}:${data}`)
    const digest = await crypto.subtle.digest('SHA-256', bytes)
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  return `${mimeType}:${data.length}:${data}`
}

// This endpoint is same-origin in production; GEMINI_API_KEY remains server-side.
export async function analyzePlan(file: File, request = fetch): Promise<AnalyzeResult> {
  if (!['image/png', 'image/jpeg'].includes(file.type)) {
    return failResult('unavailable', 'Please upload a PNG or JPEG floor-plan image.', false)
  }
  if (!file.size) return failResult('unavailable', 'This image is empty.', false)
  if (file.size > 10 * 1024 * 1024) return failResult('unavailable', 'Choose an image under 10 MiB.', false)
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file)
      bitmap.close()
    } catch {
      return failResult('unavailable', 'This image could not be decoded. Choose another PNG or JPEG.', false)
    }
  }

  const { mimeType, data } = await prepareImagePayload(file)
  const cacheKey = await hashPayload(mimeType, data)
  if (request === fetch && localAnalysisCache.has(cacheKey)) {
    return { status: 'success', scene: localAnalysisCache.get(cacheKey)!, mode: 'ai' }
  }

  const endpoint = import.meta.env.VITE_PLAN_ANALYZER_URL || '/api/analyze'
  const body = JSON.stringify({ mimeType, data })

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await request(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        signal: AbortSignal.timeout(30000),
      })
      const payload = (await response.json()) as ApiResponse
      if (response.ok && payload.success) {
        const scene = normalizeScene({ ...(payload.plan as object), source: 'ai' })
        if (request === fetch) localAnalysisCache.set(cacheKey, scene)
        return { status: 'success', scene, mode: 'ai' }
      }
      if (payload.error?.code === 'MISSING_API_KEY') {
        return failResult(
          'missing-key',
          payload.error.message || 'Live vision AI is not configured on this server (GEMINI_API_KEY missing). Use Demo Mode to explore the workspace.',
          false,
        )
      }
      if (response.status === 408 || payload.error?.code === 'ANALYSIS_TIMEOUT') {
        return failResult('timeout', 'Analysis timed out before a valid scene graph was returned. Retry or load Demo Mode.', true)
      }
      if (payload.error?.code === 'INVALID_AI_RESPONSE') {
        return failResult('malformed', 'Unable to interpret the generated floor plan structure. Please try a clearer image.', false)
      }
      if (!transient(response.status)) {
        return failResult('unavailable', payload.error?.message || 'Unable to analyze this floor plan.', false)
      }
      if (attempt === 0) continue
      return failResult('unavailable', payload.error?.message || 'AI analysis service is temporarily unavailable. Retry or load Demo Mode.', true)
    } catch (error) {
      if (error instanceof ZodError || error instanceof SyntaxError) {
        return failResult('malformed', 'The analyzer response was malformed or incomplete. Please try another floor plan.', false)
      }
      if (error instanceof DOMException && error.name === 'TimeoutError') {
        return failResult('timeout', 'Analysis timed out before a valid scene graph was returned. Retry or load Demo Mode.', true)
      }
      if (attempt === 1) {
        return failResult('unavailable', 'AI analysis service is unreachable right now. Retry or load Demo Mode.', true)
      }
    }
  }
  return failResult('unavailable', 'AI analysis service is unreachable right now. Retry or load Demo Mode.', true)
}
