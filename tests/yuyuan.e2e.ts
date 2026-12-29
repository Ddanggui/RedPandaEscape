import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
declare global {
  interface Window {
    advanceYu: (steps: number) => void
  }
}
// Only drive browser time and keyboard events. No game state, routes or scores are injected.
test('explore Yuyuan and deliver dumplings', async ({ page }) => {
  test.setTimeout(160000)
  await page.setViewportSize({ width: 1056, height: 660 })
  const errors: string[] = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  await page.addInitScript(() => {
    const frames: FrameRequestCallback[] = []
    window.requestAnimationFrame = (fn) => frames.push(fn)
    let now = performance.now()
    window.advanceYu = (steps) => {
      while (steps > 0) {
        const slice = Math.min(steps, 5)
        now += (slice * 1000) / 60
        frames.splice(0).forEach((fn) => fn(now))
        steps -= slice
      }
    }
    Object.defineProperty(performance, 'now', { value: () => now })
  })
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await page.waitForSelector('#goal', { state: 'attached' })
  const walk = async (n: number, ...keys: string[]) => {
    for (const k of keys) await page.keyboard.down(k)
    await page.evaluate((n) => window.advanceYu(n), n)
    for (const k of keys) await page.keyboard.up(k)
  }

  await walk(3, 'm')
  await page.locator('.stop[data-go="yuyuan"]').dispatchEvent('click')
  await walk(14)
  await expect(page.locator('#goal')).toHaveText('豫园')
  await page.screenshot({ path: 'test-results/yuyuan.png' })
  await page.locator('#mission').dispatchEvent('click')
  await walk(1)
  await expect(page.locator('.mapPage')).toContainText('鱼灯巡游')
  await page.screenshot({ path: 'test-results/yuGuide.png' })
  await page.locator('#back').dispatchEvent('click')

  await walk(152, 'a', 'Shift')
  await walk(80, 'w', 'Shift')
  await walk(8)
  await expect(page.locator('#prompt')).toContainText('小笼')
  await walk(3, 'e')
  await walk(50, 'd', 'Shift')
  await walk(7)
  await page.screenshot({ path: 'test-results/yuBridge.png' })
  for (const [n, k] of [
    [114, 'w'],
    [85, 'd'],
    [85, 'w'],
    [85, 'd'],
    [112, 'w'],
  ] as const) {
    await walk(n, k)
    await walk(7)
  }
  await expect(page.locator('#task')).toContainText('1/3')
  await walk(4, 't')
  await walk(5, 't')
  await walk(20)
  await walk(3, 'm')
  await page.locator('.stop[data-go="yuyuan"]').dispatchEvent('click')
  await walk(16)
  await page.screenshot({ path: 'test-results/yuNight.png' })
  await walk(140, 'a')
  await walk(140, 's')
  await walk(6)
  await expect(page.locator('#prompt')).toContainText('投壶')
  await walk(3, 'e')
  await page.screenshot({ path: 'test-results/yuToss.png' })
  await walk(67)
  for (let i = 0; i < 3; i++) {
    await walk(2, 'e')
    await walk(68)
  }
  await expect(page.locator('#task')).toContainText('2/3')
  await expect(page.locator('#modal')).toBeHidden()
  const plaza = async () => {
    await walk(3, 'm')
    await page.locator('.stop[data-go="yuyuan"]').dispatchEvent('click')
    await walk(8)
  }
  await plaza()
  // Through the eastern lane to the bridge's far bank, then under the garden gate.
  await walk(287, 'd')
  await walk(760, 'w')
  await walk(42, 'a')
  await walk(84, 'w')
  await walk(59, 'a')
  await walk(5)
  await page.screenshot({ path: 'test-results/yuGarden.png' })
  await expect(page.locator('#prompt')).toContainText('鱼灯')
  await walk(2, 'x')
  await walk(354, 'd')
  await walk(4)
  await page.screenshot({ path: 'test-results/yuFish.png' })
  await expect(page.locator('#prompt')).toContainText('鱼灯')
  await walk(2, 'x')
  await walk(86, 'd')
  await walk(363, 's')
  await walk(25, 'a')
  await walk(7)
  await page.screenshot({ path: 'test-results/yuMoon.png' })
  await expect(page.locator('#prompt')).toContainText('鱼灯')
  await walk(2, 'x')
  await walk(26)
  await expect(page.locator('#task')).toContainText('巡游')
  await plaza()
  await walk(56, 'd')
  await walk(139, 'w')
  await walk(3, 'q')
  await walk(137)
  await page.screenshot({ path: 'test-results/yuDance.png' })
  await expect(page.locator('#task')).toContainText('一夜鱼龙舞')
  await expect(page.locator('#modal')).toBeHidden()
  await walk(5, 'n')
  await expect(page.locator('article')).toHaveCount(4)
  await expect(page.locator('article img')).toHaveCount(4)
  expect(errors).toEqual([])
})
