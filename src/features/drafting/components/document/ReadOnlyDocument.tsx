import { cn } from '@business-control-ui/ui';
import { documentLines } from '../../export';
import type { Draft, Template } from '../../types';
import { BLOCK_CLASS } from './paper';

/**
 * The document as it would be exported — answers plus direct edits, no live values or
 * controls. Used for the published PDF view, the sign page and recipients without Edit.
 */
export function ReadOnlyDocument({
  template,
  draft,
  label,
  className,
}: {
  template: Template;
  draft: Draft;
  label: string;
  className?: string;
}) {
  return (
    <article
      aria-label={label}
      lang={draft.meta.language}
      className={cn(
        'shadow-elevation-1 mx-auto flex w-full max-w-[760px] flex-col gap-3.5 bg-white px-14 pb-16 pt-14 font-serif leading-[2] text-neutral-800',
        className,
      )}
    >
      {documentLines(template, draft).map((line, index) => (
        <p key={index} className={BLOCK_CLASS[line.type]}>
          {line.text}
        </p>
      ))}
    </article>
  );
}
