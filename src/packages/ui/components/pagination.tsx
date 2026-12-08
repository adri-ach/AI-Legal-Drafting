import * as Select from '@radix-ui/react-select';
import {
  CaretDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronLeftDoubleIcon,
  ChevronRightDoubleIcon,
} from './icons';

const ROWS_PER_PAGE_OPTIONS = [10, 25, 50] as const;

export interface PaginationMeta {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

/** Every user-facing string, supplied by the consumer — this package has no i18n runtime. */
export interface PaginationLabels {
  rowsPerPage: string;
  rangeFromTo: (range: { from: number; to: number }) => string;
  rangeOf: (range: { total: number }) => string;
  pageOf: (range: { current: number; total: number }) => string;
  firstPage: string;
  previousPage: string;
  nextPage: string;
  lastPage: string;
}

export interface PaginationProps {
  meta: PaginationMeta;
  perPage: number;
  labels: PaginationLabels;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
}

export function Pagination({
  meta,
  perPage,
  labels,
  onPageChange,
  onPerPageChange,
}: PaginationProps) {
  const from = meta.total === 0 ? 0 : (meta.current_page - 1) * meta.per_page + 1;
  const to = Math.min(meta.current_page * meta.per_page, meta.total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-100 bg-white px-6 py-4">
      <div className="flex items-center gap-4">
        <span className="shrink-0 text-[13px] font-medium leading-5 text-neutral-500">
          {labels.rowsPerPage}
        </span>
        <Select.Root value={String(perPage)} onValueChange={(v) => onPerPageChange(Number(v))}>
          <Select.Trigger
            className="focus:ring-brand-600 flex h-9 min-w-[70px] cursor-pointer items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-[13px] font-normal leading-5 text-neutral-900 outline-none hover:border-neutral-400 focus:ring-2"
            aria-label={labels.rowsPerPage}
          >
            <Select.Value />
            <Select.Icon>
              <CaretDownIcon className="size-5 shrink-0 text-neutral-500" aria-hidden />
            </Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Content
              className="shadow-elevation-2 min-w-[70px] rounded-lg border border-neutral-200 bg-white py-1"
              position="popper"
              sideOffset={4}
            >
              {ROWS_PER_PAGE_OPTIONS.map((n) => (
                <Select.Item
                  key={n}
                  value={String(n)}
                  className="data-highlighted:bg-neutral-50 cursor-pointer px-3 py-2 text-[13px] outline-none hover:bg-neutral-50 focus:bg-neutral-50"
                >
                  <Select.ItemText>{n}</Select.ItemText>
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Portal>
        </Select.Root>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <p className="whitespace-nowrap text-[13px] font-medium leading-5">
          <span className="text-neutral-900">{labels.rangeFromTo({ from, to })}</span>
          <span className="text-neutral-500">{labels.rangeOf({ total: meta.total })}</span>
        </p>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            disabled={meta.current_page <= 1}
            onClick={() => onPageChange(1)}
            className="flex size-9 cursor-pointer items-center justify-center rounded text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-neutral-500"
            aria-label={labels.firstPage}
          >
            <ChevronLeftDoubleIcon className="size-[21px]" aria-hidden />
          </button>
          <button
            type="button"
            disabled={meta.current_page <= 1}
            onClick={() => onPageChange(meta.current_page - 1)}
            className="flex size-9 cursor-pointer items-center justify-center rounded text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-neutral-500"
            aria-label={labels.previousPage}
          >
            <ChevronLeftIcon className="size-[21px]" aria-hidden />
          </button>
          <span className="min-w-[80px] px-2 text-center text-[13px] font-medium leading-5 text-neutral-500">
            {labels.pageOf({ current: meta.current_page, total: meta.total_pages || 1 })}
          </span>
          <button
            type="button"
            disabled={meta.current_page >= (meta.total_pages || 1) || meta.total === 0}
            onClick={() => onPageChange(meta.current_page + 1)}
            className="flex size-9 cursor-pointer items-center justify-center rounded text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-neutral-500"
            aria-label={labels.nextPage}
          >
            <ChevronRightIcon className="size-[21px]" aria-hidden />
          </button>
          <button
            type="button"
            disabled={meta.current_page >= (meta.total_pages || 1) || meta.total === 0}
            onClick={() => onPageChange(meta.total_pages || 1)}
            className="flex size-9 cursor-pointer items-center justify-center rounded text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-neutral-500"
            aria-label={labels.lastPage}
          >
            <ChevronRightDoubleIcon className="size-[21px]" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
