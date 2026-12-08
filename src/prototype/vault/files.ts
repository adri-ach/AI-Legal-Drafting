import { getFileTypeCategory } from '@business-control-ui/ui';
import { sampleDocument } from '../sample-document';
import type { VaultItem } from './vault-store';

const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

async function sampleWord(): Promise<Blob> {
  const response = await fetch(`${import.meta.env.BASE_URL}sample-template.docx`);
  if (!response.ok) throw new Error('Sample file not found');
  return response.blob();
}

/**
 * The bytes behind a row: the uploaded file, or for seeded PDF and Word rows a sample.
 * `null` when there is nothing to show (other seeded types).
 */
export async function loadBlob(item: VaultItem): Promise<Blob | null> {
  if (item.file) return item.file;
  const category = getFileTypeCategory(item.name);
  if (category === 'pdf') return sampleDocument();
  if (category === 'word') return sampleWord();
  return null;
}

/** Saves the files one by one (the app zips them on the server). Returns how many saved. */
export async function downloadItems(items: VaultItem[]): Promise<number> {
  let saved = 0;
  for (const item of items) {
    const blob = await loadBlob(item).catch(() => null);
    if (!blob) continue;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = item.name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    saved += 1;
  }
  return saved;
}

/** Files for demoing an upload without having any at hand. */
export async function sampleFiles(): Promise<File[]> {
  const files = [new File([sampleDocument()], 'Perjanjian_Jasa.pdf', { type: 'application/pdf' })];
  const word = await sampleWord().catch(() => null);
  if (word) files.push(new File([word], 'Service_Agreement.docx', { type: DOCX }));
  return files;
}

const pad = (value: number) => String(value).padStart(2, '0');

/** dd/mm/yyyy HH:MM, as the app's date cells. */
export function formatDate(iso: string) {
  const date = new Date(iso);
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
