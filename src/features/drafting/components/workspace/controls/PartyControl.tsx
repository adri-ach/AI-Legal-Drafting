import { useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { Search } from 'lucide-react';
import { Button } from '@business-control-ui/ui';
import { PARTNERS } from '../../../fixtures/partners';
import { useDraftingLanguage } from '../../../i18n';
import type { Party } from '../../../types';
import { fieldBox } from '../styles';
import { PartyCard } from './PartyCard';
import { PartyDetailsDialog } from './PartyDetailsDialog';
import { BLANK_PARTY_VALUES, type PartyValues } from './party-utils';

type DetailsTarget = { mode: 'new' } | { mode: 'edit'; partyId: string };

/**
 * Figma "Choose Your Counterpart": partner search over the mock directory, then each picked
 * party as a compact card. "View Details" opens a popup with the party's facts, editable with
 * Cancel/Save. Edits stay on this draft (document-only overrides).
 */
export function PartyControl({
  parties,
  onAdd,
  onUpdate,
  onRemove,
}: {
  parties: Party[];
  onAdd: (party: Omit<Party, 'id'>) => void;
  onUpdate: (partyId: string, patch: Partial<Party>) => void;
  onRemove: (partyId: string) => void;
}) {
  const { copy } = useDraftingLanguage();
  const [target, setTarget] = useState<DetailsTarget | null>(null);
  const editing =
    target?.mode === 'edit' ? parties.find((p) => p.id === target.partyId) : undefined;

  return (
    <div className="flex flex-col gap-3.5">
      <PartnerSearch
        taken={parties.map((party) => party.partnerId)}
        onPick={(partner) => onAdd(partner)}
      />

      {parties.map((party) => (
        <PartyCard
          key={party.id}
          party={party}
          onViewDetails={() => setTarget({ mode: 'edit', partyId: party.id })}
        />
      ))}

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="border-border-default w-fit rounded-full text-xs font-medium text-neutral-900"
        onClick={() => setTarget({ mode: 'new' })}
      >
        {copy.addParty}
      </Button>

      {target && (target.mode === 'new' || editing) && (
        <PartyDetailsDialog
          key={target.mode === 'edit' ? target.partyId : 'new'}
          open
          onOpenChange={(open) => !open && setTarget(null)}
          mode={target.mode}
          initial={editing ?? BLANK_PARTY_VALUES}
          onSave={(values: PartyValues) => {
            if (editing) onUpdate(editing.id, values);
            else onAdd(values);
            setTarget(null);
          }}
          onRemove={
            editing
              ? () => {
                  onRemove(editing.id);
                  setTarget(null);
                }
              : undefined
          }
        />
      )}
    </div>
  );
}

/** Partner search over the mock directory; picking one hands back its facts. */
export function PartnerSearch({
  taken,
  onPick,
}: {
  /** Partner ids already on the draft, left out of the results. */
  taken: Array<string | undefined>;
  onPick: (partner: Omit<Party, 'id'>) => void;
}) {
  const { copy } = useDraftingLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const takenIds = new Set(taken);
  const needle = query.trim().toLowerCase();
  const matches = PARTNERS.filter(
    (partner) => !takenIds.has(partner.id) && partner.name.toLowerCase().includes(needle),
  );
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className="border-border-default flex h-[39px] w-full items-center gap-3 rounded-sm border bg-white px-2.5 text-left text-[11px] leading-[16.5px] text-neutral-500">
        <Search aria-hidden="true" className="size-4 text-neutral-600" />
        {copy.searchPartner}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          className="shadow-elevation-2 border-border-default z-50 w-[var(--radix-popover-trigger-width)] rounded-md border bg-white p-3"
        >
          <input
            autoFocus
            value={query}
            placeholder={copy.searchPartner}
            onChange={(event) => setQuery(event.target.value)}
            className={fieldBox}
          />
          <ul className="mt-2 max-h-60 overflow-y-auto">
            {matches.length === 0 && (
              <li className="px-2 py-3 text-[11px] text-neutral-500">{copy.noPartner}</li>
            )}
            {matches.map(({ id, ...partner }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => {
                    onPick({ ...partner, partnerId: id });
                    setQuery('');
                    setOpen(false);
                  }}
                  className="flex w-full flex-col rounded-md px-2 py-2 text-left hover:bg-neutral-100"
                >
                  <span className="text-xs font-medium text-neutral-800">{partner.name}</span>
                  <span className="text-[10px] text-neutral-500">NPWP {partner.npwp}</span>
                </button>
              </li>
            ))}
          </ul>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
