import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { RefObject } from "react";

export interface UseVirtualListOptions {
  itemCount: number;
  itemHeight: number;
  overscan?: number;
}

export interface UseVirtualListResult {
  containerRef: RefObject<HTMLDivElement | null>;
  totalHeight: number;
  startIndex: number;
  endIndex: number;
  offsetTop: number;
  scrollToTop: () => void;
  handleScroll: () => void;
}

export function useVirtualList({
  itemCount,
  itemHeight,
  overscan = 6,
}: UseVirtualListOptions): UseVirtualListResult {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rafIdRef = useRef<number | null>(null);

  const [firstVisibleIndex, setFirstVisibleIndex] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);

  const totalHeight = itemCount * itemHeight;
  const maxScrollTop = Math.max(0, totalHeight - viewportHeight);
  const maxFirstVisible =
    itemHeight > 0 ? Math.floor(maxScrollTop / itemHeight) : 0;

  // Clamp during render so shrinking lists never produce out-of-bounds slices.
  const safeFirstVisible = Math.min(Math.max(0, firstVisibleIndex), maxFirstVisible);
  const visibleCount =
    viewportHeight > 0 && itemHeight > 0
      ? Math.ceil(viewportHeight / itemHeight) + 1
      : 0;

  const startIndex =
    itemCount === 0 ? 0 : Math.max(0, safeFirstVisible - overscan);
  const endIndex =
    itemCount === 0
      ? 0
      : Math.min(itemCount, safeFirstVisible + visibleCount + overscan);
  const offsetTop = itemCount === 0 ? 0 : startIndex * itemHeight;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver(() => {
      const nextHeight = el.clientHeight;
      setViewportHeight((prev) => (prev === nextHeight ? prev : nextHeight));
    });

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (el.scrollTop > maxScrollTop) {
      el.scrollTop = maxScrollTop;
    }
  }, [maxScrollTop]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  const handleScroll = useCallback(() => {
    if (rafIdRef.current !== null) return;

    rafIdRef.current = requestAnimationFrame(() => {
      rafIdRef.current = null;
      const el = containerRef.current;
      if (!el || itemHeight <= 0) return;

      const nextIndex = Math.max(0, Math.floor(el.scrollTop / itemHeight));
      setFirstVisibleIndex((prev) => (prev === nextIndex ? prev : nextIndex));
    });
  }, [itemHeight]);

  const scrollToTop = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    const el = containerRef.current;
    if (el) {
      el.scrollTop = 0;
    }
    setFirstVisibleIndex(0);
  }, []);

  return {
    containerRef,
    totalHeight,
    startIndex,
    endIndex,
    offsetTop,
    scrollToTop,
    handleScroll,
  };
}
