
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('clinic_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    // 1. 優先檢查核心管理員 (chin)
    if (username === 'chin' && password === 'akv2600') {
      const adminUser: User = { id: 'admin-1', username: 'chin', role: UserRole.ADMIN, displayName: '系統管理員' };
      setUser(adminUser);
      localStorage.setItem('clinic_user', JSON.stringify(adminUser));
      return true;
    }
    
    // 2. 檢查 localStorage 中的帳號資料 (SettingsView 中新增的帳號)
    const savedAccountsJson = localStorage.getItem('clinic_accounts');
    if (savedAccountsJson) {
      const accounts = JSON.parse(savedAccountsJson);
      const foundAccount = accounts.find((acc: any) => 
        acc.username === username && 
        acc.password === password && 
        acc.status === 'Active'
      );

      if (foundAccount) {
        const loginUser: User = {
          id: foundAccount.id,
          username: foundAccount.username,
          role: foundAccount.role as UserRole,
          displayName: foundAccount.displayName
        };
        setUser(loginUser);
        localStorage.setItem('clinic_user', JSON.stringify(loginUser));
        return true;
      }
    }

    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('clinic_user');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
