import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import * as Popover from '@radix-ui/react-popover';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Baseline,
  Bold,
  ChevronDown,
  Highlighter,
  Italic,
  List,
  ListOrdered,
  Minus,
  Plus,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
  ArrowUpDown,
} from 'lucide-react';
import { cn } from '@business-control-ui/ui';
import { useEditorCopy } from '../../editor-i18n';
import { applyFormat, applyInlineStyle, isFormatActive, type FormatCommand } from '../../rich-text';
import type { ClauseStyle } from '../../types';
import { FORMAT_TOOLBAR_ATTR, type ActiveClause } from '../preview/EditableDocument';

const ZOOMS = [50, 75, 90, 100, 125, 150];
const TEXT_COLORS = ['#1f1f1f', '#d92d20', '#b54708', '#027a48', '#005cff', '#6941c6'];
const HIGHLIGHTS = ['transparent', '#fff3a3', '#d1fadf', '#d1e9ff', '#fde2e1', '#ebe9fe'];
const LINE_SPACINGS = ['1.5', '2', '2.5', '3'];
const ALIGNMENTS = [
  ['justifyLeft', AlignLeft, 'alignLeft'],
  ['justifyCenter', AlignCenter, 'alignCenter'],
  ['justifyRight', AlignRight, 'alignRight'],
  ['justifyFull', AlignJustify, 'alignJustify'],
] as const;
const TOGGLES = ['bold', 'italic', 'underline', 'strikeThrough'] as const;

/** Font size at the caret, in px. */
function caretFontSize(fallback: number): number {
  const node = window.getSelection()?.anchorNode;
  const element = node instanceof HTMLElement ? node : node?.parentElement;
  if (!element) return fallback;
  return Math.round(parseFloat(window.getComputedStyle(element).fontSize)) || fallback;
}

/** Selects the whole clause when nothing is selected, so size and spacing apply to it. */
function ensureSelection(element: HTMLElement) {
  const selection = window.getSelection();
  if (selection && selection.rangeCount && !selection.getRangeAt(0).collapsed) return;
  const range = document.createRange();
  range.selectNodeContents(element);
  selection?.removeAllRanges();
  selection?.addRange(range);
}

/**
 * Formatting toolbar (Figma "Toolbar - Formatting toolbar"). Zoom always works; everything
 * else acts on the clause being edited. With `onActivate`, the controls stay enabled: using
 * one with no clause open asks for a clause and applies the command once it opens. Without
 * it (the questionnaire preview) they are disabled until a clause is clicked. Buttons keep
 * focus in the clause so the selection survives each command.
 */
