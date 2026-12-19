import { useCallback, useMemo, useState } from "react";
import { AuthContext } from "./AuthContext";
import storage from "@/utils/storage";
import { disconnectSocket } from "@/services/socketService";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(() => storage.getUser());

  const saveUser = useCallback((nextUser) => {
    storage.setUser(nextUser);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    storage.clear();
    disconnectSocket();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), login: saveUser, updateUser: saveUser, logout }),
    [user, saveUser, logout]
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
