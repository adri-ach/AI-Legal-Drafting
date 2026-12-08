import type { ReactNode } from 'react';
import { Avatar } from './avatar';
import { TooltipContent, TooltipProvider, TooltipRoot, TooltipTrigger } from './tooltip';
import { cn } from '../lib/cn';

export interface ExpertProfileCardMetadataItem {
  id: string;
  icon: ReactNode;
  value: ReactNode;
}

export interface ExpertProfileCardProps {
  /** Semantic element. 'aside' for the in-editor preview, 'article' for a list card. */
  as?: 'article' | 'aside';
  avatarSrc?: string | null;
  avatarFallback: string;
  name: string;
  /** Rendered inline after the name, e.g. the verified check. */
  nameAdornment?: ReactNode;
  subtitle?: string;
  /** Status pill in the header. Classes are resolved by the caller. */
  availability?: { label: string; dot: string; pill: string };
  /** Optional bar above the identity block, e.g. the preview's "How clients see you" title row. */
  header?: ReactNode;
  metadataItems: ExpertProfileCardMetadataItem[];
  tagsLabel: string;
  tags: string[];
  maxVisibleTags?: number;
  /** Shown in place of the chips when `tags` is empty. Omit to render nothing. */
  emptyTagsLabel?: string;
  footer?: ReactNode;
  className?: string;
  contentClassName?: string;
}

export function ExpertProfileCard({
  as = 'article',
  avatarSrc,
  avatarFallback,
  name,
  nameAdornment,
  subtitle,
  availability,
  header,
  metadataItems,
  tagsLabel,
  tags,
  maxVisibleTags = 9,
  emptyTagsLabel,
  footer,
  className,
  contentClassName,
}: ExpertProfileCardProps) {
  const Root = as;
  const visibleTags = tags.slice(0, maxVisibleTags);
  const hiddenTags = tags.slice(maxVisibleTags);
  const hiddenTagCount = hiddenTags.length;

  return (
    <Root
      className={cn(
        'shadow-elevation-1 flex min-w-0 flex-col rounded-xl border border-neutral-200 bg-white',
        className,
      )}
    >
      {header && <div className="flex items-center justify-between gap-4 px-6 py-6">{header}</div>}

      <div
        className={cn(
          'flex flex-col gap-4 px-4 py-4',
          header && 'border-t border-neutral-100',
          contentClassName,
        )}
      >
        <div className="flex items-start gap-4">
          <Avatar
            src={avatarSrc}
            alt=""
            fallback={avatarFallback}
            textColorClass="text-[#005BFF]"
            className="size-12 bg-[#E7F0FF] text-[18px] font-medium"
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row">
              <div className="min-w-0">
                <p className="break-words text-[19px] font-medium leading-7 text-neutral-900">
                  <span className="inline-flex max-w-full items-center gap-1.5">
                    <span className="min-w-0 break-words">{name}</span>
                    {nameAdornment}
                  </span>
                </p>
                {subtitle && <p className="mt-1 text-sm leading-5 text-neutral-500">{subtitle}</p>}
              </div>

              {availability && (
                <span
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
                    availability.pill,
                  )}
                >
                  <span className={cn('size-1.5 rounded-full', availability.dot)} />
                  {availability.label}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 text-sm leading-5 text-neutral-900">
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            {metadataItems.map((item) => (
              <MetadataItem key={item.id} icon={item.icon}>
                {item.value}
              </MetadataItem>
            ))}
          </div>
        </div>
      </div>

      <div className={cn('px-4', footer ? 'pb-4' : 'pb-5')}>
        <p className="text-[13px] font-medium leading-4 text-neutral-500">{tagsLabel}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {visibleTags.length === 0
            ? emptyTagsLabel && (
                <span className="text-[12px] leading-4 text-neutral-400">{emptyTagsLabel}</span>
              )
            : visibleTags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-light leading-4 text-neutral-600"
                >
                  {tag}
                </span>
              ))}
          {hiddenTagCount > 0 && (
            <TooltipProvider delayDuration={150}>
              <TooltipRoot>
                <TooltipTrigger asChild>
                  <span className="inline-flex cursor-default items-center rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-light leading-4 text-neutral-600">
                    +{hiddenTagCount} more
                  </span>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[min(320px,90vw)] whitespace-normal">
                  {hiddenTags.join(', ')}
                </TooltipContent>
              </TooltipRoot>
            </TooltipProvider>
          )}
        </div>
      </div>

      {footer && (
        <div className="mt-auto flex flex-wrap items-center gap-4 border-t border-neutral-100 px-4 py-4">
          {footer}
        </div>
      )}
    </Root>
  );
}

function MetadataItem({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="inline-flex min-w-0 items-center gap-2">
      <span className="shrink-0">{icon}</span>
      <span className="truncate">{children}</span>
    </div>
  );
}
