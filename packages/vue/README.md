# @calenderjs/vue

Vue 3 wrapper for `@calenderjs/calendar` Web Component.

## 安装

```bash
pnpm add @calenderjs/vue @calenderjs/calendar
```

## 使用方式

```vue
<script setup lang="ts">
import { Calendar } from "@calenderjs/vue";
import type { Event } from "@calenderjs/event-model";

const events: Event[] = [];
</script>

<template>
  <Calendar
    view="month"
    :date="new Date()"
    :events="events"
    mode="editable"
    @event-click="(e) => console.log(e.detail.event)"
  />
</template>
```

### 国际化（locale / messages）

未设置 `locale` 时保留中文默认文案。传入 BCP 47 `locale`（如 `"en"`）后标题、星期名、按钮与计数文本切换为对应语言，也可通过 `messages` 覆盖：

```vue
<template>
  <Calendar
    view="week"
    :date="new Date()"
    :events="events"
    locale="en"
    :messages="{ today: 'Now', eventCount: (n) => `${n} items` }"
  />
</template>
```

## API

### Calendar Props

| 属性                   | 类型                         | 默认值       | 说明                                                      |
| ---------------------- | ---------------------------- | ------------ | --------------------------------------------------------- |
| `view`                 | `'month' \| 'week' \| 'day'` | `'month'`    | 初始视图                                                  |
| `date`                 | `string \| Date`             | 当前日期     | 初始日期                                                  |
| `events`               | `Event[]`                    | `[]`         | 事件列表                                                  |
| `user`                 | `User`                       | `undefined`  | 当前用户                                                  |
| `eventTypeDefinitions` | `string \| unknown`          | `undefined`  | Event DSL 定义（文本或 AST）                              |
| `mode`                 | `'readonly' \| 'editable'`   | `'editable'` | 编辑模式                                                  |
| `locale`               | `string`                     | `undefined`  | BCP 47 语言标签（未设置时保留中文默认输出）               |
| `messages`             | `Partial<CalendarMessages>`  | `undefined`  | 可覆盖 UI 文案                                            |
| `i18n`                 | `CalendarI18n`               | `undefined`  | 可完全替换的国际化适配器（`t`、`formatters`、`weekdays`） |

### Events

`date-change`、`view-change`、`event-click`、`event-edit-request`、`date-double-click`、`event-create`、`event-update`、`event-update-denied`、`event-update-error`、`event-delete`、`event-action-denied`、`slot-click`。

### Expose Methods

`getElement()`、`setView(view)`、`setDate(date)`、`goToToday()`、`getEvents()`、`getEventDSL()`、`addEvent(event)`、`proposeEventUpdate(event)`、`canPerformAction(action, event)`。
