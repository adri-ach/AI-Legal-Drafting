import type { StampPosition, StampPageDetail } from '../types/estamp';
import type { PdfDimensions } from '../types/esign';

export const EMAT_DEFAULT_WIDTH = 90;
export const EMAT_DEFAULT_HEIGHT = 90;

export function displayToPageDetail(
  position: StampPosition,
  dimensions: PdfDimensions,
): StampPageDetail {
  const xRatio = dimensions.originalWidth / dimensions.displayWidth;
  const yRatio = dimensions.originalHeight / dimensions.displayHeight;

  return {
    visLLX: Math.round(position.x * xRatio),
    visLLY: Math.round((dimensions.displayHeight - (position.y + position.height)) * yRatio),
    visURX: Math.round((position.x + position.width) * xRatio),
    visURY: Math.round((dimensions.displayHeight - position.y) * yRatio),
    visSignaturePage: position.page,
  };
}
