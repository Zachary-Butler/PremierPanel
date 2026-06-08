import * as pdfjsLib from "pdfjs-dist";

// Use inline worker to avoid local file path issues in UXP webview
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

let currentPdf: pdfjsLib.PDFDocumentProxy | null = null;

export async function loadPdf(data: ArrayBuffer): Promise<number> {
  await cleanup();
  const loadingTask = pdfjsLib.getDocument({ data });
  currentPdf = await loadingTask.promise;
  return currentPdf.numPages;
}

export async function renderPage(
  pageNum: number,
  scale: number,
  canvas: HTMLCanvasElement
): Promise<void> {
  if (!currentPdf) throw new Error("No PDF loaded");

  const page = await currentPdf.getPage(pageNum);
  const viewport = page.getViewport({ scale });

  canvas.width = viewport.width;
  canvas.height = viewport.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Cannot get canvas context");

  await page.render({
    canvasContext: ctx,
    viewport,
  }).promise;
}

export async function cleanup(): Promise<void> {
  if (currentPdf) {
    await currentPdf.destroy();
    currentPdf = null;
  }
}
