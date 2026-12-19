export const SETTINGS_PATHS = {
  HOME: "/settings",
  ROUTE: "/settings/:section?",
  section: (key) => `/settings/${key}`,
};
