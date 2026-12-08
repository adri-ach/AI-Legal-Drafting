/** Shared Tailwind class strings for the draft workspace — Figma frame 1054:21472. */

/** Bordered value box used by every text field (Figma "Field value"). */
export const fieldBox =
  'w-full min-h-[34px] rounded-sm border border-border-default bg-white px-2.5 py-2 text-[11px] leading-[1.4] text-neutral-800 outline-none placeholder:text-neutral-500 focus:border-brand-accent';

/** Pill option (Figma "Answer option"); pair with `pillSelected` / `pillIdle`. */
export const pill = 'rounded-full border px-3 py-[7px] text-[11px] transition-colors';
export const pillIdle = 'border-border-default bg-white text-neutral-800 hover:bg-neutral-50';
export const pillSelected = 'border-brand-accent bg-progress-50 font-medium text-progress-600';

/** White rounded panel on the workspace canvas. */
export const panel = 'rounded-2xl bg-white shadow-elevation-1';
export const panelHeading =
  'flex h-[60px] shrink-0 items-center border-b border-border-default px-5 text-sm font-medium text-neutral-800';

/** Side-column card shared by the questionnaire summary and every editor module card. */
export const sideCard = 'rounded-lg bg-white shadow-[0_1px_2px_rgba(0,0,0,0.1)]';
/** Title inside a side-column card (Figma "Draft progress card" heading). */
export const sideCardTitle = 'text-base font-medium leading-6 text-neutral-800';
