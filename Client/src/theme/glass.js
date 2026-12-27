/**
 * The glass look: a framed app with see-through panels, light edges and one bright colour for
 * buttons. Each part is a set of styles, used in sx as `(theme) => theme.glass.rail`.
 * Radii are strings in px: `borderRadius: 14` in sx would be 14 times the theme's radius.
 */
const mix = (color, percent) =>
  `color-mix(in srgb, ${color} ${percent}%, transparent)`;

const blur = (radius) => ({
  backdropFilter: `blur(${radius}px) saturate(1.4)`,
  WebkitBackdropFilter: `blur(${radius}px) saturate(1.4)`,
});

const DESKTOP = "@media (min-width: 900px)"; // breakpoint "md"

const createGlass = (t) => {
  const isDark = t.mode === "dark";
  const edge = `inset 0 0 0 1px ${t.edge}`;
  const lift = `0 4px 14px ${t.shadow(0.1)}`;
  const line = mix(isDark ? t.accent : t.muted, isDark ? 40 : 75);
  const [top, middle, bottom] = isDark
    ? [0.17, 0.05, 0.11]
    : [0.72, 0.34, 0.62];
  const shine = `linear-gradient(170deg, rgba(255,255,255,${top}), rgba(255,255,255,${middle}) 45%, rgba(255,255,255,${bottom}))`;
  const [s1, s2, s3, s4] = t.sheen;
  const sheen = {
    background: `linear-gradient(100deg, ${s1}, ${s2} 42%, ${s3} 68%, ${s4})`,
    boxShadow: `${edge}, ${lift}`,
  };
  const [r1, r2, r3, r4, r5] = t.rim;
  const rim = `linear-gradient(100deg, ${r1}, ${r2} 45%, ${r3} 66%, ${r4} 82%, ${r5})`;
  const rail = `linear-gradient(${t.rail.join(", ")})`;
  const card = { background: t.field, boxShadow: edge };
  const button = {
    background: t.fill[0],
    color: t.onFill,
    boxShadow: `0 6px 16px ${mix(t.fill[0], 34)}`,
    "&:hover": { background: t.fill[0], filter: "brightness(1.05)" },
  };
  // A box with the shiny edge
  const frame = {
    border: "4px solid transparent",
    borderRadius: "28px",
    background: `${t.frameLayers}, ${rim} border-box`,
    boxShadow: `0 24px 60px ${t.shadow(0.2)}`,
  };

  return {
    // Around the app: a tinted page and a frame. Phones use the full screen.
    page: { [DESKTOP]: { p: "8px", background: t.pageBackground } },
    appFrame: { [DESKTOP]: frame },
    frame,

    // Navigation
    rail: { background: rail },
    capsule: {
      borderRadius: "20px",
      background: shine,
      boxShadow: `${edge}, ${lift}`,
    },
    tabs: { borderRadius: "20px", ...sheen },

    // Panes
    aside: { background: isDark ? mix(t.panel, 45) : mix(t.rail[0], 30) },
    name: { borderRadius: "16px", ...sheen },
    icon: { borderRadius: "24px", ...sheen },
    strip: { borderRadius: "14px", ...card, ...blur(18) },
    showcase: {
      borderRadius: "20px",
      background: `${shine}, ${rail}`,
      boxShadow: edge,
    },

    // Messages
    bubbleIn: {
      background: mix(t.inBubble, isDark ? 88 : 80), // solid enough to hide wallpaper lines
      border: `1px solid ${line}`,
    },
    composer: {
      borderRadius: "18px",
      background: t.active,
      border: `1px solid ${line}`,
      transition: "border-color .2s, box-shadow .2s",
      ...blur(18),
      "&:focus-within": {
        borderColor: t.accent,
        boxShadow: `0 0 0 3px ${t.accentSoft}`,
      },
    },

    button,

    // Over the page: dialogs, menus, toasts. Clear enough to see the blur, solid enough to read.
    float: {
      background: mix(t.panel, isDark ? 84 : 80),
      border: `1px solid ${t.edge}`,
      boxShadow: `0 18px 48px ${t.shadow(0.22)}`,
      ...blur(24),
    },
    backdrop: {
      background: mix(isDark ? "#000000" : t.muted, isDark ? 46 : 26),
      ...blur(5),
    },

    row: {
      ...card,
      borderRadius: "16px",
      padding: "10px 12px",
      "&:hover": { backgroundColor: t.active },
      "&.Mui-selected, &.Mui-selected:hover": {
        backgroundColor: t.active,
        boxShadow: `inset 0 0 0 1.5px ${t.bubbleLine}, ${lift}`,
      },
    },
  };
};

export default createGlass;
