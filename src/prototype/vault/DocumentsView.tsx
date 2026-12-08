import { useMemo, useState } from 'react';
import {
  Download,
  Folder,
  FolderInput,
  Lock,
  PenLine,
  Stamp,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  Breadcrumb,
  Checkbox,
  FileTypeIcon,
  Pagination,
  SortableHeader,
  StatusPill,
  type BreadcrumbItem,
} from '@business-control-ui/ui';
import type { VaultAction } from './actions';
import { formatDate } from './files';
import { RowMenu } from './RowMenu';
import { StatusFilter, type StatusValue } from './StatusFilter';
import type { VaultItem } from './vault-store';

type SortField = 'name' | 'created_at' | 'updated_at';

const PILL =
  'flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-neutral-200 px-4 text-sm font-medium text-neutral-700 hover:bg-neutral-50';
const BULK =
  'flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm font-medium text-neutral-700 hover:bg-neutral-100';
const HEAD =
  'sticky top-0 z-10 h-12 border-b border-r border-neutral-200 bg-neutral-50 px-4 text-left text-[13px] font-medium text-neutral-500';
const CELL = 'h-12 border-b border-neutral-200 px-4 py-2';

function Statuses({ item }: { item: VaultItem }) {
  if (!item.sign_status && !item.stamp_status) return <>-</>;
  return (
    <span className="flex flex-wrap gap-1">
      {item.sign_status && (
        <StatusPill
          variant={item.sign_status === 'SIGNED' ? 'success' : 'warning'}
          label={item.sign_status === 'SIGNED' ? 'Signed' : 'Signing'}
        />
      )}
      {item.stamp_status && (
        <StatusPill
          variant={item.stamp_status === 'STAMPED' ? 'success' : 'warning'}
          label={item.stamp_status === 'STAMPED' ? 'Stamped' : 'Stamping'}
        />
      )}
    </span>
  );
}

function BulkBar({
  selected,
  onClear,
  onAction,
}: {
  selected: VaultItem[];
  onClear: () => void;
  onAction: (action: VaultAction) => void;
}) {
  const locked = selected.some(
    (i) => i.sign_status === 'IN_PROGRESS_SIGNING' || i.stamp_status === 'IN_PROGRESS',
  );
  return (
    <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
      <button type="button" aria-label="Clear selection" onClick={onClear} className={BULK}>
        <X className="size-4" aria-hidden />
      </button>
      <p className="mr-2 whitespace-nowrap text-sm font-medium">{selected.length} selected</p>
      <button
        type="button"
        className={BULK}
        onClick={() => onAction({ type: 'unavailable', feature: 'e-Meterai' })}
      >
        <Stamp className="size-4" aria-hidden />
        Bulk e-Meterai
      </button>
      <button
        type="button"
        className={BULK}
        onClick={() => onAction({ type: 'unavailable', feature: 'e-Sign' })}
      >
        <PenLine className="size-4" aria-hidden />
        Bulk e-Sign
      </button>
      <button
        type="button"
        className={BULK}
        onClick={() => onAction({ type: 'download', items: selected })}
      >
        <Download className="size-4" aria-hidden />
        Download
      </button>
      <button
        type="button"
        className={BULK}
        onClick={() => onAction({ type: 'move', items: selected })}
      >
        <FolderInput className="size-4" aria-hidden />
        Move
      </button>
      <button
        type="button"
        disabled={locked}
        title={locked ? 'A selected document is being signed or stamped' : undefined}
        className={`${BULK} disabled:cursor-not-allowed disabled:opacity-40`}
        onClick={() => onAction({ type: 'remove', items: selected })}
      >
        <Trash2 className="size-4" aria-hidden />
        Remove
      </button>
    </div>
  );
}

