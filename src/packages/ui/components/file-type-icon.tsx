import { type SVGProps } from 'react';

import {
  FileArchiveIcon,
  FileCsvIcon,
  FileExcelIcon,
  FileGenericIcon,
  FileImageIcon,
  FileLinkIcon,
  FilePdfIcon,
  FilePowerpointIcon,
  FileTextIcon,
  FileWordIcon,
  FolderIcon,
} from './icons';
import { getFileTypeCategory } from '../lib/file-type-category';

interface FileTypeIconProps extends SVGProps<SVGSVGElement> {
  /** Render the folder glyph regardless of file metadata. */
  isFolder?: boolean;
  /** External-link document (`upload_type === 'link'`). */
  isLink?: boolean;
  /** Filename used to derive the file-type category from its extension. */
  fileName?: string | null;
  /** Optional MIME type, used as a fallback when the name has no extension. */
  mimeType?: string | null;
}

/**
 * Picks the appropriate icon for a document row so users can tell folders from
 * files, and one file type from another, at a glance. Any extra SVG props
 * (`className`, `aria-hidden`, …) are forwarded to the chosen icon.
 */
export function FileTypeIcon({
  isFolder = false,
  isLink = false,
  fileName,
  mimeType,
  ...svgProps
}: FileTypeIconProps) {
  if (isFolder) return <FolderIcon {...svgProps} />;
  if (isLink) return <FileLinkIcon {...svgProps} />;

  switch (getFileTypeCategory(fileName, mimeType)) {
    case 'pdf':
      return <FilePdfIcon {...svgProps} />;
    case 'image':
      return <FileImageIcon {...svgProps} />;
    case 'word':
      return <FileWordIcon {...svgProps} />;
    case 'excel':
      return <FileExcelIcon {...svgProps} />;
    case 'csv':
      return <FileCsvIcon {...svgProps} />;
    case 'powerpoint':
      return <FilePowerpointIcon {...svgProps} />;
    case 'archive':
      return <FileArchiveIcon {...svgProps} />;
    case 'text':
      return <FileTextIcon {...svgProps} />;
    default:
      return <FileGenericIcon {...svgProps} />;
  }
}
