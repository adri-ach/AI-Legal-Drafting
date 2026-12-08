import type { PointerEvent as ReactPointerEvent } from 'react';
import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { cn, Switch } from '@business-control-ui/ui';
import { type MockScope, useBillingMockStore, useIsRealCase } from '../stores/billing-mock-store';
import { ChevronRightIcon } from './icons';

const T_PREFIX = 'documentRepository.legacy.estamp.mock';
const EDGE = 16;
const PANEL_WIDTH = 256;

const clamp = (value: number, max: number) => Math.min(Math.max(value, EDGE), max);

/**
 * Dev-only floating switcher for one flow's gates: e-Meterai (credit, billing
 * method, NPWP) or e-Sign (KYC, credit). "Current real case" is on while none of
 * the scope's overrides is; turning one on simulates that case, and turning the
 * real case back on clears them. Drag it by its header; collapse it to just the header.
 */
export function BillingMockSwitcher({ scope }: { scope: MockScope }) {
  const { t } = useTranslation();
  const mock = useBillingMockStore();
  const isRealCase = useIsRealCase(scope);
  const [minimized, setMinimized] = useState(false);
  const [position, setPosition] = useState(() => ({
    x: EDGE,
    y: Math.max(EDGE, window.innerHeight - 220),
  }));
  const panelRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const dragOffset = useRef<{ x: number; y: number } | null>(null);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragOffset.current = { x: e.clientX - position.x, y: e.clientY - position.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragOffset.current) return;
    const height = panelRef.current?.offsetHeight ?? 0;
    setPosition({
      x: clamp(e.clientX - dragOffset.current.x, window.innerWidth - PANEL_WIDTH - EDGE),
      y: clamp(e.clientY - dragOffset.current.y, window.innerHeight - height - EDGE),
    });
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragOffset.current = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const realCaseRow = {
    label: t(`${T_PREFIX}.realCase`),
    checked: isRealCase,
    // Only switching it on means something: drop the scope's overrides.
    onChange: (value: boolean) => value && mock.resetToRealCase(scope),
  };
  const estampRows = [
    {
      label: t(`${T_PREFIX}.zeroCredits`),
      checked: mock.zeroCredits,
      onChange: mock.setZeroCredits,
    },
    {
      label: t(`${T_PREFIX}.billingMethod`),
      checked: mock.hasBillingMethod,
      onChange: mock.setHasBillingMethod,
    },
    { label: t(`${T_PREFIX}.npwp`), checked: mock.hasNpwp, onChange: mock.setHasNpwp },
  ];
  const esignRows = [
    {
      label: t(`${T_PREFIX}.kycUnverified`),
      checked: mock.kycUnverified,
      onChange: mock.setKycUnverified,
    },
    {
      label: t(`${T_PREFIX}.zeroEsignCredits`),
      checked: mock.zeroEsignCredits,
      onChange: mock.setZeroEsignCredits,
    },
  ];
  const rows = [realCaseRow, ...(scope === 'estamp' ? estampRows : esignRows)];

  // Portaled to the enclosing dialog, not <body>: the modal blocks pointer events (and
  // steals focus) outside its own content. Rendering in place would trap the panel in
  // an animated ancestor's stacking context, under the PDF preview.
  useLayoutEffect(() => {
    setHost(anchorRef.current?.closest<HTMLElement>('[role="dialog"]') ?? document.body);
  }, []);

  if (!host) return <span ref={anchorRef} hidden />;

  return createPortal(
    <div
      ref={panelRef}
      style={{ left: position.x, top: position.y, width: PANEL_WIDTH }}
      className="shadow-elevation-1 fixed z-[9999] flex flex-col rounded-lg border border-dashed border-neutral-300 bg-white"
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="flex cursor-grab touch-none select-none items-center justify-between gap-2 px-3 py-2 active:cursor-grabbing"
      >
        <span className="text-[11px] font-medium uppercase leading-4 tracking-wide text-neutral-500">
          {t(`${T_PREFIX}.title.${scope}`)}
          {!isRealCase && <span className="text-link ml-1">• {t(`${T_PREFIX}.simulating`)}</span>}
        </span>
        <button
          type="button"
          onClick={() => setMinimized((v) => !v)}
          aria-label={t(minimized ? `${T_PREFIX}.expand` : `${T_PREFIX}.minimize`)}
          aria-expanded={!minimized}
          className="flex size-6 cursor-pointer items-center justify-center rounded text-neutral-600 hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
        >
          <ChevronRightIcon
            className={cn('size-4 transition-transform', minimized ? '-rotate-90' : 'rotate-90')}
          />
        </button>
      </div>
      {!minimized && (
        <div className="flex flex-col gap-2 border-t border-dashed border-neutral-200 px-3 py-2">
          {rows.map((row) => (
            <label
              key={row.label}
              className="flex cursor-pointer items-center justify-between gap-2 text-[11px] leading-4 text-neutral-600"
            >
              <span className="min-w-0 break-words">{row.label}</span>
              <Switch checked={row.checked} onCheckedChange={row.onChange} />
            </label>
          ))}
        </div>
      )}
    </div>,
    host,
  );
}
