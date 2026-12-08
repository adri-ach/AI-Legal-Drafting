import * as VisuallyHiddenPrimitive from '@radix-ui/react-visually-hidden';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';

export type VisuallyHiddenProps = ComponentPropsWithoutRef<typeof VisuallyHiddenPrimitive.Root>;

export const VisuallyHidden = forwardRef<
  React.ComponentRef<typeof VisuallyHiddenPrimitive.Root>,
  VisuallyHiddenProps
>((props, ref) => {
  return <VisuallyHiddenPrimitive.Root ref={ref} {...props} />;
});
VisuallyHidden.displayName = 'VisuallyHidden';
