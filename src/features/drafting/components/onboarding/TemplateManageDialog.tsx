import { useEffect, useState, type FormEvent } from 'react';
import { DialogShell, cn } from '@business-control-ui/ui';
import { useFlowCopy } from '../../flow-i18n';
import type { OnboardingTemplate } from '../../onboarding';

export type TemplateManageAction = { kind: 'rename' | 'delete'; template: OnboardingTemplate };

/** Rename or delete confirmation for a template card (document-automation's manage dialog). */
export function TemplateManageDialog({
  action,
  pending,
  error,
  onClose,
  onRename,
  onDelete,
}: {
  action: TemplateManageAction | undefined;
  pending: boolean;
  error?: string;
  onClose: () => void;
  onRename: (template: OnboardingTemplate, name: string) => void;
  onDelete: (template: OnboardingTemplate) => void;
}) {
  const { copy, locale } = useFlowCopy();
  const currentName = action?.template.name[locale] ?? '';
  const [name, setName] = useState(currentName);
  useEffect(() => setName(currentName), [action, currentName]);

  const renaming = action?.kind === 'rename';
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!action || pending) return;
    if (renaming) onRename(action.template, name);
    else onDelete(action.template);
  };

  return (
    <DialogShell
      open={Boolean(action)}
      onOpenChange={(open) => !open && !pending && onClose()}
      title={renaming ? copy.renameTemplate : copy.deleteTemplate}
      closeLabel={copy.cancelAction}
      maxWidth="440px"
    >
      <form onSubmit={submit} className="flex flex-col gap-4 p-6">
        {renaming ? (
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label={copy.templateName}
            className="border-border-default focus:border-brand-600 focus:ring-brand-100 h-10 rounded-md border px-3 text-sm text-neutral-900 outline-none focus:ring-[3px]"
          />
        ) : (
          <p className="text-pretty text-sm text-neutral-700">
            {copy.deleteTemplateConfirm(currentName)}
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="rounded-infinite focus-visible:ring-brand-600 h-9 px-4 text-sm font-medium text-neutral-800 outline-none hover:bg-neutral-100 focus-visible:ring-2 disabled:opacity-50"
          >
            {copy.cancelAction}
          </button>
          <button
            type="submit"
            disabled={pending || (renaming && !name.trim())}
            className={cn(
              'rounded-infinite focus-visible:ring-brand-600 h-9 px-4 text-sm font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50',
              renaming ? 'bg-neutral-900 hover:bg-neutral-800' : 'bg-red-700 hover:bg-red-800',
            )}
          >
            {pending ? copy.working : renaming ? copy.saveName : copy.deleteTemplate}
          </button>
        </div>
      </form>
    </DialogShell>
  );
}
