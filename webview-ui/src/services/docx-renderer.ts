import mammoth from "mammoth";

export interface DocxResult {
  html: string;
  messages: string[];
}

export async function renderDocx(data: ArrayBuffer): Promise<DocxResult> {
  const result = await mammoth.convertToHtml({ arrayBuffer: data });
  return {
    html: result.value,
    messages: result.messages.map((m: any) => m.message),
  };
}
