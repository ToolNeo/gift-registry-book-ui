---
name: gift-display-recovery
description: 排查或修改宾客展示屏的轮询、断线恢复、翻页跟随或链接撤销。仅调整字体、配色或管理表单时跳过。
---

# 宾客展示屏同步

从 [useDisplay](../../../src/modules/gift-registry-manager-ui/hooks/useDisplay.ts) 区分临时断线和授权失效。排查凭据时核对 [展示请求](../../../src/modules/gift-registry-manager-ui/api/index.ts) 使用的 `publicRequest` 和 `X-Gift-Display-Token`。

- 本轮请求完成两秒后再查版本。正常时版本不变就保留当前页。断线时保留最后一屏，恢复后即使版本相同也重取快照。
- 403 或 404 立即清屏并停止轮询。切换活动或令牌后丢弃旧响应，卸载后不再发请求。
- 首次打开取尾页。自动同步按 `latestEntrySeq` 增长跟随新登记，普通更正保留当前页，手动翻页优先。

时序问题用 `pnpm test:gift tests/gift/display.test.ts` 验证。涉及真实页面清屏或分页时，选跑 [工作台浏览器用例](../../../tests/gift/workspace.spec.ts) 中的 `responsive display pages`，用模拟数据核对画面和请求。
