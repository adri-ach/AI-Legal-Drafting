import { jsPDF } from 'jspdf';

const SECTIONS = [
  {
    id: 'Kontrak Perusahaan dengan Anda',
    en: 'Company contract with Customer',
    clauses: [
      [
        'Ketentuan Berlangganan berlaku untuk, dan merupakan bagian dari Perjanjian.',
        'The Subscription Terms apply to, and form part of, the Agreement.',
      ],
      [
        'Perjanjian adalah seluruh perjanjian antara Pelanggan dan Perusahaan sehubungan dengan pokok permasalahannya.',
        'The Agreement is the entire agreement between Customer and the Company in relation to its subject matter.',
      ],
    ],
  },
  {
    id: 'Layanan Perusahaan',
    en: 'Company Services',
    clauses: [
      [
        'Deskripsi dan ilustrasi di Situs Perusahaan diterbitkan hanya untuk memberikan gambaran Layanan yang dijelaskan di dalamnya. Hal-hal tersebut tidak menjadi bagian Perjanjian.',
        'Descriptions and illustrations on the Company website are published for the sole purpose of giving an approximate idea of the Services. They do not form part of the Agreement.',
      ],
    ],
  },
];

/** A two-column bilingual sample, standing in for the uploaded agreement. */
export function sampleDocument(): Blob {
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  const width = 230;
  const columns = [50, 316];
  pdf.setFont('helvetica', 'bold').setFontSize(11);
  pdf.text('BAGIAN II: SYARAT BERLANGGANAN', 297, 90, { align: 'center' });
  pdf.text('SECTION II: SUBSCRIPTION TERMS', 297, 114, { align: 'center' });
  let y = 160;
  SECTIONS.forEach((section, index) => {
    pdf.setFont('helvetica', 'bold').setFontSize(10);
    pdf.text(`${index + 1}.  ${section.id}`, columns[0], y);
    pdf.text(`${index + 1}.  ${section.en}`, columns[1], y);
    y += 22;
    pdf.setFont('helvetica', 'normal').setFontSize(10);
    section.clauses.forEach((clause, line) => {
      const wrapped = clause.map((text) => pdf.splitTextToSize(text, width - 22) as string[]);
      wrapped.forEach((rows, column) => {
        pdf.text(`${index + 1}.${line + 1}`, columns[column], y);
        pdf.text(rows, columns[column] + 22, y, { lineHeightFactor: 1.4 });
      });
      y += Math.max(...wrapped.map((rows) => rows.length)) * 14 + 16;
    });
    y += 8;
  });
  return pdf.output('blob');
}
