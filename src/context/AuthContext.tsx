import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import apiClient from '../api/client';
import { router } from 'expo-router';

interface User {
  id: number;
  email: string;
  roles: string[];
  name?: string;
  surrname?: string;
  firstName?: string;
  lastName?: string;
  profilePicture?: string;
  age?: number;
  gender?: number; // 1 = Male, 2 = Female
  height?: number;
  weight?: number;
  isVerified?: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (token: string, userData: User) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  updateUser: (userData: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const token = await SecureStore.getItemAsync('jwt_token');
      if (token) {
        await fetchMe();
      }
    } catch (e) {
      console.error('Error loading user from token', e);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMe = async () => {
    try {
      const response = await apiClient.get('/me');
      setUser(response.data);
    } catch (e) {
      console.error('Failed to fetch user', e);
      await logout();
    }
  };

  const login = async (token: string, userData: User) => {
    await SecureStore.setItemAsync('jwt_token', token);
    setUser(userData);
    router.replace('/(app)/index' as any);
  };

  const updateUser = (userData: User) => {
    setUser(userData);
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('jwt_token');
    setUser(null);
    router.replace('/(auth)/login' as any);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, fetchMe, updateUser }}>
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
