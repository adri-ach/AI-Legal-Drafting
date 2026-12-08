import { clausePlainText, expandRows, editKey } from './components/document/paper';
import { resolveToken } from './document';
import { REVIEW_RULES } from './fixtures/review-rules';
import { findConflicts } from './progress';
import type { Draft, ReviewSuggestion, Template } from './types';

/**
 * Mock "AI model reviews the draft". Runs the review rules over the clauses in the document
 * language and returns one concrete rewrite per affected clause. Clauses that already read
 * like the suggestion, or hold a tracked change, are left alone.
 */
export function reviewDraft(template: Template, draft: Draft): ReviewSuggestion[] {
  const lang = draft.meta.language;
  const rows = expandRows(template, draft, findConflicts(draft.company, draft.parties));
  const suggestions: ReviewSuggestion[] = [];
  let title = '';

  for (const row of rows) {
    const ctx = { template, draft, lang, party: row.party };
    if (row.block.type === 'heading') title = clausePlainText(row.block[lang], ctx);
    const key = editKey(row, lang);
    const edit = draft.edits[key];
    if (edit?.mode === 'suggest') continue;
    const original = clausePlainText(row.block[lang], ctx);
    const current = edit?.text ?? original;

    // Rules that hit the same clause chain into one rewrite, so applying one keeps the others.
    let suggested = current;
    const hits: typeof REVIEW_RULES = [];
    for (const rule of REVIEW_RULES) {
      if (!row.block[lang].includes(`{{${rule.token}}}`)) continue;
      if (rule.templateIds && !rule.templateIds.includes(template.id)) continue;
      if (rule.when && !rule.when(draft.answers)) continue;
      const before = suggested;
      if (rule.answers) {
        const from = resolveToken(rule.token, ctx).text;
        const to = resolveToken(rule.token, {
          ...ctx,
          draft: { ...draft, answers: { ...draft.answers, ...rule.answers } },
        }).text;
        suggested = suggested.replace(from, to);
      }
      if (rule.append && !suggested.includes(rule.append[lang])) {
        suggested = `${suggested.trimEnd()} ${rule.append[lang]}`;
      }
      if (suggested !== before) hits.push(rule);
    }
    if (!hits.length) continue;

    suggestions.push({
      id: `${hits.map((rule) => rule.id).join('+')}:${row.key}`,
      rowKey: row.key,
      editKey: key,
      title,
      reason: {
        en: hits.map((rule) => rule.reason.en).join(' '),
        id: hits.map((rule) => rule.reason.id).join(' '),
      },
      current,
      suggested,
      original,
    });
  }
  return suggestions;
}