export function FormattingToolbar({
  zoom,
  onZoom,
  active,
  onActivate,
}: {
  zoom: number;
  onZoom: (zoom: number) => void;
  active: ActiveClause | null;
  /** Opens a clause for editing when a control is used with none open. */
  onActivate?: () => void;
}) {
  const { copy } = useEditorCopy();
  const [states, setStates] = useState<Record<string, boolean>>({});
  const [fontSize, setFontSize] = useState(11);
  const queued = useRef<((clause: ActiveClause) => void) | null>(null);
  const disabled = !active && !onActivate;

  // Runs on the open clause, or queues until the requested clause opens.
  const withClause = (fn: (clause: ActiveClause) => void) => {
    if (active) return fn(active);
    if (!onActivate) return;
    queued.current = fn;
    onActivate();
  };

  useEffect(() => {
    if (!active || !queued.current) return;
    const fn = queued.current;
    queued.current = null;
    fn(active);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const update = () => {
      if (!active.element.contains(window.getSelection()?.anchorNode ?? null)) return;
      setStates(Object.fromEntries(TOGGLES.map((command) => [command, isFormatActive(command)])));
      setFontSize(caretFontSize(11));
    };
    update();
    document.addEventListener('selectionchange', update);
    return () => document.removeEventListener('selectionchange', update);
  }, [active]);

  const run = (command: FormatCommand, value?: string) =>
    withClause((clause) => {
      clause.element.focus();
      applyFormat(command, value);
      setStates(Object.fromEntries(TOGGLES.map((key) => [key, isFormatActive(key)])));
    });

  const inline = (property: 'font-size' | 'line-height', value: string) =>
    withClause((clause) => {
      clause.element.focus();
      ensureSelection(clause.element);
      applyInlineStyle(property, value);
      if (property === 'font-size') setFontSize(parseInt(value, 10));
    });

  const zoomIndex = ZOOMS.indexOf(zoom);
  const alignIcon = ALIGNMENTS.find(([command]) => isFormatActive(command))?.[1] ?? AlignLeft;
  const AlignIcon = active ? alignIcon : AlignLeft;

  return (
    <div
      role="toolbar"
      aria-label={copy.formatting}
      {...{ [FORMAT_TOOLBAR_ATTR]: '' }}
      className="flex max-w-full items-center overflow-x-auto rounded-xl bg-white px-2 py-1 shadow-[0_1px_2px_rgba(16,24,40,0.06)]"
    >
      <Group>
        <ToolButton label={copy.undo} disabled={disabled} onClick={() => run('undo')}>
          <Undo2 />
        </ToolButton>
        <ToolButton label={copy.redo} disabled={disabled} onClick={() => run('redo')}>
          <Redo2 />
        </ToolButton>
      </Group>
      <Group>
        <ToolButton
          label={copy.zoomOut}
          disabled={zoomIndex <= 0}
          onClick={() => onZoom(ZOOMS[Math.max(0, zoomIndex - 1)])}
        >
          <Minus />
        </ToolButton>
        <Menu
          label={copy.zoom(zoom)}
          trigger={<span className="text-xs tabular-nums">{zoom}%</span>}
        >
          {ZOOMS.map((value) => (
            <MenuOption key={value} selected={value === zoom} onSelect={() => onZoom(value)}>
              {value}%
            </MenuOption>
          ))}
        </Menu>
        <ToolButton
          label={copy.zoomIn}
          disabled={zoomIndex === ZOOMS.length - 1}
          onClick={() => onZoom(ZOOMS[Math.min(ZOOMS.length - 1, zoomIndex + 1)])}
        >
          <Plus />
        </ToolButton>
      </Group>
      <Group>
        <Menu
          label={copy.paragraphStyle}
          disabled={disabled}
          trigger={
            <span className="w-16 text-left text-sm">{copy.styles[active?.style ?? 'p']}</span>
          }
        >
          {(Object.keys(copy.styles) as ClauseStyle[]).map((style) => (
            <MenuOption
              key={style}
              selected={active?.style === style}
              onSelect={() =>
                withClause((clause) => {
                  clause.setStyle(style);
                  clause.element.focus();
                })
              }
            >
              {copy.styles[style]}
            </MenuOption>
          ))}
        </Menu>
      </Group>
      <Group>
        <ToolButton
          label={copy.decreaseFont}
          disabled={disabled || fontSize <= 8}
          onClick={() => inline('font-size', `${fontSize - 1}px`)}
        >
          <Minus />
        </ToolButton>
        <span
          aria-label={copy.fontSize}
          className={cn(
            'border-border-default grid h-7 w-10 place-items-center rounded-md border text-sm tabular-nums',
            disabled && 'text-neutral-400',
          )}
        >
          {fontSize}
        </span>
        <ToolButton
          label={copy.increaseFont}
          disabled={disabled || fontSize >= 48}
          onClick={() => inline('font-size', `${fontSize + 1}px`)}
        >
          <Plus />
        </ToolButton>
      </Group>
      <Group>
        {(
          [
            ['bold', Bold, copy.bold],
            ['italic', Italic, copy.italic],
            ['underline', Underline, copy.underline],
            ['strikeThrough', Strikethrough, copy.strikethrough],
          ] as const
        ).map(([command, Icon, label]) => (
          <ToolButton
            key={command}
            label={label}
            pressed={Boolean(active && states[command])}
            disabled={disabled}
            onClick={() => run(command)}
          >
            <Icon />
          </ToolButton>
        ))}
        <ColorMenu
          label={copy.textColor}
          pickLabel={copy.textColorPick}
          disabled={disabled}
          icon={<Baseline />}
          colors={TEXT_COLORS}
          bar="#d92d20"
          onPick={(color) => run('foreColor', color)}
        />
        <ColorMenu
          label={copy.highlight}
          pickLabel={copy.highlightPick}
          disabled={disabled}
          icon={<Highlighter />}
          colors={HIGHLIGHTS}
          bar="#facc15"
          onPick={(color) => run('hiliteColor', color)}
        />
      </Group>
      <Group>
        <Menu
          label={copy.alignment}
          disabled={disabled}
          trigger={<AlignIcon className="size-[18px]" />}
        >
          {ALIGNMENTS.map(([command, Icon, key]) => (
            <MenuOption key={command} onSelect={() => run(command)}>
              <Icon className="size-4" />
              {copy[key]}
            </MenuOption>
          ))}
        </Menu>
      </Group>
      <Group>
        <ToolButton
          label={copy.bulletList}
          disabled={disabled}
          onClick={() => run('insertUnorderedList')}
        >
          <List />
        </ToolButton>
        <ToolButton
          label={copy.numberedList}
          disabled={disabled}
          onClick={() => run('insertOrderedList')}
        >
          <ListOrdered />
        </ToolButton>
      </Group>
      <Group last>
        <Menu
          label={copy.lineSpacing}
          disabled={disabled}
          trigger={<ArrowUpDown className="size-[18px]" />}
        >
          {LINE_SPACINGS.map((value) => (
            <MenuOption key={value} onSelect={() => inline('line-height', value)}>
              {value}
            </MenuOption>
          ))}
        </Menu>
      </Group>
    </div>
  );
}

