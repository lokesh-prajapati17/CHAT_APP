export const USER_URLS = {
  REGISTER: "/users/register",
  LOGIN: "/users/login",
  user: (userId) => `/users/${userId}`,
  avatar: (userId) => `/users/${userId}/avatar`,
  settings: (userId) => `/users/${userId}/settings`,
};
