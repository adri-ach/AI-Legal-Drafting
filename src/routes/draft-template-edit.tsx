import { createRoute } from '@tanstack/react-router';
import { parseNewDraftSearch } from '@/features/drafting/search';
import { TemplateCreationPage } from '@/features/drafting/pages/TemplateCreationPage';
import { rootRoute } from './__root';

/** Template creation for an uploaded .docx. `/drafts/templates/new` (static) still wins. */
export const draftTemplateEditRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/drafts/templates/$templateId',
  validateSearch: parseNewDraftSearch,
  component: function DraftTemplateEditRoute() {
    const { templateId } = draftTemplateEditRoute.useParams();
    const { folderId } = draftTemplateEditRoute.useSearch();
    return <TemplateCreationPage templateId={templateId} folderId={folderId ?? null} />;
  },
});
