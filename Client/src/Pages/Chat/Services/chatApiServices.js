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

  /** `message` is { to, text, replyTo, file }. The last two, an id and a File, are optional. */
  sendMessage: (message) =>
    message.file
      ? ApiServices.callFormdataPost(CHAT_URLS.MESSAGES, message, { timeout: 0 }) // large files can take a while
      : ApiServices.callPost(CHAT_URLS.MESSAGES, message),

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
