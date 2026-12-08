import { useState } from 'react';
import { FileText } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { Pagination, cn } from '@business-control-ui/ui';
import addIcon from '../assets/add.svg';
import searchIcon from '../assets/search.svg';
import { TokenCostNotice } from '../components/flow/TokenCostNotice';
import { DraftingNav } from '../components/workspace/DraftingNav';
import { useFlowCopy } from '../flow-i18n';
import { draftStatus, draftUpdatedAt, listDrafts, type DraftListStatus } from '../repository';
import { useShareCopy } from '../share-i18n';
import { useStampCopy } from '../stamp-i18n';
import { useDraftingStore } from '../store';
import type { Draft } from '../types';

const messages = {
  en: {
    title: 'All your drafts in one place',
    intro:
      'Pick up where you left off. Open a draft to keep editing, or a published one to see its final document.',
    newDraft: 'New Draft',
    search: 'Search drafts…',
    statusFilter: 'Filter by status',
    all: 'All',
    final: 'Final',
    stamped: 'Stamped',
    name: 'Title',
    reference: 'Document reference',
    status: 'Status',
    updated: 'Updated',
    open: 'Open',
    list: 'Drafts',
    empty: 'No drafts yet.',
    emptyBody: 'Start one from the Home tab with AI, or from one of your templates.',
    noMatch: 'No drafts match.',
    unpublished: 'Unpublished',
  },
  id: {
    title: 'Semua draf Anda di satu tempat',
    intro:
      'Lanjutkan dari terakhir kali. Buka draf untuk melanjutkan penyuntingan, atau draf terbit untuk melihat dokumen finalnya.',
    newDraft: 'Draf Baru',
    search: 'Cari draf…',
    statusFilter: 'Filter berdasarkan status',
    all: 'Semua',
    final: 'Final',
    stamped: 'Bermeterai',
    name: 'Judul',
    reference: 'Nomor dokumen',
    status: 'Status',
    updated: 'Diperbarui',
    open: 'Buka',
    list: 'Draf',
    empty: 'Belum ada draf.',
    emptyBody: 'Mulai dari tab Beranda dengan AI, atau dari salah satu templat Anda.',
    noMatch: 'Tidak ada draf yang cocok.',
    unpublished: 'Belum dipublikasikan',
  },
};

type StatusFilter = 'all' | DraftListStatus;

const statusTone: Record<DraftListStatus, string> = {
  unpublished: 'bg-warning-50 text-warning-700',
  stamped: 'bg-progress-50 text-progress-600',
  final: 'bg-success-50 text-success-700',
};

function StatusTag({ draft, unpublished }: { draft: Draft; unpublished: string }) {
  const { copy: shareCopy } = useShareCopy();
  const { copy: stampCopy } = useStampCopy();
  const status = draftStatus(draft);
  const label =
    status === 'unpublished'
      ? unpublished
      : status === 'stamped'
        ? stampCopy.stampedLabel
        : shareCopy.finalLabel;
  return (
    <span
      className={cn('inline-flex rounded-full px-2.5 py-1 text-xs font-medium', statusTone[status])}
    >
      {label}
    </span>
  );
}

const pillButton =
  'rounded-infinite focus-visible:ring-brand-600 flex min-h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap border border-neutral-700 bg-white px-5 py-2 text-base font-medium leading-5 tracking-[0.15px] text-neutral-800 outline-none transition-colors duration-150 hover:bg-neutral-50 focus-visible:ring-2';

