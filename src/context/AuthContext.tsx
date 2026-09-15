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
  login: (token: string, userData: User, refreshToken?: string) => Promise<void>;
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
      // Safety timeout in case SecureStore or network hangs on emulator
      const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500));
      const tokenPromise = SecureStore.getItemAsync('jwt_token');
      const token = await Promise.race([tokenPromise, timeoutPromise]);

      if (token) {
        const fetchTimeout = new Promise<void>((resolve) => setTimeout(() => resolve(), 3000));
        await Promise.race([fetchMe(), fetchTimeout]);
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

  const login = async (token: string, userData: User, refreshToken?: string) => {
    await SecureStore.setItemAsync('jwt_token', token);
    if (refreshToken) {
      await SecureStore.setItemAsync('jwt_refresh_token', refreshToken);
    }
    setUser(userData);
    router.replace('/(app)/index' as any);
  };

  const updateUser = (userData: User) => {
    setUser(userData);
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('jwt_token');
    await SecureStore.deleteItemAsync('jwt_refresh_token');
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
