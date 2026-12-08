import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_COMPANY } from './fixtures/partners';
import type {
  ClauseEdit,
  CompanyFacts,
  Draft,
  DraftComment,
  DraftShare,
  DraftMeta,
  EditableCompanyField,
  Locale,
  Party,
  PreviewMode,
  PublishRecord,
  ReviewSuggestion,
  SharePermission,
  SignAction,
  SigningIntent,
  SourceTemplate,
  StampBox,
  TemplateVersion,
} from './types';
import { defaultDefinition, type TemplateDefinition } from './template-definition';

const DEFAULT_DRAFT_NAME = 'New_Legal_Drafting';

/** Signed-in author for mock edits and comments; the shell-free workspace has no user. */
export const MOCK_AUTHOR = 'CGI Test';

/** Preview-stage state; cleared by Reset along with the answers. */
const emptyPreview = () => ({
  edits: {} as Record<string, ClauseEdit>,
  review: undefined as Draft['review'],
  comments: [] as DraftComment[],
  versions: [] as Draft['versions'],
  published: undefined,
});

const withoutSuggestion = (review: NonNullable<Draft['review']>, suggestionId: string) => ({
  ...review,
  suggestions: review.suggestions.filter((suggestion) => suggestion.id !== suggestionId),
});

/** Answers and company facts seeded from the start page's general fields. */
function initialState(meta: DraftMeta, companyBase: Partial<CompanyFacts>) {
  const answers: Record<string, string> = {};
  if (meta.effectiveDate) answers.startDate = meta.effectiveDate;
  const company: CompanyFacts = {
    ...DEFAULT_COMPANY,
    ...companyBase,
    docRef: meta.title?.trim() ?? '',
    governingLaw: meta.governingLaw,
    ...(meta.signingPlace?.trim() ? { signingPlace: meta.signingPlace.trim() } : {}),
  };
  return {
    answers,
    company,
    parties: [] as Party[],
    intent: { esign: null, emeterai: null } as SigningIntent,
    ...emptyPreview(),
  };
}

export interface CreateDraftOptions {
  /** Shell company facts the document starts from. */
  companyBase?: Partial<CompanyFacts>;
  /** Folder the flow started in; omitted means My Documents (root). */
  folderId?: string | null;
  name?: string;
  templateUpload?: Draft['templateUpload'];
  sourceTemplate?: Draft['sourceTemplate'];
  generatedTemplate?: Draft['generatedTemplate'];
  templateOnly?: boolean;
  /** Started from the AI Draft tab: the questionnaire shows a "draft is prepared" alert. */
  aiPrepared?: boolean;
}

/** Questionnaire inputs one card owns; Clear writes an emptied set back. */
export interface QuestionnaireInputs {
  answers?: Record<string, string | undefined>;
  parties?: Party[];
  company?: CompanyFacts;
  intent?: SigningIntent;
  language?: Locale;
}

