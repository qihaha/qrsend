<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import { IdCollector, classicDeviceId, deviceIdCodes, renderText } from "../lib/core";
  import { forget, inspect, trust, trustedDevices, type DeviceInfo, type Trusted } from "../lib/devices";
  import { t } from "../lib/i18n.svelte";
  import { canKeepKeys, createIdentity, identityInfo, loadIdentity, renameIdentity, type StoredIdentity } from "../lib/keys";
  import { toDataUrl } from "../lib/qrdraw";
  import { copyText } from "../lib/save";
  import { recoverFromLoadFailure } from "../lib/update";
  import Camera from "./Camera.svelte";

  let me = $state<StoredIdentity | undefined>();
  /** This device's ID as it is, and the one it shows: the same, or (for versions before post-quantum keys) its older ID. */
  let full = $state<DeviceInfo | undefined>();
  let older = $state(false);
  let mine = $state<DeviceInfo | undefined>();
  // The ID as QR codes: one for an ID of the older kind; about nine, shown one after the other, for one with
  // post-quantum keys (some 3 kB of keys). Whoever reads them may hold one, or step through them by hand.
  let codes = $state<string[]>([]);
  let showing = $state(0);
  let playing = $state(true);
  const CODE_MS = 700;
  const turn = setInterval(() => {
    if (playing && codes.length > 1) showing = (showing + 1) % codes.length;
  }, CODE_MS);
  onDestroy(() => clearInterval(turn));
  function step(by: number) {
    playing = false;
    showing = (showing + by + codes.length) % codes.length;
  }
  /** Reads an ID from the codes a camera sees, and says how far it is. */
  let collector: IdCollector | undefined;
  let scanned = $state<{ have: number; of: number } | undefined>();
  let note = $state("");
  let name = $state(guessName());
  let devices = $state<Trusted[]>([]);
  let pasted = $state("");
  let candidate = $state<DeviceInfo | undefined>();
  let candidateName = $state("");
  let scanning = $state(false);
  let error = $state("");
  let copied = $state(false);
  /** Whether this browser keeps the private keys where scripts cannot read them. */
  let protectedKeys = $state(true);

  function guessName(): string {
    const ua = navigator.userAgent;
    const os = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android" : /Mac/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : "Browser";
    return t("devices.defaultName", { os });
  }

  async function load() {
    me = await loadIdentity();
    if (me) {
      full = identityInfo(me);
      show();
    }
    devices = await trustedDevices();
    protectedKeys = await canKeepKeys();
  }

  /** Shows the ID with post-quantum keys, or the one for versions before them. */
  function show() {
    if (!full) return;
    mine = older ? (classicDeviceId(full.id) as DeviceInfo) : full;
    codes = (deviceIdCodes(mine.id) as string[]).map((code) => toDataUrl(renderText(code), 5));
    showing = 0;
    playing = true;
    copied = false;
  }

  onMount(() => {
    load().catch(async (e) => {
      await recoverFromLoadFailure();
      error = t("devices.loadError", { error: e instanceof Error ? e.message : e, hint: t("err.reloadHint") });
    });
  });

  async function create() {
    error = "";
    try {
      me = await createIdentity(name.trim() || guessName());
      await load();
      if (!me) error = t("devices.createErrorStore");
    } catch (e) {
      error = t("devices.createError", { error: e instanceof Error ? e.message : String(e) });
    }
  }

  async function rename() {
    const next = prompt(t("devices.promptName"), mine?.name);
    if (me && next) {
      me = await renameIdentity(me, next);
      await load();
    }
  }

  async function check(id: string) {
    error = "";
    try {
      candidate = await inspect(id);
      candidateName = candidate.name;
      scanning = false;
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
  }

  async function confirmTrust() {
    if (!candidate) return;
    try {
      const done = await trust(candidate, candidateName.trim() || candidate.name);
      note = done === "upgraded" ? t("devices.trustNote", { name: candidateName.trim() || candidate.name }) : "";
      candidate = undefined;
      pasted = "";
      await load();
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
  }

  function onScan(texts: string[]) {
    if (candidate) return;
    collector ??= new IdCollector();
    for (const text of texts) {
      const read = collector.add(text) as { device?: DeviceInfo; have: number; of: number };
      if (read.device) {
        scanned = undefined;
        collector = undefined;
        check(read.device.id);
        return;
      }
      if (read.of > 1) scanned = { have: read.have, of: read.of };
    }
  }
</script>

<h2>{t("devices.title")}</h2>

<div class="card stack">
  <h3>{t("devices.thisDevice")}</h3>
  {#if mine}
    <div class="me">
      <div class="codes">
        <img src={codes[showing]} alt={t("devices.idCodeAlt")} data-testid="my-id-code" data-part={showing + 1} data-parts={codes.length} />
        {#if codes.length > 1}
          <div class="row small" data-testid="my-id-turn">
            <button class="link" onclick={() => step(-1)} aria-label={t("devices.previousCode")}>◀</button>
            <span>{t("devices.codeOf", { n: showing + 1, total: codes.length })}</span>
            <button class="link" onclick={() => step(1)} aria-label={t("devices.nextCode")}>▶</button>
            <button class="link" onclick={() => (playing = !playing)}>{playing ? t("devices.hold") : t("devices.goOn")}</button>
          </div>
        {/if}
      </div>
      <div class="stack">
        <div><strong>{mine.name}</strong> <button class="link" onclick={rename}>{t("devices.rename")}</button></div>
        <div data-testid="my-keys">
          {#if mine.pq}
            <span class="badge ok">{t("devices.badge.pq")}</span>
          {:else}
            <span class="badge warn">{t("devices.badge.older")}</span>
          {/if}
        </div>
        <div class="small">{t("devices.fingerprint")}<br /><span class="mono fpr">{mine.fingerprint}</span></div>
        <button
          onclick={async () => {
            await copyText(mine!.id);
            copied = true;
          }}>{copied ? t("devices.copied") : t("devices.copyId")}</button
        >
      </div>
    </div>
    <details>
      <summary class="small">{t("devices.showAsText")}</summary>
      <code data-testid="my-id">{mine.id}</code>
    </details>
    {#if full?.pq}
      <label class="check small">
        <input type="checkbox" bind:checked={older} onchange={show} />
        <span>{t("devices.olderToggle")}</span>
      </label>
      {#if older}
        <p class="small warning" role="alert" data-testid="older-id-warning">
          <strong>{t("devices.olderWarning.title")}</strong> {t("devices.olderWarning.body")}
        </p>
      {/if}
    {/if}
    {#if me?.kind === "legacy"}
      <p class="small muted">{t("devices.legacyStore")}</p>
    {/if}
    <p class="small muted">
      {t("devices.showTo.before", { what: t(codes.length > 1 ? "devices.showTo.codes" : "devices.showTo.code") })}<code
        >qrsend devices add</code
      >{t("devices.showTo.after")}
      {#if codes.length > 1}
        {t("devices.showTo.many", { n: codes.length })}
      {/if}
    </p>
  {:else}
    <p>{t("devices.create.intro")}</p>
    <label class="field">
      <span>{t("devices.name")}</span>
      <input type="text" bind:value={name} />
    </label>
    <button class="primary" onclick={create}>{t("devices.create")}</button>
    {#if error}<p class="error" role="alert">{error}</p>{/if}
    <p class="small muted">
      {#if protectedKeys}
        {t("devices.keysProtected")}
      {:else}
        {t("devices.keysLegacy")}
      {/if}
    </p>
  {/if}
</div>

<div class="card stack">
  <h3>{t("devices.trusted")}</h3>
  {#if devices.length === 0}
    <p class="muted small">{t("devices.none")}</p>
  {:else}
    <ul class="list">
      {#each devices as d (d.fingerprint)}
        <li class="row spread">
          <span>
            <strong>{d.name}</strong>
            {#if d.link}
              <span class="badge ok" title={t("devices.badge.connectsDirectlyTitle")}>
                {t("devices.badge.connectsDirectly")}
              </span>
            {/if}
            {#if d.pq}
              <span class="badge ok" title={t("devices.badge.pqShortTitle")}>
                {t("devices.badge.pqShort")}
              </span>
            {:else}
              <span class="badge warn" title={t("devices.badge.olderShortTitle")}>
                {t("devices.badge.olderShort")}
              </span>
            {/if}
            <br /><span class="mono small muted">{d.fingerprint}</span>
          </span>
          <button class="danger" onclick={async () => { await forget(d.fingerprint); await load(); }}>{t("devices.remove")}</button>
        </li>
      {/each}
    </ul>
  {/if}

  {#if devices.some((d) => !d.pq)}
    <p class="small warning" role="alert" data-testid="older-devices-warning">
      <strong>{t("devices.olderDevicesWarning.title")}</strong> {t("devices.olderDevicesWarning.body")}
    </p>
  {/if}

  {#if candidate}
    <div class="confirm stack">
      <p>{t("devices.confirm.fingerprint")}</p>
      <p class="mono fpr">{candidate.fingerprint}</p>
      {#if candidate.pq}
        <p class="small"><span class="badge ok">{t("devices.badge.pq")}</span></p>
      {:else}
        <p class="small warning" role="alert" data-testid="older-candidate-warning">
          <span class="badge warn">{t("devices.badge.older")}</span> {t("devices.confirm.olderWarning")}
        </p>
      {/if}
      <label class="field">
        <span>{t("devices.confirm.name")}</span>
        <input type="text" bind:value={candidateName} />
      </label>
      <div class="row">
        <button class="primary" onclick={confirmTrust}>{t("devices.confirm.yes")}</button>
        <button onclick={() => (candidate = undefined)}>{t("devices.confirm.cancel")}</button>
      </div>
    </div>
  {:else}
    <h3>{t("devices.add")}</h3>
    {#if scanning}
      <Camera ontexts={onScan} />
      {#if scanned}
        <p class="small" data-testid="id-scan-progress">{t("devices.scanProgress", { have: scanned.have, of: scanned.of })}</p>
      {/if}
      <button onclick={() => (scanning = false)}>{t("devices.stopScanning")}</button>
    {:else}
      <button class="primary" onclick={() => (scanning = true)}>{t("devices.scan")}</button>
    {/if}
    <label class="field">
      <span>{t("devices.pasteLabel")}</span>
      <input type="text" bind:value={pasted} placeholder="qrsend-id:…" />
    </label>
    <button disabled={!pasted.trim()} onclick={() => check(pasted)}>{t("devices.check")}</button>
  {/if}
  {#if error}<p class="error">{error}</p>{/if}
  {#if note}<p class="small" data-testid="trust-note">{note}</p>{/if}
</div>

<style>
  .me {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
    align-items: flex-start;
  }
  .codes {
    width: min(260px, 100%);
  }
  .me img {
    width: 100%;
    image-rendering: pixelated;
    border-radius: 8px;
    background: #fff;
  }
  .fpr {
    font-size: 1.2rem;
    letter-spacing: 0.04em;
  }
  .link {
    min-height: 0;
    padding: 2px 6px;
    font-weight: 500;
    font-size: 0.85rem;
  }
  .confirm {
    border-top: 1px solid var(--border);
    padding-top: 12px;
  }
</style>
