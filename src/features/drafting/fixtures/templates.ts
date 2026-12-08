import type { Question, Template } from '../types';
import { GOVERNING_LAWS } from './doc-types';

/**
 * Mock templates. Clause text uses `{{token}}` for values (question keys, or the company /
 * party facts resolved in `document.ts`) and `**…**` for bold runs.
 */

const counterparty: Question = {
  key: 'counterparty',
  section: 'parties',
  kind: 'party',
  tier: 'essential',
  label: {
    en: 'Choose Your Counterpart (Business Partner)',
    id: 'Pilih Pihak Lawan (Mitra Bisnis)',
  },
};

/**
 * Service Agreement: one question per `{{placeholder}}`, in document order by section. The
 * template page's Template Fields and the draft's Questionnaire both list exactly these items. Your company and the client are dataset blocks: one
 * question each, filled from the company profile or a business partner.
 */
const serviceQuestions: Question[] = [
  {
    key: 'companyDetails',
    section: 'company-details',
    kind: 'company',
    tier: 'essential',
    label: { en: 'Your company details', id: 'Detail perusahaan Anda' },
  },

  {
    key: 'docRef',
    section: 'document',
    kind: 'text',
    tier: 'optional',
    bind: { source: 'company', field: 'docRef' },
    label: {
      en: 'What is the document number?',
      id: 'Berapa nomor dokumennya?',
    },
    placeholder: { en: 'e.g. 001/SA/XII/2026', id: 'mis. 001/SA/XII/2026' },
  },
  {
    key: 'signatureDate',
    section: 'document',
    kind: 'date',
    tier: 'essential',
    label: {
      en: 'When is the signature date?',
      id: 'Kapan tanggal penandatanganan?',
    },
  },
  {
    key: 'signingPlace',
    section: 'document',
    kind: 'text',
    tier: 'essential',
    bind: { source: 'company', field: 'signingPlace' },
    label: {
      en: 'Where will it be signed?',
      id: 'Di mana akan ditandatangani?',
    },
    placeholder: { en: 'e.g. Jakarta', id: 'mis. Jakarta' },
  },
  { ...counterparty, section: 'client', label: { en: 'Client', id: 'Klien' } },

  {
    key: 'services',
    section: 'scope',
    kind: 'textarea',
    tier: 'essential',
    label: {
      en: 'What services will be provided?',
      id: 'Jasa apa yang akan diberikan?',
    },
    placeholder: {
      en: 'Describe the services in a sentence',
      id: 'Jelaskan jasa dalam satu kalimat',
    },
    suggestions: [
      { en: 'Legal documentation services', id: 'Jasa dokumentasi hukum' },
      {
        en: 'Software development services',
        id: 'Jasa pengembangan perangkat lunak',
      },
      { en: 'Consulting & advisory', id: 'Konsultasi & penasihat' },
      { en: 'Marketing support', id: 'Dukungan pemasaran' },
    ],
  },
  {
    key: 'location',
    section: 'scope',
    kind: 'options',
    allowOther: true,
    tier: 'essential',
    label: {
      en: 'Where will the services be performed?',
      id: 'Di mana jasa akan dilaksanakan?',
    },
    options: [
      {
        value: 'onsite',
        icon: 'building',
        label: { en: 'On-site at client', id: 'Di lokasi klien' },
        desc: { en: 'At the client address', id: 'Di alamat klien' },
        doc: { en: "at the Client's premises", id: 'di lokasi Klien' },
      },
      {
        value: 'remote',
        icon: 'laptop',
        label: { en: 'Remote', id: 'Jarak jauh' },
        desc: { en: 'Delivered online', id: 'Diberikan secara daring' },
        doc: { en: 'remotely', id: 'secara jarak jauh' },
      },
      {
        value: 'hybrid',
        icon: 'hybrid',
        label: { en: 'Hybrid', id: 'Hybrid' },
        desc: { en: 'A mix of both', id: 'Gabungan keduanya' },
        doc: {
          en: "on a hybrid basis, through remote meetings and on-site work at the Client's premises when needed",
          id: 'secara hybrid, melalui pertemuan jarak jauh dan kegiatan di lokasi Klien apabila diperlukan',
        },
      },
    ],
  },
  {
    key: 'fee',
    section: 'fees',
    kind: 'money',
    tier: 'essential',
    label: { en: 'What is the total fee?', id: 'Berapa total biaya jasa?' },
  },
  {
    key: 'taxHandling',
    section: 'fees',
    kind: 'options',
    tier: 'essential',
    bind: { source: 'company', field: 'taxHandling' },
    label: {
      en: 'Does the fee include VAT?',
      id: 'Apakah biaya sudah termasuk PPN?',
    },
    allowOther: true,
    options: [
      {
        value: 'exclusive of VAT',
        label: { en: 'Excludes VAT', id: 'Belum termasuk PPN' },
        doc: { en: 'exclusive of VAT', id: 'belum termasuk PPN' },
      },
      {
        value: 'inclusive of VAT',
        label: { en: 'Includes VAT', id: 'Sudah termasuk PPN' },
        doc: { en: 'inclusive of VAT', id: 'sudah termasuk PPN' },
      },
    ],
  },
  {
    key: 'payment',
    section: 'fees',
    kind: 'options',
    tier: 'essential',
    label: {
      en: 'How will payment be made?',
      id: 'Bagaimana pembayaran dilakukan?',
    },
    allowOther: true,
    options: [
      {
        value: 'upfront',
        label: { en: 'Upfront', id: 'Di muka' },
        doc: {
          en: 'upfront, before work begins',
          id: 'di muka sebelum pekerjaan dimulai',
        },
      },
      {
        value: 'delivery',
        label: { en: 'On delivery', id: 'Saat penyerahan' },
        doc: {
          en: 'on delivery of the work',
          id: 'pada saat penyerahan hasil pekerjaan',
        },
      },
      {
        value: 'milestones',
        label: { en: 'By milestones', id: 'Per tahapan' },
        doc: {
          en: 'by agreed milestones',
          id: 'berdasarkan tahapan pekerjaan yang disepakati',
        },
      },
    ],
  },
  {
    key: 'startDate',
    section: 'fees',
    kind: 'date',
    tier: 'essential',
    label: {
      en: 'When does the contract start?',
      id: 'Kapan kontrak dimulai?',
    },
  },
  {
    key: 'duration',
    section: 'fees',
    kind: 'duration',
    tier: 'essential',
    label: { en: 'How long does it run?', id: 'Berapa lama jangka waktunya?' },
  },
  {
    key: 'liability',
    section: 'risk',
    kind: 'options',
    allowOther: true,
    tier: 'essential',
    label: {
      en: 'How high should the liability cap be?',
      id: 'Berapa batas tanggung jawab yang diinginkan?',
    },
    options: [
      {
        value: 'cap12',
        icon: 'scale',
        label: { en: '12 months of fee', id: 'Biaya 12 bulan' },
        desc: {
          en: 'Matches the internal guideline',
          id: 'Sesuai pedoman internal',
        },
        doc: {
          en: 'the total fees payable for 12 (twelve) months',
          id: 'sebesar total biaya jasa untuk 12 (dua belas) bulan',
        },
      },
      {
        value: 'cap24',
        icon: 'plus',
        label: { en: '24 months of fee', id: 'Biaya 24 bulan' },
        desc: {
          en: 'Needs an exception note',
          id: 'Memerlukan catatan pengecualian',
        },
        doc: {
          en: 'the total fees payable for 24 (twenty-four) months',
          id: 'sebesar total biaya jasa untuk 24 (dua puluh empat) bulan',
        },
      },
      {
        value: 'unlimited',
        icon: 'alert',
        label: { en: 'Unlimited', id: 'Tidak terbatas' },
        desc: {
          en: 'Highest risk for both sides',
          id: 'Risiko tertinggi bagi kedua pihak',
        },
        doc: { en: 'unlimited', id: 'tidak terbatas' },
      },
    ],
  },
  {
    key: 'terminationNotice',
    section: 'termination',
    kind: 'duration',
    legacyUnit: 'day',
    tier: 'optional',
    label: {
      en: 'How much notice is needed to terminate?',
      id: 'Berapa lama pemberitahuan untuk pengakhiran?',
    },
    standard: { en: '30 (thirty) days', id: '30 (tiga puluh) hari' },
  },
  {
    key: 'confidentialityTerm',
    section: 'termination',
    kind: 'duration',
    durationUnits: ['day', 'week', 'month', 'year'],
    legacyUnit: 'year',
    tier: 'optional',
    label: {
      en: 'How long does confidentiality last after the contract ends?',
      id: 'Berapa lama kerahasiaan berlaku setelah kontrak berakhir?',
    },
    standard: { en: '2 (two) years', id: '2 (dua) tahun' },
  },
  {
    key: 'governingLaw',
    section: 'law',
    kind: 'options',
    allowOther: true,
    tier: 'essential',
    bind: { source: 'company', field: 'governingLaw' },
    label: {
      en: 'Which law governs the contract?',
      id: 'Hukum apa yang mengatur kontrak?',
    },
    options: GOVERNING_LAWS.map((law) => ({
      value: law,
      label: { en: law, id: law },
    })),
  },
  {
    key: 'disputeForum',
    section: 'law',
    kind: 'options',
    allowOther: true,
    tier: 'optional',
    label: {
      en: 'How should disputes be resolved?',
      id: 'Bagaimana sengketa diselesaikan?',
    },
    standard: {
      en: 'the competent District Court',
      id: 'Pengadilan Negeri yang berwenang',
    },
    options: [
      {
        value: 'court',
        icon: 'building',
        label: { en: 'District court', id: 'Pengadilan negeri' },
        desc: { en: 'Public', id: 'Terbuka' },
        doc: { en: 'the District Court', id: 'Pengadilan Negeri' },
      },
      {
        value: 'arbitration',
        icon: 'scale',
        label: { en: 'Arbitration (BANI)', id: 'Arbitrase (BANI)' },
        desc: {
          en: 'Private, final and binding',
          id: 'Tertutup, final dan mengikat',
        },
        doc: { en: 'BANI arbitration', id: 'arbitrase BANI' },
      },
    ],
  },
  {
    key: 'courtLocation',
    section: 'law',
    kind: 'text',
    tier: 'essential',
    bind: { source: 'company', field: 'courtLocation' },
    label: {
      en: 'In which city are disputes settled?',
      id: 'Di kota mana sengketa diselesaikan?',
    },
    placeholder: { en: 'e.g. Jakarta', id: 'mis. Jakarta' },
  },
];

