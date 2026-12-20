import { createBrowserRouter, Navigate, RouterProvider } from "react-router";
import { GuestRoute, MainLayout, ProtectedRoute } from "@/Components/common";
import userRoutes from "@/Pages/User/utils/routes";
import chatRoutes from "@/Pages/Chat/utils/routes";
import settingsRoutes from "@/Pages/Settings/utils/routes";

// Register every module's routes here.
const moduleRoutes = [...userRoutes, ...chatRoutes, ...settingsRoutes];

const byAccess = (access) =>
  moduleRoutes
    .filter((route) => route.access === access)
    .map(({ path, Component }) => ({ path, Component }));

const router = createBrowserRouter([
  {
    Component: MainLayout,
    children: [
      { Component: GuestRoute, children: byAccess("guest") },
      { Component: ProtectedRoute, children: byAccess("private") },
      ...byAccess("public"),
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

export default function AppRoutes() {
  return <RouterProvider router={router} />;
}
