'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/types';
import api from '@/lib/api';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isCustomer: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: { name: string; email: string; password: string; image?: string; phone?: string }) => Promise<User>;
  googleLogin: (googleData: { name: string; email: string; image?: string }) => Promise<User>;
  logout: () => void;
  updateUser: (updatedData: Partial<User>) => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize auth from localStorage on mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = localStorage.getItem('salonbook_token');
        const storedUser = localStorage.getItem('salonbook_user');

        if (storedToken) {
          setToken(storedToken);
          if (storedUser) {
            try {
              setUser(JSON.parse(storedUser));
            } catch (e) {
              console.error('Failed to parse cached user', e);
            }
          }

          // Fetch fresh user profile from server
          try {
            const res = await api.get('/auth/me');
            if (res.data.success && res.data.user) {
              setUser(res.data.user);
              localStorage.setItem('salonbook_user', JSON.stringify(res.data.user));
            }
          } catch (err: any) {
            console.warn('Session expired or invalid, logging out:', err.message);
            logout();
          }
        }
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token: receivedToken, user: receivedUser } = res.data;

      setToken(receivedToken);
      setUser(receivedUser);
      localStorage.setItem('salonbook_token', receivedToken);
      localStorage.setItem('salonbook_user', JSON.stringify(receivedUser));

      toast.success(`Welcome back, ${receivedUser.name}!`);
      return receivedUser;
    } catch (error: any) {
      toast.error(error.message || 'Login failed. Please check credentials.');
      throw error;
    }
  };

  const register = async (data: {
    name: string;
    email: string;
    password: string;
    image?: string;
    phone?: string;
  }): Promise<User> => {
    try {
      const res = await api.post('/auth/register', data);
      const { token: receivedToken, user: receivedUser } = res.data;

      setToken(receivedToken);
      setUser(receivedUser);
      localStorage.setItem('salonbook_token', receivedToken);
      localStorage.setItem('salonbook_user', JSON.stringify(receivedUser));

      toast.success('Account created successfully! Welcome to SalonBook.');
      return receivedUser;
    } catch (error: any) {
      toast.error(error.message || 'Registration failed.');
      throw error;
    }
  };

  const googleLogin = async (googleData: { name: string; email: string; image?: string }): Promise<User> => {
    try {
      const res = await api.post('/auth/google', googleData);
      const { token: receivedToken, user: receivedUser } = res.data;

      setToken(receivedToken);
      setUser(receivedUser);
      localStorage.setItem('salonbook_token', receivedToken);
      localStorage.setItem('salonbook_user', JSON.stringify(receivedUser));

      toast.success(`Signed in as ${receivedUser.name}!`);
      return receivedUser;
    } catch (error: any) {
      toast.error(error.message || 'Google authentication failed.');
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('salonbook_token');
    localStorage.removeItem('salonbook_user');
    toast.info('You have been logged out.');
  };

  const updateUser = (updatedData: Partial<User>) => {
    if (!user) return;
    const merged = { ...user, ...updatedData };
    setUser(merged);
    localStorage.setItem('salonbook_user', JSON.stringify(merged));
  };

  const refreshProfile = async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data.success && res.data.user) {
        setUser(res.data.user);
        localStorage.setItem('salonbook_user', JSON.stringify(res.data.user));
      }
    } catch (error) {
      console.error('Failed to refresh profile:', error);
    }
  };

  const isAuthenticated = !!user && !!token;
  const isAdmin = user?.role === 'admin';
  const isCustomer = user?.role === 'customer';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated,
        isAdmin,
        isCustomer,
        login,
        register,
        googleLogin,
        logout,
        updateUser,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
