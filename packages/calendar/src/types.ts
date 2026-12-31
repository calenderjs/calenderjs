/**
 * Calendar 组件类型定义
 */

import type { Event } from "@calenderjs/event-model";
import { User } from "@calenderjs/core";
import { EventTypeAST } from "@calenderjs/event-dsl";
import type { CalendarI18n, CalendarMessages } from "./i18n";

/**
 * Calendar 组件属性
 */
export interface CalendarProps {
  /** Event 类型 DSL 配置（文本或已解析的 AST） */
  eventTypeDefinitions?: string | EventTypeAST | EventTypeAST[];

  /** @deprecated 使用 eventTypeDefinitions */
  eventDSL?: string | EventTypeAST | EventTypeAST[];

  /** 事件数据 */
  events?: Event[];

  /** 用户上下文（用于权限验证） */
  user?: User;

  /** 编辑模式 */
  mode?: "readonly" | "editable";

  /** BCP 47 语言标签 */
  locale?: string;

  /** 可覆盖的 UI 文案 */
  messages?: Partial<CalendarMessages>;

  /** 可完全替换的国际化适配器（t、formatters、weekdays、locale、messages） */
  i18n?: CalendarI18n;

  /** 默认视图 */
  defaultView?: "month" | "week" | "day";

  /** 当前日期 */
  currentDate?: Date;
}
