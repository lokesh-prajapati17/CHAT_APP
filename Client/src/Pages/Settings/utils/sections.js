import { ChatIcon, ImageIcon, SunIcon, UserIcon } from "@/Components/atoms/Icons";
import AppearanceSection from "../molecules/AppearanceSection";
import ProfileSection from "../molecules/ProfileSection";
import { getChatColorOptions, getModeOptions, getWallpaperOptions } from "./options";

/**
 * The Settings menu and pages are built from this list. `key` is the URL part.
 * For another choice-style setting, reuse AppearanceSection with its own
 * `setting` (field in settings.appearance) and `getOptions`.
 */
export const SETTINGS_SECTIONS = [
  { key: "profile", label: "Profile", description: "Photo, name, username, email", Icon: UserIcon, Component: ProfileSection },
  {
    key: "theme",
    label: "Theme",
    description: "System, light or dark",
    Icon: SunIcon,
    Component: AppearanceSection,
    setting: "mode",
    getOptions: getModeOptions,
  },
  {
    key: "chat-color",
    label: "Chat color",
    description: "Color of the messages you send",
    Icon: ChatIcon,
    Component: AppearanceSection,
    setting: "chatColor",
    getOptions: getChatColorOptions,
  },
  {
    key: "wallpaper",
    label: "Wallpaper",
    description: "Background of your chats",
    Icon: ImageIcon,
    Component: AppearanceSection,
    setting: "wallpaper",
    getOptions: getWallpaperOptions,
  },
];
