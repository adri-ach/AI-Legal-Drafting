import type { Party } from '../../../types';

export type PartyValues = Omit<Party, 'id' | 'partnerId'>;

export const BLANK_PARTY_VALUES: PartyValues = {
  name: '',
  npwp: '',
  address: '',
  signatory: '',
  signatoryTitle: '',
};

/** Up to two initials from the first words of a party name ("Oracle, Inc." → "OI"). */
export function partyInitials(name: string): string {
  const letters = name
    .split(/\s+/)
    .map((word) => word.replace(/[^\p{L}\p{N}]/gu, '')[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('');
  return letters.toUpperCase() || '?';
}
