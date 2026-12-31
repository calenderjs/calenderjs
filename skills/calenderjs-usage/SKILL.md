---
name: calenderjs-usage
description: Use when a project wants to add CalenderJS's calendar component (`@calenderjs/calendar`, Web Component tag `<wsx-calendar>`) as a dependency — installing it, rendering it in React, Vue, or plain HTML, wiring an Event DSL and EventRuntime, or hitting SSR/property-vs-attribute issues. Not for developing the CalenderJS repository itself.
---

# calenderjs-usage

Teaches an agent how to consume `@calenderjs/calendar` and its framework wrappers as dependencies in your own project. This is not about developing CalenderJS itself.

## Install

```bash
pnpm add @calenderjs/calendar          # Web Component core, framework-agnostic
pnpm add @calenderjs/react             # optional: React wrapper
pnpm add @calenderjs/vue               # optional: Vue 3 wrapper
```

All three ship in lockstep from the same monorepo release — `@calenderjs/calendar` is the only package with real behavior; `@calenderjs/react` and `@calenderjs/vue` are thin binding layers around the same `<wsx-calendar>` custom element.

## Native usage (any framework, or none)

`@calenderjs/calendar` registers a standard Web Component. Import it once for its side effect, then set properties (not attributes — most props are objects the HTML attribute string can't carry):

```html
<script type="module">
  import "@calenderjs/calendar";

  const cal = document.querySelector("wsx-calendar");
  cal.view = "month"; // "month" | "week" | "day"
  cal.date = new Date();
  cal.events = [/* Event[] */];
  cal.eventTypeDefinitions = dslTextOrAST;
  cal.mode = "editable"; // "editable" | "readonly", default "editable"
  cal.locale = "en"; // optional BCP 47 tag; unset keeps Chinese defaults
  cal.messages = { today: "Now", eventCount: (n) => `${n} items` };
</script>

<wsx-calendar></wsx-calendar>
```

Supported properties: `view`, `date`, `events`, `user`, `mode`, `locale`, `messages`, `eventTypeDefinitions` (use this, not the deprecated `eventDSL` alias), `eventRuntime`.

`mode="readonly"` blocks drag/resize/keyboard edits: the drag gesture still visually tracks the pointer, but releasing it is rejected and the event snaps back to its original position (this is intentional, not a bug — there's no separate confirmation UI needed).

## React usage

```tsx
import { Calendar } from "@calenderjs/react";

<Calendar
  view="month"
  date={new Date()}
  events={events}
  eventTypeDefinitions={dslText}
  mode="editable"
  locale="en"
  messages={{ today: "Now" }}
  onEventClick={(e) => console.log(e.detail.event)}
/>;
```

Props mirror the native properties 1:1. The wrapper lazy-registers the Web Component on mount and guards against SSR — see **SSR** below.

## Vue usage

```vue
<script setup lang="ts">
import { Calendar } from "@calenderjs/vue";
</script>

<template>
  <Calendar
    view="month"
    :date="new Date()"
    :events="events"
    :event-type-definitions="dslText"
    mode="editable"
    locale="en"
    :messages="{ today: 'Now' }"
    @event-click="(e) => console.log(e.detail.event)"
  />
</template>
```

Props mirror the native properties, same as the React wrapper, including `mode`.

## Event DSL + EventRuntime

A minimal DSL defining one event type:

```yaml
type: meeting
name: "Team Meeting"
fields:
  - attendees: list of email, required
  - location: string
validate: attendees.count between 1 and 50
display:
  color: "#4285f4"
  icon: "meeting"
behavior:
  editable: true
  draggable: true
```

Compile it and build a runtime:

```ts
import { parseEventDSL, EventDSLCompiler } from "@calenderjs/event-dsl";
import { EventRuntime } from "@calenderjs/event-runtime";

const ast = parseEventDSL(dslText);
const dataModel = new EventDSLCompiler().compileFromAST([ast]);
const runtime = new EventRuntime(dataModel.types[0]);

cal.eventRuntime = runtime; // native property, or pass as a prop in React/Vue wrappers
```

Without an `eventRuntime`, the calendar still renders events but skips DSL-driven validation, display rules, and the `editable`/`draggable` behavior gates.

## Internationalization (`locale` & `messages`)

By default (when `locale` is unset), `<wsx-calendar>`, its wrappers, and built-in event detail plugins keep their legacy Chinese UI strings for backward compatibility. Set a BCP 47 `locale` (e.g. `"en"`, `"en-US"`, `"fr"`) to switch UI text to English defaults and format titles, weekdays, and event detail timestamps with `Intl.DateTimeFormat(locale, ...)`. Invalid BCP 47 tags safely fall back to English `Intl` formatting.

- **Native WSX**: `<wsx-calendar locale="en"></wsx-calendar>` or set `cal.locale = "en"` and `cal.messages = { ... }`. The `messages` HTML attribute also accepts a JSON string (use the JS property when passing functions).
- **React**: `<Calendar locale="en" messages={{ today: "Now", loading: "Loading calendar..." }} />`. The SSR placeholder uses `messages?.loading`, falling back to `"加载中..."` when unset or `zh*`, and `"Loading..."` otherwise.
- **Vue**: `<Calendar locale="en" :messages="{ today: 'Now' }" />`.

### Overridable `CalendarMessages` keys

| Area            | Keys                                                                                                                                                        |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Toolbar / Views | `previous`, `next`, `today`, `monthView`, `weekView`, `dayView`, `newEvent`                                                                                 |
| Month view      | `collapse`, `moreEvents` (`"+{count} more"` or `(count: number) => string`)                                                                                 |
| Week / Day view | `eventCount` (`"{count} events"` or `(count: number) => string`), `resizeEvent`                                                                             |
| React SSR       | `loading`                                                                                                                                                   |
| Event details   | `detailStartTime`, `detailEndTime`, `detailData`, `detailAttendees`, `detailLocation`, `detailEmptyAttendees`, `detailEmptyLocation`, `detailListSeparator` |

### Built-in event detail plugins

Pass `{ locale, messages }` either as registry defaults or per call:

```ts
import {
  EventDetailPluginRegistry,
  appointmentPlugin,
  defaultPlugin,
} from "@calenderjs/calendar";

const registry = new EventDetailPluginRegistry({ locale: "en" });
registry.register(appointmentPlugin);
registry.register(defaultPlugin);

const detail = registry.describe(event); // or override: registry.describe(event, { locale: "zh-CN", messages: { detailLocation: "Where" } })
```

### Replacing the entire i18n engine (`i18n: CalendarI18n`)

Pass an `i18n` adapter (property-only on `<wsx-calendar>`, prop on React/Vue `<Calendar>`, or option on `EventDetailPluginRegistry`) to plug in `i18next`, `react-intl`, `vue-i18n`, `dayjs`, `date-fns`, etc. — overriding `t()`, weekday names, and all date/range/time formatters:

```ts
import type { CalendarI18n } from "@calenderjs/calendar";

const i18nAdapter: CalendarI18n = {
  locale: "en",
  weekdays: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
  t: (key, params) => i18next.t(`calendar.${key}`, params),
  formatters: {
    formatMonthTitle: (date, locale) =>
      dayjs(date)
        .locale(locale ?? "en")
        .format("MMM YYYY"),
    formatWeekRange: (start, end) =>
      `${dayjs(start).format("MMM D")} - ${dayjs(end).format("MMM D")}`,
    formatDayTitle: (date) => dayjs(date).format("YYYY-MM-DD"),
    formatEventDateTime: (date) => dayjs(date).format("YYYY-MM-DD HH:mm"),
  },
};

cal.i18n = i18nAdapter; // or <Calendar i18n={i18nAdapter} /> / :i18n="i18nAdapter"
```

Precedence: `messages[key]` > `i18n.messages[key]` > `i18n.t(key, params)` > built-in defaults (`zh` when unset, `en` for non-`zh`). For weekdays: `i18n.formatters.getWeekdayNames` > `i18n.weekdays` (7-item tuple) > built-in `Intl.DateTimeFormat`.

## Common pitfalls

- **SSR**: the React (and Vue) wrapper defers registering the Web Component until mount, guarded by an internal client-only flag. Don't call `document.createElement("wsx-calendar")` or set DOM properties during server rendering — wait for the client-mount effect, which the wrappers already do for you.
- **`eventDSL` is deprecated.** Use `eventTypeDefinitions` — same shape (string DSL, parsed AST, or array of ASTs), same resulting behavior; `eventDSL` is kept only for backward compatibility and may be removed later.
- **Attributes vs. properties**: only `view`, `date`, `events`, `user`, `mode`, `locale`, `messages` are real observed HTML attributes (so `<wsx-calendar view="week" locale="en">` works as markup). Pass `messages` as a JS property if overriding `eventCount` / `moreEvents` with functions (JSON attributes only carry strings). `eventTypeDefinitions` and `eventRuntime` are property-only — you must set them in JS/a framework binding, not as an HTML attribute string.
- **Event detail plugins**: pass `{ locale: "en" }` (and optional `messages`) to `new EventDetailPluginRegistry({ locale: "en" })` or `detailRegistry.describe(event, { locale: "en" })` so built-in `defaultPlugin` / `appointmentPlugin` labels and date formatting follow the same locale.
