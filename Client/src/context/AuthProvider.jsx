import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./AuthContext";
import storage from "@/utils/storage";
import { disconnectSocket } from "@/services/socketService";
import userApiServices from "@/Pages/User/Services/userApiServices";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(() => storage.getUser());
  const userId = user?._id;

  useEffect(() => {
    if (user) storage.setUser(user);
    else storage.clear();
  }, [user]);

  // The saved copy may be old: pick up changes made on another device.
  useEffect(() => {
    if (!userId) return undefined;
    const controller = new AbortController();
    userApiServices
      .getUser(userId, { signal: controller.signal })
      .then(setUser)
      .catch(() => {}); // keep using the saved copy
    return () => controller.abort();
  }, [userId]);

  const logout = useCallback(() => {
    disconnectSocket();
    setUser(null);
  }, []);

  // updateUser also accepts a function of the current user, like setState.
  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), login: setUser, updateUser: setUser, logout }),
    [user, logout]
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
