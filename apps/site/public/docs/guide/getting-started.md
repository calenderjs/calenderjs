---
title: Getting Started
order: 1
category: guide
description: 5 分钟上手 CalenderJS：安装、第一个日历与 Event DSL。
---

# 快速开始

本指南帮助你在 5 分钟内运行第一个 CalenderJS 日历与 Event DSL。

## 安装

在已有项目中安装所需包：

```bash
# 日历组件（必选）
pnpm add @calenderjs/calendar @calenderjs/date-time @calenderjs/event-model

# Event DSL（按需）
pnpm add @calenderjs/event-dsl @calenderjs/event-runtime

# React 集成（若使用 React）
pnpm add @calenderjs/react
```

## 使用日历组件

在 HTML 中直接使用 Web Component：

```html
<wsx-calendar view="month" view-date="2025-03-01" events="[]"></wsx-calendar>
```

或通过 React 包装器：

```tsx
import { Calendar } from "@calenderjs/react";

<Calendar view="month" date={new Date()} events={[]} />;
```

## 国际化（locale / messages）

未设置 `locale` 时保持中文默认输出；传入 BCP 47 `locale`（如 `"en"`）即可切换为英文默认值并使用 `Intl.DateTimeFormat` 格式化标题与星期名，同时支持通过 `messages` 覆盖任意 UI 文案：

```html
<wsx-calendar view="week" locale="en"></wsx-calendar>
```

```tsx
import { Calendar } from "@calenderjs/react";

<Calendar view="week" date={new Date()} events={[]} locale="en" />;
```

```vue
<script setup lang="ts">
import { Calendar } from "@calenderjs/vue";
</script>

<template>
  <Calendar view="week" :date="new Date()" :events="[]" locale="en" />
</template>
```

如需接入 `i18next`、`react-intl`、`vue-i18n`、`dayjs` 等外部库完全替换文案与日期格式化，可传入 `i18n` 适配器（支持 `locale`、`messages`、`t`、`weekdays`、`formatters`）。

## 使用 Event DSL

定义事件类型并编译为 Data Model：

```typescript
import { parseEventDSL, EventDSLCompiler } from "@calenderjs/event-dsl";

const dsl = `
type: meeting
name: "会议"
fields:
  - attendees: list of email, required
  - location: string
display:
  color: "#4285f4"
  icon: "meeting"
`;

const ast = parseEventDSL(dsl);
const compiler = new EventDSLCompiler();
const dataModel = compiler.compileFromAST([ast]);
```

## 下一步

- [DSL 语法指南](./dsl-guide.md)
- [演示站点](/demos) 查看完整 DSL → 日历流程
