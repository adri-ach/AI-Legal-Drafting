import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import {
  Check,
  Flag,
  Pause,
  PenLine,
  Play,
  ShieldCheck,
  Sparkles,
  Stamp,
  UserRound,
  Workflow,
} from 'lucide-react';
import eMateraiImg from '@/packages/document-actions/assets/e-materai-10000.png';

/**
 * Animated onboarding hero: one scene per highlight on the left. A page is worked on in
 * focus while the next one waits to its right; a check closes the scene and the pages
 * hand over. Everything lives on one looping GSAP timeline, so it can pause and jump.
 */

gsap.registerPlugin(useGSAP);

const STAGE = { width: 440, height: 396 };
/** Page offsets from the focus position. */
const QUEUED = { x: 208, scale: 0.7 };

const scenes = [
  { caption: 'Draft and review with AI', icon: Sparkles },
  { caption: 'Automated from creation to completion', icon: Workflow },
  { caption: 'Sign and stamp in a blink', icon: PenLine },
  { caption: 'Daily compliance checks, experts on call', icon: ShieldCheck },
];

const steps = ['Draft', 'Review', 'Sign', 'Stored'];
const weekdays = ['M', 'T', 'W', 'T', 'F'];

const CARD = 'bg-white shadow-[0_10px_24px_rgba(30,42,120,0.10)]';
const TAG = `${CARD} absolute flex h-6 items-center gap-1 whitespace-nowrap rounded-full border px-2 text-[11px] font-semibold`;
const TAG_BLUE = `${TAG} border-[#d6e0ff] text-[#2259e1]`;
const TAG_AMBER = `${TAG} border-[#fbe3ac] text-[#b45309]`;
const TAG_GREEN = `${TAG} border-[#c9efd6] text-[#15803d]`;

const lines = [
  { top: 62, width: 188 },
  { top: 74, width: 188 },
  { top: 86, width: 188 },
  { top: 98, width: 96 },
];
const clauses = [132, 160, 188];

function Bar({
  className,
  top,
  width,
  height,
  left = 18,
}: {
  className: string;
  top: number;
  width: number;
  height: number;
  left?: number;
}) {
  return (
    <span
      className="absolute overflow-hidden rounded-[2px] bg-[#f2f3f7]"
      style={{ top, left, width, height }}
    >
      <span data-ink className={`absolute inset-0 ${className}`} />
    </span>
  );
}

function Page({ index, children }: { index: number; children?: ReactNode }) {
  return (
    <div
      data-page={index}
      className={`${CARD} absolute left-[38px] top-6 h-[308px] w-[224px] rounded-md`}
    >
      <Bar className="bg-[#d5d9e6]" top={24} width={96} height={14} />
      {lines.map((line) => (
        <Bar key={line.top} className="bg-[#dadee9]" height={5} {...line} />
      ))}
      {clauses.map((top) => (
        <Bar key={top} className="bg-[#e9ebf2]" top={top} width={188} height={16} />
      ))}
      <Bar className="bg-[#d5d9e6]" top={270} left={126} width={80} height={14} />
      {children}
      <span
        data-done
        className="absolute left-[calc(50%-22px)] top-[calc(50%-22px)] flex size-11 items-center justify-center rounded-full border-2 border-[#2259e1] bg-white text-[#2259e1]"
      >
        <Check className="size-6" />
      </span>
    </div>
  );
}

/** The reference's blue sweep: a line with a soft trail behind its direction of travel. */
function Scan() {
  return (
    <span className="absolute inset-0 overflow-hidden rounded-md">
      <span data-scan className="absolute inset-x-0 top-0 h-0.5 bg-[#2259e1]">
        <span
          data-trail="down"
          className="absolute inset-x-0 bottom-full h-14 bg-linear-to-t from-[#2259e1]/30 to-transparent"
        />
        <span
          data-trail="up"
          className="absolute inset-x-0 top-full h-14 bg-linear-to-b from-[#2259e1]/30 to-transparent"
        />
      </span>
    </span>
  );
}

