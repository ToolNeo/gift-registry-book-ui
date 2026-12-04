import type { BrowserContext, Route } from '@playwright/test'
import project from '../../project.config.json' with { type: 'json' }
import type { ServerMenu } from '../../src/shared/auth/types'
import type {
  DisplaySettings,
  GiftEntry,
  GiftEvent,
} from '../../src/modules/gift-registry-manager-ui/types'
import type {
  AuthorizationCode,
  MembershipPackage,
  MembershipStatus,
} from '../../src/modules/membership-manager-ui/types'
import { brandingUploadImages } from '../fixtures/images'

const actions = [
  'view',
  'query',
  'save',
  'add',
  'update',
  'delete',
  'action',
  'bind-user',
  'bind',
  'assert',
  'import',
  'export',
  'groupUpdate',
  'groupDelete',
  'down',
  'backup',
  'restore',
  'redeem',
  'issue',
  'revoke',
]
const leaf = (code: string, name: string, url: string): ServerMenu => ({
  id: code,
  code,
  name,
  url,
  granted: true,
  buttons: actions.map((id) => ({ id, name: id, granted: true })),
})
const systemPages = [
  ['system/User', '用户管理', '/system/User'],
  ['system/Role', '角色管理', '/system/Role'],
  ['system/Menu', '菜单管理', '/system/Menu'],
  ['system/Permission', '权限资源', '/system/Permission'],
  ['system/Department', '组织管理', '/system/Department'],
  ['system/Positions', '职位管理', '/system/positions'],
  ['system/Basis', '基础配置', '/system/Basis'],
  ['system/Dictionary', '数据字典', '/system/Dictionary'],
  ['system/Log', '日志中心', '/system/Log'],
  ['system/Log/Access', '访问日志', '/logger/access'],
  ['system/Log/System', '系统日志', '/system/Log/System'],
] as const
export const designMenus: ServerMenu[] = [
  {
    id: 'gift-root',
    code: 'gift',
    name: '礼簿',
    granted: true,
    children: [
      leaf('gift-registry/Event', '活动礼簿', '/gift-registry'),
      leaf('gift-registry/Manage', '活动管理', '/gift-registry/events'),
    ],
  },
  {
    id: 'membership-root',
    code: 'membership',
    name: '会员',
    granted: true,
    children: [
      leaf('membership/Center', '会员中心', '/membership'),
      leaf('membership/Management', '会员管理', '/membership/manage'),
    ],
  },
  {
    id: 'system-root',
    code: 'system',
    name: '系统管理',
    granted: true,
    children: systemPages.map(([code, name, url]) => leaf(code, name, url)),
  },
]
export const photoUrl = '/api/file/static/20261204/33333333-3333-4333-8333-333333333333.png'
const at = new Date('2026-12-04T10:00:00+08:00').getTime()
const packages: MembershipPackage[] = [
  { id: 'DAY', name: '日卡', days: 1, priceCents: 200 },
  { id: 'WEEK', name: '周卡', days: 7, priceCents: 400 },
  { id: 'MONTH', name: '月卡', days: 30, priceCents: 800 },
  { id: 'QUARTER', name: '季卡', days: 90, priceCents: 2000 },
]

