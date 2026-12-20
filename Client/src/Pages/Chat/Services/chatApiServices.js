import ApiServices from "@/services/ApiServices";
import { CHAT_URLS } from "./urlHelper";

const chatApiServices = {
  /** People the signed-in user has already chatted with. */
  getChats: (config) =>
    ApiServices.callGet(CHAT_URLS.CHATS, undefined, config),

  /** People to start a chat with, filtered by name or username. */
  getUsers: (search, config) =>
    ApiServices.callGet(CHAT_URLS.USERS, { search }, config),

  getMessages: (contactId, config) =>
    ApiServices.callGet(CHAT_URLS.MESSAGES, { contactId }, config),

  /** `replyTo` is the id of the message being answered, if any. */
  sendMessage: ({ to, text, replyTo }) =>
    ApiServices.callPost(CHAT_URLS.MESSAGES, { to, text, replyTo }),

  /** Resolves to the new messages, one per id in `to`. */
  forwardMessage: (messageId, to) =>
    ApiServices.callPost(CHAT_URLS.FORWARD, { messageId, to }),

  /** `emoji` null removes the reaction. */
  reactToMessage: (messageId, emoji) =>
    ApiServices.callPut(CHAT_URLS.reaction(messageId), { emoji }),

  starMessage: (messageId, starred) =>
    ApiServices.callPut(CHAT_URLS.star(messageId), { starred }),

  /** Deletes only for the signed-in user, unless `everyone` is true. */
  deleteMessage: (messageId, everyone) =>
    ApiServices.callDelete(CHAT_URLS.message(messageId), { everyone }),

  readMessages: (contactId) =>
    ApiServices.callPut(CHAT_URLS.READ_MESSAGES, { contactId }),
};

export default chatApiServices;
