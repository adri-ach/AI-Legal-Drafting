import { useEffect, useRef, useState, type ReactNode } from "react";
import { MessageSquare, X } from "lucide-react";
import { cn, useSidebarResize } from "@business-control-ui/ui";
import { useEditorCopy } from "../../editor-i18n";
import { FormattingToolbar } from "../editor/FormattingToolbar";
import { ModuleRail, type EditorModule } from "../editor/ModuleRail";
import type { ActiveClause } from "../preview/EditableDocument";

/** Below this width the side panels keep their default size instead of being draggable. */
const DOCK_MIN_WIDTH = 1100;

interface DraftLayoutProps {
  rail: {
    active: EditorModule;
    onChange: (module: EditorModule) => void;
    badges?: Partial<Record<EditorModule, number>>;
    disabled?: EditorModule[];
    hidden?: EditorModule[];
  };
  /** The module card (editor) or the questionnaire's accordion column. */
  leftCard: ReactNode;
  /** The paper column — the editable document or the questionnaire's read-only preview. */
  main: ReactNode;
  /**
   * Comments / versions / changes. The questionnaire reserves the same column — so its paper
   * sits at the same width as the editor's and the floating Generate card never overlaps it —
   * but marks it `disabled` (greyed out, inert) since there's nothing to collaborate on yet.
   */
  rightColumn?: { label: string; content: ReactNode; disabled?: boolean };
  zoom: number;
  onZoom: (zoom: number) => void;
  toolbarActive: ActiveClause | null;
  onToolbarActivate?: () => void;
  /** The questionnaire shows the toolbar greyed out — editing only starts once the draft exists. */
  toolbarDisabled?: boolean;
  /** The "Published" status strip above the toolbar. */
  banner?: ReactNode;
  /** The "Template | My Draft" switch, at the left of the toolbar row. */
  viewSwitch?: ReactNode;
  /**
   * Replaces the rail, left card, paper and right column (the Template tab). Those stay
   * mounted, just hidden, so switching back keeps their state; the toolbar is greyed out.
   */
  override?: ReactNode;
}

/**
 * Shared workspace shell (Figma "Draft Document Editor" / "Draft Questionnaire"): the
 * formatting toolbar, the module rail with its left card, the paper in the middle, and an
 * optional resizable right column. Used by both `PreviewWorkspace` (the editor) and
 * `Questionnaire`, which only differ in what they put in the left card, the main column, and
 * whether they have a right column at all.
 */
