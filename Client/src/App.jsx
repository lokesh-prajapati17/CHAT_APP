import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { ToastContainer } from "react-toastify";
import AuthProvider from "@/context/AuthProvider";
import AppRoutes from "@/routes/AppRoutes";
import theme from "@/theme/theme";

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
      <ToastContainer position="top-right" autoClose={3000} newestOnTop pauseOnFocusLoss={false} />
    </ThemeProvider>
  );
}
