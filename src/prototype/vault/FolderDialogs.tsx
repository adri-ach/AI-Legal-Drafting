import { useState, type FormEvent } from 'react';
import { Button, DialogShell, Input } from '@business-control-ui/ui';
import type { VaultItem } from './vault-store';

/** Add Folder and Rename Folder share one dialog with a single input. */
export function FolderNameDialog({
  title,
  initialName = '',
  siblings,
  onSubmit,
  onClose,
}: {
  title: string;
  initialName?: string;
  /** Names already used next to this folder. */
  siblings: string[];
  onSubmit: (name: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initialName);
  const trimmed = name.trim();
  const isTaken = trimmed !== initialName && siblings.includes(trimmed);
  const canSubmit = trimmed !== '' && trimmed !== initialName && !isTaken;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (canSubmit) onSubmit(trimmed);
  };

  return (
    <DialogShell open onOpenChange={(open) => !open && onClose()} title={title} maxWidth="480px">
      <form onSubmit={submit}>
        <div className="px-6 py-5">
          <Input
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter folder name"
            aria-label="Folder name"
            aria-invalid={isTaken}
          />
          {isTaken && (
            <p role="alert" className="text-error-600 mt-2 text-sm">
              A folder with this name already exists.
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2 border-t border-neutral-100 px-6 py-5">
          <Button type="button" variant="outline-secondary" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="md" disabled={!canSubmit}>
            {title}
          </Button>
        </div>
      </form>
    </DialogShell>
  );
}

export function RemoveDialog({
  items,
  onConfirm,
  onClose,
}: {
  items: VaultItem[];
  onConfirm: () => void;
  onClose: () => void;
}) {
  const single = items.length === 1 ? items[0] : null;
  const title = !single ? 'Remove documents' : single.is_folder ? 'Remove Folder' : 'Remove Document';
  const message = !single
    ? `Are you sure you want to remove these ${items.length} items? This action cannot be undone.`
    : single.is_folder
      ? 'Are you sure you want to remove this folder? All documents inside will also be removed. This action cannot be undone.'
      : 'Are you sure you want to remove this document? This action cannot be undone.';

  return (
    <DialogShell
      open
      onOpenChange={(open) => !open && onClose()}
      title={title}
      maxWidth="480px"
      footerClassName="justify-end gap-2"
      footer={
        <>
          <Button type="button" variant="outline-secondary" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" variant="primary" size="md" onClick={onConfirm}>
            {title}
          </Button>
        </>
      }
    >
      <p className="px-6 py-5 text-sm text-neutral-700">{message}</p>
    </DialogShell>
  );
}
