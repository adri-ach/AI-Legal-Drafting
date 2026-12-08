import type { ReactNode, SVGProps } from 'react';
import { CaretDownIcon } from './icons';
import { FileTypeIcon } from './file-type-icon';
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from './collapsible';
import { cn } from '../lib/cn';

export interface TaskListAttachment {
  id: string;
  fileName: string;
  uploadedByName: string;
  uploadedByLabel: string;
  mimeType?: string | null;
  documentType?: string | null;
  source?: 'UPLOAD' | 'REPOSITORY';
  /** A REPOSITORY pick of a folder rather than a file — the caller browses it, never previews it. */
  isFolder?: boolean;
  status?: ReactNode;
}

export interface TaskListItem {
  id: string;
  title: string;
  description?: string | null;
  /** Already-formatted, e.g. "Due 31 Jul". */
  dueLabel?: string | null;
  attachmentSummaryLabel?: string | null;
  attachments?: TaskListAttachment[];
  titleMeta?: ReactNode;
  done: boolean;

  /** Makes only this task title interactive when `onTitleClick` is supplied. */
  titleAction?: boolean;
}

export interface TaskListProps {
  tasks: TaskListItem[];
  /** Header slot — usually the section title, filter, and an optional create button. */
  header?: ReactNode;
  /** Rendered when `tasks` is empty. */
  emptyState?: ReactNode;
  /** Primary per-row action — e.g. "Sign", "Upload", "Mark as done", or a "Complete" badge. */
  renderAction?: (task: TaskListItem) => ReactNode;
  /** Trailing icon buttons — e.g. the expert's edit/delete controls. */
  renderRowActions?: (task: TaskListItem) => ReactNode;
  /** Invoked when the user clicks an attachment filename. */
  onAttachmentClick?: (task: TaskListItem, attachment: TaskListAttachment) => void;
  /** Invoked when the task title is an action rather than plain text. */
  onTitleClick?: (task: TaskListItem) => void;
  /** ids of rows whose mutation is in flight → row disabled. */
  pendingIds?: string[];
  className?: string;
}

/**
 * Presentational task list shared by the expert portal and the document repository (client)
 * detail pages. Mirrors the `ProjectDetailHeader` convention: every label and action is passed
 * in as a prop/slot so the component stays free of `useTranslation`, domain types, and data
 * fetching. Each app owns its own hooks/api/types and maps its model onto `TaskListItem`.
 */
export function TaskList({
  tasks,
  header,
  emptyState,
  renderAction,
  renderRowActions,
  onAttachmentClick,
  onTitleClick,
  pendingIds,
  className,
}: TaskListProps) {
  return (
    <div
      className={cn(
        'border-border-subtle flex flex-col gap-5 rounded-2xl border bg-white p-5 shadow-sm',
        className,
      )}
    >
      {header}
      {tasks.length === 0 && emptyState ? (
        emptyState
      ) : (
        <ul className="flex flex-col gap-3">
          {tasks.map((task) => {
            const busy = pendingIds?.includes(task.id);
            const attachments = task.attachments ?? [];
            const hasAttachments = attachments.length > 0;

            return (
              <li
                key={task.id}
                className={cn(
                  'border-border-subtle flex flex-col gap-2 rounded-xl border bg-white px-[25px] py-[17px]',
                  (busy || task.done) && 'opacity-60',
                )}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      {onTitleClick && task.titleAction ? (
                        <button
                          type="button"
                          className="min-w-0 flex-1 truncate text-left text-base font-medium leading-5 tracking-[0.15px] text-neutral-800 underline-offset-2 hover:underline"
                          onClick={() => onTitleClick(task)}
                        >
                          {task.title}
                        </button>
                      ) : (
                        <p className="min-w-0 flex-1 truncate text-base font-medium leading-5 tracking-[0.15px] text-neutral-800">
                          {task.title}
                        </p>
                      )}
                      {task.titleMeta}
                    </div>
                    {task.dueLabel ? (
                      <p className="flex shrink-0 items-center gap-1 text-xs font-normal leading-[18px] text-neutral-500">
                        <DueDateIcon className="size-4 shrink-0 text-neutral-500" />
                        {task.dueLabel}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    {task.description ? (
                      <p className="line-clamp-2 min-w-0 flex-1 text-sm leading-5 text-neutral-600">
                        {task.description}
                      </p>
                    ) : (
                      <span className="min-w-0 flex-1" />
                    )}
                    <div className="flex shrink-0 items-center gap-2">
                      {renderAction ? renderAction(task) : null}
                      {renderRowActions ? renderRowActions(task) : null}
                    </div>
                  </div>
                </div>

                {hasAttachments ? (
                  <CollapsibleRoot defaultOpen={false} className="flex flex-col gap-2">
                    <CollapsibleTrigger asChild>
                      <button
                        type="button"
                        className="group flex w-full items-center gap-1 text-left"
                      >
                        <span className="flex min-w-0 flex-1 items-center gap-2">
                          <span className="border-border-subtle h-px min-w-0 flex-1 border-t" />
                          <span className="truncate text-xs font-medium leading-[14px] text-neutral-900">
                            {task.attachmentSummaryLabel}
                          </span>
                          <span className="border-border-subtle h-px min-w-0 flex-1 border-t" />
                        </span>
                        <CaretDownIcon className="size-5 shrink-0 text-neutral-500 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                      </button>
                    </CollapsibleTrigger>

                    <CollapsibleContent>
                      <div className="flex flex-col gap-3">
                        {attachments.map((attachment) => (
                          <div key={attachment.id} className="flex w-full items-center gap-1.5">
                            <FileTypeIcon
                              isFolder={attachment.isFolder}
                              fileName={attachment.fileName}
                              mimeType={attachment.mimeType}
                              className="size-6 shrink-0 text-neutral-500"
                              aria-hidden
                            />
                            <div className="flex min-w-0 flex-1 flex-col gap-1">
                              {onAttachmentClick ? (
                                <button
                                  type="button"
                                  className="block max-w-full truncate text-left text-[13px] font-normal leading-5 text-[#003eb8] underline decoration-1 underline-offset-1 transition-colors hover:text-[#002f8a]"
                                  onClick={() => onAttachmentClick(task, attachment)}
                                >
                                  {attachment.fileName}
                                </button>
                              ) : (
                                <p className="truncate text-[13px] font-normal leading-5 text-[#003eb8] underline">
                                  {attachment.fileName}
                                </p>
                              )}
                              <p className="truncate text-[10px] font-medium leading-3 text-neutral-400">
                                {attachment.uploadedByLabel}: {attachment.uploadedByName}
                              </p>
                            </div>
                            {attachment.status}
                          </div>
                        ))}
                      </div>
                    </CollapsibleContent>
                  </CollapsibleRoot>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function DueDateIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M7 3v3M17 3v3M4.5 9h15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect
        x="4.5"
        y="6.5"
        width="15"
        height="13"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M12 12.25v3.1M12 12.25l2.2-1.35"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
