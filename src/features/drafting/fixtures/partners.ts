import type { CompanyFacts, Party } from '../types';

export type Partner = Omit<Party, 'id' | 'partnerId'> & { id: string };

/**
 * Mock business-partner directory. Oracle shares the company NPWP on purpose — it drives
 * the "Data conflicts" callout shown in the Figma draft state.
 */
export const PARTNERS: Partner[] = [
  {
    id: 'oracle',
    name: 'Oracle, Inc.',
    npwp: '47.176.130.4-000.000',
    address: 'Maple Heights, Suite 302, 45th Avenue, Downtown Springfield, Indonesia',
    signatory: 'Ajeng Setiabudi',
    signatoryTitle: 'Legal Manager',
  },
  {
    id: 'nusantara-digital',
    name: 'PT Nusantara Digital Solusi',
    npwp: '02.415.778.9-031.000',
    address: 'Menara Kuningan Lt. 12, Jl. H.R. Rasuna Said Kav. 5, Jakarta Selatan',
    signatory: 'Rizky Pratama',
    signatoryTitle: 'Direktur Utama',
  },
  {
    id: 'mitra-logistik',
    name: 'PT Mitra Logistik Jaya',
    npwp: '03.218.664.1-415.000',
    address: 'Kawasan Industri Pulogadung Blok C/7, Jakarta Timur',
    signatory: 'Sari Wulandari',
    signatoryTitle: 'Direktur',
  },
  {
    id: 'sinar-kreatif',
    name: 'CV Sinar Kreatif',
    npwp: '81.552.903.6-608.000',
    address: 'Jl. Dago No. 118, Bandung',
    signatory: 'Yoga Ramadhan',
    signatoryTitle: 'Pemilik',
  },
];

/** Fallback for the drafting company when the shell has not provided an active company. */
export const DEFAULT_COMPANY: CompanyFacts = {
  businessName: 'Amazon Web Services, Inc.',
  npwp: '47.176.130.4-000.000',
  address: 'Equity Tower, Lantai 49, SCBD Lot 9, Jl. Jend. Sudirman, Jakarta Selatan, Indonesia',
  signatory: 'Budi Santoso',
  signatoryTitle: 'Director',
  docRef: '',
  signingPlace: 'Jakarta',
  taxHandling: 'exclusive of VAT',
  courtLocation: 'Jakarta',
  governingLaw: 'Indonesia',
};
