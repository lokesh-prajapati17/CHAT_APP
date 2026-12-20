import ApiServices from "@/services/ApiServices";
import { USER_URLS } from "./urlHelper";

const GUEST = { skipAuth: true };

/** Everything except the guest calls acts on the signed-in user. */
const userApiServices = {
  /** register and login resolve to { user, accessToken, expiresIn }. */
  register: ({ fullName, username, email, password }) =>
    ApiServices.callPost(
      USER_URLS.REGISTER,
      { fullName, username, email, password },
      GUEST,
    ),

  login: ({ identifier, password, remember }) =>
    ApiServices.callPost(
      USER_URLS.LOGIN,
      { identifier, password, remember },
      GUEST,
    ),

  logout: () => ApiServices.callPost(USER_URLS.LOGOUT, undefined, GUEST),

  isUsernameAvailable: (username, config) =>
    ApiServices.callGet(
      USER_URLS.USERNAME_AVAILABLE,
      { username },
      { ...config, ...GUEST },
    ).then(({ available }) => available),

  updateUser: (payload) => ApiServices.callPut(USER_URLS.ME, payload),

  updateAvatar: (imageFile) =>
    ApiServices.callFormdataPut(USER_URLS.AVATAR, { image: imageFile }),

  removeAvatar: () => ApiServices.callDelete(USER_URLS.AVATAR),

  /** `patch` holds only what changed, e.g. { appearance: { mode: "dark" } }. */
  updateSettings: (patch) => ApiServices.callPut(USER_URLS.SETTINGS, patch),
};

export default userApiServices;
