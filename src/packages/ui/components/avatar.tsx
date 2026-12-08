import { forwardRef } from 'react';
import { cn } from '../lib/cn';

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Image URL. When provided and truthy, the image is displayed. */
  src?: string | null;
  /** Alt text for the image. */
  alt?: string;
  /** Text to show when no image is available (e.g. initials "JD"). */
  fallback?: string;
  /** Size preset: sm (24px), md (32px), lg (40px). */
  size?: 'sm' | 'md' | 'lg';
  /** Shape preset. */
  shape?: 'square' | 'rounded' | 'circle';
  /** Tailwind text color class for the fallback text. */
  textColorClass?: string;
}

const sizeClasses: Record<string, string> = {
  sm: 'size-6 text-[10px]',
  md: 'size-8 text-[13px]',
  lg: 'size-10 text-sm',
};

const shapeClasses: Record<string, string> = {
  square: 'rounded-lg',
  rounded: 'rounded',
  circle: 'rounded-full',
};

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      src,
      alt,
      fallback,
      size = 'md',
      shape = 'circle',
      textColorClass = 'text-info-700',
      className,
      ...props
    },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          'inline-flex shrink-0 items-center justify-center overflow-hidden',
          sizeClasses[size],
          shapeClasses[shape],
          src ? 'bg-neutral-100' : 'bg-neutral-50',
          !src && textColorClass,
          !src && 'font-medium',
          className,
        )}
        {...props}
      >
        {src ? <img src={src} alt={alt} className="size-full object-cover" /> : fallback}
      </div>
    );
  },
);
Avatar.displayName = 'Avatar';
