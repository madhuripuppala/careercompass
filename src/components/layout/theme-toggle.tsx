
"use client"

import * as React from "react"
import { Moon, Sun, Monitor } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useSidebar } from "../ui/sidebar"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const { state } = useSidebar();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
     // To prevent hydration mismatch, we render a placeholder that has the same structure
     // as the real component, but it's not interactive.
    if (state === 'collapsed') {
       return (
         <Button variant="ghost" size="icon" disabled>
           <Sun className="h-[1.2rem] w-[1.2rem]" />
         </Button>
       )
    }
    return (
        <div className="grid w-full grid-cols-3 gap-1 rounded-md border p-1">
            <Button variant="ghost" size="sm" disabled><Sun className="h-4 w-4 mr-2" /> Light</Button>
            <Button variant="ghost" size="sm" disabled><Moon className="h-4 w-4 mr-2" /> Dark</Button>
            <Button variant="ghost" size="sm" disabled><Monitor className="h-4 w-4 mr-2" /> System</Button>
        </div>
    )
  }

  if (state === 'collapsed') {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                    <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                    <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                    <span className="sr-only">Toggle theme</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="center">
                <DropdownMenuItem onClick={() => setTheme("light")}>
                Light
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>
                Dark
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                System
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
  }

  return (
    <div className="grid w-full grid-cols-3 gap-1 rounded-md border p-1">
        <Button variant={theme === 'light' ? 'secondary' : 'ghost'} size="sm" onClick={() => setTheme("light")}>
            <Sun className="h-4 w-4 mr-2" /> Light
        </Button>
        <Button variant={theme === 'dark' ? 'secondary' : 'ghost'} size="sm" onClick={() => setTheme("dark")}>
            <Moon className="h-4 w-4 mr-2" /> Dark
        </Button>
        <Button variant={theme === 'system' ? 'secondary' : 'ghost'} size="sm" onClick={() => setTheme("system")}>
            <Monitor className="h-4 w-4 mr-2" /> System
        </Button>
    </div>
  )
}
