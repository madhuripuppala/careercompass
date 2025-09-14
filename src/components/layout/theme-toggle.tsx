
"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import { useSidebar } from "../ui/sidebar"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const { state } = useSidebar();
  
  const handleToggle = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  if (state === 'collapsed') {
    return (
        <Button variant="ghost" size="icon" onClick={handleToggle}>
            <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
        </Button>
    )
  }

  return (
    <Button variant="ghost" onClick={handleToggle} className="w-full justify-start px-2">
      <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="ml-2">Toggle Theme</span>
    </Button>
  )
}
