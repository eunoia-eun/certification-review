// 브라우저 전용. pdfjs-dist 의 ESM 빌드와 worker 를 사용한다.
// PDF/추출 텍스트는 메모리에만 머무르고 어디에도 저장하지 않는다.
import * as pdfjs from "pdfjs-dist";
// Vite 가 worker 파일 URL 을 정적으로 해석하도록 ?url import 사용.
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

export interface ExtractResult {
  text: string;
  pageCount: number;
}

export async function extractPdfText(file: File): Promise<ExtractResult> {
  let buffer: ArrayBuffer;
  try {
    buffer = await file.arrayBuffer();
  } catch {
    throw new Error("파일을 읽을 수 없습니다.");
  }

  let pdf;
  try {
    pdf = await pdfjs.getDocument({ data: buffer }).promise;
  } catch {
    throw new Error(
      "PDF 를 열 수 없습니다. 손상되었거나 암호화된 파일일 수 있습니다.",
    );
  }

  const chunks: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((it) => ("str" in it ? (it as { str: string }).str : ""))
      .join(" ");
    chunks.push(pageText);
  }

  const text = chunks.join("\n").trim();
  if (!text) {
    throw new Error(
      "텍스트를 읽을 수 없습니다. 스캔 PDF 는 지원하지 않습니다.",
    );
  }
  return { text, pageCount: pdf.numPages };
}
