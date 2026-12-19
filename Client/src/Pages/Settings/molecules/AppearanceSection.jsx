import Stack from "@mui/material/Stack";
import { useTheme } from "@mui/material/styles";
import { OptionPicker } from "@/Components/common";
import useSettings from "@/hooks/useSettings";
import ChatPreview from "./ChatPreview";

/** Preview and choices for one field of settings.appearance. */
export default function AppearanceSection({ section }) {
  const { label, setting, getOptions } = section;
  const { settings, updateSettings } = useSettings();
  const { palette, space } = useTheme();

  return (
    <Stack spacing={space.edge}>
      <ChatPreview />
      <OptionPicker
        label={label}
        options={getOptions(palette.chat)}
        value={settings.appearance[setting]}
        onChange={(value) => updateSettings({ appearance: { [setting]: value } })}
      />
    </Stack>
  );
}
