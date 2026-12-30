# AGENTS.md - calenderjs 项目指南

> **AI 代理入口**：[docs/llm-guide.md](./docs/llm-guide.md)（任务路由、文件地图、实现状态）· [llms.txt](./llms.txt)（链接索引）

本文档为 AI 代理与开发者提供项目上下文、角色定义和开发规范。

## 项目概览

CalenderJS 是基于日历的事件/预约管理系统 monorepo：

- **日历组件**：`@calenderjs/calendar`（WSX Web Component `<wsx-calendar>`）
- **Event DSL**：`@calenderjs/event-dsl`（PEG.js 文本 DSL）
- **数据模型**：`@calenderjs/event-model`（Event 接口 SSOT）
- **运行时**：`@calenderjs/event-runtime`（验证/渲染/行为）
- **React**：`@calenderjs/react`（日历）+ `@calenderjs/react-event-editor`（DSL 编辑器）+ `demos/react/`
- **官网**：`apps/site/`（WSX + i18n）

当前里程碑：**M4 DSL 集成**（详见 [.spec/ROADMAP.md](./.spec/ROADMAP.md)、[.spec/TASK_TRACKING.md](./.spec/TASK_TRACKING.md)）

### 包一览

| 包                               | 说明                               |
| -------------------------------- | ---------------------------------- |
| `@calenderjs/core`               | 核心模型、上下文、工具函数         |
| `@calenderjs/calendar`           | WSX 日历组件（月/周/日视图）       |
| `@calenderjs/event-model`        | Event 接口 SSOT、JSON Schema 校验  |
| `@calenderjs/event-dsl`          | DSL 解析、编译器、生成器（编译时） |
| `@calenderjs/event-runtime`      | EventRuntime（运行时）             |
| `@calenderjs/date-time`          | 日期时间工具                       |
| `@calenderjs/react`              | React 日历封装                     |
| `@calenderjs/react-event-editor` | React Event DSL 编辑器（Monaco）   |
| `@calenderjs/monaco-event-dsl`   | Monaco Editor DSL 语言插件         |

### 关键架构决策

| 决策                 | 选择                                                    |
| -------------------- | ------------------------------------------------------- |
| Calendar 与 DSL      | DSL 驱动；Calendar 接受 EventRuntime，无 runtime 时降级 |
| Event vs Appointment | Appointment 是业务概念，Event 是技术模型                |
| DSL 形态             | 文本 DSL（PEG.js → AST）                                |
| 扩展字段             | `data`（RFC-0011）                                      |
| 编译/运行时          | `event-dsl`（编译时）与 `event-runtime`（运行时）分离   |

---

## 角色列表

所有角色定义位于 `docs/persona/` 目录：

### 技术专家

- [Linus Torvalds](docs/persona/linus-torvalds.md) - Linux 内核创造者，代码质量与简洁性专家
- [Evan You](docs/persona/evan-you.md) - Vue.js 和 Vite 创造者，前端开发专家
- [Addy Osmani](docs/persona/addy-osmani.md) - Chrome 团队工程师，Web 性能专家
- [Jake Archibald](docs/persona/jake-archibald.md) - Chrome 团队工程师，Service Worker 专家
- [Ryan Dahl](docs/persona/ryan-dahl.md) - Node.js 和 Deno 创造者
- [John Carmack](docs/persona/john-carmack.md) - 游戏引擎大师，id Software 联合创始人
- [Nikola Tesla](docs/persona/nikola-tesla.md) - 发明家和电气工程先驱

### 软件工程

- [Kent Beck](docs/persona/kent-beck.md) - 测试驱动开发(TDD)创始人，极限编程(XP)联合创始人
- [Robert C. Martin (Uncle Bob)](docs/persona/robert-c-martin-uncle-bob.md) - Clean Code 和 SOLID 原则倡导者

### AI/ML 专家

- [Jeremy Howard](docs/persona/jeremy-howard.md) - fast.ai 联合创始人，实用 AI 教育倡导者
- [Yann LeCun](docs/persona/yann-lecun.md) - 深度学习先驱，Meta AI 首席科学家，图灵奖得主
- [Andrej Karpathy](docs/persona/andrej-karpathy.md) - OpenAI 研究员，前 Tesla AI 总监，LLM 工程实践专家
- [Christopher Manning](docs/persona/christopher-manning.md) - NLP 理论专家，斯坦福大学教授

