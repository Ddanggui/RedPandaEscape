import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
test('offline | wake up, scare, pause, mobile controls', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await expect(page.locator('#goal')).toBeVisible({ timeout: 20000 })
  await page.screenshot({ path: 'test-results/start.png' })
  await page.locator('#audio').click()
  await page.keyboard.press('q')
  await expect(page.locator('#score')).not.toHaveText('0')
  await page.screenshot({ path: 'test-results/show.png' })
  await page.keyboard.press('Escape')
  await expect(page.getByText('继续游戏')).toBeVisible()
  await page.getByText('重新开始').click()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('#stick')).toBeVisible()
  await page.screenshot({ path: 'test-results/mobile.png' })
  await page.locator('[data-key=KeyQ]').click()
  await expect(page.locator('#score')).not.toHaveText('0')
  await page.locator('#trophy').click()
  await expect(page.getByText('成就手册')).toBeVisible()
  await page.getByText('继续游戏').click()
  await page.locator('#help').click()
  await expect(page.getByText('出逃指南')).toBeVisible()
  expect(errors).toEqual([])
})
