import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  EllipsisVertical,
  FilePlus2,
  FileSignature,
  FileText,
  Files,
  House,
  Info,
  LayoutGrid,
  Receipt,
  ReceiptText,
  Search,
  Settings,
  ShieldCheck,
  Stamp,
  UserSearch,
} from 'lucide-react';
import type { BreadcrumbItem } from '@business-control-ui/ui';
import { useHeaderStore } from '@/stores/header-store';
import { PreviewOverlay } from './RepositoryOverlays';
import { Beta, EmptyView, OnboardingView } from './RepositoryViews';
import type { VaultAction } from './vault/actions';
import { DocumentsView } from './vault/DocumentsView';
import { downloadItems } from './vault/files';
import { FolderNameDialog, RemoveDialog } from './vault/FolderDialogs';
import { MoveDrawer } from './vault/MoveDrawer';
import { SearchResults } from './vault/SearchResults';
import { ShareDrawer } from './vault/ShareDrawer';
import { UpdateDrawer } from './vault/UpdateDrawer';
import { UploadDropArea } from './vault/UploadDropArea';
import { UploadOptionsDialog } from './vault/UploadOptionsDialog';
import { UploadTray } from './vault/UploadTray';
import { useVaultStore, type VaultItem } from './vault/vault-store';

/**
 * Prototype Document Repository, from Figma "Document-Automation" → "Onboarding" (node
 * 1494:16994), with document-repository's My Documents interactions on mock data (./vault).
 * An empty vault shows the first-time onboarding, or the empty state when `view` is set.
 */

const ONBOARDING = '/drafts/onboarding';

const platform = [
  { label: 'Document', icon: FileText, active: true },
  { label: 'Sales Transaction', icon: Receipt },
  { label: 'Purchase Transaction', icon: ReceiptText },
];

const products = [
  { label: 'Tax & Compliance', by: 'by OnlinePajak' },
  { label: 'Finance & Risk', by: 'by Credor' },
  { label: 'Insights & Commerce', by: 'by Covia' },
];

const categories = [
  { title: 'Compliance Documents', body: 'Manage compliance documents with guided requirements.' },
  {
    title: 'My Documents',
    body: 'Manage documents freely based on your company’s needs.',
    active: true,
  },
  { title: 'Business Partner Documents', body: 'Manage shared documents with clients and partners.' },
  { title: 'Projects', body: 'Manage documents and collaboration by project.' },
];

function SidebarItem({
  icon: Icon,
  label,
  active,
}: {
  icon: typeof House;
  label: string;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      aria-current={active ? 'page' : undefined}
      className={`flex w-full items-center gap-3 rounded-md border-l-4 px-3 py-2 text-left text-sm ${
        active
          ? 'border-neutral-900 bg-neutral-100 font-medium'
          : 'border-transparent hover:bg-neutral-50'
      }`}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      {label}
    </button>
  );
}

function Sidebar() {
  const company = useHeaderStore((s) => s.activeCompany);
  return (
    <aside className="hidden w-60 shrink-0 flex-col overflow-y-auto border-r border-neutral-200 md:flex">
      <button
        type="button"
        className="m-2 mt-4 flex items-start gap-2 rounded-lg border border-neutral-200 p-2 text-left"
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-xs font-semibold text-white">
          P
        </span>
        <span className="min-w-0 flex-1">
          <span className="inline-block rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] text-neutral-600">
            Corporate
          </span>
          <span className="mt-1 block text-xs font-medium leading-4">{company?.name}</span>
        </span>
        <ChevronDown className="size-4 shrink-0 text-neutral-500" aria-hidden />
      </button>
      <nav className="px-2 pt-2">
        <SidebarItem icon={House} label="Home" />
        <p className="px-3 pb-2 pt-5 text-[11px] font-semibold uppercase text-neutral-400">
          Platform
        </p>
        {platform.map((item) => (
          <SidebarItem key={item.label} {...item} />
        ))}
        <p className="px-3 pb-2 pt-5 text-[11px] font-semibold uppercase text-neutral-400">
          Products
        </p>
        {products.map((product) => (
          <button
            key={product.label}
            type="button"
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left hover:bg-neutral-50"
          >
            <span className="size-6 shrink-0 rounded-md bg-[#2259e1]" aria-hidden />
            <span>
              <span className="block text-sm leading-[18px]">{product.label}</span>
              <span className="block text-[11px] text-neutral-400">{product.by}</span>
            </span>
          </button>
        ))}
        <div className="pt-4">
          <SidebarItem icon={LayoutGrid} label="All Products" />
        </div>
      </nav>
      {/* Bottom padding keeps the floating Flow button off these items. */}
      <div className="mt-auto border-t border-neutral-200 px-2 pb-16 pt-2">
        <SidebarItem icon={Settings} label="Settings" />
        <SidebarItem icon={CircleHelp} label="Help & Support" />
        <SidebarItem icon={ChevronLeft} label="Collapse" />
      </div>
    </aside>
  );
}

