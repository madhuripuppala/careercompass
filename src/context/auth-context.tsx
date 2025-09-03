
'use client';

import { createContext, useContext, ReactNode, useState } from 'react';
import type { User } from 'firebase/auth';

// Create a mock user for components that expect a user object
const mockUser = {
  uid: 'mock-user-id',
  email: 'guest@example.com',
  displayName: 'Guest User',
  photoURL: null,
} as unknown as User;


interface AuthContextType {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: mockUser,
  loading: false,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // The provider now simply passes a mock user and a 'false' loading state.
  return (
      <AuthContext.Provider value={{ user: mockUser, loading: false }}>
          {children}
      </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
