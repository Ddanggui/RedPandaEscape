import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

declare global {
  interface Window {
    gameAudioTest: { loops: number[]; hits: number[]; active: number; peak: () => number }
  }
}

test('offline audio, track changes, independent sliders and persisted mute', async ({ page }) => {
  test.setTimeout(100000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 860, height: 600 })
  await page.addInitScript(() => {
    // Tap the real output graph without replacing any sounds or changing playback.
    const probe: Window['gameAudioTest'] = { loops: [], hits: [], active: 0, peak: () => 0 }
    window.gameAudioTest = probe
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      start.apply(this, args)
      if (this.loop) {
        probe.loops.push(Math.round(this.buffer!.duration))
        probe.active++
        this.addEventListener('ended', () => probe.active--)
      } else probe.hits.push(Math.round(1000 * this.buffer!.duration))
    }
    const create = AudioContext.prototype.createDynamicsCompressor
    AudioContext.prototype.createDynamicsCompressor = function () {
      const node = create.call(this)
      const meter = this.createAnalyser()
      node.connect(meter)
      const samples = new Float32Array(meter.fftSize)
      probe.peak = () => {
        meter.getFloatTimeDomainData(samples)
        return Math.max(...samples)
      }
      return node
    }
  })
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await page.waitForSelector('#pause')
  const loops = () => page.evaluate(() => window.gameAudioTest.loops)
  const peak = () => page.evaluate(() => window.gameAudioTest.peak())
  await page.keyboard.press('x')
  await expect.poll(loops).toEqual([48])
  await expect.poll(() => page.evaluate(() => window.gameAudioTest.hits)).toContain(435)
  await expect.poll(peak).toBeGreaterThan(0.001)
  for (const [id, n] of [
    ['road', 2],
    ['jingan', 3],
    ['dizney', 4],
  ] as const) {
    await page.keyboard.press('m')
    await page.locator('.stop[data-go="' + id + '"]').dispatchEvent('click')
    await expect.poll(loops, { timeout: 15000 }).toHaveLength(n)
  }
  await expect.poll(() => page.evaluate(() => window.gameAudioTest.active)).toBe(1)
  expect(await loops()).toEqual([48, 48, 48, 40])
  await page.locator('#pause').click()
  await page.setViewportSize({ width: 390, height: 844 })
  const slider = page.locator('#musicVolume')
  await expect(slider).toHaveValue('32')
  await page.screenshot({ path: 'test-results/audioSettings.png' })
  await slider.press('Home')
  await expect(slider).toHaveValue('0')
  await expect.poll(peak).toBeLessThan(0.00001)
  await page.locator('#effectVolume').press('ArrowLeft')
  await expect.poll(() => page.evaluate(() => window.gameAudioTest.hits)).toContain(1200)
  await slider.press('End')
  await expect.poll(peak).toBeGreaterThan(0.001)
  await page.locator('#muteAll').click()
  await expect.poll(peak).toBeLessThan(0.00001)
  await page.reload()
  await page.locator('#pause').click()
  await expect(slider).toHaveValue('100')
  await expect(page.locator('#effectVolume')).toHaveValue('71')
  await expect(page.locator('#muteAll')).toHaveText('恢复声音')
  expect(await loops()).toEqual([])
  await page.locator('#muteAll').click()
  await expect.poll(peak).toBeGreaterThan(0.001)
  expect(errors).toEqual([])
})
