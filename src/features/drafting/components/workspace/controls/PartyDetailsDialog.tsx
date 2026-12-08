import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { Button, DialogShell } from '@business-control-ui/ui';
import { useDraftingLanguage, type DraftingCopy } from '../../../i18n';
import { fieldBox } from '../styles';
import type { PartyValues } from './party-utils';

type PartyField = keyof PartyValues;

const ROWS: Array<[PartyField, keyof DraftingCopy]> = [
  ['name', 'partnerName'],
  ['npwp', 'partnerNpwp'],
  ['address', 'partnerAddress'],
  ['signatory', 'partnerSignatory'],
  ['signatoryTitle', 'partnerSignatoryTitle'],
];

/**
 * Details popup for one party. Edits stay local until Save (Cancel discards them), so mount it
 * with a fresh `key` per target. A new party needs a name before it can be saved.
 */
export function PartyDetailsDialog({
  open,
  onOpenChange,
  initial,
  mode,
  onSave,
  onRemove,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: PartyValues;
  mode: 'new' | 'edit';
  onSave: (values: PartyValues) => void;
  onRemove?: () => void;
}) {
  const { copy } = useDraftingLanguage();
  const [values, setValues] = useState<PartyValues>(initial);
  const canSave = mode === 'edit' || values.name.trim().length > 0;

  return (
    <DialogShell
      open={open}
      onOpenChange={onOpenChange}
      title={copy.partyDetails}
      closeLabel={copy.closeParty}
      maxWidth="520px"
      scrollable
      footer={
        <>
          {mode === 'edit' && onRemove ? (
            <Button variant="outline-secondary" onClick={onRemove}>
              {copy.removeParty}
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-3">
            <Button variant="outline-secondary" onClick={() => onOpenChange(false)}>
              {copy.cancel}
            </Button>
            <Button variant="primary" disabled={!canSave} onClick={() => onSave(values)}>
              {copy.saveParty}
            </Button>
          </div>
        </>
      }
    >
      <div className="flex flex-col gap-4 overflow-y-auto px-6 py-5">
        {ROWS.map(([field, labelKey]) => {
          const inputId = `party-details-${field}`;
          return (
            <div key={field} className="flex flex-col gap-1.5">
              <label htmlFor={inputId} className="text-[11px] text-neutral-500">
                {copy[labelKey] as string}
              </label>
              <input
                id={inputId}
                value={values[field]}
                onChange={(event) => setValues({ ...values, [field]: event.target.value })}
                className={fieldBox}
              />
            </div>
          );
        })}
        <p className="flex items-start gap-2 text-[10px] leading-[1.6] text-neutral-500">
          <Lightbulb aria-hidden="true" className="size-3.5 shrink-0" />
          {copy.overrideNote}
        </p>
      </div>
    </DialogShell>
  );
}
