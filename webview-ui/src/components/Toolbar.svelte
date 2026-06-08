<script lang="ts">
  import type { DocumentState } from "../stores/document-store";

  export let state: DocumentState;
  export let onOpenFile: () => void;
  export let onZoomIn: () => void;
  export let onZoomOut: () => void;
</script>

<div class="toolbar">
  <button class="open-btn" on:click={onOpenFile} title="Open file (Ctrl+O)">
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
      <path d="M1 3.5A1.5 1.5 0 0 1 2.5 2h3.879a1.5 1.5 0 0 1 1.06.44l1.122 1.12A1.5 1.5 0 0 0 9.62 4H13.5A1.5 1.5 0 0 1 15 5.5v1H2.5A1.5 1.5 0 0 0 1 8v-4.5z"/>
      <path d="M1.06 8.168A1.5 1.5 0 0 1 2.5 7h11a1.5 1.5 0 0 1 1.44 1.168l.9 5A1.5 1.5 0 0 1 14.4 15H1.6a1.5 1.5 0 0 1-1.44-1.832l.9-5z"/>
    </svg>
    Open
  </button>

  {#if state.fileName}
    <span class="filename" title={state.fileName}>{state.fileName}</span>
  {/if}

  <div class="spacer"></div>

  {#if state.fileName}
    <div class="zoom-controls">
      <button
        class="zoom-btn"
        on:click={onZoomOut}
        disabled={state.zoom <= 25}
        title="Zoom out (Ctrl+-)"
      >-</button>
      <span class="zoom-level">{state.zoom}%</span>
      <button
        class="zoom-btn"
        on:click={onZoomIn}
        disabled={state.zoom >= 400}
        title="Zoom in (Ctrl+=)"
      >+</button>
    </div>
  {/if}
</div>

<style>
  .toolbar {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 6px;
    background: var(--bg-toolbar);
    border-bottom: 1px solid var(--border);
    height: 32px;
    flex-shrink: 0;
  }

  .open-btn {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 3px 8px;
    white-space: nowrap;
    font-size: 12px;
  }

  .filename {
    font-size: 11px;
    color: var(--text-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
  }

  .spacer {
    flex: 1;
  }

  .zoom-controls {
    display: flex;
    align-items: center;
    gap: 2px;
    flex-shrink: 0;
  }

  .zoom-btn {
    width: 20px;
    height: 20px;
    padding: 0;
    font-size: 14px;
    font-weight: bold;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .zoom-level {
    font-size: 11px;
    color: var(--text-secondary);
    min-width: 36px;
    text-align: center;
  }
</style>
