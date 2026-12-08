import { cn } from '@business-control-ui/ui';
import expertHelpIcon from '../../assets/expert-help.svg';
import { useFlowCopy } from '../../flow-i18n';
import { SupportLink } from '../SupportLink';

/** "Get expert help" pill shown in the top navigation of the drafting pages. */
export function ExpertHelpAction({ className }: { className?: string }) {
  const { copy } = useFlowCopy();
  return (
    <SupportLink
      label={copy.getExpertHelp}
      className={cn(
        'border-border-default h-8 gap-1.5 bg-white px-3 py-1.5 shadow-[0_1px_1px_rgba(0,0,0,0.05)]',
        className,
      )}
      icon={
        <span className="relative size-5 overflow-clip">
          <img
            src={expertHelpIcon}
            alt=""
            className="absolute inset-[4.49%_4.17%] block size-auto max-w-none"
          />
        </span>
      }
    />
  );
}
