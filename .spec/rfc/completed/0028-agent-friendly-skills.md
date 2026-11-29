# RFC 0028: Agent-friendly skills for calenderjs usage

**Status:** Implemented

## Summary

新增 `skills/calenderjs-usage/SKILL.md`（Agent Skill 格式），教会任何来操作这个仓库之外、**消费** calenderjs 的 AI agent：怎么装、怎么在 React 里用、怎么在原生/Vue 等框架里用底层 Web Component `<wsx-calendar>`、常见坑（SSR 占位、DSL 写法、EventRuntime 接线）。目标读者是另一个项目里的 agent，不是本仓的开发 agent（本仓已有 `docs/llm-guide.md` 服务后者，两者不重复）。

## Problem

当前 `docs/llm-guide.md` / `AGENTS.md` / `llms.txt` 都是**面向本仓维护者**的文档——讲这个 monorepo 自己怎么开发、RFC 流程、包依赖关系。没有一份文档是写给"我是另一个项目的 agent，我想把 `@calenderjs/calendar` 装进我的项目里用"这种场景的。

具体空白：

- 没有任何地方写"怎么 `pnpm add @calenderjs/calendar`，然后在非 React 项目（比如 Vue、原生 HTML）里直接用 `<wsx-calendar>` 标签"——而这其实是可行的，因为 calendar 包底层就是标准 Web Component，不依赖 React。
- React 用法虽然 demo 里有，但没有抽成一份独立、agent 可以直接照抄的"最小可用代码"参考。
- 没有一份"DSL 怎么写、EventRuntime 怎么接、mode/readonly（RFC-0026，已 Implemented 并归档）怎么配"的速查文档。

## Goals

- 新增 `skills/calenderjs-usage/SKILL.md`，覆盖：
  - 安装：`pnpm add @calenderjs/calendar`（WC 本体）、`@calenderjs/react`（React 封装，可选）。
  - 原生/Angular 等无专属封装场景：直接用 `<wsx-calendar>` 自定义元素 + property 赋值（`events`/`eventTypeDefinitions`/`eventRuntime`/`mode`），不需要任何框架封装。
  - React 场景：`import { Calendar } from "@calenderjs/react"`，最小可用代码片段（对齐 demo 实际用法，不是臆造 API）。
  - Vue 场景：`import { Calendar } from "@calenderjs/vue"`（RFC-0046 已落地的薄封装，对齐 `demos/vue` 实际用法），不是臆造 API，也不用再退回原生 `<wsx-calendar>`。
  - Event DSL 最小示例（抄 `demos/react/src/App.tsx` 里的 `DEFAULT_DSL`），以及 EventRuntime 怎么编译/接线。
  - 常见坑：SSR 场景的 isClient 占位（`packages/react/src/Calendar.tsx` 的 `isClient` 处理）、`eventDSL` 已废弃改用 `eventTypeDefinitions`。
- Skill 文档保持和实际代码同步——这份文档本身也要被 RFC-0027 的"demo/文档先跑通再关单"纪律约束：写完先在一个空项目里实际跑一遍再关单，不是照代码推测。
- 和 `docs/llm-guide.md` 明确分工：`llms.txt` / `docs/llm-guide.md` 一句话注明"开发本仓用 llm-guide；**消费**这个库用 `skills/calenderjs-usage/SKILL.md`"，避免两份文档互相打架。

## Non-goals

- 不新增或修改 `@calenderjs/vue` 本身的实现——RFC-0046 已经落地这个薄封装包，本 RFC 只负责在 skill 文档里准确描述它的用法，不碰 `packages/vue` 源码。
- 不覆盖 RFC-0007（VS Code 插件/在线编辑器，已 Rejected）范畴的工具。
- 不做成一个独立发布的 npm 包或网站，先落在仓库内 `skills/` 目录，是否对外单独发布是后续决策。
- 不替代或重写 `docs/llm-guide.md`，只做好分工交叉引用。

## Design

涉及文件：

