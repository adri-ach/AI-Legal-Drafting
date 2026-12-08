function getFileExtension(filename: string): string {
  const dotIndex = filename.lastIndexOf('.');
  return dotIndex >= 0 ? filename.slice(dotIndex + 1).toLowerCase() : '';
}

export type FileTypeCategory =
  | 'pdf'
  | 'image'
  | 'word'
  | 'excel'
  | 'csv'
  | 'powerpoint'
  | 'archive'
  | 'text'
  | 'generic';

const CATEGORY_BY_EXTENSION: Record<string, FileTypeCategory> = {
  pdf: 'pdf',
  jpg: 'image',
  jpeg: 'image',
  png: 'image',
  gif: 'image',
  webp: 'image',
  svg: 'image',
  bmp: 'image',
  doc: 'word',
  docx: 'word',
  xls: 'excel',
  xlsx: 'excel',
  csv: 'csv',
  ppt: 'powerpoint',
  pptx: 'powerpoint',
  zip: 'archive',
  rar: 'archive',
  '7z': 'archive',
  tar: 'archive',
  gz: 'archive',
  txt: 'text',
};

/**
 * Resolve a file into a coarse type category used to pick the row icon.
 * Prefers the filename extension; falls back to a small MIME-type check when the
 * name has no extension; otherwise `'generic'`.
 */
export function getFileTypeCategory(
  filename?: string | null,
  mimeType?: string | null,
): FileTypeCategory {
  const ext = filename ? getFileExtension(filename) : '';
  const byExt = CATEGORY_BY_EXTENSION[ext];
  if (byExt) return byExt;

  if (mimeType) {
    if (mimeType === 'application/pdf') return 'pdf';
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType === 'text/csv') return 'csv';
    if (mimeType.startsWith('text/')) return 'text';
  }

  return 'generic';
}
