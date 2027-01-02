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

  /** `message` is { to, text, formats, replyTo, files }. `replyTo` is an id. */
  sendMessage: ({ files = [], ...message }) =>
    files.length
      ? ApiServices.callFormdataPost(
          CHAT_URLS.MESSAGES,
          { ...message, files },
          {
            timeout: 0, // large files can take a while
            formSerializer: { indexes: null }, // every file under the name "files", not "files[]"
          },
        )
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

  /** Clears the chat only for the signed-in user. Resolves to { clearedAt }. */
  clearChat: (contactId) => ApiServices.callDelete(CHAT_URLS.MESSAGES, { contactId }),

  // Groups: each call resolves to the group as it is afterwards.

  /** `group` is { name, description, members: [userId], image? }. */
  createGroup: ({ members, ...group }) =>
    ApiServices.callFormdataPost(CHAT_URLS.GROUPS, { ...group, members: JSON.stringify(members) }),

  /** `changes` is { name?, description?, settings? }. */
  updateGroup: (groupId, changes) => ApiServices.callPut(CHAT_URLS.group(groupId), changes),

  setGroupAvatar: (groupId, image) =>
    ApiServices.callFormdataPut(CHAT_URLS.groupAvatar(groupId), { image }),

  removeGroupAvatar: (groupId) => ApiServices.callDelete(CHAT_URLS.groupAvatar(groupId)),

  addGroupMembers: (groupId, userIds) =>
    ApiServices.callPost(CHAT_URLS.groupMembers(groupId), { userIds }),

  /** `role` is "admin" or "member". */
  setMemberRole: (groupId, userId, role) =>
    ApiServices.callPut(CHAT_URLS.groupMember(groupId, userId), { role }),

  /** Removes someone, or with your own id leaves the group. */
  removeGroupMember: (groupId, userId) =>
    ApiServices.callDelete(CHAT_URLS.groupMember(groupId, userId)),

  readMessages: (contactId) =>
    ApiServices.callPut(CHAT_URLS.READ_MESSAGES, { contactId }),
};

export default chatApiServices;
