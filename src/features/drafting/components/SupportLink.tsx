import type { ReactNode } from 'react';
import { MessagesSquare } from 'lucide-react';
import { cn } from '@business-control-ui/ui';
import config from '@/lib/config';

const businessControlUrl = () => config.get<string>('app.businessControl.url', '') ?? '';

export function SupportLink({
  label,
  className,
  icon,
}: {
  label: string;
  className?: string;
  /** Replaces the default glyph. */
  icon?: ReactNode;
}) {
  const base = businessControlUrl();
  const classes = cn(
    'flex items-center gap-2 rounded-full border border-neutral-300 px-4 py-1.5 text-sm hover:bg-neutral-50',
    className,
  );
  const content = (
    <>
      {icon ?? <MessagesSquare className="size-4" />}
      {label}
    </>
  );
  // Expert requests live in document-repository; without its URL configured the link is inert.
  if (!base) {
    return (
      <span className={classes} aria-disabled="true">
        {content}
      </span>
    );
  }
  return (
    <a href={`${base}/request-expert`} target="_blank" rel="noreferrer" className={classes}>
      {content}
    </a>
  );
}
