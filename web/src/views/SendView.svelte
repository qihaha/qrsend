<script lang="ts">
  import { onMount } from "svelte";
  import { OneTimeCollector, oneTimeBelongs, ready, symbolSize } from "../lib/core";
  import { trustedDevices, type Trusted } from "../lib/devices";
  import { engine, onEngineEvent } from "../lib/engine";
  import type { SendItem, SendStarted } from "../lib/engine-types";
  import { bytes } from "../lib/format";
  import { t } from "../lib/i18n.svelte";
  import { featureOn } from "../lib/prefs";
  import Camera from "./Camera.svelte";
  import Player from "./Player.svelte";

  let { params }: { params: URLSearchParams } = $props();

  interface Item {
    path: string;
    file: File;
  }

  const DENSITIES = {
    auto: { version: 0, ec: "L", label: "send.density.auto" },
    low: { version: 15, ec: "M", label: "send.density.low" },
    normal: { version: 25, ec: "L", label: "send.density.normal" },
    high: { version: 32, ec: "L", label: "send.density.high" },
    max: { version: 40, ec: "L", label: "send.density.max" },
  } as const;
  type Density = keyof typeof DENSITIES;

  // Codes per side; 0 fills the screen with as many as fit.
  const GRIDS = [1, 2, 3, 4, 5, 6, 8, 0];

  let mode = $state<"files" | "text">("files");
  let items = $state<Item[]>([]);
  let text = $state("");
  let devices = $state<Trusted[]>([]);
  let selected = $state<string[]>([]);
  let anyone = $state(false);
  let density = $state<Density>("auto");
  let fps = $state(10);
  let grid = $state(1);
  let busy = $state(false);
  let packed = $state<{ done: number; total: number } | undefined>();
  let error = $state("");
  let info = $state<SendStarted | undefined>();
  /** A resume code typed in from the receiver's screen: only what it lists is sent. */
  let resume = $state("");
  let dragging = $state(false);
  let perCode = $state(0);

  onMount(() => {
    (async () => {
      devices = await trustedDevices();
      if (devices.length === 0) anyone = true;
      const shared = [params.get("title"), params.get("text"), params.get("url")].filter(Boolean).join("\n");
      const fromQuery = new URLSearchParams(location.search);
      const sharedQuery = [fromQuery.get("title"), fromQuery.get("text"), fromQuery.get("url")].filter(Boolean).join("\n");
      if (shared || sharedQuery) {
        mode = "text";
        text = shared || sharedQuery;
      }
      await ready();
      updateCapacity();
    })();
    return onEngineEvent((e) => {
      if (e.event === "send-progress") packed = { done: e.done, total: e.total };
    });
  });

  function updateCapacity() {
    const d = DENSITIES[density];
    perCode = d.version ? symbolSize(d.version, d.ec) : 0;
  }

  const total = $derived(mode === "text" ? new TextEncoder().encode(text).length : items.reduce((s, i) => s + i.file.size, 0));
  // Forward secrecy: the one-time keys the chosen receivers showed (by device ID), read with the camera or pasted.
  let oneTimeKeys = $state<Record<string, string>>({});
  let oneTimeText = $state("");
  let oneTimeError = $state("");
  let oneTimeScan = $state(false);
  // Every chosen receiver's key is read, and the user asked to read one again (a receiver made a new one).
  let oneTimeAgain = $state(false);
  let oneTimeRead = $state<{ have: number; of: number } | undefined>();
  let collector: OneTimeCollector | undefined;
  /** Gives a one-time key to the chosen receiver it belongs to. */
  function takeOneTime(key: string): boolean {
    const owner = devices.find((d) => selected.includes(d.fingerprint) && d.pq && oneTimeBelongs(key, d.id));
    if (!owner) {
      oneTimeError = t("send.oneTime.error");
      return false;
    }
    oneTimeKeys = { ...oneTimeKeys, [owner.id]: key };
    oneTimeError = "";
    oneTimeText = "";
    oneTimeScan = false;
    oneTimeAgain = false;
    oneTimeRead = undefined;
    collector = undefined;
    return true;
  }
  function onOneTimeCodes(texts: string[]) {
    collector ??= new OneTimeCollector();
    for (const text of texts) {
      const read = collector.add(text) as { key?: string; have: number; of: number };
      if (read.key) return void takeOneTime(read.key);
      if (read.of > 1) oneTimeRead = { have: read.have, of: read.of };
    }
  }
  const chosen = $derived(anyone ? [] : devices.filter((d) => selected.includes(d.fingerprint)));
  // One key for each receiver: whose is read, and whose is still to come.
  const oneTimeTaken = $derived(chosen.filter((d) => d.pq && oneTimeKeys[d.id]).map((d) => d.name));
  const oneTimeWanted = $derived(chosen.filter((d) => d.pq && !oneTimeKeys[d.id]).map((d) => d.name));

  /** The chosen receivers that are known by their older keys only. */
  const olderChosen = $derived(
    anyone ? [] : devices.filter((d) => selected.includes(d.fingerprint) && !d.pq).map((d) => d.name),
  );
  const canSend = $derived((mode === "text" ? text.length > 0 : items.length > 0) && (anyone || selected.length > 0) && !busy);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next = [...items];
    for (const file of Array.from(list)) {
      const path = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
      if (!next.some((i) => i.path === path)) next.push({ path, file });
    }
    items = next;
  }

  async function readEntry(entry: FileSystemEntry, out: Item[]): Promise<void> {
    if (entry.isFile) {
      const file = await new Promise<File>((res, rej) => (entry as FileSystemFileEntry).file(res, rej));
      out.push({ path: entry.fullPath.replace(/^\//, ""), file });
    } else if (entry.isDirectory) {
      const reader = (entry as FileSystemDirectoryEntry).createReader();
      for (;;) {
        const batch = await new Promise<FileSystemEntry[]>((res, rej) => reader.readEntries(res, rej));
        if (batch.length === 0) break;
        for (const child of batch) await readEntry(child, out);
      }
    }
  }

  async function onDrop(e: DragEvent) {
    e.preventDefault();
    dragging = false;
    const entries = Array.from(e.dataTransfer?.items ?? [])
      .map((i) => i.webkitGetAsEntry?.())
      .filter((x): x is FileSystemEntry => !!x);
    if (entries.length === 0) return addFiles(e.dataTransfer?.files ?? null);
    const out: Item[] = [];
    for (const entry of entries) await readEntry(entry, out);
    const next = [...items];
    for (const i of out) if (!next.some((n) => n.path === i.path)) next.push(i);
    items = next;
    mode = "files";
  }

  /** Files plus the folders that contain them, in path order (a folder before its content). */
  function sendItems(): SendItem[] {
    const dirs = new Set<string>();
    for (const i of items) {
      const parts = i.path.split("/");
      for (let n = 1; n < parts.length; n++) dirs.add(parts.slice(0, n).join("/"));
    }
    return [...[...dirs].map((path): SendItem => ({ path })), ...items.map((i): SendItem => ({ path: i.path, file: i.file }))].sort(
      (a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0),
    );
  }

  async function start() {
    error = "";
    busy = true;
    packed = undefined;
    try {
      const d = DENSITIES[density];
      info = await engine.sendStart({
        items: mode === "text" ? [] : sendItems(),
        text: mode === "text" ? text : undefined,
        recipients: chosen.map((d) => d.id),
        oneTimeKeys: Object.fromEntries(chosen.filter((d) => oneTimeKeys[d.id]).map((d) => [d.id, oneTimeKeys[d.id]])),
        density: d.version ? { version: d.version, ec: d.ec } : null,
        redundancy: 0.1,
        resume: resume.trim() || undefined,
      });
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    } finally {
      busy = false;
    }
  }
</script>

{#if info}
  <Player {info} {fps} {grid} onclose={() => (info = undefined)} />
{/if}

<div class="card">
  <div class="row tabs" role="tablist">
    <button role="tab" class:primary={mode === "files"} aria-selected={mode === "files"} onclick={() => (mode = "files")}>{t("send.files")}</button>
    <button role="tab" class:primary={mode === "text"} aria-selected={mode === "text"} onclick={() => (mode = "text")}>{t("send.text")}</button>
  </div>

  {#if mode === "files"}
    <div
      class="drop"
      class:dragging
      role="region"
      aria-label={t("send.dropLabel")}
      ondragover={(e) => {
        e.preventDefault();
        dragging = true;
      }}
      ondragleave={() => (dragging = false)}
      ondrop={onDrop}
    >
      <p>{t("send.dropHint")}</p>
      <div class="row">
        <label class="button">
          {t("send.chooseFiles")}
          <input type="file" multiple hidden onchange={(e) => addFiles(e.currentTarget.files)} />
        </label>
        <label class="button">
          {t("send.chooseFolder")}
          <input type="file" hidden webkitdirectory onchange={(e) => addFiles(e.currentTarget.files)} />
        </label>
      </div>
    </div>
    {#if items.length}
      <ul class="list small">
        {#each items as item (item.path)}
          <li class="row spread">
            <span class="ellipsis">{item.path}</span>
            <span class="row">
              <span class="muted">{bytes(item.file.size)}</span>
              <button class="danger" aria-label={t("send.removeFile", { path: item.path })} onclick={() => (items = items.filter((i) => i !== item))}>✕</button>
            </span>
          </li>
        {/each}
      </ul>
    {/if}
  {:else}
    <label class="field">
      <span>{t("send.textLabel")}</span>
      <textarea bind:value={text} placeholder={t("send.textPlaceholder")}></textarea>
    </label>
  {/if}
  <p class="muted small">{t("send.total", { size: bytes(total) })}</p>
</div>

<details class="card option" data-testid="who-can-read">
  <summary>
    <h3>{t("send.whoCanRead")}</h3>
    {#if anyone || chosen.length === 0}
      <span class="badge warn">{t("send.notEncrypted")}</span>
    {:else}
      <span class="badge ok">{t(chosen.length === 1 ? "send.summary.devices.one" : "send.summary.devices.other", { n: chosen.length })}</span>
    {/if}
  </summary>
  {#each devices as d (d.fingerprint)}
    <label class="check">
      <input type="checkbox" value={d.fingerprint} bind:group={selected} disabled={anyone} />
      <span>
        {d.name}
        {#if d.pq}
          <span class="badge ok" title={t("send.badge.pqTitle")}>{t("send.badge.pq")}</span>
        {:else}
          <span class="badge warn" title={t("send.badge.olderTitle")}>{t("send.badge.older")}</span>
        {/if}
        {#if oneTimeKeys[d.id] && selected.includes(d.fingerprint)}
          <span class="badge ok" data-testid="one-time-taken">{t("send.badge.oneTime")}</span>
        {/if}
        <span class="muted small mono">{d.fingerprint}</span>
      </span>
    </label>
  {/each}
  {#if olderChosen.length}
    <p class="small warning" role="alert" data-testid="older-keys-warning">
      <strong>{t("send.olderWarning.title")}</strong>
      {t(olderChosen.length === 1 ? "send.olderWarning.one" : "send.olderWarning.other", { names: olderChosen.join(", ") })}
      <a href="#/devices">{t("send.pair.link")}</a>{t("send.olderWarning.after")}
    </p>
  {/if}
  <label class="check">
    <input type="checkbox" bind:checked={anyone} />
    <span>{t("send.anyone")} <span class="badge warn">{t("send.notEncrypted")}</span></span>
  </label>
  {#if chosen.some((d) => d.pq)}
    <div class="stack forward" data-testid="forward-secrecy">
      <p class="small">
        <strong>{t("send.forward.title")}</strong>{t("send.forward.before")}<code>qrsend recv --one-time-key</code>{t("send.forward.after")}
        {#if chosen.length > 1}{t("send.forward.many")}{/if}
      </p>
      {#if oneTimeTaken.length}
        <p class="small" data-testid="one-time-state">
          {#if oneTimeWanted.length === 0}
            <span class="badge ok">{t("send.oneTime.badgeOn")}</span>
            {t(chosen.length === 1 ? "send.oneTime.done.one" : "send.oneTime.done.many")}
          {:else}
            <span class="badge warn">{t("send.oneTime.badgePending")}</span>
            {t("send.oneTime.pending", { read: oneTimeTaken.join(", "), wanted: oneTimeWanted.join(", ") })}
          {/if}
        </p>
      {/if}
      {#if oneTimeWanted.length || oneTimeAgain}
        {#if oneTimeScan}
          <Camera ontexts={onOneTimeCodes} />
          {#if oneTimeRead}<p class="small" data-testid="one-time-progress">{t("send.oneTime.progress", { have: oneTimeRead.have, of: oneTimeRead.of })}</p>{/if}
          <div class="row"><button onclick={() => (oneTimeScan = false)}>{t("send.oneTime.stopScan")}</button></div>
        {:else}
          <div class="row">
            <button onclick={() => (oneTimeScan = true)}>
              {oneTimeTaken.length && oneTimeWanted.length ? t("send.oneTime.scanNext") : t("send.oneTime.scan")}
            </button>
          </div>
        {/if}
        <label class="field">
          <span>{t("send.oneTime.paste")}</span>
          <input type="text" bind:value={oneTimeText} placeholder="QSK1-…" data-testid="one-time-input" />
        </label>
        <div class="row"><button disabled={!oneTimeText.trim()} onclick={() => takeOneTime(oneTimeText.trim())}>{t("send.oneTime.use")}</button></div>
      {:else}
        <div class="row">
          <button data-testid="one-time-again" onclick={() => (oneTimeAgain = true)}>{t("send.oneTime.again")}</button>
          <span class="muted small">{t("send.oneTime.againHint")}</span>
        </div>
      {/if}
      {#if oneTimeError}<p class="error" role="alert">{oneTimeError}</p>{/if}
    </div>
  {/if}
  {#if devices.length === 0}
    <p class="muted small">{t("send.pair.before")}<a href="#/devices">{t("send.pair.link")}</a>{t("send.pair.after")}</p>
  {/if}
</details>

<details class="card option" data-testid="display">
  <summary>
    <h3>{t("send.display")}</h3>
    <span class="muted small">{t(DENSITIES[density].label)}</span>
  </summary>
  <label class="field">
    <span>{t("send.density")}</span>
    <select bind:value={density} onchange={updateCapacity}>
      {#each Object.entries(DENSITIES) as [key, d]}
        <option value={key}>{t(d.label)}</option>
      {/each}
    </select>
  </label>
  <label class="field">
    <span>{t("send.speed", { fps })}</span>
    <input type="range" min="2" max="20" step="1" bind:value={fps} />
  </label>
  <label class="field">
    <span>{t("send.codesOnScreen")}</span>
    <select bind:value={grid}>
      {#each GRIDS as g}
        <option value={g}>{g === 0 ? t("send.gridFill") : g === 1 ? "1" : `${g} × ${g}`}</option>
      {/each}
    </select>
  </label>
  <p class="muted small">
    {#if perCode && grid}
      {t("send.capacity.rate", { n: perCode, rate: bytes(perCode * fps * grid * grid) })}
    {:else if perCode}
      {t("send.capacity.perCode", { n: perCode })}
    {:else}
      {t("send.capacity.chosen")}
    {/if}
    {#if grid !== 1}{t("send.capacity.sharp")}{/if}
  </p>
</details>

{#if error}<p class="error" role="alert">{error}</p>{/if}

<p class="small muted">
  {#if featureOn("twoWay")}
    {t("send.twoWayOn")}
  {/if}
  <a href="#/preview">{t("app.featurePreview")}</a>
</p>

<details class="resume">
  <summary class="small">{t("send.resume.summary")}</summary>
  <p class="small muted">{t("send.resume.body")}</p>
  <label class="field">
    <span>{t("send.resume.label")}</span>
    <input
      type="text"
      bind:value={resume}
      placeholder="QSR1-…"
      autocapitalize="characters"
      autocomplete="off"
      spellcheck="false"
      class="mono"
    />
  </label>
</details>

<button class="primary wide" disabled={!canSend} onclick={start}>
  {#if busy}
    {packed && packed.total ? t("send.preparingWith", { pct: Math.floor((packed.done / packed.total) * 100) }) : t("send.preparing")}
  {:else}
    {t("send.start")}
  {/if}
</button>

<style>
  .tabs {
    margin-bottom: 12px;
  }
  .drop {
    border: 2px dashed var(--border);
    border-radius: var(--radius);
    padding: 20px;
    text-align: center;
    display: grid;
    justify-items: center;
    gap: 8px;
  }
  .drop.dragging {
    border-color: var(--accent);
  }
  .drop p {
    margin: 0;
  }
  .wide {
    width: 100%;
    min-height: 56px;
    font-size: 1.1rem;
  }
  input[type="range"] {
    width: 100%;
  }
  .forward {
    border-top: 1px solid var(--border);
    padding-top: 10px;
    margin-top: 8px;
  }
</style>
