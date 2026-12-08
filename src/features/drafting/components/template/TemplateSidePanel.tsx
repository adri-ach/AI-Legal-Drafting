import { useEffect, useState, type ReactNode } from 'react';
import { Button, cn } from '@business-control-ui/ui';
import { useEditorCopy } from '../../editor-i18n';
import { useDocTypeGroups } from '../../hooks/use-doc-type-groups';
import { DocTypeSelect } from '../DocTypeSelect';
import { useFlowCopy } from '../../flow-i18n';
import type { DraftShare, TemplateVersion } from '../../types';
import { fmtDateTime } from '../../utils';
import { PersonAvatar } from '../share/PersonAvatar';
import { panel } from '../workspace/styles';

export type TemplateSideTab = 'fields' | 'versions' | 'details';

interface TemplateSidePanelProps {
  /** The Fields tab: the template's `DynamicFieldsPanel`. */
  fields: ReactNode;
  fieldCount: number;
  /** Changes when a placeholder is clicked in the document: switch back to the Fields tab. */
  revealNonce?: number;
  versions: TemplateVersion[];
  owner: string;
  createdAt?: string;
  shares: DraftShare[];
  onManageAccess(): void;
  docTypeId?: string;
  onDocTypeChange(docTypeId: string): void;
}

/**
 * Right column of the template editor (Figma 1371:16568): Fields / Versions / Details tabs on
 * the canvas, the active tab's card beneath them.
 */
