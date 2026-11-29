# RFC 0053: Add mode prop to @calenderjs/vue

**Status:** Implemented

## Summary

`@calenderjs/vue` 的 `CalendarProps`（`packages/vue/src/types.ts`）补上 RFC-0026 新增的 `mode`（`"editable" | "readonly"`）prop，对齐 `@calenderjs/react` 已有的实现，消除框架中立缺口。

## Problem

RFC-0026 把 `mode` attribute/property 加到了 `packages/calendar/src/Calendar.wsx`（Web Component 层）和 `packages/react/src/Calendar.tsx`（React 封装），但没有同步到 `packages/vue/src/Calendar.vue`/`types.ts`。这违反 AGENTS.md 4a 条框架中立原则——新能力只在部分框架封装里落地。

现状发现于 RFC-0028（agent-friendly skills 文档）撰写期间：写 Vue 用法示例时核对源码，确认 `CalendarProps` 只有 `view`/`date`/`events`/`user`/`eventTypeDefinitions`，没有 `mode`。临时 workaround 是通过 `getElement()` 拿到底层元素后手动设置 `mode` property，但这不是本该有的 prop-level 体验，和 React 封装不对等。

## Goals

- `packages/vue/src/types.ts` 的 `CalendarProps` 加 `mode?: "readonly" | "editable"`。
- `packages/vue/src/Calendar.vue`：`syncProps()`、`onMounted` 初始同步、新增一个 `watch(() => props.mode, ...)`，风格对齐现有 `view`/`date`/`events`/`user`/`eventTypeDefinitions` 的处理方式。
- 单测覆盖：`mode` prop 透传到底层 `wsx-calendar` property，对齐 `packages/react/src/__tests__/Calendar.test.tsx` 里 RFC-0026 新增的那两个测试的风格。
- 更新 `skills/calenderjs-usage/SKILL.md` 里 Vue 用法示例，补上 `mode` prop，移除"已知缺口"的措辞和 fallback workaround 段落。

## Non-goals

- 不改变 `mode` 的语义或 Web Component 层实现——RFC-0026 已经定好，本 RFC 只是补齐 Vue 封装这一层的薄绑定。
- 不处理其它可能存在的 React/Vue 封装属性不对等问题（如果发现其它缺口，另开 RFC）。

## Design

涉及文件：

- `packages/vue/src/types.ts`：`CalendarProps` 加 `mode?: "readonly" | "editable"`。
- `packages/vue/src/Calendar.vue`：`syncProps()` 里加 `if (props.mode !== undefined) element.mode = props.mode;`；新增对应的 `watch`；`onMounted` 的初始同步已经调用 `syncProps()`，不需要额外改动。
- `packages/vue/src/__tests__/Calendar.test.ts`：新增 `mode` prop 透传测试。
- `skills/calenderjs-usage/SKILL.md`：更新 Vue 用法示例，去掉"已知缺口"段落。

## Acceptance

- `packages/vue` 单测新增并通过：`mode` prop 设置后，底层元素的 `mode` property 正确反映。
- `packages/vue` typecheck/lint 通过。
- 真实浏览器验证（遵循 RFC-0027 金科玉律）：`demos/vue`（如果有暴露 mode 的方式）或手动在浏览器控制台通过 Vue 组件 prop 设置 `mode="readonly"`，确认拖拽行为和 RFC-0026 验证过的 React/原生版本一致。
- `skills/calenderjs-usage/SKILL.md` 更新后，Vue 用法示例和 React 示例在 `mode` 这块对等，不再需要 fallback workaround 说明。

## 验收记录（实际跑过，非代码推断）

- `packages/vue` 单测：11/11 通过（含本 RFC 新增 2 项：`mode` prop 透传、`mode` prop 变化时同步到底层 property）。
- `packages/vue` typecheck（`vue-tsc --noEmit`）、lint（`eslint src`）均通过。
- `skills/calenderjs-usage/SKILL.md` 的 Vue 示例（含 `mode`）通过临时 vitest 测试验证后已删除，未提交。
- 真实浏览器验证（`pnpm --filter @calenderjs/demos-vue dev`，Chrome，demo 默认 month 视图，通过控制台在真实 Vue 组件管理的 `wsx-calendar` 元素上设置 `mode`）：`mode="readonly"` 下拖拽"团队会议"事件，`event-update-denied` 正确触发，事件视觉上未移动；切回 `mode="editable"` 后同样拖拽操作成功提交，显示"已更新事件: 团队会议"确认提示——与 RFC-0026 在 React/原生场景下验证过的行为一致。
- `skills/calenderjs-usage/SKILL.md` 的 Vue 示例已更新，移除"已知缺口"段落和 fallback workaround，和 React 示例对等。
