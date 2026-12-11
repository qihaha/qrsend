<script lang="ts">
  import { onMount } from "svelte";
  import { engine } from "../lib/engine";
  import type { RecvResult } from "../lib/engine-types";
  import { bytes } from "../lib/format";
  import { t } from "../lib/i18n.svelte";
  import { basename, canPickFolder, copyText, download, saveToFolder, sliceEntries, zip, type FileEntry } from "../lib/save";

  let { result }: { result: RecvResult } = $props();

  let message = $state("");
  let entries = $state<FileEntry[]>([]);
  let busy = $state(false);
  const name = $derived(`transfer-${result.session}`);
  const files = $derived(entries.filter((e) => !e.dir));

  onMount(async () => {
    if (result.kind !== "files") return;
    try {
      // Entries are byte ranges of one file on disk; slicing reads nothing.
      entries = sliceEntries(await engine.outBlob(result.session), result.entries);
    } catch (e) {
      message = e instanceof Error ? e.message : String(e);
    }
  });

  async function copy(text: string) {
    await copyText(text);
    message = t("result.copied");
  }

  async function toFolder() {
    busy = true;
    try {
      const n = await saveToFolder(entries);
      message = t(n === 1 ? "result.saved.one" : "result.saved.other", { n });
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) message = String(e);
    } finally {
      busy = false;
    }
  }

  async function asZip() {
    busy = true;
    message = t("result.preparingZip");
    try {
      download(await zip(entries), `${name}.zip`);
      message = "";
    } catch (e) {
      message = String(e);
    } finally {
      busy = false;
    }
  }
</script>

{#if result.kind === "text"}
  <div class="card stack">
    <h3>{t("result.receivedText")}</h3>
    <pre data-testid="received-text">{result.text}</pre>
    <div class="row">
      <button class="primary" onclick={() => copy(result.text)}>{t("result.copy")}</button>
      <button onclick={() => download(new Blob([result.text], { type: "text/plain" }), `${name}.txt`)}>{t("result.saveAsFile")}</button>
    </div>
  </div>
{:else}
  <div class="card stack">
    <h3>{t(files.length === 1 ? "result.receivedFiles.one" : "result.receivedFiles.other", { n: files.length })}</h3>
    <div class="row">
      {#if files.length === 1 && !files[0].path.includes("/")}
        <button class="primary" onclick={() => download(files[0].blob!, basename(files[0].path))}>{t("result.save", { name: basename(files[0].path) })}</button>
      {:else if files.length}
        {#if canPickFolder}<button class="primary" disabled={busy} onclick={toFolder}>{t("result.saveToFolder")}</button>{/if}
        <button class:primary={!canPickFolder} disabled={busy} onclick={asZip}>{t("result.downloadZip")}</button>
      {/if}
    </div>
    <ul class="list small">
      {#each files as f (f.path)}
        <li class="row spread">
          <span class="ellipsis" data-testid="received-file">{f.path}</span>
          <span class="row">
            <span class="muted">{bytes(f.size)}</span>
            <button onclick={() => download(f.blob!, basename(f.path))}>{t("result.saveButton")}</button>
          </span>
        </li>
      {/each}
    </ul>
  </div>
{/if}
{#if message}<p class="muted">{message}</p>{/if}

<style>
  pre {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    background: var(--surface-2);
    border-radius: 10px;
    padding: 12px;
    margin: 0;
    max-height: 50vh;
    overflow: auto;
  }
</style>
