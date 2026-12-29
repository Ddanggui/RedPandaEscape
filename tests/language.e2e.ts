import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

test('language selection survives reload, sharing works offline and keeps the game paused', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined })
    Object.defineProperty(navigator, 'clipboard', { value: undefined })
  })
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await page.locator('#pause').click()
  const select = page.locator('#language')
  await expect(select.locator('option')).toHaveCount(9)
  for (const [locale, resume] of Object.entries({
    ja: 'ゲームに戻る',
    ko: '계속하기',
    'pt-BR': 'Continuar',
    fr: 'Reprendre',
    es: 'Continuar',
    de: 'Weiter',
    'zh-TW': '繼續遊戲',
    'zh-CN': '继续游戏',
    en: 'Resume',
  })) {
    await select.selectOption(locale)
    await expect(page.locator('html')).toHaveAttribute('lang', locale)
    await expect(page.locator('#resume')).toHaveText(resume)
  }
  await expect(page.locator('#starRepo')).toHaveAttribute(
    'href',
    'https://github.com/Ddanggui/RedPandaEscape',
  )
  await page.screenshot({ path: 'test-results/english.png' })
  await page.locator('#share').click()
  await expect(page.locator('.shareFallback input')).toHaveValue(/Red Panda Escape.*ddanggui.github.io/)
  await page.reload()
  await expect(page.locator('#goal')).toHaveText('Escape the enclosure')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.locator('#pause').click()
  await expect(select).toHaveValue('en')
  await select.selectOption('de')
  await page.screenshot({ path: 'test-results/de-mobile.png' })
  await page.locator('#pauseHome').click()
  await expect(page.locator('.rates')).toContainText('Legendär 3%')
  await page.screenshot({ path: 'test-results/de-home.png' })
  await page.locator('[data-panel=book]').click()
  await expect(page.locator('.clue')).not.toContainText(/[\u4e00-\u9fff]/)
  await page.screenshot({ path: 'test-results/de-book.png' })
  expect(errors).toEqual([])
})
