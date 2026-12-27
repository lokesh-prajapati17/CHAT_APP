import ApiServices from "@/services/ApiServices";
import { CHAT_URLS } from "./urlHelper";

const chatApiServices = {
  /** People already chatted with, newest first. `query` is { search, filter }. */
  getChats: (query, config) =>
    ApiServices.callGet(CHAT_URLS.CHATS, query, config),

  /** People to start a chat with, filtered by name or username. */
  getUsers: (search, config) =>
    ApiServices.callGet(CHAT_URLS.USERS, { search }, config),

  /**
   * One page of a chat, oldest first: { messages, hasMore }, and on the first page `pinned` too.
   * `before` is the oldest message loaded so far; `limit` defaults to the server's page size.
   */
  getMessages: (contactId, { before, limit } = {}, config) =>
    ApiServices.callGet(CHAT_URLS.MESSAGES, { contactId, before, limit }, config),

  /** `message` is { to, text, formats, replyTo, file }. `replyTo` is an id. */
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

  /** Resolves to { pinned }: the chat's pins, oldest first. */
  pinMessage: (messageId, pinned) =>
    ApiServices.callPut(CHAT_URLS.pin(messageId), { pinned }),

  /** Deletes only for the signed-in user, unless `everyone` is true. */
  deleteMessage: (messageId, everyone) =>
    ApiServices.callDelete(CHAT_URLS.message(messageId), { everyone }),

  readMessages: (contactId) =>
    ApiServices.callPut(CHAT_URLS.READ_MESSAGES, { contactId }),
};

export default chatApiServices;
