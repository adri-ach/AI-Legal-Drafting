import type { EStampGuidedStep } from '../components/EStampSidebar';

/** Guided steps in order; e-Sign is last and optional, so stamping never waits on it. */
export const GUIDED_STEP_ORDER: EStampGuidedStep[] = ['place', 'details', 'save', 'sign'];

/** i18n key (under `legacy.estamp.steps`) of each guided step's stepper label. */
export const GUIDED_STEP_LABEL: Record<EStampGuidedStep, string> = {
  details: 'fillDetails',
  place: 'addStamp',
  save: 'save',
  sign: 'addSign',
};
