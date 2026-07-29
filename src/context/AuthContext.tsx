import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { secureStorage } from '../services/secureStorage';
import api from '../services/api';

interface User {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  role: string;
  isOnboarded: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  register: (data: { email: string; password: string; fullName: string; phoneNumber?: string }) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load stored auth data on mount
  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const storedToken = await secureStorage.getItemAsync('auth_token');
      const storedUser = await secureStorage.getItemAsync('user_data');

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Error loading stored auth:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = useCallback(async (email: string, password: string) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { data } = response.data;

      if (data) {
        await secureStorage.setItemAsync('auth_token', data.token);
        await secureStorage.setItemAsync('user_data', JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
        return { success: true, message: 'Login successful!' };
      }

      return { success: false, message: response.data.message || 'Login failed.' };
    } catch (error: any) {
      const message = error.response?.data?.message || 'Network error. Please try again.';
      return { success: false, message };
    }
  }, []);

  const register = useCallback(async (data: { email: string; password: string; fullName: string; phoneNumber?: string }) => {
    try {
      const response = await api.post('/auth/register', data);
      const { data: responseData } = response.data;

      if (responseData) {
        return { success: true, message: 'Registration successful!' };
      }

      return { success: false, message: response.data.message || 'Registration failed.' };
    } catch (error: any) {
      const message = error.response?.data?.message || 'Network error. Please try again.';
      return { success: false, message };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await secureStorage.deleteItemAsync('auth_token');
      await secureStorage.deleteItemAsync('user_data');
      setToken(null);
      setUser(null);
    } catch (error) {
      console.error('Error during logout:', error);
    }
  }, []);

  const updateUser = useCallback(async (updatedUser: User) => {
    setUser(updatedUser);
    try {
      await secureStorage.setItemAsync('user_data', JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Error updating user in secure store:', error);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!token && !!user,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}