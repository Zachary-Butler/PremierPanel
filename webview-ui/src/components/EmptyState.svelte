<script lang="ts">
  export let onOpenFile: () => void;
</script>

<div class="empty-state">
  <svg class="icon" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
  <p class="message">No document open</p>
  <button on:click={onOpenFile}>Open File</button>
  <p class="hint">PDF, DOCX, or TXT</p>
</div>

<style>
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    gap: 12px;
    color: var(--text-secondary);
  }

  .icon {
    opacity: 0.3;
  }

  .message {
    font-size: 13px;
  }

  .hint {
    font-size: 11px;
    opacity: 0.5;
  }

  button {
    padding: 6px 16px;
  }
</style>
