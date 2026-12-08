const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png']);
const PDF_EXTENSIONS = new Set(['pdf']);
const WORD_EXTENSIONS = new Set(['docx']);
const WORD_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export type PreviewKind = 'pdf' | 'image' | 'word' | 'other';

function getFileExtension(filename: string): string {
  const dotIndex = filename.lastIndexOf('.');
  return dotIndex >= 0 ? filename.slice(dotIndex + 1).toLowerCase() : '';
}

/**
 * Decide how to render a fetched file inline. The server's Content-Type (the blob's MIME) is
 * authoritative — the filename extension can be wrong or missing. Falls back to the extension
 * only when the MIME is absent or the generic `application/octet-stream` (some backends never
 * set a real type).
 */
export function resolvePreviewKind(
  mimeType: string | null | undefined,
  filename: string,
): PreviewKind {
  if (mimeType && mimeType !== 'application/octet-stream') {
    if (mimeType === 'application/pdf') return 'pdf';
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType === WORD_MIME) return 'word';
    return 'other';
  }
  const ext = getFileExtension(filename);
  if (PDF_EXTENSIONS.has(ext)) return 'pdf';
  if (IMAGE_EXTENSIONS.has(ext)) return 'image';
  if (WORD_EXTENSIONS.has(ext)) return 'word';
  return 'other';
}
