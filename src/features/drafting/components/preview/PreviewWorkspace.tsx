import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { CircleCheck } from "lucide-react";
import { useEditorCopy } from "../../editor-i18n";
import { destinationLabel, usePreviewCopy } from "../../preview-i18n";
import { mockAi } from "../../mock-ai";
import type { NpwpConflicts } from "../../progress";
import { reviewDraft } from "../../review";
import { useDraftingStore } from "../../store";
import type { Draft, EditMode, ReviewSuggestion, Template } from "../../types";
import { PaperFooter } from "../document/PaperFooter";
import {
  QuestionnairePanel,
  type QuestionnaireActions,
} from "../flow/Questionnaire";
import { sideCard } from "../workspace/styles";
import { DraftLayout } from "../workspace/DraftLayout";
import { ModuleCard, type EditorModule } from "../editor/ModuleRail";
import { MODULE_ICONS } from "../editor/module-icons";
import { EmeteraiModule, EsignModule } from "../editor/modules/LaunchModules";
import { mockReply, type Conversation, type SelectedClause } from "./assistant";
import { ChatPanel } from "./ChatPanel";
import { CollaborationPanel, type CollabTab } from "./CollaborationPanel";
import { EditableDocument, type ActiveClause } from "./EditableDocument";
import { ReviewPanel, type ReviewState } from "./ReviewPanel";
import { ToolsPanel } from "./ToolsPanel";

const REPLY_DELAY = 700;

interface PreviewWorkspaceProps {
  template: Template;
  draft: Draft;
  docTypeLabel: string;
  conflicts: NpwpConflicts;
  answered: number;
  total: number;
  editMode: EditMode;
  onLaunch: (kind: "stamp" | "sign") => void;
  /** Question or company field to open the questionnaire on. */
  focusTarget?: string;
  /** Module open on arrival, instead of the default. */
  initialModule?: EditorModule;
  onExportWord: () => void;
  onExportPdf: () => void;
  onReset: () => void;
  notify: (message: string) => void;
  /** Kept pointing at the open clause's flush, so a save can commit what is being typed. */
  clauseFlushRef: RefObject<(() => void) | undefined>;
  /** "Template | My Draft" switch beside the toolbar; only drafts made from a library template. */
  viewSwitch?: ReactNode;
  /** The Template tab, shown in place of the workspace while selected. */
  templateView?: ReactNode;
}

/**
 * The draft editor as modular cards (Figma "Draft Document Editor"): the formatting
 * toolbar on top, a module rail with its card on the left (e-Meterai, e-Sign, AI Assistant,
 * AI Review, Questionnaire, Tools), the paper in the middle and comments / versions / changes on the right.
 * All assistant and review results are mocked.
 */
