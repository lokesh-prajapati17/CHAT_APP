import { getDisplayName } from "@/utils/helpers";

/** A member or former member of a group, by id. */
export const findPerson = (group, userId) =>
  group?.members?.find(({ user }) => user._id === userId)?.user ??
  group?.pastMembers?.find(({ _id }) => _id === userId);

/** "You", or the name of the person who sent a message in `chat` (a person or a group). */
export const getSenderName = (senderId, chat, currentUserId) => {
  if (senderId === currentUserId) return "You";
  if (!chat?.isGroup) return getDisplayName(chat);
  return getDisplayName(findPerson(chat, senderId)) || "Former member";
};

export const firstName = (name) => name.split(" ")[0];

export const getRole = (group, userId) =>
  group.members.find(({ user }) => user._id === userId)?.role;

export const isAdmin = (group, userId) =>
  ["owner", "admin"].includes(getRole(group, userId));

/** Whether `userId` may do what a group setting (editInfo, sendMessages, addMembers) controls. */
export const isAllowed = (group, userId, setting) =>
  group.settings[setting] === "all" ? Boolean(getRole(group, userId)) : isAdmin(group, userId);

/** Messages sent up to this time are read by every other member (their lastReadAt), or null. */
export const getReadUpTo = (group, userId) => {
  const others = group.members.filter(({ user }) => user._id !== userId);
  if (!others.length) return null;
  return Math.min(...others.map(({ lastReadAt }) => new Date(lastReadAt).getTime()));
};

/** "Riya, Aman, You": the members, for the chat header. */
export const getMemberNames = (group, currentUserId) =>
  [
    ...group.members
      .filter(({ user }) => user._id !== currentUserId)
      .map(({ user }) => getDisplayName(user)),
    "You",
  ].join(", ");

/** "typing…" in a person's chat; "Riya is typing…" or "2 people are typing…" in a group. */
export const getTypingText = (typerIds, chat) => {
  if (!chat?.isGroup) return "typing…";
  const names = typerIds.map((id) => firstName(getDisplayName(findPerson(chat, id)) || "Someone"));
  if (names.length === 1) return `${names[0]} is typing…`;
  if (names.length === 2) return `${names[0]} and ${names[1]} are typing…`;
  return `${names.length} people are typing…`;
};

const SETTING_TEXT = {
  editInfo: "edit the group info",
  sendMessages: "send messages",
  addMembers: "add members",
};

/** The text of a group notice: "Riya added you", "You changed the group name to "Trip"". */
export const describeNotice = ({ sender, system }, group, currentUserId) => {
  const actor = getSenderName(sender, group, currentUserId);
  const targets = (system.targets ?? [])
    .map((id) => (id === currentUserId ? "you" : getSenderName(id, group, currentUserId)))
    .join(", ");
  const { value } = system;
  switch (system.action) {
    case "created":
      return `${actor} created group "${value}"`;
    case "added":
      return `${actor} added ${targets}`;
    case "removed":
      return `${actor} removed ${targets}`;
    case "left":
      return `${actor} left`;
    case "promoted":
      return `${actor} made ${targets} an admin`;
    case "demoted":
      return `${actor} dismissed ${targets} as admin`;
    case "renamed":
      return `${actor} changed the group name to "${value}"`;
    case "description":
      return `${actor} changed the group description`;
    case "photo":
      return value === "removed" ? `${actor} removed the group photo` : `${actor} changed the group photo`;
    case "settings": {
      const [key, who] = value.split(":");
      return `${actor} allowed ${who === "all" ? "all members" : "only admins"} to ${SETTING_TEXT[key]}`;
    }
    default:
      return "";
  }
};
