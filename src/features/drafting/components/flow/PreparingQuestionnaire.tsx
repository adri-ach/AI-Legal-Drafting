import { useNavigate } from '@tanstack/react-router';
import { useFlowCopy } from '../../flow-i18n';
import { EditorHeader } from '../editor/EditorHeader';
import { AiLoading } from './AiLoading';

/**
 * Figma "Questionnaire Page - Preparing Questionnaire": the screen shown on every page that
 * starts a draft from a template — the draft header with its actions locked, above the wait.
 */
export function PreparingQuestionnaire({
  name = '',
  folderId,
}: {
  /** The name the draft will get. */
  name?: string;
  folderId: string | null;
}) {
  const { copy } = useFlowCopy();
  const navigate = useNavigate();
  return (
    <div className="flex h-screen min-h-0 flex-col bg-[#f8f8f8] text-neutral-800">
      <EditorHeader
        backLabel={copy.navHome}
        onBack={() =>
          void navigate({ to: '/drafts/onboarding', search: folderId ? { folderId } : {} })
        }
        name={name}
        onRename={() => undefined}
        published={false}
        approvalPending={false}
        onPublish={() => undefined}
        locked
      />
      <AiLoading title={copy.preparingTitle} body={copy.preparingBody} />
    </div>
  );
}
