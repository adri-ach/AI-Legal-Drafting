import { useState } from 'react';
import { Button, DialogShell, cn } from '@business-control-ui/ui';
import { ACCOUNTS } from '../../fixtures/accounts';
import { useDraftingLanguage } from '../../i18n';
import { useShareCopy } from '../../share-i18n';

/** "Review" next step: send the published document to colleagues for internal approval. */
export function ApprovalDialog({
  open,
  onOpenChange,
  onSend,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSend: (reviewerIds: string[], note: string) => void;
}) {
  const { copy } = useShareCopy();
  const { copy: base } = useDraftingLanguage();
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const toggle = (id: string) =>
    setPicked((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );

  return (
    <DialogShell
      open={open}
      onOpenChange={onOpenChange}
      title={copy.approvalTitle}
      closeLabel={base.cancel}
      maxWidth="520px"
      footer={
        <>
          <span />
          <div className="flex gap-3">
            <Button variant="outline-secondary" onClick={() => onOpenChange(false)}>
              {base.cancel}
            </Button>
            <Button
              variant="primary"
              disabled={!picked.length}
              onClick={() => onSend(picked, note)}
            >
              {copy.sendForApproval}
            </Button>
          </div>
        </>
      }
    >
      <div className="flex flex-col gap-4 px-6 py-5 text-sm">
        <p className="text-neutral-600">{copy.approvalBody}</p>
        <ul className="flex flex-col gap-1">
          {ACCOUNTS.map((account) => (
            <li key={account.id}>
              <label
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2',
                  picked.includes(account.id)
                    ? 'border-brand-accent bg-progress-50'
                    : 'border-border-default hover:bg-neutral-50',
                )}
              >
                <input
                  type="checkbox"
                  checked={picked.includes(account.id)}
                  onChange={() => toggle(account.id)}
                  className="accent-brand-accent"
                />
                <span className="flex flex-col">
                  <span className="font-medium text-neutral-800">{account.name}</span>
                  <span className="text-xs text-neutral-500">{account.title}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        <label className="flex flex-col gap-1.5">
          <span className="font-medium text-neutral-800">{copy.approvalNote}</span>
          <textarea
            rows={2}
            value={note}
            placeholder={copy.approvalNotePlaceholder}
            onChange={(event) => setNote(event.target.value)}
            className="focus:border-brand-accent rounded-lg border border-neutral-200 px-3 py-2 outline-none"
          />
        </label>
      </div>
    </DialogShell>
  );
}
