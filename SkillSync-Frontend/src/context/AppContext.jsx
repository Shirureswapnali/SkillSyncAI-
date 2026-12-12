
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

import { users } from "../data/mockData";

const C = createContext(null);

function getStoredUser() {
  try {
    const savedUser = localStorage.getItem("skillsync_user_data");
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    return null;
  }
}

export function AppProvider({ children }) {
  const [storedUser, setStoredUser] = useState(getStoredUser);

  const [role, setRole] = useState(() => {
    return (
      localStorage.getItem("skillsync-role") ||
      getStoredUser()?.role ||
      "Client"
    );
  });

  const [userId, setUserId] = useState(() => {
    return (
      localStorage.getItem("skillsync-user") ||
      getStoredUser()?.id ||
      "client-1"
    );
  });

  useEffect(() => {
    localStorage.setItem("skillsync-role", role);
  }, [role]);

  useEffect(() => {
    localStorage.setItem("skillsync-user", userId);
  }, [userId]);

  useEffect(() => {
    if (storedUser) {
      localStorage.setItem(
        "skillsync_user_data",
        JSON.stringify(storedUser)
      );
    } else {
      localStorage.removeItem("skillsync_user_data");
    }
  }, [storedUser]);

  // Use the real backend user when logged in.
  // Keep mock fallback for existing demo pages.
  const mockUser = users.find((u) => u.id === userId) || users[0];
  const user = storedUser || mockUser;

  const value = useMemo(
    () => ({
      role,
      setRole,
      user,
      userId,
      setUserId,
      setUser: setStoredUser
    }),
    [role, user, userId]
  );

  return <C.Provider value={value}>{children}</C.Provider>;
}

export const useApp = () => useContext(C);
