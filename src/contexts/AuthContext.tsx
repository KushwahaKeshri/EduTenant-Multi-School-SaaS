import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppUser, UserRole } from '../types';
import { AuthService } from '../services/authService';

interface AuthContextType {
  currentUser: AppUser | null;
  loading: boolean;
  switchRole: (role: UserRole, schoolId?: string) => Promise<void>;
  selectUser: (uid: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const user = await AuthService.getCurrentUser();
        setCurrentUser(user);
      } catch (err) {
        console.error('Failed to initialize auth state:', err);
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  const switchRole = async (role: UserRole, schoolId?: string) => {
    setLoading(true);
    try {
      const user = await AuthService.switchUserRole(role, schoolId);
      setCurrentUser(user);
    } finally {
      setLoading(false);
    }
  };

  const selectUser = async (uid: string) => {
    setLoading(true);
    try {
      const user = await AuthService.selectUser(uid);
      setCurrentUser(user);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('edutenant_active_user_uid');
    // switch to super admin or default
    switchRole('SCHOOL_ADMIN', 'school_greenwood_01');
  };

  return (
    <AuthContext.Provider value={{ currentUser, loading, switchRole, selectUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
