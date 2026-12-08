import { createRoute } from '@tanstack/react-router';
import { DocumentRepositoryPage } from '@/prototype/DocumentRepositoryPage';
import { shellRoute } from './shell-layout';

export const documentRepositoryRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/document-repository',
  validateSearch: (
    search: Record<string, unknown>,
  ): { view?: 'empty' | 'documents'; folder?: string } => ({
    ...(search.view === 'empty' || search.view === 'documents' ? { view: search.view } : {}),
    ...(typeof search.folder === 'string' ? { folder: search.folder } : {}),
  }),
  component: DocumentRepositoryPage,
});
