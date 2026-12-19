import { Navigate, Outlet, useLocation } from "react-router";
import useAuth from "@/hooks/useAuth";
import { USER_PATHS } from "@/Pages/User/Services/constants";

/** Only signed-in users may pass; everyone else goes to the login page. */
export default function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={USER_PATHS.LOGIN} replace state={{ from: location }} />;
  }
  return <Outlet />;
}
