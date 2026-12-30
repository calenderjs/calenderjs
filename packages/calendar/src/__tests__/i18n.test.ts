import { describe, it, expect, vi, afterEach } from "vitest";
import {
  EN_MESSAGES,
  ZH_MESSAGES,
  formatCountMessage,
  formatDayTitle,
  formatEventDateTime,
  formatMonthTitle,
  formatWeekRange,
  getWeekdayNames,
  isChineseLocale,
  normalizeLocale,
  parseMessagesInput,
  resolveCalendarMessages,
} from "../i18n";

const HAN_REGEX = /[\u4e00-\u9fff]/;

afterEach(() => {
  vi.restoreAllMocks();
});

describe("i18n helpers", () => {
  it("normalizeLocale trims whitespace and treats empty/non-strings as undefined", () => {
    expect(normalizeLocale(undefined)).toBeUndefined();
    expect(normalizeLocale(null)).toBeUndefined();
    expect(normalizeLocale("")).toBeUndefined();
    expect(normalizeLocale("   ")).toBeUndefined();
    expect(normalizeLocale(" en-US ")).toBe("en-US");
  });

  it("isChineseLocale keeps Chinese default when unset and matches zh subtags", () => {
    expect(isChineseLocale(undefined)).toBe(true);
    expect(isChineseLocale("")).toBe(true);
    expect(isChineseLocale("zh")).toBe(true);
    expect(isChineseLocale("zh-CN")).toBe(true);
    expect(isChineseLocale("zh_TW")).toBe(true);
    expect(isChineseLocale("ZH-Hant")).toBe(true);
    expect(isChineseLocale("en")).toBe(false);
    expect(isChineseLocale("en-US")).toBe(false);
    expect(isChineseLocale("fr")).toBe(false);
  });

  it("resolveCalendarMessages returns exact legacy Chinese defaults when unset", () => {
    expect(resolveCalendarMessages(undefined)).toEqual(ZH_MESSAGES);
    expect(resolveCalendarMessages("zh-CN")).toEqual(ZH_MESSAGES);
  });

  it("resolveCalendarMessages returns English defaults with no Chinese text for non-zh locales", () => {
    for (const locale of ["en", "en-US", "fr"]) {
      const resolved = resolveCalendarMessages(locale);
      expect(resolved).toEqual(EN_MESSAGES);
      for (const value of Object.values(resolved)) {
        const rendered = typeof value === "function" ? value(2) : value;
        expect(rendered).not.toMatch(HAN_REGEX);
        expect(rendered).not.toContain("、");
      }
    }
  });

  it("resolveCalendarMessages applies partial string and function overrides without overwriting undefined keys", () => {
    const customCount = (n: number) => `${n} items`;
    const resolved = resolveCalendarMessages("en", {
      today: "Now",
      monthView: undefined,
      eventCount: customCount,
    });
    expect(resolved.today).toBe("Now");
    expect(resolved.monthView).toBe("Month");
    expect(resolved.eventCount).toBe(customCount);
  });

  it("formatCountMessage handles templates and functions", () => {
    expect(formatCountMessage("+{count} more", 4)).toBe("+4 more");
    expect(formatCountMessage("{count}/{count}", 3)).toBe("3/3");
    expect(formatCountMessage(EN_MESSAGES.eventCount, 0)).toBe("0 events");
    expect(formatCountMessage(EN_MESSAGES.eventCount, 1)).toBe("1 event");
    expect(formatCountMessage(EN_MESSAGES.eventCount, 5)).toBe("5 events");
  });

  it("parseMessagesInput handles objects, JSON strings, empties, and invalid inputs", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(parseMessagesInput(undefined)).toBeUndefined();
    expect(parseMessagesInput(null)).toBeUndefined();
    expect(parseMessagesInput("   ")).toBeUndefined();
    expect(parseMessagesInput({ today: "Now" })).toEqual({ today: "Now" });
    expect(parseMessagesInput('{"today":"Now"}')).toEqual({ today: "Now" });
    expect(parseMessagesInput("[1,2]")).toBeUndefined();
    expect(parseMessagesInput("{bad-json")).toBeUndefined();
    expect(parseMessagesInput(123 as unknown as string)).toBeUndefined();
    expect(errorSpy).toHaveBeenCalledTimes(2);
  });

  it("getWeekdayNames returns legacy Chinese when unset and Intl weekdays when set", () => {
    expect(getWeekdayNames(undefined)).toEqual([
      "日",
      "一",
      "二",
      "三",
      "四",
      "五",
      "六",
    ]);
    const enDays = getWeekdayNames("en");
    expect(enDays).toHaveLength(7);
    expect(enDays[0]).toMatch(/Sun/i);
    expect(enDays[1]).toMatch(/Mon/i);
    expect(enDays[6]).toMatch(/Sat/i);
    for (const day of enDays) {
      expect(day).not.toMatch(HAN_REGEX);
    }
    const frDays = getWeekdayNames("fr");
    expect(frDays).toHaveLength(7);
    for (const day of frDays) {
      expect(day).not.toMatch(HAN_REGEX);
    }
  });

  it("formats month, week, day titles and event datetimes with Intl when locale is set", () => {
    const date = new Date(2026, 8, 7, 10, 30, 0);
    const weekStart = new Date(2026, 8, 6, 12, 0, 0);
    const weekEnd = new Date(2026, 8, 12, 12, 0, 0);

    expect(formatMonthTitle(date)).toBe("2026年9月");
    expect(formatWeekRange(weekStart, weekEnd)).toBe("9/6 - 9/12");
    expect(formatDayTitle(date)).toBe("2026年9月7日");
    expect(formatEventDateTime(date)).toBe(date.toLocaleString());

    const enMonth = formatMonthTitle(date, "en");
    const enWeek = formatWeekRange(weekStart, weekEnd, "en");
    const enDay = formatDayTitle(date, "en");
    const enEventDate = formatEventDateTime(date, "en");
    const enEventDateFromIso = formatEventDateTime(date.toISOString(), "en");

    expect(enMonth).toContain("September");
    expect(enMonth).toContain("2026");
    expect(enWeek).toContain("Sep");
    expect(enDay).toContain("September");
    expect(enDay).toContain("7");
    expect(enDay).toContain("2026");
    expect(enEventDate).toContain("Sep");
    expect(enEventDateFromIso).toContain("Sep");
    expect(formatEventDateTime("not-a-date", "en")).toBe("not-a-date");
    expect(formatEventDateTime(new Date("invalid"), "en")).toBe("");

    for (const value of [
      enMonth,
      enWeek,
      enDay,
      enEventDate,
      enEventDateFromIso,
    ]) {
      expect(value).not.toMatch(HAN_REGEX);
    }
  });

  it("falls back safely to English Intl formatting for invalid BCP 47 locale tags", () => {
    const date = new Date(2026, 8, 7, 10, 30, 0);
    expect(formatMonthTitle(date, "not_a_valid_locale!!")).toContain(
      "September",
    );
    expect(getWeekdayNames("not_a_valid_locale!!")[0]).toMatch(/Sun/i);
  });

  it("falls back cleanly when Intl.DateTimeFormat.formatRange is unavailable", () => {
    const proto = Intl.DateTimeFormat.prototype as Intl.DateTimeFormat & {
      formatRange?: (start: Date, end: Date) => string;
    };
    const original = proto.formatRange;
    try {
      proto.formatRange = undefined;
      const start = new Date(2026, 8, 6, 12, 0, 0);
      const end = new Date(2026, 8, 12, 12, 0, 0);
      const range = formatWeekRange(start, end, "en");
      expect(range).toContain("Sep 6");
      expect(range).toContain("Sep 12");
      expect(range).not.toMatch(HAN_REGEX);
    } finally {
      proto.formatRange = original;
    }
  });
});
