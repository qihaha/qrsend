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

test("the neutral name is Chinese by default and there is no language selector", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ locale: "fr-FR", baseURL });
  try {
    const page = await context.newPage();
    await page.goto("./#/");
    await expect(page.getByRole("link", { name: "二维码传输" })).toBeVisible();
    await expect(page).toHaveTitle("二维码传输");
    await expect(page.getByTestId("language")).toHaveCount(0);
  } finally {
    await context.close();
  }
});
