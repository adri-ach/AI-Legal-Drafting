import { StatusPill } from '@business-control-ui/ui';
import infoIcon from '../../assets/info.svg';
import { useEditorCopy } from '../../editor-i18n';

/**
 * Footer under the paper, shared by the questionnaire preview and the editor: how to use the
 * clauses and values, and the answered count (a button when it reopens the inputs).
 */
export function PaperFooter({
  answered,
  total,
  onEditInputs,
}: {
  answered: number;
  total: number;
  onEditInputs?: () => void;
}) {
  const { copy } = useEditorCopy();
  const pill = <StatusPill variant="neutral" label={copy.answered(answered, total)} />;
  return (
    <footer className="border-border-subtle flex items-start gap-2.5 border-t px-[18px] py-4 font-sans">
      <img src={infoIcon} alt="" width={15} height={15} className="mt-px shrink-0" />
      <p className="flex-1 text-[11px] leading-[1.5] text-neutral-500">
        {copy.clauseHint} {copy.valueHint}
      </p>
      {onEditInputs ? (
        <button type="button" onClick={onEditInputs} className="shrink-0 rounded-full">
          {pill}
        </button>
      ) : (
        pill
      )}
    </footer>
  );
}
