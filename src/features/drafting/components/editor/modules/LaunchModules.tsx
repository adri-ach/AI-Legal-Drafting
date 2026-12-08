import { Link } from '@tanstack/react-router';
import drawIcon from '../../../assets/editor-rail/draw.svg';
import { useEmeteraiStatus } from '../../../billing';
import { useEditorCopy } from '../../../editor-i18n';
import { MODULE_ICONS } from '../module-icons';
import { ModuleCard } from '../ModuleRail';

/** Tall outlined action from the Figma module card ("02 Button Outlined"). */
function LaunchButton({
  icon,
  label,
  disabled,
  onClick,
}: {
  icon: string;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex h-14 w-full items-center justify-center gap-2.5 rounded-full border border-neutral-900 text-lg font-medium text-neutral-900 hover:bg-neutral-50 disabled:border-neutral-300 disabled:text-neutral-400 disabled:hover:bg-transparent"
    >
      <img src={icon} alt="" width={24} height={24} />
      {label}
    </button>
  );
}

function Notes({ title, notes }: { title: string; notes: string[] }) {
  return (
    <div className="flex flex-col pt-6 text-xs leading-[18px] text-neutral-600">
      <p className="font-bold">{title}</p>
      <ul className="list-disc pl-[18px]">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </div>
  );
}

/** Credits left, linking to the mock billing page — the subtitle both launch cards share. */
function CreditsLink({ label }: { label: string }) {
  return (
    <Link to="/settings/billing" className="text-link text-sm underline">
      {label}
    </Link>
  );
}

/**
 * e-Meterai card: credits left and "Place e-Meterai", which publishes the draft if needed and
 * opens the stamp page. With no credit left it points to billing to top up first.
 */
export function EmeteraiModule({
  published,
  onLaunch,
}: {
  published: boolean;
  onLaunch: () => void;
}) {
  const { copy } = useEditorCopy();
  const { credits } = useEmeteraiStatus();
  return (
    <ModuleCard
      module="emeterai"
      icon={MODULE_ICONS.emeterai}
      title={copy.addEmeterai}
      subtitle={<CreditsLink label={copy.credits(credits)} />}
    >
      <div className="flex flex-col gap-3 pt-2">
        <LaunchButton icon={MODULE_ICONS.emeterai} label={copy.placeEmeterai} onClick={onLaunch} />
        {credits === 0 && (
          <p className="bg-warning-50 text-warning-700 rounded-lg px-3 py-2 text-xs leading-5">
            {copy.noCredits}{' '}
            <Link to="/settings/billing" className="font-medium underline">
              {copy.topUp}
            </Link>
          </p>
        )}
        {!published && <p className="text-xs text-neutral-500">{copy.publishFirst}</p>}
      </div>
      <Notes title={copy.notes} notes={copy.emeteraiNotes} />
    </ModuleCard>
  );
}

/** e-Sign card: publishes the draft if needed, then opens the sign page. */
export function EsignModule({ published, onLaunch }: { published: boolean; onLaunch: () => void }) {
  const { copy } = useEditorCopy();
  const { credits } = useEmeteraiStatus();
  return (
    <ModuleCard
      module="esign"
      icon={drawIcon}
      title={copy.addEsign}
      subtitle={<CreditsLink label={copy.credits(credits)} />}
    >
      <div className="flex flex-col gap-3 pt-2">
        <LaunchButton icon={drawIcon} label={copy.placeEsign} onClick={onLaunch} />
        {!published && <p className="text-xs text-neutral-500">{copy.publishFirst}</p>}
      </div>
      <Notes title={copy.notes} notes={copy.esignNotes} />
    </ModuleCard>
  );
}
