import { createRoute } from '@tanstack/react-router';
import { DocumentRepositoryPage } from '@/prototype/DocumentRepositoryPage';
import { shellRoute } from './shell-layout';

export const documentRepositoryRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/document-repository',
  validateSearch: (search: Record<string, unknown>): { view?: 'empty' | 'documents' } =>
    search.view === 'empty' || search.view === 'documents' ? { view: search.view } : {},
  component: DocumentRepositoryPage,
});