function Group({ children, last }: { children: ReactNode; last?: boolean }) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center gap-0.5 px-1.5',
        !last && 'border-border-subtle border-r',
      )}
    >
      {children}
    </div>
  );
}

const keepFocus = (event: MouseEvent) => event.preventDefault();

function ToolButton({
  label,
  disabled,
  pressed,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled}
      onMouseDown={keepFocus}
      onClick={onClick}
      className={cn(
        'grid size-7 place-items-center rounded-md text-neutral-700 hover:bg-neutral-100 disabled:text-neutral-300 disabled:hover:bg-transparent [&_svg]:size-[18px]',
        pressed && 'bg-neutral-900 text-white hover:bg-neutral-800',
      )}
    >
      {children}
    </button>
  );
}

function Menu({
  label,
  trigger,
  disabled,
  children,
}: {
  label: string;
  trigger: ReactNode;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={label}
        title={label}
        disabled={disabled}
        onMouseDown={keepFocus}
        className="flex h-8 items-center gap-1 rounded-md px-2 text-neutral-700 hover:bg-neutral-100 disabled:text-neutral-300 disabled:hover:bg-transparent"
      >
        {trigger}
        <ChevronDown aria-hidden="true" className="size-3.5" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          {...{ [FORMAT_TOOLBAR_ATTR]: '' }}
          className="shadow-elevation-2 border-border-default z-50 flex min-w-36 flex-col rounded-xl border bg-white p-1.5 text-sm"
        >
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function MenuOption({
  selected,
  onSelect,
  children,
}: {
  selected?: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <Popover.Close asChild>
      <button
        type="button"
        onMouseDown={keepFocus}
        onClick={onSelect}
        className={cn(
          'flex items-center gap-2 rounded-lg px-3 py-1.5 text-left hover:bg-neutral-100',
          selected && 'font-medium text-neutral-900',
        )}
      >
        {children}
      </button>
    </Popover.Close>
  );
}

function ColorMenu({
  label,
  pickLabel,
  disabled,
  icon,
  colors,
  bar,
  onPick,
}: {
  label: string;
  pickLabel: string;
  disabled: boolean;
  icon: ReactNode;
  colors: string[];
  bar: string;
  onPick: (color: string) => void;
}) {
  const [last, setLast] = useState(bar);
  return (
    <div className="flex items-center">
      <ToolButton label={label} disabled={disabled} onClick={() => onPick(last)}>
        <span className="flex flex-col items-center">
          {icon}
          <span
            aria-hidden="true"
            className="-mt-0.5 h-1 w-4 rounded-sm"
            style={{ background: disabled ? '#d0d5dd' : last }}
          />
        </span>
      </ToolButton>
      <Popover.Root>
        <Popover.Trigger
          aria-label={pickLabel}
          title={pickLabel}
          disabled={disabled}
          onMouseDown={keepFocus}
          className="grid h-8 w-4 place-items-center rounded-md text-neutral-700 hover:bg-neutral-100 disabled:text-neutral-300"
        >
          <ChevronDown aria-hidden="true" className="size-3.5" />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            sideOffset={6}
            onOpenAutoFocus={(event) => event.preventDefault()}
            onCloseAutoFocus={(event) => event.preventDefault()}
            {...{ [FORMAT_TOOLBAR_ATTR]: '' }}
            className="shadow-elevation-2 border-border-default z-50 grid grid-cols-6 gap-1.5 rounded-xl border bg-white p-2"
          >
            {colors.map((color) => (
              <Popover.Close asChild key={color}>
                <button
                  type="button"
                  aria-label={color}
                  onMouseDown={keepFocus}
                  onClick={() => {
                    setLast(color);
                    onPick(color);
                  }}
                  className="border-border-default size-6 rounded-md border"
                  style={{
                    background:
                      color === 'transparent'
                        ? 'linear-gradient(135deg, white 45%, #d92d20 45% 55%, white 55%)'
                        : color,
                  }}
                />
              </Popover.Close>
            ))}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
