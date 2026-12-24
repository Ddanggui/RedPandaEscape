import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
test('old exhibition route unlocks garden, press with photo, map and reset', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  await page.addInitScript(() =>
    localStorage.setItem(
      'panda.park.v1',
      JSON.stringify({ best: 991, awards: ['escape'], routes: ['树顶飞跃'], sound: false }),
    ),
  )
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await page.locator('#pause').click()
  await page.getByText('前往外园').click()
  await expect(page.locator('#goal')).toContainText('制造动物头条')
  await expect(page.locator('#dispatch')).toBeVisible()
  await page.screenshot({ path: 'test-results/garden.png' })
  await page.keyboard.press('n')
  await expect(page.locator('.pressPage')).toBeVisible()
  await page.getByText('继续游戏').click()
  await page.waitForFunction(() => document.querySelector('#dispatch')?.hasAttribute('hidden'))
  await page.screenshot({ path: 'test-results/safari.png' })
  await page.locator('#press').click()
  await expect(page.locator('.pressPage img')).toBeVisible()
  await page.screenshot({ path: 'test-results/paper.png' })
  await page.getByText('继续游戏').click()
  await page.locator('#mission').click()
  await expect(page.locator('#bigMap')).toBeVisible()
  await page.screenshot({ path: 'test-results/map.png' })
  await page.getByText('继续游戏').click()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.screenshot({ path: 'test-results/mobileSafari.png' })
  await page.locator('#pause').click()
  await page.getByText('重新开始').click()
  await expect(page.locator('#goal')).toHaveText('逃出小熊猫馆')
  expect(errors).toEqual([])
})
