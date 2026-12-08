import { useDraftingLanguage } from '../../../i18n';
import type { Party } from '../../../types';
import { partyInitials } from './party-utils';

/**
 * Figma "Accordion – Parties" selected-partner card (node 1327:13287): initials avatar, name,
 * NPWP and a "View Details" link that opens the party details dialog.
 */
export function PartyCard({ party, onViewDetails }: { party: Party; onViewDetails: () => void }) {
  const { copy } = useDraftingLanguage();
  const name = party.name || copy.newParty;

  return (
    <div className="border-border-default flex min-h-[62px] w-full items-start justify-between gap-3 rounded-sm border bg-white p-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-neutral-400 text-xs font-bold leading-3 text-white"
        >
          {partyInitials(party.name)}
        </span>
        <div className="flex min-w-0 flex-col gap-[5px]">
          <span className="truncate text-[11px] font-medium leading-[16.5px] text-neutral-800">
            {name}
          </span>
          {party.npwp && (
            <span className="leading-3.5 truncate text-[10px] text-neutral-500">{party.npwp}</span>
          )}
        </div>
      </div>
      <button
        type="button"
        aria-label={`${copy.viewDetails} ${name}`}
        onClick={onViewDetails}
        className="text-link hover:text-link-hover shrink-0 text-[11px] font-medium leading-[16.5px]"
      >
        {copy.viewDetails}
      </button>
    </div>
  );
}
