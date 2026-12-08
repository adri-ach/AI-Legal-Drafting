import { useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { Checkbox } from '@business-control-ui/ui';
import filterIcon from '../../assets/filter-list.svg';
import { useFlowCopy } from '../../flow-i18n';

export interface TemplateTypeOption {
  id: string;
  label: string;
  /** Category heading the type is listed under; types without one go under "Other". */
  group?: string;
}

interface TemplateTypeFilterProps {
  options: TemplateTypeOption[];
  value: ReadonlySet<string>;
  onChange: (next: Set<string>) => void;
}

/** "Filter" on the From Template header: narrows the grid to the checked document types. */
export function TemplateTypeFilter({ options, value, onChange }: TemplateTypeFilterProps) {
  const { copy } = useFlowCopy();
  const [open, setOpen] = useState(false);
  const groups = new Map<string, TemplateTypeOption[]>();
  for (const option of options) {
    const key = option.group ?? copy.otherTypes;
    groups.set(key, [...(groups.get(key) ?? []), option]);
  }
  const toggle = (id: string, checked: boolean) => {
    const next = new Set(value);
    if (checked) next.add(id);
    else next.delete(id);
    onChange(next);
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={copy.filterByType(value.size)}
        className="rounded-infinite focus-visible:ring-brand-600 flex min-h-10 items-center justify-center gap-2 border border-neutral-700 bg-white px-5 py-2 text-base font-medium leading-5 tracking-[0.15px] text-neutral-800 outline-none transition-colors duration-150 hover:bg-neutral-50 focus-visible:ring-2 data-[state=open]:bg-neutral-50"
      >
        <img src={filterIcon} alt="" width={18} height={18} />
        {copy.filter}
        {value.size > 0 && (
          <span className="bg-brand-600 rounded-infinite grid min-w-5 place-items-center px-1.5 text-xs tabular-nums leading-5 text-white">
            {value.size}
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="shadow-elevation-2 z-50 flex max-h-[min(28rem,calc(var(--radix-popover-content-available-height)-16px))] w-72 flex-col rounded-xl border border-neutral-200 bg-white"
        >
          <div className="flex-1 overflow-y-auto overscroll-contain p-2">
            {options.length === 0 && (
              <p className="px-2 py-3 text-sm text-neutral-500">{copy.noTemplatesFound}</p>
            )}
            {[...groups].map(([group, items]) => (
              <fieldset key={group} className="py-1">
                <legend className="px-2 pb-1 pt-2 text-xs font-medium text-neutral-500">
                  {group}
                </legend>
                {items.map((option) => (
                  <label
                    key={option.id}
                    className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm text-neutral-800 hover:bg-neutral-50"
                  >
                    <Checkbox
                      checked={value.has(option.id)}
                      onChange={(checked) => toggle(option.id, checked)}
                    />
                    {option.label}
                  </label>
                ))}
              </fieldset>
            ))}
          </div>
          <div className="flex justify-end border-t border-neutral-200 p-2">
            <button
              type="button"
              disabled={value.size === 0}
              onClick={() => onChange(new Set())}
              className="focus-visible:ring-brand-600 text-link hover:text-link-hover rounded-md px-3 py-1.5 text-sm font-medium outline-none focus-visible:ring-2 disabled:text-neutral-400"
            >
              {copy.clearFilters}
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
