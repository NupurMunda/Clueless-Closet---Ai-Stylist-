import { useState, useEffect, createContext, useContext } from 'react';
import { authApi } from '../services/apiClient';
import type { RegisterRequest, LoginRequest } from '@clueless-closet/shared';

interface User {
  id: string;
  username: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const useAuthProvider = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await authApi.me();
      setUser(response.data.user);
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials: LoginRequest) => {
    console.log('[Auth] Attempting login...');
    const response = await authApi.login(credentials);
    console.log('[Auth] Login successful:', response.data);

    // Store token in localStorage as fallback for browsers that block third-party cookies
    if (response.data.token) {
      localStorage.setItem('auth_token', response.data.token);
      console.log('[Auth] Token stored in localStorage');
    }

    setUser(response.data.user);
  };

  const register = async (data: RegisterRequest) => {
    console.log('[Auth] Attempting registration...');
    const response = await authApi.register(data);
    console.log('[Auth] Registration successful:', response.data);

    // Store token in localStorage as fallback
    if (response.data.token) {
      localStorage.setItem('auth_token', response.data.token);
      console.log('[Auth] Token stored in localStorage');
    }

    setUser(response.data.user);
  };

  const logout = async () => {
    console.log('[Auth] Logging out...');
    await authApi.logout();
    localStorage.removeItem('auth_token');
    console.log('[Auth] Token removed from localStorage');
    setUser(null);
  };

  return {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };
};

export { AuthContext };
