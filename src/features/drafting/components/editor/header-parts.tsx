import * as Popover from '@radix-ui/react-popover';
import { Button, cn } from '@business-control-ui/ui';
import downloadIcon from '../../assets/download.svg';
import shareIcon from '../../assets/share.svg';
import { useEditorCopy } from '../../editor-i18n';
import { useShareCopy } from '../../share-i18n';
import { outlinedButton } from './header-styles';

const disabledOutlined = 'disabled:border-neutral-200 disabled:text-[#bdbdbd] disabled:opacity-100';

/** Pieces shared by the draft editor and template editor headers (Figma "Header - Editor Page"). */
export function HeaderDivider() {
  return <span aria-hidden="true" className="bg-border-default h-6 w-0.5 rounded-full" />;
}

export function ShareButton({
  onClick,
  count,
  disabled = false,
}: {
  onClick: () => void;
  count?: number;
  disabled?: boolean;
}) {
  const { copy } = useShareCopy();
  return (
    <Button
      type="button"
      variant="outline-dark"
      disabled={disabled}
      onClick={onClick}
      className={cn(outlinedButton, disabledOutlined)}
    >
      <img src={shareIcon} alt="" className={cn('block', disabled && 'opacity-40')} />
      {copy.share}
      {Boolean(count) && (
        <span className="rounded-full bg-neutral-100 px-1.5 text-[10px]">{count}</span>
      )}
    </Button>
  );
}

/** "Download" button opening a small menu of formats. */
export function DownloadMenu({
  items,
  disabled = false,
}: {
  items: ReadonlyArray<readonly [string, () => void]>;
  disabled?: boolean;
}) {
  const { copy } = useEditorCopy();
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button
          type="button"
          variant="outline-dark"
          disabled={disabled}
          className={cn(outlinedButton, disabledOutlined)}
        >
          <img src={downloadIcon} alt="" className={cn('block', disabled && 'opacity-40')} />
          {copy.download}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={6}
          className="shadow-elevation-2 border-border-default z-50 flex w-44 flex-col rounded-xl border bg-white p-1.5 text-sm"
        >
          {items.map(([label, onClick]) => (
            <Popover.Close asChild key={label}>
              <button
                type="button"
                onClick={onClick}
                className="rounded-lg px-3 py-2 text-left hover:bg-neutral-100"
              >
                {label}
              </button>
            </Popover.Close>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
