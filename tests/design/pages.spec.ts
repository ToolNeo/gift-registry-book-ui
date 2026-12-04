import { test, expect } from '@playwright/test'
import { installDesignFixture } from './fixture'
import { designPages, forbiddenPage } from './pages'
import { capture, healthyPage, visitDesignPage } from './support'

test.beforeEach(async ({ request }) => {
  await request.post('/__test/reset')
})

for (const [mode, viewport] of [
  ['desktop', { width: 1440, height: 1000 }],
  ['mobile', { width: 390, height: 844 }],
] as const) {
  test.describe(mode, () => {
    test.use({ viewport })
    for (const item of [...designPages, forbiddenPage]) {
      test(`${item.id} has real content and fits`, async ({ page, context }) => {
        const fixture = await installDesignFixture(context)
        await visitDesignPage(page, item)
        await healthyPage(page, fixture)
        await capture(page, `${mode}-${item.id}`)
      })
    }
  })
}

const darkPages = [
  'login',
  'users',
  'departments',
  'settings',
  'account',
  'workspace',
  'membership',
  'membership-admin',
  'not-found',
]
for (const id of darkPages) {
  test(`dark ${id} follows system appearance`, async ({ page, context }) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 1440, height: 1000 })
    const fixture = await installDesignFixture(context)
    await visitDesignPage(page, designPages.find((item) => item.id === id)!)
    await expect
      .poll(() =>
        page.evaluate(() => {
          const rgb = getComputedStyle(document.body)
            .backgroundColor.match(/[\d.]+/g)
            ?.slice(0, 3)
            .map(Number) || [255, 255, 255]
          return rgb.reduce((sum, value) => sum + value, 0) / 3
        }),
      )
      .toBeLessThan(80)
    await healthyPage(page, fixture)
    await capture(page, `dark-${id}`)
  })
}
