import {
  Building2,
  CalendarDays,
  CircleDivide,
  Clock,
  Laptop,
  Minus,
  Plus,
  Scale,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react';
import { Select, cn } from '@business-control-ui/ui';
import { useDraftingLanguage } from '../../../i18n';
import {
  OTHER_PREFIX,
  UNDECIDED,
  type Locale,
  type OptionIcon,
  type Question,
} from '../../../types';
import { dateShortcuts, digits, fmtNumber, otherText, parseDuration } from '../../../utils';
import { fieldBox, pill, pillIdle, pillSelected } from '../styles';

const ICONS: Record<OptionIcon, LucideIcon> = {
  building: Building2,
  laptop: Laptop,
  hybrid: CircleDivide,
  scale: Scale,
  plus: Plus,
  alert: TriangleAlert,
  clock: Clock,
};

interface ControlProps {
  question: Question;
  value: string;
  onChange: (value: string) => void;
}

export function ChipGroup({ question, value, onChange }: ControlProps) {
  const { copy, locale } = useDraftingLanguage();
  const other = question.allowOther ? otherText(value) : null;
  return (
    <div className="flex flex-col gap-3">
      <div role="radiogroup" aria-label={question.label[locale]} className="flex flex-wrap gap-2">
        {question.options?.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(active ? '' : option.value)}
              className={cn(pill, active ? pillSelected : pillIdle)}
            >
              {option.label[locale]}
            </button>
          );
        })}
        {question.allowOther && (
          <button
            type="button"
            role="radio"
            aria-checked={other !== null}
            onClick={() => onChange(other !== null ? '' : OTHER_PREFIX)}
            className={cn(pill, other !== null ? pillSelected : pillIdle)}
          >
            {copy.others}
          </button>
        )}
      </div>
      {other !== null && (
        <textarea
          aria-label={question.label[locale]}
          rows={3}
          value={other}
          placeholder={copy.describeHere}
          onChange={(event) => onChange(`${OTHER_PREFIX}${event.target.value}`)}
          className={cn(
            fieldBox,
            'min-h-[76px] resize-y p-3 text-xs leading-4 placeholder:text-neutral-400',
          )}
        />
      )}
    </div>
  );
}

