import { ToastContainer } from "react-toastify";
import AuthProvider from "@/context/AuthProvider";
import ColorModeProvider from "@/context/ColorModeProvider";
import AppRoutes from "@/routes/AppRoutes";

export default function App() {
  return (
    <ColorModeProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
      <ToastContainer position="top-center" autoClose={3000} newestOnTop pauseOnFocusLoss={false} />
    </ColorModeProvider>
  );
}
