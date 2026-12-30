import "@calenderjs/calendar";
import {
  EventDetailPluginRegistry,
  appointmentPlugin,
  defaultPlugin,
} from "@calenderjs/calendar";
import type { Event as CalendarEvent } from "@calenderjs/event-model";

type WsxCalendarElement = HTMLElement & {
  getEvents: () => CalendarEvent[];
  proposeEventUpdate: (event: CalendarEvent) => boolean;
  events: string;
};

const detailRegistry = new EventDetailPluginRegistry();
detailRegistry.register(appointmentPlugin);
detailRegistry.register(defaultPlugin);

const today = new Date().toISOString().slice(0, 10);

const INITIAL_EVENTS: CalendarEvent[] = [
  {
    id: "wsx-demo-1",
    type: "meeting",
    title: "团队会议",
    startTime: new Date(`${today}T10:00:00.000Z`),
    endTime: new Date(`${today}T11:00:00.000Z`),
    data: { attendees: ["a@example.com"], location: "会议室 A" },
  },
  {
    id: "wsx-demo-2",
    type: "holiday",
    title: "客户演示",
    startTime: new Date(`${today}T14:00:00.000Z`),
    endTime: new Date(`${today}T15:30:00.000Z`),
    data: { attendees: ["b@example.com"], location: "线上" },
  },
];

const calendar = document.getElementById("calendar") as WsxCalendarElement;
const actionLog = document.getElementById("action-log") as HTMLDivElement;
const detailPanel = document.getElementById("detail-panel") as HTMLDivElement;
const localeToggleBtn = document.getElementById(
  "locale-toggle-btn",
) as HTMLButtonElement;
const backdrop = document.getElementById("edit-backdrop") as HTMLDivElement;
const dialogTitleInput = document.getElementById(
  "edit-title-input",
) as HTMLInputElement;
const errorEl = document.getElementById("edit-error") as HTMLParagraphElement;
const saveBtn = document.getElementById("edit-save-btn") as HTMLButtonElement;
const cancelBtn = document.getElementById(
  "edit-cancel-btn",
) as HTMLButtonElement;

let editingEventId: string | null = null;
let events: CalendarEvent[] = INITIAL_EVENTS;
let currentLocale: string | undefined = undefined;
let selectedEvent: CalendarEvent | null = null;

function renderDetail(event: CalendarEvent) {
  const description = detailRegistry.describe(event, {
    locale: currentLocale,
  });
  detailPanel.innerHTML = `
    <h3>${description.title}</h3>
    <ul>
      ${description.fields
        .map((f) => `<li><strong>${f.label}:</strong> ${f.value}</li>`)
        .join("")}
    </ul>
  `;
}

function setEvents(next: CalendarEvent[]) {
  events = next;
  calendar.setAttribute("events", JSON.stringify(events));
}

function log(message: string) {
  actionLog.textContent = message;
}

function openEditDialog(event: CalendarEvent) {
  editingEventId = event.id;
  dialogTitleInput.value = event.title;
  errorEl.hidden = true;
  errorEl.textContent = "";
  backdrop.hidden = false;
}

function closeEditDialog() {
  editingEventId = null;
  backdrop.hidden = true;
}

function showEditError(message: string) {
  errorEl.textContent = message;
  errorEl.hidden = false;
}

calendar.addEventListener("event-edit-request", (e: Event) => {
  const detail = (e as CustomEvent<{ event: CalendarEvent }>).detail;
  openEditDialog(detail.event);
});

calendar.addEventListener("event-click", (e: Event) => {
  const detail = (e as CustomEvent<{ event: CalendarEvent }>).detail;
  selectedEvent = detail.event;
  renderDetail(detail.event);
});

localeToggleBtn.addEventListener("click", () => {
  currentLocale = currentLocale === "en" ? undefined : "en";
  if (currentLocale) {
    calendar.setAttribute("locale", currentLocale);
    localeToggleBtn.textContent = "🌐 English";
  } else {
    calendar.removeAttribute("locale");
    localeToggleBtn.textContent = "🌐 中文";
  }
  if (selectedEvent) {
    renderDetail(selectedEvent);
  }
});

calendar.addEventListener("event-update", (e: Event) => {
  const updated = (e as CustomEvent<{ event: CalendarEvent }>).detail.event;
  setEvents(
    events.map((item) =>
      item.id === updated.id ? { ...item, ...updated } : item,
    ),
  );
  log(`已更新事件: ${updated.title}`);
  closeEditDialog();
});

calendar.addEventListener("event-update-denied", () => {
  showEditError("没有编辑此事件的权限");
});

calendar.addEventListener("event-update-error", (e: Event) => {
  const errors = (e as CustomEvent<{ errors: string[] }>).detail.errors;
  showEditError(`校验失败: ${errors.join("、") || "请检查输入"}`);
});

saveBtn.addEventListener("click", () => {
  if (!editingEventId) return;
  const current = events.find((item) => item.id === editingEventId);
  if (!current) return;
  calendar.proposeEventUpdate({ ...current, title: dialogTitleInput.value });
});

cancelBtn.addEventListener("click", () => {
  closeEditDialog();
});

setEvents(INITIAL_EVENTS);
calendar.setAttribute("date", today);
