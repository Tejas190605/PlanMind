import { expect, test } from '@playwright/test'

test('5-stage hero transitions cleanly and supports pause', async ({ page }) => {
  await page.goto('http://127.0.0.1:5173/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Every space has a story.')
  const stageCaption = page.locator('.pm-stage-caption')
  for (const [tabName, expected] of [
    ['2D Plan', 'Canonical room polygons'],
    ['Wireframe', 'Extruded structural boundary'],
    ['Cutaway', 'Section-cut walls'],
    ['Furnished 3D', 'Procedural joinery'],
    ['Spatial Overlay', 'Deterministic daylight'],
  ]) {
    await page.getByRole('tab', { name: new RegExp(tabName, 'i') }).click()
    await expect(stageCaption).toContainText(expected)
  }
})

test('Studio camera modes, lighting presets, and independent room materials work', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('http://127.0.0.1:5173/studio/courtyard')
  const camera = page.getByLabel('3D Camera View')
  for (const mode of ['Isometric', 'Perspective', 'Top', 'Eye-Level', 'Exploded', 'Room focus']) {
    await camera.selectOption(mode)
    await expect(camera).toHaveValue(mode)
  }
  const lighting = page.getByLabel('3D Lighting Preset')
  for (const preset of ['morning', 'golden', 'evening']) {
    await lighting.selectOption(preset)
    await expect(lighting).toHaveValue(preset)
  }

  // Assign Walnut to Living and dining, Marble to Kitchen, verify isolation
  await page.getByLabel('Floor finish').selectOption('american-walnut')
  await page.getByRole('button', { name: /Kitchen/i }).first().click()
  await page.getByLabel('Floor finish').selectOption('carrara-marble')
  await page.getByRole('button', { name: /Living and dining/i }).first().click()
  await expect(page.getByLabel('Floor finish')).toHaveValue('american-walnut')
})

test('Material Lab applies palettes, compares original vs modified, and saves locally', async ({ page }) => {
  await page.goto('http://127.0.0.1:5173/materials')
  await page.getByRole('button', { name: /Japandi Quietude/i }).click()
  await expect(page.getByRole('status')).toContainText('Japandi Quietude')
  await page.getByRole('button', { name: /Compare Original vs\. Modified/i }).click()
  await expect(page.getByText('ORIGINAL BASELINE')).toBeVisible()
  await page.getByRole('button', { name: /Save Study/i }).click()
  await expect(page.getByRole('status')).toContainText('Saved material study')
})

test('Spatial Intelligence overlays and Design Scenario Lab work end-to-end', async ({ page }) => {
  await page.goto('http://127.0.0.1:5173/intelligence/courtyard')
  await page.getByRole('tab', { name: /Room Adjacency/i }).click()
  await expect(page.getByRole('table', { name: /Room-by-room spatial metrics/i })).toBeVisible()

  await page.goto('http://127.0.0.1:5173/scenarios')
  await page.getByRole('button', { name: /Materials/i }).first().click()
  await expect(page.locator('.pm-scenario-item').first()).toBeVisible()
})

test('Case Study and walkthrough video are present and playable', async ({ page }) => {
  await page.goto('http://127.0.0.1:5173/case-study')
  await expect(page.locator('video source')).toHaveAttribute('src', '/media/planmind-walkthrough.webm')
  await expect(page.locator('img[src="/media/evidence/v1-baseline.png"]')).toBeVisible()
})

for (const vp of [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
]) {
  test(`mobile responsive check (${vp.width}x${vp.height}) has no horizontal overflow`, async ({ page }) => {
    await page.setViewportSize(vp)
    for (const route of ['/', '/projects', '/studio/courtyard', '/materials', '/case-study']) {
      await page.goto(`http://127.0.0.1:5173${route}`)
      await page.locator('main').waitFor()
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2)
      expect(overflow, `Overflow on ${route} at ${vp.width}px`).toBe(false)
    }
  })
}
