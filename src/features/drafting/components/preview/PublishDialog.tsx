import { useState } from 'react';
import { Download, Folder, Plus, Search } from 'lucide-react';
import { Button, DialogShell, cn } from '@business-control-ui/ui';
import { destinationLabel, usePreviewCopy } from '../../preview-i18n';
import { FOLDERS, type Folder as RepositoryFolder } from '../../fixtures/folders';
import { PARTNERS } from '../../fixtures/partners';
import type { PublishDestination, PublishRecord } from '../../types';

interface PublishDialogProps {
  open: boolean;
  defaultName: string;
  /** Required review items still open — publishing is allowed, but the user is warned. */
  onOpenChange: (open: boolean) => void;
  onDownload: (format: PublishRecord['format'], name: string) => void;
  onPublish: (record: Omit<PublishRecord, 'at'>) => void;
}

/**
 * Step 2: document-automation's PublishDialog — name, format, destination and folder.
 * Publishing always continues into the invite-partner step, so there is no opt-in here.
 */
export function PublishDialog({
  open,
  defaultName,
  onOpenChange,
  onDownload,
  onPublish,
}: PublishDialogProps) {
  const { copy } = usePreviewCopy();
  const [name, setName] = useState(defaultName);
  const [format, setFormat] = useState<PublishRecord['format']>('pdf');
  const [destination, setDestination] = useState<PublishDestination>('general');
  const [partnerId, setPartnerId] = useState('');
  const [folders, setFolders] = useState<RepositoryFolder[]>(FOLDERS);
  const [folder, setFolder] = useState<RepositoryFolder | undefined>();
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [newFolder, setNewFolder] = useState('');
  const visibleFolders = folders.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const destinations: PublishDestination[] = ['general', 'workspace', 'legal'];

  const addFolder = () => {
    const value = newFolder.trim();
    if (value) {
      const existing = folders.find((item) => item.name === value);
      const created = existing ?? { id: `new-${Date.now()}`, name: value };
      if (!existing) setFolders([...folders, created]);
      setFolder(created);
    }
    setNewFolder('');
    setAdding(false);
  };

  return (
    <DialogShell
      open={open}
      onOpenChange={onOpenChange}
      title={copy.publishTitle}
      closeLabel={copy.cancel}
      maxWidth="720px"
      scrollable
      footer={
        <>
          <Button
            variant="ghost"
            className="rounded-full"
            disabled={!name.trim()}
            onClick={() => onDownload(format, name.trim())}
          >
            <Download className="size-4" />
            {copy.download}
          </Button>
          <div className="flex gap-3">
            <Button variant="outline" className="rounded-full" onClick={() => onOpenChange(false)}>
              {copy.cancel}
            </Button>
            <Button
              variant="primary"
              disabled={!name.trim() || (destination === 'workspace' && !partnerId)}
              onClick={() =>
                onPublish({
                  name: name.trim(),
                  format,
                  destination,
                  folder: folder?.name,
                  folderId: folder?.id,
                  partnerId: destination === 'workspace' ? partnerId : undefined,
                })
              }
            >
              {copy.publish}
            </Button>
          </div>
        </>
      }
    >
      <div className="flex flex-col gap-6 px-6 py-5 text-sm">
        <p className="-mt-2 text-neutral-600">{copy.publishSubtitle}</p>
        <label className="flex flex-col gap-2">
          <span className="font-medium text-neutral-800">{copy.documentName}</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="focus:border-brand-accent h-11 rounded-lg border border-neutral-200 px-4 outline-none"
          />
        </label>

        <fieldset className="flex flex-col gap-2">
          <legend className="pb-2 font-medium text-neutral-800">{copy.fileFormat}</legend>
          <div className="flex gap-6">
            {(['pdf', 'docx'] as const).map((value) => (
              <label key={value} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="publish-format"
                  checked={format === value}
                  onChange={() => setFormat(value)}
                  className="accent-brand-accent"
                />
                {value.toUpperCase()}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="pb-2 font-medium text-neutral-800">{copy.saveTo}</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {destinations.map((value) => (
              <label
                key={value}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3',
                  destination === value
                    ? 'border-neutral-600 bg-neutral-100'
                    : 'border-border-default hover:bg-neutral-50',
                )}
              >
                <input
                  type="radio"
                  name="publish-destination"
                  checked={destination === value}
                  onChange={() => setDestination(value)}
                  className="accent-brand-accent"
                />
                {destinationLabel(copy, value)}
              </label>
            ))}
          </div>
        </fieldset>

        {destination === 'workspace' && (
          <label className="flex flex-col gap-2">
            <span className="font-medium text-neutral-800">{copy.partner}</span>
            <select
              value={partnerId}
              onChange={(event) => setPartnerId(event.target.value)}
              className="focus:border-brand-accent h-11 rounded-lg border border-neutral-200 bg-white px-4 outline-none"
            >
              <option value="">{copy.partnerPlaceholder}</option>
              {PARTNERS.map((partner) => (
                <option key={partner.id} value={partner.id}>
                  {partner.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="flex flex-col gap-2">
          <span className="font-medium text-neutral-800">{copy.folder}</span>
          <label className="flex h-11 items-center gap-3 rounded-lg border border-neutral-200 px-4">
            <Search className="size-4 text-neutral-600" />
            <input
              aria-label={copy.searchFolder}
              placeholder={copy.searchFolder}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="flex-1 outline-none"
            />
          </label>
          <div className="border-border-default flex max-h-56 flex-col overflow-y-auto rounded-lg border py-1">
            {adding ? (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  addFolder();
                }}
                className="flex items-center gap-2 px-3 py-2"
              >
                <input
                  autoFocus
                  aria-label={copy.newFolderName}
                  placeholder={copy.newFolderName}
                  value={newFolder}
                  onChange={(event) => setNewFolder(event.target.value)}
                  className="focus:border-brand-accent h-9 flex-1 rounded-md border border-neutral-200 px-3 outline-none"
                />
                <Button type="submit" size="xs" variant="primary" disabled={!newFolder.trim()}>
                  {copy.addFolder}
                </Button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="flex items-center gap-2 px-4 py-2.5 text-left font-medium hover:bg-neutral-50"
              >
                <Plus className="size-4" />
                {copy.addFolder}
              </button>
            )}
            {visibleFolders.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={folder?.id === item.id}
                onClick={() => setFolder(folder?.id === item.id ? undefined : item)}
                className={cn(
                  'flex items-center gap-3 py-2.5 pl-10 pr-4 text-left',
                  folder?.id === item.id ? 'bg-progress-50 font-medium' : 'hover:bg-neutral-50',
                )}
              >
                <Folder className="size-4" />
                {item.name}
              </button>
            ))}
          </div>
          <p className="text-xs text-neutral-600">{copy.folderHint}</p>
        </div>
      </div>
    </DialogShell>
  );
}
