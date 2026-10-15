// Some cards can be folded away: on the Send page "Who can read it?" and
// "Display", on the Receive page "Forward secrecy". A test that reaches for
// what is inside opens the card first — what a person does by tapping the
// heading.
import type { Page } from "@playwright/test";

/** Opens one folded card, waiting for it to be drawn first. */
export async function openSection(page: Page, testId: string): Promise<void> {
  await page.locator(`[data-testid="${testId}"]`).waitFor({ state: "attached" });
  await page.evaluate((id) => {
    const el = document.querySelector<HTMLDetailsElement>(`[data-testid="${id}"]`);
    if (el) el.open = true;
  }, testId);
}

/** Everything on the Send page that is folded away by default. */
export async function showSendOptions(page: Page): Promise<void> {
  await openSection(page, "who-can-read");
  await openSection(page, "display");
}

/** The Receive page's one-time key card. */
export async function showReceiveOptions(page: Page): Promise<void> {
  await openSection(page, "forward-secrecy");
}
