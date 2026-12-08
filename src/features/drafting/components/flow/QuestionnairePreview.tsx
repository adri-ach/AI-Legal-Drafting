import { useEffect, useMemo } from 'react';
import { cn } from '@business-control-ui/ui';
import { useFlowCopy } from '../../flow-i18n';
import { findConflicts } from '../../progress';
import type { Draft, Template } from '../../types';
import { Clause } from '../document/Clause';
import { PaperFooter } from '../document/PaperFooter';
import { BLOCK_CLASS, expandRows, rowTargets } from '../document/paper';

const rowId = (key: string) => `preview-row-${key}`;

/**
 * Centre column of the questionnaire: the template with today's answers filled in. Values
 * jump to the question behind them; the focused question's clauses are highlighted. This
 * is a preview only — the draft itself is still generated on submit.
 */
export function QuestionnairePreview({
  template,
  draft,
  activeTarget,
  answered,
  total,
  onJump,
}: {
  template: Template;
  draft: Draft;
  activeTarget: string | null;
  answered: number;
  total: number;
  onJump: (target: string) => void;
}) {
  const { copy } = useFlowCopy();
  const lang = draft.meta.language;
  const rows = useMemo(
    () => expandRows(template, draft, findConflicts(draft.company, draft.parties)),
    [template, draft],
  );
  const highlighted = useMemo(
    () =>
      new Set(
        activeTarget
          ? rows
              .filter((row) => rowTargets(row, template, draft, lang).has(activeTarget))
              .map((row) => row.key)
          : [],
      ),
    [rows, template, draft, lang, activeTarget],
  );
  const firstHighlighted = rows.find((row) => highlighted.has(row.key))?.key;

  // Bring the focused question's first clause into view — only when the focus moves.
  useEffect(() => {
    if (!firstHighlighted) return;
    document
      .getElementById(rowId(firstHighlighted))
      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTarget]);

  // Same paper as the editor: a scrolling pane, the page, then the footer inside the card.
  return (
    <div className="min-h-0 flex-1 overflow-auto pb-60">
      <div className="shadow-elevation-1 mx-auto flex w-full max-w-[568px] flex-col bg-white">
        <article
          aria-label={copy.previewLabel}
          lang={lang}
          className="flex flex-col gap-3.5 px-10 pb-10 pt-12 font-serif leading-[2] text-neutral-800"
        >
          {rows.map((row) => (
            <p
              key={row.key}
              id={rowId(row.key)}
              className={cn(
                BLOCK_CLASS[row.block.type],
                '-mx-2 scroll-my-6 rounded-sm px-2 transition-colors duration-300',
                highlighted.has(row.key) && 'bg-progress-50',
              )}
            >
              <Clause
                text={row.block[lang]}
                ctx={{ template, draft, lang, party: row.party }}
                onJump={onJump}
              />
            </p>
          ))}
        </article>
        <PaperFooter answered={answered} total={total} />
      </div>
    </div>
  );
}
