import { accents, themes } from "./palettes";

/**
 * Turns the appearance settings into every colour the app uses.
 * Themes and accents are in palettes.js. To offer another chat colour or
 * wallpaper, add an entry to `chatColors` or `wallpapers`.
 */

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

/** Mixes two #RRGGBB colours: `amount` 0 gives `from`, 1 gives `to`. */
const mixHex = (from, to, amount) => {
  const parse = (hex) =>
    hex.match(/\w\w/g).map((pair) => Number.parseInt(pair, 16));
  const [a, b] = [parse(from), parse(to)];
  return `#${a
    .map((c, i) =>
      Math.round(c + (b[i] - c) * amount)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")
    .toUpperCase()}`;
};

const themeBubble = (label, { light, dark }) => ({
  label,
  light: light.bubble,
  dark: dark.bubble,
});

/**
 * Tints of glass for sent messages. The key is what gets saved.
 * Light versions are soft enough for dark text, dark versions deep enough for white text;
 * the exact text colours are worked out in `getChatColorText`.
 */
export const chatColors = {
  theme: { label: "Match theme" },
  mint: themeBubble("Mint", themes.mint),
  lilac: themeBubble("Lilac", themes.lilac),
  ocean: themeBubble("Ocean", themes.ocean),
  champagne: themeBubble("Champagne", themes.champagne),
  blush: {
    label: "Blush",
    light: ["#FBE0E8", "#F7CEDB"],
    dark: ["#4A2735", "#6B3349"],
  },
  peach: {
    label: "Peach",
    light: ["#FDE6D6", "#FAD6BF"],
    dark: ["#4A2E20", "#6E4029"],
  },
  lagoon: {
    label: "Lagoon",
    light: ["#D4F1F2", "#C0E8EC"],
    dark: ["#17414A", "#1D5B66"],
  },
  slate: {
    label: "Slate",
    light: ["#E4E8EE", "#D4DAE3"],
    dark: ["#2F3742", "#434E5D"],
  },
};

/** Pattern colours: `line` for thin strokes, `fill` for solid shapes. Tinted with the accent. */
const getPatternInk = ({ mode, accent }) => {
  if (mode === "dark") return { line: `${accent}33`, fill: `${accent}12` };
  // A near-black accent (Graphite) reads far stronger than a coloured one at the same alpha
  const isNearBlack = luminance(accent) < 0.04;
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
const AURORA_LIGHTS = [
  { width: 85, height: 95, position: "100% 0%" },
  { width: 80, height: 90, position: "0% 100%" },
  { width: 55, height: 60, position: "12% 8%" },
];

/**
 * The app's background: three soft lights and a fine grain over the theme's gradient.
 * `box` is added to every layer: "fixed" pins it to the window, so side-by-side panes share one
 * continuous canvas, and "padding-box" leaves a transparent border free.
 * The lights are sized in %, so the same look fits a phone, a wide screen or a small sample.
 */
export const aurora = (look, { box = "" } = {}) =>
  auroraLayers(look)
    .map((layer) => `${layer} ${box}`.trim())
    .join(", ");

const auroraLayers = ({ mode, glow, gradient, grain = true }) => [
  ...(grain ? [grainTile(mode)] : []),
  ...AURORA_LIGHTS.map(({ width, height, position }, i) =>
    light(width, height, position, glow[i]),
  ),
  baseGradient(gradient),
];

/** A ready-made scene: its own gradient and lights, in the same style as the aurora. */
const scene = (label, looks) => ({
  label,
  ...Object.fromEntries(
    Object.entries(looks).map(([mode, { gradient, glow }]) => [
      mode,
      aurora({ mode, glow, gradient, grain: mode === "dark" }),
    ]),
  ),
});

/** A scene in the colours of a theme, stronger than its own background. */
const mist = (label, theme) => {
  const toLook = ({ page, gradient, rail }) => ({
    gradient: [page, gradient[0], mixHex(gradient[0], rail[0], 0.45)],
    glow: [`${rail[0]}99`, `${rail[1]}80`, `${rail[0]}40`],
  });
  return scene(label, { light: toLook(theme.light), dark: toLook(theme.dark) });
};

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
  mint: mist("Mint mist", themes.mint),
  lilac: mist("Lilac mist", themes.lilac),
  ocean: mist("Ocean mist", themes.ocean),
  champagne: mist("Golden mist", themes.champagne),
  blush: scene("Blush", {
    light: {
      gradient: ["#FEEFF4", "#FAE2EA", "#F6DCE8"],
      glow: [
        "rgba(244,114,182,0.26)",
        "rgba(192,132,252,0.18)",
        "rgba(255,255,255,0.45)",
      ],
    },
    dark: {
      gradient: ["#321227", "#3F1733", "#4B1B3D"],
      glow: [
        "rgba(244,114,182,0.28)",
        "rgba(168,85,247,0.20)",
        "rgba(251,146,60,0.08)",
      ],
    },
  }),
  sunrise: scene("Sunrise", {
    light: {
      gradient: ["#FFF2EA", "#FEE9DC", "#FDE7D4"],
      glow: [
        "rgba(251,146,60,0.30)",
        "rgba(251,113,133,0.22)",
        "rgba(253,224,71,0.24)",
      ],
    },
    dark: {
      gradient: ["#2E1714", "#3C1D17", "#462419"],
      glow: [
        "rgba(249,115,22,0.30)",
        "rgba(244,63,94,0.20)",
        "rgba(250,204,21,0.10)",
      ],
    },
  }),
};

