import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface ProjectDetailHeaderProps {
  title: string;
  subtitle?: ReactNode;
  /** Back control — the app supplies its own router link or button. */
  back?: ReactNode;
  /** Status indicator rendered next to the title (e.g. a StatusPill). */
  status?: ReactNode;
  /** Action controls rendered on the trailing edge (e.g. Overview / Contact buttons). */
  actions?: ReactNode;
  className?: string;
}

/**
 * Presentational header for a project detail page. Shared by the client (document-repository)
 * and expert (expert-portal) detail views; all data and interactive controls are passed in as
 * props/slots so the component stays free of routing and i18n.
 */
export function ProjectDetailHeader({
  title,
  subtitle,
  back,
  status,
  actions,
  className,
}: ProjectDetailHeaderProps) {
  return (
    <header className={cn('flex shrink-0 items-start gap-4 px-8 pt-8', className)}>
      {back ? <div className="mt-1 shrink-0">{back}</div> : null}

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-center gap-3">
          <h1 className="truncate text-[28px] font-medium leading-9 text-black">{title}</h1>
          {status}
        </div>
        {subtitle ? <p className="text-sm leading-5 text-neutral-500">{subtitle}</p> : null}
      </div>

      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  );
}
