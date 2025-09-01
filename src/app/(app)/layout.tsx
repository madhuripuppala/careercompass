
'use client';

import { AppSidebar } from '@/components/layout/sidebar';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { usePathname } from 'next/navigation';
import { AuthProvider, useAuth } from '@/context/auth-context';

const getTitle = (pathname: string): string => {
    if (pathname === '/') return 'Milestone Feed';
    if (pathname.startsWith('/quiz')) return 'Find Your Career';
    if (pathname.startsWith('/careers/')) return 'Career Timeline';
    if (pathname.startsWith('/careers')) return 'Inspiration';
    if (pathname.startsWith('/roadmap')) return 'My Roadmap';
    if (pathname.startsWith('/simulation')) return 'A Day in the Life';
    if (pathname.startsWith('/study-room/')) return 'Study Room';
    if (pathname.startsWith('/study-room')) return 'Study Room';
    if (pathname.startsWith('/meetups')) return 'Meetups';
    if (pathname.startsWith('/profile')) return 'My Profile';
    return 'Career Compass';
}

function AppWithLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const title = getTitle(pathname);
  const { user, loading } = useAuth();

  if (loading) {
    return null; // Or a loading spinner, handled by AuthProvider
  }

  if (!user) {
    return null; // Handled by AuthProvider redirect
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-[57px] items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-sm">
          <SidebarTrigger className="md:hidden" />
          <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        </header>
        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}


export default function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <AuthProvider>
            <AppWithLayout>
                {children}
            </AppWithLayout>
        </AuthProvider>
    )
}