interface DraftingState {
  drafts: Record<string, Draft>;
  /** Snapshot of the shell company at creation, so Reset restores the same base. */
  companyBases: Record<string, Partial<CompanyFacts>>;
  createDraft: (meta: DraftMeta, options?: CreateDraftOptions) => string;
  dismissAiPrepared: (id: string) => void;
  /** "Use This Template": the draft itself opens (My Draft). */
  confirmTemplate: (id: string) => void;
  /** The generated template was saved to the library: preview that one from now on. */
  linkSourceTemplate: (id: string, source: SourceTemplate) => void;
  rename: (id: string, name: string) => void;
  setLanguage: (id: string, language: Locale) => void;
  setIntent: (id: string, key: keyof SigningIntent, value: boolean) => void;
  /** "AI model generates the draft" finished — save it as a Draft file in its folder. */
  saveGenerated: (id: string) => void;
  /** Autosave: records that the draft's latest changes are saved. */
  markSaved: (id: string) => void;
  setAnswer: (id: string, key: string, value: string) => void;
  addParty: (id: string, party: Omit<Party, 'id'>) => void;
  updateParty: (id: string, partyId: string, patch: Partial<Party>) => void;
  removeParty: (id: string, partyId: string) => void;
  setCompanyFact: (id: string, field: keyof CompanyFacts, value: string) => void;
  /** Replaces the given questionnaire inputs; an `undefined` answer clears that key. */
  setInputs: (id: string, inputs: QuestionnaireInputs) => void;
  setPreviewMode: (id: string, mode: PreviewMode) => void;
  /** `text === original` removes the edit. */
  setEdit: (id: string, key: string, edit: Omit<ClauseEdit, 'author' | 'at'>) => void;
  /** Accepting a suggestion turns it into a direct edit; rejecting drops it. */
  decideSuggestion: (id: string, key: string, accept: boolean) => void;
  /** "Show the review result" — replaces any earlier review. */
  setReview: (id: string, suggestions: ReviewSuggestion[]) => void;
  /** Yes → write the suggested wording into the clause and drop it from the review. */
  applySuggestion: (id: string, suggestionId: string) => void;
  /** No → delete the suggestion from the review; the document is unchanged. */
  removeSuggestion: (id: string, suggestionId: string) => void;
  /** `author` defaults to the owner; recipients with Comment access pass their email. */
  addComment: (
    id: string,
    comment: Pick<DraftComment, 'text' | 'rowKey' | 'quote'>,
    author?: string,
  ) => void;
  share: (
    id: string,
    share: Pick<DraftShare, 'email' | 'name' | 'kind' | 'permission' | 'message'>,
  ) => void;
  setSharePermission: (id: string, shareId: string, permission: SharePermission) => void;
  removeShare: (id: string, shareId: string) => void;
  /** Shares of a template (keyed by template id); same semantics as the draft ones. */
  templateShares: Record<string, DraftShare[]>;
  shareTemplate: (
    id: string,
    share: Pick<DraftShare, 'email' | 'name' | 'kind' | 'permission' | 'message'>,
  ) => void;
  setTemplateSharePermission: (id: string, shareId: string, permission: SharePermission) => void;
  removeTemplateShare: (id: string, shareId: string) => void;
  /** Saved versions of a template (keyed by template id), newest first. */
  templateVersions: Record<string, TemplateVersion[]>;
  addTemplateVersion: (id: string, version: Omit<TemplateVersion, 'id' | 'at'>) => void;
  /** Recipient accepted the T&C on the invite link. */
  acceptInvite: (id: string, shareId: string) => void;
  requestApproval: (id: string, reviewerIds: string[], note: string) => void;
  chooseSignAction: (id: string, action: SignAction) => void;
  /** OTP verified: the stamps are applied to the PDF. */
  applyStamp: (id: string, boxes: StampBox[]) => void;
  toggleComment: (id: string, commentId: string) => void;
  saveVersion: (id: string, label: string) => void;
  publish: (id: string, record: Omit<PublishRecord, 'at'>) => void;
  /** Saved paragraphs and fields per library template. */
  templateDefinitions: Record<string, TemplateDefinition>;
  setTemplateDefinition: (templateId: string, definition: TemplateDefinition) => void;
  reset: (id: string) => void;
}

type NewShare = Pick<DraftShare, 'email' | 'name' | 'kind' | 'permission' | 'message'>;

/** Adds a share, or updates the permission when the email already has access. */
function addShare(shares: DraftShare[], share: NewShare): DraftShare[] {
  const existing = shares.find((item) => item.email.toLowerCase() === share.email.toLowerCase());
  if (existing) return withPermission(shares, existing.id, share.permission);
  return [
    ...shares,
    {
      ...share,
      id: crypto.randomUUID(),
      status: share.kind === 'internal' ? 'active' : 'invited',
      token: crypto.randomUUID().replace(/-/g, ''),
      sharedAt: new Date().toISOString(),
    },
  ];
}