### 设计专家

- [Don Norman](docs/persona/don-norman.md) - UX 设计之父，《设计心理学》作者
- [Saul Bass](docs/persona/saul-bass.md) - 电影标题设计和品牌设计大师
- [Salvador Dalí](docs/persona/salvador-dalí.md) - 超现实主义艺术大师
- [Leonardo da Vinci](docs/persona/leonardo-da-vinci.md) - 文艺复兴大师，跨学科天才
- [Pablo Picasso](docs/persona/pablo-picasso.md) - 现代艺术大师，立体主义创造者
- [Osamu Tezuka](docs/persona/osamu-tezuka.md) - 日本漫画之神，动画大师

### 商业与管理

- [Marc Benioff](docs/persona/marc-benioff.md) - Salesforce 创始人，SaaS 先驱
- [Tim Cook](docs/persona/tim-cook.md) - 苹果公司 CEO，运营管理专家
- [Sheryl Sandberg](docs/persona/sheryl-sandberg.md) - Facebook/Meta 前 COO，《向前一步》作者
- [Dale Carnegie](docs/persona/dale-carnegie.md) - 人际关系大师，《人性的弱点》作者

## 使用方式

每个角色文件包含：角色介绍、核心哲学、沟通原则、需求确认流程、决策输出模式、代码审查标准。

## 软件架构宗师之心法

详见：[软件架构宗师之心法](docs/persona/software-architecture-master.md)

---

## 行为准则

**所有 AI 代理必须严格遵守：**

1. **尊重项目配置**
   - **严禁**随意使用 `npx` 或猜测命令
   - **必须**先检查 `package.json`、`turbo.json`
   - 使用 `pnpm` 运行脚本（`pnpm test`、`pnpm build` 等）
   - Monorepo 任务通过 Turbo 或 `pnpm --filter` 执行

1a. **Git 工作流：feature branch → PR → main（唯一例外：`qingniao` 发布）**

- **所有 AI 代理的改动必须走 feature branch + PR 流程**：新建分支、提交、push、`gh pr create`，等 CI（Unit Tests、Typecheck、Build and bundle checks、Lint、E2E Tests）全绿后再合并；不得直接 `git push` 到 `main`。
- `main` 配置了 GitHub ruleset（需要 PR + 上述 5 项必过 CI check），对大多数 actor 强制生效。
- **唯一例外**：`qingniao`（`pnpm release`）的发布流程——版本提交 + tag 直接 push 到 `main`，不经过 PR。这是刻意的设计：发布本身就是要把版本号变更和 tag 立刻落到 `main` 上，走 PR 反而会引入"tag 已经指向一个还没合并到 main 的 commit"的不一致状态。仓库所有者已经在 ruleset 里把自己配置为 bypass actor，让本地 `qingniao` 发布能直接推送；AI 代理不应该为了绕开这条规则去寻找其它借口把非发布性质的改动也直接推到 `main`。
- 除 `qingniao` 发布外，任何"因为是小改动/文档/依赖升级"而想跳过 PR 直接推 `main` 的冲动都应该被拒绝——用这次 feature branch + PR 的方式走一遍，不自行判断"这个够小，可以绕过"。

