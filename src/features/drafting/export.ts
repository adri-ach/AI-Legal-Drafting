import { exportHtmlAsDocx } from '@business-control-ui/word-editor';
import { clausePlainText, editKey, expandRows } from './components/document/paper';
import { findConflicts } from './progress';
import { escapeHtml, sanitizeClauseHtml } from './rich-text';
import type { Draft, Template } from './types';

/**
 * Mock export. document-automation renders DOCX/PDF on the server; here the current preview
 * (answers + direct edits; pending suggestions keep the original text) becomes a simple
 * Word-compatible HTML file. The PDF side lives in `pdf.ts`, which draws the same lines.
 */

const TAG = { title: 'h1', center: 'p', heading: 'h2', sub: 'h3', p: 'p' } as const;

export function documentLines(template: Template, draft: Draft) {
  const lang = draft.meta.language;
  const rows = expandRows(template, draft, findConflicts(draft.company, draft.parties));
  return rows.map((row) => {
    const edit = draft.edits[editKey(row, lang)];
    const direct = edit?.mode === 'direct' ? edit : undefined;
    const text = direct
      ? direct.text
      : clausePlainText(row.block[lang], { template, draft, lang, party: row.party });
    return {
      type: direct?.style ?? row.block.type,
      text: text.replace(/\*\*/g, ''),
      html: direct?.html,
    };
  });
}

export function documentHtml(template: Template, draft: Draft) {
  const body = documentLines(template, draft)
    .map(({ type, text, html }) => {
      const style = type === 'title' || type === 'center' ? ' style="text-align:center"' : '';
      const content = html ? sanitizeClauseHtml(html) : escapeHtml(text);
      return `<${TAG[type]}${style}>${content}</${TAG[type]}>`;
    })
    .join('\n');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(draft.name)}</title>
<style>body{font-family:'Times New Roman',serif;font-size:11pt;line-height:1.8;max-width:680px;margin:40px auto}h1{font-size:13pt}h2,h3{font-size:11pt}p{text-align:justify}</style>
</head><body>${body}</body></html>`;
}

export function exportWord(template: Template, draft: Draft, name = draft.name) {
  const blob = new Blob([documentHtml(template, draft)], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${name || 'draft'}.doc`;
  link.click();
  URL.revokeObjectURL(url);
}

/** The draft as a .docx File, handed to "Save as template" so its setup page opens on it. */
export async function draftAsDocxFile(template: Template, draft: Draft, name = draft.name) {
  const blob = await exportHtmlAsDocx(documentHtml(template, draft));
  return new File([blob], `${name || 'draft'}.docx`, {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}
