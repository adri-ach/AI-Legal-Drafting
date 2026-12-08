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
  duration: 'number',
};

const COMPANY_BINDING: Record<string, 'name' | 'address' | 'npwp'> = {
  companyName: 'name',
  companyAddress: 'address',
  companyNpwp: 'npwp',
};

/** `companyName` → `company_name`, the placeholder style document-automation templates use. */
export const placeholderKey = (token: string) =>
  token.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();

const capitalize = (value: string) => value.replace(/(^|\s)\S/g, (char) => char.toUpperCase());

function blockHtml(block: DocBlock) {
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

function fieldFor(token: string, question: Question | undefined): TemplateField {
  const label = TOKEN_LABELS[token]?.id ?? question?.label.id ?? token;
  const binding = COMPANY_BINDING[token];
  return {
    key: placeholderKey(token),
    label: capitalize(label),
    type: (question && FIELD_TYPE[question.kind]) ?? 'text',
    ...(question?.tier === 'essential' ? { required: true } : {}),
    ...(binding ? { binding: { source: 'company' as const, field: binding } } : {}),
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
  const label = DOC_TYPE_GROUPS.flatMap((group) => group.docTypes).find(
    (type) => type.id === fixture.docTypeId,
  )?.label.id;
  return {
    kind: 'generated',
    name: name ?? label ?? fixture.name.id,
    docTypeId: fixture.docTypeId,
    templateId: fixture.id,
    html: blocks.map(blockHtml).join('\n'),
    fields: tokens.map((token) =>
      fieldFor(
        token,
        fixture.questions.find((question) => question.key === token),
      ),
    ),
  };
}
