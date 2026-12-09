/** `/drafts/new`, `/drafts/onboarding`, `/drafts/templates` and `/drafts/templates/new` search: the folder Create document was clicked in; absent = My Documents. */
export interface NewDraftSearch {
  folderId?: string;
  /** `none` previews the first-time state, where the company has no templates yet. */
  templates?: 'none';
  /** `/drafts/templates/new` opened from the template list: Back returns there. */
  from?: 'template';
  /** `/drafts/templates` opens on this tab; absent = Achilles's Template. */
  source?: 'mine';
}

const text = (value: unknown) => (typeof value === 'string' && value ? value : undefined);

export function parseNewDraftSearch(raw: Record<string, unknown>): NewDraftSearch {
  const search: NewDraftSearch = {};
  const folderId = text(raw.folderId);
  if (folderId) search.folderId = folderId;
  if (raw.templates === 'none') search.templates = 'none';
  if (raw.from === 'template') search.from = 'template';
  if (raw.source === 'mine') search.source = 'mine';
  return search;
}

/** `/` and `/folders/$folderId` search: the draft that was just generated and saved there. */
export interface SavedDraftSearch {
  saved?: string;
}

export function parseSavedDraftSearch(raw: Record<string, unknown>): SavedDraftSearch {
  return typeof raw.saved === 'string' && raw.saved ? { saved: raw.saved } : {};
}

/** `/drafts/$draftId` search: `questionnaire` reopens the questions for a saved draft. */
export interface DraftSearch {
  step?: 'questionnaire';
  /** `drafts` = opened from the Saved drafts list, so the header goes back there. */
  from?: 'drafts';
  /** DOM id of the question (`q-…`) or company field (`cf-…`) to open the questionnaire on. */
  focus?: string;
  /** `template` shows the library template the draft was made from (read-only). */
  view?: 'template';
  /** `review` opens the editor on AI Review ("Review document" in the file preview). */
  module?: 'review';
}

const FOCUS_TARGET = /^(q|cf)-[\w-]+$/;

export function parseDraftSearch(raw: Record<string, unknown>): DraftSearch {
  const search: DraftSearch = {};
  if (raw.step === 'questionnaire') search.step = 'questionnaire';
  if (raw.from === 'drafts') search.from = 'drafts';
  if (typeof raw.focus === 'string' && FOCUS_TARGET.test(raw.focus)) search.focus = raw.focus;
  if (raw.view === 'template') search.view = 'template';
  if (raw.module === 'review') search.module = 'review';
  return search;
}
