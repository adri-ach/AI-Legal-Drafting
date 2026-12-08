import { forwardRef, type ComponentPropsWithoutRef, type ComponentRef } from 'react';
import { cn } from '../lib/cn';
import { TabsList, TabsTrigger } from './tabs';

const DETAIL_TAB_TRIGGER_CLASS =
  'border-border-subtle flex h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap border-r bg-white text-sm leading-5 text-neutral-700 transition-colors last:border-r-0 hover:bg-neutral-50 data-[state=active]:bg-neutral-100 data-[state=active]:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white';

/** Bordered, pill-cornered tab bar for detail pages (Documents / Tasks). */
export const DetailTabsList = forwardRef<
  ComponentRef<typeof TabsList>,
  ComponentPropsWithoutRef<typeof TabsList>
>(({ className, ...props }, ref) => (
  <TabsList
    ref={ref}
    className={cn('border-border-subtle flex-row overflow-hidden rounded-lg border', className)}
    {...props}
  />
));
DetailTabsList.displayName = 'DetailTabsList';

/** Segmented tab trigger used inside `DetailTabsList`. */
export const DetailTabsTrigger = forwardRef<
  ComponentRef<typeof TabsTrigger>,
  ComponentPropsWithoutRef<typeof TabsTrigger>
>(({ className, ...props }, ref) => (
  <TabsTrigger ref={ref} className={cn(DETAIL_TAB_TRIGGER_CLASS, className)} {...props} />
));
DetailTabsTrigger.displayName = 'DetailTabsTrigger';