export function DraftLayout({
  rail,
  leftCard,
  main,
  rightColumn,
  zoom,
  onZoom,
  toolbarActive,
  onToolbarActivate,
  toolbarDisabled: toolbarDisabledProp,
  banner,
  viewSwitch,
  override,
}: DraftLayoutProps) {
  const { copy: editorCopy } = useEditorCopy();
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  /** Below the dock width the right column is an overlay toggled from the toolbar. */
  const [collabOpen, setCollabOpen] = useState(false);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setContainerWidth(entry.contentRect.width),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const toolbarDisabled = toolbarDisabledProp || Boolean(override);
  const docked = containerWidth >= DOCK_MIN_WIDTH;
  const tools = useSidebarResize({
    storageKey: "bu7design-v2-modules-width-v2",
    defaultWidth: 472,
    containerWidth,
    otherWidth: 340,
    edge: "left",
    enabled: docked,
  });
  const collaboration = useSidebarResize({
    storageKey: "bu7design-v2-collaboration-card-width",
    defaultWidth: 340,
    containerWidth,
    otherWidth: tools.width,
    edge: "right",
    enabled: docked && Boolean(rightColumn),
  });

  return (
    <div className="bg-neutral-75 flex min-h-0 flex-1 flex-col">
      {banner}

      {/* With a view switch the row is three columns, so the toolbar stays centred beside it. */}
      <div
        className={cn(
          "shrink-0 items-center gap-2 px-4 py-2",
          viewSwitch
            ? "grid grid-cols-[minmax(max-content,1fr)_auto_minmax(0,1fr)]"
            : "flex justify-center",
        )}
      >
        {viewSwitch}
        <div
          aria-disabled={toolbarDisabled || undefined}
          className={cn(
            "flex min-w-0 items-center justify-center gap-2",
            toolbarDisabled && "pointer-events-none opacity-50",
          )}
        >
          <FormattingToolbar
            zoom={zoom}
            onZoom={onZoom}
            active={toolbarActive}
            onActivate={onToolbarActivate}
          />
        </div>
        {rightColumn && !docked && !override && (
          <button
            type="button"
            aria-pressed={collabOpen}
            aria-disabled={toolbarDisabled || undefined}
            onClick={() => setCollabOpen((open) => !open)}
            className={cn(
              "flex h-10 shrink-0 items-center gap-1.5 justify-self-start rounded-xl bg-white px-3 text-sm text-neutral-800 hover:bg-neutral-50",
              toolbarDisabled && "pointer-events-none opacity-50",
            )}
          >
            <MessageSquare className="size-4" />
            {editorCopy.showCollaboration}
          </button>
        )}
      </div>

      {override && (
        <div className="flex min-h-0 flex-1 flex-col">{override}</div>
      )}
      <div
        ref={containerRef}
        className={cn(
          "relative flex min-h-0 flex-1 px-2",
          override && "hidden",
        )}
      >
        <aside
          aria-label={editorCopy.modules}
          style={docked ? { width: tools.width } : undefined}
          className="flex min-h-0 w-full min-w-0 shrink-0 gap-2 p-2 lg:w-[472px]"
        >
          <ModuleRail
            active={rail.active}
            onChange={rail.onChange}
            badges={rail.badges}
            disabled={rail.disabled}
            hidden={rail.hidden}
          />
          {leftCard}
        </aside>
        {docked && (
          <div
            {...tools.handleProps}
            aria-label={editorCopy.modules}
            className="hover:bg-brand-accent focus-visible:bg-brand-accent my-2 w-1 shrink-0 cursor-col-resize rounded-full outline-none transition-colors"
          />
        )}

        <main className="flex min-w-0 flex-1 flex-col px-6 pt-2">{main}</main>

        {rightColumn &&
          (docked ? (
            <>
              <div
                {...collaboration.handleProps}
                aria-label={rightColumn.label}
                className="hover:bg-brand-accent focus-visible:bg-brand-accent my-2 w-1 shrink-0 cursor-col-resize rounded-full outline-none transition-colors"
              />
              <aside
                aria-label={rightColumn.label}
                aria-disabled={rightColumn.disabled || undefined}
                style={{ width: collaboration.width }}
                className={
                  rightColumn.disabled
                    ? "pointer-events-none flex min-h-0 shrink-0 flex-col p-2 opacity-50"
                    : "flex min-h-0 shrink-0 flex-col p-2"
                }
              >
                {rightColumn.content}
              </aside>
            </>
          ) : (
            collabOpen && (
              <aside
                aria-label={rightColumn.label}
                aria-disabled={rightColumn.disabled || undefined}
                className={cn(
                  "shadow-elevation-2 absolute bottom-2 right-2 top-2 z-20 flex w-[340px] max-w-[calc(100%-1rem)] flex-col rounded-2xl",
                  rightColumn.disabled && "pointer-events-none opacity-50",
                )}
              >
                <button
                  type="button"
                  aria-label={editorCopy.hideCollaboration}
                  onClick={() => setCollabOpen(false)}
                  className="shadow-elevation-1 absolute -left-3 -top-1 z-10 grid size-7 place-items-center rounded-full bg-white hover:bg-neutral-100"
                >
                  <X className="size-4" />
                </button>
                {rightColumn.content}
              </aside>
            )
          ))}
      </div>
    </div>
  );
}
