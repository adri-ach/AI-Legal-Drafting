import type { TemplateField, TemplateFieldType } from '@da/features/templates/types';
import { TOKEN_LABELS } from './document';
import { DOC_TYPE_GROUPS } from './fixtures/doc-types';
import { TEMPLATES } from './fixtures/templates';
import { docTypeFromPrompt, fixtureTemplateId } from './onboarding';
import { escapeHtml } from './rich-text';
import type { DocBlock, GeneratedTemplate, Question, QuestionKind } from './types';
import { parseClause } from './utils';

// Plain paragraphs, not Word heading styles (those come out blue): titles and headings are
// bold, title and centered lines centered — like the fixture paper.
const BOLD: ReadonlySet<DocBlock['type']> = new Set(['title', 'heading', 'sub']);
const CENTERED: ReadonlySet<DocBlock['type']> = new Set(['title', 'center']);

const FIELD_TYPE: Partial<Record<QuestionKind, TemplateFieldType>> = {
  date: 'date',
  money: 'money',
  duration: 'period',
  number: 'number',
  percent: 'percent',
  email: 'email',
  phone: 'phone',
  address: 'address',
  id_number: 'id_number',
  options: 'options',
};

const COMPANY_BINDING: Record<string, 'name' | 'address' | 'npwp'> = {
  companyName: 'name',
  companyAddress: 'address',
  companyNpwp: 'npwp',
};

const PARTY_BINDING: Record<
  string,
  'name' | 'address' | 'npwp' | 'representativeName' | 'representativeTitle'
> = {
  partyName: 'name',
  partyAddress: 'address',
  partyNpwp: 'npwp',
  partySignatory: 'representativeName',
  partySignatoryTitle: 'representativeTitle',
};

/** `companyName` → `company_name`, the placeholder style document-automation templates use. */
export const placeholderKey = (token: string) =>
  token.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();

const capitalize = (value: string) => value.replace(/(^|\s)\S/g, (char) => char.toUpperCase());

export function blockHtml(block: DocBlock) {
  const body = parseClause(block.id)
    .map((segment) => {
      const text =
        segment.kind === 'text' ? escapeHtml(segment.text) : `{{${placeholderKey(segment.id)}}}`;
      return segment.bold ? `<strong>${text}</strong>` : text;
    })
    .join('');
  const align = CENTERED.has(block.type) ? ' style="text-align:center"' : '';
  return `<p${align}>${BOLD.has(block.type) ? `<strong>${body}</strong>` : body}</p>`;
}

/**
 * The Template Fields card for a placeholder. For a field-mapped template (its questions carry
 * `bind`) the card mirrors its question exactly — same label, required flag and section — so the
 * template page and the questionnaire list the same items.
 */
export function fieldFor(
  token: string,
  question: Question | undefined,
  group?: string,
): TemplateField {
  const mirrored = Boolean(group && question);
  const label = mirrored
    ? question!.label.en
    : capitalize(TOKEN_LABELS[token]?.en ?? question?.label.en ?? token);
  // A value read from a record (your company, the client) is a dataset field with its source.
  const binding: TemplateField['binding'] | undefined = COMPANY_BINDING[token]
    ? { source: 'company', field: COMPANY_BINDING[token] }
    : PARTY_BINDING[token]
      ? { source: 'party', role: 'client', field: PARTY_BINDING[token] }
      : undefined;
  const dataset = Boolean(binding);
  return {
    key: placeholderKey(token),
    label,
    type: dataset
      ? 'dataset'
      : ((question && FIELD_TYPE[question.kind]) ??
        (token.endsWith('Address') ? 'address' : 'text')),
    ...(question?.tier === 'essential' ? { required: true } : mirrored ? { required: false } : {}),
    ...(binding ? { binding } : {}),
    ...(question?.kind === 'options' && !dataset
      ? { options: (question.options ?? []).map((option) => option.label.en) }
      : {}),
  };
}

/**
 * The AI Draft prompt's template. There is no model behind it yet: a keyword picks the document
 * type and its fixture clauses become the body, in Indonesian (drafts start in `id`), with every
 * value left as a `{{placeholder}}` and listed as a dynamic field.
 */
export function generateTemplate(prompt: string): GeneratedTemplate {
  return templateFromFixture(fixtureTemplateId(docTypeFromPrompt(prompt)));
}

/** A fixture template as a Word document with `{{placeholders}}` and its dynamic fields. */
export function templateFromFixture(templateId: string, name?: string): GeneratedTemplate {
  const fixture = TEMPLATES.find((template) => template.id === templateId) ?? TEMPLATES[0];
  // A keyword with no fixture of its own falls back to the first one: name the template after it.
  const blocks = fixture.blocks;
  const tokens = [
    ...new Set(
      blocks
        .flatMap((block) => parseClause(block.id))
        .flatMap((segment) => (segment.kind === 'token' ? [segment.id] : [])),
    ),
  ];
  // A field-mapped template lists its fields in questionnaire order, one per question.
  const mapped = fixture.questions.some((question) => question.bind);
  const sectionTitle = (question: Question | undefined) =>
    mapped
      ? fixture.sections.find((section) => section.id === question?.section)?.title.en
      : undefined;
  // Dataset blocks: one field for every placeholder a record fills (company_*, party_*).
  const allTokens = [...tokens];
  const members = (question: Question | undefined) =>
    question?.kind === 'company' || question?.kind === 'party'
      ? allTokens.filter((token) => token !== question.key && token.startsWith(question.kind))
      : [];
  if (mapped) {
    const inDocument = new Set(tokens);
    const asked = fixture.questions.filter(
      (question) => inDocument.has(question.key) || members(question).length > 0,
    );
    const covered = new Set(asked.flatMap(members));
    const askedKeys = new Set(asked.map((question) => question.key));
    tokens.splice(
      0,
      tokens.length,
      ...asked.map((question) => question.key),
      ...tokens.filter((token) => !askedKeys.has(token) && !covered.has(token)),
    );
  }
  const label = DOC_TYPE_GROUPS.flatMap((group) => group.docTypes).find(
    (type) => type.id === fixture.docTypeId,
  )?.label.id;
  return {
    kind: 'generated',
    name: name ?? label ?? fixture.name.id,
    docTypeId: fixture.docTypeId,
    templateId: fixture.id,
    html: blocks.map(blockHtml).join('\n'),
    fields: tokens.map((token) => {
      const question = fixture.questions.find((q) => q.key === token);
      const filled = mapped ? members(question) : [];
      if (question && filled.length) {
        return {
          key: placeholderKey(token),
          label: question.label.en,
          type: 'dataset' as const,
          required: question.tier === 'essential',
          binding: {
            source: 'dataset' as const,
            dataset: question.kind === 'company' ? ('company' as const) : ('partners' as const),
          },
          members: filled.map(placeholderKey),
        };
      }
      return fieldFor(token, question, sectionTitle(question));
    }),
  };
}
