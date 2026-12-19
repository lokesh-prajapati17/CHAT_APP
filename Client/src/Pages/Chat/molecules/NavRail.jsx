import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Tooltip from "@mui/material/Tooltip";
import { UserAvatar } from "@/Components/atoms";
import {
  ChatIcon,
  CommunityIcon,
  MoonIcon,
  PhoneIcon,
  SettingsIcon,
  StatusIcon,
  SunIcon,
} from "@/Components/atoms/Icons";
import useAuth from "@/hooks/useAuth";
import useColorMode from "@/hooks/useColorMode";
import { comingSoon } from "../utils/comingSoon";

const NAV_ITEMS = [
  { label: "Chats", Icon: ChatIcon, active: true },
  { label: "Status", Icon: StatusIcon, onClick: comingSoon("Status") },
  { label: "Calls", Icon: PhoneIcon, onClick: comingSoon("Calls") },
  { label: "Communities", Icon: CommunityIcon, onClick: comingSoon("Communities") },
];

function RailButton({ label, Icon, active, onClick }) {
  return (
    <Tooltip title={label} placement="right">
      <ButtonBase
        aria-label={label}
        aria-current={active ? "page" : undefined}
        onClick={onClick}
        sx={{
          width: 48,
          height: 48,
          borderRadius: "14px",
          color: active ? "primary.main" : "text.secondary",
          bgcolor: active ? "chat.strong" : "transparent",
          "&:hover": { bgcolor: "chat.surface" },
        }}
      >
        <Icon />
      </ButtonBase>
    </Tooltip>
  );
}

/** Vertical icon bar on the left of the desktop layout. */
export default function NavRail({ onOpenProfile }) {
  const { user } = useAuth();
  const { isDark, toggleMode } = useColorMode();

  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={{
        flex: "0 0 73px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 0.75,
        py: 2,
        borderRight: 1,
        borderColor: "divider",
      }}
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
      <RailButton label="Settings" Icon={SettingsIcon} onClick={onOpenProfile} />
      <Tooltip title="Your profile" placement="right">
        <ButtonBase aria-label="Your profile" onClick={onOpenProfile} sx={{ borderRadius: "50%", mt: 0.5 }}>
          <UserAvatar user={user} label="You" size={40} sx={{ bgcolor: "chat.accentSoft" }} />
        </ButtonBase>
      </Tooltip>
    </Box>
  );
}

/** Bottom tab bar that replaces the rail on phones. */
export function BottomNav() {
  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={{
        display: "flex",
        justifyContent: "space-around",
        px: 1,
        pt: 1,
        pb: "max(10px, env(safe-area-inset-bottom))",
        borderTop: 1,
        borderColor: "divider",
        bgcolor: "chat.panel",
      }}
    >
      {NAV_ITEMS.map(({ label, Icon, active, onClick }) => (
        <ButtonBase
          key={label}
          aria-current={active ? "page" : undefined}
          onClick={onClick}
          sx={{
            flexDirection: "column",
            gap: 0.5,
            minWidth: 64,
            py: 0.5,
            borderRadius: "14px",
            fontFamily: "inherit",
            fontSize: 11.5,
            fontWeight: active ? 800 : 600,
            color: active ? "primary.main" : "text.secondary",
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 30,
              borderRadius: 99,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: active ? "chat.accentSoft" : "transparent",
            }}
          >
            <Icon />
          </Box>
          {label}
        </ButtonBase>
      ))}
    </Box>
  );
}
