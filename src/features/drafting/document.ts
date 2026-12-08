import type {
  CompanyFacts,
  Draft,
  EditableCompanyField,
  Locale,
  Party,
  Template,
  Text,
} from './types';
import { UNDECIDED } from './types';
import { fmtDate, fmtDuration, fmtMoney, otherText } from './utils';

/**
 * Resolves `{{token}}`s in template clauses to the value shown in the preview, and to the
 * DOM id of the input behind it (`q-<question>` or `cf-<company field>`) for click-to-jump.
 */

export type TokenState = 'value' | 'standard' | 'undecided' | 'empty';

export interface ResolvedToken {
  state: TokenState;
  text: string;
  /** DOM id of the question or company field that controls this value. */
  target: string;
}

export const questionTarget = (key: string) => `q-${key}`;
export const companyTarget = (field: EditableCompanyField) => `cf-${field}`;

/** Placeholder labels for unanswered values, in the document's language. */
export const TOKEN_LABELS: Record<string, Text> = {
  services: { en: 'services', id: 'jasa' },
  location: { en: 'place of work', id: 'lokasi pekerjaan' },
  fee: { en: 'fee', id: 'biaya' },
  startDate: { en: 'start date', id: 'tanggal mulai' },
  signatureDate: { en: 'signature date', id: 'tanggal penandatanganan' },
  duration: { en: 'term', id: 'jangka waktu' },
  payment: { en: 'payment terms', id: 'cara pembayaran' },
  liability: { en: 'liability cap', id: 'batas tanggung jawab' },
  purpose: { en: 'purpose', id: 'tujuan' },
  companyName: { en: 'company name', id: 'nama perusahaan' },
  companyAddress: { en: 'company address', id: 'alamat perusahaan' },
  companyNpwp: { en: 'company NPWP', id: 'NPWP perusahaan' },
  companySignatory: { en: 'representative', id: 'perwakilan' },
  companySignatoryTitle: { en: 'title', id: 'jabatan' },
  partyName: { en: 'client name', id: 'nama klien' },
  partyAddress: { en: 'client address', id: 'alamat klien' },
  partyNpwp: { en: 'client NPWP', id: 'NPWP klien' },
  partySignatory: { en: 'client representative', id: 'perwakilan klien' },
  partySignatoryTitle: { en: 'title', id: 'jabatan' },
  docRef: { en: 'document number', id: 'nomor dokumen' },
  signingPlace: { en: 'signing place', id: 'tempat penandatanganan' },
  taxHandling: { en: 'tax handling', id: 'perlakuan pajak' },
  courtLocation: { en: 'court location', id: 'lokasi pengadilan' },
  governingLaw: { en: 'governing law', id: 'hukum yang berlaku' },
};

const COMPANY_TOKENS: Record<string, [keyof CompanyFacts, EditableCompanyField]> = {
  companyName: ['businessName', 'businessName'],
  companyAddress: ['address', 'businessName'],
  companyNpwp: ['npwp', 'businessName'],
  companySignatory: ['signatory', 'businessName'],
  companySignatoryTitle: ['signatoryTitle', 'businessName'],
  docRef: ['docRef', 'docRef'],
  signingPlace: ['signingPlace', 'signingPlace'],
  taxHandling: ['taxHandling', 'taxHandling'],
  courtLocation: ['courtLocation', 'courtLocation'],
  governingLaw: ['governingLaw', 'governingLaw'],
};

const PARTY_TOKENS: Record<string, keyof Party> = {
  partyName: 'name',
  partyAddress: 'address',
  partyNpwp: 'npwp',
  partySignatory: 'signatory',
  partySignatoryTitle: 'signatoryTitle',
};

export interface TokenContext {
  template: Template;
  draft: Pick<Draft, 'answers' | 'parties' | 'company'>;
  lang: Locale;
  /** The party a repeated clause describes; defaults to the first counterparty. */
  party?: Party;
}

const empty = (id: string, lang: Locale, target: string): ResolvedToken => ({
  state: 'empty',
  text: `[${TOKEN_LABELS[id]?.[lang] ?? id}]`,
  target,
});

const filled = (text: string, target: string): ResolvedToken => ({
  state: 'value',
  text,
  target,
});

export function resolveToken(id: string, ctx: TokenContext): ResolvedToken {
  const { template, draft, lang } = ctx;
  const own = template.questions.find((q) => q.key === id);

  // A template with a question per placeholder: the value lives behind that question.
  if (own?.bind) {
    const target = questionTarget(id);
    const raw =
      own.bind.source === 'party'
        ? ((ctx.party ?? draft.parties[0])?.[own.bind.field] ?? '')
        : draft.company[own.bind.field];
    if (!raw.trim()) return empty(id, lang, target);
    if (own.kind === 'chips' || own.kind === 'cards' || own.kind === 'options') {
      const other = otherText(raw);
      if (other !== null)
        return other.trim() ? filled(other.trim(), target) : empty(id, lang, target);
      const option = own.options?.find((o) => o.value === raw);
      return filled(option ? (option.doc ?? option.label)[lang] : raw, target);
    }
    return filled(raw.trim(), target);
  }

  const company = COMPANY_TOKENS[id];
  if (company) {
    // A company dataset block owns the company facts: clicking one opens that block.
    const block = id.startsWith('company')
      ? template.questions.find((q) => q.kind === 'company')
      : undefined;
    const target = block ? questionTarget(block.key) : companyTarget(company[1]);
    const value = draft.company[company[0]].trim();
    return value ? filled(value, target) : empty(id, lang, target);
  }

  const partyField = PARTY_TOKENS[id];
  if (partyField) {
    const target = questionTarget('counterparty');
    const value = (ctx.party ?? draft.parties[0])?.[partyField]?.trim();
    return value ? filled(value, target) : empty(id, lang, target);
  }

  const question = template.questions.find((q) => q.key === id);
  const target = questionTarget(id);
  if (!question) return empty(id, lang, target);
  const placeholder = `[${TOKEN_LABELS[id]?.[lang] ?? question.label[lang]}]`;
  const raw = draft.answers[id]?.trim() ?? '';
  if (raw === UNDECIDED) return { state: 'undecided', text: placeholder, target };
  if (!raw) {
    return question.standard
      ? { state: 'standard', text: question.standard[lang], target }
      : { state: 'empty', text: placeholder, target };
  }
  switch (question.kind) {
    case 'percent':
      return filled(`${raw}%`, target);
    case 'money':
      return filled(fmtMoney(raw), target);
    case 'date':
      return filled(fmtDate(raw, lang), target);
    case 'duration': {
      const text = fmtDuration(raw, lang, question.legacyUnit);
      if (text) return filled(text, target);
      // Half picked: an optional clause keeps its standard wording.
      return question.standard
        ? { state: 'standard', text: question.standard[lang], target }
        : empty(id, lang, target);
    }
    case 'chips':
    case 'cards':
    case 'options': {
      const other = otherText(raw);
      if (other !== null) {
        return other.trim() ? filled(other.trim(), target) : empty(id, lang, target);
      }
      const option = question.options?.find((o) => o.value === raw);
      return filled(option ? (option.doc ?? option.label)[lang] : raw, target);
    }
    default:
      return filled(raw, target);
  }
}
