import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { authService } from "../services/authService";
import { setAuthToken } from "../services/apiClient";
import type { User } from "../types/auth";

const AUTH_TOKEN_KEY = "token";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  getProfile: () => Promise<User>;
  setToken: (token: string | null) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const persistToken = (token: string | null, setter: (value: string | null) => void) => {
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  }

  setAuthToken(token);
  setter(token);
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(
    localStorage.getItem(AUTH_TOKEN_KEY)
  );
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const setToken = useCallback(
    (value: string | null) => persistToken(value, setTokenState),
    []
  );

  const bootstrap = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setAuthToken(token);
    try {
      const profile = await authService.me();
      setUser(profile.user);
    } catch (error) {
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [token, setToken]);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  const login = useCallback(
    async (email: string, password: string) => {
      const { token: receivedToken, user: receivedUser } = await authService.login({
        email,
        password,
      });

      setToken(receivedToken);
      setUser(receivedUser);
    },
    [setToken]
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const { token: receivedToken, user: receivedUser } = await authService.register({
        name,
        email,
        password,
      });

      setToken(receivedToken);
      setUser(receivedUser);
    },
    [setToken]
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, [setToken]);

  const getProfile = useCallback(async () => {
    const profile = await authService.me();
    setUser(profile.user);
    return profile.user;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      login,
      register,
      logout,
      getProfile,
      setToken,
    }),
    [getProfile, loading, login, logout, register, setToken, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};