const cardClass =
  'flex h-[57px] shrink-0 items-center gap-3 rounded-[14px] border border-neutral-200 bg-neutral-50 px-5 text-left text-sm font-medium hover:border-neutral-300';

function CardBody({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof House;
  title: string;
  children?: ReactNode;
}) {
  return (
    <>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-neutral-100">
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="whitespace-nowrap">
        <span className="block leading-5">{title}</span>
        {children && (
          <span className="mt-1 block text-xs font-normal leading-4 text-neutral-500">
            {children}
          </span>
        )}
      </span>
    </>
  );
}

const linkText = 'font-medium text-[#2259e1] underline';

function Header() {
  return (
    <div className="flex items-center gap-8 px-8 py-3">
      <h1 className="flex shrink-0 items-center gap-2 text-2xl font-semibold">
        Document Repository
        <Info className="size-5 text-neutral-500" aria-hidden />
      </h1>
      <div className="flex min-w-0 flex-1 items-center gap-4 overflow-x-auto">
        <Link to={ONBOARDING} className={cardClass}>
          <CardBody icon={FilePlus2} title="Draft Document">
            <Beta />
          </CardBody>
        </Link>
        <button type="button" className={cardClass}>
          <CardBody icon={FileSignature} title="e-Sign">
            0 used • <span className={linkText}>Top up</span>
          </CardBody>
        </button>
        <button type="button" className={cardClass}>
          <CardBody icon={Stamp} title="e-Meterai">
            0 left • <span className={linkText}>Top up</span>
          </CardBody>
        </button>
        <button type="button" className={cardClass}>
          <CardBody icon={ShieldCheck} title="e-Sign Verification">
            <span className={linkText}>Manage KYC</span>
          </CardBody>
        </button>
        <button type="button" className={cardClass}>
          <CardBody icon={UserSearch} title="Find an Expert" />
        </button>
        <button type="button" className={cardClass}>
          <CardBody icon={Files} title="Draft Lists" />
        </button>
      </div>
      <button type="button" aria-label="See more actions" className="shrink-0">
        <EllipsisVertical className="size-5" aria-hidden />
      </button>
    </div>
  );
}

function Toast() {
  const toast = useVaultStore((s) => s.toast);
  const notify = useVaultStore((s) => s.notify);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => notify(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast, notify]);
  if (!toast) return null;
  return (
    <div
      role="status"
      className="fixed right-6 top-6 z-[90] w-[380px] max-w-[calc(100vw-3rem)] rounded-lg bg-neutral-900 px-4 py-3 text-sm text-white shadow-lg"
    >
      {toast}
    </div>
  );
}

function useDebounced(value: string, ms = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), ms);
    return () => window.clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

