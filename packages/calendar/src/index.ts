/**
 * @calenderjs/calendar
 *
 * Calendar 组件包 - 基于 WSX 框架构建的事件日历组件
 *
 * 根据 RFC-0001 定义
 */

// 导出 Calendar 组件
export { default as Calendar } from "./Calendar.wsx";

// 静态导入以确保所有 WSX 文件都被 wsx 插件正确处理
// Calendar.wsx 已经导入了所有视图组件，所以只需要导入它
// 这会在构建时处理所有装饰器
import "./Calendar.wsx";

// 导出类型（从单独的 types 文件）
export type { CalendarProps } from "./types";

// 导出国际化工具与类型
export {
  ZH_MESSAGES,
  EN_MESSAGES,
  resolveCalendarMessages,
  resolveCalendarI18n,
  getWeekdayNames,
  formatMonthTitle,
  formatWeekRange,
  formatDayTitle,
  formatEventDateTime,
  formatCountMessage,
} from "./i18n";
export type {
  CalendarMessages,
  CalendarFormatters,
  CalendarI18n,
  ResolvedCalendarI18n,
  CountMessage,
} from "./i18n";

// 导出事件详情插件机制（RFC-0012）
export { EventDetailPluginRegistry } from "./plugins/EventDetailPluginRegistry";
export { defaultPlugin, appointmentPlugin } from "./plugins/built-in";
export type {
  EventDetailField,
  EventDetailDescription,
  EventDetailDescribeOptions,
  EventDetailPlugin,
} from "./plugins/types";

// 重新导出核心类型
export * from "@calenderjs/core";
