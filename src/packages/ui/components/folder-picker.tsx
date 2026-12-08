import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { cn } from '../lib/cn';
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from './collapsible';
import { CaretDownIcon, ChevronRightIcon, FolderIcon, SearchIcon } from './icons';

export interface FolderNode<T extends string | number> {
  id: T;
  name: string;
  hasChildren: boolean;
  children?: FolderNode<T>[];
}

interface FolderPickerItemProps<T extends string | number> {
  folder: FolderNode<T>;
  depth: number;
  selectedId: T | null;
  onSelect: (id: T) => void;
  compact?: boolean;
  onExpand: (folderId: T) => void;
}

export function FolderPickerItem<T extends string | number>({
  folder,
  depth,
  selectedId,
  onSelect,
  onExpand,
  compact = false,
}: FolderPickerItemProps<T>) {
  const [open, setOpen] = useState(false);
  const isSelected = selectedId === folder.id;
  const hasChildren = folder.hasChildren || !!folder.children?.length;

  useEffect(() => {
    if (compact && folder.children?.some((child) => child.id === selectedId)) setOpen(true);
  }, [compact, folder.children, selectedId]);

  useEffect(() => {
    if (open && folder.hasChildren && !folder.children) {
      onExpand(folder.id);
    }
  }, [open, folder.hasChildren, folder.children, folder.id, onExpand]);

  return (
    <CollapsibleRoot open={open} onOpenChange={setOpen}>
      <div
        className={cn(
          'flex w-full items-center gap-1 py-2 pr-2 transition-colors',
          isSelected ? 'bg-brand-50' : 'hover:bg-neutral-50',
          compact && 'min-h-11 gap-2 border-b border-neutral-100 pr-5',
        )}
        style={{ paddingLeft: `${depth * 24 + (compact ? 16 : 8)}px` }}
        onClick={(e) => e.stopPropagation()}
      >
        <span className="flex size-6 shrink-0 items-center justify-center">
          {hasChildren ? (
            <CollapsibleTrigger asChild>
              <button
                type="button"
                aria-label={folder.name}
                className={cn(
                  'flex size-6 cursor-pointer items-center justify-center rounded transition-colors',
                  isSelected
                    ? 'text-brand-600 hover:bg-brand-600/5'
                    : 'text-neutral-600 hover:bg-neutral-100',
                )}
              >
                {open ? (
                  <CaretDownIcon className="size-4" />
                ) : (
                  <ChevronRightIcon className="size-4" />
                )}
              </button>
            </CollapsibleTrigger>
          ) : null}
        </span>
        <button
          type="button"
          className={cn(
            'flex min-w-0 flex-1 cursor-pointer items-center gap-2 overflow-hidden text-left',
            compact && 'gap-3',
          )}
          aria-pressed={isSelected}
          onClick={() => onSelect(folder.id)}
        >
          <FolderIcon
            className={cn(
              'mt-0.5 size-5 shrink-0',
              isSelected ? 'text-brand-600' : compact ? 'text-neutral-950' : 'text-neutral-600',
            )}
          />
          <span
            className={cn(
              'mt-0.5 min-w-0 flex-1 overflow-hidden font-normal leading-5 text-neutral-950',
              compact ? 'truncate text-[13px]' : 'wrap-break-word text-sm',
            )}
          >
            {folder.name}
          </span>
        </button>
      </div>
      {hasChildren && (
        <CollapsibleContent>
          {folder.children?.map((child) => (
            <FolderPickerItem
              key={child.id}
              folder={child}
              depth={depth + 1}
              compact={compact}
              selectedId={selectedId}
              onSelect={onSelect}
              onExpand={onExpand}
            />
          ))}
        </CollapsibleContent>
      )}
    </CollapsibleRoot>
  );
}

// ---- Inline new-folder row ----

interface NewFolderRowProps {
  depth: number;
  placeholder: string;
  isPending: boolean;
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: (name: string) => void;
  onCancel: () => void;
  confirmLabel: string;
  cancelLabel?: string;
  errorMessage?: string;
  pendingLabel?: string;
}

