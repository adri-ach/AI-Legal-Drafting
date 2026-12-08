import { useDraftingLanguage } from './i18n';
import type { ClauseStyle, Locale } from './types';

/**
 * Copy for the modular-card editor (Figma "AI Legal Drafting - Draft Document Editor"):
 * the formatting toolbar, the module rail and its cards, the paper footer and the
 * collaboration card. Labels shared with the old preview stay in preview-i18n.
 */
const en = {
  autoSavedAt: (when: string) => `Auto-saved at ${when}`,
  download: 'Download',
  downloadWord: 'Word (.doc)',
  downloadPdf: 'PDF',
  // Formatting toolbar
  formatting: 'Formatting toolbar',
  undo: 'Undo',
  redo: 'Redo',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  zoom: (value: number) => `Zoom: ${value}%`,
  paragraphStyle: 'Paragraph style',
  styles: { p: 'Normal', heading: 'Heading', sub: 'Subheading' } satisfies Record<
    ClauseStyle,
    string
  >,
  fontSize: 'Font size',
  decreaseFont: 'Decrease font size',
  increaseFont: 'Increase font size',
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  strikethrough: 'Strikethrough',
  textColor: 'Font color',
  textColorPick: 'Choose font color',
  highlight: 'Text highlight color',
  highlightPick: 'Choose highlight color',
  alignment: 'Alignment',
  alignLeft: 'Left',
  alignCenter: 'Center',
  alignRight: 'Right',
  alignJustify: 'Justify',
  bulletList: 'Bullet list',
  numberedList: 'Numbered list',
  lineSpacing: 'Line spacing',
  // Module rail
  modules: 'Document modules',
  emeterai: 'e-Meterai',
  esign: 'e-Sign',
  assistant: 'AI Assistant',
  review: 'AI Review',
  questionnaire: 'Questionnaire',
  tools: 'Tools',
  // e-Meterai
  addEmeterai: 'Add e-Meterai',
  credits: (count: number) => `${count} Credit Remaining`,
  placeEmeterai: 'Place e-Meterai',
  noCredits: 'No e-Meterai credit left. Top up before placing a stamp.',
  topUp: 'Top up credit',
  notes: 'Notes:',
  emeteraiNotes: [
    'Ensure the meterai does not cover important information on the document.',
    'e-Meterai will be permanently applied and can’t be moved after stamping.',
  ],
  // e-Sign
  addEsign: 'Add e-Sign',
  placeEsign: 'Place e-Sign',
  esignNotes: [
    'Ensure the e-Sign (specimen) does not cover important information on the document.',
    'e-Sign will be permanently applied and can’t be moved after being placed.',
  ],
  publishFirst: 'The draft is published as a PDF first.',
  // Tools
  documentLanguage: 'Document language',
  // Paper footer
  clauseHint: 'Click a clause to see its source.',
  valueHint: 'Click a highlighted value to jump to the answer behind it.',
  answered: (answered: number, total: number) => `${answered}/${total} answered`,
  // Collaboration card
  tabCount: (label: string, count: number) => `${label} (${count})`,
  markAsDone: 'Mark as done',
  showCollaboration: 'Comments & changes',
  hideCollaboration: 'Hide comments & changes',
};

export type EditorCopy = typeof en;

const id: EditorCopy = {
  autoSavedAt: (when: string) => `Disimpan otomatis pada ${when}`,
  download: 'Unduh',
  downloadWord: 'Word (.doc)',
  downloadPdf: 'PDF',
  formatting: 'Toolbar format',
  undo: 'Urungkan',
  redo: 'Ulangi',
  zoomIn: 'Perbesar',
  zoomOut: 'Perkecil',
  zoom: (value) => `Zoom: ${value}%`,
  paragraphStyle: 'Gaya paragraf',
  styles: { p: 'Normal', heading: 'Judul', sub: 'Subjudul' },
  fontSize: 'Ukuran huruf',
  decreaseFont: 'Perkecil huruf',
  increaseFont: 'Perbesar huruf',
  bold: 'Tebal',
  italic: 'Miring',
  underline: 'Garis bawah',
  strikethrough: 'Coret',
  textColor: 'Warna huruf',
  textColorPick: 'Pilih warna huruf',
  highlight: 'Warna sorotan',
  highlightPick: 'Pilih warna sorotan',
  alignment: 'Perataan',
  alignLeft: 'Kiri',
  alignCenter: 'Tengah',
  alignRight: 'Kanan',
  alignJustify: 'Rata kanan-kiri',
  bulletList: 'Daftar poin',
  numberedList: 'Daftar bernomor',
  lineSpacing: 'Spasi baris',
  modules: 'Modul dokumen',
  emeterai: 'e-Meterai',
  esign: 'e-Sign',
  assistant: 'Asisten AI',
  review: 'Tinjauan AI',
  questionnaire: 'Kuesioner',
  tools: 'Alat',
  addEmeterai: 'Tambah e-Meterai',
  credits: (count) => `Sisa ${count} kredit`,
  placeEmeterai: 'Tempel e-Meterai',
  noCredits: 'Kredit e-Meterai habis. Isi ulang sebelum menempel meterai.',
  topUp: 'Isi ulang kredit',
  notes: 'Catatan:',
  emeteraiNotes: [
    'Pastikan meterai tidak menutupi informasi penting pada dokumen.',
    'e-Meterai ditempel permanen dan tidak bisa dipindah setelah dibubuhkan.',
  ],
  addEsign: 'Tambah e-Sign',
  placeEsign: 'Bubuhkan e-Sign',
  esignNotes: [
    'Pastikan e-Sign (spesimen) tidak menutupi informasi penting pada dokumen.',
    'e-Sign dibubuhkan permanen dan tidak bisa dipindah setelah ditempatkan.',
  ],
  publishFirst: 'Draf diterbitkan sebagai PDF terlebih dahulu.',
  documentLanguage: 'Bahasa dokumen',
  clauseHint: 'Klik klausul untuk melihat sumbernya.',
  valueHint: 'Klik nilai yang disorot untuk membuka jawaban di baliknya.',
  answered: (answered, total) => `${answered}/${total} terjawab`,
  tabCount: (label, count) => `${label} (${count})`,
  markAsDone: 'Tandai selesai',
  showCollaboration: 'Komentar & perubahan',
  hideCollaboration: 'Sembunyikan komentar & perubahan',
};

const messages: Record<Locale, EditorCopy> = { en, id };

export function useEditorCopy() {
  const { locale } = useDraftingLanguage();
  return { locale, copy: messages[locale] };
}
