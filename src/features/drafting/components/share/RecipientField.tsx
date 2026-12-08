import { useId, useState, type KeyboardEvent, type RefObject } from 'react';
import { X } from 'lucide-react';
import { cn } from '@business-control-ui/ui';
import { ACCOUNTS, findAccountByEmail, isEmail } from '../../fixtures/accounts';
import { useShareCopy } from '../../share-i18n';
import { PersonAvatar } from './PersonAvatar';
import { recipientEmail, type Recipient } from './recipient';

const recipientName = (recipient: Recipient) =>
  recipient.kind === 'internal' ? recipient.account.name : recipient.email;

/** Who the typed text could mean, leaving out anyone already shared with or already picked. */
function findOptions(query: string, taken: Set<string>): Recipient[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const internal: Recipient[] = ACCOUNTS.filter(
    (account) =>
      !taken.has(account.email) &&
      (account.name.toLowerCase().includes(needle) || account.email.includes(needle)),
  ).map((account) => ({ kind: 'internal', account }));
  const isOutsider = isEmail(query) && !findAccountByEmail(query) && !taken.has(needle);
  return isOutsider ? [...internal, { kind: 'external', email: query.trim() }] : internal;
}

function isAlreadyShared(query: string, shared: Set<string>) {
  const needle = query.trim().toLowerCase();
  if (shared.has(needle)) return true;
  return ACCOUNTS.some(
    (account) => shared.has(account.email) && account.name.toLowerCase().includes(needle),
  );
}

interface RecipientFieldProps {
  inputRef: RefObject<HTMLInputElement | null>;
  recipients: Recipient[];
  onAdd: (recipient: Recipient) => void;
  onRemove: (recipient: Recipient) => void;
  /** Emails that already have access. */
  sharedEmails: Set<string>;
  suggestionsOpen: boolean;
  onSuggestionsOpenChange: (open: boolean) => void;
}

/**
 * The outlined field at the top of the dialog: a floating label, a chip per picked person and
 * a suggestion list that opens over the content below. Picking the first person is what moves
 * the dialog into its compose step, so the input stays mounted (and focused) across that change.
 */
