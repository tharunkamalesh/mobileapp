import React, { createContext, useContext, useEffect, useState } from 'react';
import { localAuth } from '../services/localDatabase';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (
    email: string,
    pass: string,
    displayName: string,
    role: UserRole,
    phone?: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const activeUser = await localAuth.getCurrentUser();
      setUser(activeUser);
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = async (email: string, pass: string) => {
    const profile = await localAuth.login(email, pass);
    setUser(profile);
  };

  const register = async (
    email: string,
    pass: string,
    displayName: string,
    role: UserRole,
    phone?: string
  ) => {
    const profile = await localAuth.register(email, pass, displayName, role, phone);
    setUser(profile);
  };

  const logout = async () => {
    await localAuth.logout();
    setUser(null);
  };

  const resetPassword = async (email: string) => {
    await localAuth.resetPassword(email);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
