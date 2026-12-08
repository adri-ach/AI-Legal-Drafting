import type { DocTypeGroup } from '../types';

/** Mock of document-automation's `docTypesApi.list` response. */
export const DOC_TYPE_GROUPS: DocTypeGroup[] = [
  {
    categoryCode: 'agreement',
    categoryLabel: { en: 'Agreements', id: 'Perjanjian' },
    categoryDescription: { en: '', id: '' },
    docTypes: [
      { id: 'service_agreement', label: { en: 'Service agreement', id: 'Perjanjian jasa' } },
    ],
  },
  {
    categoryCode: 'contract',
    categoryLabel: { en: 'Contract', id: 'Kontrak' },
    categoryDescription: {
      en: 'An agreement between your company and one or more parties.',
      id: 'Perjanjian antara perusahaan Anda dan satu pihak atau lebih.',
    },
    docTypes: [
      {
        id: 'nda',
        label: { en: 'Confidentiality Agreement (NDA)', id: 'Perjanjian Kerahasiaan (NDA)' },
      },
      { id: 'sale_agreement', label: { en: 'Sale Agreement', id: 'Perjanjian Jual Beli' } },
    ],
  },
  {
    categoryCode: 'company',
    categoryLabel: { en: 'Company documents', id: 'Dokumen perusahaan' },
    categoryDescription: {
      en: 'Corporate decisions and records for internal governance.',
      id: 'Keputusan dan catatan korporasi untuk tata kelola internal.',
    },
    docTypes: [
      {
        id: 'agms_circular_resolution',
        label: { en: 'AGMS Circular Resolution', id: 'Keputusan Sirkuler RUPS' },
      },
      { id: 'bod_resolution', label: { en: 'BOD Resolution', id: 'Keputusan Direksi' } },
      { id: 'power_of_attorney', label: { en: 'Power of Attorney', id: 'Surat Kuasa' } },
    ],
  },
];

export const GOVERNING_LAWS = ['Indonesia', 'Singapore'];
