import { useRef, useState } from 'react';
import { Button, DrawerShell, Input, Label } from '@business-control-ui/ui';
import type { VaultItem } from './vault-store';

/** A slim "Update Document": new name and, optionally, a new version of the file. */
export function UpdateDrawer({
  item,
  onSave,
  onClose,
}: {
  item: VaultItem;
  onSave: (changes: { name: string; file?: File }) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(item.name);
  const [file, setFile] = useState<File>();
  const input = useRef<HTMLInputElement>(null);
  const trimmed = name.trim();

  return (
    <DrawerShell
      open
      onOpenChange={(open) => !open && onClose()}
      title="Update Document"
      maxWidthClass="max-w-[min(560px,100%)]"
      footer={
        <>
          <Button type="button" variant="outline-secondary" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={trimmed === '' || (trimmed === item.name && !file)}
            onClick={() => onSave({ name: trimmed, file })}
          >
            Save Document
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Document file</p>
          <p className="break-all text-sm text-neutral-600">
            {file ? `New version: ${file.name}` : `Current file: ${item.name}`}
            {item.version_count > 1 && ` (version ${item.version_count})`}
          </p>
          <input
            ref={input}
            type="file"
            hidden
            onChange={(event) => setFile(event.target.files?.[0])}
          />
          <div>
            <Button
              type="button"
              variant="outline-secondary"
              size="sm"
              onClick={() => input.current?.click()}
            >
              Select file
            </Button>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="vault-document-name">Document name</Label>
          <Input
            id="vault-document-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter document name"
          />
        </div>
      </div>
    </DrawerShell>
  );
}
