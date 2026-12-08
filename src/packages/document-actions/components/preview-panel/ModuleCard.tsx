import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  cn,
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
} from '@business-control-ui/ui';
import { ChevronRightIcon, CloseIcon } from '../icons';

interface ModuleCardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  /** Interactive header content under the title (can't live inside the trigger button). */
  headerExtra?: ReactNode;
  /** Shows a × that removes the module from the panel. */
  onClose?: () => void;
  contentClassName?: string;
  className?: string;
  /** `false` pins the card open: a static header with no chevron. */
  collapsible?: boolean;
  children: ReactNode;
}

/** A collapsible white card in the preview's module stack. */
export function ModuleCard({
  open,
  onOpenChange,
  title,
  subtitle,
  icon,
  headerExtra,
  onClose,
  contentClassName,
  className,
  collapsible = true,
  children,
}: ModuleCardProps) {
  const { t } = useTranslation();
  const isOpen = collapsible ? open : true;
  const headingClassName = 'flex min-w-0 flex-1 items-start gap-2 rounded text-left';
  const heading = (
    <>
      {icon && (
        <span
          aria-hidden
          className="flex size-6 shrink-0 items-center justify-center rounded bg-neutral-100 text-neutral-700 [&_svg]:size-4"
        >
          {icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-base font-medium leading-5 tracking-[0.15px] text-neutral-900">
          {title}
        </span>
        {subtitle && <span className="text-xs leading-[18px] text-neutral-600">{subtitle}</span>}
      </span>
    </>
  );

  return (
    <CollapsibleRoot
      open={isOpen}
      onOpenChange={collapsible ? onOpenChange : undefined}
      className={cn('flex w-full shrink-0 flex-col rounded-lg bg-white p-4', className)}
    >
      <div className="flex items-start gap-1">
        {collapsible ? (
          <CollapsibleTrigger
            className={cn(
              headingClassName,
              'cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300',
            )}
          >
            {heading}
            <ChevronRightIcon
              aria-hidden
              className={cn(
                'size-6 shrink-0 text-neutral-700 transition-transform',
                open ? '-rotate-90' : 'rotate-90',
              )}
            />
          </CollapsibleTrigger>
        ) : (
          <div className={headingClassName}>{heading}</div>
        )}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t('documentRepository.preview.panel.closeModule', { name: title })}
            className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
          >
            <CloseIcon className="size-4" />
          </button>
        )}
      </div>
      {headerExtra && <div className={cn('mt-2 flex', icon && 'pl-8')}>{headerExtra}</div>}
      <CollapsibleContent className={cn('flex flex-col', contentClassName)}>
        {children}
      </CollapsibleContent>
    </CollapsibleRoot>
  );
}
