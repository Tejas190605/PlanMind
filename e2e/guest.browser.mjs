import { expect, test } from '@playwright/test'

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
