import { ToastContainer } from "react-toastify";
import AuthProvider from "@/context/AuthProvider";
import SettingsProvider from "@/context/SettingsProvider";
import AppRoutes from "@/routes/AppRoutes";

export default function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <AppRoutes />
      </SettingsProvider>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        newestOnTop
        pauseOnFocusLoss={false}
      />
    </AuthProvider>
  );
}
