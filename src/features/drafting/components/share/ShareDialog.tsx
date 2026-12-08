import { useRef, useState } from 'react';
import { ArrowLeft, Link2, X } from 'lucide-react';
import {
  Button,
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from '@business-control-ui/ui';
import { useShareCopy } from '../../share-i18n';
import type { SharePermission } from '../../types';
import { AccessList } from './AccessList';
import { PermissionSelect } from './PermissionSelect';
import { RecipientField } from './RecipientField';
import { recipientEmail, type Recipient } from './recipient';
import { shareActions, type ShareKind, type ShareSubject } from './share-subject';

const HEADER_ICON_BUTTON =
  'focus-visible:ring-brand-accent grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-neutral-600 outline-none transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:ring-2';

interface ShareDialogProps {
  /** The draft being shared, or the template when `kind` is `'template'`. */
  draft: ShareSubject;
  kind?: ShareKind;
  ownerName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  notify: (message: string) => void;
  /** Post-publish step only: leave without sharing. */
  onSkip?: () => void;
  /** Post-publish step only: continue once the dialog is done. */
  onDone?: () => void;
}

/**
 * Two steps, as in Drive. The default view lists who has access. Picking someone from the field
 * switches to a compose step (permission, optional message, Send) and back again once sent.
 * Internal accounts get access at once; an external email gets an invite link and accepts the
 * T&C first. The owner can change a permission or remove access from each person's menu.
 *
 * Right after publishing the same dialog is the optional invite step: `onSkip` adds the
 * Skip button and `onDone` continues to the document preview either way.
 */
export function ShareDialog({
  draft,
  kind = 'draft',
  ownerName,
  open,
  onOpenChange,
  notify,
  onSkip,
  onDone,
}: ShareDialogProps) {
  const { copy } = useShareCopy();
  const actions = shareActions(kind);
  const inputRef = useRef<HTMLInputElement>(null);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [permission, setPermission] = useState<SharePermission>('view');
  const [message, setMessage] = useState('');
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);

  const composing = recipients.length > 0;
  const sharedEmails = new Set(draft.shares.map((share) => share.email.toLowerCase()));
  const hasExternal = recipients.some((recipient) => recipient.kind === 'external');

  const backToList = () => {
    setRecipients([]);
    setPermission('view');
    setMessage('');
    inputRef.current?.focus();
  };

  const copyText = (text: string, successMessage: string) => {
    void navigator.clipboard
      ?.writeText(text)
      .then(() => notify(successMessage))
      .catch(() => notify(copy.copyFailed));
  };

  const send = () => {
    const note = message.trim() || undefined;
    recipients.forEach((recipient) =>
      actions.share(draft.id, {
        email: recipientEmail(recipient),
        name: recipient.kind === 'internal' ? recipient.account.name : undefined,
        kind: recipient.kind,
        permission,
        message: note,
      }),
    );
    notify(sentMessage(recipients, copy));
    backToList();
  };

  return (
    <DialogRoot open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 fixed inset-0 z-50 bg-black/20" />
        <DialogContent
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            inputRef.current?.focus();
          }}
          // Esc steps back one level: suggestions, then the compose step, then the dialog.
          onEscapeKeyDown={(event) => {
            if (suggestionsOpen) {
              event.preventDefault();
              setSuggestionsOpen(false);
            } else if (composing) {
              event.preventDefault();
              backToList();
            }
          }}
          // A stray click must not throw away the people and the message being composed.
          onInteractOutside={(event) => {
            if (composing) event.preventDefault();
          }}
          className="shadow-elevation-2 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 fixed left-1/2 top-1/2 z-50 flex max-h-[90vh] w-[calc(100vw-32px)] max-w-[560px] -translate-x-1/2 -translate-y-1/2 flex-col rounded-md bg-white outline-none"
        >
          <div className="flex shrink-0 items-center gap-2 px-6 pb-4 pt-5">
            {composing && (
              <button
                type="button"
                aria-label={copy.back}
                onClick={backToList}
                className={`${HEADER_ICON_BUTTON} -ml-2`}
              >
                <ArrowLeft aria-hidden="true" className="size-5" />
              </button>
            )}
            <DialogTitle
              title={draft.name}
              className="min-w-0 flex-1 truncate text-2xl font-medium text-neutral-900"
            >
              {copy.shareTitle(draft.name)}
            </DialogTitle>
            <DialogClose asChild>
              <button
                type="button"
                aria-label={copy.close}
                className={`${HEADER_ICON_BUTTON} -mr-2`}
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </DialogClose>
          </div>

          <div className="flex shrink-0 items-start gap-2 px-6 pt-1">
            <RecipientField
              inputRef={inputRef}
              recipients={recipients}
              onAdd={(recipient) => setRecipients((current) => [...current, recipient])}
              onRemove={(recipient) => {
                const email = recipientEmail(recipient);
                setRecipients((current) => current.filter((r) => recipientEmail(r) !== email));
              }}
              sharedEmails={sharedEmails}
              suggestionsOpen={suggestionsOpen}
              onSuggestionsOpenChange={setSuggestionsOpen}
            />
            {composing && (
              <div className="flex h-12 items-center">
                <PermissionSelect
                  value={permission}
                  onChange={setPermission}
                  label={copy.permission}
                />
              </div>
            )}
          </div>

          {composing ? (
            <div className="flex flex-col gap-3 px-6 pt-4">
              {hasExternal && (
                <p className="bg-warning-50 text-warning-700 rounded-sm px-3 py-2 text-xs">
                  {copy.externalHint}
                </p>
              )}
              <textarea
                aria-label={copy.messageLabel}
                placeholder={copy.messageLabel}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={4}
                className="focus:border-brand-accent focus:ring-brand-accent caret-brand-accent border-neutral-450 w-full resize-none rounded-sm border px-3 py-2 text-sm text-neutral-800 outline-none transition-colors placeholder:text-neutral-500 focus:ring-1"
              />
            </div>
          ) : (
            <AccessList
              draft={draft}
              kind={kind}
              ownerName={ownerName}
              notify={notify}
              copyText={copyText}
            />
          )}

          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 px-6 pb-5 pt-4">
            {composing ? (
              <>
                <span />
                <div className="flex items-center gap-2">
                  <Button variant="ghost" className="rounded-full" onClick={backToList}>
                    {copy.cancel}
                  </Button>
                  <Button variant="primary" onClick={send}>
                    {copy.send}
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Button
                  variant="outline-dark"
                  onClick={() => copyText(actions.link(draft.id), copy.documentLinkCopied)}
                >
                  <Link2 aria-hidden="true" className="size-4" />
                  {copy.copyDocumentLink}
                </Button>
                <div className="flex items-center gap-2">
                  {onSkip && (
                    <Button variant="ghost" className="rounded-full" onClick={onSkip}>
                      {copy.skip}
                    </Button>
                  )}
                  <Button
                    variant="primary"
                    onClick={() => {
                      onOpenChange(false);
                      onDone?.();
                    }}
                  >
                    {copy.done}
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </DialogPortal>
    </DialogRoot>
  );
}

function sentMessage(recipients: Recipient[], copy: ReturnType<typeof useShareCopy>['copy']) {
  if (recipients.length > 1) return copy.sharedWithMany(recipients.length);
  const [recipient] = recipients;
  return recipient.kind === 'internal'
    ? copy.sharedWith(recipient.account.name)
    : copy.inviteSent(recipient.email);
}
