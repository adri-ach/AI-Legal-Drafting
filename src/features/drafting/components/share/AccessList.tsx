import { useNavigate } from '@tanstack/react-router';
import { Copy, ExternalLink, Link2, Mail, Trash2 } from 'lucide-react';
import { DropdownItem } from '@business-control-ui/ui';
import { useShareCopy } from '../../share-i18n';
import type { DraftShare } from '../../types';
import { PermissionSelect } from './PermissionSelect';
import { PersonAvatar } from './PersonAvatar';
import { shareActions, type ShareKind, type ShareSubject } from './share-subject';

const ICON_BUTTON =
  'focus-visible:ring-brand-accent grid size-9 cursor-pointer place-items-center rounded-full text-neutral-600 outline-none transition-colors hover:bg-neutral-100 focus-visible:ring-2';

interface AccessListProps {
  draft: ShareSubject;
  kind?: ShareKind;
  ownerName: string;
  notify: (message: string) => void;
  copyText: (text: string, successMessage: string) => void;
}

/** "People with access": what the dialog shows when no one is being added. */
export function AccessList({
  draft,
  kind = 'draft',
  ownerName,
  notify,
  copyText,
}: AccessListProps) {
  const { copy } = useShareCopy();
  const actions = shareActions(kind);
  const emails = draft.shares.map((share) => share.email);

  return (
    <section aria-label={copy.peopleWithAccess} className="flex min-h-0 flex-1 flex-col pt-5">
      <div className="flex h-9 shrink-0 items-center justify-between px-6">
        <h3 className="text-md font-medium text-neutral-800">{copy.peopleWithAccess}</h3>
        {emails.length > 0 && (
          <div className="-mr-2 flex items-center gap-1">
            <button
              type="button"
              aria-label={copy.copyEmails}
              title={copy.copyEmails}
              onClick={() => copyText(emails.join(', '), copy.emailsCopied)}
              className={ICON_BUTTON}
            >
              <Copy aria-hidden="true" className="size-5" />
            </button>
            <a
              href={`mailto:${emails.join(',')}`}
              aria-label={copy.emailPeople}
              title={copy.emailPeople}
              className={ICON_BUTTON}
            >
              <Mail aria-hidden="true" className="size-5" />
            </a>
          </div>
        )}
      </div>
      <ul className="mt-1 max-h-72 min-h-0 overflow-y-auto px-6">
        <li className="flex items-center gap-3 py-2">
          <PersonAvatar name={ownerName} />
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-neutral-800">
            {ownerName} ({copy.you})
          </span>
          <span className="px-2 text-sm text-neutral-500">{copy.owner}</span>
        </li>
        {draft.shares.map((share) => (
          <ShareRow
            key={share.id}
            share={share}
            onPermission={(next) => actions.setPermission(draft.id, share.id, next)}
            onRemove={() => {
              actions.remove(draft.id, share.id);
              notify(copy.accessRemoved(share.name ?? share.email));
            }}
            onCopy={() =>
              copyText(`${window.location.origin}/shared/${share.token}`, copy.linkCopied)
            }
          />
        ))}
      </ul>
    </section>
  );
}

function ShareRow({
  share,
  onPermission,
  onRemove,
  onCopy,
}: {
  share: DraftShare;
  onPermission: (permission: DraftShare['permission']) => void;
  onRemove: () => void;
  onCopy: () => void;
}) {
  const { copy } = useShareCopy();
  const navigate = useNavigate();
  const who = share.name ?? share.email;
  const detail = share.status === 'invited' ? copy.invitePending : share.name ? share.email : '';
  return (
    <li className="flex items-center gap-3 py-2">
      <PersonAvatar name={who} external={share.kind === 'external'} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-neutral-800">{who}</span>
          {share.kind === 'external' && (
            <span className="text-2xs shrink-0 rounded-full bg-neutral-100 px-1.5 font-medium text-neutral-600">
              {copy.external}
            </span>
          )}
        </span>
        {detail && <span className="truncate text-xs text-neutral-500">{detail}</span>}
      </div>
      <PermissionSelect
        value={share.permission}
        onChange={onPermission}
        label={`${copy.permission}: ${who}`}
        actions={
          <>
            <DropdownItem onSelect={onCopy} className="gap-3 text-sm">
              <Link2 aria-hidden="true" className="size-4 shrink-0 text-neutral-600" />
              {copy.copyLink}
            </DropdownItem>
            <DropdownItem
              onSelect={() =>
                void navigate({ to: '/shared/$token', params: { token: share.token } })
              }
              className="gap-3 text-sm"
            >
              <ExternalLink aria-hidden="true" className="size-4 shrink-0 text-neutral-600" />
              {copy.openLink}
            </DropdownItem>
            <DropdownItem onSelect={onRemove} className="text-error-600 gap-3 text-sm">
              <Trash2 aria-hidden="true" className="size-4 shrink-0" />
              {copy.removeAccess}
            </DropdownItem>
          </>
        }
      />
    </li>
  );
}
