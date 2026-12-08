import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, DialogShell, RadioGroup, RadioGroupItem } from '@business-control-ui/ui';
import { useUploadStore } from './upload-store';

const KEY = 'documentRepository.driveUpload.options';

/** Asked only when a dropped or picked file has the name of one already in the folder. */
export function UploadOptionsDialog() {
  const { t } = useTranslation();
  const items = useUploadStore((s) => s.items);
  const resolveConflicts = useUploadStore((s) => s.resolveConflicts);
  const [choice, setChoice] = useState<'replace' | 'keep'>('replace');

  const conflicts = items.filter((item) => item.status === 'conflict');
  if (conflicts.length === 0) return null;

  return (
    <DialogShell
      open
      onOpenChange={(open) => !open && resolveConflicts(null)}
      title={t(`${KEY}.title`)}
      maxWidth="480px"
      footerClassName="justify-end gap-2"
      footer={
        <>
          <Button variant="outline-secondary" size="md" onClick={() => resolveConflicts(null)}>
            {t('documentRepository.driveUpload.cancel')}
          </Button>
          <Button variant="primary" size="md" onClick={() => resolveConflicts(choice)}>
            {t('documentRepository.uploadDialog.upload')}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4 px-6 py-5">
        <p className="break-words text-sm text-neutral-700">
          {t(`${KEY}.description`, { count: conflicts.length, name: conflicts[0].file.name })}
        </p>
        <RadioGroup className="flex-col items-start gap-3">
          {(['replace', 'keep'] as const).map((value) => (
            <RadioGroupItem
              key={value}
              name="upload-conflict"
              label={t(`${KEY}.${value}`, { count: conflicts.length })}
              checked={choice === value}
              onChange={() => setChoice(value)}
            />
          ))}
        </RadioGroup>
      </div>
    </DialogShell>
  );
}
