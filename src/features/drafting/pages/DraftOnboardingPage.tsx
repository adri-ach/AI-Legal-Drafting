import { useRef, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@business-control-ui/ui';
import { AiLoading } from '../components/flow/AiLoading';
import { PreparingQuestionnaire } from '../components/flow/PreparingQuestionnaire';
import { GenerateConfirmDialog } from '../components/flow/GenerateConfirmDialog';
import { TokenCostNotice } from '../components/flow/TokenCostNotice';
import {
  StartDraftGuideDialog,
  type StartGuideChoice,
} from '../components/onboarding/StartDraftGuideDialog';
import { AiDraftPanel } from '../components/onboarding/AiDraftPanel';
import { TemplateHighlights } from '../components/onboarding/TemplateHighlights';
import { DraftingNav } from '../components/workspace/DraftingNav';
import { useAiTokenStore } from '../billing';
import { useFlowCopy } from '../flow-i18n';
import { useOnboardingTemplates } from '../hooks/use-onboarding-templates';
import { useGenerateConfirm } from '../hooks/use-generate-confirm';
import { useStartTemplateDraft } from '../hooks/use-start-template-draft';
import {
  dismissGenerateConfirm,
  dismissStartGuide,
  generateConfirmDismissed,
  newestTemplates,
  type OnboardingTemplate,
  setPendingTemplateUpload,
  startGuideDismissed,
} from '../onboarding';

/** The prompt pipeline stopped: retry from where it failed, or open the draft unsaved. */
function AutoDraftFailure({ onRetry, onContinue }: { onRetry(): void; onContinue(): void }) {
  const { copy } = useFlowCopy();
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <section className="flex w-full max-w-[480px] flex-col gap-4 rounded-3xl border border-neutral-200 bg-white p-6">
        <p role="alert" className="text-sm font-medium text-neutral-900">
          {copy.autoDraftFailed}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline-dark" onClick={onRetry}>
            {copy.autoDraftRetry}
          </Button>
          <Button type="button" variant="ghost" onClick={onContinue}>
            {copy.autoDraftContinueLocal}
          </Button>
        </div>
      </section>
    </div>
  );
}

/**
 * Onboarding before drafting (Figma "Draft Onboard - AI Draft"): describe the document and the
 * whole draft is made for it — template generated, saved to My Template, placeholders extracted,
 * draft created and opened in the editor (use-auto-draft); below, the three newest templates start a draft in one
 * click and "Browse all" opens the full list (/drafts/templates). The library comes from
 * document-automation's template list (use-onboarding-templates).
 */
export function DraftOnboardingPage({
  folderId,
  hasTemplates = true,
}: {
  folderId: string | null;
  /** False previews the first-time state, where the company has no templates yet. */
  hasTemplates?: boolean;
}) {
  const { copy } = useFlowCopy();
  const navigate = useNavigate();
  const { starting, startingName, auto, start, startFromPrompt } = useStartTemplateDraft(folderId);
  const library = useOnboardingTemplates(hasTemplates);
  // Sending the prompt spends AI tokens: ask first, unless "Don't show this again" was confirmed.
  const aiTokens = useAiTokenStore((s) => s.tokens);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const submitPrompt = (prompt: string) => {
    if (generateConfirmDismissed()) startFromPrompt(prompt);
    else setPendingPrompt(prompt);
  };
  const confirmPrompt = (dontShowAgain: boolean) => {
    const prompt = pendingPrompt;
    setPendingPrompt(null);
    if (dontShowAgain) dismissGenerateConfirm();
    if (prompt) startFromPrompt(prompt);
  };
  const confirmStart = useGenerateConfirm((template: OnboardingTemplate) => start(template));
  const carry = {
    ...(folderId ? { folderId } : {}),
    ...(hasTemplates ? {} : { templates: 'none' as const }),
  };

  const browseAll = () => void navigate({ to: '/drafts/templates', search: carry });
  // "Create template": the save-as-template page opens on its upload pane; Back returns here.
  const createTemplate = () => {
    setPendingTemplateUpload(null);
    void navigate({ to: '/drafts/templates/new', search: carry });
  };

  const [guideOpen, setGuideOpen] = useState(() => !startGuideDismissed());
  const closeGuide = (dontShowAgain: boolean) => {
    if (dontShowAgain) dismissStartGuide();
    setGuideOpen(false);
  };
  // "Describe it to AI" is the same as closing the guide: the prompt box is already on Home.
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const focusPromptOnClose = useRef(false);
  const chooseStart = (choice: StartGuideChoice, dontShowAgain: boolean) => {
    closeGuide(dontShowAgain);
    if (choice === 'ai') focusPromptOnClose.current = true;
    else if (choice === 'library') {
      void navigate({ to: '/drafts/templates', search: { ...carry, source: 'mine' as const } });
    } else createTemplate();
  };
  const onGuideCloseAutoFocus = (event: Event) => {
    if (!focusPromptOnClose.current) return;
    focusPromptOnClose.current = false;
    event.preventDefault();
    promptRef.current?.focus();
  };

  return (
    <div className="flex h-screen flex-col bg-white text-neutral-800">
      {!(starting && !auto.stage && !auto.failed) && (
        <DraftingNav active="home" folderId={folderId} hasTemplates={hasTemplates} />
      )}
      {auto.failed ? (
        <AutoDraftFailure onRetry={auto.retry} onContinue={auto.continueLocal} />
      ) : auto.stage ? (
        <AiLoading
          title={copy.autoDraftStage[auto.stage].title}
          body={
            auto.detail
              ? `${copy.autoDraftStage[auto.stage].body} ${copy.extractionStage(auto.detail)}`
              : copy.autoDraftStage[auto.stage].body
          }
        />
      ) : starting ? (
        <PreparingQuestionnaire name={startingName} folderId={folderId} />
      ) : (
        <main className="flex min-h-0 flex-1 flex-col items-center gap-14 overflow-y-auto bg-[radial-gradient(ellipse_50%_45%_at_50%_45%,rgba(59,130,246,0.14),rgba(59,130,246,0.04)_55%,transparent_100%)] px-5 pb-10 pt-6">
          <AiDraftPanel onSubmit={submitPrompt} textareaRef={promptRef} />
          <TemplateHighlights
            templates={newestTemplates(library.templates)}
            loading={library.isLoading}
            error={library.isError}
            onRetry={library.retry}
            onPick={confirmStart.ask}
            onBrowseAll={browseAll}
            onCreate={createTemplate}
          />
        </main>
      )}
      {/* The notice sits on the toast layer, above dialogs: hold it until the guide closes. */}
      {!(guideOpen && !starting) && <TokenCostNotice />}
      <GenerateConfirmDialog {...confirmStart.dialogProps} />
      <GenerateConfirmDialog
        open={pendingPrompt !== null}
        kind="draft"
        balance={aiTokens}
        onCancel={() => setPendingPrompt(null)}
        onConfirm={confirmPrompt}
      />
      <StartDraftGuideDialog
        open={guideOpen && !starting}
        onClose={closeGuide}
        onChoose={chooseStart}
        onCloseAutoFocus={onGuideCloseAutoFocus}
      />
    </div>
  );
}
