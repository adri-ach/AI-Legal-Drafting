import { UNDECIDED, type Text } from '../types';
import { durationMonths } from '../utils';

/**
 * Mock of "AI model reviews the draft": each rule rewrites the clauses that contain `token`,
 * either by swapping that value for the one `answers` would give, or by adding `append`.
 */
export interface ReviewRule {
  id: string;
  token: string;
  /** Limit to these templates; omitted = every template that has the token. */
  templateIds?: string[];
  when?: (answers: Record<string, string>) => boolean;
  reason: Text;
  answers?: Record<string, string>;
  append?: Text;
}

export const REVIEW_RULES: ReviewRule[] = [
  {
    id: 'liability-cap',
    token: 'liability',
    when: (answers) => answers.liability === 'unlimited' || answers.liability === UNDECIDED,
    answers: { liability: 'cap12' },
    reason: {
      en: 'Liability is unlimited or not decided. A cap of 12 months of fees matches the internal guideline.',
      id: 'Tanggung jawab tidak terbatas atau belum diputuskan. Batas biaya 12 bulan sesuai pedoman internal.',
    },
  },
  {
    id: 'payment-milestones',
    token: 'payment',
    when: (answers) => answers.payment === 'upfront' && durationMonths(answers.duration) >= 12,
    answers: { payment: 'milestones' },
    reason: {
      en: 'Full upfront payment on a contract of a year or more. Paying by milestones spreads the risk.',
      id: 'Pembayaran penuh di muka untuk kontrak satu tahun atau lebih. Pembayaran per tahapan membagi risiko.',
    },
  },
  {
    id: 'services-annex',
    token: 'services',
    reason: {
      en: 'The scope is one line. Pointing to a detailed annex helps avoid disputes about what is included.',
      id: 'Ruang lingkup hanya satu baris. Merujuk ke lampiran rinci membantu mencegah sengketa tentang cakupan.',
    },
    append: {
      en: 'Details of the services are set out in Annex 1, which forms an integral part of this Agreement.',
      id: 'Rincian jasa dijabarkan dalam Lampiran 1 yang merupakan bagian tidak terpisahkan dari Perjanjian ini.',
    },
  },
  {
    id: 'late-payment',
    token: 'fee',
    reason: {
      en: 'There is no consequence for late payment.',
      id: 'Belum ada konsekuensi atas keterlambatan pembayaran.',
    },
    append: {
      en: 'Late payment incurs a penalty of 0.1% of the outstanding amount per day, up to 5%.',
      id: 'Keterlambatan pembayaran dikenakan denda 0,1% dari jumlah terutang per hari, paling banyak 5%.',
    },
  },
  {
    id: 'termination-fees',
    token: 'terminationNotice',
    reason: {
      en: 'Early termination does not say what happens to work already done.',
      id: 'Pengakhiran lebih awal belum mengatur pekerjaan yang sudah dilakukan.',
    },
    append: {
      en: 'Termination does not release the Client from paying for work completed up to the termination date.',
      id: 'Pengakhiran tidak membebaskan Klien dari kewajiban membayar pekerjaan yang telah diselesaikan hingga tanggal pengakhiran.',
    },
  },
  {
    id: 'nda-return',
    token: 'duration',
    templateIds: ['tpl-nda-mutual'],
    reason: {
      en: 'The NDA does not say what happens to confidential information when it ends.',
      id: 'Perjanjian belum mengatur informasi rahasia saat perjanjian berakhir.',
    },
    append: {
      en: 'When this Agreement ends, each Party returns or destroys the other Party’s confidential information.',
      id: 'Saat Perjanjian ini berakhir, masing-masing Pihak mengembalikan atau memusnahkan informasi rahasia Pihak lainnya.',
    },
  },
];
