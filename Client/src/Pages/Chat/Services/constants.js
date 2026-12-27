export const CHAT_PATHS = {
  HOME: "/",
};

// Must match the server's socket/index.js
export const SOCKET_EVENTS = {
  NEW_MESSAGE: "message:new",
  MESSAGES_READ: "messages:read",
  MESSAGE_REACTION: "message:reaction",
  MESSAGE_DELETED: "message:deleted",
  ONLINE_USERS: "users:online",
  PINS_CHANGED: "messages:pins",
  GROUP_UPDATED: "group:updated",
  GROUP_REMOVED: "group:removed",
  TYPING: "typing",
};

export const JUMP_PAGE_SIZE = 100; // older messages loaded at once to reach a pinned or quoted one

// Typing: re-sent this often while it goes on, stopped after this long without a key,
// and dropped by the receiver after this long without hearing it again.
export const TYPING_REFRESH_MS = 2000;
export const TYPING_IDLE_MS = 3000;
export const TYPING_EXPIRE_MS = 5000;

export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_ATTACHMENTS = 10; // per message, must match the server's maxAttachments
export const MAX_ATTACHMENT_MB = 50; // must match the server's maxAttachmentSize
export const MAX_FORWARD_CHATS = 5; // must match the server's Message/controller.js
// Must match the server's Group/model.js
export const MAX_GROUP_MEMBERS = 256;
export const MAX_GROUP_NAME = 100;
export const MAX_GROUP_DESCRIPTION = 500;
export const DELETE_FOR_EVERYONE_MS = 5 * 60 * 1000; // must match the server's Message/controller.js
export const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];
export const SEARCH_DELAY_MS = 300;

// The server filters the chats: keys must match its User/controller.js
export const CHAT_FILTERS = [
  { key: "all", label: "All", emptyText: "No chats yet. Tap + to start one." },
  { key: "unread", label: "Unread", emptyText: "You're all caught up" },
  { key: "favourites", label: "Favourites", emptyText: "Favourites are coming soon" },
  { key: "groups", label: "Groups", emptyText: "No groups yet. Tap + to create one." },
];