/** One folder of My Documents: breadcrumbs, table, bulk actions and pagination. */
export function DocumentsView({
  items,
  breadcrumbs,
  onNavigate,
  onUpload,
  onAction,
}: {
  /** The folder's direct children. */
  items: VaultItem[];
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (folderId: string | null) => void;
  onUpload: () => void;
  onAction: (action: VaultAction) => void;
}) {
  const [sortBy, setSortBy] = useState<SortField>('updated_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [statuses, setStatuses] = useState<StatusValue[]>([]);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const rows = useMemo(() => {
    const matches = statuses.length
      ? items.filter(
          (i) =>
            (i.sign_status && statuses.includes(i.sign_status)) ||
            (i.stamp_status && statuses.includes(i.stamp_status)),
        )
      : items;
    const direction = sortOrder === 'asc' ? 1 : -1;
    // Folders stay on top whatever the sort.
    return [...matches].sort(
      (a, b) =>
        Number(b.is_folder) - Number(a.is_folder) || a[sortBy].localeCompare(b[sortBy]) * direction,
    );
  }, [items, statuses, sortBy, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(rows.length / perPage));
  const current = Math.min(page, totalPages);
  const visible = rows.slice((current - 1) * perPage, current * perPage);
  const selected = items.filter((i) => selectedIds.includes(i.id));
  const selectable = visible.filter((i) => !i.is_shared);
  const picked = selectable.filter((i) => selectedIds.includes(i.id)).length;

  const sort = (field: SortField) => {
    setSortOrder(field === sortBy && sortOrder === 'asc' ? 'desc' : 'asc');
    setSortBy(field);
    setPage(1);
  };
  const act = (action: VaultAction) => {
    if (action.type === 'move' || action.type === 'remove') setSelectedIds([]);
    onAction(action);
  };
  const header = (field: SortField, label: string) => (
    <th
      className={HEAD}
      aria-sort={
        sortBy === field ? (sortOrder === 'asc' ? 'ascending' : 'descending') : undefined
      }
    >
      <SortableHeader
        label={label}
        field={field}
        currentSortBy={sortBy}
        currentSortOrder={sortOrder}
        onSort={sort}
      />
    </th>
  );

  return (
    <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
      <div className="flex min-h-14 shrink-0 items-center justify-between gap-3 border-b border-neutral-200 px-4 py-3">
        {selected.length > 0 ? (
          <BulkBar selected={selected} onClear={() => setSelectedIds([])} onAction={act} />
        ) : (
          <>
            <Breadcrumb
              items={breadcrumbs}
              ariaLabel="Folder path"
              onItemClick={(id) => onNavigate(id ?? null)}
            />
            <div className="flex gap-2">
              <button type="button" className={PILL} onClick={() => act({ type: 'addFolder' })}>
                <Folder className="size-4" aria-hidden />
                Add Folder
              </button>
              <button type="button" onClick={onUpload} className={PILL}>
                <Upload className="size-4" aria-hidden />
                Upload Document
              </button>
            </div>
          </>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-sm text-neutral-700">
          <thead>
            <tr>
              <th className={`${HEAD} w-12`}>
                <Checkbox
                  aria-label="Select all"
                  disabled={selectable.length === 0}
                  checked={selectable.length > 0 && picked === selectable.length}
                  indeterminate={picked > 0 && picked < selectable.length}
                  onChange={(checked) =>
                    setSelectedIds(checked ? selectable.map((i) => i.id) : [])
                  }
                />
              </th>
              {header('name', 'Name')}
              <th className={`${HEAD} w-36`}>
                <StatusFilter
                  value={statuses}
                  onChange={(next) => {
                    setStatuses(next);
                    setPage(1);
                    setSelectedIds([]);
                  }}
                />
              </th>
              {header('created_at', 'Created')}
              {header('updated_at', 'Last modified')}
              <th className={`${HEAD} w-20 border-r-0`}>Action</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <tr
                  key={item.id}
                  className={isSelected ? 'bg-brand-50' : 'hover:bg-neutral-50'}
                >
                  <td className={CELL}>
                    {item.is_shared ? (
                      <span title="Shared with you by a partner. It cannot be changed.">
                        <Lock className="size-4 text-neutral-500" aria-label="Read-only" />
                      </span>
                    ) : (
                      <Checkbox
                        aria-label={`Select ${item.name}`}
                        checked={isSelected}
                        onChange={(checked) =>
                          setSelectedIds(
                            checked
                              ? [...selectedIds, item.id]
                              : selectedIds.filter((id) => id !== item.id),
                          )
                        }
                      />
                    )}
                  </td>
                  <td className={CELL}>
                    <button
                      type="button"
                      onClick={() => act({ type: 'open', item })}
                      className="flex cursor-pointer items-center gap-2 text-left font-medium hover:underline"
                    >
                      <FileTypeIcon
                        isFolder={item.is_folder}
                        fileName={item.name}
                        className="size-5 shrink-0"
                        aria-hidden
                      />
                      <span className="break-all">{item.name}</span>
                      {item.shared_with.length > 0 && (
                        <Users
                          className="size-4 shrink-0 text-neutral-500"
                          aria-label="Shared with partners"
                        />
                      )}
                    </button>
                  </td>
                  <td className={CELL}>
                    <Statuses item={item} />
                  </td>
                  {(
                    [
                      [item.created_by, item.created_at],
                      [item.updated_by, item.updated_at],
                    ] as const
                  ).map(([by, at], column) => (
                    <td key={column} className={CELL}>
                      <span className="block truncate font-medium">{by}</span>
                      <span className="block whitespace-nowrap text-xs text-neutral-500">
                        {formatDate(at)}
                      </span>
                    </td>
                  ))}
                  <td className={CELL}>
                    <RowMenu item={item} onAction={act} />
                  </td>
                </tr>
              );
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-16 text-center text-neutral-500">
                  {statuses.length ? 'No documents match your filters' : 'No documents in this folder'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        meta={{
          current_page: current,
          per_page: perPage,
          total: rows.length,
          total_pages: totalPages,
        }}
        perPage={perPage}
        labels={{
          rowsPerPage: 'Rows per page',
          rangeFromTo: ({ from, to }) => `${from} to ${to}`,
          rangeOf: ({ total }) => ` of ${total}`,
          pageOf: ({ current: at, total }) => `Page ${at} of ${total}`,
          firstPage: 'First page',
          previousPage: 'Previous page',
          nextPage: 'Next page',
          lastPage: 'Last page',
        }}
        onPageChange={(next) => {
          setPage(next);
          setSelectedIds([]);
        }}
        onPerPageChange={(next) => {
          setPerPage(next);
          setPage(1);
        }}
      />
    </main>
  );
}
