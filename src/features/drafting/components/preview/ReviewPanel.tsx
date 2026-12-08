import { Loader2 } from 'lucide-react';
import { Button, cn } from '@business-control-ui/ui';
import solvedIcon from '../../assets/editor-rail/review-solved.svg';
import sparklesBrandIcon from '../../assets/editor-rail/sparkles-brand.svg';
import sparklesWarningIcon from '../../assets/editor-rail/sparkles-warning.svg';
import { usePreviewCopy } from '../../preview-i18n';
import type { ReviewSuggestion } from '../../types';

export type ReviewState = 'idle' | 'checking' | 'done';

interface ReviewPanelProps {
  state: ReviewState;
  suggestions: ReviewSuggestion[];
  activeId: string | null;
  onRun: () => void;
  onFocus: (suggestion: ReviewSuggestion) => void;
  onApply: (suggestion: ReviewSuggestion) => void;
  onRemove: (suggestion: ReviewSuggestion) => void;
}

/**
 * AI Review card (Figma "AI Review Panel", states Default / Reviewed / Solved): run the
 * review, then apply each suggestion to the draft or ignore it.
 */
export function ReviewPanel({
  state,
  suggestions,
  activeId,
  onRun,
  onFocus,
  onApply,
  onRemove,
}: ReviewPanelProps) {
  const { copy } = usePreviewCopy();

  if (state === 'idle') {
    return (
      <div className="flex flex-col items-center gap-8 px-6 pt-12 text-center">
        <div className="flex flex-col items-center gap-4">
          <img src={sparklesBrandIcon} alt="" width={32} height={32} />
          <p className="text-sm leading-5 text-neutral-600">{copy.reviewIntro}</p>
        </div>
        <Button variant="primary" onClick={onRun}>
          {copy.runReview}
        </Button>
      </div>
    );
  }
  if (state === 'checking') {
    return (
      <div role="status" className="flex flex-col items-center gap-3 px-6 pt-16 text-center">
        <Loader2 className="text-progress-600 size-10 animate-spin" />
        <p className="text-base font-medium text-neutral-800">{copy.checkingDraft}</p>
        <p className="text-sm leading-6 text-neutral-600">{copy.checkingDraftBody}</p>
      </div>
    );
  }

  if (suggestions.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
        <img src={solvedIcon} alt="" width={56} height={56} />
        <p className="text-base font-medium text-neutral-800">{copy.allHandled}</p>
        <p className="text-sm leading-5 text-neutral-600">{copy.allHandledBody}</p>
        <Button variant="outline-secondary" size="sm" className="mt-3" onClick={onRun}>
          {copy.retryReview}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between gap-3 px-4 py-1">
        <p className="text-xs leading-4 text-neutral-600">
          {copy.pendingSuggestions(suggestions.length)}
        </p>
        <Button variant="outline-secondary" size="xs" onClick={onRun}>
          {copy.retryReview}
        </Button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-2 py-4">
        {suggestions.map((suggestion) => (
          <SuggestionCard
            key={suggestion.id}
            suggestion={suggestion}
            active={suggestion.id === activeId}
            onFocus={onFocus}
            onApply={onApply}
            onRemove={onRemove}
          />
        ))}
      </div>
    </div>
  );
}

function SuggestionCard({
  suggestion,
  active,
  onFocus,
  onApply,
  onRemove,
}: {
  suggestion: ReviewSuggestion;
  active: boolean;
  onFocus: (suggestion: ReviewSuggestion) => void;
  onApply: (suggestion: ReviewSuggestion) => void;
  onRemove: (suggestion: ReviewSuggestion) => void;
}) {
  const { copy, locale } = usePreviewCopy();
  return (
    <article
      id={`suggestion-${suggestion.id}`}
      aria-label={suggestion.title}
      className={cn(
        'flex scroll-mt-4 flex-col gap-2.5 rounded-sm border p-4 transition-colors',
        active ? 'border-warning-500' : 'border-border-default',
      )}
    >
      <button
        type="button"
        onClick={() => onFocus(suggestion)}
        aria-label={`${copy.showInDocument}: ${suggestion.title}`}
        className="flex flex-col gap-1.5 text-left"
      >
        <span className="text-sm font-medium leading-5 text-neutral-800">{suggestion.title}</span>
        <span className="text-xs leading-5 text-neutral-600">{suggestion.reason[locale]}</span>
      </button>
      <div className="flex flex-col gap-2 rounded-sm bg-neutral-100 p-3">
        <span className="text-[10px] leading-[14px] text-neutral-500">{copy.current}</span>
        <p className="text-xs leading-5 text-neutral-600">{suggestion.current}</p>
      </div>
      <div className="bg-warning-100 flex flex-col gap-2 rounded-sm p-3">
        <span className="text-warning-700 flex items-center gap-1 text-[10px] leading-[14px]">
          <img src={sparklesWarningIcon} alt="" width={16} height={16} />
          {copy.suggested}
        </span>
        <p className="text-xs leading-5 text-neutral-800">{suggestion.suggested}</p>
      </div>
      <div className="flex justify-end gap-1">
        <Button size="xs" variant="outline-secondary" onClick={() => onRemove(suggestion)}>
          {copy.removeSuggestion}
        </Button>
        <Button size="xs" variant="primary" onClick={() => onApply(suggestion)}>
          {copy.applySuggestionToDraft}
        </Button>
      </div>
    </article>
  );
}
