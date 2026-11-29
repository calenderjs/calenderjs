# RFC 0052: Demo readonly/editable mode toggle

**Status:** Implemented

## Summary

`demos/react` 新增一个 UI 控件，让用户在浏览器里直接切换 Calendar 的 `mode`（`"editable"` ↔ `"readonly"`，RFC-0026 已落地），能对比体验两种模式，而不需要打开浏览器控制台手动设置 property。

## Problem

RFC-0026 落地了 Calendar 的 `mode` attribute/property 和对应的拖拽拒绝/反馈逻辑，`packages/calendar`、`packages/react` 两层都已单测覆盖，也在真实浏览器里通过手动设置 `document.querySelector("wsx-calendar").mode = "readonly"` 验证过行为正确。但 `demos/react` 的 UI 本身没有任何暴露 `mode` 的控件——普通用户打开 `pnpm dev:react` 看不到、也摸不到这个功能，只有读代码或开控制台的人才知道它存在。

本 RFC 最初是 RFC-0027（demo coverage golden rule）的一个 Goal 条目（"demo 里应同时能演示 editable 与 readonly 两种模式的对比"），但 0027 的 Design/Non-goals 明确"不改动 `demos/react/src/App.tsx`"，与这条 Goal 自相矛盾。为了不丢失这个诉求，拆成独立 RFC 单独跟踪，不卡在 0027 的流程纪律主题里。

## Goals

- `demos/react/src/App.tsx` 新增一个开关（按钮或 toggle），在 `editable`/`readonly` 之间切换，绑定到 `<Calendar mode={...} />` 的 `mode` prop（RFC-0026 已暴露）。
- 切到 `readonly` 后，用户能在 UI 上直观感受到：拖拽手势仍可发起（视觉上跟手），但松手后事件弹回原位，不会真正改变时间（对应 RFC-0026 的既有行为，不是新实现）。
- 切回 `editable` 后行为恢复正常，和当前 demo 行为完全一致。

## Non-goals

- 不改变 Calendar 组件本身的 `mode` 语义或实现——RFC-0026 已经做完这部分，本 RFC 只是在 demo 层暴露一个 UI 入口。
- 不做权限模型或多用户场景的演示，仍是单一 `mode` 开关。
- 不影响 `demos/react` 默认视图（仍是 month，RFC-0027 已确认不需要改）。

## Design

涉及文件：

- `demos/react/src/App.tsx`：新增一个 `useState<"editable" | "readonly">("editable")` 状态 + 一个切换按钮（放在工具栏，对齐现有按钮风格），传给 `<Calendar mode={...} />`。
- `demos/react/e2e/demo-mode-toggle.spec.ts`：新增 E2E 场景，按 AGENTS.md 要求覆盖本 RFC 的用户流程（P2：切换模式后拖拽行为相应改变）。

## Acceptance

- 打开 `pnpm dev:react`，能看到新增的 mode 切换控件。
- 切到 readonly 后拖拽一个事件：视觉上能拖动，松手后弹回原位，不提交。
- 切回 editable 后同样操作能正常提交。
- 真实浏览器验证（遵循 RFC-0027 金科玉律）：关单前实际点击该控件并操作过，而非只凭代码推断。

## 验收记录（实际跑过，非代码推断）

- `demos/react/src/App.tsx` 新增 `calendarMode` state（`useState<"editable" | "readonly">("editable")`）、工具栏新增切换按钮（`data-testid="btn-toggle-mode"`，显示"🔓 可编辑"/"🔒 只读"），传给 `<Calendar mode={calendarMode} />`。
- `pnpm --filter @calenderjs/demos-react typecheck/lint` 均通过；`pnpm --filter @calenderjs/demos-react test` 4/4 通过（无回归）。
- 真实浏览器验证（`pnpm dev:react`，Chrome，默认 month 视图）：
  - 点击切换按钮进入"只读"模式后拖拽"团队会议"事件：`event-update-denied` 正确触发，事件视觉上未移动。
  - 再次点击按钮切回"可编辑"模式后同样拖拽操作：事件成功移动，显示"已更新事件: 团队会议"确认提示。
- **E2E（P2，chromium）**：`demos/react/e2e/demo-mode-toggle.spec.ts` 新增场景覆盖同一用户流程（切换只读→拖拽被拒绝停留原位→切回可编辑→拖拽成功提交），1/1 通过。全量 chromium E2E 套件（56 个场景）重跑无回归，全部通过。测试针对 `pnpm build:e2e` 构建产物运行，不是 dev server——首次本地跑漏了这一步导致按钮 selector 找不到，重新 `build:e2e` 后通过。
- 未修改 Calendar 组件本身语义，仅在 demo 层新增 UI 入口，符合 Non-goals。
