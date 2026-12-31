import { describe, it, expect } from "vitest";
import { EventDetailPluginRegistry } from "../plugins/EventDetailPluginRegistry";
import { defaultPlugin, appointmentPlugin } from "../plugins/built-in";
import type { Event } from "@calenderjs/event-model";
import type { EventDetailPlugin } from "../plugins/types";

function makeEvent(overrides: Partial<Event> = {}): Event {
  return {
    id: "e1",
    type: "meeting",
    title: "团队会议",
    startTime: new Date("2026-01-01T10:00:00Z"),
    endTime: new Date("2026-01-01T11:00:00Z"),
    data: { attendees: ["a@example.com"], location: "会议室 A" },
    ...overrides,
  } as Event;
}

describe("EventDetailPluginRegistry", () => {
  it("register 后 describe 能匹配到对应 type 的插件", () => {
    const registry = new EventDetailPluginRegistry();
    registry.register(appointmentPlugin);
    registry.register(defaultPlugin);

    const result = registry.describe(makeEvent());
    expect(result.title).toBe("团队会议");
    expect(result.fields.find((f) => f.key === "attendees")?.value).toBe(
      "a@example.com",
    );
  });

  it("重复 register 同名插件抛错", () => {
    const registry = new EventDetailPluginRegistry();
    registry.register(appointmentPlugin);
    expect(() => registry.register(appointmentPlugin)).toThrow(
      "Plugin appointment is already registered",
    );
  });

  it("unregister 后不再匹配该插件，退回默认插件", () => {
    const registry = new EventDetailPluginRegistry();
    registry.register(appointmentPlugin);
    registry.register(defaultPlugin);
    registry.unregister("appointment");

    const result = registry.describe(makeEvent());
    expect(result.fields.find((f) => f.key === "attendees")).toBeUndefined();
    expect(result.fields.find((f) => f.key === "data")).toBeDefined();
  });

  it("按 priority 排序，优先级高的插件胜出", () => {
    const registry = new EventDetailPluginRegistry();
    const low: EventDetailPlugin = {
      name: "low",
      type: "meeting",
      priority: 0,
      supports: (e) => e.type === "meeting",
      describe: () => ({ title: "low", fields: [] }),
    };
    const high: EventDetailPlugin = {
      name: "high",
      type: "meeting",
      priority: 10,
      supports: (e) => e.type === "meeting",
      describe: () => ({ title: "high", fields: [] }),
    };
    registry.register(low);
    registry.register(high);

    expect(registry.describe(makeEvent()).title).toBe("high");
  });

  it("未设置 priority 的插件按默认值 0 参与排序", () => {
    const registry = new EventDetailPluginRegistry();
    const noPriority: EventDetailPlugin = {
      name: "no-priority",
      type: "meeting",
      supports: (e) => e.type === "meeting",
      describe: () => ({ title: "no-priority", fields: [] }),
    };
    const high: EventDetailPlugin = {
      name: "high",
      type: "meeting",
      priority: 1,
      supports: (e) => e.type === "meeting",
      describe: () => ({ title: "high", fields: [] }),
    };
    registry.register(noPriority);
    registry.register(high);

    expect(registry.describe(makeEvent()).title).toBe("high");
  });

  it("无 type 匹配插件时退到默认插件（type: '*'）", () => {
    const registry = new EventDetailPluginRegistry();
    registry.register(appointmentPlugin);
    registry.register(defaultPlugin);

    const result = registry.describe(makeEvent({ type: "holiday" }));
    expect(result.fields.find((f) => f.key === "data")).toBeDefined();
  });

  it("完全没有插件时返回兜底结构", () => {
    const registry = new EventDetailPluginRegistry();
    const result = registry.describe(makeEvent());
    expect(result).toEqual({ title: "团队会议", fields: [] });
  });

  it("supports 返回 false 时该插件不参与匹配", () => {
    const registry = new EventDetailPluginRegistry();
    const neverMatches: EventDetailPlugin = {
      name: "never",
      type: "meeting",
      supports: () => false,
      describe: () => ({ title: "never", fields: [] }),
    };
    registry.register(neverMatches);
    registry.register(defaultPlugin);

    expect(
      registry.describe(makeEvent()).fields.find((f) => f.key === "data"),
    ).toBeDefined();
  });
});

