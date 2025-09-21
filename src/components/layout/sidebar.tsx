
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { ThemeToggle } from './theme-toggle';
import { useEffect, useState } from 'react';
import { ClientOnly } from '../client-only';


const menuItems = [
  { href: '/quiz', label: 'Find Career', icon: Search },
  { href: '/careers', label: 'Explore Careers', icon: Sparkles },
  { href: '/roadmap', label: 'My Roadmap', icon: MapIcon },
  { href: '/simulation', label: 'Day in a Life', icon: Briefcase },
  { href: '/study-room', label: 'Study Room', icon: Book },
  { href: '/meetups', label: 'Meetups', icon: Calendar },
  { href: '/feed', label: 'Milestones', icon: Award },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { state } = useSidebar();
  const { user } = useAuth();
  
  const isLinkActive = (href: string) => {
    if (href === '/feed') return pathname === '/feed';
    if (href === '/quiz') return pathname === '/quiz' || pathname === '/';
    // Special case for inspiration to avoid matching /careers/[id]
    if (href === '/careers') return pathname === '/careers';
    return pathname.startsWith(href);
  };
  
  const getUsername = () => {
    if (!user) return 'Guest';
    return user.displayName || user.email?.split('@')[0] || 'User';
  }

  return (
    <Sidebar>
      <SidebarHeader className="group-data-[collapsible=icon]:justify-center">
        <Link href="/" className="flex items-center gap-2.5">
          <Icons.logo className="h-7 w-7 text-primary" />
          <span className="text-lg font-semibold tracking-tight text-primary group-data-[collapsible=icon]:hidden">
            Career Compass
          </span>
        </Link>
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
         <div className="p-2">
            <Link href="/profile" className="flex items-center gap-2 overflow-hidden">
                 <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.photoURL || undefined} />
                    <AvatarFallback>{getUsername().charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col truncate group-data-[collapsible=icon]:hidden">
                    <span className="font-semibold">{getUsername()}</span>
                    <span className="text-xs text-muted-foreground">Student</span>
                </div>
            </Link>
        </div>
        <SidebarMenu>
            <SidebarMenuItem>
              <ClientOnly fallback={<div className="h-9 w-full rounded-md border p-1" />}>
                <ThemeToggle />
              </ClientOnly>
            </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
