# CalenderJS Roadmap

> **最后更新**: 2026-10-16

## RFC 状态总览

| RFC  | 标题                                                                                             | 状态            | 优先级 | 备注                                                                          |
| ---- | ------------------------------------------------------------------------------------------------ | --------------- | ------ | ----------------------------------------------------------------------------- |
| 0002 | [Event DSL](rfc/completed/0002-event-dsl.md)                                                     | **Implemented** | —      | standalone 已归档；Calendar/Generator 债分别归 0005/0011                      |
| 0005 | [Calendar Component](rfc/completed/0005-calendar-component.md)                                   | **Implemented** | **P1** | 只含日历本体；后续子项（0017 傘下 7 项）均已落地                              |
| 0017 | [Calendar follow-ons](rfc/completed/0017-calendar-follow-ons.md)                                 | **Implemented** | **P1** | Umbrella（7 项子 RFC 均已落地）                                               |
| 0018 | [Gate edit and delete with canPerform](rfc/completed/0018-gate-actions-with-can-perform.md)      | Implemented     | **P1** | child of 0017                                                                 |
| 0019 | [Merge runtime description into display events](rfc/completed/0019-merge-runtime-description.md) | Implemented     | **P1** | child of 0017                                                                 |
| 0020 | [Drag events to a new time](rfc/completed/0020-drag-events-to-new-time.md)                       | Implemented     | **P2** | child of 0017                                                                 |
| 0021 | [Resize event duration by dragging the edge](rfc/completed/0021-resize-event-duration.md)        | Implemented     | **P2** | child of 0017                                                                 |
| 0022 | [Animate calendar view switches](rfc/completed/0022-animate-view-switch.md)                      | **Implemented** | **P3** | child of 0017                                                                 |
| 0023 | [Virtualize large event lists](rfc/completed/0023-virtualize-event-list.md)                      | **Implemented** | **P3** | child of 0017                                                                 |
| 0024 | [Rename eventDSL to eventTypeDefinitions](rfc/completed/0024-rename-event-dsl-property.md)       | Implemented     | **P1** | child of 0017                                                                 |
| 0004 | [React Package & Demo](rfc/completed/0004-react-demo-site.md)                                    | **Implemented** | —      | @calenderjs/react + demos/react                                               |
| 0009 | [Calendar Component (数据驱动)](rfc/completed/0009-calendar-component.md)                        | **Superseded**  | —      | 由 RFC-0005 取代；归档 `completed/0009-*`                                     |
| 0010 | [Week View 布局修复](rfc/completed/0010-week-view-layout-fix.md)                                 | **Implemented** | —      | Google Calendar 风格布局                                                      |
| 0016 | [周视图表头与时段列对齐](rfc/completed/0016-week-view-column-alignment.md)                       | **Implemented** | —      | 滚动条不再只压缩时段网格；与 0010 的 key 错位无关                             |
| 0013 | [修复今天高亮显示](rfc/completed/0013-fix-today-handling.md)                                     | **Implemented** | —      | MonthView/DayView/WeekView                                                    |
| 0008 | [Calendar API 重新设计](rfc/completed/0008-calendar-component-api-redesign.md)                   | **Implemented** | —      | 属性/状态分层、observedAttributes、getter/setter                              |
| 0011 | [Event 数据模型与 DSL 集成](rfc/completed/0011-event-data-model-integration.md)                  | **Implemented** | **P1** | `data` 与 EventDataGenerator 均已落地，单测与 E2E 完备                        |
| 0012 | [Calendar 插件机制](rfc/completed/0012-calendar-plugin-mechanism.md)                             | Implemented     | **P2** | 依赖 0005/0011；按 Event.type 注册渲染器                                      |
| 0014 | [EventRuntime 时间字段时区语义](rfc/completed/0014-event-runtime-timezone-field-semantics.md)    | **Implemented** | **P1** | 显式 IANA 时区解析；未声明时保持 UTC                                          |
| 0015 | [React Demo 浏览器端到端验收](rfc/completed/0015-react-demo-e2e.md)                              | **Implemented** | **P1** | 归档 `completed/0015-*`；场景 39/39 + demo src 覆盖门禁                       |
| 0006 | [Documentation & Examples](rfc/rejected/0006-documentation-and-examples.md)                      | Rejected        | **P3** | site 已有基础框架，文档内容待补全                                             |
| 0007 | [VS Code Extension & Online Editor](rfc/rejected/0007-vscode-extension-and-online-editor.md)     | Rejected        | **P4** | 未来特性                                                                      |
| 0003 | [Multi-Tenant Service](../../site/.spec/rfc/0003-multi-tenant-service.md)                        | Future Plan     | **P5** | **规格已迁至兄弟仓** `../site/.spec/rfc/`；本仓无正文；勿在本仓/`./site` 实现 |
| 0025 | [CI: Pull Request Workflow (Unit + E2E)](rfc/completed/0025-ci-pull-request-workflow.md)         | **Implemented** | —      | PR 并行 unit-test + e2e-test（三引擎 + RFC-0015 覆盖率门槛）                  |

