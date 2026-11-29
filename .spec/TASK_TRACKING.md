# CalenderJS Task Tracking

> **当前里程碑**: M4 - DSL 集成 (Completed)  
> **最后更新**: 2026-10-17  
> **执行序**: RFC-0002 / RFC-0011 / RFC-0017 (0018-0024) / RFC-0005 均已关单，M4 目标全量达成！

## 当前 Sprint: 跟 0002 之后 — 0011 → 0005

### 阶段 0: 关 RFC-0002 Event DSL — **已完成**

| #   | 任务                                                                              | 状态 | 文件                                    |
| --- | --------------------------------------------------------------------------------- | ---- | --------------------------------------- |
| 1   | Acceptance 收窄：仅语法/编译/Schema·TS/EventRuntime 契约/包测                     | Done | `.spec/rfc/completed/0002-event-dsl.md` |
| 2   | 实现状态表剥除 Calendar / EventDataGenerator / `extra`→`data`（改指向 0005/0011） | Done | `.spec/rfc/completed/0002-event-dsl.md` |
| 3   | 补 `**Status:**` + `## Summary`（specify validate）                               | Done | `.spec/rfc/completed/0002-event-dsl.md` |
| 4   | `specify archive 0002`                                                            | Done | `.spec/rfc/completed/0002-event-dsl.md` |
| 5   | ROADMAP / TASK / sync-check 对齐                                                  | Done | `.spec/`                                |

### 阶段 1: `extra` → `data` 对账 (RFC-0011 前置，代码已落地)

| #   | 任务                                                | 状态 | 文件                                             |
| --- | --------------------------------------------------- | ---- | ------------------------------------------------ |
| 1   | 重命名 Event.extra → Event.data                     | Done | `packages/event-model/src/Event.ts`              |
| 2   | 更新 EVENT_BASE_SCHEMA 中的 extra → data            | Done | `packages/event-model/src/validator.ts`          |
| 3   | 更新 EventValidator 中 validateExtra → validateData | Done | `packages/event-model/src/validator.ts`          |
| 4   | 更新 EventTypeDataModel.extraSchema → dataSchema    | Done | `packages/event-model/src/EventTypeDataModel.ts` |
| 5   | 更新 event-dsl 编译器输出                           | Done | `packages/event-dsl/src/compiler.ts`             |
| 6   | 更新 event-runtime 字段访问路径                     | Done | `packages/event-runtime/src/EventRuntime.ts`     |
| 7   | 更新 Calendar 组件（如有引用）                      | Done | `packages/calendar/src/Calendar.wsx`             |
| 8   | 更新 React demo                                     | Done | `demos/react/`                                   |
| 9   | 运行全量测试确认无回归                              | Done | —                                                |

### 阶段 2: EventDataGenerator (RFC-0011) — **已完成**

| #   | 任务                                     | 状态 | 文件                                 |
| --- | ---------------------------------------- | ---- | ------------------------------------ |
| 1   | 实现 EventDataGenerator 类               | Done | `packages/event-dsl/src/generators/` |
| 2   | 从 DSL 定义生成符合 Event 接口的数据实例 | Done | —                                    |
| 3   | 添加测试                                 | Done | —                                    |
| 4   | 导出到 event-dsl index.ts                | Done | `packages/event-dsl/src/index.ts`    |
| 5   | 更新 RFC-0011 状态 → Implemented         | Done | `.spec/rfc/0011-*`                   |

### 阶段 3: Calendar 本体 (RFC-0005) 与后续 (RFC-0017) — **已完成**

0005 只保留日历本体。从 0005 拆出的 7 项子 RFC 均已落地完成：

| 事项                            | RFC  | 状态 |
| ------------------------------- | ---- | ---- |
| 属性改名 `eventTypeDefinitions` | 0024 | Done |
| 编辑/删除前 `canPerform`        | 0018 | Done |
| 合并 `description` 与标题模板   | 0019 | Done |
| 拖到新时刻                      | 0020 | Done |
| 拖边缘改时长                    | 0021 | Done |
| 视图切换动画                    | 0022 | Done |
| 大量事件虚拟化                  | 0023 | Done |

