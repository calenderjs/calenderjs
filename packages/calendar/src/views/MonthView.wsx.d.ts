/**
 * MonthView 组件类型声明
 */

import { WebComponent } from "@wsxjs/wsx-core";
import type { Event } from "@calenderjs/event-model";
import type { User } from "@calenderjs/core";
import type { CalendarI18n, CalendarMessages } from "../i18n";

declare class MonthView extends WebComponent {
  viewDate: Date | string;
  events: Event[] | string;
  selectedDate?: Date | string;
  user?: User | string;
  locale?: string;
  messages?: Partial<CalendarMessages> | string;
  i18n?: CalendarI18n;
}

export default MonthView;