- 新增 `skills/calenderjs-usage/SKILL.md`：主文档，按 Goals 列的几块内容组织。
- `llms.txt` / `docs/llm-guide.md`：各加一行交叉引用，指向新 skill 文档，并注明读者分野（本仓开发者 vs 外部消费者）。
- 内容来源：`demos/react/src/App.tsx`（实际可跑的 React 用法与 DSL 示例）、`demos/vue`（实际可跑的 Vue 用法）、`packages/calendar/src/Calendar.wsx` 的 `observedAttributes`/getter-setter（含 RFC-0026 新增的 `mode`，WC 原生用法的属性清单）、`packages/react/src/Calendar.tsx`（React props 定义与 SSR 占位逻辑，含 `mode` prop）、`packages/vue/src`（Vue 封装的 props/emits 定义）。
- RFC-0026 已 Implemented 并归档，`mode` 属性从一开始就是本 RFC 文档的一部分，不是事后补充项。

## Acceptance

- `skills/calenderjs-usage/SKILL.md` 存在，且其中给出的每一段代码片段都在一个干净的临时项目里实际跑通过（React 一次、Vue 一次、原生 HTML + `<wsx-calendar>` 一次），不是凭代码读出来的推测写法。
- 文档里的属性/API 名称（`eventTypeDefinitions`、`eventRuntime`、`mode` 等）和当前 `Calendar.wsx` 实际的 `observedAttributes`/getter 名字逐一核对一致。
- `llms.txt` 能看到指向新 skill 的链接，且读者分工说明清楚（开发本仓 vs 消费本仓产出的包）。
- `mode`（RFC-0026，已归档）用法在 skill 文档里出现，三种消费方式各自怎么配都有说明——原生 WC 和 React 是原生 prop/property；Vue 目前没有 `mode` prop（见下方验收记录的已知缺口），文档明确记录这个缺口并给出 `getElement()` + 原生 property 的 fallback 写法，不是假装它存在。

## 验收记录（实际跑过，非代码推断）

- `skills/calenderjs-usage/SKILL.md` + `skill-release.json` + `LICENSE` 已创建，通过 Skillify 自带校验器（`node scripts/validate-skill.mjs skills/calenderjs-usage`）和 `npx skills add . --list`（发现 1 个 skill，描述正确显示）。
- 每段代码片段实际跑过（临时 vitest 测试，验证后已删除，未提交）：
  - 原生用法：`packages/calendar` 下用真实 `Calendar.wsx` 构造 `<wsx-calendar>`，设置 `view`/`date`/`events`/`eventTypeDefinitions`/`mode`，确认 getter 返回值与文档一致，含 `mode` 在 `editable`/`readonly` 间切换。
  - React 用法：`packages/react` 下渲染真实 `Calendar` 组件，传入文档里完全相同的 props（含 `mode`），确认底层元素属性被正确设置。
  - Vue 用法：`packages/vue` 下用 `@vue/test-utils` 挂载真实 `Calendar.vue`，传入文档里的 props（不含 `mode`，因为它不存在）；另外单独验证了文档里给出的 `mode` fallback 写法（`getElement()` 拿到底层元素后直接设置 `mode` property）确实能工作。
- **发现的框架中立缺口（已汇报给用户，未在本 RFC 内修复）**：`@calenderjs/vue` 的 `CalendarProps`（`packages/vue/src/types.ts`）缺少 RFC-0026 的 `mode` prop——只在 Web Component 和 React 封装里落地了，违反 AGENTS.md 4a 条框架中立原则。按用户决定，本 RFC 不碰 `packages/vue` 源码，只在 skill 文档里如实记录这个缺口和已验证的 fallback 用法，不隐瞒、不假装已修复。该缺口已拆分为独立的 RFC-0053（Add mode prop to @calenderjs/vue）跟踪，不在本 RFC 内修复。
- `docs/llm-guide.md`、`llms.txt` 均已加入读者分野交叉引用，`pnpm validate:docs` 通过。
- 属性名逐一核对：`view`/`date`/`events`/`user`/`mode` 是 `Calendar.wsx` 的 `observedAttributes`；`eventTypeDefinitions`/`eventRuntime` 是 property-only（未进 `observedAttributes`）；两者在文档里都有区分说明。
