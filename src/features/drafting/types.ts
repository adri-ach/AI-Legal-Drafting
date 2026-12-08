import type { TemplateDefinition } from './template-definition';
import type { TemplateField } from '@da/features/templates/types';
export type Locale = 'en' | 'id';

/** A user-facing string in both supported languages. */
export type Text = Record<Locale, string>;

// ---------------------------------------------------------------------------
// Document types & templates (page 1)
// ---------------------------------------------------------------------------

export interface DocType {
  id: string;
  label: Text;
}

export interface DocTypeGroup {
  categoryCode: 'agreement' | 'contract' | 'company';
  categoryLabel: Text;
  categoryDescription: Text;
  docTypes: DocType[];
}

/** DocTypeGroup with labels resolved for one locale — what DocTypeSelect renders. */
export interface LocalizedDocTypeGroup {
  categoryCode: DocTypeGroup['categoryCode'];
  categoryLabel: string;
  categoryDescription: string;
  docTypes: Array<{ id: string; label: string }>;
}

// ---------------------------------------------------------------------------
// Questionnaire (page 2, left column)
// ---------------------------------------------------------------------------

export type QuestionKind =
  | 'party'
  /** Dataset block: the company facts the document quotes, filled from the company profile. */
  | 'company'
  | 'textarea'
  | 'money'
  | 'chips'
  | 'cards'
  /** Dropdown of preset options, ending with "Other" for a value typed in. */
  | 'options'
  | 'date'
  | 'duration'
  // Plain inputs for a template field's type.
  | 'text'
  | 'number'
  | 'percent'
  | 'email'
  | 'phone'
  | 'address'
  | 'id_number';

export type DurationUnit = 'day' | 'week' | 'month' | 'year';

export type OptionIcon = 'building' | 'laptop' | 'hybrid' | 'scale' | 'plus' | 'alert' | 'clock';

export interface QuestionOption {
  value: string;
  label: Text;
  /** Secondary line on choice cards. */
  desc?: Text;
  icon?: OptionIcon;
  /** Wording inserted into the document; defaults to `label`. */
  doc?: Text;
}

export interface Question {
  key: string;
  section: string;
  label: Text;
  kind: QuestionKind;
  /** `essential` questions are asked in "Fill company details"; `optional` in "Sharpen". */
  tier: 'essential' | 'optional';
  placeholder?: Text;
  options?: QuestionOption[];
  /** Units offered by a `duration` question; defaults to day, week and month. */
  durationUnits?: DurationUnit[];
  /** Unit of a bare number saved before this question had a unit select; defaults to month. */
  legacyUnit?: DurationUnit;
  /** Adds an "Others" pill to chips that opens a free-text field. */
  allowOther?: boolean;
  /** "Try:" chips under a textarea. */
  suggestions?: Text[];
  /** Offers a "Not decided yet" card that keeps the clause flagged. */
  undecidable?: boolean;
  /** Standard wording shown in the document while an optional question is unanswered. */
  standard?: Text;
  /**
   * Where the answer lives when it isn't in `draft.answers`: a company fact, or a field of the
   * first counterparty. Lets every `{{placeholder}}` be its own question (one field = one question).
   */
  bind?: QuestionBinding;
}

export type QuestionBinding =
  | { source: 'company'; field: keyof CompanyFacts }
  | { source: 'party'; field: Exclude<keyof Party, 'id' | 'partnerId'> };

export interface QuestionSection {
  id: string;
  title: Text;
}

/** One rendered paragraph of the document. Text carries `{{token}}` and `**bold**` markup. */
export interface DocBlock {
  /** Stable row key once a template has been edited; defaults to the block's position. */
  key?: string;
  type: 'title' | 'center' | 'heading' | 'sub' | 'p';
  id: string;
  en: string;
  /** Repeat once per counterparty; `party*` tokens resolve against that party. */
  repeat?: 'parties';
  /** Show the NPWP conflict callout after this block when the party it describes conflicts. */
  conflict?: 'company' | 'party';
}

