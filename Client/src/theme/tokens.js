import { accents, themes } from "./palettes";

/**
 * Turns the appearance settings into every colour the app uses.
 * Themes and accents are in palettes.js. To offer another chat colour or
 * wallpaper, add an entry to `chatColors` or `wallpapers`.
 */

/**
 * Sent-bubble gradients the user can pick from. The key is what gets saved.
 * Dark versions are deep enough for white text, light versions soft enough for dark text;
 * the exact text colours are worked out in `getChatColorText`.
 */
export const chatColors = {
  theme: { label: "Match accent" }, // same gradient as the buttons
  lavender: {
    label: "Lavender",
    light: ["#E3D9FF", "#CEC2FA"],
    dark: ["#5B3CC4", "#7346D9"],
  },
  ocean: {
    label: "Ocean",
    light: ["#D2E6FC", "#B8D4F7"],
    dark: ["#1E5FA8", "#2563EB"],
  },
  mint: {
    label: "Mint",
    light: ["#D0F0E0", "#B2E3CD"],
    dark: ["#0F766E", "#047857"],
  },
  rose: {
    label: "Rose",
    light: ["#FBD5E2", "#F4BDD1"],
    dark: ["#BE185D", "#9D174D"],
  },
  sunset: {
    label: "Sunset",
    light: ["#FFE0C4", "#FAC6A8"],
    dark: ["#C2410C", "#B4234A"],
  },
  aurora: {
    label: "Aurora",
    light: ["#E5D6FF", "#F7CDE9"],
    dark: ["#6D28D9", "#B5179E"],
  },
  lagoon: {
    label: "Lagoon",
    light: ["#C9EFF1", "#C4D8FA"],
    dark: ["#0E7490", "#1D4ED8"],
  },
  forest: {
    label: "Forest",
    light: ["#D4ECCA", "#BEE1C6"],
    dark: ["#166534", "#3F6212"],
  },
  slate: {
    label: "Slate",
    light: ["#DDE2EB", "#C9D0DC"],
    dark: ["#3F4A5C", "#56627A"],
  },
};

/** Pattern colours: `line` for thin strokes, `fill` for solid shapes. Tinted with the accent. */
const getPatternInk = ({ mode, accent }) => {
  if (mode === "dark") return { line: `${accent}33`, fill: `${accent}12` };
  // A near-black accent (Mono) reads far stronger than a coloured one at the same alpha
  const isNearBlack = luminance(accent) < 0.02;
  return {
    line: `${accent}${isNearBlack ? "24" : "47"}`,
    fill: `${accent}${isNearBlack ? "0F" : "1A"}`,
  };
};

/** A wallpaper drawn from one CSS recipe, laid over the theme's aurora. */
const pattern = (label, build) => ({ label, build });

const dot = (color, radius, position, tile) =>
  `radial-gradient(circle, ${color} ${radius}px, transparent ${radius + 0.5}px) ${position} / ${tile}px ${tile}px`;
const ring = (color, radius) =>
  `transparent ${radius - 0.5}px, ${color} ${radius}px ${radius + 1}px, transparent ${radius + 1.5}px`;
const stripes = (angle, color, gap) =>
  `repeating-linear-gradient(${angle}deg, ${color} 0 1px, transparent 1px ${gap}px)`;

/** Background of pages and panes, from a theme's `gradient`. */
const baseGradient = (stops) => `linear-gradient(160deg, ${stops.join(", ")})`;

