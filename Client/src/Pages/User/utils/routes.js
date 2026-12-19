import { lazy } from "react";
import { USER_PATHS } from "../Services/constants";

const Login = lazy(() => import("../Login"));
const Register = lazy(() => import("../Register"));

/**
 * access: "guest"   → only when signed out
 *         "private" → only when signed in
 *         "public"  → always
 */
const userRoutes = [
  { path: USER_PATHS.LOGIN, Component: Login, access: "guest" },
  { path: USER_PATHS.REGISTER, Component: Register, access: "guest" },
];

export default userRoutes;
