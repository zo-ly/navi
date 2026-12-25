import { expect, Locator, Page, test } from '@playwright/test'
import { addButton, openHome, quote, searchInput } from './helper'

const css = (locator: Locator, name: string) =>
  locator.evaluate((el, n) => getComputedStyle(el).getPropertyValue(n), name)

const quoteInFront = (page: Page) =>
  page.getByText(quote.content).evaluate((el) => {
    // x 取固定值：卡片会从左侧滑入，按它自己的位置取点会落到内容区之外
    const { top, height } = el.getBoundingClientRect()
    return el.contains(document.elementFromPoint(100, top + height / 2))
  })

test('名言点击后到最前，点击内容区收回', async ({ page }) => {
  await openHome(page)
  await expect(page.getByText(quote.translation)).toBeAttached()
  await expect(page.getByText(quote.author)).toBeAttached()
  expect(await quoteInFront(page)).toBe(false)

  await page.mouse.click(10, 60)
  await expect.poll(() => quoteInFront(page)).toBe(true)

  await page.mouse.click(1000, 600)
  await expect.poll(() => quoteInFront(page)).toBe(false)
})

test('名言接口失败时页面仍可用', async ({ page }) => {
  await openHome(page)
  await page.route('**/api/quote', (route) => route.fulfill({ status: 500 }))
  await page.reload()
  await expect(searchInput(page)).toBeVisible()
  await expect(page.getByText(quote.content)).toHaveCount(0)
})

test('页面没有脚本报错', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await openHome(page)
  await expect(page.getByText(quote.content)).toBeAttached()
  expect(errors).toEqual([])
})

// 全局 reset 盖过 Tailwind 间距类、SCSS 模块丢失，都是升级样式依赖时出现过或容易出现的问题
test('Tailwind 和 SCSS 样式生效', async ({ page }) => {
  await openHome(page)
  expect(await css(searchInput(page), 'padding-left')).toBe('28px')
  expect(await css(page.locator('h1').first(), 'margin-top')).toBe('80px')

  await addButton(page).click()
  const confirm = page.getByRole('button', { name: '完成' })
  expect(await css(confirm, 'background-color')).toBe('rgb(50, 68, 147)')
  expect(await css(confirm, 'padding')).toBe('8px 20px')
})

test('深色模式', async ({ page }) => {
  await openHome(page)
  const content = page.locator('.shadow-md.rounded-lg')
  const light = await css(content, 'background-color')
  expect(await css(page.locator('body'), 'color')).toBe('rgb(43, 43, 43)')

  await page.emulateMedia({ colorScheme: 'dark' })
  expect(await css(page.locator('body'), 'color')).toBe('rgb(250, 250, 250)')
  expect(await css(content, 'background-color')).not.toBe(light)
})

test('手机宽度下书签竖排且不横向溢出', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.addInitScript(() =>
    localStorage.setItem(
      'STORAGE_BOOK_MARKS',
      JSON.stringify([
        { id: '1', name: 'Foo', link: 'https://foo.com' },
        { id: '2', name: 'Bar', link: 'https://bar.com' },
      ])
    )
  )
  await openHome(page)
  await expect(page.locator('a')).toHaveCount(2)
  const foo = (await page.locator('a').first().boundingBox())!
  const bar = (await page.locator('a').last().boundingBox())!
  expect(bar.y).toBeGreaterThanOrEqual(foo.y + foo.height)
  expect(foo.width).toBeGreaterThan(300)
  await expect(page.getByAltText('edit').first()).toBeVisible()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(375)
})
