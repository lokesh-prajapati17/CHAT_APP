import { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { Expand, MotionBox, Reveal, SwapPane, UserAvatar } from "@/Components/atoms";
import {
  BackIcon,
  ChevronIcon,
  CloseIcon,
  SearchIcon,
  StarIcon,
  TimerIcon,
} from "@/Components/atoms/Icons";
import { PaneHeader } from "@/Components/common";
import { entrances, SHOWN } from "@/theme/motion";
import { comingSoon } from "@/utils/comingSoon";
import { formatDay, formatListTime, getDisplayName, getMessageText } from "@/utils/helpers";
import { getSharedContent } from "../utils/messageText";
import MessageAttachment from "./MessageAttachment";
import SharedContent from "./SharedContent";

const cardSx = {
  border: 1,
  borderColor: "divider",
  borderRadius: 1,
  bgcolor: "chat.surface",
  overflow: "hidden",
};
const rowSx = {
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-start",
  textAlign: "left",
  gap: 1.5,
  width: "100%",
  minHeight: 52,
  px: 2,
  "&:hover": { bgcolor: "action.hover" },
};
const labelSx = { flex: 1, minWidth: 0, fontSize: 14.5, fontWeight: 600 };

function ActionTile({ Icon, label, onClick }) {
  return (
    <ButtonBase
      onClick={onClick}
      sx={{
        ...cardSx,
        flex: 1,
        flexDirection: "column",
        gap: 0.75,
        py: 1.5,
        fontSize: 13,
        fontWeight: 700,
        "&:hover": { bgcolor: "chat.active" },
      }}
    >
      <Icon sx={{ fontSize: 20, color: "primary.main" }} />
      {label}
    </ButtonBase>
  );
}

function InfoRow({ Icon, label, value, ...props }) {
  return (
    <ButtonBase {...props} sx={rowSx}>
      {Icon && <Icon sx={{ fontSize: 20, color: "text.secondary" }} />}
      <Typography component="span" sx={labelSx}>
        {label}
      </Typography>
      {value && (
        <Typography
          component="span"
          sx={{ fontSize: 13.5, fontWeight: 600, color: "text.secondary" }}
        >
          {value}
        </Typography>
      )}
      <ChevronIcon sx={{ fontSize: 16, color: "text.secondary" }} />
    </ButtonBase>
  );
}

/**
 * Details of the person in the open chat. Takes its own column and narrows the
 * chat; with `overlay` it covers the chat instead, for screens without room for both.
 */
export default function ContactInfo({
  contact,
  overlay,
  messages,
  onJump,
  onSearch,
  onClose,
}) {
  const [starredOpen, setStarredOpen] = useState(false);
  const [sharedOpen, setSharedOpen] = useState(false);
  const shared = useMemo(() => getSharedContent(messages), [messages]);
  const sharedCount =
    shared.media.length + shared.links.length + shared.docs.length;
  const starred = messages.filter((message) => message.starred);
  const { sizes, space } = useTheme();
  const screen = sharedOpen ? "shared" : "info";
  const from = sharedOpen ? "right" : "left";
  const closed = overlay ? entrances.right : { width: 0, opacity: 0 };

  return (
    <MotionBox
      component="aside"
      aria-label="Contact info"
      initial={closed}
      animate={overlay ? SHOWN : { width: sizes.panel, opacity: 1 }}
      exit={closed}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      sx={{
        flexShrink: 0,
        overflow: "clip", // unlike "hidden", focusing the close button cannot scroll it
        background: (theme) => theme.palette.chat.base,
        ...(overlay && {
          position: "absolute",
          inset: 0,
          zIndex: 1,
        }),
      }}
    >
      <Box
        sx={{
          // Fixed width, so the content does not reflow while the panel opens
          width: overlay ? "100%" : sizes.panel,
          height: "100%",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          borderLeft: overlay ? 0 : 1,
          borderColor: "divider",
        }}
      >
        <PaneHeader divider>
          <Reveal
            key={screen}
            from={from}
            sx={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              alignItems: "center",
              gap: space.item,
            }}
          >
            {sharedOpen && (
              <IconButton
                edge="start"
                aria-label="Back to contact info"
                onClick={() => setSharedOpen(false)}
              >
                <BackIcon />
              </IconButton>
            )}
            <Typography
              variant="h6"
              component="h2"
              sx={{ flex: 1, pl: 0.5, fontSize: 17 }}
            >
              {sharedOpen ? "Media, links and docs" : "Contact Info"}
            </Typography>
          </Reveal>
          <IconButton
            edge="end"
            autoFocus
            aria-label="Close contact info"
            onClick={onClose}
          >
            <CloseIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </PaneHeader>

        <SwapPane paneKey={screen} from={from}>
          {sharedOpen ? (
            <SharedContent shared={shared} />
          ) : (
            <Stack
              sx={{
                flex: 1,
                minHeight: 0,
                overflowY: "auto",
                p: 2,
                gap: 2,
                "& > *": { flexShrink: 0 },
              }}
            >
              <Stack
                sx={{ alignItems: "center", textAlign: "center", pt: space.item }}
              >
                <UserAvatar
                  user={contact}
                  size={sizes.avatar.lg}
                  sx={{
                    mb: space.edge,
                    bgcolor: "chat.accentSoft",
                    borderColor: "chat.accentLine",
                  }}
                />
                <Typography
                  variant="h5"
                  component="h3"
                  sx={{ maxWidth: "100%", fontSize: 22, overflowWrap: "anywhere" }}
                >
                  {getDisplayName(contact)}
                </Typography>
                <Typography
                  sx={{
                    maxWidth: "100%",
                    fontSize: 14,
                    color: "text.secondary",
                    overflowWrap: "anywhere",
                  }}
                >
                  @{contact.username}
                </Typography>
              </Stack>

              <Box sx={{ display: "flex", gap: 1.25 }}>
                <ActionTile Icon={SearchIcon} label="Search" onClick={onSearch} />
              </Box>

              {/* People found through New chat have no email or phone until a chat exists */}
              {(contact.about || contact.email || contact.createdAt) && (
                <Box sx={{ ...cardSx, p: 2 }}>
                  <Typography
                    sx={{ fontSize: 13, fontWeight: 600, color: "text.secondary" }}
                  >
                    About
                  </Typography>
                  {[contact.about, contact.email, contact.phone]
                    .filter(Boolean)
                    .map((detail) => (
                      <Typography
                        key={detail}
                        sx={{
                          mb: 0.5,
                          fontSize: 14.5,
                          fontWeight: 600,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {detail}
                      </Typography>
                    ))}
                  {contact.createdAt && (
                    <Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>
                      Joined {formatDay(contact.createdAt)}
                    </Typography>
                  )}
                </Box>
              )}

              <Box sx={cardSx}>
                <InfoRow
                  label="Media, links and docs"
                  value={String(sharedCount)}
                  onClick={() => setSharedOpen(true)}
                />
                {shared.media.length > 0 && (
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                      gap: 1,
                      px: 2,
                      pb: 2,
                    }}
                  >
                    {shared.media.slice(0, 3).map(({ _id, attachment }) => (
                      <MessageAttachment
                        key={_id}
                        attachment={attachment}
                        sx={{ width: "100%", my: 0, aspectRatio: "1" }}
                      />
                    ))}
                  </Box>
                )}
              </Box>

              <Box
                sx={{
                  ...cardSx,
                  "& > * + *": { borderTop: 1, borderColor: "divider" },
                }}
              >
                <InfoRow
                  Icon={StarIcon}
                  label="Starred messages"
                  value={String(starred.length)}
                  aria-expanded={starredOpen}
                  onClick={() => setStarredOpen(!starredOpen)}
                />
                <Expand open={starredOpen}>
                  {starred.length === 0 && (
                    <Typography
                      sx={{ p: 2, fontSize: 13.5, color: "text.secondary" }}
                    >
                      No starred messages yet
                    </Typography>
                  )}
                  {starred.map((message) => (
                    <ButtonBase
                      key={message._id}
                      onClick={() => onJump(message._id)}
                      sx={{ ...rowSx, minHeight: 44 }}
                    >
                      <Typography
                        component="span"
                        noWrap
                        sx={{ flex: 1, fontSize: 13.5 }}
                      >
                        {getMessageText(message)}
                      </Typography>
                      <Typography
                        component="span"
                        sx={{ fontSize: 12, color: "text.secondary" }}
                      >
                        {formatListTime(message.createdAt)}
                      </Typography>
                    </ButtonBase>
                  ))}
                </Expand>
                <Box
                  component="label"
                  sx={{
                    ...rowSx,
                    boxSizing: "border-box",
                    pr: 1,
                    cursor: "pointer",
                  }}
                >
                  <Typography component="span" sx={labelSx}>
                    Mute notifications
                  </Typography>
                  <Switch
                    checked={false}
                    onChange={comingSoon("Mute notifications")}
                  />
                </Box>
                <InfoRow
                  Icon={TimerIcon}
                  label="Disappearing messages"
                  value="Off"
                  onClick={comingSoon("Disappearing messages")}
                />
              </Box>
            </Stack>
          )}
        </SwapPane>
      </Box>
    </MotionBox>
  );
}
