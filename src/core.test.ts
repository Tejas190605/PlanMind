import { describe, expect, it } from 'vitest'
import { modernApartment, compactHome } from './data/demos'
import { validateScene } from './geometry/guardian'
import { area, dna, lightScore, metrics } from './intelligence/metrics'
import { analyzePlan, normalizeScene } from './ai/planAnalyzer'
import { answerPlanQuestion, buildPlanContext } from './intelligence/planChat'

describe('scene graph', () => {
  it('accepts both validated demo scenes', () => {
    expect(normalizeScene(modernApartment).id).toBe('modern-apartment')
    expect(normalizeScene(compactHome).id).toBe('compact-home')
  })
  it('rejects impossible building dimensions and empty room sets', () => {
    expect(() => normalizeScene({ ...modernApartment, building: { width: -1, height: 2 } })).toThrow()
    expect(() => normalizeScene({ ...modernApartment, rooms: [] })).toThrow()
  })
})
describe('geometry guardian', () => { it('validates both demos', () => { expect(validateScene(modernApartment).valid).toBe(true); expect(validateScene(compactHome).valid).toBe(true) }); it('detects overlap and broken openings', () => { const scene = structuredClone(modernApartment); scene.rooms[1].bounds = { ...scene.rooms[0].bounds }; scene.doors[0].roomIds = ['missing']; const result = validateScene(scene); expect(result.errors.join()).toMatch(/overlaps/); expect(result.errors.join()).toMatch(/broken room/) }); it('warns when furniture exceeds its room', () => { const scene = structuredClone(modernApartment); scene.furniture[0].bounds.x = -1; expect(validateScene(scene).warnings.join()).toMatch(/placement/) }) })
describe('intelligence', () => { it('calculates area and bounded score values', () => { expect(area(modernApartment.rooms[0])).toBe(34); const summary = metrics(modernApartment); expect(summary.utilization).toBeGreaterThan(0); expect(summary.averageLight).toBeGreaterThan(0); expect(Object.values(dna(modernApartment).values).every((value) => Number.isInteger(value) && value >= 0 && value <= 100)).toBe(true) }); it('handles missing windows and furniture deterministically', () => { const scene = structuredClone(modernApartment); scene.windows = []; scene.furniture = []; expect(lightScore(scene, scene.rooms[0])).toBe(0); expect(metrics(scene).averageLight).toBe(0); expect(metrics(scene).utilization).toBe(68) }) })
describe('grounded PlanChat', () => { it('answers only supported questions using scene data', () => { expect(answerPlanQuestion(modernApartment, 'Which room is largest?')).toMatch(/Living room.*34.0/); expect(answerPlanQuestion(modernApartment, 'Which room has the most windows?')).toMatch(/Living room/); expect(answerPlanQuestion(modernApartment, 'What colour should I paint the walls?')).toMatch(/don’t have enough/); expect(buildPlanContext(modernApartment)).toContain('Total modeled area') }) })
describe('planAnalyzer boundary', () => {
  const sampleFile = new File([new Uint8Array([137, 80, 78, 71])], 'sample.png', { type: 'image/png' })

  it('returns an explicit missing-key error without substituting demo geometry', async () => {
    const mockFetch = async () =>
      new Response(JSON.stringify({ success: false, error: { code: 'MISSING_API_KEY', message: 'Missing key' } }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      })
    const result = await analyzePlan(sampleFile, mockFetch)
    expect(result.status).toBe('error')
    if (result.status === 'error') {
      expect(result.state).toBe('missing-key')
      expect(result.retryable).toBe(false)
    }
    expect('scene' in result).toBe(false)
  })

  it('returns an explicit malformed error on invalid AI JSON without falling back to demo data', async () => {
    const mockFetch = async () =>
      new Response(JSON.stringify({ success: true, plan: { id: 'bad', name: 'Bad', building: { width: 5, height: 5 }, rooms: [], doors: [], windows: [] } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    const result = await analyzePlan(sampleFile, mockFetch)
    expect(result.status).toBe('error')
    if (result.status === 'error') {
      expect(result.state).toBe('malformed')
    }
  })

  it('returns validated AI scene graph on valid response', async () => {
    const aiPayload = { ...modernApartment, id: 'uploaded-plan', name: 'Uploaded Two-Bedroom' }
    const mockFetch = async () =>
      new Response(JSON.stringify({ success: true, plan: aiPayload }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    const result = await analyzePlan(sampleFile, mockFetch)
    expect(result.status).toBe('success')
    if (result.status === 'success') {
      expect(result.mode).toBe('ai')
      expect(result.scene.source).toBe('ai')
      expect(result.scene.id).toBe('uploaded-plan')
    }
  })

  it('rejects oversized files (>10 MiB) without hitting the network', async () => {
    const big = new File([new Uint8Array(10 * 1024 * 1024 + 10)], 'huge.png', { type: 'image/png' })
    let called = false
    const result = await analyzePlan(big, async () => {
      called = true
      return new Response('{}', { status: 200 })
    })
    expect(called).toBe(false)
    expect(result.status).toBe('error')
  })
})
