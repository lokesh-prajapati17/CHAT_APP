import { Navigate, Outlet, useLocation } from "react-router";
import { Loader } from "@/Components/atoms";
import useAuth from "@/hooks/useAuth";
import { USER_PATHS } from "@/Pages/User/Services/constants";

/** Only signed-in users may pass; everyone else goes to the login page. */
export default function ProtectedRoute() {
  const { checking, isAuthenticated } = useAuth();
  const location = useLocation();

  if (checking) return <Loader />;
  if (!isAuthenticated) {
    return (
      <Navigate to={USER_PATHS.LOGIN} replace state={{ from: location }} />
    );
  }
  return <Outlet />;
}
