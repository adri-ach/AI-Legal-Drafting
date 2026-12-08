import { Fragment, useEffect, useRef, type ReactNode } from 'react';
import {
  AtSign,
  Building2,
  CalendarDays,
  ChevronDown,
  Database,
  Hash,
  IdCard,
  Link2,
  ListChecks,
  MapPin,
  PencilLine,
  Percent,
  Phone,
  Trash2,
  Timer,
  Type,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { Label, cn } from '@business-control-ui/ui';
import type { TemplateField, TemplateFieldType } from '@da/features/templates/types';
import { useFlowCopy, type FlowCopy } from '../../flow-i18n';
import { QuestionPreviewLink } from './QuestionPreview';
import { fieldBox, panel, pillIdle, pillSelected } from '../workspace/styles';

const FIELD_TYPES: TemplateFieldType[] = [
  'text',
  'number',
  'money',
  'date',
  'dataset',
  'email',
  'phone',
  'address',
  'id_number',
  'options',
  'period',
];
type CompanyField = 'name' | 'address' | 'npwp';

/** The questionnaire's field value box (`fieldBox`), with a disabled state. */
const inputClass = cn(fieldBox, 'disabled:bg-neutral-50 disabled:text-neutral-500');

const TYPE_ICONS: Record<TemplateFieldType, LucideIcon> = {
  text: Type,
  number: Hash,
  money: Wallet,
  date: CalendarDays,
  percent: Percent,
  email: AtSign,
  phone: Phone,
  address: MapPin,
  id_number: IdCard,
  dataset: Database,
  options: ListChecks,
  period: Timer,
};

/** Value of the Binding select: "manual", a company field, or a read-through source. */
const bindingValue = (field: TemplateField) =>
  field.binding?.source === 'company'
    ? field.binding.field
    : field.binding?.source === 'dataset'
      ? `dataset:${field.binding.dataset}`
      : (field.binding?.source ?? 'manual');

const readThroughLabel = (field: TemplateField, copy: FlowCopy) => {
  if (field.binding?.source === 'questionnaire')
    return copy.bindingQuestionnaire(field.binding.key);
  if (field.binding?.source === 'party')
    return copy.bindingParty(field.binding.role, field.binding.field);
  return null;
};

const nextBinding = (field: TemplateField, value: string): TemplateField['binding'] => {
  if (value === field.binding?.source) return field.binding;
  if (value === 'manual') return { source: 'manual' };
  if (value.startsWith('dataset:'))
    return { source: 'dataset', dataset: value.slice(8) as 'company' | 'partners' };
  return { source: 'company', field: value as CompanyField };
};

interface DynamicFieldsPanelProps {
  fields: TemplateField[];
  disabled?: boolean;
  /**
   * The draft's Template tab: the fields are listed for reference only — every card starts
   * collapsed, nothing can be edited, added or removed.
   */
  readOnly?: boolean;
  /** Field to reveal (open, scroll to, highlight); `nonce` re-triggers the same key. */
  focus?: { key: string; nonce: number } | null;
  onChange?(fields: TemplateField[]): void;
  /** A field was opened or focused: mark its `{{key}}` in the document. */
  onReveal?(key: string): void;
  /** A field's key was edited: rename its `{{key}}` in the document too. */
  onRenameKey?(from: string, to: string): void;
  /** Buttons under the description (the Template tab's Edit Template | Use This Template). */
  actions?: ReactNode;
}

/**
 * "Dynamic fields": the placeholders AI extracted from the uploaded document, one collapsible
 * card each. Ported from document-automation's TemplateFieldsEditor; edits are saved together
 * with the document by the page. `readOnly` lists them on the draft's Template tab.
 */
export function DynamicFieldsPanel({
  fields,
  disabled: disabledProp = false,
  readOnly = false,
  focus,
  onChange,
  onReveal,
  onRenameKey,
  actions,
}: DynamicFieldsPanelProps) {
  const { copy } = useFlowCopy();
  const disabled = disabledProp || readOnly || !onChange;
  const update = (index: number, change: Partial<TemplateField>) =>
    onChange?.(
      fields.map((field, current) => (current === index ? { ...field, ...change } : field)),
    );
  const add = () =>
    onChange?.([
      ...fields,
      {
        key: '',
        label: '',
        type: 'text',
        required: false,
        binding: { source: 'manual' },
      },
    ]);

  return (
    <section
      aria-labelledby="dynamic-fields-title"
      className={cn(panel, 'flex min-h-0 min-w-0 flex-col')}
    >
      <header className="border-b border-neutral-200 px-4 py-4">
        <h2
          id="dynamic-fields-title"
          className="flex items-center justify-between gap-3 text-base font-semibold text-neutral-900"
        >
          {copy.dynamicFields}
          <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium tabular-nums text-neutral-600">
            {copy.dynamicFieldsCount(fields.length)}
          </span>
        </h2>
        <p className="mt-2 text-xs leading-5 text-neutral-600">
          {readOnly ? copy.dynamicFieldsPreviewHelp : copy.dynamicFieldsHelp}
        </p>
        {actions}
      </header>
      {/* `relative`: the type pills' sr-only (absolute) radios stay inside this scroller instead of
          stretching the page, which let a reveal scroll shift the whole page up. */}
      <div className="relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2.5 [scrollbar-gutter:stable]">
        {fields.length === 0 && (
          <p className="px-2 py-4 text-sm text-neutral-600">{copy.noDynamicFields}</p>
        )}
        {fields.map((field, index) => (
          <Fragment key={index}>
            <FieldCard
              index={index}
              field={field}
              disabled={disabled}
              copy={copy}
              defaultOpen={!readOnly && (index === 0 || (!field.key && !field.label))}
              focusNonce={focus && focus.key === field.key ? focus.nonce : undefined}
              onUpdate={(change) => update(index, change)}
              onReveal={onReveal}
              onRenameKey={onRenameKey}
              onRemove={() => onChange?.(fields.filter((_field, current) => current !== index))}
            />
          </Fragment>
        ))}
        {!disabled && (
          <button
            type="button"
            onClick={add}
            className="border-border-default min-h-[34px] w-full shrink-0 rounded-md border px-4 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
          >
            {copy.addPlaceholder}
          </button>
        )}
      </div>
    </section>
  );
}

interface FieldCardProps {
  index: number;
  field: TemplateField;
  disabled: boolean;
  copy: FlowCopy;
  defaultOpen: boolean;
  /** Changes whenever this card should be revealed. */
  focusNonce?: number;
  onUpdate(change: Partial<TemplateField>): void;
  onReveal?(key: string): void;
  onRenameKey?(from: string, to: string): void;
  onRemove(): void;
}

const VALID_KEY = /^[\w.-]+$/;

function FieldCard({
  index,
  field,
  disabled,
  copy,
  defaultOpen,
  focusNonce,
  onUpdate,
  onReveal,
  onRenameKey,
  onRemove,
}: FieldCardProps) {
  const ref = useRef<HTMLDetailsElement>(null);
  // The key last written into the document; partial or invalid keys typed on the way are skipped.
  const syncedKey = useRef(field.key);
  const changeKey = (key: string) => {
    onUpdate({ key });
    if (!VALID_KEY.test(key)) return;
    if (syncedKey.current && key !== syncedKey.current) onRenameKey?.(syncedKey.current, key);
    syncedKey.current = key;
  };
  // Same reveal as the editor page's value → questionnaire jump: open, center, focus the input.
  useEffect(() => {
    const card = ref.current;
    if (focusNonce === undefined || !card) return;
    card.open = true;
    window.requestAnimationFrame(() => {
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      card.querySelector<HTMLElement>('input, textarea')?.focus({ preventScroll: true });
    });
  }, [focusNonce]);
  const id = (name: string) => `field-${index}-${name}`;
  const readThrough = readThroughLabel(field, copy);
  const TypeIcon = TYPE_ICONS[field.type] ?? Type;
  const bindings: [string, string, LucideIcon][] = [
    ['manual', copy.bindingManual, PencilLine],
    ['name', copy.bindingCompanyName, Building2],
    ['address', copy.bindingCompanyAddress, MapPin],
    ['npwp', copy.bindingCompanyNpwp, IdCard],
  ];
  if (readThrough && field.binding) bindings.push([field.binding.source, readThrough, Link2]);
  // A dataset block reads a whole record: your company profile or a business partner.
  if (field.members?.length || field.binding?.source === 'dataset')
    bindings.splice(
      0,
      bindings.length,
      ['dataset:company', copy.datasetSourceCompany, Building2],
      ['dataset:partners', copy.datasetSourcePartners, Users],
    );
  return (
    <details
      ref={ref}
      open={defaultOpen}
      className="group shrink-0 scroll-mt-2.5 rounded-md border border-neutral-200/70 bg-white transition-colors open:border-neutral-200"
    >
      <summary
        onClick={() => {
          if (!ref.current?.open) onReveal?.(field.key);
        }}
        className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-md px-3 py-2.5 text-sm hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-neutral-900 [&::-webkit-details-marker]:hidden"
      >
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 -rotate-90 text-neutral-500 transition-transform group-open:rotate-0"
        />
        <span className="grid size-7 shrink-0 place-items-center rounded-md bg-neutral-100 text-neutral-600">
          <TypeIcon aria-hidden="true" className="size-3.5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-start gap-1">
            <span className="min-w-0 break-words font-medium text-neutral-900">
              {field.label || field.key || copy.newPlaceholder}
            </span>
            {field.key && <QuestionPreviewLink field={field} />}
          </span>
          {field.key && (
            <span className="block truncate font-mono text-[11px] text-neutral-500">
              {`{{${field.key}}}`}
            </span>
          )}
          {field.members?.length ? (
            <span className="mt-0.5 block break-words font-mono text-[11px] text-neutral-500">
              {copy.datasetFills} {field.members.map((member) => `{{${member}}}`).join(' · ')}
            </span>
          ) : null}
        </span>
        {field.required && (
          <span className="bg-warning-50 text-warning-700 shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium">
            {copy.fieldRequired}
          </span>
        )}
      </summary>
      <fieldset
        disabled={disabled}
        onFocus={() => onReveal?.(field.key)}
        className="space-y-4 px-3 pb-4 pt-1"
      >
        <div className="space-y-1.5">
          <Label htmlFor={id('label')}>{copy.fieldLabel}</Label>
          <input
            id={id('label')}
            className={inputClass}
            value={field.label}
            onChange={(event) => onUpdate({ label: event.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={id('key')}>{copy.fieldKey}</Label>
          {/* The key is what the document matches, so it reads as the {{key}} it becomes. */}
          <div className="focus-within:border-brand-accent border-border-default flex min-h-[34px] items-center rounded-sm border bg-white px-2.5 font-mono text-[11px] leading-[1.4] has-[:disabled]:bg-neutral-50">
            <span aria-hidden="true" className="text-neutral-400">
              {'{{'}
            </span>
            <input
              id={id('key')}
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent px-1 text-neutral-800 outline-none disabled:text-neutral-500"
              value={field.key}
              onChange={(event) => changeKey(event.target.value)}
            />
            <span aria-hidden="true" className="text-neutral-400">
              {'}}'}
            </span>
          </div>
        </div>
        <ChoiceGroup legend={copy.fieldType} columns>
          {FIELD_TYPES.map((type) => {
            const Icon = TYPE_ICONS[type];
            return (
              <Choice
                key={type}
                name={id('type')}
                checked={field.type === type}
                // Only a dataset reads from a source; any other type is entered when drafting.
                onSelect={() =>
                  onUpdate(type === 'dataset' ? { type } : { type, binding: { source: 'manual' } })
                }
                className="flex-col justify-center gap-1 px-1 py-2 text-center text-[11px]"
              >
                <Icon aria-hidden="true" className="size-4" />
                {copy.fieldTypes[type]}
              </Choice>
            );
          })}
        </ChoiceGroup>
        {field.type === 'options' && (
          <div className="space-y-1.5">
            <Label>{copy.fieldOptions}</Label>
            <p className="text-[11px] leading-4 text-neutral-500">{copy.fieldOptionsHelp}</p>
            <ol className="flex flex-col gap-1.5">
              {(field.options ?? []).map((option, index) => (
                <li key={index} className="flex items-center gap-2">
                  <input
                    aria-label={`${copy.fieldOptions} ${index + 1}`}
                    className={inputClass}
                    disabled={disabled}
                    value={option}
                    onChange={(event) =>
                      onUpdate({
                        options: (field.options ?? []).map((current, at) =>
                          at === index ? event.target.value : current,
                        ),
                      })
                    }
                  />
                  {!disabled && (
                    <button
                      type="button"
                      aria-label={copy.removeOption}
                      onClick={() =>
                        onUpdate({ options: (field.options ?? []).filter((_, at) => at !== index) })
                      }
                      className="grid size-8 shrink-0 place-items-center rounded-md text-neutral-500 hover:bg-neutral-100"
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                    </button>
                  )}
                </li>
              ))}
              <li className={cn(inputClass, 'bg-neutral-50 text-neutral-500')}>
                {copy.otherOption}
              </li>
            </ol>
            {!disabled && (
              <button
                type="button"
                onClick={() => onUpdate({ options: [...(field.options ?? []), ''] })}
                className="text-xs font-medium text-neutral-800 hover:underline"
              >
                {copy.addOption}
              </button>
            )}
          </div>
        )}
        {field.type === 'dataset' && (
          <ChoiceGroup legend={copy.fieldBinding}>
            {bindings.map(([value, label, Icon]) => (
              <Choice
                key={value}
                name={id('binding')}
                checked={bindingValue(field) === value}
                onSelect={() => onUpdate({ binding: nextBinding(field, value) })}
                className="gap-2 px-2.5 py-2 text-xs"
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                <span className="min-w-0 flex-1 break-words">{label}</span>
              </Choice>
            ))}
          </ChoiceGroup>
        )}
        <label className="flex min-h-[34px] cursor-pointer items-center justify-between gap-3 rounded-sm bg-neutral-50 px-2.5 text-xs font-medium text-neutral-800">
          {copy.fieldRequired}
          <input
            type="checkbox"
            role="switch"
            checked={field.required ?? false}
            onChange={(event) => onUpdate({ required: event.target.checked })}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className="peer-checked:bg-brand-600 peer-focus-visible:outline-brand-accent relative h-5 w-9 shrink-0 rounded-full bg-neutral-300 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-checked:[&>span]:translate-x-4"
          >
            <span className="shadow-elevation-1 absolute left-0.5 top-0.5 size-4 rounded-full bg-white transition-transform" />
          </span>
        </label>
        {!disabled && (
          <button
            type="button"
            onClick={onRemove}
            className="text-error-700 ml-auto flex w-fit items-center gap-1.5 rounded text-sm hover:underline focus-visible:outline-2 focus-visible:outline-neutral-900"
          >
            <Trash2 aria-hidden="true" className="size-4" />
            {copy.removePlaceholder}
          </button>
        )}
      </fieldset>
    </details>
  );
}

function ChoiceGroup({
  legend,
  columns = false,
  children,
}: {
  legend: string;
  columns?: boolean;
  children: ReactNode;
}) {
  return (
    <fieldset className="space-y-1.5">
      <legend className="mb-1.5 text-sm font-medium text-neutral-700">{legend}</legend>
      <div className={columns ? 'grid grid-cols-3 gap-1.5' : 'flex flex-col gap-1.5'}>
        {children}
      </div>
    </fieldset>
  );
}

/** Small selectable card backed by a native radio, so arrow keys move within the group. */
function Choice({
  name,
  checked,
  onSelect,
  className,
  children,
}: {
  name: string;
  checked: boolean;
  onSelect(): void;
  className: string;
  children: ReactNode;
}) {
  return (
    <label
      className={cn(
        'has-[:focus-visible]:outline-brand-accent flex cursor-pointer items-center rounded-md border transition-colors has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2',
        checked ? pillSelected : pillIdle,
        className,
      )}
    >
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="sr-only" />
      {children}
    </label>
  );
}
