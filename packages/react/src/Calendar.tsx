/**
 * React wrapper for wsx-calendar Web Component
 *
 * 使用方式：
 * ```tsx
 * import { Calendar } from '@calenderjs/react';
 *
 * <Calendar
 *   view="month"
 *   date="2024-12-30"
 *   onDateChange={(e) => console.log('Date changed:', e.detail.date)}
 *   onViewChange={(e) => console.log('View changed:', e.detail.view)}
 * />
 * ```
 */

import React, {
  useRef,
  useEffect,
  useImperativeHandle,
  forwardRef,
  useState,
} from "react";
import type { Event } from "@calenderjs/event-model";
import type { User } from "@calenderjs/core";
import type { CalendarI18n, CalendarMessages } from "@calenderjs/calendar";

// 延迟加载 Web Component，只在客户端注册
// 避免在服务器端执行（HTMLElement 不存在）
let calendarRegistered = false;
const registerCalendar = () => {
  if (typeof window !== "undefined" && !calendarRegistered) {
    import("@calenderjs/calendar");
    calendarRegistered = true;
  }
};

// 声明 wsx-calendar 元素类型
declare global {
  namespace JSX {
    interface IntrinsicElements {
      "wsx-calendar": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          view?: "month" | "week" | "day";
          date?: string;
          mode?: "readonly" | "editable";
          locale?: string;
        },
        HTMLElement
      > & {
        events?: Event[];
        user?: User;
        messages?: Partial<CalendarMessages>;
        i18n?: CalendarI18n;
      };
    }
  }
}

/**
 * Calendar 组件的属性
 */
export interface CalendarProps {
  /**
   * 初始视图（month | week | day）
   */
  view?: "month" | "week" | "day";

  /**
   * 初始日期（ISO 8601 字符串或 Date 对象）
   */
  date?: string | Date;

  /**
   * 事件列表（数据模型）
   */
  events?: Event[];

  /**
   * 当前用户
   */
  user?: User;

  /**
   * Event DSL 定义（文本或 AST）
   */
  eventTypeDefinitions?: string | any;

  /**
   * 编辑模式（readonly | editable，默认 editable）
   * readonly 时短路所有拖拽/resize/keyboard 更新请求
   */
  mode?: "readonly" | "editable";

  /**
   * BCP 47 语言标签（如 "en"、"zh-CN"）；未设置时保持现有中文默认输出
   */
  locale?: string;

  /**
   * 可覆盖的 UI 文案
   */
  messages?: Partial<CalendarMessages>;

  /**
   * 可完全替换的国际化适配器（t、formatters、weekdays、locale、messages）
   */
  i18n?: CalendarI18n;

  /**
   * 日期变化时的回调
   */
  onDateChange?: (event: CustomEvent<{ date: Date }>) => void;

  /**
   * 视图切换时的回调
   */
  onViewChange?: (
    event: CustomEvent<{ view: "month" | "week" | "day" }>,
  ) => void;

  /**
   * 事件点击时的回调
   */
  onEventClick?: (event: CustomEvent<{ event: Event }>) => void;

  /**
   * 请求编辑事件时的回调（双击，或聚焦后按 Enter/Space）
   */
  onEventEditRequest?: (event: CustomEvent<{ event: Event }>) => void;

  /**
   * 日期双击时的回调
   */
  onDateDoubleClick?: (event: CustomEvent<{ date: Date }>) => void;

  /**
   * 事件创建回调
   */
  onEventCreate?: (event: CustomEvent<{ event: Event }>) => void;

  /**
   * 事件更新回调
   */
  onEventUpdate?: (event: CustomEvent<{ event: Event }>) => void;

  /**
   * 事件更新被权限拒绝时的回调
   */
  onEventUpdateDenied?: (event: CustomEvent<{ event: Event }>) => void;

  /**
   * 事件更新未通过 DSL 校验时的回调
   */
  onEventUpdateError?: (
    event: CustomEvent<{ event: Event; errors: string[] }>,
  ) => void;

  /**
   * 事件删除回调
   */
  onEventDelete?: (event: CustomEvent<{ event: Event }>) => void;

  /**
   * 动作被权限拒绝时的回调 (RFC-0018)
   */
  onEventActionDenied?: (
    event: CustomEvent<{ action: "edit" | "delete"; event: Event }>,
  ) => void;

  /**
   * 时间槽点击回调
   */
  onSlotClick?: (event: CustomEvent<{ date: Date; hour: number }>) => void;

  /**
   * 其他 HTML 属性
   */
  className?: string;
  style?: React.CSSProperties;
  [key: string]: any;
}

/**
 * Calendar 组件的引用类型
 */
export interface CalendarRef {
  /**
   * 获取底层的 Web Component 实例
   */
  getElement: () => HTMLElement | null;

  /**
   * 设置当前视图
   */
  setView: (view: "month" | "week" | "day") => void;

  /**
   * 设置当前日期
   */
  setDate: (date: Date | string) => void;

  /**
   * 跳转到今天
   */
  goToToday: () => void;

