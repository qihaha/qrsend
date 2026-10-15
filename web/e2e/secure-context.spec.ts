import { expect, test } from "@playwright/test";

// A browser hands out `navigator.mediaDevices` only in a secure context: HTTPS,
// localhost or a file. Opened over plain HTTP — a LAN address such as
// http://192.168.1.5, the way a phone reaches a developer's machine — the
// object is missing, and reaching into it used to surface a bare
// "Cannot read properties of undefined (reading 'getUserMedia')".
// The page now says what is wrong and what to do about it.

/** A page whose browser hides the camera and screen APIs, as plain HTTP does. */
async function withoutMediaDevices(context: import("@playwright/test").BrowserContext): Promise<void> {
  await context.addInitScript(() => {
    Object.defineProperty(navigator, "mediaDevices", { value: undefined, configurable: true });
  });
}

test("a page over plain HTTP is told the camera needs a secure page", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ locale: "en-US", baseURL });
  try {
    await withoutMediaDevices(context);
    const page = await context.newPage();
    await page.goto("./#/receive");
    await expect(page.getByText("This page cannot use the camera")).toBeVisible();
    const hint = page.getByTestId("camera-insecure");
    await expect(hint).toBeVisible();
    // The cause and both ways out are named, not just "cannot open the camera".
    await expect(hint).toContainText("HTTPS");
    await expect(hint).toContainText("localhost");
    await expect(hint).toContainText("video file");
    await expect(page.getByText("Cannot read properties of undefined")).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test("the friendly message gives way to a real one once a camera exists", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ locale: "en-US", baseURL });
  try {
    // A browser that has the API but no camera: a different, still specific error.
    await context.addInitScript(() => {
      navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("no camera here", "NotFoundError"));
    });
    const page = await context.newPage();
    await page.goto("./#/receive");
    await expect(page.getByText("Cannot open the camera")).toBeVisible();
    await expect(page.getByTestId("camera-insecure")).toHaveCount(0);
  } finally {
    await context.close();
  }
});
