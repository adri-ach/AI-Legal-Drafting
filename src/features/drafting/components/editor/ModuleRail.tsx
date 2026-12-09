import type { KeyboardEvent, ReactNode } from "react";
import { cn } from "@business-control-ui/ui";
import { useEditorCopy } from "../../editor-i18n";
import { sideCard, sideCardTitle } from "../workspace/styles";
import { MODULE_ICONS, type EditorModule } from "./module-icons";

export type { EditorModule };

const ORDER: EditorModule[] = [
  "emeterai",
  "esign",
  "assistant",
  "review",
  "questionnaire",
  "tools",
];

/** Left rail (Figma "Sidebar Group", plus a label under each icon): swaps the module card beside it. */
export function ModuleRail({
  active,
  onChange,
  badges,
  disabled,
  hidden,
}: {
  active: EditorModule;
  onChange: (module: EditorModule) => void;
  /** Small counters, e.g. pending review suggestions. */
  badges?: Partial<Record<EditorModule, number>>;
  /** Modules shown but not selectable yet, e.g. before the draft is generated. */
  disabled?: EditorModule[];
  /** Modules left out of the rail, e.g. Questionnaire on a published document. */
  hidden?: EditorModule[];
}) {
  const { copy } = useEditorCopy();
  const visible = ORDER.filter((module) => !hidden?.includes(module));
  const enabled = visible.filter((module) => !disabled?.includes(module));

  const onKeyDown = (event: KeyboardEvent) => {
    const step =
      event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next =
      enabled[
        (enabled.indexOf(active) + step + enabled.length) % enabled.length
      ];
    onChange(next);
    document.getElementById(`module-tab-${next}`)?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={copy.modules}
      aria-orientation="vertical"
      onKeyDown={onKeyDown}
      className="flex w-20 shrink-0 flex-col gap-1 self-start rounded-lg bg-white p-1.5"
    >
      {visible.map((module) => {
        const selected = active === module;
        const badge = badges?.[module];
        const label = copy[module];
        const off = disabled?.includes(module);
        return (
          <button
            key={module}
            id={`module-tab-${module}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls="module-card"
            aria-label={label}
            tabIndex={selected ? 0 : -1}
            disabled={off}
            onClick={() => onChange(module)}
            className={cn(
              "relative flex w-full flex-col items-center gap-1 rounded-sm py-2 transition-colors",
              selected ? "bg-progress-50" : "hover:bg-neutral-100",
              off && "cursor-not-allowed opacity-40 hover:bg-transparent",
            )}
          >
            <img src={MODULE_ICONS[module]} alt="" width={24} height={24} />
            <span
              className={cn(
                "text-center text-[10px] leading-3",
                selected ? "text-link font-medium" : "text-neutral-700",
              )}
            >
              {label}
            </span>
            {badge ? (
              <span className="bg-warning-500 absolute right-2 top-1 grid min-w-4 place-items-center rounded-full px-1 text-[10px] font-medium text-white">
                {badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

/** Shell every module renders in: icon and title, optional subtitle, then the body. */
export function ModuleCard({
  module,
  icon,
  title,
  subtitle,
  fill,
  bodyClassName,
  children,
}: {
  module: EditorModule;
  /** 16px glyph in the header chip; not always the rail icon (e-Sign draws a pen). */
  icon: string;
  title: string;
  subtitle?: ReactNode;
  /** Chat and review fill the column height and scroll inside; others size to content. */
  fill?: boolean;
  /** Overrides the default body padding, e.g. Tools uses the wider Figma inset. */
  bodyClassName?: string;
  children: ReactNode;
}) {
  return (
    <section
      id="module-card"
      role="tabpanel"
      aria-labelledby={`module-tab-${module}`}
      className={cn(
        sideCard,
        "flex min-w-0 flex-1 flex-col overflow-clip",
        fill ? "min-h-0 self-stretch" : "self-start",
      )}
    >
      <header className="flex flex-col gap-1 px-[18px] py-3">
        <div className="flex items-center gap-3">
          <span className="rounded-xs grid size-6 shrink-0 place-items-center bg-neutral-100">
            <img src={icon} alt="" width={16} height={16} />
          </span>
          <h2 className={sideCardTitle}>{title}</h2>
        </div>
        {subtitle && (
          <div className="pl-9 text-xs leading-[1.6] text-neutral-600">
            {subtitle}
          </div>
        )}
      </header>
      <div
        className={cn(
          fill
            ? "flex min-h-0 flex-1 flex-col"
            : (bodyClassName ?? "px-[18px] pb-4"),
        )}
      >
        {children}
      </div>
    </section>
  );
}
