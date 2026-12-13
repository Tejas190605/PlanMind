import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const ROUTES = [
  '/',
  '/projects',
  '/studio/courtyard',
  '/materials',
  '/intelligence/courtyard',
  '/scenarios',
  '/compare',
  '/analyze',
  '/case-study',
  '/methodology',
]

for (const route of ROUTES) {
  test(`axe critical and serious findings · ${route}`, async ({ page }) => {
    await page.goto('http://127.0.0.1:5173' + route)
    await page.locator('main').waitFor()
    await page.waitForTimeout(400)
    const results = await new AxeBuilder({ page }).analyze()
    expect(
      results.violations
        .filter((v) => ['critical', 'serious'].includes(v.impact))
        .map((v) => ({ rule: v.id, targets: v.nodes.map((node) => node.target) })),
    ).toEqual([])
  })
}
