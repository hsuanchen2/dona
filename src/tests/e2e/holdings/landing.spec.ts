import { expect, test } from "@playwright/test";

test.describe("landing page 測試", () => {
  test("測試首頁logo", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(
      page.getByRole("combobox", { name: "輸入公司代號 / 董監姓名" })
    ).toBeVisible();
  });
});
