import {
  Download,
  Ellipsis,
  FolderInput,
  Pencil,
  PenLine,
  Share2,
  Stamp,
  Trash2,
} from 'lucide-react';
import {
  DropdownContent,
  DropdownItem,
  DropdownPortal,
  DropdownRoot,
  DropdownSeparator,
  DropdownTrigger,
  getFileTypeCategory,
} from '@business-control-ui/ui';
import type { VaultAction } from './actions';
import type { VaultItem } from './vault-store';

const ICON = 'size-[18px] shrink-0';

/** The row menu, following the rules of document-repository's RowActions. */
export function RowMenu({
  item,
  onAction,
}: {
  item: VaultItem;
  onAction: (action: VaultAction) => void;
}) {
  const isPdf = !item.is_folder && getFileTypeCategory(item.name) === 'pdf';
  const signing = item.sign_status === 'IN_PROGRESS_SIGNING';
  const stamping = item.stamp_status === 'IN_PROGRESS';
  const inProgress = signing || stamping;
  const canEdit = !item.is_shared;
  const unavailable = (feature: string) => () => onAction({ type: 'unavailable', feature });

  return (
    <DropdownRoot modal={false}>
      <DropdownTrigger asChild>
        <button
          type="button"
          aria-label={`Actions for ${item.name}`}
          className="flex size-9 cursor-pointer items-center justify-center rounded text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
        >
          <Ellipsis className="size-5" aria-hidden />
        </button>
      </DropdownTrigger>
      <DropdownPortal>
        <DropdownContent className="min-w-[240px]">
          {inProgress && (
            <p className="mx-4 mb-2 max-w-[220px] text-xs leading-4 text-neutral-500">
              {stamping ? 'Stamping' : 'Signing'} in progress. Update and remove are unavailable.
            </p>
          )}
          {item.is_folder && (
            <DropdownItem onSelect={() => onAction({ type: 'download', items: [item] })}>
              <Download className={ICON} aria-hidden />
              Download
            </DropdownItem>
          )}
          {(isPdf || item.is_folder) && (
            <>
              <DropdownItem onSelect={unavailable('e-Meterai')}>
                <Stamp className={ICON} aria-hidden />
                {item.is_folder ? 'Bulk e-Meterai' : 'e-Meterai'}
              </DropdownItem>
              <DropdownItem onSelect={unavailable('e-Sign')}>
                <PenLine className={ICON} aria-hidden />
                {item.is_folder ? 'Bulk e-Sign' : signing ? 'Continue Signing' : 'e-Sign'}
              </DropdownItem>
            </>
          )}
          {item.is_folder ? (
            <>
              <DropdownItem onSelect={() => onAction({ type: 'move', items: [item] })}>
                <FolderInput className={ICON} aria-hidden />
                Move
              </DropdownItem>
              <DropdownItem onSelect={() => onAction({ type: 'rename', item })}>
                <Pencil className={ICON} aria-hidden />
                Rename
              </DropdownItem>
              <DropdownItem onSelect={() => onAction({ type: 'share', item })}>
                <Share2 className={ICON} aria-hidden />
                Share
              </DropdownItem>
            </>
          ) : (
            <>
              {canEdit && (
                <>
                  <DropdownItem onSelect={() => onAction({ type: 'share', item })}>
                    <Share2 className={ICON} aria-hidden />
                    Share
                  </DropdownItem>
                  <DropdownItem
                    disabled={inProgress}
                    onSelect={() => onAction({ type: 'update', item })}
                  >
                    <Pencil className={ICON} aria-hidden />
                    Update document
                  </DropdownItem>
                </>
              )}
              <DropdownItem onSelect={() => onAction({ type: 'download', items: [item] })}>
                <Download className={ICON} aria-hidden />
                Download
              </DropdownItem>
              {canEdit && (
                <DropdownItem onSelect={() => onAction({ type: 'move', items: [item] })}>
                  <FolderInput className={ICON} aria-hidden />
                  Move
                </DropdownItem>
              )}
            </>
          )}
          {canEdit && (
            <>
              <DropdownSeparator className="my-1 h-px bg-neutral-200" />
              <DropdownItem
                disabled={inProgress}
                onSelect={() => onAction({ type: 'remove', items: [item] })}
              >
                <Trash2 className={ICON} aria-hidden />
                Remove
              </DropdownItem>
            </>
          )}
        </DropdownContent>
      </DropdownPortal>
    </DropdownRoot>
  );
}
