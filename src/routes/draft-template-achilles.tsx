import { createRoute } from '@tanstack/react-router';
import { AchillesTemplatePage } from '@/features/drafting/pages/AchillesTemplatePage';
import { parseNewDraftSearch } from '@/features/drafting/search';
import { rootRoute } from './__root';

/** One of Achilles's ready-made templates, view only. */
export const draftTemplateAchillesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/drafts/templates/achilles/$templateId',
  validateSearch: parseNewDraftSearch,
  component: function DraftTemplateAchillesRoute() {
    const { templateId } = draftTemplateAchillesRoute.useParams();
    const { folderId } = draftTemplateAchillesRoute.useSearch();
    return <AchillesTemplatePage templateId={templateId} folderId={folderId ?? null} />;
  },
});
