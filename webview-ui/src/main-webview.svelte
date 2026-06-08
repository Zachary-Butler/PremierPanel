<script lang="ts">
  import { createAPIProxy, exposeToHost } from "./rpc/rpc-webview";
  import { pingWebview, updateColorScheme } from "./webview-api";
  import {
    documentState,
    hasDocument,
    isPdf,
    isDocx,
    isTxt,
    setLoading,
    setError,
    setDocument,
    adjustZoom,
  } from "./stores/document-store";
  import { loadPdf } from "./services/pdf-renderer";
  import { renderDocx } from "./services/docx-renderer";

  import Toolbar from "./components/Toolbar.svelte";
  import PdfViewer from "./components/PdfViewer.svelte";
  import DocxViewer from "./components/DocxViewer.svelte";
  import TxtViewer from "./components/TxtViewer.svelte";
  import EmptyState from "./components/EmptyState.svelte";

  // Register webview-side handlers that the host can call
  exposeToHost({ pingWebview, updateColorScheme });

  // Create typed API proxy — every method call becomes an RPC request to host
  const api = createAPIProxy<{
    openFile: () => Promise<{ data: string; name: string; type: string; encoding: string } | null>;
    getColorScheme: () => Promise<{ theme: string; colors: Record<string, string> }>;
    getUXPInfo: () => Promise<{ version: string; hostName: string; hostVersion: string }>;
    notify: (message: string) => Promise<void>;
  }>();

  // Sync color scheme from host on load
  api.getColorScheme().then(updateColorScheme).catch(() => {});

  function base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  async function handleOpenFile() {
    try {
      setLoading();
      const result = await api.openFile();
      if (!result) {
        documentState.update((s) => ({ ...s, loading: false }));
        return;
      }

      const { data, name, type, encoding } = result;

      if (type === "pdf") {
        const buffer = encoding === "base64" ? base64ToArrayBuffer(data) : data;
        const pageCount = await loadPdf(buffer as ArrayBuffer);
        setDocument(name, type, buffer, pageCount);
      } else if (type === "docx") {
        const buffer = encoding === "base64" ? base64ToArrayBuffer(data) : data;
        const docxResult = await renderDocx(buffer as ArrayBuffer);
        setDocument(name, type, docxResult.html, 0);
      } else if (type === "txt") {
        setDocument(name, type, data, 0);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to open file");
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    const state = $documentState;

    if ((e.ctrlKey || e.metaKey) && e.key === "o") {
      e.preventDefault();
      handleOpenFile();
      return;
    }

    if (!state.fileName) return;

    if ((e.ctrlKey || e.metaKey) && (e.key === "=" || e.key === "+")) {
      e.preventDefault();
      adjustZoom(25);
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === "-") {
      e.preventDefault();
      adjustZoom(-25);
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === "0") {
      e.preventDefault();
      documentState.update((s) => ({ ...s, zoom: 100 }));
      return;
    }

  }
</script>

<svelte:window on:keydown={handleKeydown} />

<div class="panel">
  <Toolbar
    state={$documentState}
    onOpenFile={handleOpenFile}
    onZoomIn={() => adjustZoom(25)}
    onZoomOut={() => adjustZoom(-25)}
  />

  <div class="content">
    {#if $documentState.loading}
      <div class="loading">Loading...</div>
    {:else if $documentState.error}
      <div class="error-message">{$documentState.error}</div>
    {:else if $isPdf}
      <PdfViewer state={$documentState} />
    {:else if $isDocx}
      <DocxViewer state={$documentState} />
    {:else if $isTxt}
      <TxtViewer state={$documentState} />
    {:else}
      <EmptyState onOpenFile={handleOpenFile} />
    {/if}
  </div>

  {#if $isPdf && !$documentState.loading}
    <div class="footer">
      <span class="page-info">
        Page {$documentState.currentPage} of {$documentState.pageCount}
      </span>
    </div>
  {/if}
</div>

<style>
  .panel {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    background: var(--bg-panel);
  }

  .content {
    flex: 1;
    overflow: auto;
    background: var(--bg-content);
  }

  .loading {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: var(--text-secondary);
  }

  .error-message {
    padding: 12px;
    color: #ff6b6b;
    text-align: center;
  }

  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 8px;
    background: var(--bg-toolbar);
    border-top: 1px solid var(--border);
    height: 28px;
    flex-shrink: 0;
  }

  .page-info {
    font-size: 11px;
    color: var(--text-secondary);
  }

</style>
