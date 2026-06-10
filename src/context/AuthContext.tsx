/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react-hooks/set-state-in-effect */
import React, { createContext, useContext, useState, useEffect } from 'react';

export interface User {
  name: string;
  email: string;
  token?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signUp: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Simulated database in localStorage
const REGISTERED_USERS_KEY = 'smartspend_registered_users';
const CURRENT_USER_KEY = 'smartspend_current_user';

// Mock JWT creator
const generateMockJWT = (payload: object) => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const data = btoa(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + 3600 }));
  const signature = btoa('mock_signature_smartspend_secret');
  return `${header}.${data}.${signature}`;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Initialize default guest user if database is empty
    const savedUsers = localStorage.getItem(REGISTERED_USERS_KEY);
    if (!savedUsers) {
      const defaultUsers = [
        {
          name: 'Guest User',
          email: 'guest@smartspend.com',
          password: 'password123', // Simple hashed representation simulation
        },
      ];
      localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(defaultUsers));
    }

    // Check for existing session
    const savedUser = localStorage.getItem(CURRENT_USER_KEY);
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem(CURRENT_USER_KEY);
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    // Simulate API network latency
    await new Promise((resolve) => setTimeout(resolve, 800));

    const savedUsers = localStorage.getItem(REGISTERED_USERS_KEY);
    const users = savedUsers ? JSON.parse(savedUsers) : [];

    const foundUser = users.find(
      (u: Record<string, string>) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (foundUser) {
      const token = generateMockJWT({ email: foundUser.email, name: foundUser.name });
      const loggedInUser: User = {
        name: foundUser.name,
        email: foundUser.email,
        token,
      };
      setUser(loggedInUser);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(loggedInUser));
      setLoading(false);
      return true;
    } else {
      setError('Invalid email or password. Hint: Use guest@smartspend.com / password123');
      setLoading(false);
      return false;
    }
  };

  const signUp = async (name: string, email: string, password: string): Promise<boolean> => {
    setLoading(true);
    setError(null);

    await new Promise((resolve) => setTimeout(resolve, 800));

    const savedUsers = localStorage.getItem(REGISTERED_USERS_KEY);
    const users = savedUsers ? JSON.parse(savedUsers) : [];

    const emailExists = users.some((u: Record<string, string>) => u.email.toLowerCase() === email.toLowerCase());
    if (emailExists) {
      setError('An account with this email already exists.');
      setLoading(false);
      return false;
    }

    const newUser = { name, email, password };
    users.push(newUser);
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users));

    const token = generateMockJWT({ email, name });
    const loggedInUser: User = { name, email, token };
    
    setUser(loggedInUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(loggedInUser));
    setLoading(false);
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signUp,
        logout,
        error,
        clearError,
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