function ChoiceCard({
  icon: Icon,
  title,
  desc,
  active,
  tone,
  onClick,
}: {
  icon: LucideIcon;
  title: string;
  desc?: string;
  active: boolean;
  tone?: 'warning';
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={cn(
        'flex items-center gap-2.5 rounded-sm border p-3 text-left transition-colors',
        tone === 'warning'
          ? cn('bg-warning-50', active ? 'border-warning-500' : 'border-warning-100')
          : active
            ? 'border-brand-accent bg-progress-50'
            : 'border-border-default bg-white hover:bg-neutral-50',
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn(
          'size-[18px] shrink-0',
          tone === 'warning' ? 'text-warning-700' : 'text-neutral-700',
        )}
      />
      <span className="flex min-w-0 flex-col gap-[5px]">
        <span
          className={cn(
            'text-[11px] font-medium',
            tone === 'warning' ? 'text-warning-700' : 'text-neutral-800',
          )}
        >
          {title}
        </span>
        {desc && (
          <span
            className={cn(
              'text-[10px] leading-[1.4]',
              tone === 'warning' ? 'text-warning-700' : 'text-neutral-500',
            )}
          >
            {desc}
          </span>
        )}
      </span>
    </button>
  );
}

export function ChoiceCards({ question, value, onChange }: ControlProps) {
  const { copy, locale } = useDraftingLanguage();
  const toggle = (next: string) => onChange(value === next ? '' : next);
  return (
    <div role="radiogroup" aria-label={question.label[locale]} className="grid grid-cols-2 gap-2">
      {question.options?.map((option) => (
        <ChoiceCard
          key={option.value}
          icon={ICONS[option.icon ?? 'building']}
          title={option.label[locale]}
          desc={option.desc?.[locale]}
          active={option.value === value}
          onClick={() => toggle(option.value)}
        />
      ))}
      {question.undecidable && (
        <ChoiceCard
          icon={Clock}
          tone="warning"
          title={copy.notDecided}
          desc={copy.notDecidedDesc}
          active={value === UNDECIDED}
          onClick={() => toggle(UNDECIDED)}
        />
      )}
    </div>
  );
}

export function TextareaControl({
  question,
  value,
  onChange,
  docLanguage,
}: ControlProps & { docLanguage: Locale }) {
  const { copy, locale } = useDraftingLanguage();
  return (
    <div className="flex flex-col gap-3.5">
      <textarea
        aria-label={question.label[locale]}
        rows={3}
        value={value}
        placeholder={question.placeholder?.[locale]}
        onChange={(event) => onChange(event.target.value)}
        className={cn(fieldBox, 'min-h-[76px] resize-y px-3 py-3')}
      />
      {question.suggestions && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] text-neutral-500">{copy.tryLabel}</span>
          {question.suggestions.map((suggestion) => {
            // The chip reads in the UI language; the clause gets the document language.
            const inserted = suggestion[docLanguage];
            return (
              <button
                key={suggestion.en}
                type="button"
                onClick={() => onChange(inserted)}
                className={cn(pill, value === inserted ? pillSelected : pillIdle)}
              >
                {suggestion[locale]}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function MoneyControl({ question, value, onChange }: ControlProps) {
  const { locale } = useDraftingLanguage();
  return (
    <label
      className={cn(fieldBox, 'focus-within:border-brand-accent flex items-center gap-2 px-3 py-3')}
    >
      <span className="text-neutral-500">Rp</span>
      <input
        aria-label={question.label[locale]}
        inputMode="numeric"
        value={fmtNumber(value)}
        placeholder="0"
        onChange={(event) => onChange(digits(event.target.value))}
        className="w-full bg-transparent outline-none placeholder:text-neutral-500"
      />
    </label>
  );
}

export function DateControl({ question, value, onChange }: ControlProps) {
  const { copy, locale } = useDraftingLanguage();
  const shortcuts = dateShortcuts();
  const options = [
    { value: shortcuts.today, label: copy.today },
    { value: shortcuts.nextMonday, label: copy.nextMonday },
    { value: shortcuts.nextMonthFirst, label: copy.nextMonthFirst },
  ];
  return (
    <div className="flex flex-col gap-3.5">
      <label className={cn(fieldBox, 'flex h-8 min-h-8 w-[200px] items-center gap-2')}>
        <input
          type="date"
          aria-label={copy.chooseDate}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full bg-transparent outline-none [&::-webkit-calendar-picker-indicator]:opacity-0"
        />
        <CalendarDays
          aria-hidden="true"
          className="pointer-events-none -ml-6 size-[15px] shrink-0 text-neutral-600"
        />
      </label>
      <div role="radiogroup" aria-label={question.label[locale]} className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.label}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(active ? '' : option.value)}
              className={cn(pill, active ? pillSelected : pillIdle)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const durationTrigger =
  'h-8 rounded-sm border-border-default py-0 text-sm focus:border-brand-accent';

const stepButton =
  'flex h-full w-8 shrink-0 items-center justify-center text-neutral-600 transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:text-neutral-300 disabled:hover:bg-transparent';

/**
 * Figma 1301:12138: a −/+ amount stepper and a unit select. "0" and the plural default unit
 * are placeholders for "no answer yet"; the lowest real amount is 1, and − at 1 clears it.
 */
export function DurationControl({ question, value, onChange }: ControlProps) {
  const { copy } = useDraftingLanguage();
  const { count, unit } = parseDuration(value, question.legacyUnit);
  const unitLabels = {
    day: copy.unitDay,
    week: copy.unitWeek,
    month: copy.unitMonth,
    year: copy.unitYear,
  };
  const pluralLabels = {
    day: copy.unitDayPlural,
    week: copy.unitWeekPlural,
    month: copy.unitMonthPlural,
    year: copy.unitYearPlural,
  };
  const units = question.durationUnits ?? (['day', 'week', 'month'] as const);
  const defaultUnit = units[0];
  const amount = Number(count) || 0;
  const write = (nextCount: string, nextUnit: string) =>
    onChange(nextCount || nextUnit ? `${nextCount}:${nextUnit}` : '');
  /** A count of 0 is the empty state; a real count always carries a unit. */
  const writeCount = (next: number) =>
    next >= 1 ? write(String(next), unit || defaultUnit) : write('', unit);
  return (
    <div className="flex gap-2">
      <div className="border-border-default focus-within:border-brand-accent flex h-8 w-[104px] items-center overflow-hidden rounded-sm border bg-white">
        <button
          type="button"
          aria-label={copy.durationDecrease}
          disabled={amount < 1}
          onClick={() => writeCount(amount - 1)}
          className={stepButton}
        >
          <Minus className="size-3.5" />
        </button>
        <input
          type="text"
          inputMode="numeric"
          aria-label={copy.durationCount}
          placeholder="0"
          value={amount >= 1 ? String(amount) : ''}
          onChange={(event) => writeCount(Number(digits(event.target.value)) || 0)}
          className="h-full w-full min-w-0 bg-transparent text-center text-sm text-neutral-800 outline-none placeholder:text-neutral-500"
        />
        <button
          type="button"
          aria-label={copy.durationIncrease}
          onClick={() => writeCount(amount + 1)}
          className={stepButton}
        >
          <Plus className="size-3.5" />
        </button>
      </div>
      <Select
        ariaLabel={copy.durationUnit}
        searchable={false}
        options={units.map((option) => ({ value: option, label: unitLabels[option] }))}
        value={unit}
        placeholder={pluralLabels[defaultUnit]}
        onValueChange={(next) => write(count, next)}
        className={cn(durationTrigger, 'w-[120px]')}
      />
    </div>
  );
}

const OTHER_VALUE = '__other';

/** "Options": a dropdown of preset choices; the last one, Other, opens a field to type in. */
export function OptionsSelect({ question, value, onChange }: ControlProps) {
  const { copy, locale } = useDraftingLanguage();
  const other = otherText(value);
  const selected = other !== null ? OTHER_VALUE : value;
  return (
    <div className="flex flex-col gap-3">
      <select
        aria-label={question.label[locale]}
        value={selected}
        onChange={(event) =>
          onChange(event.target.value === OTHER_VALUE ? OTHER_PREFIX : event.target.value)
        }
        className={cn(fieldBox, !selected && 'text-neutral-400')}
      >
        <option value="" disabled>
          {copy.selectOption}
        </option>
        {question.options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label[locale]}
          </option>
        ))}
        <option value={OTHER_VALUE}>{copy.otherOption}</option>
      </select>
      {other !== null && (
        <input
          autoFocus
          aria-label={copy.otherOption}
          value={other}
          placeholder={copy.describeHere}
          onChange={(event) => onChange(`${OTHER_PREFIX}${event.target.value}`)}
          className={fieldBox}
        />
      )}
    </div>
  );
}
