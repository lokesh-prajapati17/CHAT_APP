import { accents, themes } from "@/theme/palettes";
import {
  chatColors,
  fillGradient,
  getWallpaperSample,
  wallpapers,
} from "@/theme/tokens";

/** Choices for each field of settings.appearance. `tokens` are the colours of the look being edited. */

export const MODE_OPTIONS = [
  { key: "dark", label: "Dark" },
  { key: "light", label: "Light" },
  { key: "system", label: "Match system" },
];

/** Every theme, in its "light" or "dark" version. */
export const getThemeOptions = ({ mode }) =>
  Object.entries(themes).map(([key, theme]) => ({
    key,
    label: theme.label,
    mode,
    ...theme[mode],
  }));

export const getAccentOptions = ({ mode }, { theme }) =>
  Object.entries(accents).map(([key, accent]) => ({
    key,
    label: accent.label,
    background: fillGradient((accent[mode] ?? themes[theme][mode]).fill),
  }));

export const getChatColorOptions = ({ mode, themeBubble }) =>
  Object.entries(chatColors).map(([key, color]) => ({
    key,
    label: color.label,
    background: fillGradient(color[mode] ?? themeBubble),
  }));

export const getWallpaperOptions = (tokens) =>
  Object.entries(wallpapers).map(([key, { label }]) => ({
    key,
    label,
    background: getWallpaperSample(key, tokens),
  }));
