import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
declare global {
  interface Window {
    advancePark: (steps: number) => void
  }
}
// Only drive browser time and keyboard events. No game state, routes or scores are injected.
test('play from the enclosure through the north gate', async ({ page }) => {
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
  await walk(70, 'w')
  await walk(125, 'a')
  await walk(76, 'e')
  await walk(61, 'Space')
  await expect(page.locator('#goal')).toContainText('制造动物头条')
  await walk(135, 'Shift', 'w')
  await walk(90, 'Shift', 'a')
  await walk(42, 'q')
  await page.screenshot({ path: 'test-results/pose.png' })
  await walk(54)
  await walk(507, 'w')
  await walk(46, 'e')
  await expect(page.locator('#goal')).toContainText('逃出上海野生动物园')
  await walk(90, 'Shift', 'd')
  await walk(230, 'Shift', 'w')
  await walk(1, 'e')
  await walk(55, 'w')
  await expect(page.locator('.lead h2')).toContainText('跑出上海野生动物园')
  await expect(page.locator('.lead img')).toBeVisible()
  await page.screenshot({ path: 'test-results/finale.png' })
  for (const [n, name] of [
    ['草原', 'giraffe'],
    ['竹林', 'bamboo'],
    ['特别版', 'finish'],
  ]) {
    const photo = page
      .locator('article')
      .filter({ has: page.getByText(n, { exact: true }) })
      .locator('img')
    await expect(photo).toHaveCount(1)
    const data = await photo.getAttribute('src')
    const fs = await import('node:fs/promises')
    await fs.writeFile('test-results/' + name + '.jpg', Buffer.from(data!.split(',')[1], 'base64'))
  }
  expect(errors).toEqual([])
})
