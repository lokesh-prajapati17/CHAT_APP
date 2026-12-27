import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { AppButton, SwapPane, UserAvatar } from "@/Components/atoms";
import { BackIcon } from "@/Components/atoms/Icons";
import { ImagePicker, PaneHeader } from "@/Components/common";
import useObjectUrl from "@/hooks/useObjectUrl";
import {
  MAX_GROUP_DESCRIPTION,
  MAX_GROUP_MEMBERS,
  MAX_GROUP_NAME,
} from "../Services/constants";
import MemberPicker from "./MemberPicker";

/**
 * Making a group, in two steps: choose the members, then name it.
 * `onCreate({ name, description, members, image })` resolves to true once it exists.
 */
export default function NewGroup({ onCreate, onClose }) {
  const { sizes, space } = useTheme();
  const [step, setStep] = useState("members");
  const [chosen, setChosen] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [creating, setCreating] = useState(false);
  const previewUrl = useObjectUrl(image);
  const onDetails = step === "details";

  const create = async (event) => {
    event.preventDefault();
    setCreating(true);
    const created = await onCreate({
      name: name.trim(),
      description: description.trim(),
      members: chosen.map(({ _id }) => _id),
      ...(image && { image }),
    });
    if (!created) setCreating(false);
  };

  return (
    <>
      <PaneHeader>
        <IconButton
          edge="start"
          aria-label={onDetails ? "Back to members" : "Back to new chat"}
          onClick={onDetails ? () => setStep("members") : onClose}
        >
          <BackIcon />
        </IconButton>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h5" component="h1" noWrap>
            {onDetails ? "New group" : "Add members"}
          </Typography>
          {!onDetails && (
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {chosen.length
                ? `${chosen.length} selected`
                : "Choose at least one person"}
            </Typography>
          )}
        </Box>
        {!onDetails && (
          <Button
            variant="contained"
            disabled={!chosen.length}
            onClick={() => setStep("details")}
          >
            Next
          </Button>
        )}
      </PaneHeader>
      <SwapPane paneKey={step} from={onDetails ? "right" : "left"}>
        {onDetails ? (
          <Stack
            component="form"
            onSubmit={create}
            sx={{
              flex: 1,
              minHeight: 0,
              overflowY: "auto",
              gap: 2,
              p: space.edge,
            }}
          >
            <Stack sx={{ alignItems: "center", gap: 1 }}>
              <UserAvatar
                user={{ name: name || "Group" }}
                src={previewUrl}
                size={sizes.avatar.lg}
              />
              <Box sx={{ display: "flex", gap: 1 }}>
                <ImagePicker Trigger={Button} onPick={setImage}>
                  {image ? "Change photo" : "Add group photo"}
                </ImagePicker>
                {image && (
                  <Button color="error" onClick={() => setImage(null)}>
                    Remove
                  </Button>
                )}
              </Box>
            </Stack>
            <TextField
              autoFocus
              required
              label="Group name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              slotProps={{ htmlInput: { maxLength: MAX_GROUP_NAME } }}
              helperText={`${name.length}/${MAX_GROUP_NAME}`}
            />
            <TextField
              multiline
              minRows={2}
              label="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              slotProps={{ htmlInput: { maxLength: MAX_GROUP_DESCRIPTION } }}
            />
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Members: you and {chosen.length}{" "}
              {chosen.length === 1 ? "other" : "others"}. You will be the group
              owner.
            </Typography>
            <AppButton type="submit" loading={creating} disabled={!name.trim()}>
              Create group
            </AppButton>
          </Stack>
        ) : (
          <MemberPicker
            chosen={chosen}
            onChange={setChosen}
            max={MAX_GROUP_MEMBERS - 1}
          />
        )}
      </SwapPane>
    </>
  );
}
