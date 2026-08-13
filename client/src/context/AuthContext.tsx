import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '../types';
import { apiRequest } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: any) => Promise<User>;
  logout: () => void;
  switchDemoRole: (role: Role) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('medisetu_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadUser() {
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const res = await apiRequest<{ user: User }>('/auth/me');
        setUser(res.user);
      } catch (err) {
        console.error('Failed to load user session', err);
        localStorage.removeItem('medisetu_token');
        setToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }
    loadUser();
  }, [token]);

  const login = async (email: string, password: string): Promise<User> => {
    const res = await apiRequest<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    localStorage.setItem('medisetu_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const register = async (data: any): Promise<User> => {
    const res = await apiRequest<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    localStorage.setItem('medisetu_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem('medisetu_token');
    setToken(null);
    setUser(null);
  };

  // Switch between pre-seeded demo accounts instantly for smooth evaluation
  const switchDemoRole = async (role: Role) => {
    setIsLoading(true);
    let email = 'patient@medisetu.ai';
    if (role === 'DOCTOR') email = 'doctor@medisetu.ai';
    if (role === 'HOSPITAL_STAFF') email = 'staff@medisetu.ai';
    if (role === 'ADMIN') email = 'admin@medisetu.ai';

    try {
      await login(email, 'password123');
    } catch (err) {
      console.error(`Demo login failed for ${role}, creating local mock session`, err);
      // Fallback local session if server is offline during initial load
      const mockUser: User = {
        id: `mock-${role.toLowerCase()}`,
        name: `Demo ${role}`,
        email,
        phone: '9898989898',
        role,
        language: 'en',
        abhaId: 'ABHA-9900112233'
      };
      setUser(mockUser);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout, switchDemoRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