export interface Template {
  id: string;
  docTypeId: string;
  name: Text;
  description: Text;
  source: 'company' | 'standard';
  updatedAt: string;
  sections: QuestionSection[];
  questions: Question[];
  blocks: DocBlock[];
}

// ---------------------------------------------------------------------------
// Draft state
// ---------------------------------------------------------------------------

export interface DraftMeta {
  docTypeId: string;
  templateId: string;
  language: Locale;
  governingLaw: string;
  effectiveDate?: string;
  signingPlace?: string;
  /** Contract title or internal reference — becomes the document number. */
  title?: string;
}

export interface Party {
  id: string;
  partnerId?: string;
  name: string;
  npwp: string;
  address: string;
  signatory: string;
  signatoryTitle: string;
}

export interface CompanyFacts {
  businessName: string;
  npwp: string;
  address: string;
  signatory: string;
  signatoryTitle: string;
  docRef: string;
  signingPlace: string;
  taxHandling: string;
  courtLocation: string;
  governingLaw: string;
}

/** The company facts the right-hand panel lets the user confirm or edit. */
export type EditableCompanyField =
  'businessName' | 'docRef' | 'signingPlace' | 'taxHandling' | 'courtLocation' | 'governingLaw';

/**
 * `questionnaire` — created after the AI prepared the questions, not yet generated, so it is
 * not listed in any folder; `draft` — generated and saved as a Word file with a Draft label.
 */
export type DraftStatus = 'questionnaire' | 'draft';

/** e-Sign / e-Meterai intent from the questionnaire; `null` until the owner answers. */
export interface SigningIntent {
  esign: boolean | null;
  emeterai: boolean | null;
}

export type PreviewMode = 'single' | 'bilingual';

/** "Edit langsung" rewrites a clause; "Sarankan perubahan" keeps it as a tracked suggestion. */
export type EditMode = 'direct' | 'suggest';

/** A manual change to one clause in one language, keyed `<rowKey>:<lang>`. */
export interface ClauseEdit {
  text: string;
  mode: EditMode;
  /** Plain text of the clause when the edit was made — shown struck through for suggestions. */
  original: string;
  /** Sanitized markup when the clause was formatted in the editor; `text` mirrors it. */
  html?: string;
  /** Paragraph style picked in the toolbar; the template's own style when absent. */
  style?: ClauseStyle;
  author: string;
  at: string;
}

/** Paragraph styles offered by the formatting toolbar. */
export type ClauseStyle = 'p' | 'heading' | 'sub';

export interface DraftComment {
  id: string;
  rowKey?: string;
  quote?: string;
  text: string;
  author: string;
  at: string;
  resolved: boolean;
}

export interface DraftVersion {
  id: string;
  label: string;
  at: string;
}

/** A saved state of a template, recorded each time "Save template" succeeds. */
export interface TemplateVersion extends DraftVersion {
  author: string;
  /** The server's `contentVersion` after that save. */
  contentVersion: number;
}

/**
 * One AI review suggestion: a rewrite of a single clause in the document language. Applying
 * it saves `suggested` as a direct edit of that clause.
 */
export interface ReviewSuggestion {
  id: string;
  /** Document row the clause renders in. */
  rowKey: string;
  /** Edit key of the clause (`<rowKey>:<lang>`). */
  editKey: string;
  /** Article heading the clause sits under. */
  title: string;
  /** Why the AI suggests the change, in the UI language. */
  reason: Text;
  /** Clause text when the review ran. */
  current: string;
  suggested: string;
  /** Clause text from the template — what a direct edit is compared against. */
  original: string;
}

export interface DraftReview {
  at: string;
  suggestions: ReviewSuggestion[];
}

export type SharePermission = 'view' | 'comment' | 'edit';

/**
 * Someone the draft is shared with. Internal accounts get access right away; an external
 * email is `invited` until the recipient accepts the T&C from the invite link.
 */