  /**
   * 获取所有事件
   */
  getEvents: () => Event[];

  /**
   * 获取当前 Event DSL / 类型定义
   */
  getEventDSL: () => string | any | null;

  /**
   * 手动添加事件
   */
  addEvent: (event: Event) => boolean;

  /**
   * 提议更新事件；成功只表示组件已派发 event-update
   */
  proposeEventUpdate: (event: Event) => boolean;

  /** 查询底层 Calendar 对事件动作的当前权限 */
  canPerformAction: (action: string, event: Event) => boolean;
}

/**
 * Calendar React 组件
 */
export const Calendar = forwardRef<CalendarRef, CalendarProps>(
  (
    {
      view = "month",
      date,
      events,
      user,
      eventTypeDefinitions,
      mode,
      locale,
      messages,
      i18n,
      onDateChange,
      onViewChange,
      onEventClick,
      onEventEditRequest,
      onDateDoubleClick,
      onEventCreate,
      onEventUpdate,
      onEventUpdateDenied,
      onEventUpdateError,
      onEventDelete,
      onEventActionDenied,
      onSlotClick,
      className,
      style,
      ...rest
    }: CalendarProps,
    ref: React.ForwardedRef<CalendarRef>,
  ) => {
    const calendarRef = useRef<
      | (HTMLElement & {
          view?: "month" | "week" | "day";
          date?: Date | string;
          events?: Event[];
          user?: User;
        })
      | null
    >(null);
    const [isClient, setIsClient] = useState(false);
    const hasSetLocaleRef = useRef(false);
    const hasSetMessagesRef = useRef(false);
    const hasSetI18nRef = useRef(false);

    // 只在客户端注册 Web Component
    useEffect(() => {
      setIsClient(true);
      registerCalendar();
    }, []);

    // 暴露方法给父组件
    useImperativeHandle(ref, () => ({
      getElement: () => calendarRef.current,
      setView: (newView: "month" | "week" | "day") => {
        if (calendarRef.current) {
          (calendarRef.current as any).view = newView;
        }
      },
      setDate: (newDate: Date | string) => {
        if (calendarRef.current) {
          const date =
            typeof newDate === "string" ? new Date(newDate) : newDate;
          (calendarRef.current as any).date = date;
        }
      },
      goToToday: () => {
        if (calendarRef.current) {
          (calendarRef.current as any).date = new Date();
        }
      },
      getEvents: () => {
        if (
          calendarRef.current &&
          typeof (calendarRef.current as any).getEvents === "function"
        ) {
          return (calendarRef.current as any).getEvents();
        }
        return (calendarRef.current as any)?.events || [];
      },
      getEventDSL: () => {
        if (
          calendarRef.current &&
          typeof (calendarRef.current as any).getEventDSL === "function"
        ) {
          return (calendarRef.current as any).getEventDSL();
        }
        return (
          (calendarRef.current as any)?.eventTypeDefinitions ??
          (calendarRef.current as any)?.eventDSL ??
          null
        );
      },
      addEvent: (newEvent: Event) => {
        if (
          calendarRef.current &&
          typeof (calendarRef.current as any).addEvent === "function"
        ) {
          return (calendarRef.current as any).addEvent(newEvent);
        }
        return false;
      },
      proposeEventUpdate: (updatedEvent: Event) => {
        const element = calendarRef.current as any;
        if (typeof element?.proposeEventUpdate !== "function") return false;
        return element.proposeEventUpdate(updatedEvent);
      },
      canPerformAction: (action: string, event: Event) => {
        const element = calendarRef.current as any;
        if (typeof element?.canPerformAction !== "function") return false;
        return element.canPerformAction(action, event);
      },
    }));

    // 处理属性变化。isClient 必须入依赖：占位阶段 ref 为空，客户端元素出现后需补写初始 props。
    useEffect(() => {
      if (!isClient || !calendarRef.current) return;

      const element = calendarRef.current as any;

      // 所有属性都通过 property 设置
      if (view !== undefined) {
        element.view = view;
      }

      if (date !== undefined) {
        element.date = date instanceof Date ? date : new Date(date);
      }

      if (events !== undefined) {
        element.events = events;
      }

      if (user !== undefined) {
        element.user = user;
      }

      if (eventTypeDefinitions !== undefined) {
        element.eventTypeDefinitions = eventTypeDefinitions;
      }

      if (mode !== undefined) {
        element.mode = mode;
      }

      if (locale !== undefined) {
        element.locale = locale;
        hasSetLocaleRef.current = true;
      } else if (hasSetLocaleRef.current) {
        element.locale = undefined;
        hasSetLocaleRef.current = false;
      }

      if (messages !== undefined) {
        element.messages = messages;
        hasSetMessagesRef.current = true;
      } else if (hasSetMessagesRef.current) {
        element.messages = undefined;
        hasSetMessagesRef.current = false;
      }

      if (i18n !== undefined) {
        element.i18n = i18n;
        hasSetI18nRef.current = true;
      } else if (hasSetI18nRef.current) {
        element.i18n = undefined;
        hasSetI18nRef.current = false;
      }
    }, [
      isClient,
      view,
      date,
      events,
      user,
      eventTypeDefinitions,
      mode,
      locale,
      messages,
      i18n,
    ]);

    // 绑定事件监听器。同 props：客户端 wsx-calendar 出现后再挂载，避免冷启动漏绑。
    useEffect(() => {
      if (!isClient || !calendarRef.current) return;

      const element = calendarRef.current;

      const handleDateChange = (e: globalThis.Event) => {
        onDateChange?.(e as CustomEvent<{ date: Date }>);
      };

      const handleViewChange = (e: globalThis.Event) => {
        onViewChange?.(e as CustomEvent<{ view: "month" | "week" | "day" }>);
      };

      const handleEventClick = (e: globalThis.Event) => {
        onEventClick?.(e as CustomEvent<{ event: Event }>);
      };

      const handleEventEditRequest = (e: globalThis.Event) => {
        onEventEditRequest?.(e as CustomEvent<{ event: Event }>);
      };

      const handleDateDoubleClick = (e: globalThis.Event) => {
        onDateDoubleClick?.(e as CustomEvent<{ date: Date }>);
      };

      const handleEventCreate = (e: globalThis.Event) => {
        onEventCreate?.(e as CustomEvent<{ event: Event }>);
      };

      const handleEventUpdate = (e: globalThis.Event) => {
        onEventUpdate?.(e as CustomEvent<{ event: Event }>);
      };

      const handleEventUpdateDenied = (e: globalThis.Event) => {
        onEventUpdateDenied?.(e as CustomEvent<{ event: Event }>);
      };

      const handleEventUpdateError = (e: globalThis.Event) => {
        onEventUpdateError?.(
          e as CustomEvent<{ event: Event; errors: string[] }>,
        );
      };

      const handleEventDelete = (e: globalThis.Event) => {
        onEventDelete?.(e as CustomEvent<{ event: Event }>);
      };

      const handleEventActionDenied = (e: globalThis.Event) => {
        onEventActionDenied?.(
          e as CustomEvent<{ action: "edit" | "delete"; event: Event }>,
        );
      };

      const handleSlotClick = (e: globalThis.Event) => {
        onSlotClick?.(e as CustomEvent<{ date: Date; hour: number }>);
      };

      element.addEventListener("date-change", handleDateChange);
      element.addEventListener("view-change", handleViewChange);
      element.addEventListener("event-click", handleEventClick);
      element.addEventListener("event-edit-request", handleEventEditRequest);
      element.addEventListener("date-double-click", handleDateDoubleClick);
      element.addEventListener("event-create", handleEventCreate);
      element.addEventListener("event-update", handleEventUpdate);
      element.addEventListener("event-update-denied", handleEventUpdateDenied);
      element.addEventListener("event-update-error", handleEventUpdateError);
      element.addEventListener("event-delete", handleEventDelete);
      element.addEventListener("event-action-denied", handleEventActionDenied);
      element.addEventListener("slot-click", handleSlotClick);

      return () => {
        element.removeEventListener("date-change", handleDateChange);
        element.removeEventListener("view-change", handleViewChange);
        element.removeEventListener("event-click", handleEventClick);
        element.removeEventListener(
          "event-edit-request",
          handleEventEditRequest,
        );
        element.removeEventListener("date-double-click", handleDateDoubleClick);
        element.removeEventListener("event-create", handleEventCreate);
        element.removeEventListener("event-update", handleEventUpdate);
        element.removeEventListener(
          "event-update-denied",
          handleEventUpdateDenied,
        );
        element.removeEventListener(
          "event-update-error",
          handleEventUpdateError,
        );
        element.removeEventListener("event-delete", handleEventDelete);
        element.removeEventListener(
          "event-action-denied",
          handleEventActionDenied,
        );
        element.removeEventListener("slot-click", handleSlotClick);
      };
    }, [
      isClient,
      onDateChange,
      onViewChange,
      onEventClick,
      onEventEditRequest,
      onDateDoubleClick,
      onEventCreate,
      onEventUpdate,
      onEventUpdateDenied,
      onEventUpdateError,
      onEventDelete,
      onEventActionDenied,
      onSlotClick,
    ]);

    // 服务器端渲染时返回占位符
    if (!isClient) {
      const effectiveLocale =
        locale?.trim() || i18n?.locale?.trim() || undefined;
      const loadingText =
        messages?.loading ??
        i18n?.messages?.loading ??
        i18n?.t?.("loading") ??
        (!effectiveLocale || /^zh($|[-_])/i.test(effectiveLocale)
          ? "加载中..."
          : "Loading...");
      return (
        <div
          className={className}
          style={{
            ...style,
            minHeight: "600px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          {...rest}
        >
          <div>{loadingText}</div>
        </div>
      );
    }

    return (
      <wsx-calendar
        ref={calendarRef}
        className={className}
        style={style}
        {...rest}
      />
    );
  },
);

Calendar.displayName = "Calendar";
