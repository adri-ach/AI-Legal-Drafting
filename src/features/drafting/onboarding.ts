import type { DocumentTemplate } from '@da/features/templates/types';
import { DOC_TYPE_GROUPS } from './fixtures/doc-types';
import { TEMPLATES } from './fixtures/templates';
import type { Locale, SourceTemplate, Text } from './types';

/** A card on the onboarding's "From Template" grid. */
export interface OnboardingTemplate {
  id: string;
  name: Text;
  docTypeId: string;
  /** Fixture template whose questions the draft uses. */
  templateId: string;
  /** The .docx staged with an AI Draft prompt, kept on the draft it starts. */
  fileName?: string;
  /** From document-automation's template list: shown in place of the fixture doc-type lookup. */
  docTypeLabel?: string;
  categoryCode?: string;
  /** The .docx the library template was made from (the AI Draft chips show it). */
  sourceFilename?: string;
  /** Owning company; null (or absent) is a standard template that can't be edited, renamed or deleted. */
  companyId?: number | null;
  /** One of Achilles's ready-made templates: it can be viewed (fields read-only), not changed. */
  curated?: boolean;
  /** Approved revision, whose file "Download template" fetches. */
  activeRevisionId?: string;
  /** When the library template was created (ISO); orders the onboarding's newest picks. */
  createdAt?: string;
}

/** Doc-type label, category and its category's label for a card (and the type filter). */
export function docTypeInfo(template: OnboardingTemplate, locale: Locale) {
  const group = DOC_TYPE_GROUPS.find((item) =>
    item.docTypes.some((type) => type.id === template.docTypeId),
  );
  const docType = group?.docTypes.find((type) => type.id === template.docTypeId);
  // document-automation sends plural category codes (`agreements`), the fixtures singular ones.
  const category =
    group ??
    DOC_TYPE_GROUPS.find((item) => item.categoryCode === template.categoryCode?.replace(/s$/, ''));
  return {
    label: template.docTypeLabel ?? docType?.label[locale] ?? template.docTypeId,
    categoryCode: template.categoryCode ?? group?.categoryCode ?? 'contract',
    categoryLabel: category?.categoryLabel[locale],
  };
}

/** Library templates have no questionnaire yet: drafts reuse the doc type's fixture questions. */
export const fixtureTemplateId = (docTypeId: string) =>
  (TEMPLATES.find((template) => template.docTypeId === docTypeId) ?? TEMPLATES[0]).id;

/**
 * A document-automation template as an onboarding card. Its questionnaire is not wired up
 * yet, so — like an upload — drafting reuses the fixture questions for its doc type.
 */
export const fromAutomationTemplate = (template: DocumentTemplate): OnboardingTemplate => ({
  id: template.id,
  name: { en: template.name, id: template.name },
  docTypeId: template.docTypeId,
  templateId: fixtureTemplateId(template.docTypeId),
  docTypeLabel: template.typeName,
  categoryCode: template.categoryCode,
  sourceFilename: template.sourceFilename,
  companyId: template.companyId,
  activeRevisionId: template.activeRevisionId ?? undefined,
  createdAt: template.createdAt,
});

/**
 * The newest `count` templates, for the onboarding's "Start draft from template" row. Undated
 * templates go last; ties keep library order. The library hook loads one page (A–Z), so this
 * picks from that page — fine while a company library fits in it.
 */
export function newestTemplates(templates: OnboardingTemplate[], count = 3): OnboardingTemplate[] {
  const time = (template: OnboardingTemplate) => {
    const value = template.createdAt ? Date.parse(template.createdAt) : NaN;
    return Number.isNaN(value) ? 0 : value;
  };
  return [...templates].sort((a, b) => time(b) - time(a)).slice(0, count);
}

/**
 * The library template a draft started from this card records, so the draft page can preview
 * it. Only document-automation templates with an approved revision qualify: AI Draft's
 * fallback cards and staged uploads have no library .docx behind them.
 */
export function sourceTemplateOf(
  template: OnboardingTemplate,
  locale: Locale,
): SourceTemplate | undefined {
  if (!template.activeRevisionId || template.fileName) return undefined;
  return {
    id: template.id,
    name: template.name[locale],
    revisionId: template.activeRevisionId,
  };
}

/** Menu actions a card offers. As in document-automation, standard templates are read-only. */
export function templateActions(
  template: OnboardingTemplate,
): Array<'view' | 'edit' | 'download' | 'rename' | 'delete'> {
  if (template.curated) return ['view'];
  const own = template.companyId != null;
  return [
    ...(own ? (['edit'] as const) : []),
    ...(template.activeRevisionId ? (['download'] as const) : []),
    ...(own ? (['rename', 'delete'] as const) : []),
  ];
}

/** Test hook: forget the .docx handed to the save-as-template page. */
export const resetDraftOnboarding = () => {
  pendingUpload = null;
};

// The .docx picked on the onboarding, handed to /drafts/templates/new. A File can't go in the
// URL or sessionStorage, so after a refresh that page shows its upload pane instead.
let pendingUpload: File | null = null;

export const setPendingTemplateUpload = (file: File | null) => {
  pendingUpload = file;
};
export const pendingTemplateUpload = () => pendingUpload;

const PROMPT_DOC_TYPES: [RegExp, string][] = [
  [/\b(nda|confidential\w*|kerahasiaan)\b/i, 'nda'],
  [/\b(sale|sales|jual|beli)\b/i, 'sale_agreement'],
  [/\b(power of attorney|kuasa)\b/i, 'power_of_attorney'],
  [/\b(agms|rups|circular)\b/i, 'agms_circular_resolution'],
  [/\b(bod|direksi|board)\b/i, 'bod_resolution'],
];

/** The prompt is not interpreted by a model yet: a keyword picks the document type. */
export const docTypeFromPrompt = (prompt: string) =>
  PROMPT_DOC_TYPES.find(([pattern]) => pattern.test(prompt))?.[1] ?? 'service_agreement';

// "Don't show this again" on Home's start guide. Storage can be blocked (private mode), so
// failures just mean the guide shows again.
const START_GUIDE_KEY = 'bu7.drafting.startGuideDismissed';

export const startGuideDismissed = () => {
  try {
    return localStorage.getItem(START_GUIDE_KEY) === '1';
  } catch {
    return false;
  }
};

export const dismissStartGuide = () => {
  try {
    localStorage.setItem(START_GUIDE_KEY, '1');
  } catch {
    // Ignore: the guide shows again next visit.
  }
};

// "Don't show this again" on the token confirmation, remembered per kind of AI action.
const generateConfirmKey = (kind: 'draft' | 'extract') =>
  `bu7.drafting.generateConfirmDismissed.${kind}`;

export const generateConfirmDismissed = (kind: 'draft' | 'extract') => {
  try {
    return localStorage.getItem(generateConfirmKey(kind)) === '1';
  } catch {
    return false;
  }
};

export const dismissGenerateConfirm = (kind: 'draft' | 'extract') => {
  try {
    localStorage.setItem(generateConfirmKey(kind), '1');
  } catch {
    // Ignore: the confirmation shows again next time.
  }
};
