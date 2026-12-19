/**
 * Every colour in the app comes from this file.
 * To re-theme, change a palette below or point `palettes` at another one.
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
  outBubble: ["#D3C8EC", "#C8BBE6"],
  outText: "#241D38",
  outMuted: "#4A4166",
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
  outBubble: ["#43306E", "#4E397F"],
  outText: "#F6F1FD",
  outMuted: "#D3C8EA",
  controlLine: "#9C8DBD",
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

const createTokens = (mode, palette) => {
  const surfaces = mode === "dark" ? darkSurfaces : lightSurfaces;
  const softAlpha = mode === "dark" ? "26" : "1F";
  return {
    mode,
    ...surfaces,
    ...palette,
    paper: palette.inBubble, // opaque surface for menus, dialogs and popovers
    accentSoft: `${palette.accent}${softAlpha}`,
    accentLine: `${palette.accent}55`,
    errorSoft: `${surfaces.error}${softAlpha}`,
  };
};

export const palettes = {
  light: createTokens("light", lavenderMist),
  dark: createTokens("dark", royalAmethyst),
};

export const backgroundGradient = (t) =>
  `linear-gradient(135deg, ${t.gradient[0]} 0%, ${t.gradient[1]} 52%, ${t.gradient[2]} 100%)`;

export const outBubbleGradient = (t) => `linear-gradient(135deg, ${t.outBubble[0]}, ${t.outBubble[1]})`;
