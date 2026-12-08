import { useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  FileText,
  MessagesSquare,
  Search,
} from 'lucide-react';
import { cn } from '@business-control-ui/ui';
import type { LocalizedDocTypeGroup } from '../types';
import { useDraftingLanguage } from '../i18n';

const categoryIcons: Record<string, typeof FileText> = {
  agreement: FileText,
  contract: MessagesSquare,
  company: FileText,
};

const rowClass =
  'flex min-h-10 w-full items-center gap-3 rounded-sm px-2 py-2 text-left text-sm leading-5 text-neutral-800 transition-colors hover:bg-neutral-100';

/** Ported from document-automation's DocTypeSelect. */
export function DocTypeSelect({
  groups,
  value,
  valueLabel,
  onChange,
}: {
  groups: LocalizedDocTypeGroup[];
  value?: string;
  valueLabel?: string;
  onChange: (docTypeId: string) => void;
}) {
  const { copy } = useDraftingLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  // The category whose sub types are showing; null is the category list.
  const [activeCode, setActiveCode] = useState<string | null>(null);
  const active = groups.find((group) => group.categoryCode === activeCode);
  const choose = (docTypeId: string) => {
    onChange(docTypeId);
    setOpen(false);
    setActiveCode(null);
    setQuery('');
  };
  const needle = query.trim().toLowerCase();
  const visible = groups
    .map((group) => ({
      ...group,
      docTypes: group.docTypes.filter((type) => type.label.toLowerCase().includes(needle)),
    }))
    .filter((group) => !needle || group.docTypes.length > 0);

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setActiveCode(null);
          setQuery('');
        }
      }}
    >
      <Popover.Trigger
        aria-label={copy.selectDocType}
        className="flex w-full items-center gap-2 rounded-sm border border-[#dcdcdc] bg-white px-3 py-2 text-left text-sm leading-5"
      >
        <span className={cn('min-w-0 flex-1', !value && 'text-[#a3a3a3]')}>
          {valueLabel ?? copy.selectDocType}
        </span>
        <ChevronDown className="size-5 shrink-0 text-neutral-800" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={8}
          className="shadow-elevation-2 z-50 w-[var(--radix-popover-trigger-width)] overflow-hidden rounded-sm border border-neutral-200 bg-white"
        >
          <div
            className={cn(
              'flex w-full transition-transform duration-300 ease-out motion-reduce:transition-none',
              active && '-translate-x-full',
            )}
          >
            <div
              inert={Boolean(active)}
              className="max-h-[min(28rem,calc(var(--radix-popover-content-available-height)-16px))] w-full shrink-0 overflow-y-auto overscroll-contain p-2"
            >
              <label className="mb-2 flex items-center gap-2 rounded-sm border border-neutral-300 px-3">
                <input
                  autoFocus
                  value={query}
                  placeholder={copy.search}
                  onChange={(event) => setQuery(event.target.value)}
                  className="h-9 flex-1 text-sm outline-none"
                />
                <Search className="size-4" />
              </label>
              {needle ? (
                <ul className="flex flex-col gap-0.5">
                  {visible.flatMap((group) =>
                    group.docTypes.map((type) => (
                      <li key={type.id}>
                        <button
                          type="button"
                          onClick={() => choose(type.id)}
                          className={cn(rowClass, 'flex-col items-start justify-center gap-0')}
                        >
                          <span>{type.label}</span>
                          <span className="text-xs text-neutral-500">{group.categoryLabel}</span>
                        </button>
                      </li>
                    )),
                  )}
                </ul>
              ) : (
                <ul className="flex flex-col gap-0.5">
                  {groups.map((group) => {
                    const Icon = categoryIcons[group.categoryCode] ?? FileText;
                    return (
                      <li key={group.categoryCode}>
                        <button
                          type="button"
                          title={group.categoryDescription || undefined}
                          onClick={() => setActiveCode(group.categoryCode)}
                          className={cn(rowClass, 'font-medium')}
                        >
                          <Icon aria-hidden="true" className="size-5 shrink-0 text-neutral-600" />
                          <span className="min-w-0 flex-1">{group.categoryLabel}</span>
                          <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <div
              inert={!active}
              className="max-h-[min(28rem,calc(var(--radix-popover-content-available-height)-16px))] w-full shrink-0 overflow-y-auto overscroll-contain p-2"
            >
              <button
                type="button"
                onClick={() => setActiveCode(null)}
                className={cn(rowClass, 'mb-1 font-medium text-[#004fe8]')}
              >
                <ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
                <span className="min-w-0 flex-1">{active?.categoryLabel}</span>
              </button>
              <ul className="flex flex-col gap-0.5">
                {active?.docTypes.map((type) => (
                  <li key={type.id}>
                    <button
                      type="button"
                      onClick={() => choose(type.id)}
                      className={cn(rowClass, type.id === value && 'bg-neutral-100 font-medium')}
                    >
                      {type.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
