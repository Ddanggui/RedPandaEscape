import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
declare global {
  interface Window {
    advancePark: (steps: number) => void
  }
}
// Only drive browser time and keyboard events. No game state, routes or scores are injected.
test('select a metro destination, ride to Dizney and set off fireworks', async ({ page }) => {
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
    window.advancePark = (steps) => {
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
    await page.evaluate((n) => window.advancePark(n), n)
    for (const k of keys) await page.keyboard.up(k)
  }

  await walk(3, 'm')
  await page.locator('.stop[data-go="dizney"]').dispatchEvent('click')
  await walk(40)
  await page.screenshot({ path: 'test-results/mainStreet.png' })
  await walk(3, 'm')
  await page.locator('.stop[data-go="subway"]').dispatchEvent('click')
  await walk(5)
  await walk(2, 'e')
  await expect(page.locator('#station')).toContainText('南京东路站')
  await page.screenshot({ path: 'test-results/platform.png' })
  await page.setViewportSize({ width: 390, height: 844 })
  // The resize handler clears the WebGL drawing buffer before the next manual frame.
  await page.waitForFunction(
    () => {
      const canvas = document.querySelector('canvas')!
      return canvas.width < canvas.height
    },
    undefined,
    { polling: 50 },
  )
  await walk(2)
  await page.screenshot({ path: 'test-results/mobileStation.png' })
  await page.locator('[data-stop="3"]').dispatchEvent('click')
  await page.setViewportSize({ width: 1056, height: 660 })
  await walk(114)
  await page.screenshot({ path: 'test-results/boarding.png' })
  await walk(215)
  await expect(page.locator('#goal')).toHaveText('迪滋尼乐园')
  await page.screenshot({ path: 'test-results/fair.png' })

  await page.locator('#mission').dispatchEvent('click')
  await walk(1)
  await expect(page.locator('.mapPage')).toContainText('星愿钟楼')
  await page.screenshot({ path: 'test-results/fairMap.png' })
  await page.locator('#back').dispatchEvent('click')
  await walk(3)
  await walk(202, 'Shift', 'w')
  await walk(12)
  await page.screenshot({ path: 'test-results/plaza.png' })
  await walk(146, 'a', 'Shift')
  await walk(10)
  await walk(5, 'e')
  await expect(page.locator('#goal')).toHaveText('云梢飞车')
  await walk(147)
  await page.screenshot({ path: 'test-results/coaster.png' })
  await walk(1, 'q')
  await expect(page.locator('#task')).toContainText('1 / 3')
  await walk(700)
  await walk(132, 'd', 'Shift')
  await walk(130, 'w', 'Shift')
  await walk(8)
  await page.screenshot({ path: 'test-results/before.png' })
  await expect(page.locator('#prompt')).toContainText('爪印烟花')
  await walk(1, 'e')
  await walk(74)
  await expect(page.locator('#clock')).toHaveClass('dark')
  await page.screenshot({ path: 'test-results/fireworks.png' })
  await walk(480)
  await expect(page.locator('#modal')).toBeHidden()
  await walk(54)
  await expect(page.locator('.lead h2')).toContainText('爪印盖上了天空')
  await expect(page.locator('.lead img')).toBeVisible()
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'canShare', { value: () => true })
    Object.defineProperty(navigator, 'share', {
      value: async (data: ShareData) => {
        document.body.dataset.shared = data.text + ' ' + data.files?.[0].type
      },
    })
  })
  await page.locator('#share').dispatchEvent('click')
  await expect(page.locator('body')).toHaveAttribute('data-shared', /爪印.*image\/jpeg/)
  await page.locator('#closePaper').dispatchEvent('click')
  await walk(2)
  await walk(3, 'm')
  await page.locator('.stop[data-go="dizney"]').dispatchEvent('click')
  await walk(5)
  await walk(2, 'e')
  await expect(page.locator('#station')).toContainText('迪滋尼站')
  await page.locator('[data-stop="0"]').dispatchEvent('click')
  await walk(325)
  await expect(page.locator('#prompt')).toContainText('人民广场站')
  for (const [id, name] of [
    ['wheel', '摩天轮'],
    ['sail', '帆船'],
  ]) {
    await walk(3, 'm')
    await page.locator('.stop[data-go="' + id + '"]').dispatchEvent('click')
    await walk(8)
    await expect(page.locator('#prompt')).toContainText(name)
    await walk(2, 'e')
    await walk(130)
    await page.screenshot({ path: 'test-results/' + id + '.png' })
  }
  expect(errors).toEqual([])
})
