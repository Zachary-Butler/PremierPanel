<script lang="ts">
  import type { DocumentState } from "../stores/document-store";

  export let state: DocumentState;

  $: scaledFontSize = (state.zoom / 100) * 14;
</script>

<div class="docx-container" style="font-size: {scaledFontSize}px">
  {@html state.data}
</div>

<style>
  .docx-container {
    padding: 16px;
    line-height: 1.6;
    color: var(--text-primary);
    word-wrap: break-word;
    overflow-wrap: break-word;
  }

  /* Style mammoth.js HTML output for dark theme */
  .docx-container :global(h1) {
    font-size: 1.8em;
    margin: 0.8em 0 0.4em;
    font-weight: 600;
    color: var(--text-primary);
  }

  .docx-container :global(h2) {
    font-size: 1.4em;
    margin: 0.7em 0 0.3em;
    font-weight: 600;
    color: var(--text-primary);
  }

  .docx-container :global(h3) {
    font-size: 1.2em;
    margin: 0.6em 0 0.3em;
    font-weight: 600;
    color: var(--text-primary);
  }

  .docx-container :global(p) {
    margin: 0.4em 0;
  }

  .docx-container :global(ul),
  .docx-container :global(ol) {
    margin: 0.4em 0;
    padding-left: 1.5em;
  }

  .docx-container :global(li) {
    margin: 0.2em 0;
  }

  .docx-container :global(table) {
    border-collapse: collapse;
    width: 100%;
    margin: 0.6em 0;
  }

  .docx-container :global(td),
  .docx-container :global(th) {
    border: 1px solid var(--border);
    padding: 6px 8px;
    text-align: left;
  }

  .docx-container :global(th) {
    background: var(--bg-toolbar);
    font-weight: 600;
  }

  .docx-container :global(strong),
  .docx-container :global(b) {
    font-weight: 600;
  }

  .docx-container :global(em),
  .docx-container :global(i) {
    font-style: italic;
  }

  .docx-container :global(a) {
    color: var(--accent);
    text-decoration: none;
  }

  .docx-container :global(blockquote) {
    border-left: 3px solid var(--border);
    padding-left: 12px;
    margin: 0.4em 0;
    color: var(--text-secondary);
  }
</style>
