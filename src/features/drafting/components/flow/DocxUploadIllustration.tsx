import { cn } from '@business-control-ui/ui';

/**
 * Fanned document stack inside a dashed ring with an add badge — the same artwork and
 * hover/drag motion as the e-Meterai upload slot. Hover is driven by a parent `group`.
 */
export function DocxUploadIllustration({ isDragging }: { isDragging: boolean }) {
  return (
    <svg
      viewBox="0 0 160 160"
      className="size-[120px] shrink-0 overflow-visible"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="80"
        cy="80"
        r="76"
        strokeWidth="1.5"
        strokeDasharray="5 5"
        className={cn(
          'transition-colors duration-200',
          isDragging ? 'stroke-brand-accent fill-white' : 'fill-neutral-50 stroke-neutral-300',
        )}
      />
      <ellipse cx="80" cy="130" rx="36" ry="4" className="fill-neutral-200" />

      {/* Back pages fan out further on hover and while a file is dragged over. */}
      <g
        className={cn(
          'origin-center transition-transform duration-300 [transform-box:fill-box] motion-reduce:transition-none',
          isDragging ? '-translate-x-1 -rotate-[18deg]' : '-rotate-12 group-hover:-rotate-[15deg]',
        )}
      >
        <rect
          x="38"
          y="42"
          width="54"
          height="72"
          rx="6"
          className="fill-neutral-100 stroke-neutral-200"
        />
      </g>
      <g
        className={cn(
          'origin-center transition-transform duration-300 [transform-box:fill-box] motion-reduce:transition-none',
          isDragging ? 'translate-x-1 rotate-[18deg]' : 'rotate-12 group-hover:rotate-[15deg]',
        )}
      >
        <rect
          x="68"
          y="42"
          width="54"
          height="72"
          rx="6"
          className="fill-neutral-100 stroke-neutral-200"
        />
      </g>

      <g
        className={cn(
          'transition-transform duration-300 motion-reduce:transition-none',
          isDragging ? '-translate-y-1.5' : 'group-hover:-translate-y-1',
        )}
      >
        <path
          d="M58 34h34l18 18v66a6 6 0 0 1-6 6H58a6 6 0 0 1-6-6V40a6 6 0 0 1 6-6Z"
          className="fill-white stroke-neutral-300"
          strokeWidth="1.5"
        />
        <path d="M92 34v12a6 6 0 0 0 6 6h12Z" className="fill-neutral-150 stroke-neutral-300" />
        <rect x="60" y="50" width="20" height="3" rx="1.5" className="fill-neutral-400" />
        <rect x="60" y="59" width="40" height="3" rx="1.5" className="fill-neutral-200" />
        <rect x="60" y="67" width="34" height="3" rx="1.5" className="fill-neutral-200" />
        <rect x="60" y="75" width="40" height="3" rx="1.5" className="fill-neutral-200" />
        <rect x="60" y="83" width="26" height="3" rx="1.5" className="fill-neutral-200" />
        <rect x="60" y="96" width="24" height="11" rx="3" className="fill-neutral-800" />
        <text
          x="72"
          y="103.8"
          textAnchor="middle"
          className="font-lexend fill-white text-[6.5px] font-semibold tracking-wide"
        >
          Docx
        </text>
      </g>

      <g
        className={cn(
          'origin-center transition-transform duration-300 [transform-box:fill-box] motion-reduce:transition-none',
          isDragging ? 'scale-110' : 'group-hover:scale-105',
        )}
      >
        <circle
          cx="108"
          cy="112"
          r="17"
          strokeWidth="4"
          className="fill-brand-accent stroke-white"
        />
        <path
          d="M108 104v16M100 112h16"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="stroke-white"
        />
      </g>
    </svg>
  );
}
