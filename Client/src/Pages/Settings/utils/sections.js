import { SunIcon, UserIcon } from "@/Components/atoms/Icons";
import AppearancePage from "../molecules/AppearancePage";
import ProfileSection from "../molecules/ProfileSection";

/**
 * The Settings menu and pages are built from this list. `key` is the URL part.
 * A `fullPage` section replaces the menu and draws its own header.
 */
export const SETTINGS_SECTIONS = [
  {
    key: "profile",
    label: "Profile",
    description: "Photo, name, about, contact details",
    Icon: UserIcon,
    Component: ProfileSection,
  },
  {
    key: "appearance",
    label: "Appearance",
    description: "Mode, theme, colors, wallpaper",
    Icon: SunIcon,
    Component: AppearancePage,
    fullPage: true,
  },
];
