import { useMemo } from "react";
import GroupAdd from "@mui/icons-material/GroupAddOutlined";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import { UserAvatar } from "@/Components/atoms";
import useOverlay from "@/hooks/useOverlay";
import { getDisplayName } from "@/utils/helpers";
import { isAdmin } from "../utils/groups";
import ConfirmDialog from "./ConfirmDialog";
import { labelSx, listCardSx, rowSx } from "./infoStyles";

const ROLE_LABELS = { owner: "Group owner", admin: "Admin" };
const ROLE_ORDER = { owner: 0, admin: 1, member: 2 };

/**
 * The members of `group`: you first, then the owner, admins and everyone else by name.
 * Admins manage the others from a member's menu; anyone can message a member from it.
 */
export default function GroupMembers({
  group,
  currentUserId,
  canAdd,
  onAdd,
  onOpenChat,
  actions,
}) {
  const menu = useOverlay(); // of { member, anchorEl }
  const removing = useOverlay(); // of a member
  const amAdmin = isAdmin(group, currentUserId);
  const members = useMemo(
    () =>
      [...group.members].sort(
        (a, b) =>
          (b.user._id === currentUserId) - (a.user._id === currentUserId) ||
          ROLE_ORDER[a.role] - ROLE_ORDER[b.role] ||
          getDisplayName(a.user).localeCompare(getDisplayName(b.user)),
      ),
    [group.members, currentUserId],
  );

  const chosen = menu.value?.member;
  const name = chosen && getDisplayName(chosen.user);
  const canManage = amAdmin && chosen && chosen.role !== "owner";
  const run = (action) => () => {
    menu.props.onClose();
    action();
  };

  return (
    <Box sx={listCardSx}>
      <Typography
        sx={{
          px: 2,
          py: 1.5,
          fontSize: 13,
          fontWeight: 600,
          color: "text.secondary",
        }}
      >
        {group.members.length} members
      </Typography>
      {canAdd && (
        <ButtonBase onClick={onAdd} sx={rowSx}>
          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: "primary.main",
              color: "primary.contrastText",
            }}
          >
            <GroupAdd sx={{ fontSize: 20 }} />
          </Avatar>
          <Typography component="span" sx={labelSx}>
            Add members
          </Typography>
        </ButtonBase>
      )}
      {members.map((member) => {
        const isMe = member.user._id === currentUserId;
        return (
          <ButtonBase
            key={member.user._id}
            disabled={isMe}
            aria-haspopup="menu"
            onClick={(event) =>
              menu.show({ member, anchorEl: event.currentTarget })
            }
            sx={{ ...rowSx, minHeight: 60, "&.Mui-disabled": { opacity: 1 } }}
          >
            <UserAvatar user={member.user} size={36} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography noWrap sx={{ fontSize: 14.5, fontWeight: 600 }}>
                {isMe ? "You" : getDisplayName(member.user)}
              </Typography>
              <Typography
                noWrap
                sx={{ fontSize: 12.5, color: "text.secondary" }}
              >
                {member.user.about || `@${member.user.username}`}
              </Typography>
            </Box>
            {ROLE_LABELS[member.role] && (
              <Typography
                component="span"
                sx={{
                  flexShrink: 0,
                  px: 0.75,
                  py: 0.25,
                  borderRadius: 0.75,
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: "primary.main",
                  bgcolor: "chat.accentSoft",
                }}
              >
                {ROLE_LABELS[member.role]}
              </Typography>
            )}
          </ButtonBase>
        );
      })}

      <Menu
        anchorEl={menu.value?.anchorEl}
        {...menu.props}
        slotProps={{ transition: { onExited: menu.props.onExited } }}
      >
        {chosen && (
          <MenuItem onClick={run(() => onOpenChat(chosen.user))}>
            Message {name}
          </MenuItem>
        )}
        {canManage && (
          <MenuItem
            onClick={run(() =>
              actions.setRole(
                chosen.user._id,
                chosen.role === "admin" ? "member" : "admin",
              ),
            )}
          >
            {chosen.role === "admin" ? "Dismiss as admin" : "Make group admin"}
          </MenuItem>
        )}
        {canManage && (
          <MenuItem
            onClick={run(() => removing.show(chosen))}
            sx={{ color: "error.main" }}
          >
            Remove {name}
          </MenuItem>
        )}
      </Menu>
      {removing.value && (
        <ConfirmDialog
          title={`Remove ${getDisplayName(removing.value.user)}?`}
          text={`They will no longer get messages from "${getDisplayName(group)}".`}
          confirmLabel="Remove"
          onConfirm={() => actions.removeMember(removing.value.user._id)}
          {...removing.props}
        />
      )}
    </Box>
  );
}
