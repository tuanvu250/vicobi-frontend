'use client'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/hooks/useAuth'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'

export default function Home() {
  const { setTheme } = useTheme()
  const { user, isAuthenticated, logout } = useAuth()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon">
              <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setTheme('light')}>
              Light
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme('dark')}>
              Dark
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme('system')}>
              System
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="mt-8 flex flex-col gap-4">
        {isAuthenticated ? (
          <>
            <p>Xin chào {user?.email}</p>
            <Button onClick={logout}>Đăng xuất</Button>
          </>
        ) : (
          <>
            <p>Vui lòng đăng nhập</p>
            <Button>
              <a href="/auth/login">Đăng nhập</a>
            </Button>
          </>
        )}
      </div>
    </main>
  )
}
