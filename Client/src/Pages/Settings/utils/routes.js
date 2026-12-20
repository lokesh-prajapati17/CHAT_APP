import { lazy } from "react";
import { SETTINGS_PATHS } from "../Services/constants";

const Settings = lazy(() => import("../Settings"));

const settingsRoutes = [
  { path: SETTINGS_PATHS.ROUTE, Component: Settings, access: "private" },
];

export default settingsRoutes;
