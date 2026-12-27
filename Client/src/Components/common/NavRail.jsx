import { NavLink, useLocation } from "react-router";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Tooltip from "@mui/material/Tooltip";
import { ActivePill, UserAvatar } from "@/Components/atoms";
import {
  ChatIcon,
  CommunityIcon,
  MoonIcon,
  SettingsIcon,
  StatusIcon,
  SunIcon,
} from "@/Components/atoms/Icons";
import useAuth from "@/hooks/useAuth";
import useSettings from "@/hooks/useSettings";
import { CHAT_PATHS } from "@/Pages/Chat/Services/constants";
import { SETTINGS_PATHS } from "@/Pages/Settings/Services/constants";
import { fillGradient } from "@/theme/tokens";
import { comingSoon } from "@/utils/comingSoon";

// Items with `to` are links; the others run `onClick`.
const NAV_ITEMS = [
  { label: "Chats", Icon: ChatIcon, to: CHAT_PATHS.HOME },
  { label: "Status", Icon: StatusIcon, onClick: comingSoon("Status") },
  {
    label: "Communities",
    Icon: CommunityIcon,
    onClick: comingSoon("Communities"),
  },
];
const SETTINGS_ITEM = {
  label: "Settings",
  Icon: SettingsIcon,
  to: SETTINGS_PATHS.HOME,
};

/** NavLink adds the "active" class and aria-current to the open page. */
const getNavProps = ({ to, onClick }) =>
  to ? { component: NavLink, to, end: to === CHAT_PATHS.HOME } : { onClick };

const isOpen = (to, pathname) =>
  to === CHAT_PATHS.HOME
    ? pathname === to
    : Boolean(to) && pathname.startsWith(to);

function RailButton({ label, Icon, ...item }) {
  const { pathname } = useLocation();

  return (
    <Tooltip title={label} placement="right">
      <ButtonBase
        aria-label={label}
        {...getNavProps(item)}
        sx={{
          width: (theme) => theme.sizes.control,
          height: (theme) => theme.sizes.control,
          position: "relative",
          borderRadius: 1,
          color: "text.primary",
          "& svg": { zIndex: 1 },
          "&:hover": { bgcolor: "chat.active" },
          "&.active": { color: "chat.onFill" },
        }}
      >
        {isOpen(item.to, pathname) && (
          <ActivePill
            group="rail"
            sx={{
              background: (theme) => fillGradient(theme.palette.chat.fill),
            }}
          />
        )}
        <Icon />
      </ButtonBase>
    </Tooltip>
  );
}

/** Vertical icon bar on the left of the desktop layout. */
export default function NavRail() {
  const { user } = useAuth();
  const { isDark, toggleMode } = useSettings();

  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={[
        {
          width: (theme) => theme.sizes.rail,
          boxSizing: "border-box",
          flexShrink: 0,
          p: "14px 12px",
        },
        (theme) => theme.glass.rail,
      ]}
    >
      <Box
        sx={[
          {
            height: "100%",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: (theme) => theme.space.row,
            py: "10px",
          },
          (theme) => theme.glass.capsule,
        ]}
      >
        {NAV_ITEMS.map((item) => (
          <RailButton key={item.label} {...item} />
        ))}
        <Box sx={{ flex: 1 }} />
        <RailButton
          label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          Icon={isDark ? SunIcon : MoonIcon}
          onClick={toggleMode}
        />
        <RailButton {...SETTINGS_ITEM} />
        <Tooltip title="Your profile" placement="right">
          <ButtonBase
            aria-label="Your profile"
            component={NavLink}
            to={SETTINGS_PATHS.section("profile")}
            sx={{ borderRadius: "50%", mt: (theme) => theme.space.row }}
          >
            <UserAvatar
              user={user}
              sx={{ bgcolor: "chat.accentSoft" }}
            />
          </ButtonBase>
        </Tooltip>
      </Box>
    </Box>
  );
}

/** Bottom tab bar that replaces the rail on phones. */
export function BottomNav() {
  const { pathname } = useLocation();

  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={[
        {
          display: "flex",
          justifyContent: "space-around",
          m: "0 12px max(12px, env(safe-area-inset-bottom))",
          p: "6px",
        },
        (theme) => theme.glass.tabs,
      ]}
    >
      {[...NAV_ITEMS, SETTINGS_ITEM].map(({ label, Icon, ...item }) => (
        <ButtonBase
          key={label}
          {...getNavProps(item)}
          sx={{
            typography: "caption",
            flexDirection: "column",
            gap: 0.25,
            minWidth: (theme) => theme.sizes.tabMin,
            py: 0.5,
            borderRadius: 1,
            fontWeight: 600,
            color: "text.primary",
            "&.active": { fontWeight: 800 },
            "&.active svg": { color: "chat.onFill" },
          }}
        >
          <Box
            sx={{
              position: "relative",
              "& svg": { zIndex: 1 },
              width: (theme) => theme.sizes.navPill.width,
              height: (theme) => theme.sizes.navPill.height,
              borderRadius: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {isOpen(item.to, pathname) && (
              <ActivePill
                group="tabs"
                sx={{
                  background: (theme) => fillGradient(theme.palette.chat.fill),
                }}
              />
            )}
            <Icon />
          </Box>
          {label}
        </ButtonBase>
      ))}
    </Box>
  );
}
