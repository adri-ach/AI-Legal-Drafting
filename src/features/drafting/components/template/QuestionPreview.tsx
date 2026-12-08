import { useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { Eye, X } from 'lucide-react';
import {
  TooltipContent,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
  cn,
} from '@business-control-ui/ui';
import type { TemplateField, TemplateFieldType } from '@da/features/templates/types';
import { useFlowCopy } from '../../flow-i18n';
import { TEMPLATES } from '../../fixtures/templates';
import { fieldFor } from '../../generated-template';
import { tokenFor } from '../../template-definition';
import { COMPANY_DATASET } from '../../progress';
import type { Party, Question, QuestionKind } from '../../types';
import { StatusCircle } from '../workspace/StatusCircle';
import { fieldBox } from '../workspace/styles';
import {
  DateControl,
  DurationControl,
  MoneyControl,
  OptionsSelect,
  TextareaControl,
} from '../workspace/controls/OptionControls';
import { PartyControl } from '../workspace/controls/PartyControl';

/** Sample values for the preview only; never the user's real company profile. */
const MOCK_COMPANY = {
  businessName: 'PT Contoh Perusahaan',
  address: 'Jl. Contoh No. 1, Jakarta',
  npwp: '00.000.000.0-000.000',
  signatory: 'Nama Penanda Tangan',
  signatoryTitle: 'Direktur',
} as const;

const KIND: Record<TemplateFieldType, QuestionKind> = {
  text: 'text',
  number: 'number',
  money: 'money',
  date: 'date',
  percent: 'percent',
  email: 'email',
  phone: 'phone',
  address: 'address',
  id_number: 'id_number',
  dataset: 'party',
  options: 'options',
  period: 'duration',
};

/**
 * The question this field becomes in the draft's questionnaire. A library question that still
 * matches the field's type keeps its designed control (a textarea, its options, its units);
 * anything else is built from the field itself.
 */
function previewQuestion(field: TemplateField): Question {
  const token = tokenFor(field.key);
  const label = { en: field.label || field.key, id: field.label || field.key };
  const tier = field.required ? 'essential' : 'optional';
  const library = TEMPLATES.flatMap((template) => template.questions).find(
    (question) => question.key === token,
  );
  const designed =
    library &&
    (library.kind === 'company' || library.kind === 'party'
      ? field.type === 'dataset'
      : fieldFor(token, library).type === field.type || (field.type === 'dataset' && library.bind));
  const options = field.options?.map((option) => ({
    value: option,
    label: { en: option, id: option },
  }));
  if (library && designed) {
    return {
      ...library,
      label,
      tier,
      ...(field.type === 'options' && options ? { options, allowOther: true } : {}),
    };
  }
  const kind =
    field.type === 'dataset'
      ? field.binding?.source === 'dataset' && field.binding.dataset === 'company'
        ? 'company'
        : 'party'
      : KIND[field.type];
  return { key: token, section: 'preview', kind, tier, label, options, allowOther: true };
}

/** "Preview" link on a field card: the question block as the draft's questionnaire shows it. */
export function QuestionPreviewLink({ field }: { field: TemplateField }) {
  const { copy } = useFlowCopy();
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <TooltipProvider delayDuration={200}>
        <TooltipRoot>
          <TooltipTrigger asChild>
            <Popover.Trigger
              aria-label={copy.previewQuestion}
              // Inside the card's <summary>: open the preview without toggling the card.
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setOpen((current) => !current);
              }}
              className={cn(
                'grid size-6 shrink-0 place-items-center rounded text-neutral-500 hover:bg-neutral-100 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900',
                open && 'bg-blue-50 text-blue-700',
              )}
            >
              <Eye aria-hidden="true" className="size-4" />
            </Popover.Trigger>
          </TooltipTrigger>
          <TooltipContent side="top">{copy.previewQuestion}</TooltipContent>
        </TooltipRoot>
      </TooltipProvider>
      <Popover.Portal>
        <Popover.Content
          side="left"
          align="start"
          sideOffset={16}
          collisionPadding={12}
          className="shadow-elevation-2 border-border-default z-50 w-[360px] rounded-lg border bg-neutral-50 p-3"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-wide text-neutral-500">
              {copy.previewInEditor}
            </span>
            <Popover.Close
              aria-label={copy.closePreview}
              className="grid size-6 place-items-center rounded text-neutral-500 hover:bg-neutral-200"
            >
              <X aria-hidden="true" className="size-3.5" />
            </Popover.Close>
          </div>
          <QuestionPreviewCard question={previewQuestion(field)} />
          <Popover.Arrow className="fill-neutral-50" width={14} height={7} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** One open questionnaire card, as in the editor; answers stay in the preview. */
function QuestionPreviewCard({ question }: { question: Question }) {
  const { copy, locale } = useFlowCopy();
  return (
    <section className="border-border-default shadow-xs overflow-clip rounded-md border bg-white">
      <header className="flex items-center gap-3 px-4 pt-4">
        <StatusCircle state="todo" className="border-success-100 bg-success-50 size-5" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium leading-5 text-neutral-800">
            {question.label[locale]}
          </span>
          {question.tier === 'essential' && (
            <span className="block text-xs text-neutral-500">{copy.required}</span>
          )}
        </span>
      </header>
      {/* Look only: the control can't be focused, clicked or typed in. */}
      <div inert className="@container pointer-events-none select-none px-4 pb-4 pt-3">
        <PreviewInput question={question} />
      </div>
    </section>
  );
}

function PreviewInput({ question }: { question: Question }) {
  const { copy, locale } = useFlowCopy();
  const [value, setValue] = useState('');
  const [parties, setParties] = useState<Party[]>([]);
  const props = { question, value, onChange: setValue };
  switch (question.kind) {
    case 'company':
      return (
        <div className="flex flex-col gap-3">
          {COMPANY_DATASET.map((field) => (
            <label key={field} className="flex flex-col gap-1.5">
              <span className="text-xs text-neutral-600">{copy.companyDataset[field]}</span>
              <input readOnly className={fieldBox} value={MOCK_COMPANY[field]} />
            </label>
          ))}
        </div>
      );
    case 'party':
      return (
        <PartyControl
          parties={parties}
          onAdd={(party) => setParties((list) => [...list, { ...party, id: crypto.randomUUID() }])}
          onUpdate={(id, patch) =>
            setParties((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)))
          }
          onRemove={(id) => setParties((list) => list.filter((p) => p.id !== id))}
        />
      );
    case 'textarea':
      return <TextareaControl {...props} docLanguage={locale} />;
    case 'money':
      return <MoneyControl {...props} />;
    case 'date':
      return <DateControl {...props} />;
    case 'duration':
      return <DurationControl {...props} />;
    case 'options':
    case 'chips':
    case 'cards':
      return <OptionsSelect {...props} />;
    case 'address':
      return (
        <textarea
          rows={3}
          aria-label={question.label[locale]}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className={fieldBox}
        />
      );
    default:
      return (
        <input
          aria-label={question.label[locale]}
          type={
            question.kind === 'number' ? 'number' : question.kind === 'email' ? 'email' : 'text'
          }
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className={fieldBox}
        />
      );
  }
}