/** Corner radius (px) of every box in the app. In sx, `borderRadius: 1` gives this value. */
export const radius = 14;

/** Message bubbles: the sharp corner points to the sender. */
export const bubbleRadius = {
  in: "14px 14px 14px 3px",
  out: "14px 14px 3px 14px",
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
  rail: 88,
  sidebar: 340,
  panel: 360, // contact info
  livePreview: 400,
  header: 78,
  control: 44, // buttons and inputs
  navPill: { width: 56, height: 28 },
  tabMin: 64,
  avatar: { sm: 40, md: 44, form: 64, lg: 112 },
  tile: { minWidth: 104, height: 64 },
  themeSwatch: 120,
  preview: 480,
};

/** Colours that are the same in every theme of a mode. */
const lightSurfaces = {
  line: "rgba(16,16,24,0.08)",
  fieldLine: "rgba(16,16,24,0.45)", // edge of text fields: 3:1, so they look like fields
  edge: "rgba(255,255,255,0.9)", // the light edge of glass
  error: "#B3261E",
  onError: "#FFFFFF",
  success: "#1E7A46",
  warning: "#9A5B00",
  shadow: (opacity) => `rgba(16,16,24,${opacity})`,
};

const darkSurfaces = {
  line: "rgba(255,255,255,0.09)",
  fieldLine: "rgba(255,255,255,0.38)",
  edge: "rgba(255,255,255,0.14)", // the light edge of glass
  error: "#FFB4AB",
  onError: "#3B0907",
  success: "#8BDDA9",
  warning: "#FFCC80",
  // Shadows need more weight to show on a dark background
  shadow: (opacity) => `rgba(0,0,0,${Math.min(1, opacity * 2)})`,
};

/** Greens for read ticks, most liked first; lighter and darker ones follow for bubbles they would fade into. */
const READ_TICK_GREENS = [
  "#22C55E",
  "#16A34A",
  "#4ADE80",
  "#15803D",
  "#86EFAC",
  "#166534",
  "#BBF7D0",
  "#14532D",
  "#DCFCE7",
  "#052E16",
];

/**
 * The first green that stands out on both ends of the sent-bubble gradient (3:1, the WCAG minimum
 * for icons), or the one that stands out most. So every theme and chat colour gets its own.
 */
const getReadTick = (bubble) => {
  const worst = (green) =>
    Math.min(...bubble.map((stop) => contrast(green, stop)));
  return (
    READ_TICK_GREENS.find((green) => worst(green) >= 3) ??
    READ_TICK_GREENS.reduce((best, green) =>
      worst(green) > worst(best) ? green : best,
    )
  );
};

/**
 * Text and time colours for a chosen chat colour: dark text on light bubbles, white on dark ones,
 * and a time colour faded toward the bubble only as far as it still reads (4.5:1, WCAG AA).
 */
const getChatColorText = (bubble) => {
  const worst = (color) =>
    Math.min(...bubble.map((stop) => contrast(color, stop)));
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

/** The page around the frame: the theme's tint, with a light from the top and one from below. */
const getPageBackground = ({ page, gradient, rail }) =>
  [
    light(60, 70, "85% 10%", gradient[0]),
    light(60, 70, "10% 95%", rail[0]),
    `linear-gradient(${page}, ${page})`,
  ].join(", ");

/** Every colour for one combination of appearance settings. `mode` is "light" or "dark". */
export const createTokens = ({ mode, theme, accent, chatColor, wallpaper }) => {
  const isDark = mode === "dark";
  const surfaces = isDark ? darkSurfaces : lightSurfaces;
  const palette = { ...themes[theme][mode], ...accents[accent][mode] };
  const look = { ...palette, mode };
  const chosenBubble = chatColors[chatColor][mode];
  const outBubble = chosenBubble ?? palette.bubble;
  const text = chosenBubble
    ? getChatColorText(chosenBubble)
    : { outText: palette.text, outMuted: palette.muted };
  const softAlpha = isDark ? "26" : "1F";
  const base = aurora(look, { box: "fixed" });
  const baseLocal = aurora(look);
  const chatWallpaper = getWallpaper(wallpaper, look);
  const withWallpaper = (background) =>
    chatWallpaper === "transparent"
      ? background
      : `${chatWallpaper}, ${background}`;
  return {
    mode,
    ...surfaces,
    ...palette,
    ...text,
    bg: palette.gradient[0],
    pageBackground: getPageBackground(palette),
    base, // pinned to the window, so panes line up
    // `base` for a box with a border of its own, such as the shiny edge of the frame
    frameLayers: aurora(look, { box: "fixed padding-box" }),
    // The whole chat, so its header and message box are glass over the wallpaper
    chatBackground: withWallpaper(base),
    chatBackgroundLocal: withWallpaper(baseLocal), // for boxes that stand alone, such as previews
    surface: palette.field, // cards, tiles and chips
    paper: palette.inBubble, // menus, dialogs and popovers
    themeBubble: palette.bubble, // for the chat colour "Match theme"
    outBubble,
    bubbleLine: chosenBubble
      ? mixHex(chosenBubble[1], text.outText, 0.28)
      : palette.bubbleLine,
    readTick: getReadTick(outBubble), // read ticks on sent messages
    accentSoft: `${palette.accent}${softAlpha}`,
    accentLine: `${palette.accent}55`,
    errorSoft: `${surfaces.error}${softAlpha}`,
  };
};

/** Gradient of sent messages and main buttons, from two colours. */
export const fillGradient = ([from, to]) =>
  `linear-gradient(135deg, ${from}, ${to})`;
