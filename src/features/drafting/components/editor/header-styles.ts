import { cn } from '@business-control-ui/ui';

/** Button classes shared by the draft editor and template editor headers. */
export const actionLabel = 'h-9 leading-[18px] tracking-[0.15px] disabled:opacity-100';

export const outlinedButton = cn(
  actionLabel,
  'shadow-[0_1px_2px_rgba(0,0,0,0.05)] disabled:border-neutral-200 disabled:text-[#bdbdbd]',
);
