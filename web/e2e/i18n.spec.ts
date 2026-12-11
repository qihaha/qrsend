import { expect, test } from "@playwright/test";

// The web app keeps its language catalogs, but the page has no language
// chooser. Chinese is the fallback for a browser language the app does not
// recognize.

test("the page has no language selector", async ({ page }) => {
  await page.goto("./#/");
  await expect(page.getByRole("heading", { name: "Send anything through QR codes" })).toBeVisible();
  await expect(page.getByRole("banner").getByRole("link", { name: "Devices", exact: true })).toBeVisible();
  await expect(page.getByTestId("language")).toHaveCount(0);
});

test("Chinese is the fallback language", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ locale: "fr-FR", baseURL });
  try {
    const page = await context.newPage();
    await page.goto("./#/");
    await expect(page.getByRole("heading", { name: "用 QR 码发送任何内容" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await expect(page).toHaveTitle("二维码传输");
  } finally {
    await context.close();
  }
});