日历本体已完整接入 Event DSL 与 EventRuntime 规则，单测 100% 通过，端到端 63 项测试（三引擎）全部通过。RFC-0005 与 RFC-0017 正式完成关闭。

### 阶段 4: EventRuntime 时间字段时区语义 (RFC-0014) — **已完成**

| #   | 任务                                       | 状态 | 文件                                         |
| --- | ------------------------------------------ | ---- | -------------------------------------------- |
| 1   | 定义 event/recurring/UTC 时区优先级        | Done | `.spec/rfc/completed/0014-*`                 |
| 2   | 实现时区感知的纯函数时间字段解析           | Done | `packages/event-runtime/src/time-field.ts`   |
| 3   | EventRuntime 接入统一解析                  | Done | `packages/event-runtime/src/EventRuntime.ts` |
| 4   | React demo 显式设置浏览器本地 IANA 时区    | Done | `demos/react/src/App.tsx`                    |
| 5   | 添加 UTC、IANA、重复事件和无效时区回归测试 | Done | `packages/event-runtime/src/__tests__/`      |
| 6   | 全量验证并更新 RFC 状态                    | Done | —                                            |

### RFC-0015: React Demo 浏览器端到端验收 — **已完成**

| #   | 任务                           | 状态 | 文件                                         |
| --- | ------------------------------ | ---- | -------------------------------------------- |
| 1   | RFC 与覆盖口径                 | Done | `.spec/rfc/completed/0015-react-demo-e2e.md` |
| 2   | Playwright、浏览器与 pnpm 入口 | Done | `demos/react/playwright.config.ts`           |
| 3   | E01–E13 真实浏览器验收         | Done | `demos/react/e2e/`                           |
| 4   | 回归驱动的最小产品修复         | Done | `demos/react/src/`, `packages/calendar/src/` |
| 5   | 覆盖报告与门槛                 | Done | `demos/react/e2e/check-coverage.mjs`         |
| 6   | 全量验收、文档与归档           | Done | `.spec/rfc/completed/0015-*`                 |

---

## 已完成

### 2026-09-26: 周视图表头与时段列对齐 (RFC-0016)

- [x] 滚动容器改到 `.week-view`，表头与时段网格共用列轨道
- [x] React demo 周视图七列左边缘差为 0

### 2026-09-20: 先关 0002，再跟 peer

- [x] ROADMAP M4 重排：关 0002 → 0011 Generator → 0005 接线
- [x] 明确 0002 非 umbrella；集成债不回灌
- [x] RFC-0002 Acceptance 收窄 + 归档 `completed/0002-*`
- [x] TASK 阶段 0 Done；阶段 1 `data` 对账标 Done；主线切到 0011/0005

### 2026-09-20: RFC-0015 E2E 脚手架与 E01–E13 矩阵

- [x] Playwright + Chromium/Firefox/WebKit；`pnpm test:e2e` 入口
- [x] E01–E13 真实浏览器验收；场景覆盖 39/39
- [x] Monaco setValue、Proxy 展开、主题选择器等最小回归修复
- [x] demo src 代码覆盖门禁 + 全量验收 + RFC 归档

### 2026-08-16: EventRuntime 时间字段时区语义 (RFC-0014)

- [x] `event.timeZone` → `recurring.timeZone` → UTC 优先级
- [x] startTime/endTime 字段使用 IANA 时区解析
- [x] React demo 显式声明浏览器本地时区
- [x] 无效时区安全失败及全量回归测试

### 2026-03-15: RFC 重写与架构澄清

