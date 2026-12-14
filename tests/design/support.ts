import { expect, type Page } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import type { DesignFixture } from './fixture'
import type { DesignPage } from './pages'

export const evidence = process.env.DESIGN_EVIDENCE_DIR || join(tmpdir(), 'gift-registry-design')

export async function noPageOverflow(page: Page) {
  const size = await page.evaluate(() => ({
    page: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }))
  expect(size.page, `document width at ${page.url()}`).toBeLessThanOrEqual(size.viewport + 1)
}

export async function healthyPage(page: Page, fixture: DesignFixture) {
  await expect(page.locator('vite-error-overlay')).toHaveCount(0)
  const visibleImages = page.locator('img:visible')
  for (const image of await visibleImages.all()) {
    await expect
      .poll(() =>
        image.evaluate((element) => {
          const img = element as HTMLImageElement
          return img.complete && img.naturalWidth > 0
        }),
      )
      .toBe(true)
  }
  expect(fixture.diagnostics.unhandled, 'unimplemented business fixture endpoints').toEqual([])
  expect(fixture.diagnostics.httpErrors, 'unexpected API errors').toEqual([])
  expect(fixture.diagnostics.pageErrors, 'uncaught browser errors').toEqual([])
  expect(fixture.diagnostics.consoleErrors, 'console errors').toEqual([])
  await noPageOverflow(page)
}

export async function visitDesignPage(page: Page, item: DesignPage) {
  await page.goto(item.path)
  await expect(
    page.getByText(item.title, { exact: true }).filter({ visible: true }).first(),
  ).toBeVisible()
  if (item.id === 'menus')
    await page.getByRole('button', { name: '展开行', exact: true }).first().click()
  if (item.content)
    await expect(
      page.getByText(item.content, { exact: true }).filter({ visible: true }).first(),
    ).toBeVisible()
  if (item.dataTable) await expect(page.locator('table tbody tr:visible').first()).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
}

export async function capture(page: Page, name: string) {
  await mkdir(join(evidence, 'screenshots'), { recursive: true })
  await page.screenshot({
    path: join(evidence, 'screenshots', `${name}.png`),
    fullPage: true,
    animations: 'disabled',
  })
}

export async function closeDialogWithKeyboard(page: Page, trigger: ReturnType<Page['getByRole']>) {
  const dialog = page.getByRole('dialog').last()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Tab')
  await expect
    .poll(() => page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]')))
    .toBe(true)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
}

/** Measure rendered button text against its actual opaque background in each appearance. */
export async function buttonContrast(button: ReturnType<Page['getByRole']>) {
  const colors = await button.evaluate((element) => {
    const style = getComputedStyle(element)
    return { text: style.color, background: style.backgroundColor }
  })
  const luminance = (value: string) => {
    const rgb = value
      .match(/[\d.]+/g)
      ?.slice(0, 3)
      .map(Number)
    if (!rgb || rgb.length !== 3) throw new Error(`Unsupported computed color ${value}`)
    const linear = rgb.map((channel) => {
      const n = channel / 255
      return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4
    })
    return linear[0]! * 0.2126 + linear[1]! * 0.7152 + linear[2]! * 0.0722
  }
  const [a, b] = [luminance(colors.text), luminance(colors.background)]
  const contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
  expect(contrast, JSON.stringify(colors)).toBeGreaterThanOrEqual(4.5)
  return { ...colors, contrast }
}
