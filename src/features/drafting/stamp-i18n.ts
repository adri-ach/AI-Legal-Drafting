import { useDraftingLanguage } from './i18n';
import type { Locale } from './types';

/**
 * Copy for node B — stamping the PDF with e-Meterai — and the mock Global Settings billing
 * page. Billing, top-up, notes and OTP dialogs reuse document-actions' own translations.
 */
const en = {
  pageTitle: 'Add e-Meterai',
  stepCheck: 'Check billing and quota',
  stepPlace: 'Place e-Meterai',
  stepConfirm: 'Confirm and verify OTP',
  checking: 'Checking billing info and e-Meterai quota…',
  billingReady: 'Billing info complete',
  billingMissing: 'Billing info missing',
  waitingBilling: 'Finish billing info in the Global Settings tab, then come back here.',
  checkAgain: 'Check again',
  remaining: (n: number) => `${n} e-Meterai remaining`,
  topUp: 'Top up',
  topUpDone: (n: number) => `${n} e-Meterai added to your quota`,
  paying: 'Processing payment…',
  addStamp: 'Add e-Meterai',
  addStampHint: 'Drag a stamp to move it, drag its corner to resize. Each stamp uses 1 e-Meterai.',
  stampsPlaced: (n: number) => (n === 1 ? '1 e-Meterai placed' : `${n} e-Meterai placed`),
  onPage: (n: number) => `Page ${n}`,
  noStamps: 'No e-Meterai placed yet.',
  notEnough: (missing: number) =>
    `You need ${missing} more e-Meterai for these stamps. Top up to continue.`,
  confirmStamp: 'Confirm stamp',
  confirmTitle: 'Confirm e-Meterai',
  confirmBody: (n: number) =>
    n === 1
      ? '1 e-Meterai will be applied and taken from your quota.'
      : `${n} e-Meterai will be applied and taken from your quota.`,
  back: 'Back',
  otpTitle: 'Verify e-Meterai',
  otpSubmit: 'Apply e-Meterai',
  stampedTitle: (n: number) => (n === 1 ? 'e-Meterai applied' : `${n} e-Meterai applied`),
  stampedBody: (name: string, left: number) => `${name} is stamped. ${left} e-Meterai remaining.`,
  backToDocuments: 'Back to documents',
  stampedLabel: 'e-Meterai',
  // Global Settings (mock, new tab)
  settingsTitle: 'Global Settings',
  billingTitle: 'Billing information',
  billingBody: 'Used for e-Meterai and e-Sign purchases across Achilles.',
  billingMethod: 'Billing method',
  billingMethods: ['Company invoice', 'Virtual account', 'Credit card'],
  npwp: 'Company NPWP',
  save: 'Save',
  saved: 'Saved. You can close this tab and go back to the e-Meterai page.',
};

export type StampCopy = typeof en;

const id: StampCopy = {
  pageTitle: 'Tambahkan e-Meterai',
  stepCheck: 'Periksa penagihan dan kuota',
  stepPlace: 'Tempatkan e-Meterai',
  stepConfirm: 'Konfirmasi dan verifikasi OTP',
  checking: 'Memeriksa info penagihan dan kuota e-Meterai…',
  billingReady: 'Info penagihan lengkap',
  billingMissing: 'Info penagihan belum ada',
  waitingBilling: 'Lengkapi info penagihan di tab Pengaturan Global, lalu kembali ke sini.',
  checkAgain: 'Periksa lagi',
  remaining: (n) => `Sisa ${n} e-Meterai`,
  topUp: 'Isi ulang',
  topUpDone: (n) => `${n} e-Meterai ditambahkan ke kuota Anda`,
  paying: 'Memproses pembayaran…',
  addStamp: 'Tambah e-Meterai',
  addStampHint:
    'Seret meterai untuk memindahkan, seret sudutnya untuk mengubah ukuran. Setiap meterai memakai 1 e-Meterai.',
  stampsPlaced: (n) => `${n} e-Meterai ditempatkan`,
  onPage: (n) => `Halaman ${n}`,
  noStamps: 'Belum ada e-Meterai yang ditempatkan.',
  notEnough: (missing) =>
    `Anda membutuhkan ${missing} e-Meterai lagi untuk meterai ini. Isi ulang untuk melanjutkan.`,
  confirmStamp: 'Konfirmasi meterai',
  confirmTitle: 'Konfirmasi e-Meterai',
  confirmBody: (n) => `${n} e-Meterai akan dibubuhkan dan dipotong dari kuota Anda.`,
  back: 'Kembali',
  otpTitle: 'Verifikasi e-Meterai',
  otpSubmit: 'Bubuhkan e-Meterai',
  stampedTitle: (n) => `${n} e-Meterai dibubuhkan`,
  stampedBody: (name, left) => `${name} sudah bermeterai. Sisa ${left} e-Meterai.`,
  backToDocuments: 'Kembali ke dokumen',
  stampedLabel: 'e-Meterai',
  settingsTitle: 'Pengaturan Global',
  billingTitle: 'Informasi penagihan',
  billingBody: 'Digunakan untuk pembelian e-Meterai dan e-Sign di seluruh Achilles.',
  billingMethod: 'Metode penagihan',
  billingMethods: ['Faktur perusahaan', 'Virtual account', 'Kartu kredit'],
  npwp: 'NPWP perusahaan',
  save: 'Simpan',
  saved: 'Tersimpan. Anda dapat menutup tab ini dan kembali ke halaman e-Meterai.',
};

const messages: Record<Locale, StampCopy> = { en, id };

export function useStampCopy() {
  const { locale } = useDraftingLanguage();
  return { locale, copy: messages[locale] };
}
