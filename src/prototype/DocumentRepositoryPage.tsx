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
import { useHeaderStore } from '@/stores/header-store';
import { usePrototypeStore } from './prototype-store';
import { PreviewOverlay, UploadOverlay } from './RepositoryOverlays';
import {
  Beta,
  DocumentsView,
  EmptyView,
  OnboardingView,
  type RepositoryDocument,
} from './RepositoryViews';
import { sampleDocument } from './sample-document';

/**
 * Prototype Document Repository, from Figma "Document-Automation" → "Onboarding" (node
 * 1494:16994). `view` picks the screen: first-time onboarding (default), empty state, or the
 * document list after an upload.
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

const SAMPLE_UPLOADED_AT = new Date(2026, 11, 7, 10, 0);

export function DocumentRepositoryPage() {
  const view = (useSearch({ strict: false }) as { view?: 'empty' | 'documents' }).view;
  const navigate = useNavigate();
  const uploads = usePrototypeStore((s) => s.uploads);
  const addUploads = usePrototypeStore((s) => s.addUploads);
  const sampleDocx = usePrototypeStore((s) => s.sampleDocx);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [preview, setPreview] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Opened straight on the list (no upload yet): show the sample agreement.
  const [fallback] = useState<RepositoryDocument>(() => ({
    name: `Perjanjian_Jasa.${sampleDocx ? 'docx' : 'pdf'}`,
    file: sampleDocument(),
    uploadedAt: SAMPLE_UPLOADED_AT,
  }));
  const documents = uploads.length ? uploads : [fallback];

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const openUpload = () => setUploadOpen(true);
  const closePreview = useCallback(() => setPreview(null), []);
  const onUploaded = useCallback(
    (added: RepositoryDocument[]) => {
      addUploads(added);
      void navigate({ to: '/document-repository', search: { view: 'documents' } });
    },
    [addUploads, navigate],
  );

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
        {view ? (
          <>
            <Header />
            <label className="mx-8 my-3 flex items-center gap-3 rounded-lg border border-neutral-200 px-4 py-3">
              <Search className="size-4 text-neutral-500" aria-hidden />
              <input
                type="search"
                placeholder="Search..."
                aria-label="Search"
                className="min-w-0 flex-1 text-sm outline-none"
              />
            </label>
            <div className="flex min-h-0 flex-1 border-t border-neutral-200">
              <Categories />
              {view === 'documents' ? (
                <DocumentsView documents={documents} onUpload={openUpload} onOpen={setPreview} />
              ) : (
                <EmptyView onUpload={openUpload} />
              )}
            </div>
          </>
        ) : (
          <OnboardingView onUpload={openUpload} />
        )}
      </div>
      <UploadOverlay
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        onUploaded={onUploaded}
        onToast={setToast}
      />
      {preview !== null && (
        <PreviewOverlay
          documents={documents}
          index={preview}
          onIndexChange={setPreview}
          onClose={closePreview}
        />
      )}
      {toast && (
        <div
          role="status"
          className="fixed right-6 top-6 z-[60] rounded-lg bg-neutral-900 px-4 py-3 text-sm text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

function Categories() {
  return (
    <section className="w-[272px] shrink-0 overflow-y-auto border-r border-neutral-200">
      <h2 className="border-b border-neutral-200 px-4 py-4 text-base font-semibold">Category</h2>
      <ul className="divide-y divide-neutral-200">
        {categories.map((category) => (
          <li key={category.title} className="py-3">
            <button
              type="button"
              className={`flex w-full items-center gap-3 border-l-4 px-5 py-2 text-left ${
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