export function RecipientField({
  inputRef,
  recipients,
  onAdd,
  onRemove,
  sharedEmails,
  suggestionsOpen,
  onSuggestionsOpenChange,
}: RecipientFieldProps) {
  const { copy } = useShareCopy();
  const baseId = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const taken = new Set([...sharedEmails, ...recipients.map(recipientEmail)]);
  const options = findOptions(query, taken);
  const hasQuery = query.trim().length > 0;
  const open = suggestionsOpen && hasQuery;
  const optionId = (index: number) => `${baseId}-option-${index}`;
  const floated = hasQuery || recipients.length > 0;

  const pick = (recipient: Recipient) => {
    onAdd(recipient);
    setQuery('');
    setActive(0);
    onSuggestionsOpenChange(false);
    inputRef.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !query && recipients.length) {
      onRemove(recipients[recipients.length - 1]);
      return;
    }
    if (event.key === 'Enter' || event.key === ',') {
      // Enter never submits here: sharing a legal document stays an explicit Send.
      if (event.key === 'Enter' || options.length) event.preventDefault();
      if (open && options[active]) pick(options[active]);
      return;
    }
    if (!open || !options.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((active + step + options.length) % options.length);
    }
  };

  return (
    <div className="group relative min-w-0 flex-1">
      <div
        onClick={() => inputRef.current?.focus()}
        className="focus-within:border-brand-accent focus-within:ring-brand-accent border-neutral-450 flex min-h-12 cursor-text flex-wrap items-center gap-1.5 rounded-sm border px-3 py-2 transition-colors focus-within:ring-1 motion-reduce:transition-none"
      >
        {recipients.map((recipient) => (
          <RecipientChip
            key={recipientEmail(recipient)}
            recipient={recipient}
            onRemove={() => onRemove(recipient)}
          />
        ))}
        <input
          ref={inputRef}
          id={`${baseId}-input`}
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls={open ? `${baseId}-listbox` : undefined}
          aria-activedescendant={open && options.length ? optionId(active) : undefined}
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            onSuggestionsOpenChange(true);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => onSuggestionsOpenChange(false)}
          className="caret-brand-accent h-7 min-w-24 flex-1 bg-transparent text-sm text-neutral-800 outline-none"
        />
      </div>
      <label
        htmlFor={`${baseId}-input`}
        className={cn(
          'pointer-events-none absolute left-2.5 max-w-[calc(100%-1.25rem)] truncate bg-white px-1 text-neutral-500 transition-all duration-150 ease-out motion-reduce:transition-none',
          'group-focus-within:text-brand-accent group-focus-within:-top-2.5 group-focus-within:text-xs',
          floated ? '-top-2.5 text-xs' : 'top-3.5 text-sm',
        )}
      >
        {copy.shareSearch}
      </label>

      {open && (
        <div
          // Keep focus in the input so a click on an option is not a blur that closes the list.
          onMouseDown={(event) => event.preventDefault()}
          className="shadow-elevation-2 absolute inset-x-0 top-full z-20 mt-1 max-h-64 overflow-y-auto rounded-sm bg-white py-1"
        >
          {options.length > 0 ? (
            <ul id={`${baseId}-listbox`} role="listbox" aria-label={copy.shareSearch}>
              {options.map((option, index) => (
                <RecipientOption
                  key={recipientEmail(option)}
                  id={optionId(index)}
                  recipient={option}
                  active={index === active}
                  onHover={() => setActive(index)}
                  onPick={() => pick(option)}
                />
              ))}
            </ul>
          ) : (
            <p
              id={`${baseId}-listbox`}
              role="status"
              className="px-4 py-2 text-xs text-neutral-500"
            >
              {isAlreadyShared(query, sharedEmails) ? copy.alreadyHasAccess : copy.noMatch}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function RecipientChip({ recipient, onRemove }: { recipient: Recipient; onRemove: () => void }) {
  const { copy } = useShareCopy();
  const who = recipientName(recipient);
  return (
    <span className="border-border-default flex h-7 min-w-0 max-w-full items-center gap-1.5 rounded-full border bg-white pl-0.5 pr-1 text-sm text-neutral-800">
      <PersonAvatar name={who} external={recipient.kind === 'external'} size="sm" />
      <span className="truncate">{who}</span>
      <button
        type="button"
        aria-label={`${copy.removeRecipient}: ${who}`}
        onClick={(event) => {
          // The field's own click would pull focus back while the chip is going away.
          event.stopPropagation();
          onRemove();
        }}
        className="focus-visible:ring-brand-accent grid size-5 shrink-0 cursor-pointer place-items-center rounded-full text-neutral-600 outline-none transition-colors hover:bg-neutral-100 focus-visible:ring-2"
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    </span>
  );
}

function RecipientOption({
  id,
  recipient,
  active,
  onHover,
  onPick,
}: {
  id: string;
  recipient: Recipient;
  active: boolean;
  onHover: () => void;
  onPick: () => void;
}) {
  const { copy } = useShareCopy();
  const isInternal = recipient.kind === 'internal';
  return (
    <li
      id={id}
      role="option"
      aria-selected={active}
      onMouseEnter={onHover}
      onClick={onPick}
      className={cn('flex cursor-pointer items-center gap-3 px-4 py-2', active && 'bg-neutral-100')}
    >
      <PersonAvatar name={recipientName(recipient)} external={!isInternal} size="md" />
      <span className="flex min-w-0 flex-col text-sm">
        <span className="truncate text-neutral-800">
          {isInternal ? recipient.account.name : copy.inviteExternal(recipient.email)}
        </span>
        {isInternal && (
          <span className="truncate text-xs text-neutral-500">
            {recipient.account.email} · {recipient.account.title}
          </span>
        )}
      </span>
    </li>
  );
}
