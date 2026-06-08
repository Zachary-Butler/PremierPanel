import { writable, derived } from "svelte/store";

export interface DocumentState {
  fileName: string | null;
  fileType: "pdf" | "docx" | "txt" | null;
  data: ArrayBuffer | string | null;
  pageCount: number;
  currentPage: number;
  zoom: number;
  loading: boolean;
  error: string | null;
}

const initial: DocumentState = {
  fileName: null,
  fileType: null,
  data: null,
  pageCount: 0,
  currentPage: 1,
  zoom: 100,
  loading: false,
  error: null,
};

export const documentState = writable<DocumentState>(initial);

export const hasDocument = derived(documentState, ($s) => $s.fileName !== null);
export const isPdf = derived(documentState, ($s) => $s.fileType === "pdf");
export const isDocx = derived(documentState, ($s) => $s.fileType === "docx");
export const isTxt = derived(documentState, ($s) => $s.fileType === "txt");

export function setLoading() {
  documentState.update((s) => ({ ...s, loading: true, error: null }));
}

export function setError(error: string) {
  documentState.update((s) => ({ ...s, loading: false, error }));
}

export function setDocument(
  fileName: string,
  fileType: "pdf" | "docx" | "txt",
  data: ArrayBuffer | string,
  pageCount: number = 0
) {
  documentState.set({
    fileName,
    fileType,
    data,
    pageCount,
    currentPage: 1,
    zoom: 100,
    loading: false,
    error: null,
  });
}

export function setPage(page: number) {
  documentState.update((s) => {
    const clamped = Math.max(1, Math.min(page, s.pageCount));
    return { ...s, currentPage: clamped };
  });
}

export function setZoom(zoom: number) {
  const clamped = Math.max(25, Math.min(400, zoom));
  documentState.update((s) => ({ ...s, zoom: clamped }));
}

export function adjustZoom(delta: number) {
  documentState.update((s) => {
    const newZoom = Math.max(25, Math.min(400, s.zoom + delta));
    return { ...s, zoom: newZoom };
  });
}
