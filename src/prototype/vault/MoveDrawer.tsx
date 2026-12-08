import { useState } from 'react';
import { Folder } from 'lucide-react';
import { Button, DrawerShell, FolderPicker, type FolderNode } from '@business-control-ui/ui';
import { useVaultStore, withDescendants, type VaultItem } from './vault-store';

const ROOT = 'root';

export function MoveDrawer({
  items,
  onMoved,
  onClose,
}: {
  items: VaultItem[];
  onMoved: (parentId: string | null) => void;
  onClose: () => void;
}) {
  const all = useVaultStore((s) => s.items);
  const createFolder = useVaultStore((s) => s.createFolder);
  const [target, setTarget] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [addingAt, setAddingAt] = useState<{ parentId: string | null } | null>(null);
  const [name, setName] = useState('');

  // A folder cannot move into itself or anything inside it.
  const blocked = withDescendants(
    all,
    items.map((i) => i.id),
  );
  const folders = all.filter((i) => i.is_folder && !blocked.has(i.id));
  const node = (folder: VaultItem): FolderNode<string> => {
    const children = folders.filter((f) => f.parent_id === folder.id).map(node);
    return { id: folder.id, name: folder.name, hasChildren: children.length > 0, children };
  };
  const query = search.trim().toLowerCase();
  const tree = query
    ? folders
        .filter((f) => f.name.toLowerCase().includes(query))
        .map((f) => ({ id: f.id, name: f.name, hasChildren: false }))
    : folders.filter((f) => f.parent_id === null).map(node);

  const parentId = target === ROOT ? null : target;
  const canMove = target !== null && items.some((i) => i.parent_id !== parentId);

  const title = items.length === 1 ? 'Move Document to' : `Move ${items.length} items to`;

  return (
    <DrawerShell
      open
      onOpenChange={(open) => !open && onClose()}
      title={title}
      maxWidthClass="max-w-[min(751px,100%)]"
      footer={
        <>
          <Button type="button" variant="outline-secondary" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={!canMove}
            onClick={() => onMoved(parentId)}
          >
            Move
          </Button>
        </>
      }
    >
      <FolderPicker<string>
        folders={tree}
        isLoading={false}
        selectedId={target}
        // The picker clears the selection on a background click, which means My Documents.
        onSelectedIdChange={(id) => setTarget(id ?? ROOT)}
        onExpand={() => undefined}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search..."
        belowToolbar={
          <button
            type="button"
            aria-pressed={target === ROOT}
            onClick={() => setTarget(ROOT)}
            className={`flex w-full cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm font-medium ${
              target === ROOT
                ? 'border-brand-600 bg-brand-50'
                : 'border-neutral-200 bg-white hover:bg-neutral-50'
            }`}
          >
            <Folder className="size-4" aria-hidden />
            My Documents
          </button>
        }
        createFolder={{
          addingAt,
          onAddingAtChange: (state) => {
            setName('');
            setAddingAt(state);
          },
          value: name,
          onValueChange: setName,
          onSubmit: (folderName) => {
            const at = addingAt?.parentId === ROOT ? null : (addingAt?.parentId ?? null);
            setTarget(createFolder(folderName, at));
            setSearch('');
            setAddingAt(null);
          },
          isPending: false,
          addButtonLabel: 'New folder',
          newFolderPlaceholder: 'Enter folder name',
          confirmLabel: 'Create',
        }}
        emptyLabel="No folders available"
        loadingLabel="Loading..."
      />
    </DrawerShell>
  );
}
