import { useFlowCopy } from '../../flow-i18n';
import { Plus } from 'lucide-react';

/**
 * "No templates yet" (Figma "Draft Onboard - AI Draft - With no Template" and "Choose Template -
 * Empty"): a short note and an Upload Your Template button that opens the upload page.
 */
const LINK =
  'focus-visible:ring-brand-600 cursor-pointer rounded-sm font-medium text-link outline-none transition-colors duration-150 hover:text-link-hover focus-visible:ring-2';

/** Without `onCreate` the button is left out (the template list's toolbar already has one). */
export function NoTemplatesState({
  onCreate,
  onUseAchilles,
  onCreateNew,
}: {
  onCreate?: () => void;
  /** With both hint handlers, a "Try use Achilles's Template or Create new Template" line shows. */
  onUseAchilles?: () => void;
  onCreateNew?: () => void;
}) {
  const { copy } = useFlowCopy();
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-6 text-center">
      <h2 className="text-balance text-xl font-medium text-neutral-900">{copy.noTemplatesTitle}</h2>
      <p className="max-w-[330px] text-pretty text-sm leading-[22px] text-neutral-600">
        {copy.noTemplatesBody}
      </p>
      {onUseAchilles && onCreateNew && (
        <p className="mt-4 text-pretty text-sm leading-[22px] text-neutral-600">
          {copy.noTemplatesTryPrefix}{' '}
          <button type="button" onClick={onUseAchilles} className={LINK}>
            {copy.noTemplatesTryAchilles}
          </button>{' '}
          {copy.noTemplatesTryOr}{' '}
          <button type="button" onClick={onCreateNew} className={LINK}>
            {copy.noTemplatesTryCreate}
          </button>
        </p>
      )}
      {onCreate && (
        <button
          type="button"
          onClick={onCreate}
          className="rounded-infinite focus-visible:ring-brand-600 mt-2 flex min-h-9 items-center justify-center gap-1.5 bg-neutral-900 px-4 py-2 text-sm font-medium text-white outline-none transition-colors duration-150 hover:bg-neutral-700 focus-visible:ring-2 focus-visible:ring-offset-2 active:bg-neutral-800"
        >
          <Plus aria-hidden="true" className="size-4" />
          {copy.uploadYourTemplate}
        </button>
      )}
    </div>
  );
}
