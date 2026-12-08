import { useState, type SVGProps } from 'react';
import { cn } from '../lib/cn';
import { Checkbox } from './checkbox';
import { FileTypeIcon } from './file-type-icon';

export interface DocumentTreeNode {
  id: string;
  name: string;
  isFolder: boolean;
  childrenCount: number;
  mimeType: string | null;
  isLink?: boolean;
  /** Byte size, carried through so a caller can build an attachment payload without a second lookup. */
  fileSize?: string | null;
  /** Repository category the node lives under (`legal`/`general`/`workspace`), same purpose. */
  documentType?: string;
}

export interface DocumentTreeLevel {
  data?: DocumentTreeNode[];
  isLoading: boolean;
  error?: unknown;
}

export interface DocumentTreeProps {
  /**
   * One tree level. Called with the node whose children are being fetched (`undefined` for the
   * root) and the live search term (only ever non-empty at the root — expanding a folder always
   * clears it, matching the flat whole-tree search result). Each app binds its own api client,
   * query keys, and "is this tree active" gating in the closure it passes in.
   */
  useLevel: (parentId: string | undefined, search: string) => DocumentTreeLevel;
  search: string;
  selectedIds: Set<string>;
  onToggle: (node: DocumentTreeNode, checked: boolean) => void;
  labels: { loading: string; empty: string };
  /** Lets a folder itself be checked (attached as a whole), not just expanded. Default `false`. */
  selectableFolders?: boolean;
  /** Browse-only: no checkboxes, file rows aren't clickable. Folders still expand. Default `false`. */
  readOnly?: boolean;
}

function CaretRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M10 7l5 5-5 5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CaretDownIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M7 10l5 5 5-5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Shared lazy document tree used by every repository document picker. Searching intentionally
 * renders the backend's flat whole-tree results — expanding a folder while a search is active
 * would otherwise show a stale, unrelated child list.
 */
export function DocumentTree(props: DocumentTreeProps) {
  return (
    <div className="h-full overflow-y-auto">
      <DocumentTreeNodeList {...props} parentId={undefined} depth={0} />
    </div>
  );
}

interface DocumentTreeNodeListProps extends DocumentTreeProps {
  parentId?: string;
  depth: number;
}

function DocumentTreeNodeList({
  useLevel,
  parentId,
  search,
  depth,
  selectedIds,
  onToggle,
  labels,
  selectableFolders,
  readOnly,
}: DocumentTreeNodeListProps) {
  const { data = [], isLoading, error } = useLevel(parentId, depth === 0 ? search : '');

  if (isLoading) {
    return depth === 0 ? (
      <div className="flex h-full items-center justify-center px-6 py-12 text-sm text-neutral-500">
        {labels.loading}
      </div>
    ) : null;
  }

  if (error) {
    return depth === 0 ? (
      <div className="text-error-600 flex h-full items-center justify-center px-6 py-12 text-center text-sm">
        {error instanceof Error ? error.message : String(error)}
      </div>
    ) : null;
  }

  if (data.length === 0) {
    return depth === 0 ? (
      <div className="flex h-full items-center justify-center px-6 py-12 text-sm text-neutral-500">
        {labels.empty}
      </div>
    ) : null;
  }

  return (
    <ul>
      {data.map((node) => (
        <DocumentTreeNodeRow
          key={node.id}
          useLevel={useLevel}
          node={node}
          search={search}
          depth={depth}
          selectedIds={selectedIds}
          onToggle={onToggle}
          labels={labels}
          selectableFolders={selectableFolders}
          readOnly={readOnly}
        />
      ))}
    </ul>
  );
}

interface DocumentTreeNodeRowProps extends DocumentTreeProps {
  node: DocumentTreeNode;
  depth: number;
}

function DocumentTreeNodeRow({
  useLevel,
  node,
  search,
  depth,
  selectedIds,
  onToggle,
  labels,
  selectableFolders,
  readOnly,
}: DocumentTreeNodeRowProps) {
  const checked = selectedIds.has(node.id);
  const isExpandable = node.isFolder && !search && node.childrenCount > 0;
  const isSelectable = !readOnly && (!node.isFolder || selectableFolders);
  const [expanded, setExpanded] = useState(false);

  return (
    <li>
      <div
        className="flex min-h-11 items-center gap-3 border-b border-neutral-200 bg-white pr-5 hover:bg-neutral-50"
        style={{ paddingLeft: `${20 + depth * 24}px` }}
      >
        {isExpandable ? (
          <button
            type="button"
            tabIndex={-1}
            aria-hidden
            onClick={() => setExpanded((value) => !value)}
            className="cursor-pointer text-neutral-600"
          >
            {expanded ? (
              <CaretDownIcon className="size-4" />
            ) : (
              <CaretRightIcon className="size-4" />
            )}
          </button>
        ) : (
          <span className="size-4 shrink-0" />
        )}

        <FileTypeIcon
          isFolder={node.isFolder}
          isLink={node.isLink}
          fileName={node.name}
          mimeType={node.mimeType}
          className="size-5 shrink-0"
        />

        <button
          type="button"
          disabled={node.isFolder ? !isExpandable : readOnly}
          aria-expanded={isExpandable ? expanded : undefined}
          onClick={() => {
            if (node.isFolder) setExpanded((value) => !value);
            else if (!readOnly) onToggle(node, !checked);
          }}
          className={cn(
            'min-w-0 flex-1 cursor-pointer truncate py-3 text-left text-[13px] leading-5 text-neutral-900 disabled:cursor-default',
            // A browse-only file row is inert, not unavailable — keep it at full contrast.
            readOnly && !node.isFolder ? 'disabled:text-neutral-900' : 'disabled:text-neutral-500',
          )}
        >
          {node.name}
        </button>

        {isSelectable && (
          <Checkbox
            checked={checked}
            onChange={(next) => onToggle(node, next)}
            aria-label={node.name}
          />
        )}
      </div>

      {isExpandable && expanded && (
        <DocumentTreeNodeList
          useLevel={useLevel}
          parentId={node.id}
          search=""
          depth={depth + 1}
          selectedIds={selectedIds}
          onToggle={onToggle}
          labels={labels}
          selectableFolders={selectableFolders}
          readOnly={readOnly}
        />
      )}
    </li>
  );
}
