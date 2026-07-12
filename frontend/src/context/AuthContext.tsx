import React, { createContext, useContext, useState } from 'react';

export type UserRole = 'Admin' | 'Asset Manager' | 'Department Head' | 'Employee';

export interface User {
  name: string;
  email: string;
  role: UserRole;
  department?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Core Mock Accounts database
const mockAccounts: Record<string, { user: User; pass: string }> = {
  'admin@mail.com': {
    user: { name: 'Sarah Connor', email: 'admin@mail.com', role: 'Admin' },
    pass: 'Admin@123'
  },
  'manager@mail.com': {
    user: { name: 'Michael Biehn', email: 'manager@mail.com', role: 'Asset Manager' },
    pass: 'Manager@123'
  },
  'head@mail.com': {
    user: { name: 'Robert Patrick', email: 'head@mail.com', role: 'Department Head', department: 'Operations' },
    pass: 'Head@123'
  },
  'employee@mail.com': {
    user: { name: 'John Connor', email: 'employee@mail.com', role: 'Employee', department: 'Engineering' },
    pass: 'Employee@123'
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('assetflow_auth_user');
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch {
        return null;
      }
    }
    return null; // Force login screen by default
  });

  const login = async (email: string, password: string): Promise<void> => {
    // Simulate minor network delay
    await new Promise((resolve) => setTimeout(resolve, 600));

    const lowercaseEmail = email.toLowerCase().trim();
    const account = mockAccounts[lowercaseEmail];

    if (account && account.pass === password) {
      setUser(account.user);
      localStorage.setItem('assetflow_auth_user', JSON.stringify(account.user));
    } else {
      throw new Error('Invalid email or password. Please verify your credentials.');
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('assetflow_auth_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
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
