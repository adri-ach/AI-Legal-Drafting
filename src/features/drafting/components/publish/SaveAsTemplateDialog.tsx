import { LoaderCircle } from 'lucide-react';
import { Button, DialogShell } from '@business-control-ui/ui';
import { useFlowCopy } from '../../flow-i18n';
import { useDraftingLanguage } from '../../i18n';

/**
 * Last step after publish → share: offers to turn the published document into a reusable
 * template. Confirming hands the document to the template setup page, pre-uploaded.
 */
export function SaveAsTemplateDialog({
  preparing,
  onSkip,
  onConfirm,
}: {
  /** The .docx is being built; the dialog stays open with a busy confirm button. */
  preparing: boolean;
  onSkip: () => void;
  onConfirm: () => void;
}) {
  const { copy } = useFlowCopy();
  const { copy: base } = useDraftingLanguage();
  return (
    <DialogShell
      open
      onOpenChange={(open) => {
        if (!open && !preparing) onSkip();
      }}
      title={copy.saveAsTemplateOfferTitle}
      closeLabel={base.cancel}
      maxWidth="440px"
      footer={
        <>
          <span />
          <div className="flex gap-3">
            <Button variant="outline-secondary" disabled={preparing} onClick={onSkip}>
              {copy.saveAsTemplateOfferSkip}
            </Button>
            <Button variant="primary" disabled={preparing} onClick={onConfirm}>
              {preparing && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
              {preparing ? copy.saveAsTemplateOfferPreparing : copy.saveAsTemplateOfferConfirm}
            </Button>
          </div>
        </>
      }
    >
      <p className="px-6 py-5 text-sm text-neutral-600">{copy.saveAsTemplateOfferBody}</p>
    </DialogShell>
  );
}
