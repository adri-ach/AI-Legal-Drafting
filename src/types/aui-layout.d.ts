import type { DetailedHTMLProps, HTMLAttributes } from 'react';

// Attribute typings for the achilles-ui-shell custom element (`<aui-layout>`).
// Config props are set as DOM properties via ref (see use-aui-layout.ts); these
// attribute forms exist so TSX accepts the element. React 19 keeps the JSX
// namespace under `react`, so augment it there rather than the global `JSX`.
interface AuiLayoutAttributes extends DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> {
  'sidebar-collapsed'?: boolean;
  'hide-sidebar'?: boolean;
  'reload-after-company-switched'?: boolean;
  'reload-after-persona-changed'?: boolean;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'aui-layout': AuiLayoutAttributes;
    }
  }
}
