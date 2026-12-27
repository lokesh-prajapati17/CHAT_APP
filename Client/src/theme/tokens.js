import { accents, themes } from "./palettes";

/**
 * Turns the appearance settings into every colour the app uses.
 * Themes and accents are in palettes.js. To offer another chat colour or
 * wallpaper, add an entry to `chatColors` or `wallpapers`.
 */

/** Sent-bubble gradients the user can pick from. The key is what gets saved. */
export const chatColors = {
  theme: { label: "Match accent" }, // same gradient as the buttons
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

/** Pattern colours: `line` for thin strokes, `fill` for solid shapes. Tinted with the accent. */
const getPatternInk = ({ mode, accent }) => ({
  line: `${accent}${mode === "dark" ? "33" : "47"}`,
  fill: `${accent}${mode === "dark" ? "12" : "1A"}`,
});

/** A wallpaper drawn from one CSS recipe. */
const pattern = (label, build) => ({ label, build });

const dot = (color, radius, position, tile) =>
  `radial-gradient(circle, ${color} ${radius}px, transparent ${radius + 0.5}px) ${position} / ${tile}px ${tile}px`;
const ring = (color, radius) =>
  `transparent ${radius - 0.5}px, ${color} ${radius}px ${radius + 1}px, transparent ${radius + 1.5}px`;
const stripes = (angle, color, gap) =>
  `repeating-linear-gradient(${angle}deg, ${color} 0 1px, transparent 1px ${gap}px)`;
const gradient = (from, to) => `linear-gradient(160deg, ${from}, ${to})`;

/** Background of pages and panes, from a theme's `gradient`. */
const baseGradient = (stops) => `linear-gradient(160deg, ${stops.join(", ")})`;

/** The conversation area: two soft lights over the theme's gradient. `scale` fits it into small samples. */
export const chatGlow = ({ glow, gradient }, scale = 1) => {
  const light = (width, height, position, color) =>
    `radial-gradient(${width * scale}px ${height * scale}px at ${position}, ${color}, transparent 70%)`;
  return [
    light(620, 460, "100% 0%", glow[0]),
    light(560, 420, "0% 100%", glow[1]),
    baseGradient(gradient),
  ].join(", ");
};

/** Chat backgrounds. Read them with `getWallpaper`. The key is what gets saved. */
export const wallpapers = {
  default: { label: "Default", build: (_ink, tokens) => chatGlow(tokens) },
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

/** Message bubbles: rounder than boxes, except for the corner that points to the sender. */
export const bubbleRadius = {
  in: "18px 18px 18px 6px",
  out: "18px 18px 6px 18px",
};

/**
 * The app's spacing scale, in sx spacing units (1 = 8px).
 * Use it in sx as `px: (theme) => theme.space.edge`.
 */
export const space = {
  row: 0.5, // between rows of a list
  item: 1, // between controls, tiles and bars
  edge: 1.5, // around panes, and between sections of a page
  page: 3, // inside full pages
};

/** Shared sizes in px, available in sx as `(theme) => theme.sizes.control`. */
export const sizes = {
  rail: 64,
  sidebar: 340,
  panel: 360, // contact info
  livePreview: 400,
  header: 60,
  control: 44, // buttons and inputs
  navPill: { width: 56, height: 28 },
  tabMin: 64,
  avatar: { sm: 40, md: 44, form: 64, lg: 112 },
  tile: { minWidth: 104, height: 64 },
  themeSwatch: 84,
  preview: 480,
};

/** Colours that are the same in every theme of a mode. */
const lightSurfaces = {
  line: "rgba(16,16,24,0.08)",
  error: "#B3261E",
  onError: "#FFFFFF",
  success: "#1E7A46",
  warning: "#9A5B00",
  inBubbleShadow:
    "0 1px 2px rgba(16,16,24,0.06), 0 0 0 1px rgba(16,16,24,0.04)",
  shadow: (opacity) => `rgba(16,16,24,${opacity})`,
};

const darkSurfaces = {
  line: "rgba(255,255,255,0.07)",
  error: "#FFB4AB",
  onError: "#3B0907",
  success: "#8BDDA9",
  warning: "#FFCC80",
  inBubbleShadow: "none",
  // Shadows need more weight to show on a dark background
  shadow: (opacity) => `rgba(0,0,0,${Math.min(1, opacity * 2)})`,
};

/** Relative luminance of a #RRGGBB colour (WCAG). */
const luminance = (hex) => {
  const [r, g, b] = hex
    .match(/\w\w/g)
    .map((pair) => Number.parseInt(pair, 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

/** Greens for read ticks, most liked first; lighter and darker ones follow for bubbles they would fade into. */
const READ_TICK_GREENS = [
  "#22C55E", "#16A34A", "#4ADE80", "#15803D", "#86EFAC",
  "#166534", "#BBF7D0", "#14532D", "#DCFCE7", "#052E16",
];

/**
 * The first green that stands out on both ends of the sent-bubble gradient (3:1, the WCAG minimum
 * for icons), or the one that stands out most. So every theme and chat colour gets its own.
 */
const getReadTick = (bubble) => {
  const worst = (green) => Math.min(...bubble.map((stop) => contrast(green, stop)));
  return (
    READ_TICK_GREENS.find((green) => worst(green) >= 3) ??
    READ_TICK_GREENS.reduce((best, green) => (worst(green) > worst(best) ? green : best))
  );
};

/** Text on the fixed chat colours. "Match accent" brings its own. */
const chatColorText = {
  light: { outText: "#17171D", outMuted: "#3F3F4A" },
  dark: { outText: "#F5F5F7", outMuted: "#DADADF" },
};

const CHOICES = {
  theme: themes,
  accent: accents,
  chatColor: chatColors,
  wallpaper: wallpapers,
};

/** Replaces saved names that no longer exist with those of `defaults`. */
export const keepKnownChoices = (appearance, defaults) => {
  const known = { ...appearance };
  for (const [field, options] of Object.entries(CHOICES)) {
    if (!Object.hasOwn(options, known[field])) known[field] = defaults[field];
  }
  return known;
};

/** CSS `background` of a wallpaper. */
export const getWallpaper = (key, tokens) =>
  wallpapers[key].build?.(getPatternInk(tokens), tokens) ??
  wallpapers[key][tokens.mode];

/** Every colour for one combination of appearance settings. `mode` is "light" or "dark". */
export const createTokens = ({ mode, theme, accent, chatColor, wallpaper }) => {
  const isDark = mode === "dark";
  const surfaces = isDark ? darkSurfaces : lightSurfaces;
  const palette = { ...themes[theme][mode], ...accents[accent][mode] };
  const chosenBubble = chatColors[chatColor][mode];
  const outBubble = chosenBubble ?? palette.fill;
  const softAlpha = isDark ? "26" : "1F";
  return {
    mode,
    ...surfaces,
    ...palette,
    bg: palette.gradient[0],
    base: baseGradient(palette.gradient),
    bar: `color-mix(in srgb, ${palette.panel} 70%, transparent)`, // headers and bars over `base`
    surface: isDark ? palette.field : palette.panel, // cards, tiles and chips
    paper: palette.inBubble, // menus, dialogs and popovers
    outBubble,
    readTick: getReadTick(outBubble), // read ticks on sent messages
    ...(chosenBubble
      ? chatColorText[mode]
      : { outText: palette.onFill, outMuted: palette.onFillMuted }),
    wallpaper: getWallpaper(wallpaper, { ...palette, mode }),
    accentSoft: `${palette.accent}${softAlpha}`,
    accentLine: `${palette.accent}55`,
    errorSoft: `${surfaces.error}${softAlpha}`,
  };
};

/** Gradient of sent messages and main buttons, from two colours. */
export const fillGradient = ([from, to]) =>
  `linear-gradient(135deg, ${from}, ${to})`;