export function TemplateSidePanel({
  fields,
  fieldCount,
  revealNonce,
  versions,
  owner,
  createdAt,
  shares,
  onManageAccess,
  docTypeId,
  onDocTypeChange,
}: TemplateSidePanelProps) {
  const { copy } = useFlowCopy();
  const { copy: editorCopy } = useEditorCopy();
  const [tab, setTab] = useState<TemplateSideTab>('fields');
  useEffect(() => {
    if (revealNonce !== undefined) setTab('fields');
  }, [revealNonce]);
  const tabs: Array<[TemplateSideTab, string]> = [
    ['fields', editorCopy.tabCount(copy.templateTabFields, fieldCount)],
    ['versions', editorCopy.tabCount(copy.templateTabVersions, versions.length)],
    ['details', copy.templateTabDetails],
  ];

  return (
    <div className="flex min-h-0 min-w-0 flex-col gap-2">
      <div role="tablist" aria-label={copy.templateSideTabs} className="flex shrink-0 gap-1">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            id={`template-tab-${key}`}
            type="button"
            role="tab"
            aria-selected={tab === key}
            aria-controls={`template-panel-${key}`}
            onClick={() => setTab(key)}
            className={cn(
              'whitespace-nowrap rounded-lg px-2.5 py-1 text-sm',
              tab === key
                ? 'shadow-elevation-1 bg-white font-medium text-neutral-900'
                : 'text-neutral-600 hover:text-neutral-900',
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`template-panel-${tab}`}
        aria-labelledby={`template-tab-${tab}`}
        className="flex min-h-0 flex-1 flex-col"
      >
        {tab === 'fields' && fields}
        {tab === 'versions' && <VersionsCard versions={versions} />}
        {tab === 'details' && (
          <DetailsCard
            owner={owner}
            createdAt={createdAt}
            shares={shares}
            onManageAccess={onManageAccess}
            docTypeId={docTypeId}
            onDocTypeChange={onDocTypeChange}
          />
        )}
      </div>
    </div>
  );
}

function SideCard({ title, help, children }: { title: string; help: string; children: ReactNode }) {
  return (
    <section aria-label={title} className={cn(panel, 'flex min-h-0 min-w-0 flex-1 flex-col')}>
      <header className="border-b border-neutral-200 px-4 py-4">
        <h2 className="text-base font-semibold text-neutral-900">{title}</h2>
        <p className="mt-2 text-xs leading-5 text-neutral-600">{help}</p>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4">{children}</div>
    </section>
  );
}

function VersionsCard({ versions }: { versions: TemplateVersion[] }) {
  const { copy, locale } = useFlowCopy();
  return (
    <SideCard title={copy.templateVersions} help={copy.templateVersionsHelp}>
      <ul className="flex flex-col gap-2">
        <li className="border-brand-accent bg-progress-50 rounded-xl border px-3 py-2.5 text-sm font-medium text-neutral-900">
          {copy.templateCurrentVersion}
        </li>
        {versions.map((version) => (
          <li
            key={version.id}
            className="border-border-default flex items-start justify-between gap-3 rounded-xl border px-3 py-2.5"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-neutral-900">{version.label}</p>
              <p className="truncate text-xs text-neutral-600">
                {copy.templateVersionBy(version.author)}
              </p>
            </div>
            <time dateTime={version.at} className="shrink-0 text-xs text-neutral-500">
              {fmtDateTime(version.at, locale)}
            </time>
          </li>
        ))}
      </ul>
      {versions.length === 0 && (
        <p className="text-center text-xs text-neutral-500">{copy.templateNoVersions}</p>
      )}
    </SideCard>
  );
}

interface DetailsCardProps {
  owner: string;
  createdAt?: string;
  shares: DraftShare[];
  onManageAccess(): void;
  docTypeId?: string;
  onDocTypeChange(docTypeId: string): void;
}

function DetailsCard({
  owner,
  createdAt,
  shares,
  onManageAccess,
  docTypeId,
  onDocTypeChange,
}: DetailsCardProps) {
  const { copy, locale } = useFlowCopy();
  const { groups, labelOf } = useDocTypeGroups();
  const editors = shares.filter((share) => share.permission === 'edit');
  const viewers = shares.filter((share) => share.permission !== 'edit');
  return (
    <SideCard title={copy.templateDetails} help={copy.templateDetailsHelp}>
      <DetailGroup title={copy.templateDocType}>
        <DocTypeSelect
          groups={groups}
          value={docTypeId}
          valueLabel={labelOf(docTypeId)}
          onChange={onDocTypeChange}
        />
      </DetailGroup>
      {createdAt && (
        <DetailGroup title={copy.templateCreated}>
          <time dateTime={createdAt} className="text-sm text-neutral-800">
            {fmtDateTime(createdAt, locale)}
          </time>
        </DetailGroup>
      )}
      <DetailGroup title={copy.templateOwner}>
        <Person name={owner} />
      </DetailGroup>
      <PeopleGroup title={copy.templateCanEdit} shares={editors} />
      <PeopleGroup title={copy.templateCanView} shares={viewers} />
      <Button
        variant="outline"
        size="sm"
        className="self-start rounded-full"
        onClick={onManageAccess}
      >
        {copy.templateManageAccess}
      </Button>
    </SideCard>
  );
}

function DetailGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-xs font-medium uppercase tracking-wide text-neutral-500">{title}</h3>
      {children}
    </div>
  );
}

function PeopleGroup({ title, shares }: { title: string; shares: DraftShare[] }) {
  const { copy } = useFlowCopy();
  return (
    <DetailGroup title={title}>
      {shares.length === 0 ? (
        <p className="text-sm text-neutral-500">{copy.templateNobody}</p>
      ) : (
        <ul aria-label={title} className="flex flex-col gap-3">
          {shares.map((share) => (
            <li key={share.id}>
              <Person
                name={share.name ?? share.email}
                email={share.name ? share.email : undefined}
                external={share.kind === 'external'}
                badge={share.status === 'invited' ? copy.templateInvited : undefined}
              />
            </li>
          ))}
        </ul>
      )}
    </DetailGroup>
  );
}

interface PersonProps {
  name: string;
  email?: string;
  external?: boolean;
  badge?: string;
}

function Person({ name, email, external = false, badge }: PersonProps) {
  return (
    <div className="flex items-center gap-3">
      <PersonAvatar name={name} external={external} size="md" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-neutral-900">{name}</p>
        {email && <p className="truncate text-xs text-neutral-600">{email}</p>}
      </div>
      {badge && (
        <span className="bg-warning-100 text-warning-700 shrink-0 rounded-full px-2 py-0.5 text-xs font-medium">
          {badge}
        </span>
      )}
    </div>
  );
}
