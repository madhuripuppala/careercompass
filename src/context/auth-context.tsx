
'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getAuth, onAuthStateChanged, User } from 'firebase/auth';
import { app } from '@/lib/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

// Mock user for development without authentication
const mockUser = {
  uid: 'mock-user-id',
  email: 'test@example.com',
  displayName: 'Test User',
  photoURL: 'https://picsum.photos/seed/mock/128/128',
} as User;


interface AuthContextType {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(mockUser);
  const [loading, setLoading] = useState(false); // Set loading to false
  const router = useRouter();
  const pathname = usePathname();

  // useEffect(() => {
  //   const auth = getAuth(app);
  //   const unsubscribe = onAuthStateChanged(auth, (user) => {
  //     setUser(user);
  //     setLoading(false);
  //   });

  //   return () => unsubscribe();
  // }, []);

  // useEffect(() => {
  //   if (loading) return;

  //   const isAuthPage = pathname === '/login' || pathname === '/signup';

  //   if (!user && !isAuthPage) {
  //     router.push('/login');
  //   } else if (user && isAuthPage) {
  //     router.push('/');
  //   }
  // }, [user, loading, router, pathname]);

  return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>;

  // if (loading) {
  //   return (
  //     <div className="flex h-screen w-screen items-center justify-center">
  //       <Loader2 className="h-8 w-8 animate-spin text-primary" />
  //     </div>
  //   );
  // }
  
  // const isAuthPage = pathname === '/login' || pathname === '/signup';
  
  // // If we are on an auth page and there is no user, render the auth page (children)
  // if (isAuthPage && !user) {
  //   return <>{children}</>;
  // }

  // // If we are not on an auth page and there IS a user, render the app
  // if (!isAuthPage && user) {
  //    return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>;
  // }
  
  // // In other cases (like navigating between auth pages), return a loading state or null
  // // to avoid rendering anything until the redirect logic kicks in.
  // return (
  //     <div className="flex h-screen w-screen items-center justify-center">
  //       <Loader2 className="h-8 w-8 animate-spin text-primary" />
  //     </div>
  //   );
};

export const useAuth = () => useContext(AuthContext);
