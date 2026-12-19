import ApiServices from "@/services/ApiServices";
import { USER_URLS } from "./urlHelper";

const userApiServices = {
  register: ({ username, email, password }) =>
    ApiServices.callPost(USER_URLS.REGISTER, { username, email, password }),

  login: (credentials) => ApiServices.callPost(USER_URLS.LOGIN, credentials),

  getUser: (userId, config) => ApiServices.callGet(USER_URLS.user(userId), undefined, config),

  updateProfile: (userId, payload) => ApiServices.callPut(USER_URLS.user(userId), payload),

  updateAvatar: (userId, imageFile) =>
    ApiServices.callFormdataPut(USER_URLS.avatar(userId), { image: imageFile }),
};

export default userApiServices;
