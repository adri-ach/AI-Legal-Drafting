import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CircleCheck,
  Ellipsis,
  EllipsisVertical,
  FilePenLine,
  FileSignature,
  Folder,
  MessagesSquare,
  PenLine,
  Send,
  ShieldCheck,
  Sparkles,
  Stamp,
  Upload,
} from 'lucide-react';
import { FileGenericIcon, FilePdfIcon, FileWordIcon } from '@business-control-ui/ui';
import { useHeaderStore } from '@/stores/header-store';

/**
 * Prototype views for Figma "Document-Automation" → "Onboarding" (node 1494:16994): the
 * first-time onboarding, the My Documents empty state and the document list after an upload.
 */

export interface RepositoryDocument {
  name: string;
  file: Blob;
  uploadedAt: Date;
}

const highlights = [
  'Draft and review documents with AI',
  'Automate workflows from creation to completion',
  'Sign and stamp documents in a blink',
  'Daily AI-powered compliance reviews with on-demand expert assistance',
];

const services = [
  { title: 'Sign a document', body: 'Apply an electronic signature.', icon: FileSignature },
  { title: 'Stamp a document', body: 'Add an e-Materai digital stamp.', icon: Stamp },
  { title: 'Get expert help', body: 'Find an expert for compliance support.', icon: MessagesSquare },
  { title: 'Check compliance', body: 'Monitor documents for legal and compliance.', icon: ShieldCheck },
  { title: 'Review a document', body: 'Inspect, annotate, and suggest edits.', icon: FilePenLine },
];

export const Beta = () => (
  <span className="rounded-full bg-[#2259e1] px-2 py-0.5 text-[11px] font-semibold leading-3 text-white">
    Beta
  </span>
);

const CTA = 'flex h-10 items-center gap-2 rounded-full px-5 text-base font-medium';

/** "Create Draft Document" opens the first-time drafting onboarding, as in the app. */
function Ctas({ onUpload, stacked }: { onUpload: () => void; stacked?: boolean }) {
  return (
    <div className={`flex gap-2.5 ${stacked ? 'flex-col items-start' : 'flex-wrap items-center'}`}>
      <button type="button" onClick={onUpload} className={`${CTA} bg-neutral-900 text-white`}>
        <Upload className="size-[18px]" aria-hidden />
        Upload New Document
      </button>
      <Link
        to="/drafts/onboarding"
        search={{ templates: 'none' }}
        className={`${CTA} border border-neutral-900 bg-white hover:bg-neutral-50`}
      >
        <Sparkles className="size-[18px]" aria-hidden />
        Create Draft Document
        <Beta />
      </Link>
    </div>
  );
}

