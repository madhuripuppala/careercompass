
'use client';

import { createContext, useContext, ReactNode } from 'react';
import type { User } from 'firebase/auth';

// Create a mock user that components can use without a real login.
const mockUser = {
  uid: 'guest-user-id',
  email: 'guest@example.com',
  displayName: 'Guest User',
  photoURL: null,
} as User;


interface AuthContextType {
  user: User | null;
  loading: boolean;
}

// The context now provides the mock user by default.
const AuthContext = createContext<AuthContextType>({
  user: mockUser,
  loading: false,
});

// The AuthProvider is now a simple wrapper that provides the mock user context.
// All Firebase logic has been removed.
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  return (
      <AuthContext.Provider value={{ user: mockUser, loading: false }}>
          {children}
      </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
