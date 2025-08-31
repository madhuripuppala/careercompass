'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Users, Search, Map as MapIcon, Briefcase, Book, Calendar, Menu, GraduationCap, Sparkles } from 'lucide-react';
import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Icons } from '@/components/icons';
import { useSidebar } from '@/components/ui/sidebar';

const menuItems = [
  { href: '/', label: 'Community', icon: Users },
  { href: '/quiz', label: 'Find Career', icon: Search },
  { href: '/careers', label: 'Inspiration', icon: Sparkles },
  { href: '/roadmap', label: 'My Roadmap', icon: MapIcon },
  { href: '/simulation', label: 'Day in a Life', icon: Briefcase },
  { href: '/study-room', label: 'Study Room', icon: Book },
  { href: '/meetups', label: 'Meetups', icon: Calendar },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { state, isMobile } = useSidebar();

  const isLinkActive = (href: string) => {
    if (href === '/') return pathname === '/';
    // Special case for inspiration to avoid matching /careers/[id]
    if (href === '/careers') return pathname === '/careers';
    return pathname.startsWith(href);
  };

  return (
    <Sidebar>
      <SidebarHeader className="group-data-[collapsible=icon]:justify-center">
        <Link href="/" className="flex items-center gap-2.5">
          <Icons.logo className="h-7 w-7 text-primary" />
          <span className="text-lg font-semibold tracking-tight text-primary group-data-[collapsible=icon]:hidden">
            Career Compass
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
    </Sidebar>
  );
}
