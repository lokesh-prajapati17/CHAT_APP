import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { UserAvatar } from "@/Components/atoms";
import { ImagePicker } from "@/Components/common";
import useObjectUrl from "@/hooks/useObjectUrl";

/** Optional profile photo as one compact row of a form. */
export default function PhotoField({ name, file, onChange }) {
  const { sizes } = useTheme();
  const previewUrl = useObjectUrl(file);

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        p: 1.5,
        border: 1,
        borderStyle: "dashed",
        borderColor: "chat.accentLine",
        borderRadius: 1,
      }}
    >
      <UserAvatar
        user={{ fullName: name }}
        src={previewUrl}
        size={sizes.avatar.form}
      />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: 15, fontWeight: 700 }}>
          Profile photo
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          {file ? "Ready to upload" : "Optional"}
        </Typography>
      </Box>
      <Box
        sx={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end" }}
      >
        {file && (
          <Button color="error" onClick={() => onChange(null)}>
            Remove
          </Button>
        )}
        <ImagePicker Trigger={Button} onPick={onChange}>
          {file ? "Change" : "Choose photo"}
        </ImagePicker>
      </Box>
    </Box>
  );
}
