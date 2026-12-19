import Close from "@mui/icons-material/Close";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { UserAvatar } from "@/Components/atoms";
import { PaneHeader } from "@/Components/common";
import { formatDay, getDisplayName } from "@/utils/helpers";
import OnlineStatus from "./OnlineStatus";

/** To show another detail, add a row here. Rows without a value are hidden. */
const getDetails = ({ username, email, createdAt }) => [
  { label: "Username", value: `@${username}` },
  { label: "Email", value: email },
  { label: "Joined", value: createdAt && formatDay(createdAt) },
];

/** Side panel with the details of the person in the open chat. */
export default function ContactInfo({ contact, online, open, onClose }) {
  const { sizes, space } = useTheme();
  const inset = space.edge * 2; // lines the details up with the close icon

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          "aria-label": "Contact info",
          sx: { width: { xs: "100%", md: sizes.sidebar } },
        },
      }}
    >
      <PaneHeader divider>
        <IconButton aria-label="Close contact info" onClick={onClose}>
          <Close />
        </IconButton>
        <Typography variant="h6" component="h2">
          Contact info
        </Typography>
      </PaneHeader>
      <Stack sx={{ overflowY: "auto", p: inset, gap: inset }}>
        <Stack sx={{ alignItems: "center", textAlign: "center" }}>
          <UserAvatar
            user={contact}
            size={sizes.avatar.lg}
            sx={{ mb: space.edge }}
          />
          <Typography
            variant="h5"
            component="h3"
            sx={{ maxWidth: "100%", overflowWrap: "anywhere" }}
          >
            {getDisplayName(contact)}
          </Typography>
          <OnlineStatus online={online} />
        </Stack>
        <Stack sx={{ gap: inset - space.item }}>
          {getDetails(contact).map(
            ({ label, value }) =>
              value && (
                <Stack key={label} sx={{ gap: space.row }}>
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    {label}
                  </Typography>
                  <Typography sx={{ overflowWrap: "anywhere" }}>
                    {value}
                  </Typography>
                </Stack>
              ),
          )}
        </Stack>
      </Stack>
    </Drawer>
  );
}
