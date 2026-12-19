import { Suspense } from "react";
import { Outlet } from "react-router";
import Box from "@mui/material/Box";
import { Loader } from "@/Components/atoms";

export default function MainLayout() {
  return (
    <Box component="main" sx={{ height: "100dvh", overflowY: "auto" }}>
      <Suspense fallback={<Loader />}>
        <Outlet />
      </Suspense>
    </Box>
  );
}
