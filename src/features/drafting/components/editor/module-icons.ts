import toolsIcon from '../../assets/editor-rail/design-services.svg';
import meteraiIcon from '../../assets/editor-rail/e-meterai.svg';
import signatureIcon from '../../assets/editor-rail/e-signature.svg';
import quizIcon from '../../assets/editor-rail/quiz.svg';
import sparklesIcon from '../../assets/editor-rail/sparkles.svg';
import visibilityIcon from '../../assets/editor-rail/visibility.svg';

export type EditorModule =
  | 'emeterai'
  | 'esign'
  | 'assistant'
  | 'review'
  | 'questionnaire'
  | 'tools';

export const MODULE_ICONS: Record<EditorModule, string> = {
  emeterai: meteraiIcon,
  esign: signatureIcon,
  assistant: sparklesIcon,
  review: visibilityIcon,
  questionnaire: quizIcon,
  tools: toolsIcon,
};
