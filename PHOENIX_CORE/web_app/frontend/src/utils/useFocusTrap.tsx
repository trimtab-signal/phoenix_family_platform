import { useEffect, RefObject } from 'react';

/**
 * Lightweight focus-trap hook.
 * - Focuses first focusable element in the container when `open` becomes true.
 * - Traps Tab / Shift+Tab navigation inside the container while open.
 * - Restores focus to the previously focused element when the container is closed/cleanup.
 *
 * Inputs:
 * - containerRef: ref to the DOM element that contains the modal/dialog content
 * - open: boolean flag whether the trap should be active
 *
 * This is intentionally dependency-free and small to avoid bringing in external libraries.
 */
export default function useFocusTrap(
  containerRef: RefObject<HTMLElement | null>,
  open: boolean
) {
  useEffect(() => {
    if (!open) return;
    const container = containerRef?.current;
    if (!container) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;

    const focusableSelector =
      'a[href], area[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"]), [contenteditable]';

    const getFocusableElements = () =>
      Array.from(
        container.querySelectorAll<HTMLElement>(focusableSelector)
      ).filter(
        (el) =>
          !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length)
      );

    const focusable = getFocusableElements();
    const first = focusable[0] ?? container;
    // Focus the first element (or container fallback)
    try {
      (first as HTMLElement).focus();
    } catch (e) {
      // ignore focus errors
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const nodes = getFocusableElements();
      if (nodes.length === 0) {
        e.preventDefault();
        return;
      }

      const currentIndex = nodes.indexOf(document.activeElement as HTMLElement);

      if (e.shiftKey) {
        // Shift + Tab
        if (currentIndex === 0 || document.activeElement === container) {
          e.preventDefault();
          nodes[nodes.length - 1].focus();
        }
      } else {
        // Tab
        if (currentIndex === nodes.length - 1) {
          e.preventDefault();
          nodes[0].focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        try {
          previouslyFocused.focus();
        } catch (e) {
          // ignore
        }
      }
    };
  }, [containerRef, open]);
}
