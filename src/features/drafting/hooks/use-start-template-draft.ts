import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useHeaderStore } from '@/stores/header-store';
import { DOC_TYPE_GROUPS, GOVERNING_LAWS } from '../fixtures/doc-types';
import { useDraftingLanguage } from '../i18n';
import { waitForAi } from '../mock-ai';
import { sourceTemplateOf, type OnboardingTemplate } from '../onboarding';
import { useDraftingStore } from '../store';
import { useAutoDraft } from './use-auto-draft';

type Starting = { template: OnboardingTemplate; aiPrepared: boolean };

/**
 * Starts a draft from an onboarding template, or — for an AI Draft prompt — runs the whole
 * pipeline (use-auto-draft): the template is generated, saved to My Template, its placeholders
 * extracted, and the draft opens already generated. While `starting` is set the page shows its
 * waiting state.
 */
export function useStartTemplateDraft(folderId: string | null) {
  const { locale } = useDraftingLanguage();
  const navigate = useNavigate();
  const activeCompany = useHeaderStore((s) => s.activeCompany);
  const [starting, setStarting] = useState<Starting | null>(null);
  const companyBase = useMemo(
    () => (activeCompany ? { businessName: activeCompany.name, npwp: activeCompany.npwp } : {}),
    [activeCompany],
  );
  const auto = useAutoDraft(folderId, companyBase);

  useEffect(() => {
    if (!starting) return;
    let cancelled = false;
    void waitForAi().then(() => {
      if (cancelled) return;
      const { template, aiPrepared } = starting;
      const docTypeLabel = DOC_TYPE_GROUPS.flatMap((group) => group.docTypes).find(
        (type) => type.id === template.docTypeId,
      )?.label[locale];
      const sourceTemplate = sourceTemplateOf(template, locale);
      const draftId = useDraftingStore.getState().createDraft(
        {
          docTypeId: template.docTypeId,
          templateId: template.templateId,
          language: 'id',
          governingLaw: GOVERNING_LAWS[0],
        },
        {
          companyBase,
          folderId,
          aiPrepared,
          name: docTypeLabel?.replace(/\s+/g, '_'),
          ...(template.fileName ? { templateUpload: { fileName: template.fileName } } : {}),
          ...(sourceTemplate ? { sourceTemplate } : {}),
        },
      );
      void navigate({ to: '/drafts/$draftId', params: { draftId } });
    });
    return () => {
      cancelled = true;
    };
  }, [starting, companyBase, folderId, locale, navigate]);

  const startingName = starting
    ? DOC_TYPE_GROUPS.flatMap((group) => group.docTypes)
        .find((type) => type.id === starting.template.docTypeId)
        ?.label[locale].replace(/\s+/g, '_')
    : undefined;

  const start = (template: OnboardingTemplate, aiPrepared = false) => {
    setStarting({ template, aiPrepared });
  };
  return {
    starting: Boolean(starting) || auto.stage !== null,
    /** Name the draft will get (doc type, underscored), shown in the waiting-state header. */
    startingName,
    /** The prompt pipeline's progress, failure and recovery (null stage: not running). */
    auto,
    start,
    startFromPrompt: auto.run,
  };
}
