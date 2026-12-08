import { useEffect, useState } from 'react';
import { StatusPill, cn } from '@business-control-ui/ui';
import quizIcon from '../../assets/editor-rail/quiz.svg';
import flagChecks from '../../assets/goal-flag/checks.svg';
import flagCloth from '../../assets/goal-flag/cloth.svg';
import flagKnob from '../../assets/goal-flag/knob.svg';
import flagMask from '../../assets/goal-flag/mask.svg';
import flagPole from '../../assets/goal-flag/pole.svg';
import { companyTarget, questionTarget } from '../../document';
import { useFlowCopy } from '../../flow-i18n';
import { useDraftingLanguage } from '../../i18n';
import {
  COMPANY_DATASET,
  SIGNING_SECTION,
  computeProgress,
  isFieldMapped,
  questionValue,
  remainingRequired,
  sectionTarget,
} from '../../progress';
import type { QuestionnaireInputs } from '../../store';
import type {
  CompanyFacts,
  Draft,
  EditableCompanyField,
  Locale,
  PreviewMode,
  Party,
  Question,
  SigningIntent,
  Template,
} from '../../types';
import {
  ChipGroup,
  ChoiceCards,
  DateControl,
  DurationControl,
  MoneyControl,
  OptionsSelect,
  TextareaControl,
} from '../workspace/controls/OptionControls';
import { PartyControl } from '../workspace/controls/PartyControl';
import { BLANK_PARTY_VALUES } from '../workspace/controls/party-utils';
import { fieldBox, sideCard, sideCardTitle } from '../workspace/styles';
import { AccordionCard } from './AccordionCard';
import { CompanyDetailsFields } from './CompanyDetailsCard';
import { Pills, QuestionBlock, YesNo } from './QuestionBlock';

export interface QuestionnaireActions {
  setAnswer: (key: string, value: string) => void;
  addParty: (party: Omit<Party, 'id'>) => void;
  updateParty: (partyId: string, patch: Partial<Party>) => void;
  removeParty: (partyId: string) => void;
  setLanguage: (language: Locale) => void;
  setPreviewMode: (mode: PreviewMode) => void;
  setCompanyFact: (field: keyof CompanyFacts, value: string) => void;
  setIntent: (key: keyof SigningIntent, value: boolean) => void;
  setInputs: (inputs: QuestionnaireInputs) => void;
}

const OPTIONAL_SECTION = 'optional';
const COMPANY_SECTION = 'company';
const LANGUAGE_SECTION = 'language';
/** Company facts the document cannot do without; the document reference is optional. */
const REQUIRED_COMPANY: Array<keyof CompanyFacts> = [
  'businessName',
  'signingPlace',
  'taxHandling',
  'courtLocation',
  'governingLaw',
];
const companyDone = (company: CompanyFacts) =>
  REQUIRED_COMPANY.every((field) => company[field].trim());

/** Scrolls a questionnaire target into view and puts focus on its first control. */
function reveal(target: string) {
  window.requestAnimationFrame(() => {
    const element = document.getElementById(target);
    if (!element) return;
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    element
      .querySelector<HTMLElement>('input, textarea, button, [tabindex]')
      ?.focus({ preventScroll: true });
  });
}

/**
 * Questionnaire module (Figma 1206:1464) in the editor's left column. Answers fill the document
 * as they are typed. Each section is an accordion card; cards with unanswered questions start open.
 */
