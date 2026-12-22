import { useCallback, useLayoutEffect, useRef, useState } from 'react';

// The most recently mounted overlay handles Android Back, including nested photos.
const overlays = new Set<() => void>();

export function closeTopOverlay() {
  const close = Array.from(overlays).at(-1);
  if (!close) return false;
  close();
  return true;
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useAnimatedClose(onClose: () => void, durationMs = 200) {
  const [isClosing, setIsClosing] = useState(false);
  const timerRef = useRef<number | null>(null);
  const closeRef = useRef(onClose);

  useLayoutEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  const requestClose = useCallback(() => {
    if (timerRef.current !== null) return;
    if (prefersReducedMotion()) {
      closeRef.current();
      return;
    }
    setIsClosing(true);
    timerRef.current = window.setTimeout(() => closeRef.current(), durationMs);
  }, [durationMs]);

  useLayoutEffect(() => {
    overlays.add(requestClose);
    return () => {
      overlays.delete(requestClose);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [requestClose]);

  return { isClosing, requestClose };
}
