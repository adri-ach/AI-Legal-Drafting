import { jsPDF } from 'jspdf';
import { PAGE_SIZE, paginate } from './components/document/paper';
import { documentLines } from './export';
import type { Draft, Template } from './types';

/**
 * The published PDF. document-automation renders this on the server; here jsPDF draws the
 * same lines `PagedDocument` shows, page for page — `paginate` decides both — so the viewer,
 * the download and the recorded e-Meterai positions all agree on where a page ends.
 */

/** Page padding, line height and block gap, in points, mirroring PagedDocument. */
const MARGIN_X = 48;
const MARGIN_TOP = 48;
const LINE_HEIGHT = 22;
const BLOCK_GAP = 10;
const CONTENT_WIDTH = PAGE_SIZE.width - MARGIN_X * 2;

/** Font size, weight and alignment per block type, mirroring BLOCK_CLASS. */
const BLOCK_STYLE = {
  title: { size: 12, bold: true, align: 'center' },
  center: { size: 11, bold: false, align: 'center' },
  heading: { size: 11, bold: true, align: 'left' },
  sub: { size: 11, bold: true, align: 'left' },
  p: { size: 11, bold: false, align: 'justify' },
} as const;

export function buildPdf(template: Template, draft: Draft): jsPDF {
  const pages = paginate(documentLines(template, draft));
  const doc = new jsPDF({
    unit: 'pt',
    format: [PAGE_SIZE.width, PAGE_SIZE.height],
    compress: true,
  });
  doc.setProperties({ title: draft.published?.name ?? draft.name });

  pages.forEach((lines, page) => {
    if (page > 0) doc.addPage();
    let y = MARGIN_TOP + LINE_HEIGHT;
    for (const line of lines) {
      const style = BLOCK_STYLE[line.type];
      doc.setFont('times', style.bold ? 'bold' : 'normal');
      doc.setFontSize(style.size);
      // The link-coloured "Nomor"/"Tanggal" lines under the title, as in BLOCK_CLASS.
      if (line.type === 'center') doc.setTextColor('#0a58ca');
      else doc.setTextColor('#262626');
      const text = line.type === 'heading' ? line.text.toUpperCase() : line.text;
      const wrapped = doc.splitTextToSize(text, CONTENT_WIDTH) as string[];
      doc.text(wrapped, style.align === 'center' ? PAGE_SIZE.width / 2 : MARGIN_X, y, {
        align: style.align,
        maxWidth: CONTENT_WIDTH,
      });
      y += wrapped.length * LINE_HEIGHT + BLOCK_GAP;
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor('#a3a3a3');
    doc.text(`${page + 1} / ${pages.length}`, PAGE_SIZE.width - 24, PAGE_SIZE.height - 16, {
      align: 'right',
    });
  });

  return doc;
}

/** The published PDF as a file the viewer can load. */
export function pdfBlob(template: Template, draft: Draft): Blob {
  return buildPdf(template, draft).output('blob');
}

export function exportPdf(template: Template, draft: Draft, name = draft.name) {
  buildPdf(template, draft).save(`${name || 'draft'}.pdf`);
}

/** Number of A4 pages the published PDF has — same `paginate` the viewer renders. */
export function pdfPageCount(template: Template, draft: Draft): number {
  return paginate(documentLines(template, draft)).length;
}

/** Opens the PDF in a new tab with auto-print embedded, as the preview's Print action. */
export function printPdf(template: Template, draft: Draft) {
  const doc = buildPdf(template, draft);
  doc.autoPrint();
  const url = URL.createObjectURL(doc.output('blob'));
  window.open(url, '_blank');
}
