import type { Event } from "@calenderjs/event-model";
import type {
  EventDetailPlugin,
  EventDetailDescription,
  EventDetailDescribeOptions,
} from "./types";
import { resolveCalendarI18n } from "../i18n";

/** 兜底插件：没有具体类型插件匹配时，展示通用字段 */
export const defaultPlugin: EventDetailPlugin = {
  name: "default",
  type: "*",
  supports: () => true,
  describe(
    event: Event,
    options?: EventDetailDescribeOptions,
  ): EventDetailDescription {
    const i18n = resolveCalendarI18n(options);
    return {
      title: event.title,
      fields: [
        {
          key: "startTime",
          label: i18n.t("detailStartTime"),
          value: i18n.formatEventDateTime(event.startTime),
        },
        {
          key: "endTime",
          label: i18n.t("detailEndTime"),
          value: i18n.formatEventDateTime(event.endTime),
        },
        {
          key: "data",
          label: i18n.t("detailData"),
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
    const i18n = resolveCalendarI18n(options);
    const data = (event.data ?? {}) as {
      attendees?: string[];
      location?: string;
    };
    return {
      title: event.title,
      fields: [
        {
          key: "startTime",
          label: i18n.t("detailStartTime"),
          value: i18n.formatEventDateTime(event.startTime),
        },
        {
          key: "endTime",
          label: i18n.t("detailEndTime"),
          value: i18n.formatEventDateTime(event.endTime),
        },
        {
          key: "attendees",
          label: i18n.t("detailAttendees"),
          value:
            (data.attendees ?? []).join(i18n.t("detailListSeparator")) ||
            i18n.t("detailEmptyAttendees"),
        },
        {
          key: "location",
          label: i18n.t("detailLocation"),
          value: data.location ?? i18n.t("detailEmptyLocation"),
        },
      ],
    };
  },
};
