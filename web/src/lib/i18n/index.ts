// A small, dependency-free i18n layer for the web app.
//
// `en.ts` holds every user-facing string and is the source of truth; the other
// catalogs are typed against it, so a missing translation is a compile error.
// The reactive half (for the page) is in `../i18n.svelte.ts`; this half is
// plain TypeScript so the engine worker can use it too (it has no runes).
import { en, type Messages } from "./en";
import { zhCN } from "./zh-CN";

export type { Messages } from "./en";

export type Locale = "en" | "zh-CN";

/** The languages the app offers, in the order the selector shows them. */
export const LOCALES: readonly Locale[] = ["en", "zh-CN"];

/** What a browser with no known language gets, and the catalog everything falls back to. */
export const DEFAULT_LOCALE: Locale = "en";

export type MessageParams = Record<string, string | number>;

const catalogs: Record<Locale, Messages> = { en, "zh-CN": zhCN };

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "zh-CN";
}

/** The message `key` in `locale`, with `{name}` placeholders filled from `params`. */
export function translate(locale: Locale, key: string, params?: MessageParams): string {
  const catalog = catalogs[locale] ?? catalogs[DEFAULT_LOCALE];
  let text = (catalog as Record<string, string>)[key];
  if (text === undefined) {
    text = (catalogs[DEFAULT_LOCALE] as Record<string, string>)[key];
    if (text === undefined) {
      if (import.meta.env?.DEV) console.warn(`[i18n] missing message: ${key}`);
      return key;
    }
  }
  if (params) {
    text = text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
  }
  return text;
}

/**
 * The language the browser asks for, made to one of ours: the first it accepts
 * that we speak, or the default. (Runs in a worker as well: `navigator` is
 * there too.)
 */
export function detectLocale(): Locale {
  const wanted =
    typeof navigator !== "undefined" ? (navigator.languages?.length ? navigator.languages : [navigator.language]) : [];
  for (const tag of wanted) {
    const lower = (tag ?? "").toLowerCase();
    if (lower === "zh" || lower.startsWith("zh-") || lower.startsWith("zh_")) return "zh-CN";
  }
  return DEFAULT_LOCALE;
}

// ------------------------------------------------------------------ the worker
// The engine worker keeps its own current language (the page sends it along
// with every call); these are the plain, non-reactive half it uses.

let active: Locale = detectLocale();

export function setActiveLocale(locale: Locale): void {
  if (isLocale(locale)) active = locale;
}

export function activeLocale(): Locale {
  return active;
}

/** `translate` for the worker, against its current language. */
export function tw(key: string, params?: MessageParams): string {
  return translate(active, key, params);
}
