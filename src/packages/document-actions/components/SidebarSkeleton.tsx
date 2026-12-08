import { cn } from '@business-control-ui/ui';
import { useTranslation } from 'react-i18next';

export function SidebarSkeleton({ className }: { className?: string }) {
  const { t } = useTranslation();

  return (
    <div role="status" aria-busy="true" className={cn('w-full', className)}>
      <span className="sr-only">{t('common.loading.sidebar')}</span>
      <div
        aria-hidden="true"
        className="h-full min-h-5 w-full animate-pulse rounded-lg bg-neutral-200 motion-reduce:animate-none"
      />
    </div>
  );
}
