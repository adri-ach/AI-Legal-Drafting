import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Elevation the sticky trailing column casts leftward over the columns it covers, per the table
 * design. Drawn as a gradient strip on the cell's left edge rather than a shadow: `box-shadow` is
 * not painted around the cells of a collapsed-border table (both document tables collapse theirs),
 * and a blurred `drop-shadow` bleeds above and below every cell instead of reading as one
 * vertical line.
 */
export const STICKY_COLUMN_SHADOW =
  'before:pointer-events-none before:absolute before:inset-y-0 before:-left-2 before:w-2 before:bg-[linear-gradient(to_left,rgba(0,0,0,0.08),transparent)] before:content-[""]';

/**
 * Tracks whether a horizontal scroller still hides content behind its right edge, so a sticky
 * trailing column can drop its shadow — and read as a plain column divider — once nothing is
 * scrolled underneath it.
 */
export function useStickyColumnShadow<T extends HTMLElement>() {
  const scrollRef = useRef<T>(null);
  const [showShadow, setShowShadow] = useState(false);

  const onScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setShowShadow(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const observer = new ResizeObserver(onScroll);
    observer.observe(el);
    return () => observer.disconnect();
  }, [onScroll]);

  return { scrollRef, showShadow, onScroll };
}