- [x] 深度审计所有 RFC 与实际实现的差距
- [x] 确认核心架构决策（DSL 驱动、Event vs Appointment、text DSL、`data` 字段、编译/运行时分离）
- [x] 重写 RFC-0002: `Appointment DSL` → `Event DSL`（对齐 PEG.js 语法、AST、编译管线、运行时分离）
- [x] 重写 RFC-0005: `Calendar Appointment Management` → `Calendar Component`（DSL 驱动架构、Event 术语、data 字段）
- [x] 删除旧文件：`0002-appointment-dsl.md`, `0005-calendar-appointment-management.md`
- [x] 更新 ROADMAP.md：新增"关键架构决策"章节，调整里程碑
- [x] RFC-0009 标记为 Superseded by RFC-0005
- [x] RFC-0009 归档至 `.spec/rfc/completed/0009-calendar-component.md`

### RFC-0008: Calendar API 重新设计 (Implemented)

- [x] observedAttributes、onAttributeChanged、events/user getter/setter
- [x] @state 状态管理、子组件委托、事件统一
- [x] 移除 initializeComponent() 冗余初始化
- [x] 移除死代码 handleTimeSlotClick 和 _initialized
- [x] 测试通过：45 passed

### RFC-0013: 修复今天高亮 (Implemented)

- [x] MonthView/DayView/WeekView 今天处理修复
- [x] 移除 isSelected 选中日期状态

### 2026-03-15: 清理杂散文档

- [x] 删除重复文档（DEMO-INSTRUCTIONS.md, DSL-TO-CALENDAR-VERIFICATION.md）
- [x] 创建 wsx-work 技能（.cursor/skills/wsx-work/）

---

## Backlog（按优先级排序）

1. **RFC-0012**: Calendar 插件机制 → 依赖 0005 DSL 集成
2. **RFC-0006**: 文档补全 → site 框架已有，内容待写
3. **RFC-0007**: VS Code 扩展 → Future
4. **RFC-0003**: 多租户服务 → 规格在兄弟仓 `../site/.spec/rfc/`（本仓已移除正文）；Future / 勿实现

## Done

- [x] Implement RFC 0001: Event calendar DSL (RFC 0001)
- [x] Implement RFC 0002: Event DSL (RFC 0002)
- [x] Implement RFC 0004: React demo site (RFC 0004)
- [x] Implement RFC 0005: Calendar Component (RFC 0005)
- [x] Implement RFC 0008: Calendar component API redesign (RFC 0008)
- [x] Implement RFC 0009: Calendar component data-driven (RFC 0009)
- [x] Implement RFC 0010: Week view layout fix (RFC 0010)
- [x] Implement RFC 0011: Event data model integration (RFC 0011)
- [x] Implement RFC 0013: Fix today handling (RFC 0013)
- [x] Implement RFC 0014: Event runtime timezone field semantics (RFC 0014)
- [x] Implement RFC 0015: React demo e2e (RFC 0015)
- [x] Implement RFC 0016: Week view column alignment (RFC 0016)
- [x] Implement RFC 0017: Calendar follow-ons (Umbrella) (RFC 0017)
  - [x] Implement RFC 0018: Gate edit and delete with canPerform (child of 0017) (RFC 0018)
  - [x] Implement RFC 0019: Merge runtime description into display events (child of 0017) (RFC 0019)
  - [x] Implement RFC 0020: Drag events to a new time (child of 0017) (RFC 0020)
  - [x] Implement RFC 0021: Resize event duration by dragging the edge (child of 0017) (RFC 0021)
  - [x] Implement RFC 0022: Animate calendar view switches (child of 0017) (RFC 0022)
  - [x] Implement RFC 0023: Virtualize large event lists (child of 0017) (RFC 0023)
  - [x] Implement RFC 0024: Rename eventDSL to eventTypeDefinitions (child of 0017) (RFC 0024)