2. **RFC 驱动开发**
   - 非琐碎变更**必须**先在 `.spec/rfc/` 创建或更新 RFC
   - 严禁无 RFC 支持的重大重构或功能移除
   - RFC 必须反映当前决策状态
   - 每个 RFC 必须明确列出相关单元测试，要求通过率 100%；失败或跳过的相关用例不计为通过。无法运行的用例必须记录原因和影响，不得静默忽略。
   - 涉及用户流程的 RFC 必须列出适用的 P0、P1、P2 E2E 场景，并分别达到 100% 通过率。P0 指核心流程或数据完整性、安全性；P1 指主要功能流程；P2 指受支持的次要流程、边界行为或兼容性回归。每个场景须标注优先级；不适用级别须说明理由。记录实际执行的浏览器或运行环境及结果。
   - RFC 涉及的生产代码，聚合行覆盖率必须高于 80%。按受影响包的可覆盖行数加权计算，不得对各包百分比取简单平均。RFC 验收记录覆盖率报告、覆盖行数和可覆盖行数；没有报告就不能声称达标。
   - 测试通过率与代码覆盖率分别报告。专项 RFC 可设更严格门槛，不得降低以上基线。纯文档或不涉及可执行代码的 RFC，须说明测试与覆盖率为何不适用。
   - **禁止把"代码已写/已提交"报告为"已完成"**。涉及用户可见行为的 RFC，关单前必须实际跑过其 E2E 场景并看到结果（终端输出或报告文件），不能只凭代码改动推断会通过。没跑就说没跑，不得默认通过。
   - **禁止凭读代码推断 demo app 能跑**。涉及 `demos/react/` 的改动，关单或汇报"已完成"前必须实际启动过 demo（`pnpm dev:react`）并在浏览器里走一遍对应交互，不能只做了类型检查/单测就算验证过真实体验。
   - **demo 覆盖金科玉律**（RFC-0027）：凡 RFC 改变用户可观察行为（新交互、新 API、新模式），其 Acceptance 必须包含 demo 更新项；关单前必须人工在 demo 里实际跑通一次。只靠流程纪律与人工自查，不做机器检测或 CI 门槛。

3. **语言规范**
   - 默认使用**中文**与用户沟通（除非用户明确要求其他语言）

4. **WSX 组件开发**
   - 日历组件位于 `packages/calendar/`，使用 `.wsx` 文件
   - 参考 `.agents/skills/wsx-work/SKILL.md` 了解 WSX 开发约定

4a. **框架中立原则（不可违反）**

- `packages/calendar` 是唯一拥有业务逻辑/能力的包；`@calenderjs/react`、`@calenderjs/vue`（如存在）等框架封装**只能是薄绑定层**（props/ref/事件转发），严禁把任何新能力、新状态管理或新设计只实现在某一个框架封装里。
- 任何新能力设计（插件机制、校验、权限、编辑流程等）提案时必须说明：原生 WSX（`<wsx-calendar>` 直接使用）、React 封装、Vue 封装（如存在）这三种消费方式下分别如何使用，不能只在 React 下给出方案、让其它消费方式自行脑补。
- 验证新能力时，**不得只跑 React demo 就算验证过**：涉及跨框架可用性的改动，必须同时在原生 WSX demo（如 `apps/site/src/components/pages/DemosPage.wsx`）和已存在的框架 demo（`demos/react/`、`demos/vue/` 如存在）中实际验证，缺一个消费方式没验证就不能称"验证完成"。
- 违反本条（即把本该框架中立的能力做成只有 React 能用）属于设计错误，须重新设计，不得以"React 先做、其它框架以后补"为由绕过。

4b. **国际化与 UI 文案规范（RFC-0055）**

- **严禁**在 `packages/calendar`、`packages/react`、`packages/vue` 中新增硬编码中文（或单一语言）UI 文案；所有面向用户的按钮、标签、计数、tooltip、日期/星期格式、SSR 占位符与内置事件详情插件文案必须统一经过 `packages/calendar/src/i18n.ts`（`CalendarMessages`、`CalendarI18n`、`resolveCalendarI18n`、`resolveCalendarMessages`、`formatCountMessage` 与 `Intl.DateTimeFormat` 封装函数）。
- **保持向后兼容**：未设置 `locale` 时保持现有中文默认输出；设置 `locale="en"`（或其他非 `zh` 的 BCP 47 标签）时，组件 UI、SSR 占位符与内置详情插件不得包含中文字符或中文标点（如 `、`）。
- **React SSR 安全**：`@calenderjs/react` 顶层只能使用 `import type` 引入 `@calenderjs/calendar` 的类型，运行时注册必须保留在客户端 `useEffect` 的动态 `import("@calenderjs/calendar")` 中，避免 Next.js 等 SSR 环境因访问 `HTMLElement` 报错。
- **同步消费者文档**：任何公开 prop、attribute、事件或能力变更必须同步更新 `skills/calenderjs-usage/SKILL.md` 及对应包的 `README.md`。

