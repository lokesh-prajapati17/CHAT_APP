import { useMemo, useState } from "react";
import Logout from "@mui/icons-material/LogoutOutlined";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import {
  AppButton,
  Expand,
  MotionBox,
  Reveal,
  SwapPane,
  UserAvatar,
} from "@/Components/atoms";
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
import {
  formatDay,
  formatListTime,
  getDisplayName,
  getMessageText,
} from "@/utils/helpers";
import useOverlay from "@/hooks/useOverlay";
import { MAX_GROUP_MEMBERS } from "../Services/constants";
import { isAdmin, isAllowed } from "../utils/groups";
import { getSharedContent } from "../utils/messageText";
import ConfirmDialog from "./ConfirmDialog";
import GroupHeader from "./GroupHeader";
import GroupMembers from "./GroupMembers";
import GroupSettings from "./GroupSettings";
import { cardSx, labelSx, listCardSx, rowSx } from "./infoStyles";
import MemberPicker from "./MemberPicker";
import MessageAttachment from "./MessageAttachment";
import SharedContent from "./SharedContent";

const TITLES = {
  info: "Contact Info",
  groupInfo: "Group info",
  shared: "Media, links and docs",
  add: "Add members",
};

/** Chooses people to add to a group, then adds them. */
function AddMembers({ group, onAdd, onDone }) {
  const [chosen, setChosen] = useState([]);
  const [adding, setAdding] = useState(false);

  const add = async () => {
    setAdding(true);
    if (await onAdd(chosen.map(({ _id }) => _id))) onDone();
    else setAdding(false);
  };

  return (
    <>
      <Box
        sx={{
          pt: 2,
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <MemberPicker
          chosen={chosen}
          onChange={setChosen}
          excludeIds={group.members.map(({ user }) => user._id)}
          max={MAX_GROUP_MEMBERS - group.members.length}
        />
      </Box>
      <Box sx={{ p: 2, borderTop: 1, borderColor: "divider" }}>
        <AppButton
          fullWidth
          loading={adding}
          disabled={!chosen.length}
          onClick={add}
        >
          {chosen.length > 1 ? `Add ${chosen.length} people` : "Add"}
        </AppButton>
      </Box>
    </>
  );
}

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
 * Details of the person or group in the open chat. Takes its own column and narrows the
 * chat; with `overlay` it covers the chat instead, for screens without room for both.
 * In a group, `groupActions` (from useChat) change it, as far as the user's role allows.
 */
export default function ContactInfo({
  contact,
  currentUserId,
  overlay,
  messages,
  groupActions,
  onOpenChat,
  onJump,
  onSearch,
  onClose,
}) {
  const [starredOpen, setStarredOpen] = useState(false);
  const [screen, setScreen] = useState("info"); // or "shared", "add"
  const leaving = useOverlay();
  const isGroup = Boolean(contact.isGroup);
  const shared = useMemo(() => getSharedContent(messages), [messages]);
  const sharedCount =
    shared.media.length + shared.links.length + shared.docs.length;
  const starred = messages.filter((message) => message.starred);
  const { sizes, space } = useTheme();
  const from = screen === "info" ? "left" : "right";
  const title = TITLES[screen === "info" && isGroup ? "groupInfo" : screen];
  const closed = overlay ? entrances.right : { width: 0, opacity: 0 };

  return (
    <MotionBox
      component="aside"
      aria-label={isGroup ? "Group info" : "Contact info"}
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
        <PaneHeader>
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
            {screen !== "info" && (
              <IconButton
                edge="start"
                aria-label={`Back to ${isGroup ? "group" : "contact"} info`}
                onClick={() => setScreen("info")}
              >
                <BackIcon />
              </IconButton>
            )}
            <Typography
              variant="h6"
              component="h2"
              sx={{ flex: 1, pl: 0.5, fontSize: 17 }}
            >
              {title}
            </Typography>
          </Reveal>
          <IconButton
            edge="end"
            autoFocus
            aria-label={`Close ${isGroup ? "group" : "contact"} info`}
            onClick={onClose}
          >
            <CloseIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </PaneHeader>

        <SwapPane paneKey={screen} from={from}>
          {screen === "shared" && <SharedContent shared={shared} />}
          {screen === "add" && (
            <AddMembers
              group={contact}
              onAdd={groupActions.addMembers}
              onDone={() => setScreen("info")}
            />
          )}
          {screen === "info" && (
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
              {isGroup ? (
                <GroupHeader
                  group={contact}
                  canEdit={isAllowed(contact, currentUserId, "editInfo")}
                  actions={groupActions}
                />
              ) : (
                <Stack
                  sx={{
                    alignItems: "center",
                    textAlign: "center",
                    pt: space.item,
                  }}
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
                    sx={{
                      maxWidth: "100%",
                      fontSize: 22,
                      overflowWrap: "anywhere",
                    }}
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
              )}

              <Box sx={{ display: "flex", gap: 1.25 }}>
                <ActionTile
                  Icon={SearchIcon}
                  label="Search"
                  onClick={onSearch}
                />
              </Box>

              {/* People found through New chat have no email or phone until a chat exists */}
              {!isGroup &&
                (contact.about || contact.email || contact.createdAt) && (
                  <Box
                    sx={{
                      ...cardSx,
                      p: 2,
                      display: "flex",
                      flexDirection: "column",
                      gap: 1.25,
                    }}
                  >
                    {/* Each detail under its own label, so an email is never read as the about text */}
                    {[
                      ["About", contact.about],
                      ["Email", contact.email],
                      ["Phone", contact.phone],
                    ]
                      .filter(([, detail]) => detail)
                      .map(([label, detail]) => (
                        <Box key={label}>
                          <Typography
                            sx={{
                              fontSize: 13,
                              fontWeight: 600,
                              color: "text.secondary",
                            }}
                          >
                            {label}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: 14.5,
                              fontWeight: 600,
                              overflowWrap: "anywhere",
                            }}
                          >
                            {detail}
                          </Typography>
                        </Box>
                      ))}
                    {contact.createdAt && (
                      <Typography
                        sx={{ fontSize: 12.5, color: "text.secondary" }}
                      >
                        Joined {formatDay(contact.createdAt)}
                      </Typography>
                    )}
                  </Box>
                )}

              <Box sx={cardSx}>
                <InfoRow
                  label="Media, links and docs"
                  value={String(sharedCount)}
                  onClick={() => setScreen("shared")}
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
                    {shared.media.slice(0, 3).map(({ key, attachment }) => (
                      <MessageAttachment
                        key={key}
                        attachment={attachment}
                        sx={{ width: "100%", my: 0, aspectRatio: "1" }}
                      />
                    ))}
                  </Box>
                )}
              </Box>

              <Box sx={listCardSx}>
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

              {isGroup && (
                <>
                  <GroupMembers
                    group={contact}
                    currentUserId={currentUserId}
                    canAdd={isAllowed(contact, currentUserId, "addMembers")}
                    onAdd={() => setScreen("add")}
                    onOpenChat={onOpenChat}
                    actions={groupActions}
                  />
                  {isAdmin(contact, currentUserId) && (
                    <GroupSettings
                      settings={contact.settings}
                      onChange={(settings) => groupActions.update({ settings })}
                    />
                  )}
                  <Box sx={cardSx}>
                    <ButtonBase
                      onClick={() => leaving.show(true)}
                      sx={{ ...rowSx, color: "error.main" }}
                    >
                      <Logout sx={{ fontSize: 20 }} />
                      <Typography component="span" sx={labelSx}>
                        Exit group
                      </Typography>
                    </ButtonBase>
                  </Box>
                </>
              )}
            </Stack>
          )}
        </SwapPane>
      </Box>
      {leaving.value && (
        <ConfirmDialog
          title={`Exit "${getDisplayName(contact)}"?`}
          text="You will stop getting its messages, and the chat leaves your list."
          confirmLabel="Exit group"
          onConfirm={groupActions.leave}
          {...leaving.props}
        />
      )}
    </MotionBox>
  );
}
