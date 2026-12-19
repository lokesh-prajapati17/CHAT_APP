import { lazy } from "react";
import { CHAT_PATHS } from "../Services/constants";

const Chat = lazy(() => import("../Chat"));

const chatRoutes = [{ path: CHAT_PATHS.HOME, Component: Chat, access: "private" }];

export default chatRoutes;
