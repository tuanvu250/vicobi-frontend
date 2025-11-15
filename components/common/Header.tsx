'use client'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import Image from 'next/image'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useAuth } from '@/hooks/useAuth'

const listNav = [
  { title: 'Pricing', href: '/pricing' },
  { title: 'Bank Connect', href: '/bank-connect' },
  { title: 'Help', href: '/help' },
  { title: 'About us', href: '/about' },
]

export default function Header() {
  const { setTheme } = useTheme()
  const { user, isAuthenticated, logout } = useAuth()

  return (
    <header className="sticky top-0 z-50 border-b bg-background">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-8 py-2">
        {/* Logo */}
        <Link href="/" className="flex items-center text-xl font-bold">
          <div className="flex items-center">
            <Image src="/logo-notext.png" alt="Logo" width={48} height={48} />
            <span className="bg-gradient-to-r from-pink-500 via-pink-600 to-purple-500 bg-clip-text text-2xl font-bold text-transparent font-serif">
              Vicobi
            </span>
          </div>
        </Link>

        {/* Navigation Links desktop */}
        <div className="hidden items-center gap-8 md:flex">
          {listNav.map((navItem) => (
            <Link
              key={navItem.title}
              href={navItem.href}
              className="text-sm font-medium text-foreground hover:border-b-2 hover:border-b-primary hover:pb-1"
            >
              {navItem.title}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          {/* Login Button */}
          <Button asChild>
            <Link href="/auth/login">Đăng nhập</Link>
          </Button>
          {/* Change dark or light theme */}
          <div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                  <span className="sr-only">Đổi chủ đề</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setTheme('light')}>
                  Sáng
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme('dark')}>
                  Tối
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme('system')}>
                  Hệ thống
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/*  Navigation Links Mobile */}
        <div className="md:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {listNav.map((navItem) => (
                <DropdownMenuItem key={navItem.title}>
                  <Link href={navItem.href}>{navItem.title}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>
    </header>
  )
}