/** A clause that turns amber when flagged, then is rewritten in blue. */
function RiskClause() {
  return (
    <>
      <span
        data-risk
        className="absolute left-[18px] top-[160px] h-4 w-[188px] rounded-[2px] border-l-[3px] border-[#f59e0b] bg-[#fdecc4]"
      />
      <span
        data-fix
        className="absolute left-[18px] top-[160px] h-4 w-[188px] rounded-[2px] border-l-[3px] border-[#2259e1] bg-[#dbe5ff]"
      />
    </>
  );
}

function Illustration() {
  return (
    <>
      <Page index={0}>
        <Scan />
        <RiskClause />
        <span data-tag="drafting" className={`${TAG_BLUE} -top-3 left-[52px] w-[120px] justify-center`}>
          <Sparkles className="size-3" /> Drafting with AI
        </span>
        <span data-tag="reviewing" className={`${TAG_BLUE} -top-3 left-[52px] w-[120px] justify-center`}>
          <Sparkles className="size-3" /> Reviewing
        </span>
        <span data-tag="risk" className={`${TAG_AMBER} -left-7 top-[156px]`}>
          <Flag className="size-3" /> Risk found
        </span>
        <span data-tag="fixed" className={`${TAG_BLUE} -left-7 top-[156px]`}>
          <Check className="size-3" /> Fixed
        </span>
      </Page>

      <Page index={1} />

      <Page index={2}>
        <svg
          className="absolute left-[106px] top-[226px]"
          width="104"
          height="44"
          viewBox="0 0 104 44"
          fill="none"
        >
          <path
            data-signature
            d="M4 32c8-4 18-26 24-26s-8 34-2 34 14-22 20-22-2 18 5 18 9-12 14-12 0 10 7 10 9-9 14-9c4 0 4 6 14 2"
            pathLength={1}
            strokeDasharray="1 1"
            stroke="#1e2a78"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span
          data-ripple
          className="absolute left-[22px] top-[222px] size-[62px] rounded-md border-2 border-[#2259e1]"
        />
        <img data-stamp src={eMateraiImg} alt="" className="absolute left-[22px] top-[222px] size-[62px]" />
        <span data-tag="signed" className={`${TAG_GREEN} -right-5 top-[192px]`}>
          <PenLine className="size-3" /> Signed
        </span>
        <span data-tag="stamped" className={`${TAG_GREEN} -left-7 top-[192px]`}>
          <Stamp className="size-3" /> Stamped
        </span>
      </Page>

      <Page index={3}>
        <Scan />
        <RiskClause />
        <span data-tag="flagged" className={`${TAG_AMBER} -left-7 top-[156px]`}>
          <Flag className="size-3" /> Flagged
        </span>
        <span data-tag="resolved" className={`${TAG_BLUE} -left-7 top-[156px]`}>
          <Check className="size-3" /> Resolved
        </span>
      </Page>

      {/* Scene 2: the document moves through the workflow by itself. */}
      <div data-rail className="absolute left-[278px] top-[63px] z-10 w-[150px]">
        <span className="absolute -left-4 top-[21px] h-0.5 w-4 bg-[#2259e1]" />
        {steps.map((step, index) => (
          <div key={step} data-step className={index ? 'mt-[18px]' : ''}>
            <div className={`${CARD} relative flex h-11 items-center gap-2.5 rounded-xl px-2.5`}>
              {index > 0 && (
                <span className="absolute -top-[18px] left-[21px] h-[18px] w-0.5 bg-[#dbe2f7]">
                  <span data-link className="absolute inset-0 bg-[#2259e1]" />
                </span>
              )}
              <span className="relative flex size-6 shrink-0 items-center justify-center rounded-full bg-[#eef2ff] text-[11px] font-semibold text-[#2259e1]">
                {index + 1}
                <span
                  data-tick
                  className="absolute inset-0 flex items-center justify-center rounded-full bg-[#22c55e] text-white"
                >
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
              </span>
              <span className="text-xs font-semibold text-[#1e2a78]">{step}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Scene 4: the daily review, with an expert one click away. */}
      <div data-daily className="absolute left-[278px] top-[66px] z-10 flex w-[156px] flex-col gap-3">
        <div className={`${CARD} flex flex-col gap-2.5 rounded-xl p-2.5`}>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1e2a78]">
            <ShieldCheck className="size-4 text-[#2259e1]" /> Daily review
          </span>
          <span className="flex justify-between">
            {weekdays.map((day, index) => (
              <span
                key={index}
                className="relative flex size-6 items-center justify-center rounded-full bg-[#eef2ff] text-[10px] font-semibold text-[#6b7280]"
              >
                {day}
                <span
                  data-day
                  className="absolute inset-0 flex items-center justify-center rounded-full bg-[#2259e1] text-white"
                >
                  <Check className="size-3" strokeWidth={3} />
                </span>
              </span>
            ))}
          </span>
        </div>
        <span
          data-ask
          className="flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#171717] text-xs font-semibold text-white"
        >
          <UserRound className="size-3.5" /> Ask an expert
        </span>
        <div data-expert className={`${CARD} flex items-center gap-2 rounded-xl p-2.5`}>
          <span className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-[#dbe5ff] text-[#2259e1]">
            <UserRound className="size-4" />
            <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-white bg-[#22c55e]" />
          </span>
          <span className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold leading-3 text-[#1e2a78]">Expert joined</span>
            <span className="flex gap-1">
              {[0, 1, 2].map((dot) => (
                <span key={dot} data-dot className="size-1.5 rounded-full bg-[#9aa7d6]" />
              ))}
            </span>
          </span>
        </div>
      </div>

      <svg
        data-cursor
        className="absolute left-0 top-0 z-20 drop-shadow-md"
        width="20"
        height="22"
        viewBox="0 0 20 22"
      >
        <path
          d="M3 2l14 10.5-6.3.7 3.6 6.4-3 1.6-3.5-6.5L3 19z"
          fill="#171717"
          stroke="#fff"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>

      {scenes.map(({ caption, icon: Icon }, index) => (
        <div key={caption} data-caption={index} className="absolute inset-x-0 top-[360px] flex justify-center">
          <span
            className={`${CARD} flex h-9 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[13px] font-semibold text-[#1e2a78]`}
          >
            <Icon className="size-4 text-[#2259e1]" />
            {caption}
          </span>
        </div>
      ))}
    </>
  );
}

/** Builds the loop. Only `to` and `set` are used, so seeking is exact in both directions. */
function buildTimeline(root: HTMLElement) {
  const q = gsap.utils.selector(root);
  const pages = scenes.map((_, i) => q(`[data-page="${i}"]`)[0]!);
  const within = (page: number, selector: string) => pages[page]!.querySelectorAll(selector);
  const tag = (name: string) => q(`[data-tag="${name}"]`);

  const hiddenTag = { autoAlpha: 0, scale: 0.7 };
  const shownTag = { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(1.8)' };
  const away = { autoAlpha: 0, scale: 0.9, duration: 0.18 };
  const unwritten = { scaleX: 0, transformOrigin: 'left center' };

  // Opening state: the first page in focus (blank), the second waiting.
  gsap.set(pages, { x: QUEUED.x, scale: QUEUED.scale, autoAlpha: 0, zIndex: 1 });
  gsap.set(pages[0]!, { x: 0, scale: 1, autoAlpha: 1, zIndex: 3 });
  gsap.set(pages[1]!, { autoAlpha: 1 });
  gsap.set(within(0, '[data-ink]'), unwritten);
  gsap.set(q('[data-done]'), { autoAlpha: 0, scale: 0.6 });
  gsap.set(q('[data-tag]'), hiddenTag);
  gsap.set(q('[data-risk], [data-fix]'), unwritten);
  gsap.set(q('[data-scan]'), { autoAlpha: 0, y: 0 });
  gsap.set(q('[data-signature]'), { strokeDashoffset: 1, autoAlpha: 0 });
  gsap.set(q('[data-stamp]'), { autoAlpha: 0, scale: 2.2, rotation: 14 });
  gsap.set(q('[data-ripple]'), { autoAlpha: 0 });
  gsap.set(q('[data-rail]'), { autoAlpha: 0 });
  gsap.set(q('[data-step]'), { autoAlpha: 0, x: 16 });
  gsap.set(q('[data-link]'), { scaleY: 0, transformOrigin: 'center top' });
  gsap.set(q('[data-tick], [data-day]'), { autoAlpha: 0, scale: 0.4 });
  gsap.set(q('[data-daily]'), { autoAlpha: 0, x: 16 });
  gsap.set(q('[data-ask], [data-expert]'), { autoAlpha: 0, y: 8 });
  gsap.set(q('[data-cursor]'), { autoAlpha: 0, x: 420, y: 310 });
  gsap.set(q('[data-caption]'), { autoAlpha: 0, y: 8, filter: 'blur(6px)' });
  gsap.set(q('[data-caption="0"]'), { autoAlpha: 1, y: 0, filter: 'blur(0px)' });
  gsap.set(q('[data-fill]'), { scaleX: 0, transformOrigin: 'left center' });

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });

  const scan = (page: number, at: number, sweep: number) => {
    const line = within(page, '[data-scan]');
    const down = within(page, '[data-trail="down"]');
    const up = within(page, '[data-trail="up"]');
    tl.set(line, { autoAlpha: 1 }, at)
      .set(down, { autoAlpha: 1 }, at)
      .set(up, { autoAlpha: 0 }, at)
      .to(line, { y: 306, duration: sweep, ease: 'sine.inOut' }, at)
      .set(down, { autoAlpha: 0 }, at + sweep)
      .set(up, { autoAlpha: 1 }, at + sweep)
      .to(line, { y: 0, duration: sweep, ease: 'sine.inOut' }, at + sweep)
      .to(line, { autoAlpha: 0, duration: 0.2 }, at + sweep * 2 - 0.1);
  };

  /** Check, shrink, slide over, grow: the move from scene `from` to the next one. */
  const handOff = (from: number, at: number) => {
    const next = (from + 1) % scenes.length;
    const after = (from + 2) % scenes.length;
    const done = within(from, '[data-done]');

    tl.to(done, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' }, at)
      .addLabel(`done${from}`, at + 0.4)
      .to(pages[from]!, { scale: QUEUED.scale, duration: 0.35, ease: 'power3.inOut' }, at + 0.45)
      .to(pages[from]!, { x: -150, autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, at + 0.8)
      .set(pages[next]!, { zIndex: 3 }, at + 0.8)
      .to(pages[next]!, { x: 0, duration: 0.5, ease: 'power3.inOut' }, at + 0.85)
      .set(pages[after]!, { x: QUEUED.x + 34, scale: QUEUED.scale, zIndex: 1 }, at + 1.1)
      .to(pages[after]!, { x: QUEUED.x, autoAlpha: 1, duration: 0.4 }, at + 1.1)
      .to(pages[next]!, { scale: 1, duration: 0.45, ease: 'back.out(1.2)' }, at + 1.3)
      // Off stage now, so it can be cleared for its next turn.
      .set(done, { autoAlpha: 0, scale: 0.6 }, at + 1.3)
      .to(q(`[data-caption="${from}"]`), { autoAlpha: 0, y: -8, filter: 'blur(6px)', duration: 0.25 }, at + 0.8)
      .set(q(`[data-caption="${next}"]`), { y: 8 }, at + 1.05)
      .to(q(`[data-caption="${next}"]`), { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.35 }, at + 1.1);
    return at + 1.75;
  };

  /** Make room on the right for a side panel, then bring the waiting page back. */
  const clearQueue = (page: number, at: number) =>
    tl.to(pages[page]!, { autoAlpha: 0, x: QUEUED.x + 34, duration: 0.3 }, at);
  const restoreQueue = (page: number, at: number) =>
    tl.to(pages[page]!, { autoAlpha: 1, x: QUEUED.x, duration: 0.35 }, at);

  const starts: number[] = [];

  // 1 — Draft and review with AI
  let t = 0;
  starts.push(t);
  tl.addLabel('scene0', t)
    .to(tag('drafting'), shownTag, t + 0.1)
    .to(within(0, '[data-ink]'), { scaleX: 1, duration: 0.45, stagger: 0.12 }, t + 0.3)
    .to(tag('drafting'), away, t + 1.55)
    .to(tag('reviewing'), shownTag, t + 1.65);
  scan(0, t + 1.7, 0.7);
  tl.to(within(0, '[data-risk]'), { scaleX: 1, duration: 0.35 }, t + 2.5)
    .to(tag('risk'), shownTag, t + 2.7)
    .to(tag('reviewing'), away, t + 3.1)
    .to(within(0, '[data-fix]'), { scaleX: 1, duration: 0.5, ease: 'power2.inOut' }, t + 3.5)
    .to(tag('risk'), away, t + 3.6)
    .to(tag('fixed'), shownTag, t + 3.75);
  t = handOff(0, t + 4.2);
  // The first page is gone; blank it again so it can queue up for the next loop.
  tl.set(within(0, '[data-ink], [data-risk], [data-fix]'), { scaleX: 0 }, t - 0.4)
    .set(tag('fixed'), hiddenTag, t - 0.4)
    .set(within(0, '[data-scan]'), { y: 0 }, t - 0.4);

  // 2 — Automated from creation to completion
  starts.push(t);
  tl.addLabel('scene1', t);
  clearQueue(2, t);
  tl.set(q('[data-rail]'), { autoAlpha: 1 }, t + 0.1).to(
    q('[data-step]'),
    { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.08 },
    t + 0.15,
  );
  const ticks = q('[data-tick]');
  const links = q('[data-link]');
  steps.forEach((_, i) => {
    const at = t + 0.8 + i * 0.5;
    if (i) tl.to(links[i - 1]!, { scaleY: 1, duration: 0.22, ease: 'power1.in' }, at - 0.25);
    tl.to(ticks[i]!, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, at);
  });
  tl.to(q('[data-rail]'), { autoAlpha: 0, x: 16, duration: 0.3 }, t + 2.9);
  restoreQueue(2, t + 3.05);
  t = handOff(1, t + 3.15);

  // 3 — Sign and stamp in a blink
  starts.push(t);
  tl.addLabel('scene2', t)
    .set(q('[data-signature]'), { autoAlpha: 1 }, t + 0.15)
    .to(q('[data-signature]'), { strokeDashoffset: 0, duration: 0.75, ease: 'power1.inOut' }, t + 0.15)
    .to(tag('signed'), shownTag, t + 0.85)
    .to(q('[data-stamp]'), { autoAlpha: 1, scale: 1, rotation: -6, duration: 0.28, ease: 'power4.in' }, t + 1.1)
    .to(pages[2]!, { scale: 0.965, duration: 0.07, ease: 'none' }, t + 1.38)
    .to(pages[2]!, { scale: 1, duration: 0.3, ease: 'back.out(2.5)' }, t + 1.45)
    .set(q('[data-ripple]'), { autoAlpha: 0.9, scale: 1 }, t + 1.38)
    .to(q('[data-ripple]'), { autoAlpha: 0, scale: 1.7, duration: 0.55 }, t + 1.38)
    .to(tag('stamped'), shownTag, t + 1.5);
  t = handOff(2, t + 2.3);

  // 4 — Daily compliance reviews, experts on demand
  starts.push(t);
  tl.addLabel('scene3', t);
  clearQueue(0, t);
  tl.to(q('[data-daily]'), { autoAlpha: 1, x: 0, duration: 0.35 }, t + 0.1).to(
    q('[data-day]'),
    { autoAlpha: 1, scale: 1, duration: 0.25, stagger: 0.14, ease: 'back.out(2)' },
    t + 0.45,
  );
  scan(3, t + 0.7, 0.55);
  tl.to(within(3, '[data-risk]'), { scaleX: 1, duration: 0.3 }, t + 1.75)
    .to(tag('flagged'), shownTag, t + 1.9)
    .to(q('[data-ask]'), { autoAlpha: 1, y: 0, duration: 0.3 }, t + 2.1)
    .set(q('[data-cursor]'), { autoAlpha: 1 }, t + 2.15)
    .to(q('[data-cursor]'), { x: 380, y: 172, duration: 0.6, ease: 'power2.inOut' }, t + 2.15)
    .to(q('[data-ask]'), { scale: 0.93, duration: 0.09, ease: 'none' }, t + 2.8)
    .to(q('[data-ask]'), { scale: 1, duration: 0.25, ease: 'back.out(2.5)' }, t + 2.89)
    .to(q('[data-expert]'), { autoAlpha: 1, y: 0, duration: 0.35, ease: 'back.out(1.6)' }, t + 3)
    .to(q('[data-cursor]'), { autoAlpha: 0, x: 420, y: 250, duration: 0.45 }, t + 3.15)
    .to(q('[data-dot]'), { y: -3, duration: 0.16, stagger: 0.1, yoyo: true, repeat: 1 }, t + 3.25)
    .to(within(3, '[data-fix]'), { scaleX: 1, duration: 0.5, ease: 'power2.inOut' }, t + 3.9)
    .to(tag('flagged'), away, t + 4)
    .to(tag('resolved'), shownTag, t + 4.15)
    .to(q('[data-daily]'), { autoAlpha: 0, x: 16, duration: 0.3 }, t + 4.65);
  restoreQueue(0, t + 4.8);
  t = handOff(3, t + 4.9);

  const fills = q('[data-fill]');
  starts.forEach((start, i) => {
    const end = starts[i + 1] ?? t;
    tl.to(fills[i]!, { scaleX: 1, duration: end - start, ease: 'none' }, start);
    if (i) tl.set(fills[i - 1]!, { scaleX: 0 }, start);
  });

  // Render every tween once in order so later jumps start from the right values.
  tl.progress(1, true).progress(0, true);
  return tl;
}

export function WorkflowIllustration({ compact }: { compact?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline>(null);
  const [reducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  // The art is drawn at STAGE size and scaled down to the column it shares with the hero text.
  const width = compact ? 372 : 400;
  const zoom = width / STAGE.width;

  useGSAP(
    () => {
      const tl = buildTimeline(root.current!);
      timeline.current = tl;
      // Without motion, rest on the signed and stamped page.
      if (reducedMotion) tl.seek('done2');
      else tl.timeScale(1.2).repeat(-1).play();
    },
    { scope: root },
  );

  useEffect(() => {
    if (!reducedMotion) timeline.current?.paused(paused || hovered);
  }, [paused, hovered, reducedMotion]);

  // When nothing is playing, show the scene's finished frame rather than its blank start.
  const jump = (index: number) =>
    timeline.current?.seek(reducedMotion || paused ? `done${index}` : `scene${index}`);

  return (
    <div ref={root} className="hidden shrink-0 flex-col items-center gap-2 xl:flex" style={{ width }}>
      <div
        aria-hidden="true"
        className="relative select-none"
        style={{ width, height: STAGE.height * zoom }}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <div
          className="absolute left-0 top-0 origin-top-left"
          style={{ ...STAGE, transform: `scale(${zoom})` }}
        >
          <Illustration />
        </div>
      </div>
      <div className="flex items-center gap-1">
        {scenes.map(({ caption }, index) => (
          <button
            key={caption}
            type="button"
            onClick={() => jump(index)}
            aria-label={`Show: ${caption}`}
            className="group flex h-6 w-9 items-center px-0.5"
          >
            <span className="relative h-1 w-full overflow-hidden rounded-full bg-[#2259e1]/20 group-hover:bg-[#2259e1]/35">
              <span data-fill className="absolute inset-0 bg-[#2259e1]" />
            </span>
          </button>
        ))}
        {!reducedMotion && (
          <button
            type="button"
            onClick={() => setPaused(!paused)}
            aria-label={paused ? 'Play animation' : 'Pause animation'}
            className="ml-1 flex size-6 items-center justify-center rounded-full text-[#2259e1] hover:bg-[#2259e1]/10"
          >
            {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
          </button>
        )}
      </div>
    </div>
  );
}
