import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  testMatch: '*.e2e.ts',
  timeout: 65000,
  workers: 1,
  use: {
    locale: 'zh-CN',
    channel: process.env.BROWSER_CHANNEL || 'msedge',
    viewport: { width: 1440, height: 900 },
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
})