export interface DraftShare {
  id: string;
  email: string;
  /** Internal accounts only. */
  name?: string;
  kind: 'internal' | 'external';
  permission: SharePermission;
  status: 'active' | 'invited';
  /** Invite link token: `/shared/<token>`. */
  token: string;
  sharedAt: string;
  /** Optional note from the owner, shown to the recipient. */
  message?: string;
}

/** "Review" after publishing: the published document is sent to colleagues for approval. */
export interface ApprovalRequest {
  reviewerIds: string[];
  note: string;
  requestedAt: string;
}

/** One e-Meterai on the published PDF; x/y/size in px on a rendered page (0-based page). */
export interface StampBox {
  id: number;
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DraftStamp {
  boxes: StampBox[];
  at: string;
}

/** Choice on the sign and stamp page. */
export type SignAction = 'save' | 'esign' | 'emeterai';

export type PublishDestination = 'general' | 'workspace' | 'legal';

export interface PublishRecord {
  at: string;
  name: string;
  format: 'pdf' | 'docx';
  destination: PublishDestination;
  /** Business partner the document is shared with (workspace destination only). */
  partnerId?: string;
  /** Folder name shown in the publish summary. */
  folder?: string;
  /** Repository folder the document was saved to; omitted = the destination's top level. */
  folderId?: string;
}

/** A document-automation template a draft was started from. */
export interface SourceTemplate {
  id: string;
  name: string;
  /** Revision the draft was made from; its fields are what the preview lists. */
  revisionId?: string;
}

/**
 * A template an AI Draft prompt generated in the browser. It stays local (on the draft) until
 * "Edit Template" saves it to the company library.
 */
export interface GeneratedTemplate {
  kind: 'generated';
  name: string;
  docTypeId: string;
  /** Fixture template whose questions the draft uses. */
  templateId: string;
  /** Document body with `{{key}}` placeholders, opened in the Word editor. */
  html: string;
  fields: TemplateField[];
}

export interface Draft {
  id: string;
  name: string;
  meta: DraftMeta;
  /** Folder the flow started in; `null` saves to My Documents (root). */
  folderId: string | null;
  status: DraftStatus;
  /** Set when the owner uploaded their own .docx instead of picking a library template. */
  templateUpload?: { fileName: string };
  /**
   * The document-automation library template the draft was generated from; the draft page's
   * "Template" tab previews it read-only. Absent for AI prompts without a library match,
   * uploads, and drafts created before it was recorded.
   */
  sourceTemplate?: SourceTemplate;
  /** The template's paragraphs and fields as they were at publish. */
  definition?: TemplateDefinition;
  /** Generated from an AI Draft prompt and not yet saved to the library. */
  generatedTemplate?: GeneratedTemplate;
  /** Only the template exists so far: My Draft opens once "Use This Template" is clicked. */
  templateOnly?: boolean;
  /** The questionnaire was prepared by AI Draft; the page tells the user until dismissed. */
  aiPrepared?: boolean;
  intent: SigningIntent;
  /** When the draft's latest changes were saved: at generation, then by each autosave. */
  savedAt?: string;
  answers: Record<string, string>;
  parties: Party[];
  company: CompanyFacts;
  previewMode: PreviewMode;
  edits: Record<string, ClauseEdit>;
  /** Latest AI review; applied or removed suggestions leave the list. */
  review?: DraftReview;
  comments: DraftComment[];
  versions: DraftVersion[];
  published?: PublishRecord;
  shares: DraftShare[];
  approval?: ApprovalRequest;
  /** Last action chosen on the sign and stamp page. */
  signAction?: { action: SignAction; at: string };
  /** e-Meterai applied after OTP: one quota unit per stamp. */
  stamp?: DraftStamp;
}

/** Sentinel stored for "Not decided yet" — answered, but the clause stays flagged. */
export const UNDECIDED = '__undecided';

/** Prefix of an "Others" answer; the free text follows it and may still be empty. */
export const OTHER_PREFIX = '__other:';

export type TokenSegment =
  { kind: 'text'; text: string; bold: boolean } | { kind: 'token'; id: string; bold: boolean };
