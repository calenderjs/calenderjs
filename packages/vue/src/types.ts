import type { Event } from "@calenderjs/event-model";
import type { User } from "@calenderjs/core";
import type { CalendarI18n, CalendarMessages } from "@calenderjs/calendar";

export interface CalendarProps {
  view?: "month" | "week" | "day";
  date?: string | Date;
  events?: Event[];
  user?: User;
  eventTypeDefinitions?: string | unknown;
  mode?: "readonly" | "editable";
  locale?: string;
  messages?: Partial<CalendarMessages>;
  i18n?: CalendarI18n;
}
