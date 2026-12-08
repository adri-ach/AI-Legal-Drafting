import { Button, DialogShell } from '@business-control-ui/ui';
import { useFlowCopy } from '../../flow-i18n';

/**
 * Shown after "Proceed" on the template upload page: the template usually needs edits before a
 * document is generated, so it asks whether to open the template editor first or go straight to
 * generating. Nothing is uploaded until one of the two is picked.
 */
export function ReviewTemplateDialog({
  onReview,
  onGenerate,
  onClose,
}: {
  onReview: () => void;
  onGenerate: () => void;
  onClose: () => void;
}) {
  const { copy } = useFlowCopy();
  return (
    <DialogShell
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={copy.reviewTemplateTitle}
      closeLabel={copy.cancelAction}
      maxWidth="553px"
      footer={
        <>
          <span />
          <div className="flex gap-3">
            <Button variant="outline-secondary" onClick={onGenerate}>
              {copy.reviewTemplateNo}
            </Button>
            <Button variant="primary" onClick={onReview}>
              {copy.reviewTemplateYes}
            </Button>
          </div>
        </>
      }
    >
      <p className="px-6 py-5 text-sm text-neutral-600">{copy.reviewTemplateBody}</p>
    </DialogShell>
  );
}
