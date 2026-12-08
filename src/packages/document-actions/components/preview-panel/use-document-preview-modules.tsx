import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { EMeteraiFlatIcon, ESignatureFlatIcon } from '../icons';
import type { PreviewModule } from './types';

const T_PREFIX = 'documentRepository.preview.panel';

type SigningAction = 'esign' | 'estamp';

interface UseDocumentPreviewModulesArgs {
  hasDocument: boolean;
  action: SigningAction | null;
  /** The guided e-Meterai flow already includes its own e-Sign step. */
  isGuidedEstamp: boolean;
  canESign: boolean;
  canEMeterai: boolean;
  allowEMeterai: boolean;
  /** Switches the signing module; runs the unsaved-placements guard. */
  onActionChange: (action: SigningAction | null) => void;
  /** Cards of the active signing flow (from the signing hook's sidebar). */
  signingContent: ReactNode;
}

/** The preview's modules: e-Sign and e-Meterai. */
export function useDocumentPreviewModules({
  hasDocument,
  action,
  isGuidedEstamp,
  canESign,
  canEMeterai,
  allowEMeterai,
  onActionChange,
  signingContent,
}: UseDocumentPreviewModulesArgs): PreviewModule[] {
  const { t } = useTranslation();

  const signingModule = (
    id: SigningAction,
    label: string,
    icon: ReactNode,
    allowed: boolean,
  ): PreviewModule => {
    const lockedByGuide = isGuidedEstamp && id === 'esign';
    return {
      id,
      label,
      icon,
      kind: 'panel',
      available: true,
      open: action === id,
      disabled: lockedByGuide || (action !== id && !allowed),
      disabledReason: lockedByGuide
        ? t(`${T_PREFIX}.disabled.guided`)
        : hasDocument
          ? t(`${T_PREFIX}.disabled.${id}`)
          : undefined,
      onActivate: () => onActionChange(id),
      content: action === id ? signingContent : null,
    };
  };

  return [
    signingModule(
      'esign',
      t('documentRepository.legacy.esign.title'),
      <ESignatureFlatIcon />,
      canESign,
    ),
    {
      ...signingModule(
        'estamp',
        t('documentRepository.legacy.estamp.title'),
        <EMeteraiFlatIcon />,
        canEMeterai,
      ),
      available: allowEMeterai,
    },
  ];
}
