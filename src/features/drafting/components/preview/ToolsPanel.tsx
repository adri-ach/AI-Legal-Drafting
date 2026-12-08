import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@business-control-ui/ui';
import { useEditorCopy } from '../../editor-i18n';
import { useDraftingLanguage } from '../../i18n';
import { usePreviewCopy } from '../../preview-i18n';
import type { Locale, PreviewMode } from '../../types';

type ExportFormat = 'docx' | 'pdf';

interface ToolsPanelProps {
  templateName: string;
  docTypeLabel: string;
  answered: number;
  total: number;
  docLanguage: Locale;
  previewMode: PreviewMode;
  onPreviewMode: (mode: PreviewMode) => void;
  onExportWord: () => void;
  onExportPdf: () => void;
  onReset: () => void;
}

/** Label-left / control-right row, the Figma Tools panel's only layout. */
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm leading-5 text-neutral-700">{label}</span>
      {children}
    </div>
  );
}

/** Tools card (Figma "Tools Panel"): document language, export format and the inputs behind the draft. */
export function ToolsPanel({
  templateName,
  docTypeLabel,
  answered,
  total,
  docLanguage,
  previewMode,
  onPreviewMode,
  onExportWord,
  onExportPdf,
  onReset,
}: ToolsPanelProps) {
  const { copy } = usePreviewCopy();
  const { copy: editorCopy } = useEditorCopy();
  const { copy: draftingCopy } = useDraftingLanguage();
  const [format, setFormat] = useState<ExportFormat>('docx');
  const primary = docLanguage.toUpperCase();
  const secondary = docLanguage === 'id' ? 'EN' : 'ID';

  // Figma has no submit button, so picking a format exports straight away.
  const exportAs = (next: ExportFormat) => {
    setFormat(next);
    if (next === 'pdf') onExportPdf();
    else onExportWord();
  };

  return (
    <div className="flex flex-col gap-6">
      <Row label={editorCopy.documentLanguage}>
        <div
          role="radiogroup"
          aria-label={draftingCopy.previewLanguage}
          className="border-border-default flex gap-0.5 rounded-lg border bg-neutral-100 p-0.5"
        >
          {(['single', 'bilingual'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={previewMode === mode}
              onClick={() => onPreviewMode(mode)}
              className={cn(
                'rounded-md px-3 py-[5px] text-xs font-medium',
                previewMode === mode
                  ? 'shadow-elevation-1 bg-white text-neutral-800'
                  : 'text-neutral-600',
              )}
            >
              {mode === 'single' ? primary : `${primary} | ${secondary}`}
            </button>
          ))}
        </div>
      </Row>

      <Row label={copy.exportTo}>
        <div className="relative w-[115px]">
          <select
            aria-label={copy.exportTo}
            value={format}
            onChange={(event) => exportAs(event.target.value as ExportFormat)}
            className="border-border-default h-10 w-full appearance-none rounded-sm border bg-white pl-3 pr-8 text-sm text-neutral-800 outline-none"
          >
            <option value="docx">{copy.formatDocx}</option>
            <option value="pdf">{copy.formatPdf}</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-neutral-800" />
        </div>
      </Row>

      <details className="border-border-default group rounded-lg border">
        <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-neutral-800">
          {copy.sourceDocuments}
        </summary>
        <dl className="flex flex-col gap-2 px-5 pb-4 text-xs">
          <div>
            <dt className="text-neutral-500">{copy.sourceTemplate}</dt>
            <dd className="text-neutral-800">
              {templateName} · {docTypeLabel}
            </dd>
          </div>
          <div>
            <dt className="text-neutral-500">{copy.sourceAnswers}</dt>
            <dd className="text-neutral-800">
              {answered}/{total}
            </dd>
          </div>
        </dl>
      </details>

      <button
        type="button"
        onClick={onReset}
        className="text-error-600 hover:bg-error-50 w-fit rounded-lg px-3 py-1.5 text-sm font-medium"
      >
        {draftingCopy.reset}
      </button>
    </div>
  );
}
