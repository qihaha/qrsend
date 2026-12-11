import { expect, test } from "@playwright/test";

const PAGES = ["", "send", "inbox", "devices", "preview", "storage"];

for (const path of PAGES) {
  test(`the original project name is absent on /${path}`, async ({ page }) => {
    await page.goto(`./#/${path}`);
    await expect(page.getByRole("link", { name: "QR Transfer" })).toBeVisible();

    const text = await page.locator("body").innerText();
    expect(text).not.toContain("QRSend");
    expect(text).not.toContain("github.com/igarinpiano");
    expect(text).not.toContain("Apache-2.0");
    expect(text).not.toContain("open source");
    await expect(page.locator("footer")).toHaveCount(0);
  });
}

test("the neutral name follows the language", async ({ page }) => {
  await page.goto("./#/");
  await expect(page.getByRole("link", { name: "QR Transfer" })).toBeVisible();
  await expect(page).toHaveTitle("QR Transfer");

  await page.getByTestId("language").selectOption("zh-CN");
  await expect(page.getByRole("link", { name: "二维码传输" })).toBeVisible();
  await expect(page).toHaveTitle("二维码传输");

  await page.getByTestId("language").selectOption("en");
  await expect(page.getByRole("link", { name: "QR Transfer" })).toBeVisible();
  await expect(page).toHaveTitle("QR Transfer");
});
