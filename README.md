# AI Legal Drafting – flow prototype

Starts on the Document Repository, following "Onboarding" (1494:16994): the first-time
onboarding (`#/document-repository`) and the empty state (`?view=empty`). Their Create Draft
buttons open the drafting onboarding.

My Documents (`?view=documents`, or Flow row **0c**) repeats document-repository's interactions on
in-memory mock data (`src/prototype/vault/`): Drive-style upload (button or drag and drop, progress
tray, Replace / Keep both, retry), folders, sort, status filter, pagination, bulk actions, move,
remove, update, preview, search and share with a partner. Data resets on reload. e-Sign, e-Meterai,
Compliance, Business Partner and Project documents are not part of it.

Clickable prototype of Figma "Document-Automation": "Onboarding to Draft Creation" (1346:11076:
rows 1, 2a, 2b, 2c) and "Create Template to Draft Creation" (1460:9175: rows 3a review, 3b skip
review), followed by the questionnaire, editor and publish screens.

Ported from `apps/bu7design-v2` (drafting feature) with every backend call mocked in
`src/mock-da/`. Use the **Flow** button (bottom-left) to start any row; rows 1, 3a and 3b have
toggles that make the next save/upload or extraction fail, to show the error branches.

    pnpm install && pnpm dev

Sync test: 2026-12-08.