const PARTY_BLOCKS: Template['blocks'] = [
  {
    type: 'heading',
    id: 'PASAL 1. IDENTITAS DAN KEWENANGAN PARA PIHAK',
    en: 'ARTICLE 1. IDENTITY AND AUTHORITY OF THE PARTIES',
  },
  { type: 'sub', id: '1.1. Penyedia Jasa', en: '1.1. Service Provider' },
  {
    type: 'p',
    conflict: 'company',
    id: '{{companyName}}, suatu perseroan yang berkedudukan di {{companyAddress}}, dengan NPWP **{{companyNpwp}}**, dalam hal ini diwakili secara sah oleh **{{companySignatory}}** dalam kapasitasnya sebagai **{{companySignatoryTitle}}**, selanjutnya disebut **"Penyedia Jasa"**.',
    en: '{{companyName}}, a company domiciled at {{companyAddress}}, with tax ID (NPWP) **{{companyNpwp}}**, duly represented by **{{companySignatory}}** in the capacity of **{{companySignatoryTitle}}**, hereinafter the **"Service Provider"**.',
  },
  { type: 'sub', id: '1.2. Klien', en: '1.2. Client' },
  {
    type: 'p',
    repeat: 'parties',
    conflict: 'party',
    id: '{{partyName}}, suatu perseroan yang berkedudukan di {{partyAddress}}, dengan NPWP **{{partyNpwp}}**, dalam hal ini diwakili secara sah oleh **{{partySignatory}}** dalam kapasitasnya sebagai **{{partySignatoryTitle}}**, selanjutnya disebut **"Klien"**.',
    en: '{{partyName}}, a company domiciled at {{partyAddress}}, with tax ID (NPWP) **{{partyNpwp}}**, duly represented by **{{partySignatory}}** in the capacity of **{{partySignatoryTitle}}**, hereinafter the **"Client"**.',
  },
  { type: 'sub', id: '1.3. Kewenangan', en: '1.3. Authority' },
  {
    type: 'p',
    id: 'Masing-masing wakil menyatakan bahwa dirinya memiliki kewenangan yang diperlukan untuk menandatangani dan melaksanakan Perjanjian ini atas nama Pihak yang diwakilinya.',
    en: 'Each representative declares that they hold the authority required to sign and perform this Agreement on behalf of the Party they represent.',
  },
];

