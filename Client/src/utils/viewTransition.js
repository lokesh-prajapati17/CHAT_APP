import { flushSync } from "react-dom";

/**
 * Runs `update` (a state change) and lets the browser cross-fade the page to
 * the result. Used for theme changes, which repaint everything at once.
 * Resolves once `update` has run; just runs it where fading is not available.
 */
export const withViewTransition = (update) => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || document.hidden || reduceMotion) {
    update();
    return Promise.resolve();
  }
  const transition = document.startViewTransition(() => flushSync(update));
  transition.ready.catch(() => {}); // a newer change took over
  return transition.updateCallbackDone;
};
