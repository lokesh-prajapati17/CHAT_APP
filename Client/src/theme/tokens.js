/**
 * Every colour in the app comes from this file.
 * To re-theme, change a palette below or point `palettes` at another one.
 * To offer another chat colour or wallpaper, add an entry to `chatColors` or `wallpapers`.
 */
const lavenderMist = {
  name: "Lavender Mist",
  gradient: ["#F3F0F9", "#E9E3F4", "#DDD5EE"], // 135° background stops
  accent: "#5E4A9B",
  accentHover: "#4A3980",
  onAccent: "#F8F5FF",
  text: "#241D38",
  muted: "#5A5274",
  inBubble: "#FCFAFF",
  controlLine: "#7B7199", // checkbox, radio and switch outlines
};

const royalAmethyst = {
  name: "Royal Amethyst",
  gradient: ["#1C1530", "#2A1F48", "#3A2A5E"],
  accent: "#E2B8D8",
  accentHover: "#EFCFE7",
  onAccent: "#2A1734",
  text: "#F1ECFA",
  muted: "#B5A9CF",
  inBubble: "#271D41",
  controlLine: "#9C8DBD",
};

/** Text on sent bubbles; readable on every chat colour below. */
const outBubbleText = {
  light: { outText: "#241D38", outMuted: "#4A4166" },
  dark: { outText: "#F6F1FD", outMuted: "#D3C8EA" },
};

/** Sent-bubble gradients the user can pick from. The key is what gets saved. */
export const chatColors = {
  lavender: {
    label: "Lavender",
    light: ["#D3C8EC", "#C8BBE6"],
    dark: ["#43306E", "#4E397F"],
  },
  ocean: {
    label: "Ocean",
    light: ["#C5DDF5", "#B3D1F0"],
    dark: ["#1F4468", "#27527C"],
  },
  mint: {
    label: "Mint",
    light: ["#C9EBD9", "#B7E2CB"],
    dark: ["#1D4D3A", "#255C46"],
  },
  rose: {
    label: "Rose",
    light: ["#F6CFDB", "#F0BFCF"],
    dark: ["#66294A", "#763256"],
  },
  sunset: {
    label: "Sunset",
    light: ["#FBDCC0", "#F6CDA9"],
    dark: ["#66391F", "#774427"],
  },
  slate: {
    label: "Slate",
    light: ["#D5DAE3", "#C7CEDA"],
    dark: ["#37404F", "#424C5D"],
  },
};

/** Pattern colours: `line` for thin strokes, `fill` for solid shapes. */
const patternInk = {
  light: { line: "rgba(94,74,155,0.28)", fill: "rgba(94,74,155,0.10)" },
  dark: { line: "rgba(226,184,216,0.20)", fill: "rgba(226,184,216,0.07)" },
};

/** Builds both modes of a pattern from one CSS recipe. */
const pattern = (label, build) => ({
  label,
  light: build(patternInk.light),
  dark: build(patternInk.dark),
});

const dot = (color, radius, position, tile) =>
  `radial-gradient(circle, ${color} ${radius}px, transparent ${radius + 0.5}px) ${position} / ${tile}px ${tile}px`;
const ring = (color, radius) =>
  `transparent ${radius - 0.5}px, ${color} ${radius}px ${radius + 1}px, transparent ${radius + 1.5}px`;
const stripes = (angle, color, gap) =>
  `repeating-linear-gradient(${angle}deg, ${color} 0 1px, transparent 1px ${gap}px)`;
const gradient = (from, to) => `linear-gradient(160deg, ${from}, ${to})`;

/** Chat backgrounds, as CSS `background` values. The key is what gets saved. */
export const wallpapers = {
  default: { label: "Default", light: "transparent", dark: "transparent" },
  dots: pattern("Dots", ({ line }) => dot(line, 1.2, "0 0", 20)),
  polka: pattern("Polka", ({ fill }) =>
    [dot(fill, 5, "0 0", 36), dot(fill, 5, "18px 18px", 36)].join(", "),
  ),
  confetti: pattern("Confetti", ({ line, fill }) =>
    [
      dot(line, 1.5, "0 0", 44),
      dot(line, 2.5, "14px 26px", 44),
      dot(fill, 5, "30px 12px", 44),
    ].join(", "),
  ),
  rings: pattern(
    "Rings",
    ({ line }) => `radial-gradient(circle, ${ring(line, 7)}) 0 0 / 30px 30px`,
  ),
  scales: pattern(
    "Scales",
    ({ line }) =>
      `radial-gradient(circle at 50% 100%, ${ring(line, 13)}) 0 0 / 28px 15px`,
  ),
  lines: pattern("Lines", ({ line }) => stripes(0, line, 18)),
  diagonal: pattern("Diagonal", ({ line }) => stripes(45, line, 14)),
  grid: pattern("Grid", ({ fill }) =>
    [stripes(0, fill, 24), stripes(90, fill, 24)].join(", "),
  ),
  diamonds: pattern("Diamonds", ({ line }) =>
    [stripes(45, line, 20), stripes(-45, line, 20)].join(", "),
  ),
  checks: pattern(
    "Checks",
    ({ fill }) =>
      `repeating-conic-gradient(${fill} 0 25%, transparent 0 50%) 0 0 / 36px 36px`,
  ),
  zigzag: pattern("Zigzag", ({ fill }) =>
    [135, 225]
      .map(
        (angle) =>
          `linear-gradient(${angle}deg, ${fill} 25%, transparent 25%) 0 0 / 24px 24px`,
      )
      .join(", "),
  ),
  sky: {
    label: "Sky",
    light: gradient("#DCEBFA", "#C3DAF2"),
    dark: gradient("#13233A", "#1B3350"),
  },
  meadow: {
    label: "Meadow",
    light: gradient("#E0F2E4", "#C6E4D0"),
    dark: gradient("#12291F", "#1B3B2D"),
  },
  blush: {
    label: "Blush",
    light: gradient("#FBE6EC", "#F3CFDB"),
    dark: gradient("#2E1524", "#452036"),
  },
  sand: {
    label: "Sand",
    light: gradient("#F8EEDD", "#EEDDC0"),
    dark: gradient("#2A2117", "#3D3021"),
  },
};

