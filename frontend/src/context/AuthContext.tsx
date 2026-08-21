import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  getCurrentUser,
  login,
  logout,
} from "../services/authService";

interface AuthContextValue {
  isAuthenticated: boolean;
  loading: boolean;

  loginUser: (
    email: string,
    password: string
  ) => Promise<void>;

  logoutUser: () => void;
}

const AuthContext =
  createContext<
    AuthContextValue | undefined
  >(undefined);

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [
    isAuthenticated,
    setIsAuthenticated,
  ] = useState(false);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    const user =
      getCurrentUser();

    setIsAuthenticated(
      Boolean(user)
    );

    setLoading(false);
  }, []);

  async function loginUser(
    email: string,
    password: string
  ) {
    await login(
      email,
      password
    );

    setIsAuthenticated(true);
  }

  function logoutUser() {
    logout();

    setIsAuthenticated(false);
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        loading,
        loginUser,
        logoutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}