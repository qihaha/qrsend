// Feature preview: things that are still being worked on. Each one is off
// until the user turns it on (Feature preview page); sending and receiving
// work the established way otherwise. The choice is kept per browser.

export interface PreviewFeature {
  id: string;
  /** Which role of this device the switch affects. */
  side: "sending" | "receiving" | "both";
  /** Translation keys (see `lib/i18n`): the title, the summary and the steps. */
  title: string;
  summary: string;
  steps: string[];
  /** Instead of on and off: the ways it can be on, to choose from (the first is what "on" used to mean). */
  choices?: { value: string; label: string }[];
}

export const PREVIEW_FEATURES = [
  {
    id: "twoWay",
    title: "preview.twoWay.title",
    side: "sending",
    summary: "preview.twoWay.summary",
    steps: ["preview.twoWay.step1", "preview.twoWay.step2", "preview.twoWay.step3"],
  },
  {
    id: "autoTune",
    title: "preview.autoTune.title",
    side: "sending",
    summary: "preview.autoTune.summary",
    steps: ["preview.autoTune.step1", "preview.autoTune.step2", "preview.autoTune.step3"],
  },
  {
    id: "sound",
    title: "preview.sound.title",
    side: "sending",
    summary: "preview.sound.summary",
    steps: ["preview.sound.step1", "preview.sound.step2", "preview.sound.step3"],
  },
  {
    id: "lan",
    title: "preview.lan.title",
    side: "sending",
    summary: "preview.lan.summary",
    steps: ["preview.lan.step1", "preview.lan.step2", "preview.lan.step3"],
    choices: [
      { value: "wifi", label: "preview.lan.choice.wifi" },
      { value: "any", label: "preview.lan.choice.any" },
    ],
  },
  {
    id: "knownDevices",
    title: "preview.knownDevices.title",
    side: "sending",
    summary: "preview.knownDevices.summary",
    steps: ["preview.knownDevices.step1", "preview.knownDevices.step2", "preview.knownDevices.step3"],
  },
  {
    id: "color",
    title: "preview.color.title",
    side: "sending",
    summary: "preview.color.summary",
    steps: ["preview.color.step1", "preview.color.step2"],
  },
  {
    id: "guide",
    title: "preview.guide.title",
    side: "receiving",
    summary: "preview.guide.summary",
    steps: ["preview.guide.step1", "preview.guide.step2"],
  },
  {
    id: "screenCapture",
    title: "preview.screenCapture.title",
    side: "receiving",
    summary: "preview.screenCapture.summary",
    steps: ["preview.screenCapture.step1", "preview.screenCapture.step2"],
  },
  {
    id: "stats",
    title: "preview.stats.title",
    side: "both",
    summary: "preview.stats.summary",
    steps: ["preview.stats.step1"],
  },
] as const satisfies readonly PreviewFeature[];

export type FeatureId = (typeof PREVIEW_FEATURES)[number]["id"];

const key = (id: FeatureId) => `qrsend.preview.${id}`;

/** What is stored for a feature: nothing when off, "1" when on, or the value of the way chosen. */
function stored(id: FeatureId): string {
  try {
    return localStorage.getItem(key(id)) ?? "";
  } catch {
    return "";
  }
}

export function featureOn(id: FeatureId): boolean {
  return stored(id) !== "";
}

/**
 * The way a feature with several ways is on ("" when off). A feature that was simply on before it got its ways is on
 * in the first of them.
 */
export function featureChoice(id: FeatureId): string {
  const value = stored(id);
  const choices = (PREVIEW_FEATURES as readonly PreviewFeature[]).find((f) => f.id === id)?.choices ?? [];
  if (value === "" || choices.length === 0) return value === "" ? "" : "1";
  return choices.some((c) => c.value === value) ? value : choices[0].value;
}

/** `on`: true or false, or the value of the way chosen ("" for off). */
export function setFeature(id: FeatureId, on: boolean | string): void {
  const value = on === true ? "1" : on === false ? "" : on;
  try {
    if (value) localStorage.setItem(key(id), value);
    else localStorage.removeItem(key(id));
  } catch {
    /* storage unavailable: nothing to remember */
  }
}
