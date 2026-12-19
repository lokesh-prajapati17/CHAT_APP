import { MotionConfig } from "motion/react";
import { ToastHost } from "@/Components/common";
import AuthProvider from "@/context/AuthProvider";
import SettingsProvider from "@/context/SettingsProvider";
import AppRoutes from "@/routes/AppRoutes";
import { transitions } from "@/theme/motion";

export default function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <MotionConfig reducedMotion="user" transition={transitions.smooth}>
          <AppRoutes />
        </MotionConfig>
        <ToastHost />
      </SettingsProvider>
    </AuthProvider>
  );
}
