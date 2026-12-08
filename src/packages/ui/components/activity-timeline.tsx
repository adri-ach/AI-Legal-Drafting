import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { Avatar } from './avatar';

export interface ActivityTimelineNote {
  /** Card heading — the actor's name, or a static label such as "What needs to change". */
  title: ReactNode;
  body: ReactNode;
  /** Initials avatar shown beside the heading. Omit for author-less cards. */
  avatarName?: string;
}

export interface ActivityTimelineItem {
  id: string;
  /** Actor chip rendered inline before the title, e.g. "You" or "Client". */
  badge?: ReactNode;
  title: ReactNode;
  /** Body paragraph describing the event. */
  description?: ReactNode;
  /** Highlighted free-text update, rendered as a bordered card below the description. */
  note?: ActivityTimelineNote;
  /** Pre-formatted timestamp — the app owns date formatting. */
  timestamp?: ReactNode;
}

export interface ActivityTimelineProps {
  items: ActivityTimelineItem[];
  emptyLabel?: ReactNode;
  className?: string;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function NoteCard({ title, body, avatarName }: ActivityTimelineNote) {
  return (
    <div className="mt-0.5 flex gap-3 rounded-2xl border border-[#0056a1] bg-white px-4 py-3">
      {avatarName ? <Avatar fallback={initialsOf(avatarName)} size="md" /> : null}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-[13px] font-medium leading-4 text-[#0056a1]">{title}</p>
        <p className="text-xs leading-4 text-neutral-500">{body}</p>
      </div>
    </div>
  );
}

function TimelineRow({
  item,
  isFirst,
  isLast,
}: {
  item: ActivityTimelineItem;
  isFirst: boolean;
  isLast: boolean;
}) {
  return (
    <li className="flex gap-2">
      <div className="flex w-6 shrink-0 flex-col items-center self-stretch">
        {!isFirst && <span className="h-[5px] w-0.5 bg-[#d9e7ff]" aria-hidden />}
        {isFirst ? (
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full border-[1.667px] border-[#005cff] bg-white">
            <span className="size-2 rounded-full bg-[#005cff]" />
          </span>
        ) : (
          <span className="size-2.5 shrink-0 rounded-full bg-[#d9e7ff]" />
        )}
        {!isLast && <span className="w-0.5 flex-1 bg-[#d9e7ff]" aria-hidden />}
      </div>
      <div className={cn('flex min-w-0 flex-1 flex-col gap-0.5', isLast ? '' : 'pb-3')}>
        <p className="flex flex-wrap items-center gap-1 pb-1 text-sm font-medium leading-5 text-neutral-800">
          {item.badge}
          {item.title}
        </p>
        {item.description ? (
          <p className="text-xs leading-4 text-neutral-500">{item.description}</p>
        ) : null}
        {item.note ? <NoteCard {...item.note} /> : null}
        {item.timestamp ? (
          <p className="pt-1 text-[11px] font-light leading-4 text-neutral-500">{item.timestamp}</p>
        ) : null}
      </div>
    </li>
  );
}

/**
 * Presentational, read-only project-activity timeline shared by the client and expert detail
 * views. Events are passed in already resolved — titles, descriptions and timestamps as strings
 * or nodes; the caller owns copy and date formatting.
 */
export function ActivityTimeline({ items, emptyLabel, className }: ActivityTimelineProps) {
  return (
    <div className={cn('flex flex-col', className)}>
      {items.length === 0 ? (
        emptyLabel ? (
          <p className="text-sm text-neutral-500">{emptyLabel}</p>
        ) : null
      ) : (
        <ol className="flex flex-col">
          {items.map((item, index) => (
            <TimelineRow
              key={item.id}
              item={item}
              isFirst={index === 0}
              isLast={index === items.length - 1}
            />
          ))}
        </ol>
      )}
    </div>
  );
}
