import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { AuthUser } from '../types';
import { getCurrentUser, loginUser, logoutUser, createUser } from '../lib/store';

interface AuthContextValue {
  user: AuthUser | null;
  login: (email: string, password: string) => void;
  signup: (name: string, email: string, password: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(getCurrentUser);

  const login = useCallback((email: string, password: string) => {
    const authUser = loginUser(email, password);
    setUser(authUser);
  }, []);

  const signup = useCallback((name: string, email: string, password: string) => {
    createUser(name, email, password, 'member');
    const authUser = loginUser(email, password);
    setUser(authUser);
  }, []);

  const logout = useCallback(() => {
    logoutUser();
    setUser(null);
  }, []);

  return <AuthContext.Provider value={{ user, login, signup, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
