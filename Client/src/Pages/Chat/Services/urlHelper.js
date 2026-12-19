export const CHAT_URLS = {
  MESSAGES: "/messages",
  READ_MESSAGES: "/messages/read",
  chats: (userId) => `/users/${userId}/chats`,
  users: (userId) => `/users/${userId}/contacts`,
};
