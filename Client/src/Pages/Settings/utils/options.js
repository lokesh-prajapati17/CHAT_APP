import { DeviceIcon, MoonIcon, SunIcon } from "@/Components/atoms/Icons";
import { backgroundGradient, bubbleGradient, chatColors, wallpapers } from "@/theme/tokens";

/** Each function takes the theme's colour tokens and returns options for OptionPicker. */

export const getModeOptions = () => [
  { key: "system", label: "System", Icon: DeviceIcon },
  { key: "light", label: "Light", Icon: SunIcon },
  { key: "dark", label: "Dark", Icon: MoonIcon },
];

export const getChatColorOptions = ({ mode }) =>
  Object.entries(chatColors).map(([key, color]) => ({
    key,
    label: color.label,
    background: bubbleGradient(color[mode]),
  }));

export const getWallpaperOptions = (tokens) =>
  Object.entries(wallpapers).map(([key, wallpaper]) => ({
    key,
    label: wallpaper.label,
    background: key === "default" ? backgroundGradient(tokens) : wallpaper[tokens.mode],
  }));
