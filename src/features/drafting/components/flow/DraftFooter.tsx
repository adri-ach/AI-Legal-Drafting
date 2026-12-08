import type { ReactNode } from 'react';
import noticeIcon from '../../assets/notice.svg';
import { useFlowCopy } from '../../flow-i18n';
import { useDraftingLanguage } from '../../i18n';

/** Footer shared by the setup and template pages: token + AI notices, and the Continue action. */
export function DraftFooter({
  children,
  notice,
}: {
  children: ReactNode;
  /** Replaces the default token + AI notice. */
  notice?: ReactNode;
}) {
  const { copy } = useFlowCopy();
  const { copy: base } = useDraftingLanguage();
  return (
    <footer className="border-border-default flex flex-wrap items-center justify-between gap-3 border-t bg-white px-6 py-4">
      <p className="flex items-center gap-2 text-sm text-neutral-600">
        <img src={noticeIcon} alt="" width={16} height={16} />
        {notice ?? `${base.tokenNotice} ${copy.aiNotice}`}
      </p>
      {children}
    </footer>
  );
}
