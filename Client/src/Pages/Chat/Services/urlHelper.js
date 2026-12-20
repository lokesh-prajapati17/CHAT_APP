export const CHAT_URLS = {
  MESSAGES: "/messages",
  READ_MESSAGES: "/messages/read",
  FORWARD: "/messages/forward",
  reaction: (id) => `/messages/${id}/reaction`,
  star: (id) => `/messages/${id}/star`,
  message: (id) => `/messages/${id}`,
  CHATS: "/users/me/chats",
  USERS: "/users/me/contacts",
};
