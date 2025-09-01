
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Users, Search, Map as MapIcon, Briefcase, Book, Calendar, Menu, GraduationCap, Sparkles, LogOut, Award } from 'lucide-react';
import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
  SidebarTrigger,
  SidebarFooter,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { Icons } from '@/components/icons';
import { useSidebar } from '@/components/ui/sidebar';
import { useAuth } from '@/context/auth-context';
import { getAuth, signOut } from 'firebase/auth';
import { app } from '@/lib/firebase';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { ThemeToggle } from './theme-toggle';


const menuItems = [
  { href: '/', label: 'Milestones', icon: Award },
  { href: '/quiz', label: 'Find Career', icon: Search },
  { href: '/careers', label: 'Inspiration', icon: Sparkles },
  { href: '/roadmap', label: 'My Roadmap', icon: MapIcon },
  { href: '/simulation', label: 'Day in a Life', icon: Briefcase },
  { href: '/study-room', label: 'Study Room', icon: Book },
  { href: '/meetups', label: 'Meetups', icon: Calendar },
];

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { state, isMobile } = useSidebar();
  const { user } = useAuth();
  
  const handleLogout = async () => {
    const auth = getAuth(app);
    await signOut(auth);
    router.push('/login');
  };

  const isLinkActive = (href: string) => {
    if (href === '/') return pathname === '/';
    // Special case for inspiration to avoid matching /careers/[id]
    if (href === '/careers') return pathname === '/careers';
    return pathname.startsWith(href);
  };
  
  const getUsername = () => {
    if (!user) return '';
    if (user.displayName) return user.displayName;
    return user.email?.split('@')[0] || 'User';
  }

  return (
    <Sidebar>
      <SidebarHeader className="group-data-[collapsible=icon]:justify-center">
        <Link href="/" className="flex items-center gap-2.5">
          <Icons.logo className="h-7 w-7 text-primary" />
          <span className="text-lg font-semibold tracking-tight text-primary group-data-[collapsible=icon]:hidden">
            Milestone
          </span>
        </Link>
        {isMobile && <SidebarTrigger><Menu /></SidebarTrigger>}
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={isLinkActive(item.href)}
                tooltip={{ children: item.label, hidden: state === 'expanded' }}
              >
                <Link href={item.href}>
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarSeparator />
         <div className="flex items-center justify-between p-2 group-data-[collapsible=icon]:justify-center">
            <Link href="/profile" className="flex items-center gap-2 overflow-hidden">
                 <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.photoURL || undefined} />
                    <AvatarFallback>{user?.email?.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col truncate group-data-[collapsible=icon]:hidden">
                    <span className="font-semibold">{getUsername()}</span>
                    <span className="text-xs text-muted-foreground">Student</span>
                </div>
            </Link>
             <SidebarMenuButton 
                onClick={handleLogout} 
                className="h-8 w-8 group-data-[collapsible=icon]:hidden"
                variant="ghost"
                size="icon"
                tooltip={{ children: 'Logout', hidden: state === 'expanded' }}
             >
                <LogOut className="h-5 w-5" />
             </SidebarMenuButton>
        </div>
        <SidebarMenu>
            <SidebarMenuItem className="group-data-[collapsible=expanded]:hidden">
                <SidebarMenuButton onClick={handleLogout} tooltip={{ children: 'Logout', hidden: state === 'expanded' }}>
                    <LogOut className="h-5 w-5" />
                    <span>Logout</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <ThemeToggle />
            </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
