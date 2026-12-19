import { Suspense } from "react";
import { Outlet } from "react-router";
import Box from "@mui/material/Box";
import AppHeader from "./AppHeader";
import { Loader } from "@/Components/atoms";

export default function MainLayout() {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <AppHeader />
      <Box component="main" sx={{ flex: 1, minHeight: 0 }}>
        <Suspense fallback={<Loader />}>
          <Outlet />
        </Suspense>
      </Box>
    </Box>
  );
}
