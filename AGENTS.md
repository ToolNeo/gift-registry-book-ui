# 在线礼簿前端

- 涉及礼簿业务、展示链接或接口时，从 [礼簿维护入口](GIFT-REGISTRY.md) 找对应契约。调整界面时优先沿用相邻组件和 `src/shared/styles/tokens.css`，需要设计依据时查 [设计规范](DESIGN.md)。
- 登记金额以整数分提交，未登记人数与零人有不同含义。管理端按服务端授权展示操作，宾客展示页不应依赖管理员登录。
- 礼簿逻辑用 `pnpm test:gift`，关键流程用 `pnpm test:gift:e2e`，页面布局可按场景选跑 `playwright.design.config.ts`。生产构建用 `pnpm build`。`build.sh` 还会推送镜像。
- 可直接用模拟数据复现问题，修复并复查受影响的场景。报告验证环境和未覆盖项，将模拟响应与真实联调结果分开。
