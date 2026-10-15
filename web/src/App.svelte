<script lang="ts">
  import Home from "./views/Home.svelte";
  import SendView from "./views/SendView.svelte";
  import ReceiveView from "./views/ReceiveView.svelte";
  import DevicesView from "./views/DevicesView.svelte";
  import InboxView from "./views/InboxView.svelte";
  import PreviewView from "./views/PreviewView.svelte";
  import StorageView from "./views/StorageView.svelte";
  import { log, logLines, logText } from "./lib/log";
  import { reloadForUpdate } from "./lib/update";
  import { locale, setLocale, t } from "./lib/i18n.svelte";
  import { LOCALES, type Locale } from "./lib/i18n/index";

  const LANGUAGE_LABEL: Record<Locale, string> = { en: "lang.en", "zh-CN": "lang.zhCN" };

  function parse() {
    const [path, query = ""] = location.hash.replace(/^#/, "").split("?");
    return { path: path || "/", params: new URLSearchParams(query) };
  }

  let route = $state(parse());
  $effect(() => log("app", "page", { path: route.path }));

  // The diagnostic log, for pasting into a bug report. Where the clipboard
  // is out of reach, it is shown instead, to be selected by hand.
  let logCopied = $state("");
  let logShown = $state("");
  async function copyLog() {
    const text = logText();
    try {
      await navigator.clipboard.writeText(text);
      logCopied = t("app.logCopied", { lines: logLines() });
      logShown = "";
    } catch {
      logCopied = t("app.logSelect");
      logShown = text;
    }
    setTimeout(() => (logCopied = ""), 4000);
  }

  $effect(() => {
    const onHash = () => (route = parse());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  });

  // A new version has been installed while this page was open. The page
  // still runs the old one, whose files the new version has replaced, so it
  // should be reloaded — at once where nothing is lost by that, on request
  // where a transfer or a filled-in form may be open.
  let updateReady = $state(false);
  $effect(() => {
    const sw = navigator.serviceWorker;
    if (!sw) return;
    const controlled = !!sw.controller;
    const onChange = () => {
      // The very first install takes control too; that is no update.
      if (!controlled) return;
      if (route.path === "/send" || route.path === "/receive") updateReady = true;
      else reloadForUpdate();
    };
    sw.addEventListener("controllerchange", onChange);
    return () => sw.removeEventListener("controllerchange", onChange);
  });

  // Send and Receive stay up top (the two things a transfer is started with);
  // the rest is pinned to the foot, out of the way while the codes are on
  // screen.
  const nav = [
    { href: "#/send", key: "nav.send" },
    { href: "#/receive", key: "nav.receive" },
  ];
  const extra = [
    { href: "#/inbox", key: "nav.inbox" },
    { href: "#/devices", key: "nav.devices" },
    { href: "#/preview", key: "app.featurePreview" },
    { href: "#/storage", key: "app.storage" },
  ];
</script>

<div class="shell">
  <header>
    <a class="brand" href="#/">
      <img src="./icon.svg" alt="" width="28" height="28" />
      QRSend
    </a>
    <nav>
      {#each nav as item}
        <a href={item.href} class:active={route.path === item.href.slice(1)}>{t(item.key)}</a>
      {/each}
    </nav>
    <!-- The rest, pinned to the foot of the sidebar (on a narrow screen: a
         second row of the top bar). -->
    <div class="extra">
      {#each extra as item}
        <a href={item.href} class:active={route.path === item.href.slice(1)}>{t(item.key)}</a>
      {/each}
      <button class="copy" onclick={copyLog} data-testid="copy-log" title={t("app.copyLogTitle")}>
        {logCopied || t("app.copyLog")}
      </button>
      <label class="lang">
        <select
          data-testid="language"
          aria-label={t("app.language")}
          value={locale()}
          onchange={(e) => setLocale(e.currentTarget.value as Locale)}
        >
          {#each LOCALES as l}
            <option value={l}>{t(LANGUAGE_LABEL[l])}</option>
          {/each}
        </select>
      </label>
    </div>
  </header>

  <div class="body">
    <main>
      {#key route.path + route.params.toString()}
        {#if route.path === "/send"}
          <SendView params={route.params} />
        {:else if route.path === "/receive"}
          <ReceiveView params={route.params} />
        {:else if route.path === "/devices"}
          <DevicesView />
        {:else if route.path === "/inbox"}
          <InboxView />
        {:else if route.path === "/preview"}
          <PreviewView />
        {:else if route.path === "/storage"}
          <StorageView />
        {:else}
          <Home />
        {/if}
      {/key}
    </main>

    {#if updateReady}
      <div class="update" role="status">
        <span>{t("app.updateReady")}</span>
        <button class="primary" onclick={() => location.reload()}>{t("app.reload")}</button>
      </div>
    {/if}

    <footer class="small muted">
      <p>
        <a href="https://github.com/igarinpiano/qrsend">QRSend</a> {t("app.openSource")}
      </p>
      {#if logShown}
        <textarea class="log" readonly rows="8" data-testid="log-text" onfocus={(e) => e.currentTarget.select()}>{logShown}</textarea>
      {/if}
    </footer>
  </div>
</div>

<style>
  .update {
    position: sticky;
    bottom: 12px;
    z-index: 20;
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
    margin: 12px 16px;
    padding: 10px 14px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
    box-shadow: 0 4px 16px rgb(0 0 0 / 0.25);
  }
  .shell {
    display: flex;
    min-height: 100vh;
  }
  header {
    position: sticky;
    top: 0;
    align-self: flex-start;
    z-index: 10;
    flex: none;
    width: 220px;
    height: 100vh;
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 16px 12px;
    padding-top: max(16px, env(safe-area-inset-top));
    background: var(--surface);
    border-right: 1px solid var(--border);
    overflow-y: auto;
  }
  .body {
    flex: 1;
    min-width: 0;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 8px;
    font-weight: 700;
    color: var(--text);
    text-decoration: none;
  }
  nav {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  nav a {
    padding: 10px 12px;
    border-radius: 8px;
    color: var(--muted);
    text-decoration: none;
    font-weight: 600;
    font-size: 0.95rem;
    white-space: nowrap;
  }
  main {
    flex: 1;
    width: 100%;
  }
  footer {
    width: 100%;
    max-width: 760px;
    margin: 0 auto;
    padding: 0 16px 32px;
  }
  footer p {
    margin: 0 0 4px;
  }
  .log {
    width: 100%;
    font-family: ui-monospace, monospace;
    font-size: 0.75rem;
  }
  nav a.active {
    color: var(--text);
    background: var(--surface-2);
  }
  /* The secondary group: pinned to the foot of the sidebar (margin-top: auto),
     looking like the navigation above it. */
  .extra {
    margin-top: auto;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding-top: 12px;
    border-top: 1px solid var(--border);
  }
  .extra a,
  .extra button.copy {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    width: 100%;
    min-height: 0;
    padding: 10px 12px;
    border: 0;
    border-radius: 8px;
    background: none;
    color: var(--muted);
    text-align: left;
    text-decoration: none;
    font-weight: 600;
    font-size: 0.95rem;
    white-space: nowrap;
    cursor: pointer;
  }
  .extra a.active {
    color: var(--text);
    background: var(--surface-2);
  }
  .extra .lang {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 10px 12px 2px;
  }
  .extra .lang select {
    width: 100%;
    min-height: 36px;
    padding: 4px 8px;
    font-size: 0.9rem;
  }
  /* A narrow screen (a phone): the sidebar becomes the top bar again — a
     vertical strip would take room the codes want — and the secondary group
     moves to a second row of it. */
  @media (max-width: 720px) {
    .shell {
      flex-direction: column;
    }
    header {
      align-self: stretch;
      width: 100%;
      height: auto;
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px 12px;
      padding: 10px 16px;
      padding-top: max(10px, env(safe-area-inset-top));
      background: color-mix(in srgb, var(--bg) 85%, transparent);
      backdrop-filter: blur(8px);
      border-right: 0;
      border-bottom: 1px solid var(--border);
      overflow: visible;
    }
    .brand {
      padding: 0;
    }
    nav {
      flex-direction: row;
      gap: 4px;
      overflow-x: auto;
    }
    .extra {
      order: 3;
      flex-basis: 100%;
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      gap: 2px 6px;
      margin-top: 0;
      padding-top: 6px;
    }
    .extra a,
    .extra button.copy {
      width: auto;
      min-height: 34px;
      padding: 6px 8px;
      font-size: 0.85rem;
    }
    .extra .lang {
      flex-direction: row;
      align-items: center;
      gap: 6px;
      padding: 0;
    }
    .extra .lang select {
      width: auto;
      min-height: 34px;
      padding: 4px 6px;
      font-size: 0.85rem;
    }
  }
</style>
