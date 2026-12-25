import { readFileSync } from 'node:fs'
import { Page } from '@playwright/test'

export const quote = {
  content: 'Test quote',
  translation: '测试名言',
  author: 'Tester',
}

// 外部请求全部拦截，测试结果不受第三方服务影响
export const openHome = async (page: Page) => {
  await page.context().route(
    (url) => url.hostname !== 'localhost',
    (route) => route.fulfill({ contentType: 'text/html', body: 'external' })
  )
  await page.route('**/_vercel/**', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: '' })
  )
  await page.route('**/api/quote', (route) => route.fulfill({ json: quote }))
  await page.route('**/api/favicon?**', (route) =>
    route.request().url().includes('no-icon')
      ? route.fulfill({ status: 404 })
      : route.fulfill({
          contentType: 'image/x-icon',
          body: readFileSync('public/favicon.ico'),
        })
  )
  await page.goto('/')
  await searchInput(page).waitFor()
}

// 弹窗标题也叫「添加快捷方式」，且一直在 DOM 里，排在按钮后面
export const addButton = (page: Page) =>
  page.getByText('添加快捷方式', { exact: true }).first()

export const searchInput = (page: Page) => page.getByPlaceholder('上搜索')
