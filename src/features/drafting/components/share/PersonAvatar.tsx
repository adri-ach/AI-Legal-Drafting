import { Mail } from 'lucide-react';
import { cn } from '@business-control-ui/ui';

const SIZES = {
  sm: 'size-6 text-2xs',
  md: 'size-8 text-xs',
  lg: 'size-10 text-sm',
};

interface PersonAvatarProps {
  name: string;
  /** Someone outside the company: we only know an email, so show a mail icon, not an initial. */
  external?: boolean;
  size?: keyof typeof SIZES;
}

export function PersonAvatar({ name, external = false, size = 'lg' }: PersonAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center rounded-full font-medium',
        SIZES[size],
        external ? 'bg-neutral-150 text-neutral-600' : 'bg-brand-700 text-white',
      )}
    >
      {external ? <Mail className="size-1/2" /> : name.charAt(0).toUpperCase()}
    </span>
  );
}
