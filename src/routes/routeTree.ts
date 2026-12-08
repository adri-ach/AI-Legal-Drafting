import { rootRoute } from './__root';
import { draftNewRoute } from './draft-new';
import { draftTemplateNewRoute } from './draft-template-new';
import { draftTemplatesRoute } from './draft-templates';
import { draftTemplateEditRoute } from './draft-template-edit';
import { draftTemplateAchillesRoute } from './draft-template-achilles';
import { draftOnboardingRoute } from './draft-onboarding';
import { draftPdfRoute } from './draft-pdf';
import { draftSignRoute } from './draft-sign';
import { draftStampRoute } from './draft-stamp';
import { draftWorkspaceRoute } from './draft-workspace';
import { documentRepositoryRoute } from './document-repository';
import { draftsRoute } from './drafts';
import { folderRoute } from './folder';
import { indexRoute } from './index';
import { settingsBillingRoute } from './settings-billing';
import { sharedRoute } from './shared';
import { shellRoute } from './shell-layout';

export const routeTree = rootRoute.addChildren([
  shellRoute.addChildren([indexRoute, folderRoute, documentRepositoryRoute]),
  draftsRoute,
  draftNewRoute,
  draftOnboardingRoute,
  draftTemplatesRoute,
  draftTemplateNewRoute,
  draftTemplateEditRoute,
  draftTemplateAchillesRoute,
  draftWorkspaceRoute,
  draftSignRoute,
  draftStampRoute,
  draftPdfRoute,
  sharedRoute,
  settingsBillingRoute,
]);