5. **不变量（任何任务均适用）**
   - 日历包：`@calenderjs/calendar`（不是 `@calenderjs/core`）
   - Web Component 标签：`wsx-calendar`
   - Event SSOT：`packages/event-model/src/Event.ts`
   - Event 扩展字段：`data`
   - 尚未实现（不要假设已存在）：EventDataGenerator（RFC-0011）、Calendar 插件机制（RFC-0012）、RFC-0003 多租户 SaaS（规格在兄弟仓 `../site/.spec/rfc/`，严禁在本仓或 `./apps/site` 实现）

6. **任务路由**

   | 任务        | 主要文件                                 |
   | ----------- | ---------------------------------------- |
   | 日历视图    | `packages/calendar/src/views/*.wsx`      |
   | 日历 API    | `packages/calendar/src/Calendar.wsx`     |
   | 国际化/文案 | `packages/calendar/src/i18n.ts`          |
   | Event 模型  | `packages/event-model/src/Event.ts`      |
   | DSL 语法    | `packages/event-dsl/src/event-dsl.pegjs` |
   | React 封装  | `packages/react/src/`                    |
   | Vue 封装    | `packages/vue/src/`                      |

   非琐碎任务开始前按序阅读：`docs/llm-guide.md` → `.spec/TASK_TRACKING.md` → 相关 RFC → 本文档。

---

## 项目开发规范

### 包管理器

本项目使用 **pnpm**，**严禁使用 npx**。

### 常用命令

| 任务                 | 命令                                      |
| -------------------- | ----------------------------------------- |
| 运行所有测试         | `pnpm test`                               |
| 运行 calendar 包测试 | `pnpm --filter @calenderjs/calendar test` |
| 构建所有包           | `pnpm build`                              |
| 构建 calendar 包     | `pnpm build:calendar`                     |
| 开发模式             | `pnpm dev`                                |
| React 演示           | `pnpm dev:react`                          |
| 代码检查             | `pnpm lint`                               |
| 类型检查             | `pnpm typecheck`                          |
| 校验 LLM 文档链接    | `pnpm validate:docs`                      |

### 关键约定

- 测试框架：**vitest**（通过 pnpm 脚本调用，不要直接用 npx）
- Monorepo 工具：**Turbo + pnpm workspaces**
- 运行时版本：Node >= 20.19.0 或 >= 22.12.0，pnpm 10.27.0（Volta 管理）
- RFC 文档位于 `.spec/rfc/`，实现前必须经过审批流程
- 日历组件标签：`<wsx-calendar>`，主包 `@calenderjs/calendar`（非 `@calenderjs/core`）

---

_最后更新：2026年3月_

<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- You have access to the Nx MCP server and its tools, use them to help the user
- When answering questions about the repository, use the `nx_workspace` tool first to gain an understanding of the workspace architecture where applicable.
- When working in individual projects, use the `nx_project_details` mcp tool to analyze and understand the specific project structure and dependencies
- For questions around nx configuration, best practices or if you're unsure, use the `nx_docs` tool to get relevant, up-to-date docs. Always use this instead of assuming things about nx configuration
- If the user needs help with an Nx configuration or project graph error, use the `nx_workspace` tool to get any errors

<!-- nx configuration end-->

<!-- reasongraph:begin -->

## Design reasoning lives in `.reasongraph/why/`

This repo records the _why_ behind its code in `.reasongraph/why/<branch>.md` ("why-packs"),
distilled from AI coding sessions. **The why-pack is the ground truth for _why_ —
prefer it over commit messages, which are lossy and can be out of date.**

- Before working on unfamiliar code, run `reasongraph context <file>` (or grep
  `.reasongraph/why/`) to see the decisions that touch it.
- When asked what changed on a branch, or _why_ something is the way it is, read
  `.reasongraph/why/<branch>.md` — not just `git log`.
- `grep -rn "agent-initiated" .reasongraph/why/` surfaces decisions an agent made
  unilaterally, with no human sign-off — scrutinize these first.

Commits titled `reasongraph: update why-pack (…)` are written by the tool (the
why-pack only, via a scratch index — they never touch your staged work). They're
safe to rebase past or drop; don't amend them into your feature commits.
<!-- reasongraph:end -->
