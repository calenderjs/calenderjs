import { test, expect, openDemo } from "./fixtures";

test("P2 切换只读/可编辑模式后拖拽行为相应改变", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1500 });
  await openDemo(page);

  const toggleBtn = page.getByTestId("btn-toggle-mode");
  await expect(toggleBtn).toHaveText("🔓 可编辑");

  const sourceCell = page.locator(
    '.month-view-cell[data-date="1788764400000"]',
  );
  const targetCell = page.locator(
    '.month-view-cell[data-date="1788850800000"]',
  );
  const event = sourceCell.locator(".month-view-event", {
    hasText: "团队会议",
  });
  await expect(event).toBeVisible();

  await toggleBtn.click();
  await expect(toggleBtn).toHaveText("🔒 只读");

  const source = (await event.boundingBox())!;
  const target = (await targetCell.boundingBox())!;
  await page.mouse.move(
    source.x + source.width / 2,
    source.y + source.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    target.x + target.width / 2,
    target.y + target.height / 2,
    { steps: 8 },
  );
  await page.mouse.up();

  await expect(
    sourceCell.locator(".month-view-event", { hasText: "团队会议" }),
  ).toHaveCount(1);
  await expect(
    targetCell.locator(".month-view-event", { hasText: "团队会议" }),
  ).toHaveCount(0);

  await toggleBtn.click();
  await expect(toggleBtn).toHaveText("🔓 可编辑");

  const sourceAfterToggle = sourceCell.locator(".month-view-event", {
    hasText: "团队会议",
  });
  const source2 = (await sourceAfterToggle.boundingBox())!;
  const target2 = (await targetCell.boundingBox())!;
  await page.mouse.move(
    source2.x + source2.width / 2,
    source2.y + source2.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    target2.x + target2.width / 2,
    target2.y + target2.height / 2,
    { steps: 8 },
  );
  await page.mouse.up();

  await expect(page.locator('[data-testid="demo-action-log"]')).toHaveText(
    "已更新事件: 团队会议",
  );
  await expect(
    targetCell.locator(".month-view-event", { hasText: "团队会议" }),
  ).toHaveCount(1);
  await expect(
    sourceCell.locator(".month-view-event", { hasText: "团队会议" }),
  ).toHaveCount(0);
});
