<script lang="ts">
  import { onMount } from "svelte";
  import { estimate } from "../lib/db";
  import { engine } from "../lib/engine";
  import type { StorageItem } from "../lib/engine-types";
  import { bytes } from "../lib/format";
  import { locale, t } from "../lib/i18n.svelte";
  import type { MessageParams } from "../lib/i18n/index";
  import { clearLog, log, logBytes, logLines } from "../lib/log";

  // A label that is either a message to translate now (so it follows a change
  // of language) or a literal (a transfer's own summary).
  type Text = { key: string; params?: MessageParams } | { literal: string };
  const text = (value: Text): string => ("literal" in value ? value.literal : t(value.key, value.params));

  // What the page lists: the things in the file storage (from the engine),
  // and the diagnostic log, which lives in the page.
  type Thing = { id: string; title: Text; detail: Text; bytes: number; fixed?: boolean };
  const LOG = "log";

  let things = $state<Thing[]>([]);
  let picked = $state<Record<string, boolean>>({});
  let storage = $state<{ usage: number; quota: number } | undefined>();
  let loaded = $state(false);
  let busy = $state(false);
  let message = $state("");

  const unknown = (): Text => ({ key: "inbox.unknown" });

  function describe(item: StorageItem): Thing {
    const rec = item.record;
    const when = rec ? new Date(rec.updated).toLocaleString(locale()) : "";
    const title: Text = rec?.summary ? { literal: rec.summary } : unknown();
    switch (item.kind) {
      case "received":
        return { id: item.id, bytes: item.bytes, title, detail: { key: "storage.received", params: { when } } };
      case "unfinished":
        return {
          id: item.id,
          bytes: item.bytes,
          title,
          detail: { key: "storage.unfinished", params: { done: rec?.doneCount ?? 0, total: rec?.total ?? 0, when } },
        };
      case "sending":
        return { id: item.id, bytes: item.bytes, title: { key: "storage.sending" }, detail: { key: "storage.sendingDetail" }, fixed: true };
      default:
        return { id: item.id, bytes: item.bytes, title: { key: "storage.leftover" }, detail: { key: "storage.leftoverDetail" } };
    }
  }

  async function load() {
    const items = (await engine.storageList()).map(describe).sort((a, b) => b.bytes - a.bytes);
    const lines = logLines();
    things = [
      ...items,
      {
        id: LOG,
        bytes: logBytes(),
        title: { key: "storage.log" },
        detail: { key: lines === 1 ? "storage.logDetail.one" : "storage.logDetail.other", params: { lines } },
      },
    ];
    picked = Object.fromEntries(things.filter((t) => picked[t.id] && !t.fixed).map((t) => [t.id, true]));
    storage = await estimate();
    loaded = true;
  }
  onMount(() => {
    load().catch((e) => (message = e instanceof Error ? e.message : String(e)));
  });

  const removable = $derived(things.filter((t) => !t.fixed));
  const chosen = $derived(removable.filter((t) => picked[t.id]));
  const sum = (list: Thing[]) => list.reduce((n, t) => n + t.bytes, 0);
  const allPicked = $derived(removable.length > 0 && chosen.length === removable.length);

  function pickAll() {
    picked = allPicked ? {} : Object.fromEntries(removable.map((t) => [t.id, true]));
  }

  async function remove() {
    const list = chosen;
    const freed = sum(list);
    const what = list.length === 1 ? `“${text(list[0].title)}”` : String(list.length);
    const ask =
      list.length === 1
        ? t("storage.deleteConfirm.one", { title: text(list[0].title), size: bytes(freed) })
        : t("storage.deleteConfirm.other", { n: what, size: bytes(freed) });
    if (!confirm(ask)) return;
    busy = true;
    message = "";
    try {
      await engine.storageRemove(list.filter((t) => t.id !== LOG).map((t) => t.id));
      if (list.some((t) => t.id === LOG)) clearLog();
      log("store", "removed on the storage page", { things: list.length, bytes: freed });
      picked = {};
      await load();
      message = t("storage.removed", { size: bytes(freed) });
    } catch (e) {
      message = e instanceof Error ? e.message : String(e);
    } finally {
      busy = false;
    }
  }
</script>

<h2>{t("storage.title")}</h2>
<p class="muted">{t("storage.intro", { name: t("app.name") })}</p>

{#if loaded}
  <p data-testid="storage-total">
    {t("storage.total.before", { name: t("app.name") })}<strong>{bytes(sum(things))}</strong>{t("storage.total.after")}
  </p>
  <ul class="list card">
    {#each things as thing (thing.id)}
      <li>
        <label class="thing">
          <input type="checkbox" bind:checked={picked[thing.id]} disabled={thing.fixed || busy} />
          <span class="what">
            <strong class="ellipsis">{text(thing.title)}</strong>
            <span class="small muted">{text(thing.detail)}</span>
          </span>
          <span class="size">{bytes(thing.bytes)}</span>
        </label>
      </li>
    {/each}
  </ul>
  <div class="row">
    <button onclick={pickAll} disabled={busy || removable.length === 0}>{allPicked ? t("storage.deselectAll") : t("storage.selectAll")}</button>
    <button class="danger" onclick={remove} disabled={busy || chosen.length === 0}>
      {chosen.length === 0 ? t("storage.deleteSelected") : t("storage.deleteSelectedN", { n: chosen.length, size: bytes(sum(chosen)) })}
    </button>
  </div>
{/if}

{#if message}<p class="muted" role="status">{message}</p>{/if}

{#if storage}
  <p class="small muted">
    {t("storage.used", { used: bytes(storage.usage), quota: bytes(storage.quota) })}
  </p>
{/if}
<p class="small muted">
  {t("storage.note1.before")}<a href="#/inbox">{t("storage.note1.link")}</a>{t("storage.note1.after")}
</p>
<p class="small muted">{t("storage.note2")}</p>

<style>
  .thing {
    display: flex;
    gap: 12px;
    align-items: center;
    cursor: pointer;
  }
  .thing input {
    flex: none;
    width: 20px;
    height: 20px;
  }
  .what {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .size {
    flex: none;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .row {
    margin: 12px 0 16px;
  }
</style>
