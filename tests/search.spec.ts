import { expect, test } from '@playwright/test'
import { openHome, searchInput } from './helper'

const baidu = (keyword: string) =>
  `https://baidu.com/s?wd=${encodeURIComponent(keyword)}`

test.beforeEach(({ page }) => openHome(page))

const cases: Record<string, string> = {
  'http://foo.com': 'http://foo.com/',
  'https://foo.com/a?b=1#c': 'https://foo.com/a?b=1#c',
  'HTTP://foo.com': 'http://foo.com/',
  'foo.com': 'http://foo.com/',
  ' foo.com ': 'http://foo.com/',
  'a.example.technology/x?y=1': 'http://a.example.technology/x?y=1',
  '192.168.1.1:8080/a': 'http://192.168.1.1:8080/a',
  'node.js 教程': baidu('node.js 教程'),
  'C++ & Rust': baidu('C++ & Rust'),
  '100% #1': baidu('100% #1'),
  '3.14': baidu('3.14'),
  你好: baidu('你好'),
  'https://foo.com 是什么': baidu('https://foo.com 是什么'),
}

for (const [text, url] of Object.entries(cases)) {
  test(`输入 ${JSON.stringify(text)}`, async ({ page }) => {
    await searchInput(page).fill(text)
    await searchInput(page).press('Enter')
    await expect(page).toHaveURL(url)
  })
}

test('空白输入不跳转', async ({ page }) => {
  const home = page.url()
  await searchInput(page).fill('   ')
  await searchInput(page).press('Enter')
  await page.waitForTimeout(300)
  expect(page.url()).toBe(home)
})

test('点击搜索图标', async ({ page }) => {
  await searchInput(page).fill('你好')
  await page.getByAltText('search').click()
  await expect(page).toHaveURL(baidu('你好'))
})

for (const [label, url] of [
  ['Google', 'https://www.google.com/search?q=hi'],
  ['Bing', 'https://www.bing.com/search?q=hi'],
]) {
  test(`切换到 ${label} 并在刷新后保留`, async ({ page }) => {
    await page.getByAltText('logo').click()
    await page.getByText(label, { exact: true }).click()
    await expect(searchInput(page)).toHaveAttribute(
      'placeholder',
      new RegExp(label)
    )
    await expect(page.getByAltText('engine')).toHaveCount(0)

    await page.reload()
    await expect(searchInput(page)).toHaveAttribute(
      'placeholder',
      new RegExp(label)
    )
    await searchInput(page).fill('hi')
    await searchInput(page).press('Enter')
    await expect(page).toHaveURL(url)
  })
}

test('点击别处关闭搜索引擎菜单', async ({ page }) => {
  await page.getByAltText('logo').click()
  await expect(page.getByAltText('engine')).toHaveCount(3)
  await page.getByText('Hi there').click()
  await expect(page.getByAltText('engine')).toHaveCount(0)
})
