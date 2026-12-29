import { fruits, outfits } from '../src/game/catalog'
import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
declare global {
  interface Window {
    advanceCollect: (steps: number) => void
  }
}
// Migrate a previous best just short of a ticket, then earn the balance on foot.
test('collect on foot, spend a ticket, dress up and replay after reload', async ({ page }) => {
  test.setTimeout(160000)
  await page.setViewportSize({ width: 1056, height: 660 })
  const errors: string[] = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  await page.addInitScript(() => {
    if (!localStorage.getItem('panda.park.v1'))
      localStorage.setItem('panda.park.v1', JSON.stringify({ best: 5000, routes: [], awards: [] }))
    const frames: FrameRequestCallback[] = []
    window.requestAnimationFrame = (fn) => frames.push(fn)
    let now = performance.now()
    window.advanceCollect = (steps) => {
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
    await page.evaluate((n) => window.advanceCollect(n), n)
    for (const k of keys) await page.keyboard.up(k)
  }

  const snap = async (id: string) => page.screenshot({ path: 'test-results/' + id + '.png' })
  const click = async (id: string) => {
    await page.locator(id).dispatchEvent('click')
    await walk(3)
  }
  await walk(6)
  await snap('newHud')
  await walk(3, 'Escape')
  await snap('newPause')
  await click('#resume')
  await walk(4, 'b')
  await expect(page.locator('#vault .tile')).toHaveCount(15)
  await expect(page.locator('#activate')).toBeDisabled()
  await snap('appleBook')
  await click('#exitVault')
  await walk(151, 'a')
  await walk(38, 's')
  await walk(7)
  await snap('collect')
  await expect(page.locator('#ability')).toContainText('彩虹')
  await expect(page.locator('#ticketBadge')).toHaveText('1')
  await walk(67, 'w')
  await snap('rainbow')
  await walk(28, 'd')
  await snap('sideTrail')
  await walk(4, 'h')
  await expect(page.locator('#vault .tile')).toHaveCount(18)
  await snap('pandaHome')
  await click('#draw')
  await expect(page.locator('.wonPiece')).toBeVisible()
  await click('#activate')
  await expect(page.locator('#activate')).toHaveText('卸下装饰')
  await snap('pandaLook')
  await click('[data-tile="17"]')
  await snap('royal')
  await click('[data-filter="0"]')
  await expect(page.locator('#vault .tile')).toHaveCount(6)
  await click('[data-filter="-1"]')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForFunction(
    () => {
      const el = document.querySelector('canvas')!
      return el.height > el.width
    },
    undefined,
    { polling: 50 },
  )
  await walk(4)
  await snap('mobileWear')
  await click('[data-panel="book"]')
  await expect(page.locator('#activate')).toBeDisabled()
  await snap('mobileBook')
  await click('#exitVault')
  await walk(5)
  await snap('mobileNew')
  await page.reload()
  await page.waitForSelector('#goal', { state: 'attached' })
  await walk(4, 'b')
  await expect(page.locator('#ticketBadge')).toHaveText('')
  await expect(page.locator('.tile.owned')).toHaveCount(1)
  await click('#activate')
  await expect(page.locator('#ability')).toContainText('彩虹')
  await expect(page.locator('#score')).toHaveText('0')
  await click('#home')
  await expect(page.locator('.tile.owned')).toHaveCount(1)
  await expect(page.locator('.tile.owned i')).toHaveText('穿')
  expect(errors).toEqual([])
})

// Isolated save fixture to exercise every renderer and three simultaneous costume slots.
test('full collection can replay each effect and wear all three legendary pieces', async ({ page }) => {
  test.setTimeout(130000)
  await page.setViewportSize({ width: 1160, height: 740 })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(
    (stash) =>
      localStorage.setItem(
        'panda.park.v1',
        JSON.stringify({ best: 0, awards: [], routes: [], sound: false, stash }),
      ),
    {
      found: fruits.map((a) => a.id),
      owned: outfits.map((o) => o[0]),
      wear: ['crown', 'dragon', 'phoenix'],
      tickets: 7,
    },
  )
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await page.locator('#home').click()
  await expect(page.locator('#draw')).toBeDisabled()
  await page.screenshot({ path: 'test-results/collectionFull.png' })
  await page.locator('[data-tile="8"]').click()
  await page.screenshot({ path: 'test-results/starGlasses.png' })
  await page.locator('#exitVault').click()
  await page.screenshot({ path: 'test-results/pandaFull.png' })
  for (const [index, fruit] of fruits.entries()) {
    await page.locator('#book').click()
    await page.locator('[data-tile="' + index + '"]').click()
    await expect(page.locator('#activate')).toBeEnabled()
    await page.locator('#activate').click()
    await expect(page.locator('#ability')).toContainText(fruit.name.replace('苹果', ''))
    if (index === 1) await page.screenshot({ path: 'test-results/crystal.png' })
    await page.locator('#pause').click()
    await page.locator('#restart').click()
    await expect(page.locator('#modal')).toBeHidden()
  }
  expect(errors).toEqual([])
})
