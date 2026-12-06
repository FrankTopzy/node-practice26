import { createContext, useContext, useState, type ReactNode, useEffect, useRef, } from "react";
import type { User } from "./auth.types";
import { refreshSession, logoutUser } from "./auth.service";
import { setAccessToken as setAccessTokenInAxios } from "../../lib/axios";

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isInitializing: boolean;
  setAuth: (user: User, accessToken: string) => void;
  clearAuth: () => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);

  const hasInitialized = useRef(false);

  const setAuth = (user: User, accessToken: string) => {
    setUser(user);
    setAccessToken(accessToken);
    setAccessTokenInAxios(accessToken)
  };

  const clearAuth = () => {
    setUser(null);
    setAccessToken(null);
    setAccessTokenInAxios(null);
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      clearAuth();
    }
  };

  useEffect(() => {
    if (hasInitialized.current) return;

    hasInitialized.current = true;

    const initializeAuth = async () => {
      try {
        const data = await refreshSession();

        setAuth(data.user, data.accessToken);
      } catch {
        clearAuth();
      } finally {
        setIsInitializing(false);
      }
    };

    initializeAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, accessToken, isInitializing, logout, setAuth, clearAuth }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};