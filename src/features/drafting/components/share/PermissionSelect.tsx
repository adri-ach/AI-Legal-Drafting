import type { ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import {
  DropdownContent,
  DropdownItem,
  DropdownPortal,
  DropdownRoot,
  DropdownSeparator,
  DropdownTrigger,
  cn,
} from '@business-control-ui/ui';
import { useShareCopy } from '../../share-i18n';
import type { SharePermission } from '../../types';

const PERMISSIONS: SharePermission[] = ['view', 'comment', 'edit'];

interface PermissionSelectProps {
  value: SharePermission;
  onChange: (permission: SharePermission) => void;
  label: string;
  /** Extra menu items below the roles, e.g. a person's link actions and Remove access. */
  actions?: ReactNode;
}

/** View / Comment / Edit menu, used when sharing and on each row of the access list. */
export function PermissionSelect({ value, onChange, label, actions }: PermissionSelectProps) {
  const { copy } = useShareCopy();
  return (
    <DropdownRoot>
      <DropdownTrigger asChild>
        <button
          type="button"
          aria-label={`${label}, ${copy[value]}`}
          className="focus-visible:ring-brand-accent flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-sm px-2 text-sm text-neutral-800 outline-none transition-colors hover:bg-neutral-100 focus-visible:ring-2 data-[state=open]:bg-neutral-100"
        >
          {copy[value]}
          <ChevronDown aria-hidden="true" className="size-4 text-neutral-600" />
        </button>
      </DropdownTrigger>
      <DropdownPortal>
        <DropdownContent className="w-72 max-w-[calc(100vw-32px)] rounded-md py-2">
          {PERMISSIONS.map((permission) => (
            <DropdownItem
              key={permission}
              role="menuitemradio"
              aria-checked={permission === value}
              onSelect={() => onChange(permission)}
              className="items-start gap-3"
            >
              <Check
                aria-hidden="true"
                className={cn(
                  'mt-0.5 size-4 shrink-0',
                  permission === value ? 'text-brand-accent' : 'invisible',
                )}
              />
              <span className="flex min-w-0 flex-col">
                <span className="text-sm text-neutral-800">{copy[permission]}</span>
                <span className="text-xs text-neutral-500">{copy.permissionHint[permission]}</span>
              </span>
            </DropdownItem>
          ))}
          {actions && (
            <>
              <DropdownSeparator className="bg-border-subtle my-2 h-px" />
              {actions}
            </>
          )}
        </DropdownContent>
      </DropdownPortal>
    </DropdownRoot>
  );
}
