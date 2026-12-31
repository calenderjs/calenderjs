export type CountMessage = string | ((count: number) => string);

export interface CalendarMessages {
  previous: string;
  next: string;
  today: string;
  monthView: string;
  weekView: string;
  dayView: string;
  newEvent: string;
  collapse: string;
  moreEvents: CountMessage;
  eventCount: CountMessage;
  resizeEvent: string;
  loading: string;
  detailStartTime: string;
  detailEndTime: string;
  detailData: string;
  detailAttendees: string;
  detailLocation: string;
  detailEmptyAttendees: string;
  detailEmptyLocation: string;
  detailListSeparator: string;
}

export interface CalendarFormatters {
  getWeekdayNames(locale?: string): string[];
  formatMonthTitle(date: Date, locale?: string): string;
  formatWeekRange(weekStart: Date, weekEnd: Date, locale?: string): string;
  formatDayTitle(date: Date, locale?: string): string;
  formatEventDateTime(date: Date | string, locale?: string): string;
}

export interface CalendarI18n {
  locale?: string;
  messages?: Partial<CalendarMessages>;
  weekdays?: readonly [string, string, string, string, string, string, string];
  formatters?: Partial<CalendarFormatters>;
  t?: (
    key: keyof CalendarMessages,
    params?: { count?: number },
  ) => string | undefined;
}

export interface ResolvedCalendarI18n {
  locale: string | undefined;
  messages: CalendarMessages;
  t: (key: keyof CalendarMessages, count?: number) => string;
  getWeekdayNames: () => string[];
  formatMonthTitle: (date: Date) => string;
  formatWeekRange: (weekStart: Date, weekEnd: Date) => string;
  formatDayTitle: (date: Date) => string;
  formatEventDateTime: (date: Date | string) => string;
}

export const ZH_MESSAGES: CalendarMessages = {
  previous: "上一页",
  next: "下一页",
  today: "今天",
  monthView: "月",
  weekView: "周",
  dayView: "日",
  newEvent: "新事件",
  collapse: "收起",
  moreEvents: "+{count} 更多",
  eventCount: "{count} 个事件",
  resizeEvent: "拖拽修改时长",
  loading: "加载中...",
  detailStartTime: "开始时间",
  detailEndTime: "结束时间",
  detailData: "附加数据",
  detailAttendees: "参与者",
  detailLocation: "地点",
  detailEmptyAttendees: "无",
  detailEmptyLocation: "未指定",
  detailListSeparator: "、",
};

export const EN_MESSAGES: CalendarMessages = {
  previous: "Previous",
  next: "Next",
  today: "Today",
  monthView: "Month",
  weekView: "Week",
  dayView: "Day",
  newEvent: "New event",
  collapse: "Collapse",
  moreEvents: "+{count} more",
  eventCount: (count: number) => (count === 1 ? "1 event" : `${count} events`),
  resizeEvent: "Drag to resize",
  loading: "Loading...",
  detailStartTime: "Start time",
  detailEndTime: "End time",
  detailData: "Additional data",
  detailAttendees: "Attendees",
  detailLocation: "Location",
  detailEmptyAttendees: "None",
  detailEmptyLocation: "Not specified",
  detailListSeparator: ", ",
};

const LEGACY_WEEK_DAYS = ["日", "一", "二", "三", "四", "五", "六"];

export function normalizeLocale(locale?: string | null): string | undefined {
  if (typeof locale !== "string") return undefined;
  const trimmed = locale.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function isChineseLocale(locale?: string): boolean {
  const normalized = normalizeLocale(locale);
  if (!normalized) return true;
  return /^zh($|[-_])/i.test(normalized);
}

export function resolveCalendarMessages(
  locale?: string,
  overrides?: Partial<CalendarMessages>,
): CalendarMessages {
  const base = isChineseLocale(locale) ? ZH_MESSAGES : EN_MESSAGES;
  if (!overrides) return base;
  const resolved: CalendarMessages = { ...base };
  for (const key of Object.keys(overrides) as Array<keyof CalendarMessages>) {
    const value = overrides[key];
    if (value !== undefined) {
      (resolved as unknown as Record<string, unknown>)[key] = value;
    }
  }
  return resolved;
}

export function parseMessagesInput(
  value: Partial<CalendarMessages> | string | null | undefined,
): Partial<CalendarMessages> | undefined {
  if (value == null) return undefined;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Partial<CalendarMessages>;
      }
      console.error("Invalid messages JSON:", value);
      return undefined;
    } catch {
      console.error("Invalid messages JSON:", value);
      return undefined;
    }
  }
  if (typeof value === "object" && !Array.isArray(value)) {
    return value;
  }
  return undefined;
}

export function parseI18nInput(
  value: CalendarI18n | null | undefined,
): CalendarI18n | undefined {
  if (value == null) return undefined;
  if (typeof value === "object" && !Array.isArray(value)) {
    return value;
  }
  return undefined;
}

