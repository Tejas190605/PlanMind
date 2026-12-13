import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'

test('corrupt upload stays explicit and offers a guest project', async ({ page }) => {
  await page.goto('http://127.0.0.1:5173/analyze')
  await page.locator('input[type=file]').setInputFiles({
    name: 'broken.png',
    mimeType: 'image/png',
    buffer: Buffer.from('invalid image'),
  })
  await page.getByRole('button', { name: 'Analyze floor plan' }).click()
  await expect(page.getByRole('status')).toContainText('could not be decoded')
  await page.getByRole('link', { name: /Open a synthetic guest project/i }).click()
  await expect(page.getByLabel('Project name')).toHaveValue('Courtyard Residence')
})

test('measures scene coordinates and exports a parseable plan', async ({ page }) => {
  await page.goto('http://127.0.0.1:5173/studio/courtyard')
  await page.getByRole('button', { name: '2D Plan', exact: true }).click()
  await page.getByRole('button', { name: 'Measure', exact: true }).click()
  const svg = page.locator('svg.plan')
  const positions = await svg.evaluate((element) =>
    [2, 5].map((x) => {
      const point = new DOMPoint(x, 2).matrixTransform(element.getScreenCTM())
      return { x: point.x, y: point.y }
    }),
  )
  for (const position of positions) await page.mouse.click(position.x, position.y)
  await expect(page.locator('output.measure-output')).toHaveText('3.00 m')
  await page.getByLabel('Measurement units').selectOption('ft')
  await expect(page.locator('output.measure-output')).toHaveText('9.84 ft')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export SVG' }).click(),
  ])
  const source = await readFile(await download.path(), 'utf8')
  expect(
    await page.evaluate((text) => {
      const parsed = new DOMParser().parseFromString(text, 'image/svg+xml')
      return { root: parsed.documentElement.localName, hasRooms: parsed.querySelectorAll('rect').length >= 7 }
    }, source),
  ).toEqual({ root: 'svg', hasRooms: true })
  await page.getByRole('link', { name: /Report/i }).click()
  await page.emulateMedia({ media: 'print' })
  await expect(page.getByRole('table', { name: 'Room dimensions and allocation' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Print / Save A4 PDF' })).toBeHidden()
})

test('restores a local copy and its finish after reload', async ({ page }) => {
  await page.goto('http://127.0.0.1:5173/studio/courtyard')
  await page.getByLabel('Floor finish').selectOption('american-walnut')
  await page.getByLabel('Project name').fill('Local study')
  await page.getByRole('button', { name: /Save Copy/i }).click()
  await expect(page.getByLabel('Project name')).toHaveValue('Local study')
  await page.reload()
  await expect(page.getByLabel('Project name')).toHaveValue('Local study')
  await expect(page.getByLabel('Floor finish')).toHaveValue('american-walnut')
})

test('compares distinct projects and downloads scene data', async ({ page }) => {
  await page.goto('http://127.0.0.1:5173/studio/courtyard')
  for (const format of ['JSON', 'CSV']) {
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: format === 'JSON' ? 'JSON' : 'CSV' }).click(),
    ])
    const body = await readFile(await download.path(), 'utf8')
    if (format === 'JSON') expect(JSON.parse(body).rooms).toHaveLength(6)
    else expect(body).toContain('"Living and dining",7,5,35.00')
  }
  await page.goto('http://127.0.0.1:5173/compare')
  await page.locator('.pm-compare-select-label select').nth(1).selectOption('office')
  await expect(page.getByRole('columnheader', { name: 'Workshop Office' })).toBeVisible()
  await expect(page.getByRole('row', { name: /Modeled area/ })).toContainText('112.0 m²')
})

test('guest explores projects, inspects a room, and queries PlanChat', async ({ page }) => {
  await page.goto('http://127.0.0.1:5173/projects')
  await page.getByLabel('Search projects').fill('Mumbai')
  await expect(page.locator('.pm-portfolio-card')).toHaveCount(1)
  await page.getByRole('link', { name: /Open Studio/i }).first().click()
  await page.locator('svg.plan').getByRole('button', { name: /^Galley / }).press('Enter')
  await expect(page.getByRole('heading', { name: 'Galley', exact: true })).toBeVisible()
  await page.getByRole('button', { name: /PlanChat/i }).click()
  await page.getByLabel('Ask about this plan').fill('Which room is largest?')
  await page.getByRole('button', { name: 'Ask', exact: true }).click()
  await expect(page.locator('.chat-answer')).toContainText('Living and sleep')
})

test('split view synchronizes plan and canvas selection and resets the camera', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('http://127.0.0.1:5173/studio/courtyard')
  await page.getByRole('button', { name: 'Split', exact: true }).click()
  const canvas = page.locator('canvas').first()
  await expect(canvas).toBeVisible()
  await expect.poll(() => canvas.evaluate((element) => !!element.getContext('webgl2'))).toBe(true)
  const camera = page.getByLabel('3D Camera View')
  await camera.selectOption('Top')
  await page.locator('svg.plan').getByRole('button', { name: /^Primary suite / }).click()
  await expect(page.getByRole('heading', { name: 'Primary suite', exact: true })).toBeVisible()
  await page.getByLabel('Furniture', { exact: true }).uncheck()
  const top = await canvas.screenshot()
  await page.getByRole('button', { name: 'Reset camera' }).click()
  await expect(camera).toHaveValue('Isometric')
  expect((await canvas.screenshot()).equals(top)).toBe(false)
})