/** My Draft tab: every saved draft, published or not, with search and a status filter. */
export function DraftsPage() {
  const { copy: flowCopy, locale } = useFlowCopy();
  const copy = messages[locale];
  const drafts = useDraftingStore((state) => state.drafts);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const all = listDrafts(drafts);
  const needle = query.trim().toLowerCase();
  const rows = all.filter(
    (draft) =>
      (status === 'all' || draftStatus(draft) === status) &&
      (!needle ||
        (draft.published?.name ?? draft.name).toLowerCase().includes(needle) ||
        draft.company.docRef.toLowerCase().includes(needle)),
  );
  const pageRows = rows.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.max(1, Math.ceil(rows.length / perPage));
  const dateLocale = locale === 'id' ? 'id-ID' : 'en-GB';
  const filtering = needle.length > 0 || status !== 'all';
  const statusOptions: { id: StatusFilter; label: string }[] = [
    { id: 'all', label: copy.all },
    { id: 'unpublished', label: copy.unpublished },
    { id: 'final', label: copy.final },
    { id: 'stamped', label: copy.stamped },
  ];
  const clearFilters = () => {
    setQuery('');
    setStatus('all');
    setPage(1);
  };

  return (
    <div className="flex h-screen flex-col bg-white text-neutral-800">
      <DraftingNav active="drafts" />
      <main className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto bg-[radial-gradient(ellipse_50%_45%_at_50%_45%,rgba(59,130,246,0.14),rgba(59,130,246,0.04)_55%,transparent_100%)] px-5 py-6">
        <div className="flex w-full max-w-[1400px] flex-col items-center gap-4 py-4 sm:px-5">
          <div className="flex max-w-[640px] flex-col items-center gap-2 pt-4 text-center">
            <h1 className="text-balance text-3xl font-medium tracking-[-0.01em] text-neutral-900">
              {copy.title}
            </h1>
            <p className="text-pretty text-sm leading-[22px] text-neutral-600">{copy.intro}</p>
          </div>

          <div className="flex w-full flex-col gap-6 pb-10 pt-6">
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                <label className="border-border-default focus-within:border-brand-600 focus-within:ring-brand-100 rounded-infinite hover:border-border-strong flex h-10 w-[400px] min-w-0 max-w-full items-center gap-2 border bg-white px-4 transition-[border-color,box-shadow] duration-150 focus-within:ring-[3px]">
                  <img src={searchIcon} alt="" width={16} height={16} />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setPage(1);
                    }}
                    placeholder={copy.search}
                    aria-label={copy.search}
                    className="min-w-0 flex-1 bg-transparent text-sm text-neutral-900 outline-none placeholder:text-neutral-500"
                  />
                </label>
                <div
                  role="radiogroup"
                  aria-label={copy.statusFilter}
                  className="flex flex-wrap items-center gap-2"
                >
                  {statusOptions.map((option) => {
                    const checked = status === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        onClick={() => {
                          setStatus(option.id);
                          setPage(1);
                        }}
                        className={cn(
                          'rounded-infinite focus-visible:ring-brand-600 h-8 border px-3 text-sm font-medium outline-none transition-colors duration-150 focus-visible:ring-2',
                          checked
                            ? 'border-brand-600 bg-brand-50 text-brand-700'
                            : 'border-border-default bg-white text-neutral-700 hover:bg-neutral-50',
                        )}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <Link to="/drafts/onboarding" className={pillButton}>
                <img src={addIcon} alt="" width={18} height={18} />
                {copy.newDraft}
              </Link>
            </div>

            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
              <div className={cn('overflow-x-auto', all.length === 0 && 'hidden')}>
                <table
                  className="w-full min-w-[760px] table-fixed text-left text-sm"
                  aria-label={copy.list}
                >
                  <thead className="bg-neutral-50 text-xs text-neutral-600">
                    <tr>
                      <th scope="col" className="w-[38%] px-5 py-3.5 font-medium">
                        {copy.name}
                      </th>
                      <th scope="col" className="w-[20%] px-5 py-3.5 font-medium">
                        {copy.reference}
                      </th>
                      <th scope="col" className="w-[16%] px-5 py-3.5 font-medium">
                        {copy.status}
                      </th>
                      <th scope="col" className="w-[16%] px-5 py-3.5 font-medium">
                        {copy.updated}
                      </th>
                      <th scope="col" className="w-32 px-5 py-3.5 font-medium">
                        <span className="sr-only">{copy.open}</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageRows.map((draft) => (
                      <DraftRow
                        key={draft.id}
                        draft={draft}
                        dateLocale={dateLocale}
                        openLabel={copy.open}
                        unpublished={copy.unpublished}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
              {all.length === 0 ? (
                <div className="flex flex-col items-center gap-3 px-5 py-14 text-center">
                  <span className="grid size-12 place-items-center rounded-full bg-neutral-100">
                    <FileText className="size-6 text-neutral-500" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-medium text-neutral-800">{copy.empty}</p>
                  <p className="max-w-[44ch] text-pretty text-sm text-neutral-600">
                    {copy.emptyBody}
                  </p>
                  <Link to="/drafts/onboarding" className={cn(pillButton, 'mt-2')}>
                    <img src={addIcon} alt="" width={18} height={18} />
                    {copy.newDraft}
                  </Link>
                </div>
              ) : rows.length === 0 ? (
                <p role="status" className="px-5 py-12 text-center text-sm text-neutral-500">
                  {copy.noMatch}{' '}
                  {filtering && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="text-link hover:text-link-hover focus-visible:ring-brand-600 rounded-xs font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2"
                    >
                      {flowCopy.clearFilters}
                    </button>
                  )}
                </p>
              ) : (
                <Pagination
                  meta={{
                    current_page: page,
                    per_page: perPage,
                    total: rows.length,
                    total_pages: totalPages,
                  }}
                  perPage={perPage}
                  labels={{
                    rowsPerPage: flowCopy.rowsPerPage,
                    rangeFromTo: ({ from, to }) => flowCopy.rangeFromTo(from, to),
                    rangeOf: ({ total }) => flowCopy.rangeOf(total),
                    pageOf: ({ current, total }) => flowCopy.pageOf(current, total),
                    firstPage: flowCopy.firstPage,
                    previousPage: flowCopy.previousPage,
                    nextPage: flowCopy.nextPage,
                    lastPage: flowCopy.lastPage,
                  }}
                  onPageChange={setPage}
                  onPerPageChange={(value) => {
                    setPerPage(value);
                    setPage(1);
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </main>
      <TokenCostNotice />
    </div>
  );
}

function DraftRow({
  draft,
  dateLocale,
  openLabel,
  unpublished,
}: {
  draft: Draft;
  dateLocale: string;
  openLabel: string;
  unpublished: string;
}) {
  const updatedAt = new Date(draftUpdatedAt(draft));
  return (
    <tr className="border-t border-neutral-100 transition-colors hover:bg-neutral-50">
      <td className="px-5 py-4 font-medium leading-6 text-neutral-900">
        <span className="flex items-start gap-3">
          <FileText aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-neutral-500" />
          <span className="break-words">{draft.published?.name ?? draft.name}</span>
        </span>
      </td>
      <td className="break-words px-5 py-4 tabular-nums text-neutral-600">
        {draft.company.docRef || '—'}
      </td>
      <td className="px-5 py-4">
        <StatusTag draft={draft} unpublished={unpublished} />
      </td>
      <td className="px-5 py-4 tabular-nums text-neutral-600">
        <time dateTime={draftUpdatedAt(draft)} title={updatedAt.toLocaleString(dateLocale)}>
          {updatedAt.toLocaleDateString(dateLocale, {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
          <span className="mt-1 block text-xs">
            {updatedAt.toLocaleTimeString(dateLocale, { hour: '2-digit', minute: '2-digit' })}
          </span>
        </time>
      </td>
      <td className="px-5 py-4 text-right">
        <Link
          to={draft.published ? '/drafts/$draftId/pdf' : '/drafts/$draftId'}
          params={{ draftId: draft.id }}
          search={draft.published ? undefined : { from: 'drafts' }}
          className="rounded-infinite border-border-default focus-visible:ring-brand-600 inline-flex min-h-9 items-center justify-center whitespace-nowrap border bg-white px-4 text-sm font-medium text-neutral-800 outline-none transition-colors duration-150 hover:bg-neutral-100 focus-visible:ring-2"
        >
          {openLabel}
        </Link>
      </td>
    </tr>
  );
}
