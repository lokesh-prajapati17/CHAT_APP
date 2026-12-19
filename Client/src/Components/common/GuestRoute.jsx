import { Navigate, Outlet, useLocation } from "react-router";
import useAuth from "@/hooks/useAuth";
import { CHAT_PATHS } from "@/Pages/Chat/Services/constants";

/** Pages such as login/register that signed-in users should not see. */
export default function GuestRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (isAuthenticated) {
    // Return to the page ProtectedRoute bounced the user from, if any.
    return <Navigate to={location.state?.from?.pathname || CHAT_PATHS.HOME} replace />;
  }
  return <Outlet />;
}
