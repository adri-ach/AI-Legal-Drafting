import { Link } from '@tanstack/react-router';
import {
  CircleCheck,
  FilePenLine,
  FileSignature,
  MessagesSquare,
  ShieldCheck,
  Sparkles,
  Stamp,
  Upload,
} from 'lucide-react';
import { WorkflowIllustration } from './WorkflowIllustration';

/**
 * Prototype views for Figma "Document-Automation" → "Onboarding" (node 1494:16994): the
 * first-time onboarding and the My Documents empty state.
 */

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
