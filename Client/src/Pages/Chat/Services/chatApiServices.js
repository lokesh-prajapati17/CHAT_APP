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

  sendMessage: ({ to, text }) =>
    ApiServices.callPost(CHAT_URLS.MESSAGES, { to, text }),

  readMessages: (contactId) =>
    ApiServices.callPut(CHAT_URLS.READ_MESSAGES, { contactId }),
};

export default chatApiServices;
