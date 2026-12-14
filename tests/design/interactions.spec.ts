import { test, expect } from '@playwright/test'
import { installDesignFixture } from './fixture'
import {
  buttonContrast,
  capture,
  closeDialogWithKeyboard,
  healthyPage,
  noPageOverflow,
} from './support'

const sizes = [
  ['desktop', { width: 1440, height: 1000 }],
  ['mobile', { width: 390, height: 844 }],
] as const

test.beforeEach(async ({ request }) => {
  await request.post('/__test/reset')
})

for (const [mode, viewport] of sizes) {
  test.describe(mode, () => {
    test.use({ viewport })

    test('user editor traps keyboard focus and returns to its action', async ({
      page,
      context,
    }) => {
      const fixture = await installDesignFixture(context)
      await page.goto('/system/User')
      const trigger = page.getByRole('button', { name: '新增', exact: true })
      await trigger.focus()
      await trigger.press('Enter')
      await expect(page.getByRole('dialog').getByLabel('用户名', { exact: true })).toBeVisible()
      await capture(page, `${mode}-user-editor`)
      await closeDialogWithKeyboard(page, trigger)
      await healthyPage(page, fixture)
    })

    test('activity create edit and display settings retain visible content', async ({
      page,
      context,
    }) => {
      const fixture = await installDesignFixture(context)
      await page.goto('/gift-registry/events')
      const create = page.getByRole('button', { name: '新建活动', exact: true })
      await create.focus()
      await create.press('Enter')
      let dialog = page.getByRole('dialog').last()
      await expect(dialog.getByRole('radio')).toHaveCount(10)
      await dialog.getByRole('radio', { name: /^结婚/ }).check()
      await dialog.getByLabel('活动名称', { exact: true }).fill('亲友相聚 · 新建活动预览')
      await capture(page, `${mode}-activity-create`)
      await noPageOverflow(page)
      await closeDialogWithKeyboard(page, create)
      const edit = page.getByRole('button', { name: '活动设置', exact: true }).first()
      await edit.focus()
      await edit.press('Enter')
      dialog = page.getByRole('dialog').last()
      await expect(dialog.getByLabel('活动名称', { exact: true })).toHaveValue('林陈婚礼')
      await capture(page, `${mode}-activity-edit`)
      await closeDialogWithKeyboard(page, edit)
      await page.goto('/gift-registry?eventId=design-event')
      const settings = page.getByRole('button', { name: '展示设置', exact: true })
      await settings.focus()
      await settings.press('Enter')
      dialog = page.getByRole('dialog').last()
      await expect(dialog.getByLabel('展示标题', { exact: true })).toHaveValue('林陈新婚志喜')
      await expect(dialog.getByRole('img', { name: '活动照片', exact: true })).toBeVisible()
      await healthyPage(page, fixture)
      await capture(page, `${mode}-display-settings`)
      await closeDialogWithKeyboard(page, settings)
      const audit = page.getByRole('button', { name: '操作记录', exact: true }).first()
      await audit.focus()
      await audit.press('Enter')
      await expect(page.getByRole('dialog').getByText('陈先生', { exact: true })).toBeVisible()
      await capture(page, `${mode}-audit`)
      await closeDialogWithKeyboard(page, audit)
      await healthyPage(page, fixture)
    })

    test('profile and email password verification remain reachable', async ({ page, context }) => {
      const fixture = await installDesignFixture(context)
      await page.goto('/account/center')
      const edit = page.getByRole('button', { name: '编辑', exact: true })
      await edit.focus()
      await edit.press('Enter')
      await expect(page.getByRole('dialog').getByRole('textbox').first()).toBeVisible()
      await capture(page, `${mode}-profile-editor`)
      await closeDialogWithKeyboard(page, edit)
      const password = page.getByRole('button', { name: '修改密码', exact: true })
      await password.focus()
      await password.press('Enter')
      const dialog = page.getByRole('dialog').last()
      await dialog.getByLabel(/旧密码|原密码/).fill('DesignOldPass123!')
      await dialog.getByRole('button', { name: '下一步', exact: true }).click()
      await dialog.getByLabel('新密码', { exact: true }).fill('DesignNewPass123!')
      await dialog.getByRole('button', { name: '下一步', exact: true }).click()
      await expect(dialog.getByRole('button', { name: /发送.*验证码/ })).toBeVisible()
      await capture(page, `${mode}-password-email-verification`)
      await closeDialogWithKeyboard(page, password)
      await healthyPage(page, fixture)
    })

    test('membership issuance shows the selected verified email and code result', async ({
      page,
      context,
    }) => {
      const fixture = await installDesignFixture(context)
      await page.goto('/membership/manage')
      const trigger = page.getByRole('button', { name: '核款并发码', exact: true }).first()
      await trigger.click()
      const dialog = page.getByRole('dialog').last()
      await dialog.getByRole('combobox').first().fill('admin')
      await expect(page.getByText('admin · 陈先生', { exact: true })).toBeVisible()
      await dialog.getByRole('combobox').first().press('ArrowDown')
      await dialog.getByRole('combobox').first().press('Enter')
      await expect(dialog.getByLabel('收件邮箱', { exact: true })).toHaveValue('admin@example.com')
      const selectedPackage = dialog.getByRole('combobox').nth(1)
      await selectedPackage.focus()
      await selectedPackage.press('ArrowDown')
      await selectedPackage.press('Enter')
      await dialog.getByLabel('收款参考号', { exact: true }).fill('DESIGN-OFFLINE-001')
      await capture(page, `${mode}-membership-issue`)
      await noPageOverflow(page)
      await dialog.getByRole('button', { name: '核款并发码', exact: true }).click()
      const result = page.getByRole('dialog').last()
      await expect(result.getByRole('textbox', { name: '授权码', exact: true })).toHaveValue(
        'GIFT-DESIGN-2026-ONLY',
      )
      await expect(result.getByText('admin@example.com', { exact: true })).toBeVisible()
      await capture(page, `${mode}-membership-issued`)
      await result.getByRole('button', { name: /关闭/ }).click()
      await expect(result).toBeHidden()
      await healthyPage(page, fixture)
    })
  })
}

