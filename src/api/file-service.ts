import { uxp } from "../globals";

export interface FileResult {
  data: string;
  name: string;
  type: "pdf" | "docx" | "txt";
  encoding: "base64" | "utf8";
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export async function openFile(): Promise<FileResult | null> {
  const fs = uxp.storage.localFileSystem;
  const file = await fs.getFileForOpening({
    types: uxp.storage.fileTypes.all,
  });

  if (!file) return null;

  const ext = file.name.split(".").pop()?.toLowerCase();

  if (ext !== "pdf" && ext !== "docx" && ext !== "txt") {
    throw new Error(
      `Unsupported file type: .${ext}. Please open a PDF, DOCX, or TXT file.`
    );
  }

  const type = ext as "pdf" | "docx" | "txt";

  if (type === "txt") {
    const text = await file.read({ format: uxp.storage.formats.utf8 });
    return { data: text, name: file.name, type, encoding: "utf8" };
  } else {
    const buffer = await file.read({ format: uxp.storage.formats.binary });
    const base64 = arrayBufferToBase64(buffer);
    return { data: base64, name: file.name, type, encoding: "base64" };
  }
}
