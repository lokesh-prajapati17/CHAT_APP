import { Link } from "react-router";
import Box from "@mui/material/Box";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { UserAvatar } from "@/Components/atoms";
import { LogoutIcon } from "@/Components/atoms/Icons";
import { PaneHeader } from "@/Components/common";
import useAuth from "@/hooks/useAuth";
import { getDisplayName } from "@/utils/helpers";
import { SETTINGS_PATHS } from "../Services/constants";

function MenuRow({ Icon, label, description, ...props }) {
  return (
    <ListItemButton {...props}>
      <ListItemIcon sx={{ color: "inherit" }}>
        <Icon />
      </ListItemIcon>
      <ListItemText primary={label} secondary={description} />
    </ListItemButton>
  );
}

export default function SettingsMenu({ sections, activeKey }) {
  const { user, logout } = useAuth();
  const { breakpoints, sizes } = useTheme();
  const isDesktop = useMediaQuery(breakpoints.up("md")); // phones open a section full screen

  return (
    <>
      <PaneHeader>
        <Typography variant="h5" component="h1">
          Settings
        </Typography>
      </PaneHeader>
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          px: (theme) => theme.space.edge,
          pb: (theme) => theme.space.edge,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: (theme) => theme.space.edge,
            pb: (theme) => theme.space.edge,
          }}
        >
          <UserAvatar user={user} size={sizes.avatar.md} />
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap variant="subtitle1" sx={{ fontWeight: 700 }}>
              {getDisplayName(user)}
            </Typography>
            <Typography noWrap variant="body2" sx={{ color: "text.secondary" }}>
              @{user.username}
            </Typography>
          </Box>
        </Box>
        <List
          disablePadding
          sx={{ display: "grid", gap: (theme) => theme.space.row }}
        >
          {sections.map(({ key, label, description, Icon }) => {
            const selected = isDesktop && key === activeKey;
            return (
              <MenuRow
                key={key}
                component={Link}
                to={SETTINGS_PATHS.section(key)}
                selected={selected}
                aria-current={selected ? "page" : undefined}
                Icon={Icon}
                label={label}
                description={description}
              />
            );
          })}
          <MenuRow
            Icon={LogoutIcon}
            label="Logout"
            onClick={logout}
            sx={{ color: "error.main", mt: 2 }} // apart from the rest, so it is not hit by mistake
          />
        </List>
      </Box>
    </>
  );
}