## 关键架构决策（2026-03-15 确认）

| 决策                       | 选择                                         | 说明                                                                  |
| -------------------------- | -------------------------------------------- | --------------------------------------------------------------------- |
| Calendar 与 DSL 关系       | **DSL 驱动**                                 | Calendar 接受 EventRuntime，用于增强渲染/验证/行为；无 runtime 时降级 |
| Event vs Appointment       | **Appointment 是业务概念，Event 是技术模型** | DSL 定义业务类型，编译后生成符合 Event 接口的数据                     |
| DSL 形态                   | **文本 DSL**                                 | PEG.js 解析文本语法为 AST，TypeScript 对象是 AST 内存表示             |
| 扩展数据字段               | **`data`**（替代 `extra`）                   | Event.data 存放 DSL 定义的业务字段，语义更准确                        |
| event-dsl vs event-runtime | **编译时 vs 运行时分离**                     | event-dsl 是开发时工具，event-runtime 是生产依赖，tree-shaking 友好   |
| 过时 RFC 处理              | **重写更新**                                 | RFC-0002/0005 已重写对齐当前架构                                      |
| 0002 角色                  | **standalone（非 umbrella）**                | 一号一 concern；集成债由 0005/0011/0012 各自收口，不回灌 0002         |

## 里程碑

### M1: 核心组件 (Completed)

- [x] RFC-0005 基础渲染（DayView/WeekView/MonthView）
- [x] RFC-0002: Event DSL（语法、编译器、运行时）
- [x] RFC-0010: WeekView 布局修复
- [x] RFC-0013: 今天高亮修复

### M2: React 集成 (Completed)

- [x] RFC-0004: @calenderjs/react 包 + React Demo

### M3: API 稳定化 (Completed)

- [x] RFC-0008: Calendar API 重新设计

### M4: DSL 集成 (Completed)

**执行序：关 0002 → 0011 → 0017 (0018-0024) → 0005。**

1. **关 RFC-0002** — **已完成**
   - [x] Acceptance 收窄到：语法 / 编译管线 / Schema·TS 生成 / EventRuntime 契约 / 包测绿
   - [x] 剥除错挂的 Calendar 集成、EventDataGenerator、`extra`→`data`（归 0005/0011）
   - [x] `specify archive 0002` → `rfc/completed/0002-event-dsl.md`
2. **已完成（见证）**
   - [x] RFC-0014: EventRuntime 时间字段时区语义
   - [x] RFC-0015: React Demo 浏览器端到端验收
   - [x] `extra` → `data` 代码落地（TASK 对账 → Done；正式关单在 0011）
