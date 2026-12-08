import type { VaultItem } from './vault-store';

/** What a row, the bulk bar or the preview can ask the page to do. */
export type VaultAction =
  | { type: 'open'; item: VaultItem }
  | { type: 'addFolder' }
  | { type: 'rename'; item: VaultItem }
  | { type: 'update'; item: VaultItem }
  | { type: 'move'; items: VaultItem[] }
  | { type: 'remove'; items: VaultItem[] }
  | { type: 'download'; items: VaultItem[] }
  | { type: 'share'; item: VaultItem }
  | { type: 'unavailable'; feature: string };
