<script lang="ts">
  import { onMount } from "svelte";
  import { estimate } from "../lib/db";
  import { engine } from "../lib/engine";
  import type { RecvResult, SessionRecord } from "../lib/engine-types";
  import { bytes } from "../lib/format";
  import { locale, t } from "../lib/i18n.svelte";
  import Result from "./Result.svelte";
  import ResumeCode from "./ResumeCode.svelte";

  let sessions = $state<SessionRecord[]>([]);
  let storage = $state<{ usage: number; quota: number } | undefined>();
  let opened = $state<RecvResult | undefined>();
  let message = $state("");

  async function load() {
    sessions = await engine.inboxList();
    storage = await estimate();
  }
  onMount(load);

  async function open(s: SessionRecord) {
    message = "";
    try {
      opened = await engine.inboxOpen(s.session);
      await load();
    } catch (e) {
      message = e instanceof Error ? e.message : String(e);
    }
  }

  /** The unfinished transfer whose resume code is on show. */
  let resuming = $state("");

  async function remove(s: SessionRecord) {
    if (!confirm(t("inbox.deleteConfirm", { what: s.summary ?? s.session }))) return;
    await engine.inboxRemove(s.session);
    if (opened?.session === s.session) opened = undefined;
    await load();
  }
</script>

<h2>{t("inbox.title")}</h2>

{#if sessions.length === 0}
  <p class="muted">{t("inbox.empty")}</p>
{:else}
  <ul class="list card">
    {#each sessions as s (s.session)}
      <li class="stack">
        <div class="row spread">
          <strong class="ellipsis">{s.summary ?? t("inbox.unknown")}</strong>
          <span class="badge" class:ok={s.complete}>{s.complete ? t("inbox.complete") : `${s.doneCount}/${s.total}`}</span>
        </div>
        <div class="row small muted">
          <span class="mono">{s.session}</span>
          <span>{new Date(s.updated).toLocaleString(locale())}</span>
        </div>
        <div class="row">
          {#if s.complete}
            <button class="primary" onclick={() => open(s)}>{t("inbox.open")}</button>
          {:else}
            <a class="button primary" href="#/receive?session={s.session}">{t("inbox.continue")}</a>
            {#if s.resumeCode}
              <button aria-expanded={resuming === s.session} onclick={() => (resuming = resuming === s.session ? "" : s.session)}>
                {t("inbox.howToContinue")}
              </button>
            {/if}
          {/if}
          <button class="danger" onclick={() => remove(s)}>{t("inbox.delete")}</button>
        </div>
        {#if resuming === s.session && s.resumeCode}
          <ResumeCode code={s.resumeCode} />
        {/if}
      </li>
    {/each}
  </ul>
{/if}

{#if message}<p class="muted">{message}</p>{/if}

{#if opened}
  {#key opened.session}
    <Result result={opened} />
  {/key}
{/if}

{#if storage}
  <p class="small muted">
    {t("inbox.storage", { used: bytes(storage.usage), quota: bytes(storage.quota) })} ·
    <a href="#/storage">{t("inbox.seeRoom")}</a>
  </p>
{/if}