test('mobile registration reset and email binding remain usable with larger text', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const fixture = await installDesignFixture(context, { boundEmail: false })
  await page.goto('/login')
  await page.getByRole('button', { name: '注册', exact: true }).click()
  let form = page.getByRole('region', { name: '注册账号', exact: true })
  await expect(form.getByLabel('用户名', { exact: true })).toBeVisible()
  await expect(form.getByRole('img', { name: '图形验证码', exact: true })).toBeVisible()
  await capture(page, 'mobile-registration')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: '登录', exact: true })).toBeVisible()
  await page.getByRole('button', { name: '忘记密码', exact: true }).click()
  form = page.getByRole('region', { name: '忘记密码', exact: true })
  await expect(form.getByLabel('用户名', { exact: true })).toBeVisible()
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' })
  const sendCode = form.getByRole('button', { name: /发送.*验证码/ })
  await expect
    .poll(() => sendCode.evaluate((button) => button.scrollHeight <= button.clientHeight + 1))
    .toBe(true)
  const reset = form.getByRole('button', { name: '重置密码', exact: true })
  await reset.scrollIntoViewIfNeeded()
  await expect(reset).toBeVisible()
  await healthyPage(page, fixture)
  await capture(page, 'mobile-reset-root-text-200')
  await page.keyboard.press('Escape')
  await page.goto('/account/center')
  const bind = page.getByRole('button', { name: '绑定邮箱', exact: true })
  await bind.focus()
  await bind.press('Enter')
  await expect(page.getByRole('dialog').getByRole('textbox').first()).toBeVisible()
  await capture(page, 'mobile-email-binding')
  await closeDialogWithKeyboard(page, bind)
  await healthyPage(page, fixture)
})

test('rendered contrast and controls follow light dark light without a reload', async ({
  page,
  context,
}, testInfo) => {
  const fixture = await installDesignFixture(context)
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await page.goto('/login')
  const login = page.getByRole('button', { name: '登录', exact: true })
  const username = page.getByLabel('用户名', { exact: true })
  await username.fill('design-admin')
  await expect(login).toBeEnabled()
  const readings = []
  for (const appearance of ['light', 'dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme: appearance, reducedMotion: 'reduce' })
    const textBrightness = () =>
      username.evaluate((element) => {
        const rgb = getComputedStyle(element)
          .color.match(/[\d.]+/g)!
          .slice(0, 3)
          .map(Number)
        return rgb.reduce((sum, value) => sum + value, 0) / 3
      })
    if (appearance === 'dark') await expect.poll(textBrightness).toBeGreaterThan(180)
    else await expect.poll(textBrightness).toBeLessThan(100)
    const colors = await buttonContrast(login)
    const input = await username.evaluate((element) => ({
      color: getComputedStyle(element).color,
      background: getComputedStyle(element).backgroundColor,
    }))
    readings.push({ appearance, ...colors, input })
    await healthyPage(page, fixture)
  }
  expect(readings[1]!.background).not.toBe(readings[0]!.background)
  expect(readings[2]!.background).toBe(readings[0]!.background)
  await testInfo.attach('rendered-primary-button-contrast', {
    body: JSON.stringify(readings, null, 2),
    contentType: 'application/json',
  })
})

test('larger root text preserves actions on users activities and membership', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  const fixture = await installDesignFixture(context)
  for (const [path, action, id] of [
    ['/system/User', '新增', 'users'],
    ['/gift-registry/events', '新建活动', 'events'],
    ['/membership/manage', '核款并发码', 'membership'],
  ]) {
    await page.goto(path!)
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' })
    const trigger = page.getByRole('button', { name: action, exact: true }).first()
    await trigger.scrollIntoViewIfNeeded()
    await expect(trigger).toBeVisible()
    await trigger.focus()
    await trigger.press('Enter')
    await expect(page.getByRole('dialog').last()).toBeVisible()
    await capture(page, `root-text-200-${id}`)
    await closeDialogWithKeyboard(page, trigger)
    await healthyPage(page, fixture)
  }
})

test('English can be selected and stays usable on narrow representative pages', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const fixture = await installDesignFixture(context)
  await page.goto('/login')
  await page.getByRole('button', { name: '语言', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
  await capture(page, 'mobile-en-login')
  for (const [path, id] of [
    ['/system/User', 'users'],
    ['/gift-registry/events', 'events'],
    ['/membership', 'membership'],
  ]) {
    await page.goto(path!)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('heading', { level: 1 }).first()).toContainText(/[A-Za-z]/)
    await healthyPage(page, fixture)
    await capture(page, `mobile-en-${id}`)
  }
})
