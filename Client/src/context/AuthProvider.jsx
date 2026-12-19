import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./AuthContext";
import storage from "@/utils/storage";
import { clearSession, onSessionEnded, refreshSession, startSession } from "@/services/session";
import { disconnectSocket } from "@/services/socketService";
import toastService from "@/services/toastService";
import userApiServices from "@/Pages/User/Services/userApiServices";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(() => storage.getUser());
  // True while the saved user's session is being confirmed after a page load.
  const [checking, setChecking] = useState(() => Boolean(storage.getUser()));
  const userId = user?._id;

  useEffect(() => {
    if (user) storage.setUser(user);
    else storage.clear();
  }, [user]);

  useEffect(() => {
    onSessionEnded(() => {
      disconnectSocket();
      setUser(null);
      toastService.info("Please sign in again to continue.", { title: "Your session has ended", id: "session-ended" });
    });
    if (!storage.getUser()) return;
    refreshSession()
      .then((session) => setUser(session.user))
      .catch(() => {}) // offline: keep using the saved copy
      .finally(() => setChecking(false));
  }, []);

  // Tabs share one session: follow a sign in or sign out made in another tab.
  useEffect(() => {
    const handleStorage = () => {
      if (storage.getUser()?._id !== userId) window.location.reload();
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [userId]);

  /** Takes the answer of the login and register calls. */
  const login = useCallback((session) => {
    startSession(session);
    setUser(session.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await userApiServices.logout();
    } catch (error) {
      // Still signed in on the server, so do not pretend otherwise.
      toastService.apiError(error, { title: "Could not log out" });
      return;
    }
    disconnectSocket();
    clearSession();
    setUser(null);
  }, []);

  // updateUser also accepts a function of the current user, like setState.
  const value = useMemo(
    () => ({ user, checking, isAuthenticated: Boolean(user), login, updateUser: setUser, logout }),
    [user, checking, login, logout]
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
