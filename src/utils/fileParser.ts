import type { ResumeFilePayload } from "../types/career";

export const ACCEPTED_RESUME_EXTENSIONS = [".pdf", ".doc", ".docx"] as const;
export const MAX_RESUME_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

interface MammothBrowserApi {
  extractRawText(input: { arrayBuffer: ArrayBuffer }): Promise<{ value: string }>;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateResumeFile(file: File): string | null {
  const lowerName = file.name.toLowerCase();
  const hasValidExt = ACCEPTED_RESUME_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  if (!hasValidExt) {
    return "Please upload a PDF, DOC, or DOCX document.";
  }
  if (file.size > MAX_RESUME_FILE_SIZE_BYTES) {
    return "File exceeds the 10 MB limit. Please select a smaller document.";
  }
  return null;
}

export function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const base64 = result.includes(",")
        ? result.split(",").pop() ?? ""
        : result;
      if (!base64) {
        reject(new Error("Could not read file contents."));
        return;
      }
      resolve(base64);
    };
    reader.onerror = () => reject(new Error("Failed to read uploaded file."));
    reader.readAsDataURL(file);
  });
}

/**
 * Extracts plain text from `.docx` files directly in the browser using mammoth's
 * browser bundle so `.docx` resumes travel as clean text rather than raw binary.
 */
export async function extractDocxTextInBrowser(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const mammothModule = (await import(
    "mammoth/mammoth.browser"
  )) as unknown as MammothBrowserApi & { default?: MammothBrowserApi };

  const extractor = mammothModule.default ?? mammothModule;
  const result = await extractor.extractRawText({ arrayBuffer });
  return (result?.value ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Unified resume parser:
 * - `.docx`: extracts plain text client-side (falling back to base64 if unreadable)
 * - `.pdf` / `.doc`: reads as clean base64 so PDFs go directly to Gemini `inlineData`
 */
export async function parseResumeFile(file: File): Promise<ResumeFilePayload> {
  const lowerName = file.name.toLowerCase();
  let extractedText: string | undefined;
  let base64Data = "";

  if (lowerName.endsWith(".docx")) {
    try {
      const text = await extractDocxTextInBrowser(file);
      if (text.length >= 25) {
        extractedText = text;
      }
    } catch {
      // Fall back to base64 transfer if client-side DOCX parsing fails
    }
  }

  if (!extractedText) {
    base64Data = await readFileAsBase64(file);
  }

  return {
    name: file.name,
    size: file.size,
    mimeType: file.type || "application/octet-stream",
    base64Data,
    extractedText,
  };
}
