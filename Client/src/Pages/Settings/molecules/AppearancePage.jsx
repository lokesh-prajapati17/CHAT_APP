import { useMemo, useState } from "react";
import { Link } from "react-router";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { AppButton } from "@/Components/atoms";
import { BackIcon, ResetIcon } from "@/Components/atoms/Icons";
import { OptionPicker, SegmentedControl } from "@/Components/common";
import useSettings from "@/hooks/useSettings";
import toastService from "@/services/toastService";
import createAppTheme from "@/theme/theme";
import { themes } from "@/theme/palettes";
import { DEFAULT_SETTINGS } from "@/utils/settings";
import { SETTINGS_PATHS } from "../Services/constants";
import {
  getAccentOptions,
  getChatColorOptions,
  getThemeOptions,
  getWallpaperOptions,
  MODE_OPTIONS,
} from "../utils/options";
import LivePreview from "./LivePreview";
import ThemePicker from "./ThemePicker";

const DEFAULTS = DEFAULT_SETTINGS.appearance;
const isSame = (a, b) =>
  Object.keys(DEFAULTS).every((key) => a[key] === b[key]);

function Group({ title, description, children }) {
  return (
    <Box component="section">
      <Typography component="h3" sx={{ fontSize: 16, fontWeight: 800 }}>
        {title}
      </Typography>
      <Typography
        variant="body2"
        sx={{ color: "text.secondary", mb: (theme) => theme.space.edge }}
      >
        {description}
      </Typography>
      {children}
    </Box>
  );
}

/** Choices are tried in the preview first; the app changes when they are saved. */
export default function AppearancePage() {
  const { settings, deviceMode, updateSettings } = useSettings();
  const isWide = useMediaQuery((theme) => theme.breakpoints.up("lg"));
  const [changes, setChanges] = useState({});
  const [saving, setSaving] = useState(false);

  const saved = settings.appearance;
  const draft = useMemo(() => ({ ...saved, ...changes }), [saved, changes]);
  const mode = draft.mode === "system" ? deviceMode : draft.mode;
  const theme = useMemo(
    () => createAppTheme({ ...draft, mode }),
    [draft, mode],
  );
  const tokens = theme.palette.chat;

  const change = (patch) => setChanges((prev) => ({ ...prev, ...patch }));
  // A theme brings its own colours; they can be changed again below it.
  const changeTheme = (key) =>
    change({ theme: key, accent: "theme", chatColor: "theme" });

  const save = async () => {
    setSaving(true);
    const isSaved = await updateSettings({ appearance: changes });
    setSaving(false);
    if (!isSaved) return;
    setChanges({});
    toastService.success("Appearance updated");
  };

  const preview = (
    <LivePreview theme={theme} themeName={themes[draft.theme].label} />
  );

  return (
    <Box
      sx={{
        display: "flex",
        height: "100%",
        background: (t) => t.palette.chat.base,
      }}
    >
      <Box
        sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}
      >
        <Stack
          inert={saving}
          sx={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            gap: 4,
            px: (t) => ({ xs: t.space.edge, md: t.space.page }),
            py: (t) => ({ xs: t.space.edge, md: t.space.page }),
            "& > *": { flexShrink: 0 },
          }}
        >
          <Box>
            <Button
              component={Link}
              to={SETTINGS_PATHS.HOME}
              startIcon={<BackIcon />}
              sx={{
                color: "text.secondary",
                ml: -1,
                "& .MuiButton-startIcon": { mr: 0.5 },
                "& .MuiSvgIcon-root": { fontSize: 18 },
              }}
            >
              Settings
            </Button>
            <Typography
              component="h2"
              sx={{
                fontSize: 28,
                fontWeight: 800,
                letterSpacing: "-0.02em",
                mt: 1,
              }}
            >
              Appearance
            </Typography>
            <Typography sx={{ fontSize: 15, color: "text.secondary" }}>
              Make the app feel like yours. Every change shows live in the
              preview.
            </Typography>
          </Box>

          {!isWide && (
            <Box sx={{ height: (t) => t.sizes.preview }}>{preview}</Box>
          )}

          <Group
            title="Mode"
            description="Match system follows your device’s dark or light setting"
          >
            <SegmentedControl
              label="Mode"
              options={MODE_OPTIONS}
              value={draft.mode}
              onChange={(key) => change({ mode: key })}
            />
          </Group>

          <Group
            title="Theme"
            description="Each theme has a matching light and dark version"
          >
            <ThemePicker
              label="Theme"
              options={getThemeOptions(tokens)}
              value={draft.theme}
              onChange={changeTheme}
            />
          </Group>

          <Group
            title="Accent colour"
            description="Used for the send button, unread badges, ticks and links"
          >
            <OptionPicker
              label="Accent colour"
              options={getAccentOptions(tokens, draft)}
              value={draft.accent}
              onChange={(key) => change({ accent: key })}
            />
          </Group>

          <Group
            title="Chat colour"
            description="Colour of the messages you send"
          >
            <OptionPicker
              label="Chat colour"
              options={getChatColorOptions(tokens)}
              value={draft.chatColor}
              onChange={(key) => change({ chatColor: key })}
            />
          </Group>

          <Group title="Wallpaper" description="Background of your chats">
            <OptionPicker
              label="Wallpaper"
              options={getWallpaperOptions(tokens)}
              value={draft.wallpaper}
              onChange={(key) => change({ wallpaper: key })}
            />
          </Group>
        </Stack>

        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: (t) => t.space.item,
            px: (t) => ({ xs: t.space.edge, md: t.space.page }),
            py: (t) => t.space.edge,
            borderTop: 1,
            borderColor: "divider",
            bgcolor: "chat.bar",
          }}
        >
          <Button
            variant="outlined"
            startIcon={<ResetIcon sx={{ fontSize: 18 }} />}
            disabled={saving || isSame(draft, DEFAULTS)}
            onClick={() => setChanges(DEFAULTS)}
            sx={{
              px: 2.5,
              color: "text.primary",
              borderColor: "divider",
              bgcolor: "chat.surface",
            }}
          >
            Reset
          </Button>
          <AppButton
            loading={saving}
            disabled={isSame(draft, saved)}
            onClick={save}
            sx={{ px: 3 }}
          >
            Save changes
          </AppButton>
        </Box>
      </Box>

      {isWide && (
        <Box
          component="aside"
          sx={{
            width: (t) => t.sizes.livePreview,
            flexShrink: 0,
            boxSizing: "border-box",
            p: (t) => t.space.page,
            borderLeft: 1,
            borderColor: "divider",
          }}
        >
          {preview}
        </Box>
      )}
    </Box>
  );
}
