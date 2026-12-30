import type { Event } from "@calenderjs/event-model";
import type {
  EventDetailPlugin,
  EventDetailDescription,
  EventDetailDescribeOptions,
} from "./types";
import { formatEventDateTime, resolveCalendarMessages } from "../i18n";

/** 兜底插件：没有具体类型插件匹配时，展示通用字段 */
export const defaultPlugin: EventDetailPlugin = {
  name: "default",
  type: "*",
  supports: () => true,
  describe(
    event: Event,
    options?: EventDetailDescribeOptions,
  ): EventDetailDescription {
    const messages = resolveCalendarMessages(
      options?.locale,
      options?.messages,
    );
    return {
      title: event.title,
      fields: [
        {
          key: "startTime",
          label: messages.detailStartTime,
          value: formatEventDateTime(event.startTime, options?.locale),
        },
        {
          key: "endTime",
          label: messages.detailEndTime,
          value: formatEventDateTime(event.endTime, options?.locale),
        },
        {
          key: "data",
          label: messages.detailData,
          value: JSON.stringify(event.data ?? {}),
        },
      ],
    };
  },
};

/** 参考实现插件：覆盖 meeting/appointment 类事件常见的 attendees/location 字段 */
export const appointmentPlugin: EventDetailPlugin = {
  name: "appointment",
  type: "meeting",
  priority: 0,
  supports: (event: Event) => event.type === "meeting",
  describe(
    event: Event,
    options?: EventDetailDescribeOptions,
  ): EventDetailDescription {
    const messages = resolveCalendarMessages(
      options?.locale,
      options?.messages,
    );
    const data = (event.data ?? {}) as {
      attendees?: string[];
      location?: string;
    };
    return {
      title: event.title,
      fields: [
        {
          key: "startTime",
          label: messages.detailStartTime,
          value: formatEventDateTime(event.startTime, options?.locale),
        },
        {
          key: "endTime",
          label: messages.detailEndTime,
          value: formatEventDateTime(event.endTime, options?.locale),
        },
        {
          key: "attendees",
          label: messages.detailAttendees,
          value:
            (data.attendees ?? []).join(messages.detailListSeparator) ||
            messages.detailEmptyAttendees,
        },
        {
          key: "location",
          label: messages.detailLocation,
          value: data.location ?? messages.detailEmptyLocation,
        },
      ],
    };
  },
};
