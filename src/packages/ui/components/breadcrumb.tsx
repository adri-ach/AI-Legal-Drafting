import {
  DropdownContent,
  DropdownItem,
  DropdownPortal,
  DropdownRoot,
  DropdownTrigger,
} from './dropdown-menu';
import { ChevronRightIcon, FolderIcon, MoreHorizIcon } from './icons';

export interface BreadcrumbItem {
  /** Segment id. `undefined` for the root segment. */
  id: string | undefined;
  name: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  /** Receives the segment id and its absolute index in `items`. */
  onItemClick?: (id: string | undefined, index: number) => void;
  ariaLabel?: string;
  /** aria-label for the "…" overflow trigger. */
  moreLabel?: string;
}

const VISIBLE_TAIL_COUNT = 2;

function getDisplayItems(items: BreadcrumbItem[]): {
  hiddenItems: BreadcrumbItem[];
  visibleItems: BreadcrumbItem[];
} {
  if (items.length <= VISIBLE_TAIL_COUNT + 1) {
    return { hiddenItems: [], visibleItems: items };
  }
  return {
    hiddenItems: items.slice(0, items.length - VISIBLE_TAIL_COUNT),
    visibleItems: items.slice(items.length - VISIBLE_TAIL_COUNT),
  };
}

export function Breadcrumb({
  items,
  onItemClick,
  ariaLabel,
  moreLabel = 'Show parent folders',
}: BreadcrumbProps) {
  if (items.length === 0) return null;
  const { hiddenItems, visibleItems } = getDisplayItems(items);
  const hasEllipsis = hiddenItems.length > 0;

  return (
    <nav className="flex min-w-0 items-center gap-1 overflow-hidden" aria-label={ariaLabel}>
      {hasEllipsis && (
        <span className="flex shrink-0 items-center gap-1">
          <DropdownRoot>
            <DropdownTrigger asChild>
              <button
                type="button"
                className="flex cursor-pointer items-center justify-center rounded text-neutral-600 hover:bg-neutral-100"
                aria-label={moreLabel}
              >
                <MoreHorizIcon className="size-5" />
              </button>
            </DropdownTrigger>
            <DropdownPortal>
              <DropdownContent align="start">
                {hiddenItems.map((item, index) => (
                  <DropdownItem
                    key={item.id ?? `root-${index}`}
                    onSelect={() => onItemClick?.(item.id, index)}
                  >
                    <span className="flex items-center gap-[10px]">
                      <FolderIcon className="size-4 shrink-0" />
                      <span>{item.name}</span>
                    </span>
                  </DropdownItem>
                ))}
              </DropdownContent>
            </DropdownPortal>
          </DropdownRoot>
          <ChevronRightIcon className="size-4 shrink-0 text-neutral-600" />
        </span>
      )}

      {visibleItems.map((item, index) => {
        const isLast = index === visibleItems.length - 1;
        const isClickable = onItemClick && !isLast;
        const absoluteIndex = hiddenItems.length + index;

        const textClassName = [
          'truncate text-sm leading-5 tracking-[0.1px]',
          isLast ? 'text-neutral-950 font-medium' : 'text-neutral-600 font-normal',
        ].join(' ');

        return (
          <span
            key={item.id ?? `segment-${absoluteIndex}`}
            className={`flex items-center gap-1 ${isLast ? 'min-w-0 overflow-hidden' : 'shrink-0'}`}
          >
            {index > 0 && <ChevronRightIcon className="size-4 shrink-0 text-neutral-600" />}
            {isClickable ? (
              <button
                type="button"
                className={`${textClassName} cursor-pointer hover:underline`}
                title={item.name}
                onClick={() => onItemClick(item.id, absoluteIndex)}
              >
                {item.name}
              </button>
            ) : (
              <span className={textClassName} title={item.name}>
                {item.name}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