function Hero({ onUpload, stacked }: { onUpload: () => void; stacked?: boolean }) {
  return (
    <div className="flex max-w-[566px] flex-col gap-8">
      <div className="flex max-w-[480px] flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-[28px] font-semibold leading-10">End-to-end document automation</h2>
          <p className="text-sm text-neutral-700">
            Create, manage, and complete business documents in one place.
          </p>
        </div>
        <ul className="flex flex-col gap-3">
          {highlights.map((item) => (
            <li key={item} className="flex items-start gap-1.5 text-sm">
              <CircleCheck className="size-5 shrink-0 text-[#2259e1]" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
      </div>
      <Ctas onUpload={onUpload} stacked={stacked} />
    </div>
  );
}

const NODE = 'rounded-[10px] border border-[#e8ecff] bg-white shadow-[0_2px_4px_rgba(0,0,0,0.07)]';
const NODE_TITLE = 'whitespace-nowrap text-[10px] font-semibold leading-[14px] text-[#1e2a78]';
const NODE_BODY = 'text-[9px] leading-3 text-neutral-500';
const CONNECTOR = 'bg-[#4f63e7]';
const DOT = 'size-[9px] rounded-full bg-[#4f63e7] ring-2 ring-[#4f63e7]/20';

function Node({
  icon,
  tint,
  title,
  body,
  className = '',
  children,
}: {
  icon: ReactNode;
  tint: string;
  title: string;
  body: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`${NODE} relative flex items-center gap-2 py-2.5 pl-3 pr-3 ${className}`}>
      <span className={`flex size-7 shrink-0 items-center justify-center rounded-md ${tint}`}>
        {icon}
      </span>
      <span className="flex flex-col gap-0.5">
        <span className={NODE_TITLE}>{title}</span>
        <span className={NODE_BODY}>{body}</span>
      </span>
      {children}
    </div>
  );
}

/** Trigger → AI review → sign/stamp + expert review, as drawn in the app's onboarding hero. */
function WorkflowIllustration({ compact }: { compact?: boolean }) {
  // The empty state shares its row with the category panel, so the picture is narrower there.
  const branch = compact ? 'w-[180px]' : 'w-[190px]';
  return (
    <div
      aria-hidden="true"
      className={`hidden shrink-0 flex-col items-center xl:flex ${compact ? 'w-[372px]' : 'w-[400px]'}`}
    >
      <Node
        icon={<Upload className="size-4 text-[#4f63e7]" />}
        tint="bg-[#eef2ff]"
        title="Document Uploaded"
        body="Trigger · Any file type"
        className="w-[200px]"
      >
        <span className="absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full bg-[#22c55e] text-white">
          <Check className="size-2.5" strokeWidth={3} />
        </span>
      </Node>
      <span className={`${CONNECTOR} h-7 w-0.5`} />
      <span className={`${DOT} -mt-1`} />
      <Node
        icon={<Sparkles className="size-4 text-[#2563eb]" />}
        tint="bg-[#eff6ff]"
        title="AI Document Review"
        body="Clause check · Risk flags · Summary"
        className="mt-3 w-[218px]"
      />
      <span className={`${CONNECTOR} h-5 w-0.5`} />
      <div className="relative h-5 w-[124px]">
        <span className={`${CONNECTOR} absolute inset-x-0 top-0 h-0.5`} />
        <span className={`${CONNECTOR} absolute left-0 top-0 h-5 w-0.5`} />
        <span className={`${CONNECTOR} absolute right-0 top-0 h-5 w-0.5`} />
        <span className={`${DOT} absolute -bottom-1 -left-[3.5px]`} />
        <span className={`${DOT} absolute -bottom-1 -right-[3.5px]`} />
      </div>
      <div className="mt-2 flex w-full justify-between gap-3">
        <Node
          icon={<PenLine className="size-3.5 text-[#16a34a]" />}
          tint="bg-[#f0fdf4]"
          title="E-Sign + E-Materai"
          body="Digital stamp + e-signature"
          className={branch}
        />
        <Node
          icon={<Send className="size-3.5 text-[#e11d48]" />}
          tint="bg-[#fff1f2]"
          title="Expert Review"
          body="Find an expert to review"
          className={branch}
        />
      </div>
    </div>
  );
}

const GLOW = 'bg-[linear-gradient(225deg,#c3d4ff_0%,#ffffff_42%)]';

export function OnboardingView({ onUpload }: { onUpload: () => void }) {
  return (
    <main className={`min-h-0 flex-1 overflow-auto px-6 py-10 lg:px-14 lg:py-16 ${GLOW}`}>
      <section className="flex items-center justify-between gap-8">
        <Hero onUpload={onUpload} />
        <WorkflowIllustration />
      </section>
      <section className="mt-12 flex flex-col gap-4">
        <h2 className="text-lg font-bold leading-[26px]">
          Other things you can do. Choose another service below to get started.
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          {services.map(({ title, body, icon: Icon }) => (
            <button
              key={title}
              type="button"
              className="flex items-start gap-2 rounded-lg border border-neutral-200 bg-white py-4 pl-4 pr-3 text-left shadow-sm hover:bg-neutral-50"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#eee]">
                <Icon className="size-5 text-neutral-700" aria-hidden />
              </span>
              <span className="flex min-w-0 flex-col gap-1">
                <span className="text-sm font-medium leading-[18px]">{title}</span>
                <span className="text-xs leading-4 text-neutral-600">{body}</span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

export function EmptyView({ onUpload }: { onUpload: () => void }) {
  return (
    <main
      className={`flex min-w-0 flex-1 items-center justify-between gap-3 overflow-auto py-6 pl-10 pr-3 ${GLOW}`}
    >
      <Hero onUpload={onUpload} stacked />
      <WorkflowIllustration compact />
    </main>
  );
}

const iconFor = (name: string) =>
  /\.pdf$/i.test(name) ? FilePdfIcon : /\.docx?$/i.test(name) ? FileWordIcon : FileGenericIcon;

const pad = (value: number) => String(value).padStart(2, '0');
const formatDate = (date: Date) =>
  `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;

const PILL =
  'flex h-8 items-center gap-2 rounded-full border border-neutral-200 px-4 text-sm font-medium text-neutral-700 hover:bg-neutral-50';
const HEAD = 'border-b border-r border-neutral-200 bg-neutral-50 px-4 py-3 text-left font-medium';
const CELL = 'border-b border-neutral-200 px-4 py-2';

export function DocumentsView({
  documents,
  onUpload,
  onOpen,
}: {
  documents: RepositoryDocument[];
  onUpload: () => void;
  onOpen: (index: number) => void;
}) {
  const email = useHeaderStore((s) => s.user?.email);
  const count = documents.length;
  const columns = [
    { label: 'Name', icon: ArrowUp },
    { label: 'Status', icon: EllipsisVertical },
    { label: 'Created', icon: ArrowUp },
    { label: 'Last modified', icon: ArrowDown },
  ];
  return (
    <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-neutral-200 px-4 py-3">
        <p className="text-sm font-medium">My Documents</p>
        <div className="flex gap-2">
          <button type="button" className={PILL}>
            <Folder className="size-4" aria-hidden />
            Add Folder
          </button>
          <button type="button" onClick={onUpload} className={PILL}>
            <Upload className="size-4" aria-hidden />
            Upload Document
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-sm text-neutral-700">
          <thead>
            <tr>
              <th className={`${HEAD} w-12`}>
                <input type="checkbox" aria-label="Select all" />
              </th>
              {columns.map(({ label, icon: Icon }) => (
                <th key={label} className={HEAD}>
                  <span className="flex items-center justify-between gap-2 whitespace-nowrap">
                    {label}
                    <Icon className="size-4 text-neutral-500" aria-hidden />
                  </span>
                </th>
              ))}
              <th className={`${HEAD} w-16 border-r-0`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((doc, index) => {
              const Icon = iconFor(doc.name);
              return (
                <tr key={doc.name} className="hover:bg-neutral-50">
                  <td className={CELL}>
                    <input type="checkbox" aria-label={`Select ${doc.name}`} />
                  </td>
                  <td className={CELL}>
                    <button
                      type="button"
                      onClick={() => onOpen(index)}
                      className="flex items-center gap-2 text-left font-medium hover:underline"
                    >
                      <Icon className="size-5 shrink-0" aria-hidden />
                      {doc.name}
                    </button>
                  </td>
                  <td className={CELL}>-</td>
                  {['created', 'modified'].map((column) => (
                    <td key={column} className={CELL}>
                      <span className="block font-medium">{email}</span>
                      <span className="block text-xs text-neutral-500">
                        {formatDate(doc.uploadedAt)}
                      </span>
                    </td>
                  ))}
                  <td className={CELL}>
                    <button type="button" aria-label={`Actions for ${doc.name}`}>
                      <Ellipsis className="size-4" aria-hidden />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-neutral-200 px-6 py-3 text-xs text-neutral-500">
        <span className="flex items-center gap-3">
          Rows per page
          <span className="flex items-center gap-3 rounded-full border border-neutral-200 px-3 py-1.5 text-neutral-800">
            10 <ChevronDown className="size-4" aria-hidden />
          </span>
        </span>
        <span>
          1 to {count} of {count}
        </span>
        <span className="flex items-center gap-3">
          <ChevronsLeft className="size-4 text-neutral-300" aria-hidden />
          <ChevronLeft className="size-4 text-neutral-300" aria-hidden />
          Page 1 of 1
          <ChevronRight className="size-4 text-neutral-300" aria-hidden />
          <ChevronsRight className="size-4 text-neutral-300" aria-hidden />
        </span>
      </div>
    </main>
  );
}