/** Root-first path of the folder, for the breadcrumbs. */
function folderPath(items: VaultItem[], folderId: string | null): BreadcrumbItem[] {
  const folder = items.find((item) => item.id === folderId);
  if (!folder) return [{ id: undefined, name: 'My Documents' }];
  return [...folderPath(items, folder.parent_id), { id: folder.id, name: folder.name }];
}

type Dialog = Extract<
  VaultAction,
  { type: 'addFolder' | 'rename' | 'update' | 'move' | 'remove' | 'share' }
>;

export function DocumentRepositoryPage() {
  const search = useSearch({ strict: false }) as { view?: 'empty' | 'documents'; folder?: string };
  const navigate = useNavigate();
  const items = useVaultStore((s) => s.items);
  const notify = useVaultStore((s) => s.notify);
  const [keyword, setKeyword] = useState('');
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [preview, setPreview] = useState<{ ids: string[]; index: number } | null>(null);
  const query = useDebounced(keyword.trim());

  // Opened straight on the list (a reload, a shared link): fill it with the sample vault.
  const [openedOnList] = useState(search.view === 'documents');
  useEffect(() => {
    const vault = useVaultStore.getState();
    if (openedOnList && vault.items.length === 0) vault.seed();
  }, [openedOnList]);

  const folder = items.find((item) => item.is_folder && item.id === search.folder);
  const folderId = folder?.id ?? null;
  const screen = items.length ? 'documents' : search.view ? 'empty' : 'onboarding';
  const previewDocuments = preview
    ? preview.ids.flatMap((id) => items.find((item) => item.id === id) ?? [])
    : [];

  const openFolder = useCallback(
    (id: string | null) => {
      setKeyword('');
      void navigate({
        to: '/document-repository',
        search: { view: 'documents', ...(id ? { folder: id } : {}) },
      });
    },
    [navigate],
  );
  const openPreview = (item: VaultItem, list: VaultItem[]) => {
    const files = list.filter((entry) => !entry.is_folder);
    setPreview({
      ids: files.map((entry) => entry.id),
      index: files.findIndex((entry) => entry.id === item.id),
    });
  };
  const closePreview = useCallback(() => setPreview(null), []);
  const closeDialog = () => setDialog(null);

  const onAction = (action: VaultAction) => {
    if (action.type === 'open') {
      if (action.item.is_folder) openFolder(action.item.id);
      else {
        openPreview(
          action.item,
          items.filter((item) => item.parent_id === action.item.parent_id),
        );
      }
    } else if (action.type === 'download') {
      const files = action.items.flatMap((item) =>
        item.is_folder ? items.filter((i) => i.parent_id === item.id && !i.is_folder) : [item],
      );
      void downloadItems(files).then((saved) =>
        notify(saved ? 'Download started' : 'There is no file to download in this prototype'),
      );
    } else if (action.type === 'unavailable') {
      notify(`${action.feature} is not part of this prototype`);
    } else {
      setDialog(action);
    }
  };

  const siblings = (parentId: string | null) =>
    items.filter((item) => item.is_folder && item.parent_id === parentId).map((item) => item.name);

  return (
    <div className="flex h-screen bg-white text-neutral-900">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 shrink-0 items-center justify-end gap-2 px-4">
          <span className="flex size-7 items-center justify-center rounded-full bg-neutral-900 text-xs font-semibold text-white">
            P
          </span>
          <ChevronDown className="size-4 text-neutral-500" aria-hidden />
        </div>
        <UploadDropArea parentId={folderId} folderName={folder?.name ?? 'My Documents'}>
          {(openFilePicker) =>
            screen === 'onboarding' ? (
              <OnboardingView onUpload={openFilePicker} />
            ) : (
              <>
                <Header />
                <label className="mx-8 my-3 flex h-12 shrink-0 items-center gap-3 rounded-lg border border-neutral-200 px-4">
                  <Search className="size-4 text-neutral-500" aria-hidden />
                  <input
                    type="search"
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                    placeholder="Search..."
                    aria-label="Search"
                    className="min-w-0 flex-1 text-sm outline-none"
                  />
                </label>
                <div className="flex min-h-0 flex-1 border-t border-neutral-200">
                  <Categories
                    onSelect={(title) =>
                      title === 'My Documents'
                        ? openFolder(null)
                        : notify(`${title} is not part of this prototype`)
                    }
                  />
                  {query ? (
                    <SearchResults
                      items={items}
                      query={query}
                      onOpen={(item, results) =>
                        item.is_folder ? openFolder(item.id) : openPreview(item, results)
                      }
                      onOpenPartner={() =>
                        notify('Partner workspaces are not part of this prototype')
                      }
                    />
                  ) : screen === 'documents' ? (
                    <DocumentsView
                      key={folderId ?? 'root'}
                      items={items.filter((item) => item.parent_id === folderId)}
                      breadcrumbs={folderPath(items, folderId)}
                      onNavigate={openFolder}
                      onUpload={openFilePicker}
                      onAction={onAction}
                    />
                  ) : (
                    <EmptyView onUpload={openFilePicker} />
                  )}
                </div>
              </>
            )
          }
        </UploadDropArea>
      </div>

      {preview && previewDocuments[preview.index] && (
        <PreviewOverlay
          documents={previewDocuments}
          index={preview.index}
          onIndexChange={(index) => setPreview({ ...preview, index })}
          onAction={onAction}
          onClose={closePreview}
        />
      )}

      {dialog?.type === 'addFolder' && (
        <FolderNameDialog
          title="Add Folder"
          siblings={siblings(folderId)}
          onSubmit={(name) => {
            useVaultStore.getState().createFolder(name, folderId);
            closeDialog();
            notify('Folder created successfully');
          }}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'rename' && (
        <FolderNameDialog
          title="Rename Folder"
          initialName={dialog.item.name}
          siblings={siblings(dialog.item.parent_id)}
          onSubmit={(name) => {
            useVaultStore.getState().renameFolder(dialog.item.id, name);
            closeDialog();
            notify('Folder renamed successfully');
          }}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'update' && (
        <UpdateDrawer
          item={dialog.item}
          onSave={(changes) => {
            useVaultStore.getState().updateDocument(dialog.item.id, changes);
            closeDialog();
            notify('Document updated successfully');
          }}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'move' && (
        <MoveDrawer
          items={dialog.items}
          onMoved={(parentId) => {
            useVaultStore.getState().move(
              dialog.items.map((item) => item.id),
              parentId,
            );
            closeDialog();
            notify(dialog.items.length === 1 ? 'Document moved' : 'Documents moved');
          }}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'remove' && (
        <RemoveDialog
          items={dialog.items}
          onConfirm={() => {
            useVaultStore.getState().remove(dialog.items.map((item) => item.id));
            closeDialog();
            notify(dialog.items.length === 1 ? 'Removed successfully' : 'Documents removed');
          }}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'share' && (
        <ShareDrawer itemId={dialog.item.id} onClose={closeDialog} />
      )}

      <UploadOptionsDialog />
      <UploadTray />
      <Toast />
    </div>
  );
}

function Categories({ onSelect }: { onSelect: (title: string) => void }) {
  return (
    <section className="w-[272px] shrink-0 overflow-y-auto border-r border-neutral-200">
      <h2 className="border-b border-neutral-200 px-4 py-4 text-base font-semibold">Category</h2>
      <ul className="divide-y divide-neutral-200">
        {categories.map((category) => (
          <li key={category.title} className="py-3">
            <button
              type="button"
              onClick={() => onSelect(category.title)}
              className={`flex w-full cursor-pointer items-center gap-3 border-l-4 px-5 py-2 text-left ${
                category.active ? 'border-neutral-900' : 'border-transparent'
              }`}
            >
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1 text-[13px] font-semibold">
                  {category.title}
                  <Info className="size-4 shrink-0 text-neutral-500" aria-hidden />
                </span>
                <span className="mt-1 block text-xs leading-4 text-neutral-500">
                  {category.body}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
