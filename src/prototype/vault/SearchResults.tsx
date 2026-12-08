import { useState } from 'react';
import { Building2 } from 'lucide-react';
import { FileTypeIcon, getFileTypeCategory } from '@business-control-ui/ui';
import { PARTNERS } from '@/features/drafting/fixtures/partners';
import { formatDate } from './files';
import type { VaultItem } from './vault-store';

type Tab = 'all' | 'documents' | 'partners';

const TYPES = ['Folder', 'PDF', 'Word', 'Spreadsheet', 'Image', 'Other'] as const;
type TypeName = (typeof TYPES)[number];

function typeOf(item: VaultItem): TypeName {
  if (item.is_folder) return 'Folder';
  switch (getFileTypeCategory(item.name)) {
    case 'pdf':
      return 'PDF';
    case 'word':
      return 'Word';
    case 'excel':
    case 'csv':
      return 'Spreadsheet';
    case 'image':
      return 'Image';
    default:
      return 'Other';
  }
}

function Highlight({ text, query }: { text: string; query: string }) {
  const at = text.toLowerCase().indexOf(query.toLowerCase());
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-xs bg-yellow-200">{text.slice(at, at + query.length)}</mark>
      {text.slice(at + query.length)}
    </>
  );
}

/** "My Documents / Contracts": where a result lives. */
function location(items: VaultItem[], item: VaultItem): string {
  const parent = items.find((i) => i.id === item.parent_id);
  return parent ? `${location(items, parent)} / ${parent.name}` : 'My Documents';
}

const ROW =
  'flex w-full cursor-pointer items-center gap-3 border-b border-neutral-100 px-6 py-3 text-left hover:bg-neutral-50';

/** Global search results; they replace the content column while there is a keyword. */
export function SearchResults({
  items,
  query,
  onOpen,
  onOpenPartner,
}: {
  items: VaultItem[];
  query: string;
  onOpen: (item: VaultItem, results: VaultItem[]) => void;
  onOpenPartner: () => void;
}) {
  const [tab, setTab] = useState<Tab>('all');
  const [type, setType] = useState<TypeName | ''>('');
  const needle = query.toLowerCase();
  const documents = items.filter(
    (i) => i.name.toLowerCase().includes(needle) && (!type || typeOf(i) === type),
  );
  const partners = PARTNERS.filter((p) => p.name.toLowerCase().includes(needle));
  const tabs: Array<{ id: Tab; label: string; count: number }> = [
    { id: 'all', label: 'All', count: documents.length + partners.length },
    { id: 'documents', label: 'Documents', count: documents.length },
    { id: 'partners', label: 'Partners', count: partners.length },
  ];
  const showDocuments = tab !== 'partners' && documents.length > 0;
  const showPartners = tab !== 'documents' && partners.length > 0;

  return (
    <main className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-6">
        <div role="tablist" className="flex gap-6">
          {tabs.map(({ id, label, count }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`cursor-pointer border-b-2 py-3 text-sm font-medium ${
                tab === id
                  ? 'border-brand-600 text-neutral-900'
                  : 'border-transparent text-neutral-500'
              }`}
            >
              {label} ({count})
            </button>
          ))}
        </div>
        {tab !== 'partners' && (
          <select
            value={type}
            onChange={(event) => setType(event.target.value as TypeName | '')}
            aria-label="File type"
            className="h-8 rounded-full border border-neutral-200 bg-white px-3 text-sm"
          >
            <option value="">All types</option>
            {TYPES.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        {showDocuments && (
          <ul aria-label="Documents">
            {documents.map((item) => (
              <li key={item.id}>
                <button type="button" className={ROW} onClick={() => onOpen(item, documents)}>
                  <FileTypeIcon
                    isFolder={item.is_folder}
                    fileName={item.name}
                    className="size-6 shrink-0"
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
                      <Highlight text={item.name} query={query} />
                    </span>
                    <span className="block truncate text-xs text-neutral-500">
                      {location(items, item)} · {formatDate(item.updated_at)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {showPartners && (
          <ul aria-label="Partners">
            {partners.map((partner) => (
              <li key={partner.id}>
                <button type="button" className={ROW} onClick={onOpenPartner}>
                  <Building2 className="size-6 shrink-0 text-neutral-500" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
                      <Highlight text={partner.name} query={query} />
                    </span>
                    <span className="block truncate text-xs text-neutral-500">
                      Business partner
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {!showDocuments && !showPartners && (
          <p className="px-6 py-16 text-center text-sm text-neutral-500">
            No results for “{query}”
          </p>
        )}
      </div>
    </main>
  );
}
