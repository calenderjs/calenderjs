---
name: calenderjs-usage
description: Use when a project wants to add CalenderJS's calendar component (`@calenderjs/calendar`, Web Component tag `<wsx-calendar>`) as a dependency — installing it, rendering it in React, Vue, or plain HTML, wiring an Event DSL and EventRuntime, or hitting SSR/property-vs-attribute issues. Not for developing CalenderJS itself (see this repo's own `docs/llm-guide.md` for that).
---

# calenderjs-usage

Teaches an agent how to consume `@calenderjs/calendar` and its framework wrappers in **another** project. This is not about developing CalenderJS itself.

## Install

```bash
pnpm add @calenderjs/calendar          # Web Component core, framework-agnostic
pnpm add @calenderjs/react             # optional: React wrapper
pnpm add @calenderjs/vue               # optional: Vue 3 wrapper
```

All three ship from the same monorepo version (currently `0.3.1`) and stay in lockstep — `@calenderjs/calendar` is the only package with real behavior; `@calenderjs/react` and `@calenderjs/vue` are thin binding layers around the same `<wsx-calendar>` custom element.

## Native usage (any framework, or none)

`@calenderjs/calendar` registers a standard Web Component. Import it once for its side effect, then set properties (not attributes — most props are objects the HTML attribute string can't carry):

```html
<script type="module">
  import "@calenderjs/calendar";

  const cal = document.querySelector("wsx-calendar");
  cal.view = "month";                 // "month" | "week" | "day"
  cal.date = new Date();
  cal.events = [/* Event[] */];
  cal.eventTypeDefinitions = dslTextOrAST;
  cal.mode = "editable";              // "editable" | "readonly", default "editable"
</script>

<wsx-calendar></wsx-calendar>
```

Properties come from `packages/calendar/src/Calendar.wsx`'s `observedAttributes` + paired getter/setters: `view`, `date`, `events`, `user`, `mode`, `eventTypeDefinitions` (use this, not the deprecated `eventDSL` alias), `eventRuntime`.

`mode="readonly"` blocks drag/resize/keyboard edits at the update-request gate: the drag gesture still visually tracks the pointer, but releasing it is rejected and the event snaps back (no separate confirmation UI needed — this is intentional, see RFC-0026).

## React usage

```tsx
import { Calendar } from "@calenderjs/react";

<Calendar
  view="month"
  date={new Date()}
  events={events}
  eventTypeDefinitions={dslText}
  mode="editable"
  onEventClick={(e) => console.log(e.detail.event)}
/>
```

Props mirror the native properties 1:1 (`packages/react/src/Calendar.tsx`'s `CalendarProps`). The wrapper lazy-registers the Web Component on mount and guards against SSR — see **SSR** below.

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
    @event-click="(e) => console.log(e.detail.event)"
  />
</template>
```

**Known gap**: as of this writing, `@calenderjs/vue`'s `CalendarProps` (`packages/vue/src/types.ts`) only has `view`, `date`, `events`, `user`, `eventTypeDefinitions` — **no `mode` prop**. RFC-0026 added `mode` to the Web Component and the React wrapper but never to the Vue wrapper, which is a framework-neutrality gap (tracked, not yet fixed as of this skill's writing). If you need readonly mode in Vue today, fall back to the native property on the underlying element:

```vue
<script setup lang="ts">
import { ref, onMounted } from "vue";
import { Calendar } from "@calenderjs/vue";

const calRef = ref();
onMounted(() => {
  const el = calRef.value?.getElement?.();
  if (el) el.mode = "readonly";
});
</script>
<template><Calendar ref="calRef" view="month" /></template>
```

## Event DSL + EventRuntime

A minimal DSL defining one event type:

```yaml
type: meeting
name: "Team Meeting"
fields:
  - attendees: list of email, required
  - location: string
validate:
  attendees.count between 1 and 50
display:
  color: "#4285f4"
  icon: "meeting"
behavior:
  editable: true
  draggable: true
```

Compile it and build a runtime (mirrors `demos/react/src/App.tsx`):

```ts
import { parseEventDSL, EventDSLCompiler } from "@calenderjs/event-dsl";
import { EventRuntime } from "@calenderjs/event-runtime";

const ast = parseEventDSL(dslText);
const dataModel = new EventDSLCompiler().compileFromAST([ast]);
const runtime = new EventRuntime(dataModel.types[0]);

cal.eventRuntime = runtime; // native property, or pass as a prop in React/Vue wrappers
```

Without an `eventRuntime`, the calendar still renders events but skips DSL-driven validation, display rules, and the `editable`/`draggable` behavior gates.

## Common pitfalls

- **SSR**: the React (and Vue) wrapper defers registering the Web Component until mount, guarded by an `isClient` flag (`packages/react/src/Calendar.tsx`). Don't call `document.createElement("wsx-calendar")` or set DOM properties during server rendering — wait for the client-mount effect, which the wrappers already do for you.
- **`eventDSL` is deprecated.** Use `eventTypeDefinitions` — same shape (string DSL, parsed AST, or array of ASTs), same resulting behavior; `eventDSL` is kept only for backward compatibility and may be removed later.
- **Attributes vs. properties**: only `view`, `date`, `events`, `user`, `mode` are real observed HTML attributes (so `<wsx-calendar view="week">` works as markup). `eventTypeDefinitions` and `eventRuntime` are property-only — you must set them in JS/a framework binding, not as an HTML attribute string.
