import {
  createContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  getCurrentUser,
  loginUser,
  signupUser,
} from "../services/authService";

import type {
  AuthUser,
} from "../types/auth";

interface SignupData {
  name: string;
  email: string;
  password: string;
}

interface LoginData {
  email: string;
  password: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signup: (
    data: SignupData
  ) => Promise<void>;
  login: (
    data: LoginData
  ) => Promise<void>;
  logout: () => void;
}

export const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined
  );

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] =
    useState<AuthUser | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  useEffect(() => {
    const token =
      localStorage.getItem("auth_token");

    if (!token) {
      setIsLoading(false);
      return;
    }

    getCurrentUser()
      .then((response) => {
        setUser(response.data);
      })
      .catch(() => {
        localStorage.removeItem(
          "auth_token"
        );

        setUser(null);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const signup = async (
    data: SignupData
  ): Promise<void> => {
    const response =
      await signupUser(data);

    localStorage.setItem(
      "auth_token",
      response.data.token
    );

    setUser(response.data.user);
  };

  const login = async (
    data: LoginData
  ): Promise<void> => {
    const response =
      await loginUser(data);

    localStorage.setItem(
      "auth_token",
      response.data.token
    );

    setUser(response.data.user);
  };

  const logout = (): void => {
    localStorage.removeItem(
      "auth_token"
    );

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated:
          user !== null,
        isLoading,
        signup,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}