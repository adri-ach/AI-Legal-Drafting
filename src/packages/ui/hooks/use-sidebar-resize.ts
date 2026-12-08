import { useCallback, useEffect, useRef, useState } from 'react';

export const SIDEBAR_MIN_WIDTH = 180;
export const SIDEBAR_MAX_WIDTH = 560;
export const EDITOR_MIN_WIDTH = 420;

type SidebarEdge = 'left' | 'right';

export function clampSidebarWidth(width: number, containerWidth: number, otherWidth: number) {
  const availableMax = Math.max(
    SIDEBAR_MIN_WIDTH,
    Math.min(SIDEBAR_MAX_WIDTH, containerWidth - EDITOR_MIN_WIDTH - otherWidth),
  );
  return Math.round(Math.min(availableMax, Math.max(SIDEBAR_MIN_WIDTH, width)));
}

export function useSidebarResize({
  storageKey,
  defaultWidth,
  containerWidth,
  otherWidth,
  edge,
  enabled,
}: {
  storageKey: string;
  defaultWidth: number;
  containerWidth: number;
  otherWidth: number;
  edge: SidebarEdge;
  enabled: boolean;
}) {
  const readStoredWidth = useCallback(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      return saved === null ? defaultWidth : Number(saved) || defaultWidth;
    } catch {
      return defaultWidth;
    }
  }, [defaultWidth, storageKey]);
  const [storedWidth, setStoredWidth] = useState(() => ({ storageKey, width: readStoredWidth() }));
  const width = storedWidth.storageKey === storageKey ? storedWidth.width : readStoredWidth();
  const dragCleanup = useRef<(() => void) | null>(null);

  useEffect(() => () => dragCleanup.current?.(), []);

  const applyWidth = useCallback(
    (next: number) => {
      const clamped = clampSidebarWidth(next, containerWidth, otherWidth);
      setStoredWidth({ storageKey, width: clamped });
      try {
        window.localStorage.setItem(storageKey, String(clamped));
      } catch {
        // Keep the current session usable when storage is unavailable.
      }
    },
    [containerWidth, otherWidth, storageKey],
  );

  useEffect(() => {
    if (enabled) {
      const clamped = clampSidebarWidth(width, containerWidth, otherWidth);
      if (clamped !== width) applyWidth(clamped);
    }
  }, [applyWidth, containerWidth, enabled, otherWidth, width]);

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!enabled || event.button !== 0) return;
      event.preventDefault();
      const startX = event.clientX;
      const startWidth = width;
      const direction = edge === 'left' ? 1 : -1;
      const onMove = (moveEvent: PointerEvent) => {
        applyWidth(startWidth + (moveEvent.clientX - startX) * direction);
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        if (dragCleanup.current === onUp) dragCleanup.current = null;
      };
      dragCleanup.current?.();
      dragCleanup.current = onUp;
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp, { once: true });
      window.addEventListener('pointercancel', onUp, { once: true });
    },
    [applyWidth, edge, enabled, width],
  );

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (!enabled) return;
      const step = event.shiftKey ? 64 : 16;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        applyWidth(width + (edge === 'right' ? step : -step));
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        applyWidth(width + (edge === 'right' ? -step : step));
      } else if (event.key === 'Home') {
        event.preventDefault();
        applyWidth(SIDEBAR_MIN_WIDTH);
      } else if (event.key === 'End') {
        event.preventDefault();
        applyWidth(SIDEBAR_MAX_WIDTH);
      }
    },
    [applyWidth, edge, enabled, width],
  );

  const onDoubleClick = useCallback(() => applyWidth(defaultWidth), [applyWidth, defaultWidth]);

  return {
    width,
    handleProps: {
      role: 'separator' as const,
      tabIndex: 0,
      'aria-orientation': 'vertical' as const,
      'aria-valuemin': SIDEBAR_MIN_WIDTH,
      'aria-valuemax': Math.max(
        SIDEBAR_MIN_WIDTH,
        Math.min(SIDEBAR_MAX_WIDTH, containerWidth - EDITOR_MIN_WIDTH - otherWidth),
      ),
      'aria-valuenow': width,
      onPointerDown,
      onKeyDown,
      onDoubleClick,
    },
  };
}
