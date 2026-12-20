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
};

export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_ATTACHMENTS = 10; // sent at once, one message each
export const MAX_ATTACHMENT_MB = 50; // must match the server's maxAttachmentSize
export const MAX_FORWARD_CHATS = 5; // must match the server's Message/controller.js
export const DELETE_FOR_EVERYONE_MS = 5 * 60 * 1000; // must match the server's Message/controller.js
export const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];
export const SEARCH_DELAY_MS = 300;

export const CHAT_FILTERS = {
  ALL: "All",
  UNREAD: "Unread",
  FAVOURITES: "Favourites",
  GROUPS: "Groups",
};
