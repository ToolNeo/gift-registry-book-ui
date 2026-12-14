export interface DesignPage {
  id: string
  path: string
  title: string
  content?: string
  dataTable?: boolean
}

/** One entry per routable component; the second error path exercises the same ErrorView state. */
export const designPages: DesignPage[] = [
  { id: 'users', path: '/system/User', title: '用户管理', content: 'operator', dataTable: true },
  {
    id: 'roles',
    path: '/system/Role',
    title: '角色管理',
    content: 'Administrator',
    dataTable: true,
  },
  { id: 'menus', path: '/system/Menu', title: '菜单管理', content: '活动礼簿', dataTable: true },
  {
    id: 'permissions',
    path: '/system/Permission',
    title: '权限资源',
    content: '礼簿管理',
    dataTable: true,
  },
  { id: 'departments', path: '/system/Department', title: '组织管理', content: '研发部' },
  {
    id: 'positions',
    path: '/system/positions',
    title: '职位管理',
    content: '工程师',
    dataTable: true,
  },
  { id: 'settings', path: '/system/Basis', title: '基础配置' },
  { id: 'dictionary', path: '/system/Dictionary', title: '数据字典', content: '颜色字典' },
  { id: 'logs', path: '/system/Log', title: '访问日志', content: '查询活动列表', dataTable: true },
  {
    id: 'access-log',
    path: '/logger/access',
    title: '访问日志',
    content: '查询活动列表',
    dataTable: true,
  },
  {
    id: 'system-log',
    path: '/system/Log/System',
    title: '系统日志',
    content: '活动数据同步完成',
    dataTable: true,
  },
  { id: 'account', path: '/account/center', title: '个人中心', content: 'admin' },
  {
    id: 'account-bind',
    path: '/account/center/bind?code=design-binding',
    title: '第三方账号',
    content: '礼簿开放应用',
  },
  { id: 'login', path: '/login', title: '登录礼簿' },
  { id: 'oauth', path: '/oauth?client_id=design-app', title: '授权', content: '礼簿开放应用' },
  {
    id: 'wechat',
    path: '/oauth/wechat?code=design-callback',
    title: '授权码已接收，可返回订阅页面完成绑定',
  },
  { id: 'personal-authorize', path: '/share/authorize?personal_token=design-token', title: '授权' },
  {
    id: 'token-error',
    path: '/edge/token/design?proxy_error=授权已过期，请重新登录',
    title: '授权已过期，请重新登录',
  },
  {
    id: 'workspace',
    path: '/gift-registry?eventId=design-event',
    title: '电子礼簿',
    content: '张先生',
    dataTable: true,
  },
  {
    id: 'events',
    path: '/gift-registry/events',
    title: '活动管理',
    content: '林陈婚礼',
    dataTable: true,
  },
  {
    id: 'display',
    path: '/gift-registry/display/design-event#token=display-design-readonly',
    title: '林陈新婚志喜',
    content: '张先生',
  },
  { id: 'membership', path: '/membership', title: '会员中心', content: '授权码' },
  {
    id: 'membership-admin',
    path: '/membership/manage',
    title: '会员管理',
    content: '线下收款 20261204-001',
    dataTable: true,
  },
  { id: 'not-found', path: '/404', title: '页面不存在' },
]
export const forbiddenPage: DesignPage = { id: 'forbidden', path: '/403', title: '没有访问权限' }