const serviceAgreement: Template = {
  id: 'tpl-service-standard',
  docTypeId: 'service_agreement',
  name: { en: 'Service Agreement — Standard', id: 'Perjanjian Jasa — Standar' },
  description: {
    en: 'General services contract with fee, term and liability cap.',
    id: 'Kontrak jasa umum dengan biaya, jangka waktu, dan batas tanggung jawab.',
  },
  source: 'company',
  updatedAt: '2026-09-14',
  sections: [
    {
      id: 'company-details',
      title: { en: 'Your company details', id: 'Detail perusahaan Anda' },
    },
    { id: 'document', title: { en: 'Document details', id: 'Detail dokumen' } },
    { id: 'client', title: { en: 'Client', id: 'Klien' } },
    {
      id: 'scope',
      title: { en: 'Services & responsibilities', id: 'Jasa & tanggung jawab' },
    },
    {
      id: 'fees',
      title: {
        en: 'Fees, taxes & duration',
        id: 'Biaya, pajak & jangka waktu',
      },
    },
    { id: 'risk', title: { en: 'Liability', id: 'Tanggung jawab' } },
    {
      id: 'termination',
      title: {
        en: 'Termination & confidentiality',
        id: 'Pengakhiran & kerahasiaan',
      },
    },
    { id: 'law', title: { en: 'Law & disputes', id: 'Hukum & sengketa' } },
  ],
  questions: serviceQuestions,
  blocks: [
    { type: 'title', id: 'PERJANJIAN JASA', en: 'SERVICE AGREEMENT' },
    { type: 'center', id: 'Nomor: {{docRef}}', en: 'Number: {{docRef}}' },
    {
      type: 'center',
      id: 'Tanggal: {{signatureDate}}',
      en: 'Date: {{signatureDate}}',
    },
    {
      type: 'p',
      id: 'Perjanjian Jasa ini (**"Perjanjian"**) dibuat pada tanggal {{signatureDate}} oleh dan antara {{companyName}} sebagai Penyedia Jasa dan {{partyName}} sebagai Klien. Penyedia Jasa dan Klien selanjutnya secara bersama-sama disebut **"Para Pihak"** dan masing-masing disebut **"Pihak"**.',
      en: 'This Service Agreement (the **"Agreement"**) is made on {{signatureDate}} by and between {{companyName}} as Service Provider and {{partyName}} as Client. The Service Provider and the Client are together the **"Parties"** and each a **"Party"**.',
    },
    ...PARTY_BLOCKS,
    {
      type: 'heading',
      id: 'PASAL 2. RUANG LINGKUP JASA',
      en: 'ARTICLE 2. SCOPE OF SERVICES',
    },
    {
      type: 'p',
      id: '2.1. Penyedia Jasa akan memberikan jasa berikut kepada Klien: **{{services}}**.',
      en: '2.1. The Service Provider will provide the following services to the Client: **{{services}}**.',
    },
    {
      type: 'p',
      id: '2.2. Pekerjaan akan dilakukan {{location}}.',
      en: '2.2. The work will be performed {{location}}.',
    },
    {
      type: 'p',
      id: '2.3. Setiap perubahan material atas ruang lingkup, hasil pekerjaan, atau jadwal harus disetujui secara tertulis oleh Para Pihak dan dapat mengakibatkan penyesuaian biaya serta waktu penyelesaian.',
      en: '2.3. Any material change to the scope, deliverables or schedule must be agreed in writing by the Parties and may lead to an adjustment of fees and completion time.',
    },
    {
      type: 'heading',
      id: 'PASAL 3. BIAYA DAN PEMBAYARAN',
      en: 'ARTICLE 3. FEES AND PAYMENT',
    },
    {
      type: 'p',
      id: '3.1. Klien akan membayar biaya jasa sebesar **{{fee}}** ({{taxHandling}}).',
      en: '3.1. The Client will pay a service fee of **{{fee}}** ({{taxHandling}}).',
    },
    {
      type: 'p',
      id: '3.2. Pembayaran dilakukan {{payment}}.',
      en: '3.2. Payment is made {{payment}}.',
    },
    { type: 'heading', id: 'PASAL 4. JANGKA WAKTU', en: 'ARTICLE 4. TERM' },
    {
      type: 'p',
      id: '4.1. Perjanjian ini berlaku sejak {{startDate}} untuk jangka waktu {{duration}}.',
      en: '4.1. This Agreement is effective from {{startDate}} for a term of {{duration}}.',
    },
    {
      type: 'p',
      id: '4.2. Masing-masing Pihak dapat mengakhiri Perjanjian ini dengan pemberitahuan tertulis {{terminationNotice}} sebelumnya.',
      en: '4.2. Either Party may terminate this Agreement by giving {{terminationNotice}} prior written notice.',
    },
    {
      type: 'heading',
      id: 'PASAL 5. BATAS TANGGUNG JAWAB',
      en: 'ARTICLE 5. LIMITATION OF LIABILITY',
    },
    {
      type: 'p',
      id: '5.1. Batas tanggung jawab masing-masing Pihak berdasarkan Perjanjian ini adalah {{liability}}.',
      en: "5.1. Each Party's liability under this Agreement is limited to {{liability}}.",
    },
    {
      type: 'heading',
      id: 'PASAL 6. KERAHASIAAN',
      en: 'ARTICLE 6. CONFIDENTIALITY',
    },
    {
      type: 'p',
      id: '6.1. Kewajiban kerahasiaan berlaku selama {{confidentialityTerm}} setelah berakhirnya Perjanjian ini.',
      en: '6.1. Confidentiality obligations survive for {{confidentialityTerm}} after this Agreement ends.',
    },
    {
      type: 'heading',
      id: 'PASAL 7. HUKUM DAN PENYELESAIAN SENGKETA',
      en: 'ARTICLE 7. GOVERNING LAW AND DISPUTES',
    },
    {
      type: 'p',
      id: '7.1. Perjanjian ini tunduk pada hukum {{governingLaw}}. Setiap sengketa diselesaikan melalui {{disputeForum}} di {{courtLocation}}.',
      en: '7.1. This Agreement is governed by the laws of {{governingLaw}}. Any dispute is resolved through {{disputeForum}} in {{courtLocation}}.',
    },
    {
      type: 'p',
      id: 'Ditandatangani di {{signingPlace}} pada tanggal {{signatureDate}}.',
      en: 'Signed in {{signingPlace}} on {{signatureDate}}.',
    },
  ],
};