describe("built-in plugins", () => {
  it("defaultPlugin 对任意 event 返回通用字段", () => {
    const result = defaultPlugin.describe(makeEvent({ type: "anything" }));
    expect(result.fields.map((f) => f.key)).toEqual([
      "startTime",
      "endTime",
      "data",
    ]);
  });

  it("appointmentPlugin 只支持 meeting 类型", () => {
    expect(appointmentPlugin.supports(makeEvent({ type: "meeting" }))).toBe(
      true,
    );
    expect(appointmentPlugin.supports(makeEvent({ type: "holiday" }))).toBe(
      false,
    );
  });

  it("appointmentPlugin 在 data 字段缺失时给出兜底文案", () => {
    const result = appointmentPlugin.describe(makeEvent({ data: {} }));
    expect(result.fields.find((f) => f.key === "attendees")?.value).toBe("无");
    expect(result.fields.find((f) => f.key === "location")?.value).toBe(
      "未指定",
    );
  });

  it("appointmentPlugin/defaultPlugin 在 data 为 undefined 时不报错", () => {
    const event = makeEvent({ data: undefined });
    expect(
      appointmentPlugin
        .describe(event)
        .fields.find((f) => f.key === "attendees")?.value,
    ).toBe("无");
    expect(
      defaultPlugin.describe(event).fields.find((f) => f.key === "data")?.value,
    ).toBe("{}");
  });

  it("locale='en' 时 defaultPlugin 和 appointmentPlugin 不包含中文文本或中文标点", () => {
    const event = makeEvent({
      title: "Team Sync",
      data: {
        attendees: ["a@example.com", "b@example.com"],
        location: "Room A",
      },
    });
    const hanOrPause = /[\u4e00-\u9fff\u3001]/;

    const defaultDesc = defaultPlugin.describe(event, { locale: "en" });
    expect(defaultDesc.fields.map((f) => f.label)).toEqual([
      "Start time",
      "End time",
      "Additional data",
    ]);
    for (const f of defaultDesc.fields) {
      expect(f.label).not.toMatch(hanOrPause);
      expect(f.value).not.toMatch(hanOrPause);
    }

    const apptDesc = appointmentPlugin.describe(event, { locale: "en" });
    expect(apptDesc.fields.map((f) => f.label)).toEqual([
      "Start time",
      "End time",
      "Attendees",
      "Location",
    ]);
    expect(apptDesc.fields.find((f) => f.key === "attendees")?.value).toBe(
      "a@example.com, b@example.com",
    );
    for (const f of apptDesc.fields) {
      expect(f.label).not.toMatch(hanOrPause);
      expect(f.value).not.toMatch(hanOrPause);
    }

    const emptyAppt = appointmentPlugin.describe(
      makeEvent({ title: "Team Sync", data: {} }),
      { locale: "en" },
    );
    expect(emptyAppt.fields.find((f) => f.key === "attendees")?.value).toBe(
      "None",
    );
    expect(emptyAppt.fields.find((f) => f.key === "location")?.value).toBe(
      "Not specified",
    );
  });

  it("EventDetailPluginRegistry 支持默认 locale/messages 与调用级覆盖", () => {
    const registry = new EventDetailPluginRegistry({
      locale: "en",
      messages: { detailLocation: "Where" },
    });
    registry.register(appointmentPlugin);
    registry.register(defaultPlugin);

    const enResult = registry.describe(makeEvent({ title: "Sync" }));
    expect(enResult.fields.find((f) => f.key === "location")?.label).toBe(
      "Where",
    );
    expect(enResult.fields.find((f) => f.key === "attendees")?.label).toBe(
      "Attendees",
    );

    const zhOverride = registry.describe(makeEvent({ title: "Sync" }), {
      locale: "zh-CN",
      messages: { detailLocation: "会议地点" },
    });
    expect(zhOverride.fields.find((f) => f.key === "location")?.label).toBe(
      "会议地点",
    );
    expect(zhOverride.fields.find((f) => f.key === "attendees")?.label).toBe(
      "参与者",
    );
  });

  it("EventDetailPluginRegistry 支持通过 i18n 适配器替换翻译与时间格式化", () => {
    const registry = new EventDetailPluginRegistry({
      i18n: {
        locale: "en",
        t: (key) => (key === "detailAttendees" ? "Guests" : undefined),
        formatters: {
          formatEventDateTime: (d) =>
            `FMT(${d instanceof Date ? d.toISOString().slice(0, 10) : d})`,
        },
      },
    });
    registry.register(appointmentPlugin);
    registry.register(defaultPlugin);

    const res = registry.describe(makeEvent({ title: "Custom" }));
    expect(res.fields.find((f) => f.key === "attendees")?.label).toBe("Guests");
    expect(res.fields.find((f) => f.key === "startTime")?.value).toBe(
      "FMT(2026-01-01)",
    );

    const overridden = registry.describe(makeEvent({ title: "Custom" }), {
      i18n: {
        messages: { detailLocation: "Room" },
        formatters: { formatEventDateTime: () => "CALL-FMT" },
      },
    });
    expect(overridden.fields.find((f) => f.key === "location")?.label).toBe(
      "Room",
    );
    expect(overridden.fields.find((f) => f.key === "startTime")?.value).toBe(
      "CALL-FMT",
    );
  });
});
