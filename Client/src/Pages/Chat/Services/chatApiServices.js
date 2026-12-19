import ApiServices from "@/services/ApiServices";
import { CHAT_URLS } from "./urlHelper";

const chatApiServices = {
  getContacts: (userId, config) => ApiServices.callGet(CHAT_URLS.contacts(userId), undefined, config),

  getConversation: ({ from, to }, config) => ApiServices.callGet(CHAT_URLS.MESSAGES, { from, to }, config),

  sendMessage: ({ from, to, text }) => ApiServices.callPost(CHAT_URLS.MESSAGES, { from, to, text }),

  markRead: ({ userId, contactId }) => ApiServices.callPut(CHAT_URLS.MARK_READ, { userId, contactId }),
};

export default chatApiServices;