const nda: Template = {
  id: 'tpl-nda-mutual',
  docTypeId: 'nda',
  name: { en: 'Mutual NDA', id: 'Perjanjian Kerahasiaan Timbal Balik' },
  description: {
    en: 'Two-way confidentiality for early-stage discussions.',
    id: 'Kerahasiaan dua arah untuk diskusi tahap awal.',
  },
  source: 'standard',
  updatedAt: '2026-08-02',
  sections: [
    { id: 'parties', title: { en: 'Parties', id: 'Para pihak' } },
    {
      id: 'scope',
      title: { en: 'Purpose & term', id: 'Tujuan & jangka waktu' },
    },
  ],
  questions: [
    counterparty,
    {
      key: 'purpose',
      section: 'scope',
      kind: 'textarea',
      tier: 'essential',
      label: {
        en: 'Why is information being shared?',
        id: 'Untuk apa informasi dibagikan?',
      },
      placeholder: { en: 'Describe the purpose', id: 'Jelaskan tujuannya' },
      suggestions: [
        {
          en: 'Evaluating a potential partnership',
          id: 'Evaluasi potensi kemitraan',
        },
        {
          en: 'Due diligence for an investment',
          id: 'Uji tuntas untuk investasi',
        },
      ],
    },
    {
      key: 'startDate',
      section: 'scope',
      kind: 'date',
      tier: 'essential',
      label: { en: 'When does the NDA start?', id: 'Kapan NDA mulai berlaku?' },
    },
    {
      key: 'duration',
      section: 'scope',
      kind: 'chips',
      tier: 'essential',
      label: { en: 'How long does it last?', id: 'Berapa lama berlakunya?' },
      options: [1, 2, 3].map((years) => ({
        value: String(years),
        label: {
          en: `${years} year${years > 1 ? 's' : ''}`,
          id: `${years} tahun`,
        },
      })),
    },
  ],
  blocks: [
    {
      type: 'title',
      id: 'PERJANJIAN KERAHASIAAN',
      en: 'NON-DISCLOSURE AGREEMENT',
    },
    { type: 'center', id: 'Nomor: {{docRef}}', en: 'Number: {{docRef}}' },
    {
      type: 'p',
      id: 'Perjanjian ini dibuat pada tanggal {{startDate}} antara {{companyName}} dan {{partyName}} untuk keperluan **{{purpose}}**.',
      en: 'This Agreement is made on {{startDate}} between {{companyName}} and {{partyName}} for the purpose of **{{purpose}}**.',
    },
    ...PARTY_BLOCKS,
    { type: 'heading', id: 'PASAL 2. JANGKA WAKTU', en: 'ARTICLE 2. TERM' },
    {
      type: 'p',
      id: 'Kewajiban kerahasiaan berlaku selama {{duration}} sejak {{startDate}}.',
      en: 'The confidentiality obligations last for {{duration}} from {{startDate}}.',
    },
  ],
};

export const TEMPLATES: Template[] = [serviceAgreement, nda];

export const findTemplate = (id: string | undefined): Template | undefined =>
  TEMPLATES.find((template) => template.id === id);
