import { test, expect, openDemo } from "./fixtures";

const HAN_OR_PAUSE = /[\u4e00-\u9fff\u3001]/;

test("P1 切换 locale='en' 后月/周/日视图与事件详情无中文 UI 文案", async ({
  page,
}) => {
  await openDemo(page);

  const localeBtn = page.getByTestId("btn-toggle-locale");
  await expect(localeBtn).toHaveText("🌐 中文");
  await expect(page.locator(".calendar-today-button")).toHaveText("今天");

  // 切换至英文
  await localeBtn.click();
  await expect(localeBtn).toHaveText("🌐 English");

  // 工具栏校验
  await expect(page.locator(".calendar-today-button")).toHaveText("Today");
  await expect(
    page.getByRole("button", { name: "Previous", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Next", exact: true }),
  ).toBeVisible();
  expect(await page.locator(".calendar-toolbar").textContent()).not.toMatch(
    HAN_OR_PAUSE,
  );

  // 月视图星期表头
  const monthHeaders = await page
    .locator(".month-view-day-header")
    .allTextContents();
  expect(monthHeaders[0]).toMatch(/Sun/i);
  for (const h of monthHeaders) {
    expect(h).not.toMatch(HAN_OR_PAUSE);
  }

  // 周视图星期、计数、resize 提示
  await page.getByRole("button", { name: "Week", exact: true }).click();
  const weekHeaderText = await page.locator(".week-view-header").textContent();
  expect(weekHeaderText).toContain("events");
  expect(weekHeaderText).not.toMatch(HAN_OR_PAUSE);
  const weekResizeTitles = await page
    .locator(".week-view-resize-handle")
    .evaluateAll((els) => els.map((el) => el.getAttribute("title") ?? ""));
  expect(weekResizeTitles.length).toBeGreaterThan(0);
  for (const title of weekResizeTitles) {
    expect(title).toBe("Drag to resize");
    expect(title).not.toMatch(HAN_OR_PAUSE);
  }

  // 日视图标题、计数、resize 提示
  await page.getByRole("button", { name: "Day", exact: true }).click();
  const dayHeaderText = await page.locator(".day-view-header").textContent();
  expect(dayHeaderText).toContain("events");
  expect(dayHeaderText).not.toMatch(HAN_OR_PAUSE);
  const dayResizeTitles = await page
    .locator(".day-view-resize-handle")
    .evaluateAll((els) => els.map((el) => el.getAttribute("title") ?? ""));
  expect(dayResizeTitles.length).toBeGreaterThan(0);
  for (const title of dayResizeTitles) {
    expect(title).toBe("Drag to resize");
    expect(title).not.toMatch(HAN_OR_PAUSE);
  }

  // 点击事件验证事件详情字段标签无中文
  await page.locator(".day-view-event").first().click();
  const detailPanel = page.getByTestId("demo-detail-panel");
  await expect(detailPanel).toBeVisible();
  const labels = await detailPanel.locator("li strong").allTextContents();
  expect(labels).toEqual([
    "Start time:",
    "End time:",
    "Attendees:",
    "Location:",
  ]);
  const attendeesText = await detailPanel
    .locator("li", { hasText: "Attendees:" })
    .textContent();
  expect(attendeesText).not.toContain("、");
  expect(attendeesText).toContain("user1@example.com, user2@example.com");

  // 切回默认中文
  await localeBtn.click();
  await expect(localeBtn).toHaveText("🌐 中文");
  await expect(page.locator(".calendar-today-button")).toHaveText("今天");
});
