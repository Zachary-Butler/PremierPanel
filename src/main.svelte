<script lang="ts">
  import { onMount } from "svelte";
  import { RPCHost } from "./rpc/rpc-host";
  import { api } from "./api/api";

  const webviewUI = import.meta.env.VITE_BOLT_WEBVIEW_UI === "true";

  if (webviewUI) {
    onMount(() => {
      const elem = document.getElementById("main-webview");
      if (!elem) return;

      new RPCHost({ elem, methods: api });
    });
  }
</script>

{#if webviewUI}
  <webview
    id="main-webview"
    src="./webview-ui/index.html?page=main"
    style="width: 100%; height: 100%; border: none;"
  ></webview>
{/if}

<style>
  :global(html, body, #app) {
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
    overflow: hidden;
  }
</style>