3. **跟 0002 之后完成**
   - [x] RFC-0011: EventDataGenerator + data 契约对账关单
   - [x] RFC-0017: Calendar follow-ons（0018, 0019, 0020, 0021, 0022, 0023, 0024 全部落地）
   - [x] RFC-0005: 日历本体关单。已全面接入 DSL 驱动与运行时校验
4. **不挡 M4 主线（下一阶段）**
   - [ ] RFC-0012: 插件机制（M5）

### M5: 插件生态

- [ ] RFC-0012: Calendar 插件机制

### M6: 文档与工具

- [ ] RFC-0006: 完整文档体系
- [ ] RFC-0007: VS Code 扩展

### M7: 服务化 (Future)

- [ ] RFC-0003: 多租户日历服务（规格在 `../site/.spec/rfc/0003-*`，非本仓）

## 已实现的包

| 包                               | 状态                                                                                                                                                  | 说明                                                          |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `@calenderjs/core`               | Implemented                                                                                                                                           | 核心模型、上下文、工具函数                                    |
| `@calenderjs/calendar`           | Implemented                                                                                                                                           | WSX 日历组件（月/周/日视图，DSL 驱动，拖拽/伸缩/动画/虚拟化） |
| `@calenderjs/event-model`        | Implemented                                                                                                                                           | Event 接口 SSOT、验证器、JSON Schema                          |
| `@calenderjs/event-dsl`          | Implemented                                                                                                                                           | PEG.js 语法、解析器、编译器、生成器                           |
| `@calenderjs/event-runtime`      | Implemented                                                                                                                                           | EventRuntime：验证、渲染、权限                                |
| `@calenderjs/date-time`          | Implemented                                                                                                                                           | 日期时间工具函数                                              |
| `@calenderjs/react`              | Implemented                                                                                                                                           | React 日历封装（Calendar、ResizableSplitter）                 |
| `@calenderjs/react-event-editor` | Implemented                                                                                                                                           | React Event DSL 编辑器（Monaco）                              |
| `@calenderjs/monaco-event-dsl`   | Implemented                                                                                                                                           | Monaco Editor DSL 语言插件                                    |
| `site/`                          | Implemented                                                                                                                                           | WSX 官网（i18n、路由、文档）                                  |
| `demos/react/`                   | Implemented                                                                                                                                           | React Demo（DSL 编辑器 + Calendar）                           |
| 0026                             | [Calendar readonly/edit mode](rfc/completed/0026-calendar-readonly-edit-mode.md)                                                                      | Implemented                                                   |
| 0027                             | [RFC-demo coverage golden rule](rfc/completed/0027-rfc-demo-coverage-rule.md)                                                                         | Implemented                                                   |
| 0028                             | [Agent-friendly skills for calenderjs usage](rfc/completed/0028-agent-friendly-skills.md)                                                             | Implemented                                                   |
| 0029                             | [Fix WeekView hour-cell key collision breaking drag/click per column](rfc/completed/0029-week-view-hour-cell-key-collision.md)                        | Implemented                                                   |
| 0030                             | [拖拽交互重构：原生 HTML5 DnD 换成 pointer-event 自建引擎 (Umbrella)](rfc/completed/0030-drag-interaction-rework.md)                                  | Implemented                                                   |
| 0031                             | [共用 pointer-event 拖拽引擎 (child of 0030)](rfc/completed/0031-pointer-drag-engine.md)                                                              | Implemented                                                   |
| 0032                             | [WeekView 接入 pointer-event 拖拽 (child of 0030)](rfc/completed/0032-week-view-pointer-drag.md)                                                      | Implemented                                                   |
| 0033                             | [DayView 接入 pointer-event 拖拽 (child of 0030)](rfc/completed/0033-day-view-pointer-drag.md)                                                        | Implemented                                                   |
| 0034                             | [Resize 拖拽改时长实时预览 (child of 0030)](rfc/completed/0034-resize-live-preview.md)                                                                | Implemented                                                   |
| 0035                             | [拖拽/resize 改时间不应被 validate 规则拦截](rfc/completed/0035-drag-rejection-feedback.md)                                                           | Implemented                                                   |
| 0036                             | [MonthView 事件拖拽改日期](rfc/completed/0036-month-view-drag-move.md)                                                                                | Implemented                                                   |
| 0037                             | [DayView/WeekView 拖拽与 resize 支持 15 分钟粒度](rfc/completed/0037-quarter-hour-drag-snap.md)                                                       | Implemented                                                   |
| 0038                             | [日历事件编辑弹窗 (Umbrella)](rfc/completed/0038-event-edit-popup-umbrella.md)                                                                        | Implemented                                                   |
| 0039                             | [双击/快捷键触发事件编辑弹窗 (child of 0038)](rfc/completed/0039-event-edit-trigger.md)                                                               | Implemented                                                   |
| 0040                             | [事件编辑弹窗：多字段表单 (child of 0038)](rfc/completed/0040-event-edit-form.md)                                                                     | Implemented                                                   |
| 0041                             | [RFC 0041: RFC 验收测试门槛](rfc/completed/0041-test-quality-gates.md)                                                                                | Implemented                                                   |
| 0042                             | [Monaco 编辑器首次加载暗色主题不生效](rfc/completed/0042-monaco-dark-theme-race.md)                                                                   | Implemented                                                   |
| 0043                             | [CI 门禁与 main 分支保护](rfc/completed/0043-ci-main-pr-gates.md)                                                                                     | Implemented                                                   |
| 0044                             | [编辑保存接入 proposeEventUpdate 通知 host (child of 0038 (child of 0038)](rfc/completed/0044-edit-save-propose-update.md)                            | Implemented                                                   |
| 0045                             | [官网 demo 同步事件编辑能力(RFC-0039/0044 (child of 0038)](rfc/completed/0045-site-demo-sync-event-editing.md)                                        | Implemented                                                   |
| 0046                             | [新增 @calenderjs/vue 包与 demos/vue（验证框架中立设计）](rfc/completed/0046-vue-wrapper-package.md)                                                  | Implemented                                                   |
| 0047                             | [新增 demos/wsx 原生 Web Component 技术 demo](rfc/completed/0047-wsx-demo-app.md)                                                                     | Implemented                                                   |
| 0048                             | [新增 apps/calendarify：Google/Outlook 日历聚合 SaaS（验证 calenderjs 生产可用性 + 自助注册与订阅分级）](rfc/rejected/0048-calendarify-prod-proof.md) | Rejected                                                      |
| 0049                             | [calendarify 双向同步（webhook 订阅 + 冲突合并）](rfc/pending/0049-calendarify-bidirectional-sync.md)                                                 | Rejected（已迁移至 ../calenderify RFC-0002）                  |
| 0050                             | [calendarify 多租户/团队共享日历与权限分级](rfc/pending/0050-calendarify-multi-tenant.md)                                                             | Rejected（已迁移至 ../calenderify RFC-0003）                  |
| 0051                             | [calendarify 支持 iCloud/通用 CalDAV 日历源](rfc/pending/0051-calendarify-caldav-icloud.md)                                                           | Rejected（已迁移至 ../calenderify RFC-0004）                  |
| 0052                             | [Demo readonly/editable mode toggle](rfc/completed/0052-demo-mode-toggle.md)                                                                          | Implemented                                                   |
| 0053                             | [Add mode prop to @calenderjs/vue](rfc/completed/0053-vue-mode-prop.md)                                                                               | Implemented                                                   |
| 0054                             | [Add root CONTRIBUTING.md, LICENSE, CODE_OF_CONDUCT.md, CHANGELOG.md](rfc/completed/0054-root-governance-files.md)                                    | Implemented                                                   |
| 0055                             | [Calendar i18n: locale and overridable UI messages](rfc/completed/0055-calendar-i18n.md)                                                              | Implemented                                                   |
