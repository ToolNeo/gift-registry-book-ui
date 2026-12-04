# 界面设计规范

在线礼簿的视觉重点是礼簿内容。管理界面以安静的表面、清晰的文字和蓝色操作引导用户完成录入、查询、配置与核款；传统活动配色和手写文字保留在礼簿画布中。

## 颜色与字体

`src/shared/styles/tokens.css` 与 `src/app/providers/theme.ts` 分别为普通样式和 Ant Design Vue 提供同一套语义色。系统深色偏好变更时，两者一起切换；页面不另设一套局部主题，也不修改品牌配置的选择。

| 用途           | 浅色      | 深色      |
| -------------- | --------- | --------- |
| 页面底色       | `#f5f5f7` | `#151517` |
| 内容表面       | `#ffffff` | `#222225` |
| 正文           | `#1d1d1f` | `#f5f5f7` |
| 次要文字       | `#62626a` | `#b5b5bc` |
| 主要动作与链接 | `#0066cc` | `#7ab8ff` |
| 成功状态       | `#22734a` | `#7ed6a3` |

对表面颜色计算的 sRGB 对比度：浅色正文16.83:1、次要文字6.04:1、蓝色5.57:1；深色分别为14.57:1、7.78:1、7.65:1。深色蓝色按钮使用深色文字，避免浅蓝背景上白字对比不足。状态同时保留文字或图标，不能只用颜色表达。

导航、表单和正文使用系统字体栈。正文默认15px、辅助文字13px，页面标题28px；使用字重与留白表达层级，避免小字号浅色文字。金额、计数和表格数字使用等宽数字特性。礼簿的手写字体属于内容表现，不受管理端字体替换影响。

## 页面与控件

- 宽屏保持品牌、主导航、侧栏与内容之间的稳定关系；页面标题直接置于背景上，主动作放在标题或列表操作区，避免重复的标题白卡。
- 查询区与表格在同一内容容器里，用间距和细分隔线区分。高级条件逐步展开，已有条件不能因折叠丢失。
- 数据表在自己的区域内横向滚动，不用拆碎姓名、账号或角色来挤进窄屏。窄屏取消固定操作列，所有列与动作仍可滚动到达；自定义列宽和表格配置由调用方保留控制。
- 正文卡片使用12px圆角，独立弹层使用20px圆角；阴影只为层级服务，不能用连续嵌套卡片代替信息组织。
- 表单标签持续可见，错误靠近任务。弹窗只承载当前任务，长表单在弹层内部滚动，操作区保持可达；取消操作与已存在的确认规则保留。
- 桌面常规控件高度36px，手机关键控件触控区域至少44px；图标按钮必须提供可读的辅助技术名称。原生输入和已有Ant组件优先。
- 加载、错误与空状态分别表达；错误提供原任务的重试入口，空列表不显示伪造数据。

## 适配与可访问性

所有布局依据可用宽度重新排列，320px宽度下仍可触达所有功能；表格允许局部滚动，表单和主从视图在窄屏堆叠。不要用 `overflow-x: hidden` 隐藏布局问题。

桌面提供可见键盘焦点与跳至内容链接，侧栏折叠、移动菜单、语言及账号操作保留辅助标签。按系统减少动态效果偏好关闭非必要过渡；减少透明度或提高对比度时，导航回到不透明表面。正文内容区域不使用玻璃效果。

文字放大时，容器应增高或重新排列，不依赖固定文本高度裁切重要内容。窄屏输入字号至少16px等效以避免浏览器聚焦时不必要的缩放。传统礼簿画布仍使用自身的单列缩字与分页规则。

## 依据与适用范围

此Web界面采用Apple Human Interface Guidelines的通用原则，组件仍使用Vue与Ant Design Vue；不复制原生窗口装饰或引入新的操作系统约定。

- [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)的Vision与Mobility：文字对比、文本放大、控制尺寸和多种输入方式。
- [Layout](https://developer.apple.com/design/human-interface-guidelines/layout)的Visual hierarchy与Adaptability：对齐、分组、逐步展开，以及尺寸变化时保持功能一致。
- [Typography](https://developer.apple.com/design/human-interface-guidelines/typography)的Ensuring legibility与Conveying hierarchy：字号、字重和清晰层级。
- [Entering data](https://developer.apple.com/design/human-interface-guidelines/entering-data)的Best practices：清楚的字段标签、合理选择与即时校验。
- [Modality](https://developer.apple.com/design/human-interface-guidelines/modality)的Best practices：单一任务、明显的退出方式和避免多个弹层叠加。

上述色值、字号、断点和组件组合是本项目针对礼簿任务的设计选择，不是Apple原生平台认证或通用强制规格。