/** Fine film grain, light on dark and dark on light, so large gradients look rich instead of flat. */
const grainTile = (mode) => {
  const [ink, alpha] = mode === "dark" ? [1, 0.07] : [0, 0.045];
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'>" +
    "<filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/>" +
    `<feColorMatrix values='0 0 0 0 ${ink} 0 0 0 0 ${ink} 0 0 0 0 ${ink} 0 0 0 ${alpha} 0'/></filter>` +
    "<rect width='100%' height='100%' filter='url(#g)'/></svg>";
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 0 0 / 180px 180px`;
};

/** A soft light: an ellipse of `color`, sized in % of the box, fading out from `position`. */
const light = (width, height, position, color) =>
  `radial-gradient(${width}% ${height}% at ${position}, ${color}, transparent 72%)`;

/** Where the three lights of an aurora sit, and how far they reach. */
export const AURORA_LIGHTS = [
  { width: 85, height: 95, position: "100% 0%" },
  { width: 80, height: 90, position: "0% 100%" },
  { width: 55, height: 60, position: "12% 8%" },
];

/**
 * The app's background: three soft lights and a fine grain over the theme's gradient.
 * `fixed` pins it to the window, so side-by-side panes share one continuous canvas.
 * The lights are sized in %, so the same look fits a phone, a wide screen or a small sample.
 */
export const aurora = ({ mode, glow, gradient }, { fixed = false } = {}) => {
  const layers = [
    grainTile(mode),
    ...AURORA_LIGHTS.map(({ width, height, position }, i) =>
      light(width, height, position, glow[i]),
    ),
    baseGradient(gradient),
  ];
  return layers.map((layer) => (fixed ? `${layer} fixed` : layer)).join(", ");
};

/** A ready-made scene: its own gradient and lights, with the same grain as the aurora. */
const scene = (label, looks) => ({
  label,
  ...Object.fromEntries(
    Object.entries(looks).map(([mode, { gradient, glow }]) => [
      mode,
      aurora({ mode, glow, gradient }),
    ]),
  ),
});

/**
 * Chat backgrounds. Read them with `getWallpaper`. The key is what gets saved.
 * "default" and the patterns are see-through, so the theme's aurora shows behind them.
 */
export const wallpapers = {
  default: { label: "Aurora", build: () => "transparent" },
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
  nebula: scene("Nebula", {
    light: { gradient: ["#F1ECFE", "#E9E4FC", "#E6EAFB"], glow: ["rgba(167,139,250,0.34)", "rgba(244,114,182,0.22)", "rgba(56,189,248,0.18)"] },
    dark: { gradient: ["#130F34", "#1E1444", "#261854"], glow: ["rgba(139,92,246,0.40)", "rgba(236,72,153,0.24)", "rgba(56,189,248,0.16)"] },
  }),
  sky: scene("Sky", {
    light: { gradient: ["#E6F2FE", "#D7E8FA", "#D0E4F7"], glow: ["rgba(96,165,250,0.30)", "rgba(34,211,238,0.22)", "rgba(255,255,255,0.50)"] },
    dark: { gradient: ["#0E2345", "#142E57", "#183461"], glow: ["rgba(56,140,255,0.34)", "rgba(34,211,238,0.18)", "rgba(147,197,253,0.10)"] },
  }),
  meadow: scene("Meadow", {
    light: { gradient: ["#EAF7EE", "#DDF0E3", "#D4ECDC"], glow: ["rgba(74,222,128,0.26)", "rgba(190,242,100,0.24)", "rgba(255,255,255,0.45)"] },
    dark: { gradient: ["#0E3022", "#133D2D", "#174735"], glow: ["rgba(52,211,153,0.28)", "rgba(163,230,53,0.14)", "rgba(45,212,191,0.10)"] },
  }),
  blush: scene("Blush", {
    light: { gradient: ["#FEEFF4", "#FAE2EA", "#F6DCE8"], glow: ["rgba(244,114,182,0.26)", "rgba(192,132,252,0.18)", "rgba(255,255,255,0.45)"] },
    dark: { gradient: ["#321227", "#3F1733", "#4B1B3D"], glow: ["rgba(244,114,182,0.28)", "rgba(168,85,247,0.20)", "rgba(251,146,60,0.08)"] },
  }),
  sunrise: scene("Sunrise", {
    light: { gradient: ["#FFF2EA", "#FEE9DC", "#FDE7D4"], glow: ["rgba(251,146,60,0.30)", "rgba(251,113,133,0.22)", "rgba(253,224,71,0.24)"] },
    dark: { gradient: ["#2E1714", "#3C1D17", "#462419"], glow: ["rgba(249,115,22,0.30)", "rgba(244,63,94,0.20)", "rgba(250,204,21,0.10)"] },
  }),
  sand: scene("Sand", {
    light: { gradient: ["#FCF4E6", "#F6EAD3", "#F1E2C8"], glow: ["rgba(251,191,36,0.24)", "rgba(234,88,12,0.12)", "rgba(255,255,255,0.45)"] },
    dark: { gradient: ["#2D2215", "#3A2C1C", "#443423"], glow: ["rgba(251,191,36,0.20)", "rgba(234,88,12,0.14)", "rgba(254,240,138,0.06)"] },
  }),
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
  // A faint edge keeps received messages apart from wallpapers close to their colour
  inBubbleShadow:
    "0 1px 2px rgba(0,0,0,0.25), inset 0 0 0 1px rgba(255,255,255,0.07)",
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

/** Mixes two #RRGGBB colours: `amount` 0 gives `from`, 1 gives `to`. */
const mixHex = (from, to, amount) => {
  const parse = (hex) => hex.match(/\w\w/g).map((pair) => Number.parseInt(pair, 16));
  const [a, b] = [parse(from), parse(to)];
  return `#${a
    .map((c, i) => Math.round(c + (b[i] - c) * amount).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
};

/**
 * Text and time colours for a chosen chat colour: dark text on light bubbles, white on dark ones,
 * and a time colour faded toward the bubble only as far as it still reads (4.5:1, WCAG AA).
 */
const getChatColorText = (bubble) => {
  const worst = (color) => Math.min(...bubble.map((stop) => contrast(color, stop)));
  const outText = worst("#FFFFFF") >= worst("#15151B") ? "#FFFFFF" : "#15151B";
  let outMuted = outText;
  for (let amount = 0.05; amount <= 0.4; amount += 0.05) {
    const candidate = mixHex(outText, bubble[0], amount);
    if (worst(candidate) < 4.6) break;
    outMuted = candidate;
  }
  return { outText, outMuted };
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

/** CSS `background` of a wallpaper. See-through ones show the aurora of the pane behind them. */
export const getWallpaper = (key, tokens) =>
  wallpapers[key].build?.(getPatternInk(tokens), tokens) ??
  wallpapers[key][tokens.mode];

/** A wallpaper on its own, for samples: see-through ones get a small aurora underneath. */
export const getWallpaperSample = (key, tokens) =>
  [getWallpaper(key, tokens), aurora(tokens)]
    .filter((layer) => layer !== "transparent")
    .join(", ");

/** How much of the panel colour covers the aurora in the sidebar. */
export const SIDEBAR_FROST = { dark: 0.68, light: 0.6 };
const frost = (panel, isDark) =>
  `color-mix(in srgb, ${panel} ${SIDEBAR_FROST[isDark ? "dark" : "light"] * 100}%, transparent)`;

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
    base: aurora({ ...palette, mode }, { fixed: true }), // pinned to the window, so panes line up
    baseLocal: aurora({ ...palette, mode }), // for boxes that stand alone, such as previews
    // The chat list and rail: the same aurora, frosted with the panel colour
    sidebar: `linear-gradient(${frost(palette.panel, isDark)}, ${frost(palette.panel, isDark)}) fixed, ${aurora({ ...palette, mode }, { fixed: true })}`,
    bar: `color-mix(in srgb, ${palette.panel} 70%, transparent)`, // headers and bars over `base`
    surface: isDark ? palette.field : palette.panel, // cards, tiles and chips
    paper: palette.inBubble, // menus, dialogs and popovers
    outBubble,
    readTick: getReadTick(outBubble), // read ticks on sent messages
    // Soft chat colours could fade into a wallpaper of the same hue; a faint edge keeps them apart
    outBubbleEdge: !isDark && chosenBubble ? "inset 0 0 0 1px rgba(16,16,24,0.09)" : null,
    ...(chosenBubble
      ? getChatColorText(chosenBubble)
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
