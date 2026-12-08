import { Fragment, type SyntheticEvent } from 'react';
import { cn } from '@business-control-ui/ui';
import { resolveToken, type ResolvedToken, type TokenContext } from '../../document';
import { parseClause } from '../../utils';

/**
 * An inline span rather than a <button>: buttons are atomic inline boxes, so long values
 * could not wrap and justified clauses would open wide gaps around them.
 */
function Value({ token, onJump }: { token: ResolvedToken; onJump: (target: string) => void }) {
  const jump = (event: SyntheticEvent) => {
    event.stopPropagation();
    onJump(token.target);
  };
  return (
    <span
      role="button"
      tabIndex={0}
      onClick={jump}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        jump(event);
      }}
      className={cn(
        'focus-visible:outline-brand-accent cursor-pointer rounded-sm hover:underline',
        token.state === 'value' && 'text-link',
        token.state === 'standard' && 'text-neutral-500',
        token.state === 'empty' && 'bg-neutral-100 text-neutral-400',
        token.state === 'undecided' && 'bg-warning-50 text-warning-700',
      )}
    >
      {token.text}
    </span>
  );
}

export function Clause({
  text,
  ctx,
  onJump,
}: {
  text: string;
  ctx: TokenContext;
  onJump: (target: string) => void;
}) {
  return (
    <>
      {parseClause(text).map((segment, index) => {
        const node =
          segment.kind === 'text' ? (
            segment.text
          ) : (
            <Value token={resolveToken(segment.id, ctx)} onJump={onJump} />
          );
        return segment.bold ? (
          <strong key={index}>{node}</strong>
        ) : (
          <Fragment key={index}>{node}</Fragment>
        );
      })}
    </>
  );
}
