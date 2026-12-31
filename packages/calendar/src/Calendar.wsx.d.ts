/**
 * Calendar 组件类型声明
 */

import { ReactiveWebComponent } from "@wsxjs/wsx-core";
import type { Event, ValidationResult } from "@calenderjs/event-model";
import { User } from "@calenderjs/core";
import { EventTypeAST } from "@calenderjs/event-dsl";
import { EventRuntime } from "@calenderjs/event-runtime";
import type { CalendarI18n, CalendarMessages } from "./i18n";

declare class Calendar extends ReactiveWebComponent {
  eventTypeDefinitions?: string | EventTypeAST | EventTypeAST[] | null;
  /** @deprecated 使用 eventTypeDefinitions */
  eventDSL?: string | EventTypeAST | EventTypeAST[] | null;
  eventRuntime: EventRuntime | null;
  events: Event[];
  displayEvents: Event[];
  user?: User;
  mode: "readonly" | "editable";
  locale?: string;
  messages?: Partial<CalendarMessages>;
  i18n?: CalendarI18n;
  defaultView: "month" | "week" | "day";
  currentView: "month" | "week" | "day";
  currentDate: Date;

  validateEventForCreate(event: Event): ValidationResult;
  validateEventForUpdate(event: Event): ValidationResult;
  canPerformAction(action: string, event: Event): boolean;
  proposeEventCreate(event: Event): boolean;
  proposeEventUpdate(
    event: Event,
    options?: { skipValidation?: boolean },
  ): boolean;
}

export default Calendar;
