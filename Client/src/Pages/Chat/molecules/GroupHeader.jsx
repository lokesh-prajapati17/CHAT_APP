import Edit from "@mui/icons-material/EditOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { UserAvatar } from "@/Components/atoms";
import { ImagePicker } from "@/Components/common";
import useOverlay from "@/hooks/useOverlay";
import { formatDay, getDisplayName } from "@/utils/helpers";
import { MAX_GROUP_DESCRIPTION, MAX_GROUP_NAME } from "../Services/constants";
import EditTextDialog from "./EditTextDialog";
import { cardSx } from "./infoStyles";

/** Photo, name and description of a group; editable when `canEdit`. */
export default function GroupHeader({ group, canEdit, actions }) {
  const { sizes, space } = useTheme();
  const editing = useOverlay(); // of "name" or "description"

  return (
    <>
      <Stack sx={{ alignItems: "center", textAlign: "center", pt: space.item }}>
        <UserAvatar
          user={group}
          size={sizes.avatar.lg}
          sx={{
            mb: 1,
            bgcolor: "chat.accentSoft",
            borderColor: "chat.accentLine",
          }}
        />
        {canEdit && (
          <Box sx={{ display: "flex", gap: 0.5, mb: 1 }}>
            <ImagePicker
              Trigger={Button}
              size="small"
              onPick={actions.setAvatar}
            >
              {group.avatarImage ? "Change photo" : "Add photo"}
            </ImagePicker>
            {group.avatarImage && (
              <Button size="small" color="error" onClick={actions.removeAvatar}>
                Remove
              </Button>
            )}
          </Box>
        )}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5,
            maxWidth: "100%",
          }}
        >
          <Typography
            variant="h5"
            component="h3"
            sx={{ fontSize: 22, overflowWrap: "anywhere" }}
          >
            {getDisplayName(group)}
          </Typography>
          {canEdit && (
            <IconButton
              size="small"
              aria-label="Edit group name"
              onClick={() => editing.show("name")}
            >
              <Edit sx={{ fontSize: 18 }} />
            </IconButton>
          )}
        </Box>
        <Typography sx={{ fontSize: 14, color: "text.secondary" }}>
          Group · {group.members.length} members
        </Typography>
      </Stack>

      {(group.description || canEdit) && (
        <Box
          sx={{
            ...cardSx,
            p: 2,
            display: "flex",
            gap: 1,
            alignItems: "flex-start",
          }}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: 14.5,
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
                color: group.description ? "text.primary" : "primary.main",
                fontWeight: group.description ? 400 : 600,
              }}
            >
              {group.description || "Add group description"}
            </Typography>
            <Typography
              sx={{ mt: 0.5, fontSize: 12.5, color: "text.secondary" }}
            >
              Created {formatDay(group.createdAt)}
            </Typography>
          </Box>
          {canEdit && (
            <IconButton
              size="small"
              aria-label="Edit group description"
              onClick={() => editing.show("description")}
            >
              <Edit sx={{ fontSize: 18 }} />
            </IconButton>
          )}
        </Box>
      )}

      {editing.value && (
        <EditTextDialog
          {...(editing.value === "name"
            ? {
                title: "Group name",
                label: "Name",
                maxLength: MAX_GROUP_NAME,
                required: true,
              }
            : {
                title: "Group description",
                label: "Description",
                maxLength: MAX_GROUP_DESCRIPTION,
                multiline: true,
              })}
          initialValue={group[editing.value]}
          onSave={(value) => actions.update({ [editing.value]: value })}
          {...editing.props}
        />
      )}
    </>
  );
}