- [x] Implement RFC 0025: CI: Pull Request Workflow (Unit + E2E) (RFC 0025)
- [x] Implement RFC 0007: VS Code extension and online editor (RFC 0007)
- [x] Implement RFC 0006: Documentation and examples (RFC 0006)
- [x] Implement RFC 0029: Fix WeekView hour-cell key collision breaking drag/click per column (RFC 0029)
- [x] Implement RFC 0035: 拖拽/resize 改时间不应被 validate 规则拦截 (RFC 0035)
- [x] Implement RFC 0036: MonthView 事件拖拽改日期 (RFC 0036)
- [x] Implement RFC 0030: 拖拽交互重构：原生 HTML5 DnD 换成 pointer-event 自建引擎 (Umbrella) (RFC 0030)
  - [x] Implement RFC 0031: 共用 pointer-event 拖拽引擎 (child of 0030) (RFC 0031)
  - [x] Implement RFC 0032: WeekView 接入 pointer-event 拖拽 (child of 0030) (RFC 0032)
  - [x] Implement RFC 0033: DayView 接入 pointer-event 拖拽 (child of 0030) (RFC 0033)
  - [x] Implement RFC 0034: Resize 拖拽改时长实时预览 (child of 0030) (RFC 0034)
- [x] Implement RFC 0037: DayView/WeekView 拖拽与 resize 支持 15 分钟粒度 (RFC 0037)
- [x] Implement RFC 0041: RFC 0041: RFC 验收测试门槛 (RFC 0041)
- [x] Implement RFC 0043: CI 门禁与 main 分支保护 (RFC 0043)
- [x] Implement RFC 0042: Monaco 编辑器首次加载暗色主题不生效 (RFC 0042)
- [x] Implement RFC 0047: 新增 demos/wsx 原生 Web Component 技术 demo (RFC 0047)
- [x] Implement RFC 0049: calendarify 双向同步（webhook 订阅 + 冲突合并） (RFC 0049)
- [x] Implement RFC 0050: calendarify 多租户/团队共享日历与权限分级 (RFC 0050)
- [x] Implement RFC 0051: calendarify 支持 iCloud/通用 CalDAV 日历源 (RFC 0051)
- [x] Implement RFC 0046: 新增 @calenderjs/vue 包与 demos/vue（验证框架中立设计） (RFC 0046)
- [x] Implement RFC 0012: Calendar plugin mechanism (RFC 0012)
- [x] Implement RFC 0038: 日历事件编辑弹窗 (Umbrella) (RFC 0038)
  - [x] Implement RFC 0039: 双击/快捷键触发事件编辑弹窗 (child of 0038) (RFC 0039)
  - [x] Implement RFC 0040: 事件编辑弹窗：多字段表单 (child of 0038) (RFC 0040)
  - [x] Implement RFC 0044: 编辑保存接入 proposeEventUpdate 通知 host (child of 0038 (child of 0038) (RFC 0044)
  - [x] Implement RFC 0045: 官网 demo 同步事件编辑能力(RFC-0039/0044 (child of 0038) (RFC 0045)
- [x] Implement RFC 0026: Calendar readonly/edit mode (RFC 0026)
- [x] Implement RFC 0027: RFC-demo coverage golden rule (RFC 0027)
- [x] Implement RFC 0028: Agent-friendly skills for calenderjs usage (RFC 0028)
- [x] Implement RFC 0054: Add root CONTRIBUTING.md, LICENSE, CODE_OF_CONDUCT.md, CHANGELOG.md (RFC 0054)
- [x] Implement RFC 0053: Add mode prop to @calenderjs/vue (RFC 0053)
- [x] Implement RFC 0052: Demo readonly/editable mode toggle (RFC 0052)
- [x] Implement RFC 0048: 新增 apps/calendarify：Google/Outlook 日历聚合 SaaS（验证 calenderjs 生产可用性 + 自助注册与订阅分级） (RFC 0048)

## Active

- [ ] Implement RFC 0055: Add CI-driven npm release workflow (release.yml) (RFC 0055)














