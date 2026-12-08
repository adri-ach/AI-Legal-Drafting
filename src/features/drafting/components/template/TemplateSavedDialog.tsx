import { LoaderCircle } from 'lucide-react';
import { Button, DialogShell } from '@business-control-ui/ui';
import { useFlowCopy } from '../../flow-i18n';

/**
 * Shown once a template is saved, on any page that saves one: keep it in My Template
 * ("Save template only") or start a document from it ("Generate document").
 */
export function TemplateSavedDialog({
  name,
  generating = false,
  onSaveOnly,
  onGenerate,
}: {
  name: string;
  /** The draft is being started; the dialog stays open with a busy confirm button. */
  generating?: boolean;
  onSaveOnly: () => void;
  onGenerate: () => void;
}) {
  const { copy } = useFlowCopy();
  return (
    <DialogShell
      open
      onOpenChange={(open) => {
        if (!open && !generating) onSaveOnly();
      }}
      title={copy.templateSavedTitle}
      closeLabel={copy.cancelAction}
      maxWidth="440px"
      footer={
        <>
          <span />
          <div className="flex gap-3">
            <Button variant="outline-secondary" disabled={generating} onClick={onSaveOnly}>
              {copy.templateSavedOnly}
            </Button>
            <Button variant="primary" disabled={generating} onClick={onGenerate}>
              {generating && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
              {generating ? copy.templateSavedGenerating : copy.templateSavedGenerate}
            </Button>
          </div>
        </>
      }
    >
      <p className="px-6 py-5 text-sm text-neutral-600">{copy.templateSavedBody(name)}</p>
    </DialogShell>
  );
}
