import type { ReactNode } from 'react';
import { cn } from '@business-control-ui/ui';
import { useFlowCopy } from '../../flow-i18n';
import { useDraftingLanguage } from '../../i18n';
import { pill, pillIdle, pillSelected } from '../workspace/styles';

/**
 * One question inside an accordion card (Figma modular question block): label with the
 * required mark, then its control. Focusing anything inside reports `id` so the preview
 * can highlight the clauses it feeds. The card header carries the answered state.
 */
export function QuestionBlock({
  id,
  label,
  answered,
  required,
  onFocusTarget,
  children,
}: {
  id?: string;
  label: string;
  answered: boolean;
  required?: boolean;
  onFocusTarget?: (target: string) => void;
  children: ReactNode;
}) {
  const { copy } = useFlowCopy();
  const { copy: base } = useDraftingLanguage();
  return (
    <div
      id={id}
      onFocusCapture={id && onFocusTarget ? () => onFocusTarget(id) : undefined}
      className="border-border-default flex scroll-mt-4 flex-col gap-3 border-b py-5 last:border-b-0"
    >
      <h3 className="text-[13px] font-medium leading-[19.5px] text-neutral-800">
        {label}
        {required && (
          <span className="text-error-600 ml-0.5" title={copy.required}>
            *
          </span>
        )}
        <span className="sr-only">{answered ? base.answered : base.notAnswered}</span>
      </h3>
      <div className="@container">{children}</div>
    </div>
  );
}

export function Pills({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cn(pill, active ? pillSelected : pillIdle)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function YesNo({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean | null;
  onChange: (value: boolean) => void;
}) {
  const { copy } = useFlowCopy();
  return (
    <Pills
      label={label}
      value={value === null ? '' : value ? 'yes' : 'no'}
      options={[
        { value: 'yes', label: copy.yes },
        { value: 'no', label: copy.no },
      ]}
      onChange={(next) => onChange(next === 'yes')}
    />
  );
}
