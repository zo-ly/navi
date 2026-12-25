import { expect, Page, test } from '@playwright/test'
import { addButton, openHome } from './helper'

const nameInput = (page: Page) => page.getByRole('textbox').nth(1)
const linkInput = (page: Page) => page.getByRole('textbox').nth(2)
const button = (page: Page, name: string) => page.getByRole('button', { name })
const marks = (page: Page) => page.locator('a')
const openCreate = (page: Page) => addButton(page).click()

const add = async (page: Page, name: string, link: string) => {
  await openCreate(page)
  await nameInput(page).fill(name)
  await linkInput(page).fill(link)
  await button(page, '完成').click()
  await expect(button(page, '完成')).toBeHidden()
}

const openEdit = async (page: Page, name: string) => {
  const mark = marks(page).filter({ hasText: name })
  await mark.hover()
  await mark.getByAltText('edit').click()
  await expect(nameInput(page)).toHaveValue(name)
}

test.beforeEach(async ({ page }) => {
  await openHome(page)
})

test('添加后刷新仍在', async ({ page }) => {
  await add(page, 'Foo', 'https://foo.com')
  await add(page, 'Bar', 'https://bar.com')
  await expect(marks(page)).toHaveText([/Foo/, /Bar/])
  await page.reload()
  await expect(marks(page)).toHaveText([/Foo/, /Bar/])
})

test('网址校验', async ({ page }) => {
  await openCreate(page)
  await expect(button(page, '完成')).toBeDisabled()
  await expect(button(page, '移除')).toHaveCount(0)

  await linkInput(page).fill('nope')
  await linkInput(page).blur()
  await expect(page.getByText('请输入正确的网址')).toBeVisible()
  await expect(button(page, '完成')).toBeDisabled()

  await linkInput(page).fill('https://foo.com')
  await expect(page.getByText('请输入正确的网址')).toBeHidden()
  await expect(button(page, '完成')).toBeEnabled()
})

test('取消不保存，再次打开是空表单', async ({ page }) => {
  await openCreate(page)
  await nameInput(page).fill('Foo')
  await linkInput(page).fill('https://foo.com')
  await button(page, '取消').click()
  await expect(button(page, '完成')).toBeHidden()
  await expect(marks(page)).toHaveCount(0)

  await openCreate(page)
  await expect(nameInput(page)).toHaveValue('')
  await expect(linkInput(page)).toHaveValue('')
})

test('修改', async ({ page }) => {
  await add(page, 'Foo', 'https://foo.com')
  await openEdit(page, 'Foo')
  await expect(linkInput(page)).toHaveValue('https://foo.com')
  await nameInput(page).fill('Baz')
  await button(page, '完成').click()
  await expect(marks(page)).toHaveText([/Baz/])
  await page.reload()
  await expect(marks(page)).toHaveText([/Baz/])
})

test('移除', async ({ page }) => {
  await add(page, 'Foo', 'https://foo.com')
  await add(page, 'Bar', 'https://bar.com')
  await openEdit(page, 'Foo')
  await button(page, '移除').click()
  await expect(marks(page)).toHaveText([/Bar/])
  await page.reload()
  await expect(marks(page)).toHaveText([/Bar/])
})

test('拖拽排序并保留', async ({ page }) => {
  await add(page, 'Foo', 'https://foo.com')
  await add(page, 'Bar', 'https://bar.com')

  await marks(page).first().hover()
  const from = await page.getByAltText('drag').first().boundingBox()
  const to = await page.getByAltText('drag').last().boundingBox()
  await page.mouse.move(from!.x + 5, from!.y + 5)
  await page.mouse.down()
  await page.mouse.move(to!.x + 10, to!.y + 5, { steps: 10 })
  await page.mouse.up()

  await expect(marks(page)).toHaveText([/Bar/, /Foo/])
  await page.reload()
  await expect(marks(page)).toHaveText([/Bar/, /Foo/])
})

test('点击在当前页打开，按住 Meta 在新标签打开', async ({ page }) => {
  await add(page, 'Foo', 'https://foo.com')

  const popup = page.waitForEvent('popup')
  await page.getByText('Foo').click({ modifiers: ['Meta'] })
  await expect(await popup).toHaveURL('https://foo.com')

  await page.getByText('Foo').click()
  await expect(page).toHaveURL('https://foo.com')
})

test('取不到图标时显示 🔖', async ({ page }) => {
  await add(page, 'Foo', 'https://foo.com')
  await add(page, 'Bar', 'https://no-icon.com')
  const [foo, bar] = [marks(page).first(), marks(page).last()]
  await expect(foo.getByAltText('icon')).toBeVisible()
  await expect(foo.getByText('🔖')).toHaveCount(0)
  await expect(bar.getByText('🔖')).toBeVisible()
  await expect(bar.getByAltText('icon')).toBeHidden()
})

test('关闭后立刻再打开，弹窗不会被上一次的关闭动画收走', async ({ page }) => {
  await openCreate(page)
  await expect(button(page, '取消')).toBeVisible()
  // 间隔必须小于淡出的 350ms，所以在页面内触发，不受测试机快慢影响
  const add = await addButton(page).elementHandle()
  await button(page, '取消').evaluate((cancel: HTMLElement, add) => {
    cancel.click()
    setTimeout(() => (add as HTMLElement).click(), 100)
  }, add)
  await page.waitForTimeout(800)
  await expect(button(page, '取消')).toBeVisible()
})
