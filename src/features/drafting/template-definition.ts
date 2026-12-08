import type { TemplateField, TemplateFieldType } from '@da/features/templates/types';
import { TEMPLATES, findTemplate } from './fixtures/templates';
import { fieldFor, placeholderKey, templateFromFixture } from './generated-template';
import type { DocBlock, Draft, Question, QuestionKind, Template } from './types';
import { clauseTokens } from './utils';

/**
 * The one source behind a library template: its paragraphs and its dynamic fields. The template
 * editor, the draft's Template tab, the questionnaire and the draft document all read it.
 */
export interface TemplateDefinition {
  blocks: DocBlock[];
  fields: TemplateField[];
}

const TYPE_KIND: Record<TemplateFieldType, QuestionKind> = {
  text: 'text',
  number: 'number',
  money: 'money',
  date: 'date',
  percent: 'percent',
  email: 'email',
  phone: 'phone',
  address: 'address',
  id_number: 'id_number',
  dataset: 'party',
  options: 'options',
  period: 'duration',
};

/** Values the "Your company details" and "Parties" cards already ask for. */
const FIXED_TOKEN =
  /^(company(Name|Address|Npwp|Signatory|SignatoryTitle)|party(Name|Address|Npwp|Signatory|SignatoryTitle)|docRef|signingPlace|taxHandling|courtLocation|governingLaw)$/;

/** `{{company_name}}` in the Word document is `companyName` to the draft. */
const TOKEN_BY_PLACEHOLDER = new Map(
  TEMPLATES.flatMap((template) => template.blocks)
    .flatMap((block) => clauseTokens(block.id))
    .map((token) => [placeholderKey(token), token]),
);
export const tokenFor = (placeholder: string) =>
  TOKEN_BY_PLACEHOLDER.get(placeholder) ??
  placeholder.replace(/_([a-z0-9])/g, (_, char: string) => char.toUpperCase());

const fixtureOf = (id: string) => findTemplate(id) ?? TEMPLATES[0];

/** The untouched template for a fixture; block keys match the row keys drafts already use. */
export function defaultDefinition(fixtureId: string): TemplateDefinition {
  const fixture = fixtureOf(fixtureId);
  return {
    blocks: fixture.blocks.map((block, index) => ({
      ...block,
      key: String(index),
    })),
    fields: templateFromFixture(fixture.id).fields,
  };
}

const humanize = (key: string) =>
  key.replace(/_/g, ' ').replace(/^\S/, (char) => char.toUpperCase());

const asPlaceholders = (text: string) =>
  text
    .replace(/\*\*/g, '')
    .replace(/\{\{(\w+)\}\}/g, (_, token: string) => `{{${placeholderKey(token)}}}`)
    .replace(/\s+/g, ' ')
    .trim();

const words = (text: string) => new Set(text.toLowerCase().split(/\W+/).filter(Boolean));

/** Share of words two paragraphs have in common, to tell an edited paragraph from a new one. */
function similarity(a: string, b: string) {
  const [left, right] = [words(a), words(b)];
  const shared = [...left].filter((word) => right.has(word)).length;
  return shared / Math.max(left.size, right.size, 1);
}

/**
 * Reads a saved Word document back into a definition. Untouched paragraphs keep their English
 * text and styling; edited or new ones use the typed text in both languages.
 */
export function definitionFromDocument(
  paragraphs: string[],
  fields: TemplateField[],
  previous: TemplateDefinition,
): TemplateDefinition {
  const texts = paragraphs.map((text) => text.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const unused = new Set(previous.blocks);
  const exact = texts.map((text) => {
    const block = [...unused].find((candidate) => asPlaceholders(candidate.id) === text);
    if (block) unused.delete(block);
    return block;
  });
  const blocks = texts.map((text, index): DocBlock => {
    const same = exact[index];
    if (same) return same;
    const [closest] = [...unused]
      .map((block) => ({
        block,
        score: similarity(asPlaceholders(block.id), text),
      }))
      .filter((entry) => entry.score >= 0.5)
      .sort((a, b) => b.score - a.score);
    const body = text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key: string) => `{{${tokenFor(key)}}}`);
    if (!closest)
      return {
        type: 'p',
        key: `new-${crypto.randomUUID()}`,
        id: body,
        en: body,
      };
    unused.delete(closest.block);
    return { ...closest.block, id: body, en: body };
  });

  const inDocument = [
    ...new Set(blocks.flatMap((block) => clauseTokens(block.id)).map(placeholderKey)),
  ];
  const listed = new Set(fields.flatMap((field) => [field.key, ...(field.members ?? [])]));
  const added = inDocument
    .filter((key) => !listed.has(key))
    .map((key): TemplateField => ({
      key,
      label: humanize(key),
      type: 'text',
      required: true,
    }));
  // A field whose placeholder was in the old document but is gone from this one goes with it.
  const before = new Set(
    previous.blocks.flatMap((block) => clauseTokens(block.id)).map(placeholderKey),
  );
  const kept = fields.filter((field) => inDocument.includes(field.key) || !before.has(field.key));
  return { blocks, fields: [...kept, ...added] };
}

