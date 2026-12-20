/**
 * Every animation in the app uses these values, so it moves as one.
 * App.jsx makes `smooth` the default and follows the device's "reduce motion" setting.
 */
export const transitions = {
  smooth: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
  quick: { duration: 0.14, ease: "easeOut" },
  spring: { type: "spring", stiffness: 420, damping: 32 },
};

/** Where something comes from when it appears. Used by <Reveal from="...">. */
export const entrances = {
  fade: { opacity: 0 },
  below: { opacity: 0, y: 14 },
  left: { opacity: 0, x: -20 },
  right: { opacity: 0, x: 20 },
  small: { opacity: 0, scale: 0.8 },
};

/** Where it goes when something from that side takes its place. Used by <SwapPane from="...">. */
export const exits = {
  fade: entrances.fade,
  left: entrances.right,
  right: entrances.left,
};

export const SHOWN = { opacity: 1, x: 0, y: 0, scale: 1 };

/** For loading states: they show up a moment later, so quick loads do not flash. Style for `sx`. */
export const appearLate = { animation: "appear .2s .15s both" };

/** Delay for item `index` of a list. Capped, so long lists do not keep anyone waiting. */
export const staggerDelay = (index, step = 0.03) => Math.min(index, 8) * step;