export function NewFolderRow({
  depth,
  placeholder,
  isPending,
  value,
  onValueChange,
  onSubmit,
  onCancel,
  confirmLabel,
  cancelLabel,
  errorMessage,
  pendingLabel,
}: NewFolderRowProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const trimmed = value.trim();
  const canSubmit = !!trimmed && !isPending;

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Enter' && canSubmit) onSubmit(trimmed);
      if (e.key === 'Escape' && !isPending) onCancel();
    }
  };

  const handleBlur = () => {
    if (!trimmed && !cancelLabel && !isPending) onCancel();
  };

  return (
    <div
      className={cn(
        'flex w-full flex-wrap items-center gap-1 py-2 pr-2',
        cancelLabel && 'gap-2 p-0',
      )}
      style={cancelLabel ? undefined : { paddingLeft: `${depth * 24 + 8}px` }}
      onClick={(e) => e.stopPropagation()}
    >
      {!cancelLabel && <span className="flex size-6 shrink-0 items-center justify-center" />}
      <div
        className={cn(
          'flex min-w-0 flex-1 items-center gap-2 overflow-hidden',
          cancelLabel &&
            'focus-within:border-brand-600 min-w-[160px] rounded-lg border border-neutral-300 bg-white px-3 py-2',
        )}
      >
        <FolderIcon className="mt-0.5 size-5 shrink-0 text-neutral-600" />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          placeholder={placeholder}
          aria-label={placeholder}
          aria-invalid={!!errorMessage}
          aria-describedby={errorMessage ? errorId : undefined}
          disabled={isPending}
          className="mt-0.5 min-w-0 flex-1 bg-transparent text-sm leading-5 text-neutral-950 outline-none placeholder:text-neutral-600 disabled:opacity-50"
        />
      </div>
      <button
        type="button"
        // Submit on mousedown so the input's blur (which cancels when empty) can't race the click.
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          if (canSubmit) onSubmit(trimmed);
        }}
        disabled={!canSubmit}
        className="text-brand-600 hover:bg-brand-50 shrink-0 cursor-pointer rounded px-2 py-1 text-sm font-medium transition-colors disabled:opacity-40"
      >
        {isPending ? (pendingLabel ?? confirmLabel) : confirmLabel}
      </button>
      {cancelLabel && (
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="focus-visible:outline-brand-600 cursor-pointer rounded px-2 py-2 text-sm text-neutral-600 hover:bg-neutral-100 focus-visible:outline-2 disabled:opacity-40"
        >
          {cancelLabel}
        </button>
      )}
      {errorMessage && (
        <p id={errorId} role="alert" className="w-full text-sm text-red-600">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

// ---- FolderPicker ----

interface CreateFolderProps<T extends string | number> {
  locationLabel?: string;
  addingAt: { parentId: T | null } | null;
  onAddingAtChange: (state: { parentId: T | null } | null) => void;
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: (name: string) => void;
  isPending: boolean;
  addButtonLabel: string;
  newFolderPlaceholder: string;
  confirmLabel: string;
  cancelLabel?: string;
  errorMessage?: string;
  pendingLabel?: string;
}

interface FolderPickerProps<T extends string | number> {
  folders: FolderNode<T>[];
  isLoading: boolean;
  selectedId: T | null;
  onSelectedIdChange: (id: T | null) => void;
  onExpand: (folderId: T) => void;

  // Search
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  toolbar?: React.ReactNode;
  belowToolbar?: React.ReactNode;
  rootLabel?: string;

  // Inline create (optional — omit to hide the CTA)
  createFolder?: CreateFolderProps<T>;

  emptyLabel: string;
  loadingLabel: string;
}

export function FolderPicker<T extends string | number>({
  folders,
  isLoading,
  selectedId,
  onSelectedIdChange,
  onExpand,
  search,
  onSearchChange,
  searchPlaceholder,
  toolbar,
  belowToolbar,
  rootLabel,
  createFolder,
  emptyLabel,
  loadingLabel,
}: FolderPickerProps<T>) {
  return (
    <div className={cn('flex flex-col gap-2', rootLabel && 'min-h-0 flex-1 gap-0')}>
      <div className={cn('flex items-center gap-2', rootLabel && 'shrink-0 p-3')}>
        {toolbar}
        <div
          className={cn(
            'flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 transition-colors focus-within:border-neutral-600',
            rootLabel && 'gap-3 [&_input]:text-[13px]',
          )}
        >
          <SearchIcon className="size-[18px] shrink-0 text-neutral-600" />
          <input
            type="text"
            value={search}
            disabled={!!createFolder?.addingAt}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="min-w-0 flex-1 bg-transparent text-sm text-neutral-950 outline-none placeholder:text-neutral-600"
          />
        </div>
      </div>
      {belowToolbar}
      {rootLabel && createFolder && (
        <div className="shrink-0 border-t border-neutral-100 px-3 py-3">
          {createFolder.addingAt ? (
            <div className="space-y-3 rounded-lg bg-neutral-50 p-3">
              <p className="break-words text-sm text-neutral-600">{createFolder.locationLabel}</p>
              <NewFolderRow
                depth={0}
                placeholder={createFolder.newFolderPlaceholder}
                isPending={createFolder.isPending}
                value={createFolder.value}
                onValueChange={createFolder.onValueChange}
                onSubmit={createFolder.onSubmit}
                onCancel={() => createFolder.onAddingAtChange(null)}
                confirmLabel={createFolder.confirmLabel}
                cancelLabel={createFolder.cancelLabel}
                errorMessage={createFolder.errorMessage}
                pendingLabel={createFolder.pendingLabel}
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => createFolder.onAddingAtChange({ parentId: selectedId })}
              className="text-brand-600 hover:bg-brand-50 focus-visible:outline-brand-600 flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2"
            >
              <span aria-hidden="true">+</span>
              {createFolder.addButtonLabel}
            </button>
          )}
        </div>
      )}
      <div
        className={cn(
          'relative max-h-[320px] overflow-y-auto rounded-lg border border-neutral-200 bg-white',
          rootLabel && 'group/tree max-h-none min-h-32 flex-1 rounded-none border-x-0 border-b-0',
        )}
        inert={rootLabel && createFolder?.addingAt ? true : undefined}
        onClick={rootLabel ? undefined : () => onSelectedIdChange(null)}
      >
        {createFolder && !rootLabel && (
          <button
            type="button"
            className="text-brand-600 hover:bg-brand-50 flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              createFolder.onAddingAtChange({ parentId: selectedId });
            }}
          >
            <span className="font-medium">+</span>
            <span>{createFolder.addButtonLabel}</span>
          </button>
        )}

        {createFolder?.addingAt && !rootLabel && (
          <NewFolderRow
            depth={0}
            placeholder={createFolder.newFolderPlaceholder}
            isPending={createFolder.isPending}
            value={createFolder.value}
            onValueChange={createFolder.onValueChange}
            onSubmit={createFolder.onSubmit}
            onCancel={() => createFolder.onAddingAtChange(null)}
            confirmLabel={createFolder.confirmLabel}
          />
        )}

        {isLoading && (
          <p className="px-4 py-8 text-center text-sm text-neutral-600">{loadingLabel}</p>
        )}

        {!isLoading && folders.length === 0 && !createFolder?.addingAt && (
          <p className="px-4 py-8 text-center text-sm text-neutral-600">{emptyLabel}</p>
        )}

        {!isLoading &&
          folders.length > 0 &&
          folders.map((folder) => (
            <FolderPickerItem
              key={folder.id}
              folder={folder}
              depth={0}
              compact={!!rootLabel}
              selectedId={selectedId}
              onSelect={onSelectedIdChange}
              onExpand={onExpand}
            />
          ))}
      </div>
    </div>
  );
}
