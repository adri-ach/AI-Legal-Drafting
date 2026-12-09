import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { RefreshCw } from 'lucide-react';
import { PreparingQuestionnaire } from '../components/flow/PreparingQuestionnaire';
import { NoTemplatesState } from '../components/onboarding/NoTemplatesState';
import type { TemplateCardAction } from '../components/onboarding/TemplateCard';
import {
  TemplateManageDialog,
  type TemplateManageAction,
} from '../components/onboarding/TemplateManageDialog';
import { TemplatePanel } from '../components/onboarding/TemplatePanel';
import { DraftingNav } from '../components/workspace/DraftingNav';
import { SegmentedTabs } from '../components/workspace/SegmentedTabs';
import { ACHILLES_TEMPLATES } from '../fixtures/achilles-templates';
import { useFlowCopy } from '../flow-i18n';
import { useOnboardingTemplates } from '../hooks/use-onboarding-templates';
import { useStartTemplateDraft } from '../hooks/use-start-template-draft';
import { GenerateConfirmDialog } from '../components/flow/GenerateConfirmDialog';
import { useGenerateConfirm } from '../hooks/use-generate-confirm';
import { downloadFailure, useTemplateActions } from '../hooks/use-template-actions';
import { setPendingTemplateUpload, type OnboardingTemplate } from '../onboarding';

/**
 * The company's template library (Figma "Draft Onboard - Choose Template"), opened from the
 * onboarding's "Browse all": search, type filter, Create New Template and every template, each
 * with its Edit / Download / Rename / Delete menu. Picking one starts a draft.
 */
export function TemplatesPage({
  folderId,
  hasTemplates = true,
  initialSource = 'achilles',
}: {
  folderId: string | null;
  /** False previews the first-time state, where the company has no templates yet. */
  hasTemplates?: boolean;
  /** Which tab the list opens on. */
  initialSource?: 'achilles' | 'mine';
}) {
  const { copy } = useFlowCopy();
  const navigate = useNavigate();
  const { starting, startingName, start } = useStartTemplateDraft(folderId);
  const confirmStart = useGenerateConfirm((template: OnboardingTemplate) => start(template));
  const library = useOnboardingTemplates(hasTemplates);
  const { templates } = library;
  const actions = useTemplateActions();
  const [manage, setManage] = useState<TemplateManageAction>();
  const [downloadError, setDownloadError] = useState<string>();
  const [source, setSource] = useState<'achilles' | 'mine'>(initialSource);
  const carry = {
    ...(folderId ? { folderId } : {}),
    ...(hasTemplates ? {} : { templates: 'none' as const }),
  };

  // "Create New Template": the save-as-template page opens on its upload pane; Back returns here.
  const createTemplate = () => {
    setPendingTemplateUpload(null);
    void navigate({
      to: '/drafts/templates/new',
      search: { ...carry, from: 'template' as const },
    });
  };

  const sourceTabs = (
    <SegmentedTabs
      label={copy.templateSourceTabs}
      value={source}
      onChange={setSource}
      outlined
      tabs={[
        { id: 'achilles', label: copy.achillesTemplatesTab },
        { id: 'mine', label: copy.myTemplatesTab },
      ]}
    />
  );

  const closeManage = () => {
    setManage(undefined);
    actions.rename.reset();
    actions.remove.reset();
  };
  const onTemplateAction = (action: TemplateCardAction, template: OnboardingTemplate) => {
    if (action === 'view') {
      void navigate({
        to: '/drafts/templates/achilles/$templateId',
        params: { templateId: template.id },
        search: folderId ? { folderId } : {},
      });
      return;
    }
    if (action === 'edit') {
      void navigate({
        to: '/drafts/templates/$templateId',
        params: { templateId: template.id },
        search: folderId ? { folderId } : {},
      });
      return;
    }
    if (action === 'download') {
      setDownloadError(undefined);
      actions.download.mutate(template, {
        onError: (error) => {
          const kind = downloadFailure(error);
          setDownloadError(
            kind === 'unavailable'
              ? copy.templateUnavailable
              : kind === 'stale'
                ? copy.templateStale
                : copy.templateActionFailed,
          );
        },
      });
      return;
    }
    setManage({ kind: action, template });
  };
  const manageFailed = actions.rename.isError || actions.remove.isError;

  return (
    <div className="flex h-screen flex-col bg-white text-neutral-800">
      {starting ? (
        <PreparingQuestionnaire name={startingName} folderId={folderId} />
      ) : (
        <>
          <DraftingNav active="templates" folderId={folderId} hasTemplates={hasTemplates} />
          <main className="flex min-h-0 flex-1 flex-col items-center gap-4 overflow-y-auto bg-[radial-gradient(ellipse_50%_45%_at_50%_45%,rgba(59,130,246,0.14),rgba(59,130,246,0.04)_55%,transparent_100%)] px-5 py-6">
            {source === 'achilles' ? (
              <TemplatePanel
                templates={ACHILLES_TEMPLATES}
                onPick={confirmStart.ask}
                onCreate={createTemplate}
                onAction={onTemplateAction}
                tabs={sourceTabs}
              />
            ) : (
              <>
                {downloadError && (
                  <p role="alert" className="text-sm text-red-700">
                    {downloadError}
                  </p>
                )}
                <TemplatePanel
                  templates={library.isLoading || library.isError ? [] : templates}
                  onPick={confirmStart.ask}
                  onCreate={createTemplate}
                  onAction={onTemplateAction}
                  tabs={sourceTabs}
                  empty={
                    library.isLoading ? (
                      <p role="status" className="text-sm text-neutral-500">
                        {copy.templatesLoading}
                      </p>
                    ) : library.isError ? (
                      <div role="alert" className="flex flex-col items-center gap-3 text-center">
                        <p className="max-w-[40ch] text-pretty text-sm text-neutral-600">
                          {copy.templatesLoadFailed}
                        </p>
                        <button
                          type="button"
                          onClick={library.retry}
                          className="border-border-strong rounded-infinite focus-visible:ring-brand-600 flex h-9 items-center gap-2 border bg-white px-4 text-sm font-medium text-neutral-800 outline-none transition-colors duration-150 hover:bg-neutral-100 focus-visible:ring-2"
                        >
                          <RefreshCw aria-hidden="true" className="size-4" />
                          {copy.templatesRetry}
                        </button>
                      </div>
                    ) : (
                      <NoTemplatesState
                        onUseAchilles={() => setSource('achilles')}
                        onCreateNew={createTemplate}
                      />
                    )
                  }
                />
              </>
            )}
          </main>
        </>
      )}
      <GenerateConfirmDialog {...confirmStart.dialogProps} />
      <TemplateManageDialog
        action={manage}
        pending={actions.rename.isPending || actions.remove.isPending}
        error={manageFailed ? copy.templateActionFailed : undefined}
        onClose={closeManage}
        onRename={(template, name) =>
          actions.rename.mutate({ id: template.id, name }, { onSuccess: closeManage })
        }
        onDelete={(template) => actions.remove.mutate(template.id, { onSuccess: closeManage })}
      />
    </div>
  );
}
