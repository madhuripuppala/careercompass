
'use client';

import { AppSidebar } from '@/components/layout/sidebar';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { usePathname } from 'next/navigation';
import { AuthProvider } from '@/context/auth-context';

const getTitle = (pathname: string): string => {
    if (pathname === '/feed') return 'Milestone Feed';
    if (pathname.startsWith('/quiz')) return 'Find Your Career';
    if (pathname.startsWith('/careers/')) return 'Career Timeline';
    if (pathname.startsWith('/careers')) return 'Explore Careers';
    if (pathname.startsWith('/roadmap')) return 'My Roadmap';
    if (pathname.startsWith('/deep-dive')) return 'Task Deep Dive';
    if (pathname.startsWith('/simulation')) return 'A Day in the Life';
    if (pathname.startsWith('/study-room/')) return 'Study Room';
    if (pathname.startsWith('/study-room')) return 'Study Room';
    if (pathname.startsWith('/profile')) return 'My Profile';
    if (pathname.startsWith('/meetups')) return 'Meetups';
    return 'Find Your Career';
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const title = getTitle(pathname);

  return (
    <AuthProvider>
      <SidebarProvider defaultOpen={false}>
        <AppSidebar />
        <SidebarInset>
          <header className="sticky top-0 z-10 flex h-[57px] items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-sm">
            <SidebarTrigger />
            <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
          </header>
          <div className="p-4 sm:p-6 lg:p-8">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </AuthProvider>
  );
}
