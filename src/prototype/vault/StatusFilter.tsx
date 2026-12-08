import { useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { ListFilter } from 'lucide-react';
import { Button, Checkbox } from '@business-control-ui/ui';
import type { VaultItem } from './vault-store';

export type StatusValue =
  | NonNullable<VaultItem['sign_status']>
  | NonNullable<VaultItem['stamp_status']>;

export const STATUS_GROUPS: Array<{
  title: string;
  options: Array<{ value: StatusValue; label: string }>;
}> = [
  {
    title: 'e-Sign',
    options: [
      { value: 'IN_PROGRESS_SIGNING', label: 'Signing in progress' },
      { value: 'SIGNED', label: 'Signed' },
    ],
  },
  {
    title: 'e-Meterai',
    options: [
      { value: 'IN_PROGRESS', label: 'Stamping in progress' },
      { value: 'STAMPED', label: 'Stamped' },
    ],
  },
];

/** The filter in the Status column header; changes apply on "Apply", as in the app. */
export function StatusFilter({
  value,
  onChange,
}: {
  value: StatusValue[];
  onChange: (value: StatusValue[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);

  const apply = (next: StatusValue[]) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(value);
        setOpen(next);
      }}
    >
      <Popover.Trigger asChild>
        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-between gap-2 text-[13px] font-medium leading-4 text-neutral-500 hover:text-neutral-900"
        >
          Status
          <span className="relative">
            <ListFilter className="size-4" aria-hidden />
            {value.length > 0 && (
              <span className="bg-brand-accent absolute -right-1 -top-1 size-2 rounded-full">
                <span className="sr-only">Filter active</span>
              </span>
            )}
          </span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={8}
          className="shadow-elevation-2 z-50 w-60 rounded-xl border border-neutral-200 bg-white py-3"
        >
          {STATUS_GROUPS.map((group) => (
            <fieldset key={group.title} className="px-4 pb-2">
              <legend className="py-1 text-[11px] font-medium text-neutral-500">
                {group.title}
              </legend>
              {group.options.map((option) => (
                <label
                  key={option.value}
                  className="flex cursor-pointer items-center gap-2 py-1.5 text-[13px]"
                >
                  <Checkbox
                    checked={draft.includes(option.value)}
                    onChange={(checked) =>
                      setDraft(
                        checked
                          ? [...draft, option.value]
                          : draft.filter((v) => v !== option.value),
                      )
                    }
                  />
                  {option.label}
                </label>
              ))}
            </fieldset>
          ))}
          <div className="flex justify-end gap-2 border-t border-neutral-100 px-4 pt-3">
            <Button type="button" variant="outline-secondary" size="sm" onClick={() => apply([])}>
              Clear
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={() => apply(draft)}>
              Apply
            </Button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
