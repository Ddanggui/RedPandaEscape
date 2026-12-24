import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
test('clock and all four neighborhood jobs in a single run', async ({ page }) => {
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

  const shot = (name: string) => page.screenshot({ path: 'test-results/' + name + '.png' })
  const button = async (selector: string) => {
    await page.locator(selector).click()
    await walk(5)
  }
  const travel = async (id: string) => {
    await walk(3, 'm')
    await button('.stop[data-go="' + id + '"]')
  }
  await walk(4, 'j')
  await shot('journal')
  await button('[data-job="1"]')
  await walk(2, 'e')
  await expect(page.locator('#follow')).toContainText('交货')
  await travel('gift')
  await walk(74, 'w')
  await walk(2, 'e')
  await walk(5, 'j')
  await expect(page.locator('#journal')).toContainText('完成　1 / 4')
  await button('[data-job="0"]')
  await walk(2, 'e')
  await walk(1, 't')
  await walk(10)
  await shot('sunset')
  await button('#clock')
  await expect(page.locator('#clock')).toHaveClass('dark')
  await walk(3, 'q')
  await expect(page.locator('#follow')).toContainText('外白渡桥')
  await travel('bund')
  await walk(9)
  await shot('bundNight')
  await travel('road')
  await shot('roadNight')
  await travel('pearl')
  await shot('pearlNight')
  await travel('creek')
  await walk(235, 'w')
  await walk(4, 'q')
  await walk(7, 'j')
  await expect(page.locator('#journal')).toContainText('完成　2 / 4')
  await page.setViewportSize({ width: 390, height: 844 })
  await shot('mobileJournal')
  await button('[data-job="2"]')
  await walk(1, 'e')
  await walk(10)
  await shot('mobileRun')
  const toast = await page.locator('#toast').boundingBox()
  const track = await page.locator('#follow').boundingBox()
  expect(toast!.y).toBeGreaterThan(track!.y + track!.height)
  await page.setViewportSize({ width: 1200, height: 750 })
  await walk(3, 't')
  await shot('race')
  await walk(112, 'w')
  await walk(99, 'w', 'a')
  await walk(40, 'w')
  await walk(99, 'w', 'd')
  await walk(33, 'w')
  await walk(120, 'w', 'd')
  await walk(33, 'w')
  await walk(4, 'j')
  await button('[data-job="3"]')
  await expect(page.locator('#prompt')).toContainText('饲养员小蓝')
  await walk(1, 'e')
  await travel('green')
  await walk(118, 'w')
  await walk(4, 'e')
  await travel('aquarium')
  await walk(65, 'w')
  await walk(4, 'e')
  await walk(5, 'j')
  await expect(page.locator('#journal')).toContainText('完成　4 / 4')
  expect(errors).toEqual([])
})
