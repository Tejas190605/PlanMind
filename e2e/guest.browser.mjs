import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'

test('restores a local copy and its finish after reload',async({page})=>{
  await page.goto('http://127.0.0.1:5173/studio/courtyard')
  await page.getByText('Floor finish',{exact:false}).locator('select').selectOption('#805d45')
  await page.getByLabel('Local project name').fill('Local study')
  await page.getByRole('button',{name:'Save local copy'}).click()
  await expect(page.getByRole('heading',{name:'Local study',exact:true})).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading',{name:'Local study',exact:true})).toBeVisible()
  await expect(page.getByText('Floor finish',{exact:false}).locator('select')).toHaveValue('#805d45')
})

test('compares distinct projects and downloads scene data', async ({page})=>{
  await page.goto('http://127.0.0.1:5173/studio/courtyard')
  for(const format of ['JSON','CSV']){
    const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:format==='JSON'?'Scene JSON':'Room CSV'}).click()])
    const body=await readFile(await download.path(),'utf8')
    if(format==='JSON') expect(JSON.parse(body).rooms).toHaveLength(6)
    else expect(body).toContain('"Living and dining",7,5,35.00')
  }
  await page.getByRole('link',{name:'Compare projects'}).click()
  await page.locator('.v2-compare select').nth(1).selectOption('office')
  await expect(page.getByRole('columnheader',{name:'Workshop Office'})).toBeVisible()
  await expect(page.getByRole('row',{name:/Modeled area/})).toContainText('112.0 m²')
})

test('guest explores projects and inspects a room', async ({ page }) => {
  await page.goto('http://127.0.0.1:5173')
  await page.getByRole('button', { name: 'Plan', exact: true }).click()
  await expect(page.getByRole('img', { name: 'Courtyard Residence floor plan' })).toBeVisible()
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  await page.getByLabel('Search projects').fill('Mumbai')
  await expect(page.locator('.v2-projects a')).toHaveCount(1)
  await page.locator('.v2-projects a').click()
  await page.getByRole('button', { name: 'Select Galley', exact: true }).press('Enter')
  await expect(page.getByRole('heading', { name: 'Galley', exact: true })).toBeVisible()
  await page.getByLabel('Ask about this plan').fill('Which room is largest?')
  await page.getByRole('button', { name: 'Ask', exact: true }).click()
  await expect(page.locator('.chat-answer')).toContainText('Living and sleep')
})

test('split view synchronizes plan and canvas selection and resets the camera', async ({ page }) => {
  await page.setViewportSize({width:1440,height:900})
  await page.goto('http://127.0.0.1:5173/studio/courtyard')
  await page.getByRole('button',{name:'Split',exact:true}).click()
  const canvas=page.locator('canvas')
  await expect(canvas).toBeVisible()
  await expect.poll(()=>canvas.evaluate(element=>!!element.getContext('webgl2'))).toBe(true)
  const camera=page.locator('.model-tools select')
  await camera.selectOption('Top')
  await page.getByRole('button',{name:'Select Primary suite',exact:true}).click()
  await expect(page.getByRole('heading',{name:'Primary suite',exact:true})).toBeVisible()
  await page.getByLabel('Furniture',{exact:true}).uncheck()
  const box=await canvas.boundingBox()
  if(!box) throw new Error('Missing model viewport')
  // Top camera aims at (6, 4.5). Sample the kitchen at (9.5, 2.5).
  const pixelsPerMeter=box.height/(2*21.6*Math.tan(42*Math.PI/360))
  await canvas.click({position:{x:box.width/2+3.5*pixelsPerMeter,y:box.height/2-2*pixelsPerMeter}})
  await expect(page.getByRole('heading',{name:'Kitchen',exact:true})).toBeVisible()
  await expect(page.getByRole('button',{name:'Kitchen',exact:true})).toHaveAttribute('aria-pressed','true')
  await expect(page.getByRole('button',{name:'Select Kitchen',exact:true}).locator('rect')).toHaveClass('selected')
  const top=await canvas.screenshot()
  await page.getByRole('button',{name:'Reset camera'}).click()
  await expect(camera).toHaveValue('Isometric')
  expect((await canvas.screenshot()).equals(top)).toBe(false)
})
