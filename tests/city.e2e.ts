import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
test('city unlocked on an existing gate save, pocket guide and mobile controls', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  await page.addInitScript(() =>
    localStorage.setItem(
      'panda.park.v1',
      JSON.stringify({ best: 2050, awards: ['free'], routes: ['树顶飞跃'], sound: false }),
    ),
  )
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await page.locator('#pause').click()
  await page.getByText('前往市区').click()
  await expect(page.locator('#goal')).toContainText('上海热搜')
  await page
    .locator('#dispatch')
    .evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)).then(() => true))
  await page.screenshot({ path: 'test-results/city.png' })
  await page.locator('#mission').click()
  await expect(page.locator('#bigMap')).toBeVisible()
  await page.screenshot({ path: 'test-results/cityMap.png' })
  await page.getByText('继续游戏').click()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.screenshot({ path: 'test-results/mobileCity.png' })
  await page.locator('#pause').click()
  await page.getByText('重新开始').click()
  await expect(page.locator('#goal')).toHaveText('逃出小熊猫馆')
  expect(errors).toEqual([])
})