export function PreviewWorkspace({
  template,
  draft,
  docTypeLabel,
  conflicts,
  answered,
  total,
  editMode,
  onLaunch,
  focusTarget,
  initialModule,
  onExportWord,
  onExportPdf,
  onReset,
  notify,
  clauseFlushRef,
  viewSwitch,
  templateView,
}: PreviewWorkspaceProps) {
  const { copy, locale } = usePreviewCopy();
  const { copy: editorCopy } = useEditorCopy();
  const store = useDraftingStore.getState();
  // A published document is no longer a draft: no questionnaire, so the inputs are not editable.
  const isDocument = Boolean(draft.published);
  const [module, setModule] = useState<EditorModule>(
    isDocument
      ? (initialModule ?? "assistant")
      : (initialModule ?? "questionnaire"),
  );
  const [focus, setFocus] = useState(
    focusTarget ? { target: focusTarget, nonce: 1 } : null,
  );
  const [activeTarget, setActiveTarget] = useState<string | null>(null);
  const [collab, setCollab] = useState<CollabTab>("comments");
  const [zoom, setZoom] = useState(100);
  const [activeClause, setActiveClause] = useState<ActiveClause | null>(null);
  const [activateRequest, setActivateRequest] = useState(0);
  const [selected, setSelected] = useState<SelectedClause | null>(null);
  const [checking, setChecking] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const timers = useRef<number[]>([]);

  clauseFlushRef.current = activeClause?.flush;

  useEffect(
    () => () => timers.current.forEach((timer) => window.clearTimeout(timer)),
    [],
  );

  const later = (fn: () => void, delay: number) => {
    timers.current.push(window.setTimeout(fn, delay));
  };

  const suggestions = draft.review?.suggestions ?? [];
  const reviewState: ReviewState = checking
    ? "checking"
    : draft.review
      ? "done"
      : "idle";
  const reviewRows = new Map(
    suggestions.map((suggestion) => [suggestion.rowKey, suggestion.id]),
  );
  const activeRow = suggestions.find(
    (suggestion) => suggestion.id === activeSuggestion,
  )?.rowKey;

  // "Choose AI Review" → "AI model reviews the draft" → "Show the review result".
  const runReview = () => {
    setModule("review");
    setChecking(true);
    setActiveSuggestion(null);
    later(() => {
      const latest = useDraftingStore.getState().drafts[draft.id] ?? draft;
      store.setReview(draft.id, reviewDraft(template, latest));
      setChecking(false);
    }, mockAi.delayMs);
  };

  const focusSuggestion = (suggestion: ReviewSuggestion) => {
    setActiveSuggestion(suggestion.id);
    document
      .getElementById(`row-${suggestion.rowKey}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // Clicking a highlighted clause brings its card into view in the Review tab.
  const openSuggestion = (suggestionId: string) => {
    setModule("review");
    setActiveSuggestion(suggestionId);
    window.requestAnimationFrame(() =>
      document
        .getElementById(`suggestion-${suggestionId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "nearest" }),
    );
  };

  const openComments = () => {
    setCollab("comments");
  };

  const send = (text: string) => {
    const existing = conversations.find((c) => c.id === activeChat);
    const conversationId = existing?.id ?? crypto.randomUUID();
    const userMessage = {
      id: crypto.randomUUID(),
      role: "user" as const,
      text,
    };
    setConversations((list) =>
      existing
        ? list.map((c) =>
            c.id === conversationId
              ? { ...c, messages: [...c.messages, userMessage] }
              : c,
          )
        : [
            ...list,
            {
              id: conversationId,
              channel: "assistant" as const,
              title: text.slice(0, 40),
              messages: [userMessage],
            },
          ],
    );
    setActiveChat(conversationId);
    setPending(true);
    const reply = mockReply(text, "assistant", "ask", {
      template,
      draft,
      locale,
      copy,
      docTypeLabel,
      openFindings: suggestions.length,
      selected,
    });
    later(() => {
      setConversations((list) =>
        list.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                messages: [
                  ...c.messages,
                  { ...reply, id: crypto.randomUUID(), role: "assistant" },
                ],
              }
            : c,
        ),
      );
      setPending(false);
    }, REPLY_DELAY);
  };

  const applyProposal = (conversationId: string, messageId: string) => {
    const proposal = conversations
      .find((c) => c.id === conversationId)
      ?.messages.find((m) => m.id === messageId)?.proposal;
    if (!proposal) return;
    store.setEdit(draft.id, proposal.editKey, {
      text: proposal.text,
      original: proposal.original,
      mode: "suggest",
    });
    setConversations((list) =>
      list.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === messageId && m.proposal
                  ? { ...m, proposal: { ...m.proposal, applied: true } }
                  : m,
              ),
            }
          : c,
      ),
    );
  };

  const saveVersion = () => {
    store.saveVersion(draft.id, copy.versionLabel(draft.versions.length + 1));
    notify(copy.versionSaved);
  };

  const openModule = (next: EditorModule) => {
    setModule(next);
    setFocus(null);
    setActiveTarget(null);
  };
  // A value in the document, or the answered count, opens the questionnaire on its input.
  const jumpToInput = (target: string) => {
    if (isDocument) return;
    setModule("questionnaire");
    setFocus((current) => ({ target, nonce: (current?.nonce ?? 0) + 1 }));
  };

  const questionnaireActions: QuestionnaireActions = {
    setAnswer: (key, value) => store.setAnswer(draft.id, key, value),
    addParty: (party) => store.addParty(draft.id, party),
    updateParty: (partyId, patch) =>
      store.updateParty(draft.id, partyId, patch),
    removeParty: (partyId) => store.removeParty(draft.id, partyId),
    setLanguage: (language) => store.setLanguage(draft.id, language),
    setPreviewMode: (mode) => store.setPreviewMode(draft.id, mode),
    setCompanyFact: (field, value) =>
      store.setCompanyFact(draft.id, field, value),
    setIntent: (key, value) => store.setIntent(draft.id, key, value),
    setInputs: (inputs) => store.setInputs(draft.id, inputs),
  };

  const moduleCard = () => {
    switch (module) {
      case "questionnaire":
        return (
          <QuestionnairePanel
            template={template}
            draft={draft}
            actions={questionnaireActions}
            focus={focus}
            onActiveTarget={setActiveTarget}
          />
        );
      case "emeterai":
        return (
          <EmeteraiModule
            published={Boolean(draft.published)}
            onLaunch={() => onLaunch("stamp")}
          />
        );
      case "esign":
        return (
          <EsignModule
            published={Boolean(draft.published)}
            onLaunch={() => onLaunch("sign")}
          />
        );
      case "assistant":
        return (
          <ModuleCard
            module="assistant"
            icon={MODULE_ICONS.assistant}
            title={editorCopy.assistant}
            fill
          >
            <ChatPanel
              conversation={conversations.find((c) => c.id === activeChat)}
              pending={pending}
              onSend={send}
              onApplyProposal={applyProposal}
            />
          </ModuleCard>
        );
      case "review":
        return (
          <ModuleCard
            module="review"
            icon={MODULE_ICONS.review}
            title={editorCopy.review}
            fill
          >
            <ReviewPanel
              state={reviewState}
              suggestions={suggestions}
              activeId={activeSuggestion}
              onRun={runReview}
              onFocus={focusSuggestion}
              onApply={(suggestion) => {
                store.applySuggestion(draft.id, suggestion.id);
                notify(copy.suggestionAppliedToast);
              }}
              onRemove={(suggestion) =>
                store.removeSuggestion(draft.id, suggestion.id)
              }
            />
          </ModuleCard>
        );
      case "tools":
        return (
          <ModuleCard
            module="tools"
            icon={MODULE_ICONS.tools}
            title={editorCopy.tools}
            bodyClassName="p-6 pt-2"
          >
            <ToolsPanel
              templateName={template.name[locale]}
              docTypeLabel={docTypeLabel}
              answered={answered}
              total={total}
              docLanguage={draft.meta.language}
              previewMode={draft.previewMode}
              onPreviewMode={(mode) => store.setPreviewMode(draft.id, mode)}
              onExportWord={onExportWord}
              onExportPdf={onExportPdf}
              onReset={onReset}
            />
          </ModuleCard>
        );
    }
  };

  const collaborationCard = (
    <div
      className={`${sideCard} flex max-h-full min-h-0 flex-col px-[18px] py-3`}
    >
      <CollaborationPanel
        draft={draft}
        tab={collab}
        selected={selected}
        onTab={setCollab}
        onComment={(text, onClause) =>
          store.addComment(draft.id, {
            text,
            ...(onClause && selected
              ? { rowKey: selected.rowKey, quote: selected.text }
              : {}),
          })
        }
        onToggleComment={(commentId) =>
          store.toggleComment(draft.id, commentId)
        }
        onSaveVersion={saveVersion}
        onDecide={(key, accept) =>
          store.decideSuggestion(draft.id, key, accept)
        }
      />
    </div>
  );

  return (
    <DraftLayout
      viewSwitch={viewSwitch}
      override={templateView}
      banner={
        draft.published && (
          <p
            role="status"
            className="bg-success-50 text-success-700 border-success-100 flex items-center gap-2 border-b px-6 py-2 text-xs"
          >
            <CircleCheck className="size-4" />
            {copy.publishedBanner(
              [
                destinationLabel(copy, draft.published.destination),
                draft.published.folder,
              ]
                .filter(Boolean)
                .join(" / "),
            )}
          </p>
        )
      }
      zoom={zoom}
      onZoom={setZoom}
      toolbarActive={activeClause}
      onToolbarActivate={() => setActivateRequest((request) => request + 1)}
      rail={{
        active: module,
        onChange: openModule,
        badges: { review: suggestions.length },
        ...(isDocument ? { hidden: ["questionnaire" as const] } : {}),
      }}
      leftCard={moduleCard()}
      main={
        <EditableDocument
          template={template}
          draft={draft}
          conflicts={conflicts}
          editMode={editMode}
          zoom={zoom}
          selected={selected}
          onSelect={setSelected}
          onCommit={(key, edit, original) =>
            store.setEdit(draft.id, key, { ...edit, original, mode: editMode })
          }
          onDecide={(key, accept) =>
            store.decideSuggestion(draft.id, key, accept)
          }
          onJump={jumpToInput}
          activeTarget={activeTarget}
          reviewRows={reviewRows}
          activeReviewRow={activeRow}
          onOpenSuggestion={openSuggestion}
          onOpenComments={openComments}
          onActiveClause={setActiveClause}
          activateRequest={activateRequest}
          footer={
            isDocument ? undefined : (
              <PaperFooter
                answered={answered}
                total={total}
                onEditInputs={() => openModule("questionnaire")}
              />
            )
          }
        />
      }
      rightColumn={{ label: copy.collaboration, content: collaborationCard }}
    />
  );
}
