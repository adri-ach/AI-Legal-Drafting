import type { ReactNode } from 'react';

/** A preview module and the cards it renders while active. */
export interface PreviewModule {
  id: string;
  label: string;
  icon: ReactNode;
  kind: 'panel' | 'action';
  /** Unavailable modules (missing host slot, feature off) get no tile at all. */
  available: boolean;
  disabled?: boolean;
  /** Tooltip on a disabled tile, saying why it can't be used. */
  disabledReason?: string;
  /** Panel modules: whether its card is in the stack. Drives the tile's pressed state. */
  open?: boolean;
  onActivate: () => void;
  /** Panel modules: the card(s) rendered in the stack while `open`. */
  content?: ReactNode;
  /** For host-owned triggers (e.g. the share slot): gets a builder for the default
   *  tile, wired to whatever click handler the host passes in. */
  renderTile?: (tile: (onClick: () => void) => ReactNode) => ReactNode;
}
