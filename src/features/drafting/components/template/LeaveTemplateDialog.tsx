import { Button, DialogShell } from '@business-control-ui/ui';
import { useFlowCopy } from '../../flow-i18n';

/**
 * Shown when "Back to templates" is clicked in the template editor: the page is about to close,
 * so it reminds the user to save first (and says so plainly when there are unsaved changes).
 */
export function LeaveTemplateDialog({
  unsaved,
  onStay,
  onLeave,
}: {
  unsaved: boolean;
  onStay: () => void;
  onLeave: () => void;
}) {
  const { copy } = useFlowCopy();
  return (
    <DialogShell
      open
      onOpenChange={(open) => {
        if (!open) onStay();
      }}
      title={copy.leaveTemplateTitle}
      closeLabel={copy.cancelAction}
      maxWidth="440px"
      footer={
        <>
          <span />
          <div className="flex gap-3">
            <Button variant="outline-secondary" onClick={onStay}>
              {copy.leaveTemplateStay}
            </Button>
            <Button variant="primary" onClick={onLeave}>
              {copy.leaveTemplateConfirm}
            </Button>
          </div>
        </>
      }
    >
      <p className="px-6 py-5 text-sm text-neutral-600">
        {unsaved ? copy.leaveTemplateBodyUnsaved : copy.leaveTemplateBody}
      </p>
    </DialogShell>
  );
}
