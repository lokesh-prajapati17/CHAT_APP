import ApiServices from "@/services/ApiServices";
import { CHAT_URLS } from "./urlHelper";

const chatApiServices = {
  getUsers: (userId, config) => ApiServices.callGet(CHAT_URLS.users(userId), undefined, config),

  getMessages: ({ from, to }, config) => ApiServices.callGet(CHAT_URLS.MESSAGES, { from, to }, config),

  sendMessage: ({ from, to, text }) => ApiServices.callPost(CHAT_URLS.MESSAGES, { from, to, text }),

  readMessages: ({ userId, contactId }) => ApiServices.callPut(CHAT_URLS.READ_MESSAGES, { userId, contactId }),
};

export default chatApiServices;
