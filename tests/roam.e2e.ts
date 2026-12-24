import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
test('roam freely between nine stamp stops without restarting', async ({ page }) => {
  test.setTimeout(135000)
  const errors: string[] = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  await page.setViewportSize({ width: 1200, height: 750 })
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
  const walk = async (n: number, ...keys: string[]) => {
    for (const k of keys) await page.keyboard.down(k)
    await page.evaluate((n) => window.advancePark(n), n)
    for (const k of keys) await page.keyboard.up(k)
  }
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await page.waitForSelector('#world', { state: 'attached' })
  await walk(4, 'm')
  const atlas = page.locator('.atlas')
  await expect(atlas).toBeVisible()
  await page.screenshot({ path: 'test-results/world.png' })
  const shot = async (name: string) => page.screenshot({ path: 'test-results/' + name + '.png' })
  let total = 0
  for (const [id, n] of [
    ['gift', 74],
    ['bakery', 115],
    ['flowers', 99],
    ['park', 241],
    ['creek', 231],
    ['post', 22],
    ['green', 118],
    ['aquarium', 119],
    ['mart', 115],
  ] as const) {
    await page.locator('.stop[data-go="' + id + '"]').dispatchEvent('click')
    await walk(7)
    await expect(atlas).toBeHidden()
    await shot(id)
    await walk(n, 'w')
    await walk(6)
    await shot(id + 'Near')
    await walk(1, 'e')
    await walk(28)
    await walk(1, 'm')
    await expect(atlas).toBeVisible()
    total++
    if ((await atlas.locator('.stop.stamped').count()) !== total)
      console.log('stamp miss', id, await page.locator('#prompt').textContent())
  }
  await expect(atlas.locator('.stop.stamped')).toHaveCount(9)
  await page.setViewportSize({ width: 390, height: 844 })
  await shot('mobileAtlas')
  expect(errors).toEqual([])
})
