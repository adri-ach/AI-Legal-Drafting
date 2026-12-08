import type { CompanyFacts, Draft, Party, Question, Template } from './types';
import { digits, otherText, parseDuration } from './utils';

/** document-automation's rule, plus parties: the counterparty question needs one named party. */
export function isAnswered(question: Question, draft: Pick<Draft, 'answers' | 'parties'>) {
  if (question.kind === 'party') return draft.parties.some((party) => party.name.trim());
  const raw = draft.answers[question.key]?.trim();
  if (question.kind === 'duration') {
    const { count, unit } = parseDuration(raw);
    return Boolean(count && unit);
  }
  return Boolean((otherText(raw) ?? raw)?.trim());
}

export interface SectionProgress {
  id: string;
  firstKey: string;
  done: boolean;
  answered: number;
  total: number;
}

export interface DraftProgress {
  answered: number;
  total: number;
  /** 0..1 */
  ratio: number;
  /** Every essential question answered — gates leaving "Fill company details". */
  essentialsDone: boolean;
  answeredKeys: Set<string>;
  sections: SectionProgress[];
}

export function computeProgress(
  template: Template,
  draft: Pick<Draft, 'answers' | 'parties'>,
): DraftProgress {
  const answeredKeys = new Set(
    template.questions.filter((q) => isAnswered(q, draft)).map((q) => q.key),
  );
  const sections = template.sections.flatMap((section) => {
    const questions = template.questions.filter((q) => q.section === section.id);
    if (!questions.length) return [];
    const answered = questions.filter((q) => answeredKeys.has(q.key)).length;
    return [
      {
        id: section.id,
        firstKey: questions[0].key,
        done: answered === questions.length,
        answered,
        total: questions.length,
      },
    ];
  });
  const total = template.questions.length;
  return {
    answered: answeredKeys.size,
    total,
    ratio: total ? answeredKeys.size / total : 0,
    essentialsDone: template.questions
      .filter((q) => q.tier === 'essential')
      .every((q) => answeredKeys.has(q.key)),
    answeredKeys,
    sections,
  };
}

/** Required items left: the template's essential questions plus both signing intents. */
export function remainingRequired(
  template: Template,
  draft: Pick<Draft, 'answers' | 'parties' | 'intent'>,
) {
  const { answeredKeys } = computeProgress(template, draft);
  const unanswered = template.questions.filter(
    (q) => q.tier === 'essential' && !answeredKeys.has(q.key),
  ).length;
  const intents = Object.values(draft.intent).filter((value) => value === null).length;
  return unanswered + intents;
}

/** DOM id of a questionnaire section heading, for the progress list to scroll to. */
export const sectionTarget = (id: string) => `qs-${id}`;

/** The questionnaire's "Signing" group — not a template section, but tracked like one. */
export const SIGNING_SECTION = 'signing';

export interface QuestionnaireOutline {
  /** Template sections with questions, then the signing intents. */
  items: SectionProgress[];
  answered: number;
  total: number;
}

/** What the draft-progress card lists: every template section plus the signing intents. */
export function questionnaireOutline(
  template: Template,
  draft: Pick<Draft, 'answers' | 'parties' | 'intent'>,
): QuestionnaireOutline {
  const { sections } = computeProgress(template, draft);
  const intents = Object.values(draft.intent);
  const signedAnswered = intents.filter((value) => value !== null).length;
  const items = [
    ...sections,
    {
      id: SIGNING_SECTION,
      firstKey: SIGNING_SECTION,
      done: signedAnswered === intents.length,
      answered: signedAnswered,
      total: intents.length,
    },
  ];
  return {
    items,
    answered: items.reduce((sum, item) => sum + item.answered, 0),
    total: items.reduce((sum, item) => sum + item.total, 0),
  };
}

export interface NpwpConflicts {
  company: string | null;
  /** party id → the NPWP it shares with another party or with the company */
  parties: Map<string, string>;
}

/** Two parties to one contract cannot share a tax ID — flag every NPWP seen more than once. */
export function findConflicts(company: CompanyFacts, parties: Party[]): NpwpConflicts {
  const seen = new Map<string, number>();
  const all = [company.npwp, ...parties.map((party) => party.npwp)];
  for (const npwp of all) {
    const key = digits(npwp);
    if (key) seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  const clash = (npwp: string) => (seen.get(digits(npwp)) ?? 0) > 1;
  const result: NpwpConflicts = {
    company: clash(company.npwp) ? company.npwp : null,
    parties: new Map(),
  };
  for (const party of parties) if (clash(party.npwp)) result.parties.set(party.id, party.npwp);
  return result;
}
