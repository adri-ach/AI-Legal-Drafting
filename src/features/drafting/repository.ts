import { REPOSITORY_FILES } from './fixtures/folders';
import type { Draft } from './types';

/** One row of a folder's file list. */
export interface FileRow {
  id: string;
  name: string;
  updatedAt: string;
  /** Set for rows that belong to a generated draft. */
  draftId?: string;
  /** Draft (not published yet), Final (the published Word version) or e-Meterai (stamped PDF). */
  label?: 'draft' | 'final' | 'stamped';
  /** Word rows open the editor; the published PDF opens the PDF view. */
  opens?: 'editor' | 'pdf';
}

/** Drafts are saved as Word documents. */
export const draftFileName = (draft: Pick<Draft, 'name'>) => `${draft.name}.docx`;

/** Publishing converts the final Word version to this PDF. */
export const pdfFileName = (published: { name: string }) => `${published.name}.pdf`;

/** When a saved draft last changed state: its latest publish, else its generation. */
export const draftUpdatedAt = (draft: Pick<Draft, 'published' | 'savedAt'>) =>
  draft.published?.at ?? draft.savedAt ?? '';

export type DraftListStatus = 'unpublished' | 'final' | 'stamped';

/** The status tag a draft carries on the draft list. */
export const draftStatus = (draft: Pick<Draft, 'published' | 'stamp'>): DraftListStatus =>
  !draft.published ? 'unpublished' : draft.stamp ? 'stamped' : 'final';

/** The draft list: every saved draft, published or not, newest first. */
export const listDrafts = (drafts: Record<string, Draft>) =>
  Object.values(drafts)
    .filter((draft) => draft.status === 'draft')
    .sort((a, b) => draftUpdatedAt(b).localeCompare(draftUpdatedAt(a)));

/**
 * Files in one folder (`null` = My Documents root): generated drafts first, newest on top,
 * then the repository's existing files. Drafts still in the questionnaire are not saved yet.
 */
export function listFiles(folderId: string | null, drafts: Record<string, Draft>): FileRow[] {
  const draftRows = Object.values(drafts)
    .filter((draft) => draft.status === 'draft' && draft.folderId === folderId)
    .sort((a, b) => (b.savedAt ?? '').localeCompare(a.savedAt ?? ''))
    .flatMap((draft): FileRow[] => {
      const word: FileRow = {
        id: draft.id,
        name: draftFileName(draft),
        updatedAt: draft.published?.at ?? draft.savedAt ?? '',
        draftId: draft.id,
        label: draft.published ? 'final' : 'draft',
        opens: 'editor',
      };
      if (!draft.published) return [word];
      const pdf: FileRow = {
        id: `${draft.id}:pdf`,
        name: pdfFileName(draft.published),
        updatedAt: draft.published.at,
        draftId: draft.id,
        opens: 'pdf',
        ...(draft.stamp ? { label: 'stamped' as const } : {}),
      };
      return [word, pdf];
    });
  const files = REPOSITORY_FILES.filter((file) => file.folderId === folderId);
  return [...draftRows, ...files];
}