/** Applies a definition to its fixture: its paragraphs, and one question per dynamic field. */
function applyDefinition(base: Template, definition: TemplateDefinition): Template {
  const used = new Set(definition.blocks.flatMap((block) => clauseTokens(block.id)));
  const fields = new Map(definition.fields.map((field) => [tokenFor(field.key), field]));
  const hasParty = [...used].some((token) => token.startsWith('party'));
  const mapped = base.questions.some((question) => question.bind);

  const known = base.questions.flatMap((question): Question[] => {
    if (question.kind === 'party') return hasParty ? [question] : [];
    if (question.kind === 'company')
      return [...used].some((token) => token.startsWith('company')) ? [question] : [];
    const field = fields.get(question.key);
    if (!field) return used.has(question.key) ? [question] : [];
    const group = mapped
      ? base.sections.find((section) => section.id === question.section)?.title.en
      : undefined;
    const original = fieldFor(question.key, question, group);
    return [
      {
        ...question,
        // Cards, chips and durations stay as designed until the field's type or label changes.
        ...(field.type === original.type ? {} : { kind: TYPE_KIND[field.type] }),
        ...(field.label === original.label ? {} : { label: { en: field.label, id: field.label } }),
        // Edited preset options: keep the designed ones by label, add new ones as typed.
        ...(field.type === 'options' &&
        field.options &&
        field.options.join('|') !== (original.options ?? []).join('|')
          ? {
              kind: 'options' as const,
              allowOther: true,
              options: field.options
                .filter((label) => label.trim())
                .map(
                  (label) =>
                    question.options?.find((option) => option.label.en === label) ?? {
                      value: label,
                      label: { en: label, id: label },
                    },
                ),
            }
          : {}),
      },
    ];
  });

  const asked = new Set(base.questions.map((question) => question.key));
  const added = [...fields]
    .filter(([token]) => !asked.has(token) && !FIXED_TOKEN.test(token))
    .map(([token, field]): Question => ({
      key: token,
      section: field.group ? `group-${field.group}` : 'template-fields',
      kind: TYPE_KIND[field.type],
      tier: field.required === false ? 'optional' : 'essential',
      label: { en: field.label, id: field.label },
    }));
  const extraSections = [...new Set(added.map((question) => question.section))]
    .filter((id) => !base.sections.some((section) => section.id === id))
    .map((id) => ({
      id,
      title:
        id === 'template-fields'
          ? { en: 'Template fields', id: 'Isian templat' }
          : { en: id.replace('group-', ''), id: id.replace('group-', '') },
    }));

  return {
    ...base,
    blocks: definition.blocks,
    questions: [...known, ...added],
    sections: [...base.sections, ...extraSections],
  };
}

const cache = new WeakMap<TemplateDefinition, Map<string, Template>>();

/**
 * The template a draft renders: its published copy, else the saved definition of its library
 * template, else the fixture as shipped. Cached so the result is stable between renders.
 */
export function draftTemplate(
  draft: Pick<Draft, 'meta' | 'sourceTemplate' | 'definition'> | undefined,
  definitions: Record<string, TemplateDefinition>,
): Template | undefined {
  const base = findTemplate(draft?.meta.templateId);
  if (!draft || !base) return base;
  const definition =
    draft.definition ?? (draft.sourceTemplate && definitions[draft.sourceTemplate.id]);
  if (!definition) return base;
  const byBase = cache.get(definition) ?? new Map<string, Template>();
  cache.set(definition, byBase);
  const template = byBase.get(base.id) ?? applyDefinition(base, definition);
  byBase.set(base.id, template);
  return template;
}
