// The page-side half of i18n: the current language as Svelte state, so that
// text using `t(...)` in a template re-renders when the language is changed.
// The catalogs and the plain helpers live in `./i18n/index.ts`.
//
// A language the user picked is remembered in this browser; otherwise the
// browser's own languages decide (with English when none of them is one we
// speak).
import { detectLocale, isLocale, setActiveLocale, translate, type Locale, type MessageParams } from "./i18n/index";

const KEY = "qrsend.lang";

function initial(): Locale {
  try {
    const saved = localStorage.getItem(KEY);
    if (isLocale(saved)) return saved;
  } catch {
    /* no storage: follow the browser */
  }
  return detectLocale();
}

/** Decided once, before it becomes state (so nothing reads the state before there is any). */
const initialLocale = initial();

let current = $state<Locale>(initialLocale);

/** The language in use. */
export function locale(): Locale {
  return current;
}

/** The message `key` in the current language, with `{name}` placeholders filled. */
export function t(key: string, params?: MessageParams): string {
  return translate(current, key, params);
}

/** Switches the language and remembers it in this browser. */
export function setLocale(next: Locale): void {
  if (!isLocale(next)) return;
  current = next;
  // Plain modules that show a message (devices, lan, scanner) read the
  // non-reactive current language; keep it in step with this one.
  setActiveLocale(next);
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* not remembered */
  }
  if (typeof document !== "undefined") document.documentElement.lang = next;
}

// Keep <html lang>, and the plain modules' language, truthful from the first paint.
setActiveLocale(initialLocale);
if (typeof document !== "undefined") document.documentElement.lang = initialLocale;