/** System and identity data come from dev:mock; only missing application domains are overlaid here. */
export async function installDesignFixture(
  context: BrowserContext,
  options: { language?: 'zh' | 'en'; boundEmail?: boolean } = {},
) {
  const now = Date.now()
  let membership: MembershipStatus = {
    state: 'VIP',
    vip: true,
    unlimited: true,
    expiresAt: now + 15 * 86400000 + 12345000,
    serverTime: now,
  }
  const events: GiftEvent[] = [
    {
      id: 'design-event',
      name: '林陈婚礼',
      eventDate: '2026-12-12',
      eventType: 'WEDDING',
      description: '良辰美景，亲友相聚。感谢每一份真挚的祝福。',
      status: 'ACTIVE',
      version: 3,
      createdAt: at,
      updatedAt: at,
      creatorName: '陈先生',
    },
    {
      id: 'design-closed',
      name: '周家乔迁',
      eventDate: '2026-11-20',
      eventType: 'HOUSEWARMING',
      description: '新居落成，邻里相聚。',
      status: 'CLOSED',
      version: 1,
      createdAt: at - 86400000,
      updatedAt: at,
      creatorName: '周先生',
    },
  ]
  const entries: GiftEntry[] = [
    {
      id: 'entry-a',
      eventId: 'design-event',
      seq: 1,
      name: '张先生',
      amountCents: 20000,
      paymentMethod: 'CASH',
      attendeeCount: 2,
      remark: '亲友同贺',
      status: 'VALID',
      version: 1,
      requestId: 'design-entry-a',
      createdAt: at,
      updatedAt: at,
      creatorName: '陈先生',
    },
    {
      id: 'entry-b',
      eventId: 'design-event',
      seq: 2,
      name: '李女士',
      amountCents: 30000,
      paymentMethod: 'WECHAT',
      attendeeCount: 3,
      remark: '阖家祝福',
      status: 'VALID',
      version: 1,
      requestId: 'design-entry-b',
      createdAt: at,
      updatedAt: at,
      creatorName: '陈先生',
    },
  ]
  const settings: Record<string, DisplaySettings> = {
    'design-event': { title: '林陈新婚志喜', photoUrl, columnsPerPage: 6, version: 3 },
    'design-closed': { title: '乔迁之喜', photoUrl: null, columnsPerPage: 6, version: 1 },
  }
  let code: AuthorizationCode = {
    id: 'design-code',
    userId: 'u1',
    username: 'admin',
    packageId: 'MONTH',
    days: 30,
    priceCents: 800,
    paymentReference: '线下收款 20261204-001',
    status: 'UNUSED',
    issuedAt: at,
    redeemedAt: null,
    issuerName: '陈先生',
    recipientEmail: 'admin@example.com',
    deliveryStatus: 'SENT',
  }
  const diagnostics = {
    pageErrors: [] as string[],
    consoleErrors: [] as string[],
    httpErrors: [] as string[],
    unhandled: [] as string[],
  }
  const pageOf = <T>(data: T[], query: Record<string, unknown> = {}) => ({
    data,
    total: data.length,
    pageIndex: Number(query.pageIndex || 0),
    pageSize: Number(query.pageSize || 20),
  })
  const json = (route: Route, result: unknown, status = 200) =>
    route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify({
        success: status < 400,
        status,
        result,
        ...(status >= 400 ? { message: 'Design fixture endpoint is not implemented' } : {}),
      }),
    })
  context.on('page', (page) => {
    page.on('pageerror', (error) => diagnostics.pageErrors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') diagnostics.consoleErrors.push(message.text())
    })
    page.on('response', (response) => {
      if (response.status() >= 400 && new URL(response.url()).pathname.startsWith('/api/'))
        diagnostics.httpErrors.push(`${response.status()} ${new URL(response.url()).pathname}`)
    })
  })
  // The test context may already have a page when the fixture is installed.
  for (const page of context.pages()) {
    page.on('pageerror', (error) => diagnostics.pageErrors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') diagnostics.consoleErrors.push(message.text())
    })
    page.on('response', (response) => {
      if (response.status() >= 400 && new URL(response.url()).pathname.startsWith('/api/'))
        diagnostics.httpErrors.push(`${response.status()} ${new URL(response.url()).pathname}`)
    })
  }
  await context.addInitScript(
    ({ namespace, language }) => {
      localStorage.setItem(`${namespace}:token`, 'mock-admin')
      if (!localStorage.getItem(`${namespace}:language`))
        localStorage.setItem(`${namespace}:language`, language)
    },
    { namespace: project.storageNamespace, language: options.language || 'zh' },
  )
  await context.route('**/api/**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const path = url.pathname.replace(/^\/api/, '')
    const method = request.method()
    let body: Record<string, unknown> = {}
    if (request.postData() && request.headers()['content-type']?.includes('application/json'))
      body = request.postDataJSON()
    if (url.pathname === photoUrl)
      return route.fulfill({ contentType: 'image/png', body: brandingUploadImages.logo })
    if (
      path === '/menu/user-own/tree' ||
      path === '/menu/_all/tree' ||
      /^\/menu\/role\/[^/]+\/_grant\/tree$/.test(path)
    )
      return json(route, designMenus)
    if (path === '/authorize/me')
      return json(route, {
        permissions: [
          'user',
          'role',
          'menu',
          'permission',
          'system_config',
          'dictionary',
          'organization',
          'position',
          'logger',
          'file',
          'gift-registry',
          'membership',
          'membership-admin',
        ].map((id) => ({ id, actions })),
      })
    if (path === '/system/config/front')
      return json(route, { title: '在线礼簿', headerTheme: 'light', showRecordNumber: false })
    if (path === '/permission/_query/' || path === '/permission/_query')
      return json(
        route,
        pageOf([
          {
            id: 'gift-registry',
            name: '礼簿管理',
            status: 1,
            actions: [
              { action: 'query', name: '查询' },
              { action: 'save', name: '保存' },
            ],
          },
          {
            id: 'membership-admin',
            name: '会员管理',
            status: 1,
            actions: [
              { action: 'query', name: '查询' },
              { action: 'issue', name: '核款发码' },
            ],
          },
        ]),
      )
    if (path === '/logger/access/_query')
      return json(
        route,
        pageOf([
          {
            id: 'design-access',
            ip: '127.0.0.1',
            url: '/gift-registry/events',
            action: '查询活动列表',
            httpMethod: 'POST',
            requestTime: at,
            responseTime: at + 28,
            userId: 'u1',
            username: 'admin',
            context: { username: 'admin' },
            exception: null,
          },
        ]),
      )
    if (path === '/logger/system/_query')
      return json(
        route,
        pageOf([
          {
            id: 'design-system',
            name: '礼簿服务',
            level: 'INFO',
            message: '活动数据同步完成',
            context: { server: 'design-node' },
            threadName: 'reactor-http',
            className: 'GiftRegistryService',
            createTime: at,
          },
        ]),
      )
    if (path === '/user/me/email' && method === 'GET' && options.boundEmail === false)
      return json(route, { bound: false })
    if (path === '/authorize/email/captcha/image' || path === '/authorize/captcha/image')
      return json(route, {
        key: 'design-captcha',
        base64: `data:image/png;base64,${brandingUploadImages.logo.toString('base64')}`,
      })
    if (path === '/authorize/register/username/_validate') return json(route, { valid: true })
    if (path === '/application/design-app/info') return json(route, { name: '礼簿开放应用' })
    if (path === '/application/sso/bind-code/design-binding')
      return json(route, { 应用: '礼簿开放应用', 账号: 'admin', 状态: '待绑定' })
    if (path === '/personal/token/design-token/_config')
      return json(route, {
        authType: 'password',
        authConfiguration: { encrypt: { enabled: false } },
      })
    if (path === '/membership/packages' || path === '/membership/admin/packages')
      return json(route, packages)
    if (path === '/membership/me') return json(route, membership)
    if (path === '/membership/history/_query')
      return json(
        route,
        pageOf([
          {
            id: 'history-a',
            packageId: 'MONTH',
            days: 30,
            priceCents: 800,
            beforeExpiresAt: null,
            afterExpiresAt: membership.expiresAt,
            redeemedAt: at,
          },
        ]),
      )
    if (path === '/membership/redeem') {
      membership = {
        ...membership,
        expiresAt: membership.expiresAt! + 86400000,
        serverTime: Date.now(),
      }
      return json(route, membership)
    }
    if (path === '/membership/admin/statistics')
      return json(route, {
        asOf: now,
        timeZone: 'Asia/Shanghai',
        expiringWithinDays: 7,
        activeVipCount: 128,
        expiringSoonCount: 12,
        expiredVipCount: 24,
        confirmedOrderCount: 186,
        paidUserCount: 152,
        totalConfirmedCents: 186800,
        todayConfirmedCents: 3200,
        monthConfirmedCents: 24800,
        unusedCodeCount: 8,
        redeemedCodeCount: 172,
        revokedCodeCount: 6,
        packages: packages.map((item, index) => ({
          packageId: item.id,
          confirmedOrderCount: 12 + index * 4,
          confirmedCents: item.priceCents * (12 + index * 4),
        })),
      })
    if (path === '/membership/admin/accounts/_query')
      return json(
        route,
        pageOf([
          {
            id: 'u1',
            userId: 'u1',
            username: 'admin',
            name: '陈先生',
            state: 'VIP',
            expiresAt: membership.expiresAt,
          },
        ]),
      )
    if (path === '/membership/admin/codes/_query') return json(route, pageOf([code]))
    if (path === '/membership/admin/recipients/_query')
      return json(route, [
        { userId: 'u1', username: 'admin', name: '陈先生', email: 'admin@example.com' },
      ])
    if (path === '/membership/admin/codes' && method === 'POST') {
      code = {
        ...code,
        id: 'design-issued',
        packageId: body.packageId as AuthorizationCode['packageId'],
        issuedAt: Date.now(),
      }
      return json(route, { authorization: code, code: 'GIFT-DESIGN-2026-ONLY', replayed: false })
    }
    if (/^\/membership\/admin\/codes\/[^/]+\/delivery$/.test(path))
      return json(route, {
        codeId: code.id,
        recipientEmail: code.recipientEmail,
        deliveryStatus: 'SENT',
      })
    if (path === '/gift-registry/usage') {
      const id = url.searchParams.get('eventId')
      return json(route, {
        membership,
        ownedActivityCount: events.length,
        activityLimit: null,
        canCreateEvent: true,
        eventId: id || null,
        entryCount: id ? entries.filter((row) => row.eventId === id).length : null,
        entryLimit: null,
        canCreateEntry: true,
        ownerUnlimited: true,
      })
    }
    if (path === '/gift-registry/events/_query') return json(route, pageOf(events, body))
    const eventMatch = path.match(/^\/gift-registry\/events\/([^/]+)(.*)$/)
    if (eventMatch) {
      const event = events.find((row) => row.id === eventMatch[1])
      const tail = eventMatch[2]
      if (!event) return json(route, null, 404)
      if (!tail && method === 'GET') return json(route, event)
      if (tail === '/display-settings' && method === 'GET') return json(route, settings[event.id])
      if (tail === '/entries/_query')
        return json(
          route,
          pageOf(
            entries.filter((row) => row.eventId === event.id),
            body,
          ),
        )
      if (tail === '/summary')
        return json(route, {
          totalAmountCents: 50000,
          totalEntries: 2,
          cashAmountCents: 20000,
          wechatAmountCents: 30000,
          totalAttendees: 5,
          unregisteredAttendeeEntries: 0,
        })
      if (tail === '/duplicate-names') return json(route, [])
      if (/^\/entries\/[^/]+\/audit$/.test(tail))
        return json(route, [
          {
            id: 'audit-a',
            eventId: event.id,
            entryId: 'entry-a',
            action: 'CREATE',
            beforeJson: null,
            afterJson: JSON.stringify(entries[0]),
            actorId: 'u1',
            actorName: '陈先生',
            reason: null,
            createdAt: at,
          },
        ])
    }
    const displayMatch = path.match(/^\/gift-registry\/display\/([^/]+)\/(version|snapshot)$/)
    if (displayMatch) {
      const event = events.find((row) => row.id === displayMatch[1])!
      if (displayMatch[2] === 'version') return json(route, { version: event.version })
      const pageSize = Math.min(Number(url.searchParams.get('pageSize') || 6), 6)
      return json(route, {
        event,
        settings: settings[event.id],
        version: event.version,
        latestEntrySeq: 2,
        entries: entries.filter((row) => row.eventId === event.id).slice(0, pageSize),
        total: 2,
        pageIndex: 0,
        pageSize,
      })
    }
    if (/^\/(gift-registry|membership)\//.test(path) || /^\/personal\/token\//.test(path)) {
      diagnostics.unhandled.push(`${method} ${path}`)
      return json(route, null, 501)
    }
    return route.continue()
  })
  return { diagnostics, events, entries, settings }
}

export type DesignFixture = Awaited<ReturnType<typeof installDesignFixture>>
