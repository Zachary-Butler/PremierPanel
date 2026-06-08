<script lang="ts">
  import type { DocumentState } from "../stores/document-store";

  export let state: DocumentState;

  $: scaledFontSize = (state.zoom / 100) * 13;
</script>

<pre class="txt-content" style="font-size: {scaledFontSize}px">{state.data}</pre>

<style>
  .txt-content {
    padding: 16px;
    font-family: "Cascadia Code", "Consolas", "Courier New", monospace;
    line-height: 1.5;
    color: var(--text-primary);
    white-space: pre-wrap;
    word-wrap: break-word;
    overflow-wrap: break-word;
    tab-size: 4;
  }
</style>