export function resolveCalendarI18n(options?: {
  locale?: string;
  messages?: Partial<CalendarMessages>;
  i18n?: CalendarI18n;
}): ResolvedCalendarI18n {
  const adapter = options?.i18n;
  const effectiveLocale =
    normalizeLocale(options?.locale) ?? normalizeLocale(adapter?.locale);
  const baseMessages = resolveCalendarMessages(effectiveLocale);
  const directMessages = options?.messages;
  const adapterMessages = adapter?.messages;
  const mergedMessages = resolveCalendarMessages(effectiveLocale, {
    ...adapterMessages,
    ...directMessages,
  });

  const t = (key: keyof CalendarMessages, count?: number): string => {
    const direct = directMessages?.[key];
    if (direct !== undefined) {
      if (typeof direct === "function") return direct(count ?? 0);
      return count !== undefined ? formatCountMessage(direct, count) : direct;
    }
    const fromAdapterMessages = adapterMessages?.[key];
    if (fromAdapterMessages !== undefined) {
      if (typeof fromAdapterMessages === "function") {
        return fromAdapterMessages(count ?? 0);
      }
      return count !== undefined
        ? formatCountMessage(fromAdapterMessages, count)
        : fromAdapterMessages;
    }
    const translated = adapter?.t?.(
      key,
      count !== undefined ? { count } : undefined,
    );
    if (typeof translated === "string") {
      return count !== undefined
        ? formatCountMessage(translated, count)
        : translated;
    }
    const fallback = baseMessages[key];
    if (typeof fallback === "function") return fallback(count ?? 0);
    return count !== undefined ? formatCountMessage(fallback, count) : fallback;
  };

  return {
    locale: effectiveLocale,
    messages: mergedMessages,
    t,
    getWeekdayNames: () => {
      if (adapter?.formatters?.getWeekdayNames) {
        return adapter.formatters.getWeekdayNames(effectiveLocale);
      }
      if (Array.isArray(adapter?.weekdays) && adapter.weekdays.length === 7) {
        return [...adapter.weekdays];
      }
      return getWeekdayNames(effectiveLocale);
    },
    formatMonthTitle: (date: Date) =>
      adapter?.formatters?.formatMonthTitle
        ? adapter.formatters.formatMonthTitle(date, effectiveLocale)
        : formatMonthTitle(date, effectiveLocale),
    formatWeekRange: (weekStart: Date, weekEnd: Date) =>
      adapter?.formatters?.formatWeekRange
        ? adapter.formatters.formatWeekRange(
            weekStart,
            weekEnd,
            effectiveLocale,
          )
        : formatWeekRange(weekStart, weekEnd, effectiveLocale),
    formatDayTitle: (date: Date) =>
      adapter?.formatters?.formatDayTitle
        ? adapter.formatters.formatDayTitle(date, effectiveLocale)
        : formatDayTitle(date, effectiveLocale),
    formatEventDateTime: (date: Date | string) =>
      adapter?.formatters?.formatEventDateTime
        ? adapter.formatters.formatEventDateTime(date, effectiveLocale)
        : formatEventDateTime(date, effectiveLocale),
  };
}

export function formatCountMessage(
  template: CountMessage,
  count: number,
): string {
  if (typeof template === "function") {
    return template(count);
  }
  return template.replace(/\{count\}/g, String(count));
}

function safeDateTimeFormat(
  locale: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  try {
    return new Intl.DateTimeFormat(locale, options);
  } catch {
    return new Intl.DateTimeFormat("en", options);
  }
}

export function getWeekdayNames(locale?: string): string[] {
  const normalized = normalizeLocale(locale);
  if (!normalized) {
    return [...LEGACY_WEEK_DAYS];
  }
  const formatter = safeDateTimeFormat(normalized, { weekday: "short" });
  return Array.from({ length: 7 }, (_, i) =>
    formatter.format(new Date(2024, 0, 7 + i, 12, 0, 0)),
  );
}

export function formatMonthTitle(date: Date, locale?: string): string {
  const normalized = normalizeLocale(locale);
  if (!normalized) {
    return `${date.getFullYear()}年${date.getMonth() + 1}月`;
  }
  return safeDateTimeFormat(normalized, {
    year: "numeric",
    month: "long",
  }).format(date);
}

export function formatWeekRange(
  weekStart: Date,
  weekEnd: Date,
  locale?: string,
): string {
  const normalized = normalizeLocale(locale);
  if (!normalized) {
    return `${weekStart.getMonth() + 1}/${weekStart.getDate()} - ${
      weekEnd.getMonth() + 1
    }/${weekEnd.getDate()}`;
  }
  const formatter = safeDateTimeFormat(normalized, {
    month: "short",
    day: "numeric",
  }) as Intl.DateTimeFormat & {
    formatRange?: (start: Date, end: Date) => string;
  };
  if (typeof formatter.formatRange === "function") {
    return formatter.formatRange(weekStart, weekEnd);
  }
  return `${formatter.format(weekStart)} – ${formatter.format(weekEnd)}`;
}

export function formatDayTitle(date: Date, locale?: string): string {
  const normalized = normalizeLocale(locale);
  if (!normalized) {
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  }
  return safeDateTimeFormat(normalized, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function formatEventDateTime(
  date: Date | string,
  locale?: string,
): string {
  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return typeof date === "string" ? date : "";
  }
  const normalized = normalizeLocale(locale);
  if (!normalized) {
    return parsed.toLocaleString();
  }
  return safeDateTimeFormat(normalized, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}
