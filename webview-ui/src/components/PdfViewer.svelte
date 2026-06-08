<script lang="ts">
  import { onMount, onDestroy, afterUpdate } from "svelte";
  import { renderPage } from "../services/pdf-renderer";
  import type { DocumentState } from "../stores/document-store";
  import { setPage } from "../stores/document-store";

  export let state: DocumentState;

  let container: HTMLDivElement;
  let canvases: HTMLCanvasElement[] = [];
  let renderedZoom = 0;
  let renderedWidth = 0;
  let rendering = false;
  let observer: IntersectionObserver | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let visiblePages = new Set<number>();

  async function renderAllPages() {
    if (!state.data || rendering || state.pageCount === 0) return;

    const zoom = state.zoom;
    const containerWidth = container?.clientWidth || 400;

    if (renderedZoom === zoom && renderedWidth === containerWidth) return;

    rendering = true;
    try {
      const scale = (zoom / 100) * (containerWidth / 612);
      for (let i = 0; i < state.pageCount; i++) {
        const canvas = canvases[i];
        if (canvas) {
          await renderPage(i + 1, scale, canvas);
        }
      }
      renderedZoom = zoom;
      renderedWidth = containerWidth;
    } catch (err) {
      console.error("PDF render error:", err);
    }
    rendering = false;
  }

  function setupIntersectionObserver() {
    if (observer) observer.disconnect();

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const pageNum = parseInt(
            (entry.target as HTMLElement).dataset.page || "0"
          );
          if (entry.isIntersecting) {
            visiblePages.add(pageNum);
          } else {
            visiblePages.delete(pageNum);
          }
        }
        // Current page = lowest visible page number
        if (visiblePages.size > 0) {
          const current = Math.min(...visiblePages);
          if (current !== state.currentPage) {
            setPage(current);
          }
        }
      },
      {
        root: container,
        threshold: 0.1,
      }
    );

    for (const canvas of canvases) {
      if (canvas) observer.observe(canvas);
    }
  }

  onMount(() => {
    renderAllPages().then(() => setupIntersectionObserver());

    resizeObserver = new ResizeObserver(() => {
      renderedWidth = 0; // Force re-render
      renderAllPages();
    });
    resizeObserver.observe(container);
  });

  onDestroy(() => {
    if (observer) observer.disconnect();
    if (resizeObserver) resizeObserver.disconnect();
  });

  afterUpdate(() => {
    renderAllPages().then(() => setupIntersectionObserver());
  });
</script>

<div class="pdf-container" bind:this={container}>
  {#each Array(state.pageCount) as _, i}
    <canvas
      bind:this={canvases[i]}
      data-page={i + 1}
      class="pdf-page"
    ></canvas>
  {/each}
</div>

<style>
  .pdf-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 8px;
  }

  .pdf-page {
    max-width: 100%;
    height: auto;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
  }
</style>