/** Corner radius (px) of every box in the app. In sx, `borderRadius: 1` gives this value. */
export const radius = 14;

/**
 * The app's spacing scale, in sx spacing units (1 = 8px).
 * Use it in sx as `px: (theme) => theme.space.edge`.
 */
export const space = {
  row: 0.5, // between rows of a list
  item: 1, // between controls, tiles and bars
  edge: 1.5, // around panes, and between sections of a page
};

/** Shared sizes in px, available in sx as `(theme) => theme.sizes.control`. */
export const sizes = {
  rail: 64,
  sidebar: 340,
  header: 60,
  control: 44, // buttons and inputs
  navPill: { width: 56, height: 28 },
  tabMin: 64,
  avatar: { sm: 40, md: 44, lg: 112 },
  tile: { minWidth: 104, height: 64 },
  preview: 160,
};

/** Translucent layers over the gradient, shared by all palettes of a mode. */
const lightSurfaces = {
  panel: "rgba(255,255,255,0.42)",
  chatBg: "rgba(255,255,255,0.18)",
  surface: "rgba(255,255,255,0.62)",
  strong: "rgba(255,255,255,0.75)",
  hover: "rgba(255,255,255,0.50)",
  avatarBg: "rgba(255,255,255,0.70)",
  line: "rgba(36,29,56,0.10)",
  inputHover: "rgba(255,255,255,0.75)",
  inputFocus: "rgba(255,255,255,0.90)",
  inputDisabled: "rgba(255,255,255,0.30)",
  error: "#B3261E",
  onError: "#FFFFFF",
  shadow: (opacity) => `rgba(36,29,56,${opacity})`,
};

const darkSurfaces = {
  panel: "rgba(0,0,0,0.22)",
  chatBg: "rgba(0,0,0,0.12)",
  surface: "rgba(255,255,255,0.06)",
  strong: "rgba(255,255,255,0.09)",
  hover: "rgba(255,255,255,0.05)",
  avatarBg: "rgba(255,255,255,0.08)",
  line: "rgba(255,255,255,0.08)",
  inputHover: "rgba(255,255,255,0.09)",
  inputFocus: "rgba(255,255,255,0.11)",
  inputDisabled: "rgba(255,255,255,0.03)",
  error: "#FFB4AB",
  onError: "#3B0907",
  // Shadows need more weight to show on a dark background
  shadow: (opacity) => `rgba(0,0,0,${Math.min(1, opacity * 2)})`,
};

const palettes = { light: lavenderMist, dark: royalAmethyst };

/** Falls back when a saved name no longer exists. */
const pick = (options, key, fallback) =>
  Object.hasOwn(options, key) ? options[key] : options[fallback];

/** Every colour for one combination of appearance settings. `mode` is "light" or "dark". */
export const createTokens = ({ mode, chatColor, wallpaper }) => {
  const palette = palettes[mode];
  const surfaces = mode === "dark" ? darkSurfaces : lightSurfaces;
  const softAlpha = mode === "dark" ? "26" : "1F";
  return {
    mode,
    ...surfaces,
    ...palette,
    ...outBubbleText[mode],
    outBubble: pick(chatColors, chatColor, "lavender")[mode],
    wallpaper: pick(wallpapers, wallpaper, "default")[mode],
    paper: palette.inBubble, // opaque surface for menus, dialogs and popovers
    accentSoft: `${palette.accent}${softAlpha}`,
    accentLine: `${palette.accent}55`,
    errorSoft: `${surfaces.error}${softAlpha}`,
  };
};

export const backgroundGradient = (t) =>
  `linear-gradient(135deg, ${t.gradient[0]} 0%, ${t.gradient[1]} 52%, ${t.gradient[2]} 100%)`;

export const bubbleGradient = ([from, to]) =>
  `linear-gradient(135deg, ${from}, ${to})`;