export function QuestionnairePanel({
  template,
  draft,
  actions,
  focus,
  onActiveTarget,
}: {
  template: Template;
  draft: Draft;
  actions: QuestionnaireActions;
  /** Question or company field to open on, when arriving from a value in the document. */
  focus?: { target: string; nonce: number } | null;
  /** The input being filled, so the document can highlight its clauses. */
  onActiveTarget: (target: string | null) => void;
}) {
  const { copy, locale } = useFlowCopy();
  const { copy: base } = useDraftingLanguage();
  const progress = computeProgress(template, draft);
  const remaining = remainingRequired(template, draft);
  // A field-mapped template (one question per placeholder) gets one card per question, in
  // template order, so the cards match its Template Fields one to one. Language stays as a
  // workflow card outside the count; there is no signing card.
  const mapped = isFieldMapped(template);
  const optional = mapped ? [] : template.questions.filter((q) => q.tier === 'optional');
  const essentialSections = mapped
    ? template.questions.map((q) => ({
        section: { id: q.key, title: q.label },
        questions: [q],
      }))
    : template.sections
        .map((section) => ({
          section,
          questions: template.questions.filter(
            (q) => q.section === section.id && (mapped || q.tier === 'essential'),
          ),
        }))
        .filter((group) => group.questions.length);
  const answeredAll = (questions: Question[]) =>
    questions.every((q) => progress.answeredKeys.has(q.key));
  const countAnswered = (questions: Question[]) =>
    questions.filter((q) => progress.answeredKeys.has(q.key)).length;
  const intents = Object.values(draft.intent);
  const signingAnswered = intents.filter((value) => value !== null).length;
  const signingDone = signingAnswered === intents.length;
  const companyAnswered = REQUIRED_COMPANY.filter((field) => draft.company[field].trim()).length;
  // The bar sums every card, so auto-filled company details and language count toward it.
  const counts = [
    ...(mapped
      ? []
      : [
          { answered: companyAnswered, total: REQUIRED_COMPANY.length },
          { answered: 1, total: 1 },
        ]),
    ...essentialSections.map(({ questions }) => ({
      answered: countAnswered(questions),
      total: questions.length,
    })),
    { answered: countAnswered(optional), total: optional.length },
    ...(mapped ? [] : [{ answered: signingAnswered, total: intents.length }]),
  ];
  const answeredCount = counts.reduce((sum, count) => sum + count.answered, 0);
  const totalCount = counts.reduce((sum, count) => sum + count.total, 0);

  // Every card in display order: whether it can be confirmed, whether every question in it is
  // answered, a snapshot of its answers (to tell an edit since Confirm), and the emptied inputs
  // Clear writes back (none for the language card).
  const cards: Array<{
    id: string;
    complete: boolean;
    filled: boolean;
    value: string;
    cleared?: () => QuestionnaireInputs;
  }> = [
    ...(mapped
      ? []
      : [
          {
            id: COMPANY_SECTION,
            complete: companyDone(draft.company),
            filled: companyDone(draft.company),
            value: JSON.stringify(draft.company),
            cleared: () => ({ company: emptyCompany(draft.company) }),
          },
        ]),
    {
      id: LANGUAGE_SECTION,
      complete: true,
      filled: true,
      // "Both" is the bilingual preview, so the mode is part of the answer.
      value: `${draft.meta.language}:${draft.previewMode}`,
    },
    ...essentialSections.map(({ section, questions }) => ({
      id: section.id,
      complete: answeredAll(questions),
      filled: answeredAll(questions),
      value: answersValue(questions, draft),
      cleared: () => clearedQuestions(questions, draft),
    })),
    // Optional details can be confirmed with nothing answered.
    ...(optional.length
      ? [
          {
            id: OPTIONAL_SECTION,
            complete: true,
            filled: answeredAll(optional),
            value: answersValue(optional, draft),
            cleared: () => clearedQuestions(optional, draft),
          },
        ]
      : []),
    ...(mapped
      ? []
      : [
          {
            id: SIGNING_SECTION,
            complete: signingDone,
            filled: signingDone,
            value: JSON.stringify(draft.intent),
            cleared: () => ({ intent: { esign: null, emeterai: null } }),
          },
        ]),
  ];
  const findCard = (id: string) => cards.find((entry) => entry.id === id);

  // A card turns green only once it is confirmed. Cards already answered when the page opens
  // (auto-filled company details, language, a revisited draft) count as confirmed. Confirm keeps
  // a snapshot of the card's answers; any edit after that needs confirming again.
  const [confirmedValues, setConfirmedValues] = useState<Map<string, string>>(
    () => new Map(cards.filter((entry) => entry.filled).map((entry) => [entry.id, entry.value])),
  );
  const changed = (id: string) => confirmedValues.get(id) !== findCard(id)?.value;
  const isDone = (id: string) => !changed(id) && Boolean(findCard(id)?.complete);

  // Only cards still missing answers start open; answered cards stay as the user leaves them.
  const [open, setOpen] = useState<Set<string>>(
    () => new Set(cards.filter((entry) => !entry.filled).map((entry) => entry.id)),
  );
  const close = (id: string) =>
    setOpen((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
  const expand = (id: string) => setOpen((current) => new Set(current).add(id));
  // Answered and confirmed cards collapse; the user can still reopen one to review it.
  const done = cards
    .filter((entry) => isDone(entry.id))
    .map((entry) => entry.id)
    .join();
  useEffect(() => {
    const ids = done.split(',');
    setOpen((current) =>
      ids.some((id) => current.has(id))
        ? new Set([...current].filter((id) => !ids.includes(id)))
        : current,
    );
  }, [done]);
  const toggle = (id: string) => (open.has(id) ? close(id) : expand(id));
  const confirm = (id: string) => {
    const value = findCard(id)?.value;
    if (value !== undefined) setConfirmedValues((current) => new Map(current).set(id, value));
    close(id);
    const index = cards.findIndex((entry) => entry.id === id);
    const next = [...cards.slice(index + 1), ...cards.slice(0, index)].find(
      (entry) => !isDone(entry.id),
    );
    if (!next) return;
    expand(next.id);
    reveal(sectionTarget(next.id));
  };
  const clear = (id: string) => {
    const cleared = findCard(id)?.cleared;
    if (!cleared) return;
    actions.setInputs(cleared());
    setConfirmedValues((current) => {
      const next = new Map(current);
      next.delete(id);
      return next;
    });
  };

  // Preview value → the card holding the question (or company field), then the field itself.
  const jumpTo = (target: string) => {
    const question = template.questions.find((q) => questionTarget(q.key) === target);
    const card = question
      ? question.tier === 'optional' && !mapped
        ? OPTIONAL_SECTION
        : mapped
          ? question.key
          : question.section
      : Object.keys(draft.company).some(
            (field) => companyTarget(field as EditableCompanyField) === target,
          )
        ? COMPANY_SECTION
        : null;
    if (card) expand(card);
    reveal(target);
  };

  // Declared after the effect that collapses done cards, so an answered target's card stays open.
  useEffect(() => {
    if (focus) jumpTo(focus.target);
    // Runs once per request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus?.nonce]);

  const question = (q: Question) => (
    <QuestionBlock
      key={q.key}
      id={questionTarget(q.key)}
      label={q.label[locale]}
      answered={progress.answeredKeys.has(q.key)}
      required={q.tier === 'essential'}
      onFocusTarget={onActiveTarget}
    >
      <QuestionInput question={q} draft={draft} actions={actions} />
    </QuestionBlock>
  );

  const card = (
    id: string,
    title: string,
    count: { answered?: number; total?: number },
    subtitle?: string,
  ) => ({
    id: sectionTarget(id),
    title,
    subtitle,
    done: isDone(id),
    ...count,
    open: open.has(id),
    onToggle: () => toggle(id),
    onConfirm: () => confirm(id),
    onClear: findCard(id)?.cleared ? () => clear(id) : undefined,
    // Confirm wakes up only for an edited, complete card; Clear only for an untouched one.
    canConfirm: Boolean(findCard(id)?.complete) && changed(id),
    canClear: !changed(id),
  });

  return (
    <div
      id="module-card"
      role="tabpanel"
      aria-labelledby="module-tab-questionnaire"
      className="relative flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto pb-4 pr-3 [scrollbar-gutter:stable]"
    >
      <QuestionnaireSummary remaining={remaining} answered={answeredCount} total={totalCount} />

      <div className="flex flex-col gap-3">
        {!mapped && (
          <AccordionCard
            {...card(COMPANY_SECTION, copy.confirmCompany, {
              answered: companyAnswered,
              total: REQUIRED_COMPANY.length,
            })}
          >
            <CompanyDetailsFields
              company={draft.company}
              onChange={actions.setCompanyFact}
              onFocusTarget={onActiveTarget}
            />
          </AccordionCard>
        )}

        <AccordionCard
          {...card(LANGUAGE_SECTION, copy.languageSection, mapped ? {} : { answered: 1, total: 1 })}
        >
          <QuestionBlock label={copy.documentLanguage} answered required>
            <Pills
              label={copy.documentLanguage}
              value={draft.previewMode === 'bilingual' ? 'both' : draft.meta.language}
              options={[
                { value: 'id', label: base.languageId },
                { value: 'en', label: base.languageEn },
                { value: 'both', label: base.languageBoth },
              ]}
              onChange={(value) => {
                if (value === 'both') {
                  actions.setLanguage('id');
                  actions.setPreviewMode('bilingual');
                  return;
                }
                actions.setLanguage(value as Locale);
                actions.setPreviewMode('single');
              }}
            />
          </QuestionBlock>
        </AccordionCard>

        {essentialSections.map(({ section, questions }) => (
          <AccordionCard
            key={section.id}
            {...card(
              section.id,
              section.title[locale],
              mapped ? {} : { answered: countAnswered(questions), total: questions.length },
              mapped && questions[0].tier === 'essential' ? copy.required : undefined,
            )}
          >
            {mapped
              ? questions.map((q) => (
                  // The card title is the question; the body is just its input.
                  <div
                    key={q.key}
                    id={questionTarget(q.key)}
                    onFocusCapture={() => onActiveTarget(questionTarget(q.key))}
                    className="@container scroll-mt-4 pb-5 pt-3"
                  >
                    <QuestionInput question={q} draft={draft} actions={actions} />
                  </div>
                ))
              : questions.map(question)}
          </AccordionCard>
        ))}

        {optional.length > 0 && (
          <AccordionCard
            {...card(
              OPTIONAL_SECTION,
              copy.optionalSection,
              { answered: countAnswered(optional), total: optional.length },
              copy.optionalIntro,
            )}
          >
            {optional.map(question)}
          </AccordionCard>
        )}

        {!mapped && (
          <AccordionCard
            {...card(SIGNING_SECTION, copy.signingSection, {
              answered: signingAnswered,
              total: intents.length,
            })}
          >
            <QuestionBlock
              label={copy.esignQuestion}
              answered={draft.intent.esign !== null}
              required
            >
              <YesNo
                label={copy.esignQuestion}
                value={draft.intent.esign}
                onChange={(value) => actions.setIntent('esign', value)}
              />
            </QuestionBlock>
            <QuestionBlock
              label={copy.emeteraiQuestion}
              answered={draft.intent.emeterai !== null}
              required
            >
              <YesNo
                label={copy.emeteraiQuestion}
                value={draft.intent.emeterai}
                onChange={(value) => actions.setIntent('emeterai', value)}
              />
            </QuestionBlock>
          </AccordionCard>
        )}
      </div>
    </div>
  );
}

/** Snapshot of a question card's answers, plus the parties when it holds a party question. */
function answersValue(questions: Question[], draft: Draft) {
  return JSON.stringify([
    questions.map((q) =>
      q.kind === 'company'
        ? COMPANY_DATASET.map((field) => draft.company[field]).join('|')
        : questionValue(q, draft),
    ),
    questions.some((q) => q.kind === 'party') ? draft.parties : null,
  ]);
}

/**
 * Empties a question card: its answers, the company facts its questions are bound to, and the
 * parties when it holds a party question (or a question bound to the client).
 */
function clearedQuestions(questions: Question[], draft: Draft): QuestionnaireInputs {
  const companyFields = questions.flatMap((q): Array<keyof CompanyFacts> =>
    q.bind?.source === 'company'
      ? [q.bind.field]
      : q.kind === 'company'
        ? [...COMPANY_DATASET]
        : [],
  );
  const clearsParties = questions.some((q) => q.kind === 'party' || q.bind?.source === 'party');
  return {
    answers: Object.fromEntries(questions.filter((q) => !q.bind).map((q) => [q.key, undefined])),
    ...(companyFields.length
      ? {
          company: {
            ...draft.company,
            ...Object.fromEntries(companyFields.map((field) => [field, ''])),
          },
        }
      : {}),
    ...(clearsParties ? { parties: [] } : {}),
  };
}

const emptyCompany = (company: CompanyFacts) =>
  Object.fromEntries(Object.keys(company).map((field) => [field, ''])) as unknown as CompanyFacts;

/** Figma "Draft progress card": title, required-left pill, intro and the goal bar. */
function QuestionnaireSummary({
  remaining,
  answered,
  total,
}: {
  remaining: number;
  answered: number;
  total: number;
}) {
  const { copy } = useFlowCopy();
  const percent = total ? Math.round((answered / total) * 100) : 0;
  return (
    <section className={cn(sideCard, 'sticky top-0 z-10 flex shrink-0 flex-col')}>
      <header className="flex min-h-12 min-w-0 items-center justify-between gap-2 px-[18px] py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="rounded-xs grid size-6 shrink-0 place-items-center bg-neutral-100">
            <img src={quizIcon} alt="" width={16} height={16} />
          </span>
          <h1 className={cn(sideCardTitle, 'truncate')}>{copy.questionnaireTitle}</h1>
        </div>
        <span aria-live="polite" className="shrink-0">
          <StatusPill
            variant={remaining ? 'progress' : 'success'}
            label={remaining ? copy.remaining(remaining) : copy.allAnswered}
          />
        </span>
      </header>
      <div className="relative flex h-8 items-start px-4">
        <div
          role="progressbar"
          aria-label={copy.progressLabel}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={answered}
          className="bg-neutral-150 relative mt-2 h-4 flex-1 overflow-clip rounded-full"
        >
          <div
            style={{ width: `${percent}%` }}
            className="bg-progress-500 flex h-full items-center justify-center rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
          >
            {answered > 0 && (
              <span className="whitespace-nowrap text-[10px] font-medium tabular-nums text-white">
                {answered} / {total}
              </span>
            )}
          </div>
        </div>
        <span className="border-border-subtle -ml-2 grid size-8 shrink-0 place-items-center rounded-full border bg-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.12)]">
          <GoalFlag />
        </span>
      </div>
      <p className="px-4 pb-4 pt-1 text-xs leading-[1.6] text-neutral-600">
        {copy.questionnaireIntro}
      </p>
    </section>
  );
}

/** Figma 1246:35381 — chequered goal flag, tilted 24.4°. */
function GoalFlag() {
  return (
    <span aria-hidden="true" className="relative size-5 rotate-[24.4deg] overflow-clip">
      <span
        style={{ maskImage: `url("${flagMask}")` }}
        className="absolute inset-[0_10%_40%_20%] [mask-position:0.906px_1.971px] [mask-repeat:no-repeat] [mask-size:15.089px_13.333px]"
      >
        <img src={flagChecks} alt="" className="absolute inset-0 block size-full max-w-none" />
      </span>
      <span className="absolute inset-[9.69%_15%_45.46%_22.5%]">
        <img
          src={flagCloth}
          alt=""
          className="absolute inset-[-5.02%_-3.6%_-5.01%_-1.81%] block size-[calc(100%+5.41%)] max-w-none"
        />
      </span>
      <span className="absolute inset-[7.5%_77.5%_8.75%_22.5%]">
        <img
          src={flagPole}
          alt=""
          className="absolute inset-y-[-4.98%] left-[-0.83px] block h-[110%] w-[calc(100%+1.66px)] max-w-none"
        />
      </span>
      <img
        src={flagKnob}
        alt=""
        className="absolute inset-[1.25%_71.25%_86.25%_16.25%] block max-w-none"
      />
    </span>
  );
}

const INPUT_PROPS = {
  text: { type: 'text' },
  number: { type: 'number', inputMode: 'decimal' },
  percent: { type: 'number', inputMode: 'decimal', min: 0, max: 100 },
  email: { type: 'email', placeholder: 'name@company.com' },
  phone: { type: 'tel', placeholder: '+62' },
  id_number: { type: 'text', inputMode: 'numeric' },
} as const;

function QuestionInput({
  question,
  draft,
  actions,
}: {
  question: Question;
  draft: Draft;
  actions: QuestionnaireActions;
}) {
  const { locale } = useFlowCopy();
  const value = questionValue(question, draft);
  const bind = question.bind;
  const onChange = (next: string) => {
    if (bind?.source === 'company') return actions.setCompanyFact(bind.field, next);
    if (bind?.source === 'party') {
      const first = draft.parties[0];
      if (first) return actions.updateParty(first.id, { [bind.field]: next });
      return actions.addParty({ ...BLANK_PARTY_VALUES, [bind.field]: next });
    }
    actions.setAnswer(question.key, next);
  };
  switch (question.kind) {
    case 'company':
      return <CompanyDataset company={draft.company} onChange={actions.setCompanyFact} />;
    case 'party':
      return (
        <PartyControl
          parties={draft.parties}
          onAdd={actions.addParty}
          onUpdate={actions.updateParty}
          onRemove={actions.removeParty}
        />
      );
    case 'textarea':
      return (
        <TextareaControl
          question={question}
          value={value}
          onChange={onChange}
          docLanguage={draft.meta.language}
        />
      );
    case 'money':
      return <MoneyControl question={question} value={value} onChange={onChange} />;
    case 'date':
      return <DateControl question={question} value={value} onChange={onChange} />;
    case 'duration':
      return <DurationControl question={question} value={value} onChange={onChange} />;
    case 'cards':
      return <ChoiceCards question={question} value={value} onChange={onChange} />;
    case 'options':
      return <OptionsSelect question={question} value={value} onChange={onChange} />;
    case 'chips':
      return <ChipGroup question={question} value={value} onChange={onChange} />;
    case 'address':
      return (
        <textarea
          rows={3}
          aria-label={question.label[locale]}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={fieldBox}
        />
      );
    default:
      return (
        <input
          {...INPUT_PROPS[question.kind]}
          aria-label={question.label[locale]}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={fieldBox}
        />
      );
  }
}

/** Company dataset block: the company profile facts the document quotes, editable per draft. */
function CompanyDataset({
  company,
  onChange,
}: {
  company: CompanyFacts;
  onChange: (field: keyof CompanyFacts, value: string) => void;
}) {
  const { copy } = useFlowCopy();
  const labels = copy.companyDataset;
  return (
    <div className="flex flex-col gap-3">
      {COMPANY_DATASET.map((field) => (
        <label key={field} className="flex flex-col gap-1.5">
          <span className="text-xs text-neutral-600">{labels[field]}</span>
          {field === 'address' ? (
            <textarea
              rows={3}
              className={fieldBox}
              value={company[field]}
              onChange={(event) => onChange(field, event.target.value)}
            />
          ) : (
            <input
              className={fieldBox}
              value={company[field]}
              onChange={(event) => onChange(field, event.target.value)}
            />
          )}
        </label>
      ))}
    </div>
  );
}
