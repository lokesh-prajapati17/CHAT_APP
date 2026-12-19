import ApiServices from "@/services/ApiServices";
import { USER_URLS } from "./urlHelper";

const userApiServices = {
  register: ({ username, email, password }) =>
    ApiServices.callPost(USER_URLS.REGISTER, { username, email, password }),

  login: (credentials) => ApiServices.callPost(USER_URLS.LOGIN, credentials),

  getUser: (userId, config) => ApiServices.callGet(USER_URLS.user(userId), undefined, config),

  updateUser: (userId, payload) => ApiServices.callPut(USER_URLS.user(userId), payload),

  updateAvatar: (userId, imageFile) =>
    ApiServices.callFormdataPut(USER_URLS.avatar(userId), { image: imageFile }),

  /** `patch` holds only what changed, e.g. { appearance: { mode: "dark" } }. */
  updateSettings: (userId, patch) => ApiServices.callPut(USER_URLS.settings(userId), patch),
};

export default userApiServices;
