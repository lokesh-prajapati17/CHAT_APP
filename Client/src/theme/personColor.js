/** Hues far enough apart to tell people from each other at a glance. */
const HUES = [152, 205, 262, 330, 18, 42, 182, 232, 295, 85];

/**
 * Colours of a person or group, always the same for the same `id`, so they can be recognised
 * before their name is read. `background` and `color` are for pictures without a photo,
 * `getName(mode)` for their name on a message. All of them read at 4.5:1 or more.
 */
export const getPersonColor = (id) => {
  const hash = [...String(id)].reduce(
    (sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0,
    7,
  );
  const hue = HUES[hash % HUES.length];
  return {
    background: `hsl(${hue} 62% 80%)`,
    color: `hsl(${hue} 50% 18%)`,
    getName: (mode) =>
      mode === "dark" ? `hsl(${hue} 65% 80%)` : `hsl(${hue} 65% 27%)`,
  };
};
