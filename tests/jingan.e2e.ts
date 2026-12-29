import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
declare global {
  interface Window {
    advanceJing: (steps: number) => void
  }
}
// Only drive browser time and keyboard events. No game state, routes or scores are injected.
test('explore Jingan, find the cat and visit the courtyard', async ({ page }) => {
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
    window.advanceJing = (steps) => {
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
    await page.evaluate((n) => window.advanceJing(n), n)
    for (const k of keys) await page.keyboard.up(k)
  }

  await walk(3, 'm')
  await page.locator('.stop[data-go="jingan"]').dispatchEvent('click')
  await walk(14)
  await expect(page.locator('#goal')).toHaveText('静安寺')
  await page.screenshot({ path: 'test-results/jingan.png' })
  await page.locator('#mission').dispatchEvent('click')
  await walk(1)
  await expect(page.locator('.mapPage')).toContainText('双尾灯会')
  await page.screenshot({ path: 'test-results/jingGuide.png' })
  await page.locator('#back').dispatchEvent('click')
  await walk(77, 'w', 'Shift')
  await walk(136, 'd', 'Shift')
  await walk(12)
  await page.screenshot({ path: 'test-results/jingTea.png' })
  await expect(page.locator('#prompt')).toContainText('橘猫')
  await walk(69, 'f')
  await page.screenshot({ path: 'test-results/jingNap.png' })
  await walk(36)
  await expect(page.locator('#task')).toContainText('1/3')
  await walk(485, 'a')
  await walk(8)
  await page.screenshot({ path: 'test-results/jingPark.png' })
  await expect(page.locator('#prompt')).toContainText('接叶')
  await walk(2, 'e')
  await walk(47)
  await page.screenshot({ path: 'test-results/jingLeaf.png' })
  await walk(68)
  for (const [n, key] of [
    [42, 'a'],
    [84, 'd'],
    [42, 'a'],
  ] as const) {
    await walk(n, key)
    await walk(117 - n)
  }
  await page.screenshot({ path: 'test-results/jingCaught.png' })
  await expect(page.locator('#task')).toContainText('2/3')
  await walk(3, 'm')
  await page.locator('.stop[data-go="jingan"]').dispatchEvent('click')
  await walk(5)
  await walk(2, 't')
  await walk(3, 't')
  await page.screenshot({ path: 'test-results/jingNight.png' })
  await walk(380, 'w', 'Shift')
  await walk(14)
  await page.screenshot({ path: 'test-results/jingCourt.png' })
  await walk(2, 'e')
  await walk(55)
  await page.setViewportSize({ width: 390, height: 844 })
  await walk(2)
  await page.screenshot({ path: 'test-results/jingMobile.png' })
  await page.setViewportSize({ width: 1056, height: 660 })
  await walk(3)
  await page.screenshot({ path: 'test-results/jingBell.png' })
  await expect(page.locator('#task')).toContainText('记住顺序')
  await walk(117)
  await walk(2, 'x')
  await walk(5)
  await expect(page.locator('#task')).toContainText('1/3')
  await walk(71, 'a')
  await walk(6)
  await walk(2, 'x')
  await expect(page.locator('#task')).toContainText('2/3')
  await walk(142, 'd')
  await walk(6)
  await walk(2, 'x')
  await expect(page.locator('#task')).toContainText('双尾灯会')
  await walk(71, 'a')
  await walk(262, 's')
  await walk(12)
  await expect(page.locator('#prompt')).toContainText('点亮夜空')
  await walk(2, 'q')
  await walk(153)
  await page.screenshot({ path: 'test-results/jingLight.png' })
  await walk(3, 'n')
  await page.screenshot({ path: 'test-results/jingPress.png' })
  await expect(page.locator('#modal')).toContainText('两条尾巴')
  await page.keyboard.press('Escape')
  await walk(5)
  const backToStation = async () => {
    await walk(3, 'm')
    await page.locator('.stop[data-go="jingan"]').dispatchEvent('click')
    await walk(12)
  }
  await backToStation()
  const clearMedal = async () => {
    await page
      .locator('#prize')
      .evaluate((el) =>
        Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => true),
      )
  }
  await walk(269, 'd')
  await walk(158, 's')
  await walk(515, 'd')
  await walk(156, 'w')
  await page.mouse.move(323, 405)
  await page.mouse.down()
  await page.mouse.move(585, 405)
  await page.mouse.up()
  await walk(18)
  await clearMedal()
  await page.screenshot({ path: 'test-results/jingMarket.png' })
  await backToStation()
  await walk(550, 'a')
  await walk(585, 'w')
  await page.mouse.move(612, 385)
  await page.mouse.down()
  await page.mouse.move(455, 385)
  await page.mouse.up()
  await walk(18)
  await clearMedal()
  await page.screenshot({ path: 'test-results/jingWest.png' })
  expect(errors).toEqual([])
})
