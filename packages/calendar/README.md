# @calenderjs/calendar

基于 WSX 框架的事件日历 Web Component。

## 安装

```bash
pnpm add @calenderjs/calendar @wsxjs/wsx-core
```

## 使用

```html
<script type="module">
  import "@calenderjs/calendar";
</script>

<wsx-calendar view="month" date="2024-12-30"></wsx-calendar>
```

```typescript
import { Calendar } from "@calenderjs/calendar";
import type { Event } from "@calenderjs/event-model";

const el = document.querySelector("wsx-calendar") as Calendar;
el.events = [
  {
    id: "1",
    type: "meeting",
    title: "团队会议",
    startTime: new Date("2024-12-30T10:00:00"),
    endTime: new Date("2024-12-30T11:00:00"),
    color: "#4285f4",
  },
];
```

## 属性

| 属性       | 类型                                  | 说明                                                      |
| ---------- | ------------------------------------- | --------------------------------------------------------- |
| `view`     | `'month' \| 'week' \| 'day'`          | 当前视图                                                  |
| `date`     | `string \| Date`                      | 当前日期（ISO 格式或 `Date`）                             |
| `events`   | `Event[]`                             | 事件列表                                                  |
| `user`     | `User`                                | 当前用户                                                  |
| `mode`     | `'readonly' \| 'editable'`            | 编辑模式（默认 `'editable'`）                             |
| `locale`   | `string`                              | BCP 47 语言标签（未设置时保留中文默认输出）               |
| `messages` | `Partial<CalendarMessages> \| string` | 可覆盖 UI 文案（attribute 模式支持 JSON 字符串）          |
| `i18n`     | `CalendarI18n`                        | 可完全替换的国际化适配器（`t`、`formatters`、`weekdays`） |

支持 property 和 attribute 两种设置方式（RFC-0008）。

## 国际化（locale / messages）

未设置 `locale` 时保留现有中文默认文案。设置 BCP 47 `locale`（如 `"en"`、`"fr"`）后，标题、星期名和事件详情时间通过 `Intl.DateTimeFormat(locale, ...)` 格式化，其余文案切换为英文默认值并可通过 `messages` 按需覆盖：

```html
<wsx-calendar view="week" locale="en"></wsx-calendar>
```

```typescript
import {
  EventDetailPluginRegistry,
  appointmentPlugin,
  defaultPlugin,
} from "@calenderjs/calendar";

el.locale = "en";
el.messages = {
  today: "Now",
  eventCount: (count) => (count === 1 ? "1 item" : `${count} items`),
  moreEvents: "+{count} more",
};

const registry = new EventDetailPluginRegistry({ locale: "en" });
registry.register(appointmentPlugin);
registry.register(defaultPlugin);
const description = registry.describe(event);
```

如需完全替换内置 i18n（接入 `i18next`、`dayjs` 等），传入 `i18n` property（支持 `t`、`weekdays`、`formatters`）：

```typescript
el.i18n = {
  locale: "en",
  weekdays: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
  t: (key, params) => i18next.t(`calendar.${key}`, params),
  formatters: {
    formatMonthTitle: (date) => dayjs(date).format("MMM YYYY"),
    formatWeekRange: (s, e) =>
      `${dayjs(s).format("MMM D")} - ${dayjs(e).format("MMM D")}`,
    formatDayTitle: (date) => dayjs(date).format("YYYY-MM-DD"),
    formatEventDateTime: (date) => dayjs(date).format("YYYY-MM-DD HH:mm"),
  },
};
```

## React

使用 `@calenderjs/react` 封装，见 [packages/react/README.md](../react/README.md)。

## 相关 RFC

- [RFC-0005](../../.spec/rfc/completed/0005-calendar-component.md) — Calendar Component
- [RFC-0008](../../.spec/rfc/completed/0008-calendar-component-api-redesign.md) — API 设计
- [RFC-0055](../../.spec/rfc/completed/0055-calendar-i18n.md) — Calendar i18n（`locale` 与 `messages`）
