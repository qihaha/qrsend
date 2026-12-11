<script lang="ts">
  // How an unfinished transfer is carried on, for whoever sits at the
  // sender: the resume code large enough to read off this screen and type
  // (the two devices often share no clipboard), as a QR code for a third
  // device, and to copy where that helps.
  import { ready, renderText } from "../lib/core";
  import { toDataUrl } from "../lib/qrdraw";
  import { copyText } from "../lib/save";
  import { t } from "../lib/i18n.svelte";

  let { code }: { code: string } = $props();

  let qr = $state("");
  let copied = $state(false);
  $effect(() => {
    ready()
      .then(() => (qr = toDataUrl(renderText(code), 4)))
      .catch(() => (qr = ""));
  });

  async function copy() {
    try {
      await copyText(code);
      copied = true;
    } catch {
      copied = false;
    }
  }
</script>

<div class="resume stack" data-testid="resume-code">
  <p class="small">
    <strong>{t("resume.browser.title")}</strong> {t("resume.browser.body")}
  </p>
  <p class="code mono" data-testid="resume-text">{code}</p>
  <div class="row">
    {#if qr}<img src={qr} alt={t("resume.qrAlt")} />{/if}
    <div class="stack">
      <button onclick={copy}>{copied ? t("resume.copied") : t("resume.copyCode")}</button>
    </div>
  </div>
</div>

<style>
  .code {
    margin: 0;
    font-size: 1.05rem;
    overflow-wrap: anywhere;
    user-select: all;
  }
  img {
    width: 132px;
    image-rendering: pixelated;
    border-radius: 6px;
    background: #fff;
  }
  p {
    margin: 0;
  }
</style>
