import { useRef, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { LoaderCircle } from 'lucide-react';
import { Button, Input, Label, cn } from '@business-control-ui/ui';
import type { DocumentTemplate } from '@da/features/templates/types';
import { templatesApi } from '@da/features/templates/api/templates-api';
import { DocTypeSelect } from '../components/DocTypeSelect';
import { ExpertHelpAction } from '../components/flow/ExpertHelpAction';
import { GenerateConfirmDialog } from '../components/flow/GenerateConfirmDialog';
import { PreparingQuestionnaire } from '../components/flow/PreparingQuestionnaire';
import { DocxPreview } from '../components/onboarding/DocxPreview';
import { TemplateUploadArea } from '../components/onboarding/TemplateUploadArea';
import { PendingTemplateExtraction } from '../components/template/PendingTemplateExtraction';
import { ReviewTemplateDialog } from '../components/template/ReviewTemplateDialog';
import { WorkspaceNav } from '../components/workspace/WorkspaceHeader';
import { useFlowCopy } from '../flow-i18n';
import { useDocTypeGroups } from '../hooks/use-doc-type-groups';
import { useGenerateConfirm } from '../hooks/use-generate-confirm';
import { useStartTemplateDraft } from '../hooks/use-start-template-draft';
import { useDraftingLanguage } from '../i18n';
import {
  fromAutomationTemplate,
  pendingTemplateUpload,
  setPendingTemplateUpload,
} from '../onboarding';

const labelClass = 'text-sm font-medium leading-[18px] tracking-[0.15px] text-neutral-500';

const baseName = (fileName: string) => fileName.replace(/\.docx$/i, '');

/**
 * Upload setup (wireframe 03): the .docx on the left, its document type and template name on
 * the right. Proceed asks whether to review the template first; either choice then uploads it
 * to document-automation, whose AI extracts the placeholders, and opens the template editor or
 * starts a draft. Without a handed-over file the preview is a dropzone.
 */
export function SaveTemplatePage({
  folderId,
  hasTemplates = true,
  fromTemplateTab = false,
}: {
  folderId: string | null;
  /** Carried back to the onboarding so the first-time state survives Back. */
  hasTemplates?: boolean;
  /** Opened from "Create New Template", so Back returns to From Template even without a file. */
  fromTemplateTab?: boolean;
}) {
  const { copy } = useFlowCopy();
  const { copy: base } = useDraftingLanguage();
  const navigate = useNavigate();
  const [file, setFile] = useState(pendingTemplateUpload);
  // Cancel returns to the tab the user came from: "From Template" when it handed over a file
  // or the user clicked "Create New Template" there.
  const [cameFromTemplates] = useState(() => fromTemplateTab || file !== null);
  const [docTypeId, setDocTypeId] = useState<string>();
  const [name, setName] = useState(() => (file ? baseName(file.name) : ''));
  // One id per file/name/type, so retrying a failed upload can't create a second template.
  const intent = useRef<{ key: string; requestId: string } | undefined>(undefined);
  // Proceed only opens the review prompt; nothing is uploaded until one of its choices is made.
  const [reviewOpen, setReviewOpen] = useState(false);
  // "Generate Document" picked, but AI is still extracting the uploaded template's placeholders.
  const [extracting, setExtracting] = useState<DocumentTemplate>();
  const { groups, labelOf } = useDocTypeGroups();
  const upload = useMutation({
    mutationFn: ({ file, name, docTypeId }: { file: File; name: string; docTypeId: string }) => {
      const key = `${file.name}:${file.size}:${file.lastModified}:${name}:${docTypeId}`;
      if (intent.current?.key !== key) intent.current = { key, requestId: crypto.randomUUID() };
      return templatesApi.upload(file, name, docTypeId, intent.current.requestId);
    },
  });
  const uploading = upload.isPending;
  const { starting, startingName, start } = useStartTemplateDraft(folderId);
  const canSave = file !== null && Boolean(docTypeId) && name.trim().length > 0 && !uploading;

  const docTypeLabel = labelOf(docTypeId);

  const backToOnboarding = () =>
    void navigate({
      to: cameFromTemplates ? '/drafts/templates' : '/drafts/onboarding',
      search: {
        ...(folderId ? { folderId } : {}),
        ...(hasTemplates ? {} : { templates: 'none' as const }),
      },
    });
  const uploadThen = (then: (template: DocumentTemplate) => void) => {
    if (!file || !docTypeId) return;
    upload.mutate(
      { file, name: name.trim(), docTypeId },
      {
        onSuccess: (template) => {
          setPendingTemplateUpload(null);
          then(template);
        },
      },
    );
  };
  const reviewUpload = () =>
    uploadThen(
      (template) =>
        void navigate({
          to: '/drafts/templates/$templateId',
          params: { templateId: template.id },
          search: folderId ? { folderId } : {},
        }),
    );
  // The draft links back to the template's revision, which only exists once extraction is done.
  const generate = (template: DocumentTemplate) => {
    if (template.activeRevisionId) start(fromAutomationTemplate(template));
    else setExtracting(template);
  };
  // Uploading runs the AI extraction, so both choices confirm the token charge first.
  const confirmReview = useGenerateConfirm((_: true) => reviewUpload(), 'extract');
  const confirmStart = useGenerateConfirm((_: true) => uploadThen(generate));
  const reviewNow = () => {
    setReviewOpen(false);
    confirmReview.ask(true);
  };
  const generateNow = () => {
    setReviewOpen(false);
    confirmStart.ask(true);
  };
  const save = () => {
    if (canSave) setReviewOpen(true);
  };

  const chooseFile = (next: File) => {
    setPendingTemplateUpload(next);
    setFile(next);
    setName((current) => current.trim() || baseName(next.name));
  };

  if (starting) return <PreparingQuestionnaire name={startingName} folderId={folderId} />;

  if (extracting) {
    return (
      <PendingTemplateExtraction
        template={extracting}
        onBack={() =>
          void navigate({
            to: '/drafts/templates',
            search: folderId ? { folderId } : {},
          })
        }
        onReady={(template) => start(fromAutomationTemplate(template))}
      />
    );
  }

  return (
    <div className="flex h-screen flex-col bg-white text-neutral-800">
      <WorkspaceNav
        // Prototype: every "Create Draft" button opens the onboarding. Cancel still returns
        // to wherever the upload page was opened from.
        onBack={() =>
          void navigate({
            to: '/drafts/onboarding',
            search: folderId ? { folderId } : {},
          })
        }
        backLabel={copy.navHome}
        flat
        hideAccount
        title={copy.saveTemplateTitle}
        action={<ExpertHelpAction />}
      />
      <main className="grid min-h-0 flex-1 md:grid-cols-[1fr_420px]">
        <section
          className={cn(
            'min-h-[320px] min-w-0 border-b border-neutral-200 md:min-h-0 md:border-b-0',
            file ? 'bg-neutral-100 md:border-r' : 'bg-white',
          )}
        >
          {file ? (
            <DocxPreview file={file} />
          ) : (
            <div className="flex h-full flex-col p-2">
              <TemplateUploadArea onFile={chooseFile} />
            </div>
          )}
        </section>
        <form
          className="flex min-h-0 flex-col justify-between gap-6 overflow-y-auto bg-white p-6"
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          <div className="flex flex-col gap-10">
            <p className="text-sm text-neutral-600">{copy.saveTemplateIntro}</p>
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-1">
                <Label htmlFor="template-name" className={labelClass}>
                  {copy.templateNameLabel}
                </Label>
                <Input
                  id="template-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={copy.templateNamePlaceholder}
                  className="h-auto rounded-sm border-[#dcdcdc] px-3 py-2 text-sm leading-5 placeholder:text-[#a3a3a3]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <Label className={labelClass}>{copy.docTypeQuestion}</Label>
                <DocTypeSelect
                  groups={groups}
                  value={docTypeId}
                  valueLabel={docTypeLabel}
                  onChange={setDocTypeId}
                />
              </div>
              {upload.isError && (
                <p role="alert" className="text-sm leading-5 text-red-700">
                  {copy.uploadTemplateFailed}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-6">
              <section aria-labelledby="template-about-title" className="flex flex-col gap-2">
                <h2
                  id="template-about-title"
                  className="text-sm font-semibold leading-5 text-neutral-800"
                >
                  {copy.templateAboutTitle}
                </h2>
                <p className="text-sm leading-5 text-neutral-600">{copy.templateAbout}</p>
              </section>
              <section aria-labelledby="template-steps-title" className="flex flex-col gap-3">
                <h2
                  id="template-steps-title"
                  className="text-sm font-semibold leading-5 text-neutral-800"
                >
                  {copy.templateStepsTitle}
                </h2>
                <ol className="flex flex-col gap-2.5">
                  {copy.templateSteps.map((step, index) => (
                    <li key={step} className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex size-6 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-xs font-semibold text-neutral-700"
                      >
                        {index + 1}
                      </span>
                      <span className="text-sm leading-5 text-neutral-700">{step}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </div>
        </form>
      </main>
      <footer className="border-border-default flex items-center justify-end border-t bg-white px-6 py-4">
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline-secondary"
            disabled={uploading}
            onClick={backToOnboarding}
          >
            {base.cancel}
          </Button>
          <Button type="button" variant="primary" disabled={!canSave} onClick={save}>
            {uploading && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            {uploading ? copy.uploadingTemplate : copy.proceed}
          </Button>
        </div>
      </footer>
      {reviewOpen && (
        <ReviewTemplateDialog
          onReview={reviewNow}
          onGenerate={generateNow}
          onClose={() => setReviewOpen(false)}
        />
      )}
      {[confirmReview, confirmStart].map(({ dialogProps }) => (
        <GenerateConfirmDialog
          key={dialogProps.kind}
          {...dialogProps}
          onCancel={() => {
            dialogProps.onCancel();
            setReviewOpen(true);
          }}
        />
      ))}
    </div>
  );
}