function withPermission(shares: DraftShare[], shareId: string, permission: SharePermission) {
  return shares.map((item) => (item.id === shareId ? { ...item, permission } : item));
}

/**
 * Mock persistence for drafts. document-automation keeps this on the server (setup API);
 * here it lives in localStorage so the draft list survives closing the tab.
 */
export const useDraftingStore = create<DraftingState>()(
  persist(
    (set, get) => {
      const patch = (id: string, change: (draft: Draft) => Partial<Draft>) =>
        set((state) => {
          const draft = state.drafts[id];
          if (!draft) return state;
          return {
            drafts: { ...state.drafts, [id]: { ...draft, ...change(draft) } },
          };
        });

      return {
        drafts: {},
        companyBases: {},
        templateShares: {},
        templateVersions: {},
        templateDefinitions: {},
        setTemplateDefinition: (templateId, definition) =>
          set((state) => ({
            templateDefinitions: {
              ...state.templateDefinitions,
              [templateId]: definition,
            },
          })),
        createDraft: (
          meta,
          {
            companyBase = {},
            folderId = null,
            name,
            templateUpload,
            sourceTemplate,
            generatedTemplate,
            templateOnly,
            aiPrepared,
          } = {},
        ) => {
          const id = crypto.randomUUID();
          const draft: Draft = {
            id,
            name: name?.trim() || DEFAULT_DRAFT_NAME,
            meta,
            folderId,
            status: 'draft',
            savedAt: new Date().toISOString(),
            shares: [],
            ...(templateUpload ? { templateUpload } : {}),
            ...(sourceTemplate ? { sourceTemplate } : {}),
            ...(generatedTemplate ? { generatedTemplate } : {}),
            ...(templateOnly ? { templateOnly } : {}),
            ...(aiPrepared ? { aiPrepared } : {}),
            previewMode: 'single',
            ...initialState(meta, companyBase),
          };
          set((state) => ({
            drafts: { ...state.drafts, [id]: draft },
            companyBases: { ...state.companyBases, [id]: companyBase },
          }));
          return id;
        },
        dismissAiPrepared: (id) => patch(id, () => ({ aiPrepared: false })),
        // The draft now exists: My Draft opens with the "draft is prepared" alert.
        confirmTemplate: (id) => patch(id, () => ({ templateOnly: false, aiPrepared: true })),
        linkSourceTemplate: (id, source) =>
          patch(id, () => ({
            sourceTemplate: source,
            generatedTemplate: undefined,
          })),
        rename: (id, name) => patch(id, () => ({ name: name.trim() || DEFAULT_DRAFT_NAME })),
        setLanguage: (id, language) =>
          patch(id, (draft) => ({ meta: { ...draft.meta, language } })),
        setIntent: (id, key, value) =>
          patch(id, (draft) => ({ intent: { ...draft.intent, [key]: value } })),
        saveGenerated: (id) =>
          patch(id, () => ({
            status: 'draft',
            savedAt: new Date().toISOString(),
          })),
        markSaved: (id) => patch(id, () => ({ savedAt: new Date().toISOString() })),
        setAnswer: (id, key, value) =>
          patch(id, (draft) => ({
            answers: { ...draft.answers, [key]: value },
          })),
        addParty: (id, party) =>
          patch(id, (draft) => ({
            parties: [...draft.parties, { ...party, id: crypto.randomUUID() }],
          })),
        updateParty: (id, partyId, change) =>
          patch(id, (draft) => ({
            parties: draft.parties.map((party) =>
              party.id === partyId ? { ...party, ...change } : party,
            ),
          })),
        removeParty: (id, partyId) =>
          patch(id, (draft) => ({
            parties: draft.parties.filter((party) => party.id !== partyId),
          })),
        setCompanyFact: (id, field, value) =>
          patch(id, (draft) => ({
            company: { ...draft.company, [field]: value },
            ...(field === 'governingLaw' ? { meta: { ...draft.meta, governingLaw: value } } : {}),
          })),
        setInputs: (id, { answers, parties, company, intent, language }) =>
          patch(id, (draft) => {
            const nextAnswers = { ...draft.answers };
            for (const [key, value] of Object.entries(answers ?? {})) {
              if (value === undefined) delete nextAnswers[key];
              else nextAnswers[key] = value;
            }
            return {
              answers: nextAnswers,
              ...(parties ? { parties } : {}),
              ...(company ? { company } : {}),
              ...(intent ? { intent } : {}),
              meta: {
                ...draft.meta,
                ...(language ? { language } : {}),
                ...(company ? { governingLaw: company.governingLaw } : {}),
              },
            };
          }),
        setPreviewMode: (id, previewMode) => patch(id, () => ({ previewMode })),
        setEdit: (id, key, edit) =>
          patch(id, (draft) => {
            const edits = { ...draft.edits };
            const plain = !edit.html && !edit.style;
            if (plain && edit.text.trim() === edit.original.trim()) delete edits[key];
            else
              edits[key] = {
                ...edit,
                author: MOCK_AUTHOR,
                at: new Date().toISOString(),
              };
            return { edits };
          }),
        decideSuggestion: (id, key, accept) =>
          patch(id, (draft) => {
            const edits = { ...draft.edits };
            const edit = edits[key];
            if (!edit) return {};
            if (accept) edits[key] = { ...edit, mode: 'direct' };
            else delete edits[key];
            return { edits };
          }),
        setReview: (id, suggestions) =>
          patch(id, () => ({
            review: { at: new Date().toISOString(), suggestions },
          })),
        applySuggestion: (id, suggestionId) =>
          patch(id, (draft) => {
            const suggestion = draft.review?.suggestions.find((s) => s.id === suggestionId);
            if (!draft.review || !suggestion) return {};
            const edits = { ...draft.edits };
            if (suggestion.suggested.trim() === suggestion.original.trim()) {
              delete edits[suggestion.editKey];
            } else {
              edits[suggestion.editKey] = {
                text: suggestion.suggested,
                original: suggestion.original,
                mode: 'direct',
                author: MOCK_AUTHOR,
                at: new Date().toISOString(),
              };
            }
            return {
              edits,
              review: withoutSuggestion(draft.review, suggestionId),
            };
          }),
        removeSuggestion: (id, suggestionId) =>
          patch(id, (draft) =>
            draft.review ? { review: withoutSuggestion(draft.review, suggestionId) } : {},
          ),
        share: (id, share) => patch(id, (draft) => ({ shares: addShare(draft.shares, share) })),
        setSharePermission: (id, shareId, permission) =>
          patch(id, (draft) => ({
            shares: withPermission(draft.shares, shareId, permission),
          })),
        removeShare: (id, shareId) =>
          patch(id, (draft) => ({
            shares: draft.shares.filter((item) => item.id !== shareId),
          })),
        shareTemplate: (id, share) =>
          set((state) => ({
            templateShares: {
              ...state.templateShares,
              [id]: addShare(state.templateShares[id] ?? [], share),
            },
          })),
        setTemplateSharePermission: (id, shareId, permission) =>
          set((state) => ({
            templateShares: {
              ...state.templateShares,
              [id]: withPermission(state.templateShares[id] ?? [], shareId, permission),
            },
          })),
        removeTemplateShare: (id, shareId) =>
          set((state) => ({
            templateShares: {
              ...state.templateShares,
              [id]: (state.templateShares[id] ?? []).filter((item) => item.id !== shareId),
            },
          })),
        addTemplateVersion: (id, version) =>
          set((state) => ({
            templateVersions: {
              ...state.templateVersions,
              [id]: [
                {
                  ...version,
                  id: crypto.randomUUID(),
                  at: new Date().toISOString(),
                },
                ...(state.templateVersions[id] ?? []),
              ],
            },
          })),
        acceptInvite: (id, shareId) =>
          patch(id, (draft) => ({
            shares: draft.shares.map((item) =>
              item.id === shareId ? { ...item, status: 'active' } : item,
            ),
          })),
        requestApproval: (id, reviewerIds, note) =>
          patch(id, () => ({
            approval: {
              reviewerIds,
              note: note.trim(),
              requestedAt: new Date().toISOString(),
            },
          })),
        applyStamp: (id, boxes) =>
          patch(id, () => ({ stamp: { boxes, at: new Date().toISOString() } })),
        chooseSignAction: (id, action) =>
          patch(id, () => ({
            signAction: { action, at: new Date().toISOString() },
          })),
        addComment: (id, comment, author = MOCK_AUTHOR) =>
          patch(id, (draft) => ({
            comments: [
              ...draft.comments,
              {
                ...comment,
                id: crypto.randomUUID(),
                author,
                at: new Date().toISOString(),
                resolved: false,
              },
            ],
          })),
        toggleComment: (id, commentId) =>
          patch(id, (draft) => ({
            comments: draft.comments.map((comment) =>
              comment.id === commentId ? { ...comment, resolved: !comment.resolved } : comment,
            ),
          })),
        saveVersion: (id, label) =>
          patch(id, (draft) => ({
            versions: [
              { id: crypto.randomUUID(), label, at: new Date().toISOString() },
              ...draft.versions,
            ],
          })),
        publish: (id, record) =>
          patch(id, (draft) => ({
            // Later template edits must not change a published document.
            ...(draft.sourceTemplate
              ? {
                  definition:
                    get().templateDefinitions[draft.sourceTemplate.id] ??
                    defaultDefinition(draft.meta.templateId),
                }
              : {}),
            published: { ...record, at: new Date().toISOString() },
            // My Documents publishes land in the repository list, at the chosen folder or root.
            folderId: record.destination === 'general' ? (record.folderId ?? null) : draft.folderId,
          })),
        reset: (id) =>
          set((state) => {
            const draft = state.drafts[id];
            if (!draft) return state;
            const next = initialState(draft.meta, state.companyBases[id] ?? {});
            return { drafts: { ...state.drafts, [id]: { ...draft, ...next } } };
          }),
      };
    },
    {
      name: 'bu7design-v2',
      // Drafts used to live in sessionStorage; the first read moves them over.
      storage: createJSONStorage(() => ({
        getItem: (name) => {
          const stored = localStorage.getItem(name);
          if (stored !== null) return stored;
          const legacy = sessionStorage.getItem(name);
          if (legacy !== null) {
            localStorage.setItem(name, legacy);
            sessionStorage.removeItem(name);
          }
          return legacy;
        },
        setItem: (name, value) => localStorage.setItem(name, value),
        removeItem: (name) => localStorage.removeItem(name),
      })),
      partialize: (state) => ({
        drafts: state.drafts,
        companyBases: state.companyBases,
        templateShares: state.templateShares,
        templateVersions: state.templateVersions,
        templateDefinitions: state.templateDefinitions,
      }),
      // v0 drafts predate the preview stage; v1 drafts predate folders and the questionnaire
      // flow — treat them as generated drafts in My Documents. v2 drafts predate sharing.
      version: 3,
      migrate: (persisted, version) => {
        const state = persisted as Pick<DraftingState, 'drafts' | 'companyBases'>;
        if (version < 3) {
          // Persisted v1 drafts lack the new fields, so spread them over the defaults.
          const legacy = (state.drafts ?? {}) as Record<string, Partial<Draft>>;
          state.drafts = Object.fromEntries(
            Object.entries(legacy).map(([id, draft]) => [
              id,
              {
                ...emptyPreview(),
                folderId: null,
                status: 'draft',
                intent: { esign: null, emeterai: null },
                shares: [],
                ...draft,
              } as Draft,
            ]),
          );
        }
        return state as DraftingState;
      },
    },
  ),
);
