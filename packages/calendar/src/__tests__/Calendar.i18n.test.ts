import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import type { Event } from "@calenderjs/event-model";
import "../Calendar.wsx";
import type Calendar from "../Calendar.wsx";

const HAN_REGEX = /[\u4e00-\u9fff]/;

async function waitForRender(frames = 3): Promise<void> {
  for (let i = 0; i < frames; i++) {
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        Promise.resolve().then(() => resolve());
      });
    });
  }
}

function makeEventsOn(date: Date, count: number): Event[] {
  return Array.from({ length: count }, (_, i) => {
    const start = new Date(date);
    start.setHours(9 + i, 0, 0, 0);
    const end = new Date(start.getTime() + 30 * 60 * 1000);
    return {
      id: `evt-${i + 1}`,
      type: "meeting",
      title: `Meeting ${i + 1}`,
      startTime: start,
      endTime: end,
    };
  });
}

describe("Calendar i18n (RFC-0055)", () => {
  const fixedDate = new Date(2026, 8, 7, 10, 0, 0);
  let container: HTMLElement;
  let calendar: Calendar;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    calendar = document.createElement("wsx-calendar") as Calendar;
  });

  afterEach(() => {
    calendar?.remove();
    container?.remove();
    vi.restoreAllMocks();
  });

  it("retains Chinese UI defaults when locale is unset", async () => {
    calendar.date = fixedDate;
    calendar.events = makeEventsOn(fixedDate, 4);
    container.appendChild(calendar);
    await waitForRender();

    const root = calendar.shadowRoot!;
    expect(root.querySelector(".calendar-today-button")?.textContent).toBe(
      "今天",
    );
    expect(
      root.querySelector(".calendar-nav-button")?.getAttribute("aria-label"),
    ).toBe("上一页");
    expect(
      Array.from(root.querySelectorAll(".calendar-view-button")).map(
        (el) => el.textContent,
      ),
    ).toEqual(["月", "周", "日"]);
    expect(root.querySelector(".calendar-toolbar-date")?.textContent).toBe(
      "2026年9月",
    );

    const monthView = root.querySelector("wsx-month-view")!;
    expect(
      Array.from(
        monthView.shadowRoot!.querySelectorAll(".month-view-day-header"),
      ).map((el) => el.textContent),
    ).toEqual(["日", "一", "二", "三", "四", "五", "六"]);
    const moreBtn = monthView.shadowRoot!.querySelector(
      ".month-view-more",
    ) as HTMLElement;
    expect(moreBtn.textContent).toBe("+1 更多");
    moreBtn.click();
    await waitForRender();
    expect(
      monthView.shadowRoot!.querySelector(".month-view-more")?.textContent,
    ).toBe("收起");

    calendar.view = "week";
    await waitForRender();
    const weekView = root.querySelector("wsx-week-view")!;
    expect(weekView.shadowRoot!.textContent).toContain("4 个事件");
    expect(
      weekView
        .shadowRoot!.querySelector(".week-view-resize-handle")
        ?.getAttribute("title"),
    ).toBe("拖拽修改时长");

    calendar.view = "day";
    await waitForRender();
    const dayView = root.querySelector("wsx-day-view")!;
    expect(
      dayView.shadowRoot!.querySelector(".day-view-date")?.textContent,
    ).toBe("2026年9月7日");
    expect(
      dayView.shadowRoot!.querySelector(".day-view-events-count")?.textContent,
    ).toBe("4 个事件");
  });

  it("renders zero Chinese text across month, week, and day views with locale='en' attribute", async () => {
    calendar.setAttribute("locale", "en");
    calendar.date = fixedDate;
    calendar.events = [
      ...makeEventsOn(fixedDate, 4),
      ...makeEventsOn(new Date(2026, 8, 8, 10, 0, 0), 1).map((e) => ({
        ...e,
        id: "evt-single",
        title: "Single",
      })),
    ];
    container.appendChild(calendar);
    await waitForRender();

    const root = calendar.shadowRoot!;
    expect(root.querySelector(".calendar-today-button")?.textContent).toBe(
      "Today",
    );
    const navButtons = root.querySelectorAll(".calendar-nav-button");
    expect(navButtons[0].getAttribute("aria-label")).toBe("Previous");
    expect(navButtons[1].getAttribute("aria-label")).toBe("Next");
    expect(
      Array.from(root.querySelectorAll(".calendar-view-button")).map(
        (el) => el.textContent,
      ),
    ).toEqual(["Month", "Week", "Day"]);
    expect(root.querySelector(".calendar-toolbar-date")?.textContent).toContain(
      "September",
    );
    expect(root.querySelector(".calendar-toolbar")?.textContent).not.toMatch(
      HAN_REGEX,
    );

    // Month view
    const monthView = root.querySelector("wsx-month-view")!;
    const monthHeaders = Array.from(
      monthView.shadowRoot!.querySelectorAll(".month-view-day-header"),
    ).map((el) => el.textContent);
    expect(monthHeaders[0]).toMatch(/Sun/i);
    expect(monthView.shadowRoot!.textContent).not.toMatch(HAN_REGEX);
    const moreBtn = monthView.shadowRoot!.querySelector(
      ".month-view-more",
    ) as HTMLElement;
    expect(moreBtn.textContent).toBe("+1 more");
    moreBtn.click();
    await waitForRender();
    expect(
      monthView.shadowRoot!.querySelector(".month-view-more")?.textContent,
    ).toBe("Collapse");
    expect(monthView.shadowRoot!.textContent).not.toMatch(HAN_REGEX);

    // Week view
    calendar.view = "week";
    await waitForRender();
    const weekView = root.querySelector("wsx-week-view")!;
    const weekCounts = Array.from(
      weekView.shadowRoot!.querySelectorAll(".week-view-day-events-count"),
    ).map((el) => el.textContent);
    expect(weekCounts).toContain("4 events");
    expect(weekCounts).toContain("1 event");
    expect(
      weekView
        .shadowRoot!.querySelector(".week-view-resize-handle")
        ?.getAttribute("title"),
    ).toBe("Drag to resize");
    expect(weekView.shadowRoot!.textContent).not.toMatch(HAN_REGEX);

    // Day view
    calendar.view = "day";
    await waitForRender();
    const dayView = root.querySelector("wsx-day-view")!;
    expect(
      dayView.shadowRoot!.querySelector(".day-view-date")?.textContent,
    ).toContain("September");
    expect(
      dayView.shadowRoot!.querySelector(".day-view-events-count")?.textContent,
    ).toBe("4 events");
    expect(
      dayView
        .shadowRoot!.querySelector(".day-view-resize-handle")
        ?.getAttribute("title"),
    ).toBe("Drag to resize");
    expect(dayView.shadowRoot!.textContent).not.toMatch(HAN_REGEX);

    // Slot click creates event with localized default title
    const onCreate = vi.fn();
    calendar.addEventListener("event-create", onCreate);
    const slot = dayView.shadowRoot!.querySelector(
      ".day-view-hour-cell",
    ) as HTMLElement;
    slot.click();
    expect(onCreate).toHaveBeenCalledTimes(1);
    expect(onCreate.mock.calls[0][0].detail.event.title).toBe("New event");
  });

  it("supports function overrides via messages property and syncs across views", async () => {
    calendar.locale = "en";
    calendar.date = fixedDate;
    calendar.events = makeEventsOn(fixedDate, 5);
    calendar.messages = {
      today: "Jump Today",
      moreEvents: (n) => `${n} hidden`,
      eventCount: (n) => `${n} scheduled`,
      collapse: "Hide",
      resizeEvent: "Adjust length",
    };
    container.appendChild(calendar);
    await waitForRender();

    const root = calendar.shadowRoot!;
    expect(root.querySelector(".calendar-today-button")?.textContent).toBe(
      "Jump Today",
    );
    const monthView = root.querySelector("wsx-month-view")!;
    expect(
      monthView.shadowRoot!.querySelector(".month-view-more")?.textContent,
    ).toBe("2 hidden");

    calendar.view = "week";
    await waitForRender();
    const weekView = root.querySelector("wsx-week-view")!;
    expect(weekView.shadowRoot!.textContent).toContain("5 scheduled");
    expect(
      weekView
        .shadowRoot!.querySelector(".week-view-resize-handle")
        ?.getAttribute("title"),
    ).toBe("Adjust length");

    // Resetting locale back to undefined restores Chinese defaults (keeping messages overrides)
    calendar.locale = undefined;
    calendar.messages = undefined;
    await waitForRender();
    expect(root.querySelector(".calendar-today-button")?.textContent).toBe(
      "今天",
    );
    expect(weekView.shadowRoot!.textContent).toContain("5 个事件");
  });

  it("supports JSON messages attribute and pre-upgrade property assignment", async () => {
    Object.defineProperty(calendar, "locale", {
      value: "en",
      writable: true,
      configurable: true,
      enumerable: true,
    });
    Object.defineProperty(calendar, "messages", {
      value: { today: "Now" },
      writable: true,
      configurable: true,
      enumerable: true,
    });
    calendar.date = fixedDate;
    container.appendChild(calendar);
    await waitForRender();

    expect(
      calendar.shadowRoot!.querySelector(".calendar-today-button")?.textContent,
    ).toBe("Now");

    calendar.setAttribute("messages", JSON.stringify({ today: "Right now" }));
    await waitForRender();
    expect(
      calendar.shadowRoot!.querySelector(".calendar-today-button")?.textContent,
    ).toBe("Right now");
  });

  it("allows replacing i18n completely via i18n adapter (t, weekdays, formatters) and resetting", async () => {
    calendar.date = fixedDate;
    calendar.events = makeEventsOn(fixedDate, 4);
    calendar.i18n = {
      locale: "de",
      weekdays: ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"],
      t: (key, params) => {
        const dict: Record<string, string> = {
          previous: "Zurück",
          next: "Weiter",
          today: "Heute!",
          monthView: "Monat",
          weekView: "Woche",
          dayView: "Tag",
          newEvent: "Neuer Termin",
          collapse: "Weniger",
          moreEvents: `+${params?.count ?? 0} mehr`,
          eventCount: `${params?.count ?? 0} Termine`,
          resizeEvent: "Dauer ändern",
        };
        return dict[key];
      },
      formatters: {
        formatMonthTitle: (d) => `MONAT ${d.getFullYear()}-${d.getMonth() + 1}`,
        formatWeekRange: (s, e) => `WOCHE ${s.getDate()}..${e.getDate()}`,
        formatDayTitle: (d) => `TAG ${d.getDate()}.${d.getMonth() + 1}`,
      },
    };
    container.appendChild(calendar);
    await waitForRender();

    const root = calendar.shadowRoot!;
    expect(root.querySelector(".calendar-today-button")?.textContent).toBe(
      "Heute!",
    );
    expect(
      root.querySelector(".calendar-nav-button")?.getAttribute("aria-label"),
    ).toBe("Zurück");
    expect(
      Array.from(root.querySelectorAll(".calendar-view-button")).map(
        (el) => el.textContent,
      ),
    ).toEqual(["Monat", "Woche", "Tag"]);
    expect(root.querySelector(".calendar-toolbar-date")?.textContent).toBe(
      "MONAT 2026-9",
    );

    const monthView = root.querySelector("wsx-month-view")!;
    expect(
      Array.from(
        monthView.shadowRoot!.querySelectorAll(".month-view-day-header"),
      ).map((el) => el.textContent),
    ).toEqual(["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"]);
    const moreBtn = monthView.shadowRoot!.querySelector(
      ".month-view-more",
    ) as HTMLElement;
    expect(moreBtn.textContent).toBe("+1 mehr");
    moreBtn.click();
    await waitForRender();
    expect(
      monthView.shadowRoot!.querySelector(".month-view-more")?.textContent,
    ).toBe("Weniger");

    calendar.view = "week";
    await waitForRender();
    expect(root.querySelector(".calendar-toolbar-date")?.textContent).toMatch(
      /^WOCHE \d+\.\.\d+$/,
    );
    const weekView = root.querySelector("wsx-week-view")!;
    expect(weekView.shadowRoot!.textContent).toContain("4 Termine");
    expect(
      weekView
        .shadowRoot!.querySelector(".week-view-resize-handle")
        ?.getAttribute("title"),
    ).toBe("Dauer ändern");

    calendar.view = "day";
    await waitForRender();
    expect(root.querySelector(".calendar-toolbar-date")?.textContent).toBe(
      "TAG 7.9",
    );
    const dayView = root.querySelector("wsx-day-view")!;
    expect(
      dayView.shadowRoot!.querySelector(".day-view-date")?.textContent,
    ).toBe("TAG 7.9");
    expect(
      dayView.shadowRoot!.querySelector(".day-view-events-count")?.textContent,
    ).toBe("4 Termine");

    const onCreate = vi.fn();
    calendar.addEventListener("event-create", onCreate);
    (
      dayView.shadowRoot!.querySelector(".day-view-hour-cell") as HTMLElement
    ).click();
    expect(onCreate.mock.calls[0][0].detail.event.title).toBe("Neuer Termin");

    // Resetting i18n restores legacy Chinese defaults
    calendar.i18n = undefined;
    await waitForRender();
    expect(root.querySelector(".calendar-today-button")?.textContent).toBe(
      "今天",
    );
    expect(
      dayView.shadowRoot!.querySelector(".day-view-events-count")?.textContent,
    ).toBe("4 个事件");
  });
});
