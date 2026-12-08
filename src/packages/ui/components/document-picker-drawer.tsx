import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Button } from './button';
import { DrawerShell } from './drawer';
import { Select } from './select';
import { SearchIcon } from './icons';
import { SelectedDocumentsPanel, type SelectedDocument } from './selected-documents-panel';
import type { DocumentTreeNode } from './document-tree';

export interface DocumentPickerSource {
  value: string;
  label: string;
  /** The tree (or partner-scoped view) for this source. Each app binds its own api client. */
  render: (args: {
    search: string;
    selectedIds: Set<string>;
    onToggle: (node: DocumentTreeNode, checked: boolean) => void;
  }) => ReactNode;
}

export interface DocumentPickerDrawerLabels {
  searchPlaceholder: string;
  selectPlaceholder?: string;
  cancel: string;
  confirm: string;
  selectedCount: (count: number) => string;
  removeSelected: string;
}

export interface DocumentPickerDrawerProps<T extends SelectedDocument> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  sources: DocumentPickerSource[];
  defaultSource: string;
  value: T[];
  onConfirm: (documents: T[]) => void;
  toDocument: (node: DocumentTreeNode) => T;
  labels: DocumentPickerDrawerLabels;
  /** Raise above another open drawer (the default sits at the base drawer layer). */
  zClassName?: string;
}

function useDebouncedSearch(search: string, delay = 300): string {
  const [debounced, setDebounced] = useState(search);
  useEffect(() => {
    const handle = setTimeout(() => setDebounced(search), delay);
    return () => clearTimeout(handle);
  }, [search, delay]);
  return debounced;
}

/**
 * Shell shared by every source-and-tree document picker: source select, search box, tree pane,
 * and the selection tray. Each caller injects its own sources (a `DocumentTree` bound to its own
 * api, or a richer view like a business-partner selector) and a mapper from the picked
 * `DocumentTreeNode` to its own attachment shape.
 */
export function DocumentPickerDrawer<T extends SelectedDocument>({
  open,
  onOpenChange,
  title,
  sources,
  defaultSource,
  value,
  onConfirm,
  toDocument,
  labels,
  zClassName,
}: DocumentPickerDrawerProps<T>) {
  const [source, setSource] = useState(defaultSource);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Map<string, T>>(new Map());
  const [selectionExpanded, setSelectionExpanded] = useState(true);

  const debouncedSearch = useDebouncedSearch(search);

  useEffect(() => {
    if (!open) return;
    setSource(defaultSource);
    setSearch('');
    setSelected(new Map(value.map((document) => [document.documentId, document])));
    setSelectionExpanded(value.length > 0);
    // `value` is only read when the drawer opens; later edits by the caller must not reset the picker.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, defaultSource]);

  useEffect(() => {
    setSelectionExpanded((current) => current || selected.size > 0);
  }, [selected.size]);

  const toggle = (node: DocumentTreeNode, checked: boolean) => {
    setSelected((current) => {
      const next = new Map(current);
      if (checked) next.set(node.id, toDocument(node));
      else next.delete(node.id);
      return next;
    });
  };

  const handleConfirm = () => {
    onConfirm([...selected.values()]);
    onOpenChange(false);
  };

  const selectedList = useMemo(() => [...selected.values()], [selected]);
  const selectedIds = useMemo(() => new Set(selected.keys()), [selected]);
  const hasSelection = selectedList.length > 0;

  const sourceOptions = sources.map((s) => ({ value: s.value, label: s.label }));
  const activeSource = sources.find((s) => s.value === source);

  const mainPaneClassName = hasSelection
    ? selectionExpanded
      ? 'w-[490px]'
      : 'w-[678px]'
    : 'flex-1';

  return (
    <DrawerShell
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      maxWidthClass="max-w-[750px]"
      zClassName={zClassName}
      overlayClassName="bg-black/40"
      headerClassName="h-20 px-6 py-5"
      footerClassName="h-[68px] px-6 py-4"
      bodyClassName="flex min-h-0 flex-1 flex-col bg-white"
      footer={
        <div className="flex w-full justify-end gap-3">
          <Button
            type="button"
            variant="outline-secondary"
            size="md"
            className="!h-9 !rounded-full"
            onClick={() => onOpenChange(false)}
          >
            {labels.cancel}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            className="!h-9 !rounded-full"
            disabled={selected.size === 0}
            onClick={handleConfirm}
          >
            {labels.confirm}
          </Button>
        </div>
      }
    >
      <div className="flex h-[72px] shrink-0 items-center gap-4 border-b border-neutral-200 px-6 py-4">
        <Select
          options={sourceOptions}
          value={source}
          onValueChange={(next) => {
            setSource(next);
            setSearch('');
          }}
          searchable={false}
          placeholder={labels.selectPlaceholder}
          className="w-[200px]"
        />

        <div className="flex h-10 min-w-0 flex-1 items-center gap-3 rounded-lg border border-neutral-200 bg-white px-3 transition-colors focus-within:border-neutral-600">
          <SearchIcon className="size-[18px] shrink-0 text-neutral-500" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={labels.searchPlaceholder}
            className="min-w-0 flex-1 bg-transparent text-[13px] leading-5 text-neutral-900 outline-none placeholder:text-neutral-500"
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div className={`${mainPaneClassName} min-h-0 min-w-0 flex-shrink-0 bg-white`}>
          {activeSource?.render({ search: debouncedSearch.trim(), selectedIds, onToggle: toggle })}
        </div>

        {hasSelection && (
          <SelectedDocumentsPanel
            documents={selectedList}
            expanded={selectionExpanded}
            onToggleExpanded={() => setSelectionExpanded((current) => !current)}
            labels={{
              selectedCount: labels.selectedCount(selectedList.length),
              removeSelected: labels.removeSelected,
            }}
            onRemove={(documentId) => {
              setSelected((current) => {
                const next = new Map(current);
                next.delete(documentId);
                return next;
              });
            }}
          />
        )}
      </div>
    </DrawerShell>
  );
}
