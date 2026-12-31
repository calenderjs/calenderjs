# RFC 0055: Calendar i18n: locale and overridable UI messages

**Status:** Implemented

## Summary

为 `@calenderjs/calendar`（`<wsx-calendar>` 及月/周/日视图）、内置事件详情插件、`@calenderjs/react` 与 `@calenderjs/vue` 增加 BCP 47 `locale` 与可覆盖 `messages` 机制。未设置 `locale` 时完整保留现有中文输出以保持向后兼容；设置 `locale="en"` 时工具栏、日期标题、星期名、事件数量、展开/收起、拖拽缩放提示、新建默认标题、React SSR 占位符以及内置事件详情插件均不包含中文文本或中文标点（`、`）。

## Problem

在 [calenderjs/calenderjs#24](https://github.com/calenderjs/calenderjs/issues/24) 中报告：`@calenderjs/calendar` 与 `@calenderjs/react` 0.4.0 中所有 UI 文案均为硬编码中文，且没有 `locale` 属性或文案覆盖机制，非中文宿主应用（如英文 Next.js 应用）会看到 `今天`、`月`、`周`、`日`、`日 一 二 …`、`1 个事件`、`收起`、`+N 更多`、`拖拽修改时长`、`加载中...` 以及事件详情里的中文标签与 `、` 分隔符。

受影响位置：

- `packages/calendar/src/Calendar.wsx`：prev/next `aria-label`、today/view 按钮、`年/月/日` 标题格式、新建事件默认标题 `新事件`
- `packages/calendar/src/views/MonthView.wsx`：星期名、`收起`、`+N 更多`
- `packages/calendar/src/views/WeekView.wsx`：星期名、`N 个事件`、resize handle `title`
- `packages/calendar/src/views/DayView.wsx`：日期标题、`N 个事件`、resize handle `title`
- `packages/calendar/src/plugins/built-in.ts`：事件详情字段标签、兜底文案与分隔符
- `packages/react/src/Calendar.tsx`：SSR 占位符 `加载中...`
- `packages/vue/src/Calendar.vue`：同步透传 `locale` / `messages`

## Goals

- 在 `<wsx-calendar>` 及子视图（`wsx-month-view`、`wsx-week-view`、`wsx-day-view`）上支持 `locale`（BCP 47）和 `messages`（`Partial<CalendarMessages>`，attribute 模式支持 JSON 字符串）。
- 使用 `Intl.DateTimeFormat(locale, ...)` 格式化月/周/日标题、星期名和事件详情时间；无效 BCP 47 标签安全回退到 `en`。
- 支持覆盖剩余所有 UI 字符串与计数模板（支持字符串 `{count}` 或 `(count: number) => string` 函数）。
- 内置事件详情插件（`defaultPlugin`、`appointmentPlugin`）及 `EventDetailPluginRegistry` 支持可选 `{ locale, messages }` 配置。
- `@calenderjs/react` 和 `@calenderjs/vue` 作为薄绑定层透传 `locale` 和 `messages`，React SSR 占位符同步本地化且保持零顶层 value import 以避免 SSR 报错。
- 未设置 `locale` 时保持现有中文输出不变。

## Non-goals

- 不引入第三方 i18n 运行时依赖（如 `i18next`、`react-intl`）。
- 不内置大量语言包；除默认中文（`ZH_MESSAGES`）和英文回退（`EN_MESSAGES`）外，其他语言通过 `Intl.DateTimeFormat` + `messages` 覆盖满足。
- 不改变用户传入事件数据本身（如 `event.title`、`event.data.location`）的语言。
- 不改变现有 `firstDayOfWeek = 0`（周日开始）布局约定。

## Design

### 1. 框架中立原则（AGENTS.md 4a）

所有 i18n 核心逻辑与默认文案集中在 `@calenderjs/calendar`：

- **原生 WSX (`<wsx-calendar>`)**：支持 `locale` / `messages` 属性与 HTML attribute（`messages` attribute 解析 JSON 字符串；property 支持函数型计数模板）。
- **React (`@calenderjs/react`)**：`<Calendar locale="en" messages={{ today: "Now" }} />`，薄绑定层透传至底层 `<wsx-calendar>` property；SSR 占位符按 `messages?.loading` 与 `locale` 切换（仅使用 `import type` 引用 `@calenderjs/calendar`）。
- **Vue (`@calenderjs/vue`)**：`<Calendar locale="en" :messages="{ today: 'Now' }" />`，薄绑定层通过 `syncProps` 和 `watch` 同步到底层 `<wsx-calendar>` property。

### 2. 文件与模块

- `packages/calendar/src/i18n.ts`：导出 `CalendarMessages`、`CountMessage`、`ZH_MESSAGES`、`EN_MESSAGES`、`normalizeLocale`、`isChineseLocale`、`resolveCalendarMessages`、`parseMessagesInput`、`formatCountMessage`、`getWeekdayNames`、`formatMonthTitle`、`formatWeekRange`、`formatDayTitle`、`formatEventDateTime`。
- `packages/calendar/src/Calendar.wsx`：接入 `locale` / `messages`（`observedAttributes`、`UPGRADABLE_PROPS`、`onAttributeChanged`、getter/setter）；向子视图透传 `locale` attribute，并在 `onRendered()` 及 `set messages` 时通过 property 同步 `messages`（避免 `JSON.stringify` 丢失函数值）。
- `packages/calendar/src/views/{MonthView,WeekView,DayView}.wsx`：接入 `locale` / `messages`，替换全部硬编码中文文案与日期/星期格式；`MonthView` 表头 `key` 改为 `month-day-header-${index}` 避免短星期重复 key。
- `packages/calendar/src/plugins/{types,EventDetailPluginRegistry,built-in}.ts`：`describe(event, options?)` 增加可选 `EventDetailDescribeOptions`（`{ locale?, messages? }`），注册表构造函数支持默认 options。
- `packages/calendar/src/{index,types}.ts` 与 `*.wsx.d.ts`：导出 i18n 工具与类型，更新声明。
- `packages/react/src/{Calendar.tsx,index.ts}`：透传 `locale` / `messages`，本地化 SSR 占位符，类型重导出 `CalendarMessages`。
- `packages/vue/src/{types.ts,Calendar.vue,index.ts}`：透传 `locale` / `messages`，类型重导出 `CalendarMessages`。
- Demos（RFC-0027 & 4a）：`demos/react/src/App.tsx`、`demos/vue/src/App.vue`、`demos/wsx/{index.html,src/main.ts}` 新增语言切换按钮（默认中文 ↔ `en`），并将 `{ locale }` 传递给 `detailRegistry.describe()`。
- 文档技能：`skills/calenderjs-usage/SKILL.md` 补充 `locale` 与 `messages` 示例。

## Test Plan

### 单元测试（要求通过率 100%）

- `packages/calendar/src/__tests__/i18n.test.ts`：覆盖 `normalizeLocale`、`isChineseLocale`、`resolveCalendarMessages`、`parseMessagesInput`、`formatCountMessage`、`getWeekdayNames`、`formatMonthTitle`、`formatWeekRange`、`formatDayTitle`、`formatEventDateTime`、非法 BCP 47 回退、部分覆盖与函数模板，并断言 `en`/`fr` 无中文字符。
- `packages/calendar/src/__tests__/Calendar.i18n.test.ts`：验证未设置 `locale` 保留中文、`locale="en"`（attribute 与 property）在月/周/日视图无中文字符、`messages` 字符串与函数覆盖、动态切换与重置、升级前赋值补写。
- `packages/calendar/src/__tests__/EventDetailPluginRegistry.test.ts`：验证 `defaultPlugin`、`appointmentPlugin` 和 `EventDetailPluginRegistry` 在 `{ locale: "en" }`、构造函数默认选项、调用级覆盖与自定义 `messages` 下的行为且无中文字符或 `、`。
- `packages/react/src/__tests__/Calendar.test.tsx`：验证 `locale`/`messages` prop 透传、省略、更新/重置，以及 `renderToStaticMarkup` 下 SSR 占位符本地化。
- `packages/vue/src/__tests__/Calendar.test.ts`：验证 `locale`/`messages` prop 挂载同步与 `setProps` 动态更新/重置。

### E2E 测试（要求适用级别 100% 通过）

- **P0**：不适用本 RFC 单独新增，既有核心交互与权限/拖拽回归由现有 E2E 套件覆盖验证。
- **P1**：`demos/react/e2e/locale.spec.ts` — 默认中文工具栏 → 切换 `en` → 遍历月/周/日视图断言英文工具栏、星期/标题/计数/缩放提示且日历 UI 区域无中文字符 → 点击事件验证英文详情标签 → 切回默认中文。
- **P2**：不适用本 RFC 单独新增，边界输入（非法 BCP 47、空字符串、JSON 解析失败、升级前赋值）由单元测试覆盖。

### 覆盖率门槛

- 对受影响的生产包（`@calenderjs/calendar`、`@calenderjs/react`、`@calenderjs/vue`）分别运行 vitest 覆盖率报告，按可覆盖行数加权计算的聚合行覆盖率须高于 80%。

## Acceptance

- 使用 `locale="en"` 时，月视图、周视图、日视图、React SSR 占位符以及内置事件详情插件输出不包含中文字符或中文顿号 `、`。
- 未设置 `locale` 时保留现有中文输出。
- `messages` 覆盖可定制按钮、视图名、事件数量、`+N 更多`/收起、缩放提示、新建默认标题、加载中及详情字段标签与兜底值。
- `pnpm build`（含 `verify:bundles`）、`pnpm test`、`pnpm lint`、`pnpm typecheck`、`pnpm format:check`、`pnpm validate:docs`、`pnpm test:e2e` 全部通过。
- 在真实浏览器中验证 `demos/react`、`demos/vue`、`demos/wsx` 三个消费端切换 `locale="en"` 后的月/周/日视图与事件详情显示正常。

## 验收记录（实际跑过，非代码推断）

- **单元测试（100% 通过率）**：
  - `@calenderjs/calendar`：19/19 文件，173 passed（含新增 `i18n.test.ts` 11 项、`Calendar.i18n.test.ts` 4 项及扩展 `EventDetailPluginRegistry.test.ts` 2 项；25 项为既有 skipped）。
  - `@calenderjs/react`：13/13 passed（含新增 `locale`/`messages` 透传、重置及 `renderToStaticMarkup` SSR 占位符 3 项）。
  - `@calenderjs/vue`：13/13 passed（含新增 `locale`/`messages` 挂载透传及动态更新/重置 2 项）。
- **聚合行覆盖率（vitest v8）**：
  - `packages/calendar`：617/646（95.51%；`i18n.ts` 174/174 = 100%，`plugins/built-in.ts` 78/78 = 100%，`plugins/EventDetailPluginRegistry.ts` 40/41 = 97.56%；注：v8 不直接插桩 `.wsx` 源码，`.wsx` 视图由 `Calendar.i18n.test.ts` 与浏览器 E2E 覆盖）。
  - `packages/react`：248/434（57.14%；`Calendar.tsx` 为 248/278 = 89.2%，未修改的 `ResizableSplitter.tsx` 为 0%）。
  - `packages/vue`：170/204（83.33%）。
  - 按可覆盖行数加权聚合：1035/1284 = **80.61%**（> 80% 基线）。
- **E2E 测试与覆盖率门禁**：
  - 新增 `demos/react/e2e/locale.spec.ts`（P1）：在 Chromium、Firefox、WebKit 三引擎均 100% 通过；修复了 `<wsx-calendar>` 派发事件携带 ISO 字符串时间时 `Intl.DateTimeFormat.format()` 抛出 `Invalid time value` 的真实问题（`formatEventDateTime` 兼容 `Date | string`）。
  - Chromium 全量套件：57/57（100.0%）通过，0 failed，0 flaky。
  - RFC-0015 `demos/react/src` 覆盖率门禁：`lines` 117/119（98.32% ≥ 94%）、`statements` 119/122（97.54% ≥ 94%）、`functions` 70/72（97.22% ≥ 90%）、`branches` 128/140（91.43% ≥ 90%），门禁通过。
  - 本地 macOS 三引擎全量跑（171 项）中 169/171 通过；失败 2 项均为既有 `demos/react/e2e/demo.spec.ts`（第 78、415 行）Firefox 日视图 `dblclick` 超时（与提交 `29926a6` 记录的本地 Firefox 稳定性问题一致，Chromium 全绿）。
- **真实浏览器验证（Chromium，dev server，零 pageerror）**：
  - `demos/react`：默认中文 → 切换 `en` → 月/周/日视图无中文 UI 文案且 `resize` title 为 `Drag to resize` → 点击事件详情标签为 `Start time:` / `End time:` / `Attendees:` / `Location:` 且无中文或 `、` → 切回中文正常。
  - `demos/vue`（UTC 时区以匹配 demo 的 UTC 事件时间戳）：同上全部通过，0 pageerror。
  - `demos/wsx`（UTC 时区以匹配 demo 的 UTC 事件时间戳）：同上全部通过，0 pageerror。
- **文档与技能同步**：
  - 已更新 `skills/calenderjs-usage/SKILL.md`（并通过 Skillify `validate-skill.mjs` 校验）、`packages/calendar/README.md`、`packages/react/README.md`、`packages/vue/README.md`（新增）、`apps/site/public/docs/guide/getting-started.md`、`README.md`、`CHANGELOG.md`、`AGENTS.md`（新增 4b 规范与任务路由）、`docs/llm-guide.md`。
- **构建与静态检查**：
  - `scripts/verify-package-bundles.mjs` 中 `packages/calendar` 的 `maxBytes` 由 `140_000` 调整至 `160_000`（产物 `index.mjs` 为 146,774 bytes，仅增加约 11.8 KB i18n 代码，未放宽任何外部依赖约束）。
  - `pnpm build`（含 `verify:bundles`）、`pnpm lint`、`pnpm typecheck`、`pnpm format:check`、`pnpm validate:docs` 均通过。
- **可完全替换的 `i18n` 适配器扩展**：
  - 新增 `CalendarI18n`、`CalendarFormatters`、`ResolvedCalendarI18n`、`parseI18nInput` 与 `resolveCalendarI18n`，支持消费者通过 `i18n` property/prop 完整替换 `t()` 翻译器、`weekdays` 7 元组及全部日期/范围/时间 `formatters`（覆盖 `Calendar.wsx`、月/周/日视图、`EventDetailPluginRegistry`、内置插件、`@calenderjs/react` 及 SSR 占位符、`@calenderjs/vue`）。
