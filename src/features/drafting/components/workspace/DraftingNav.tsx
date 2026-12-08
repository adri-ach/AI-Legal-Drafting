import { Link, useNavigate } from '@tanstack/react-router';
import { cn } from '@business-control-ui/ui';
import { findFolder } from '../../fixtures/folders';
import { useFlowCopy } from '../../flow-i18n';
import { ExpertHelpAction } from '../flow/ExpertHelpAction';
import { TokenBalance } from '../flow/TokenBalance';
import { WorkspaceNav } from './WorkspaceHeader';

export type DraftingTab = 'home' | 'templates' | 'drafts';

const tabClass =
  'flex min-h-9 items-center rounded-full px-4 py-2 text-sm font-medium leading-[18px] tracking-[0.15px] outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-neutral-300';

/**
 * Top bar of the drafting entry pages (Figma "Header" on "Draft Onboard - AI Draft"): back to
 * My Documents, the Create Draft · Manage Templates · View My Drafts tabs centred, expert help and
 * the token balance.
 */
export function DraftingNav({
  active,
  folderId = null,
  hasTemplates = true,
}: {
  active: DraftingTab;
  /** The folder Create document was clicked in; Back returns there. */
  folderId?: string | null;
  /** False keeps the first-time (no templates) preview while switching tabs. */
  hasTemplates?: boolean;
}) {
  const { copy } = useFlowCopy();
  const navigate = useNavigate();
  const folder = findFolder(folderId);
  const carry = {
    ...(folderId ? { folderId } : {}),
    ...(hasTemplates ? {} : { templates: 'none' as const }),
  };
  const leave = () =>
    void navigate(
      folder ? { to: '/folders/$folderId', params: { folderId: folder.id } } : { to: '/' },
    );

  const tabs = [
    {
      id: 'home',
      label: copy.navHome,
      to: '/drafts/onboarding',
      search: carry,
    },
    {
      id: 'templates',
      label: copy.navMyTemplate,
      to: '/drafts/templates',
      search: carry,
    },
    { id: 'drafts', label: copy.navMyDraft, to: '/drafts', search: undefined },
  ] as const;

  return (
    <WorkspaceNav
      onBack={leave}
      backLabel={copy.myDocuments}
      showTitle={false}
      action={
        <div className="flex items-center gap-3">
          <ExpertHelpAction className="h-9" />
          <TokenBalance />
        </div>
      }
      centerTabs
      hideAccount
      tabs={
        <ul
          aria-label={copy.draftingSections}
          className="order-last flex w-full min-w-0 items-center gap-2 overflow-x-auto lg:order-none lg:w-auto"
        >
          {tabs.map((tab) => {
            const current = tab.id === active;
            return (
              <li key={tab.id} className="shrink-0">
                <Link
                  to={tab.to}
                  search={tab.search}
                  aria-current={current ? 'page' : undefined}
                  className={cn(
                    tabClass,
                    current
                      ? 'bg-neutral-150 text-link-hover'
                      : 'text-neutral-800 hover:bg-neutral-100',
                  )}
                >
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      }
    />
  );
}
