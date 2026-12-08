import type { ReactNode } from 'react';
import { documentLines } from '../../export';
import type { Draft, Template } from '../../types';
import { BLOCK_CLASS, PAGE_SIZE, paginate } from './paper';

/**
 * The published PDF as fixed-size pages, so e-Meterai can be placed on a page. `overlay`
 * renders on top of each page (positioned relative to it).
 */
export function PagedDocument({
  template,
  draft,
  label,
  overlay,
}: {
  template: Template;
  draft: Draft;
  label: string;
  overlay?: (page: number) => ReactNode;
}) {
  const pages = paginate(documentLines(template, draft));
  return (
    <div aria-label={label} className="flex flex-col items-center gap-6">
      {pages.map((lines, page) => (
        <section
          key={page}
          aria-label={`${label} — ${page + 1}`}
          data-page={page}
          style={PAGE_SIZE}
          className="shadow-elevation-1 relative shrink-0 overflow-hidden bg-white"
        >
          <div
            lang={draft.meta.language}
            className="flex flex-col gap-2.5 px-12 pt-12 font-serif leading-[2] text-neutral-800"
          >
            {lines.map((line, index) => (
              <p key={index} className={BLOCK_CLASS[line.type]}>
                {line.text}
              </p>
            ))}
          </div>
          <span className="absolute bottom-4 right-6 font-sans text-[10px] text-neutral-400">
            {page + 1} / {pages.length}
          </span>
          {overlay?.(page)}
        </section>
      ))}
    </div>
  );
}
