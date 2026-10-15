import { expect, test } from "@playwright/test";

// The web app in more than one language: it follows the browser's language
// until the person picks one on the page, and remembers that.

test("the language follows the browser, and can be chosen", async ({ page }) => {
  // The context is pinned to English (see playwright.config.ts): with nothing
  // chosen, the page is English.
  await page.goto("./#/");
  await expect(page.getByRole("heading", { name: "Send anything through QR codes" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Devices", exact: true })).toBeVisible();

  const language = page.getByTestId("language");
  await language.selectOption("zh-CN");
  await expect(page.getByRole("heading", { name: "用 QR 码发送任何内容" })).toBeVisible();
  await expect(page.getByRole("link", { name: "设备", exact: true })).toBeVisible();
  // The document says which language it is in (for assistive tech and for the
  // browser's own text).
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");

  // The choice is remembered across a reload (and not the browser's language).
  await page.reload();
  await expect(page.getByRole("heading", { name: "用 QR 码发送任何内容" })).toBeVisible();

  // And can be put back.
  await page.getByTestId("language").selectOption("en");
  await expect(page.getByRole("heading", { name: "Send anything through QR codes" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});
