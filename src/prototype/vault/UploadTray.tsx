import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight, X } from 'lucide-react';
import { UploadFileRow } from '@business-control-ui/document-actions';
import { useUploadStore, type UploadItem } from './upload-store';

const KEY = 'documentRepository.driveUpload';
const HIDE_UPLOADED_AFTER_MS = 2000;
const ICON_BUTTON =
  'focus-visible:ring-brand-600 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-700 outline-none hover:bg-neutral-100 focus-visible:ring-2';
const TEXT_BUTTON =
  'text-link focus-visible:ring-brand-600 shrink-0 cursor-pointer rounded-sm text-sm font-medium outline-none hover:underline focus-visible:ring-2';

/** The shared upload row, without a remove action. */
function UploadTrayRow({ item }: { item: UploadItem }) {
  const { t } = useTranslation();
  const retry = useUploadStore((s) => s.retry);
  const { file, status, progress, error } = item;
  const isWaiting = status === 'checking' || status === 'conflict' || status === 'queued';

  return (
    <UploadFileRow
      plain
      item={{ file, status: isWaiting ? '' : status, progress, error }}
      action={
        status === 'failed' ? (
          <button type="button" className={TEXT_BUTTON} onClick={() => retry(item.id)}>
            {t(`${KEY}.retry`)}
          </button>
        ) : item.replace && status === 'success' ? (
          <span className="shrink-0 text-xs text-neutral-500">{t(`${KEY}.newVersion`)}</span>
        ) : undefined
      }
    />
  );
}

/** Floating bottom-right panel that follows uploads without blocking the page. */
export function UploadTray() {
  const { t } = useTranslation();
  const items = useUploadStore((s) => s.items);
  const dismiss = useUploadStore((s) => s.dismiss);
  const [collapsed, setCollapsed] = useState(false);

  const pending = items.filter((item) => item.status !== 'success' && item.status !== 'failed');
  const failed = items.filter((item) => item.status === 'failed').length;
  const isBusy = pending.length > 0;

  // Once everything has uploaded the panel leaves on its own, so the next batch counts from
  // zero. Failures stay on screen until they are retried or closed.
  useEffect(() => {
    if (isBusy || failed) return;
    const timer = setTimeout(dismiss, HIDE_UPLOADED_AFTER_MS);
    return () => clearTimeout(timer);
  }, [isBusy, failed, items.length, dismiss]);

  useEffect(() => {
    if (!isBusy) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isBusy]);

  if (items.length === 0) return null;

  const title = isBusy
    ? t(`${KEY}.uploading`, { count: pending.length })
    : failed
      ? t(`${KEY}.failed`, { count: failed })
      : t(`${KEY}.complete`, { count: items.length });

  return (
    <section
      aria-label={t(`${KEY}.trayLabel`)}
      className="bg-neutral-0 border-border-subtle animate-upload-rise shadow-elevation-2 fixed bottom-6 right-6 z-40 w-[360px] max-w-[calc(100vw-3rem)] overflow-hidden rounded-[24px] border"
    >
      <header className="flex items-center gap-1 bg-neutral-50 py-2 pl-5 pr-2">
        <h2 className="min-w-0 flex-1 truncate text-sm font-medium text-neutral-900" role="status">
          {title}
        </h2>
        <button
          type="button"
          className={ICON_BUTTON}
          onClick={() => setCollapsed((value) => !value)}
          aria-expanded={!collapsed}
          aria-label={t(collapsed ? `${KEY}.expand` : `${KEY}.collapse`)}
        >
          <ChevronRight
            className={`size-5 transition-transform ${collapsed ? '-rotate-90' : 'rotate-90'}`}
            aria-hidden
          />
        </button>
        {!isBusy && (
          <button
            type="button"
            className={ICON_BUTTON}
            onClick={dismiss}
            aria-label={t(`${KEY}.close`)}
          >
            <X className="size-5" aria-hidden />
          </button>
        )}
      </header>
      {!collapsed && (
        <ul className="max-h-60 space-y-2 overflow-y-auto p-3">
          {items.map((item) => (
            <UploadTrayRow key={item.id} item={item} />
          ))}
        </ul>
      )}
    </section>
  );
}
