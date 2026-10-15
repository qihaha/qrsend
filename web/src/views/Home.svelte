<script lang="ts">
  import { onMount } from "svelte";
  import { engine } from "../lib/engine";
  import { t } from "../lib/i18n.svelte";

  let pending = $state(0);
  onMount(async () => {
    pending = (await engine.inboxList()).filter((s) => !s.complete).length;
  });
</script>

<section class="hero">
  <h1>{t("home.title")}</h1>
  <p class="muted">{t("home.intro")}</p>
</section>

<div class="actions">
  <a class="button primary big" href="#/send">{t("nav.send")}</a>
  <a class="button big" href="#/receive">{t("nav.receive")}</a>
</div>

{#if pending > 0}
  <p class="center"><a href="#/inbox">{t(pending === 1 ? "home.pending.one" : "home.pending.other", { n: pending })}</a></p>
{/if}

<div class="card stack small">
  <h3>{t("home.how")}</h3>
  <p>{t("home.how.body")}</p>
  <p>
    {t("home.how.pair.before")}<a href="#/devices">{t("home.how.pair.link")}</a>{t("home.how.pair.after")}
  </p>
  <p class="muted">{t("home.how.offline")} <code>qrsend</code>{t("home.how.offline.end")}</p>
  <p class="muted">
    {t("home.how.preview.before")}<a href="#/preview">{t("home.how.preview.link")}</a>{t("home.how.preview.after")}
  </p>
</div>

<style>
  .hero {
    padding: 24px 0 8px;
  }
  .hero h1 {
    font-size: clamp(1.6rem, 5vw, 2.2rem);
  }
  .actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin: 16px 0 20px;
  }
  .big {
    min-height: 96px;
    font-size: 1.3rem;
  }
  .center {
    text-align: center;
  }
</style>
