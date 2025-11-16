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
import { useAuth } from '@/hooks/useAuth'
import { Avatar } from '@radix-ui/react-avatar'
import { AvatarFallback, AvatarImage } from '../ui/avatar'
import { Menu } from 'lucide-react'

const listNav = [
  { title: 'Pricing', href: '/' },
  { title: 'Bank Connect', href: '/' },
  { title: 'Help', href: '/' },
  { title: 'About us', href: '/' },
]

export default function Header() {
  //const { setTheme } = useTheme()
  const { user, isAuthenticated, logout } = useAuth()

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-8 py-2">
        {/* Logo */}
        <Link href="/" className="flex items-center text-xl font-bold">
          <div className="flex items-center">
            <Image src="/logo-notext.png" alt="Logo" width={48} height={48} />
            <span className="bg-gradient-to-r from-pink-500 via-pink-600 to-purple-500 bg-clip-text font-serif text-2xl font-bold text-transparent">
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
          {/* Change dark or light theme */}
          {/* <div>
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
          </div> */}
          {isAuthenticated && user ? (
            <>
              <Avatar className="h-10 w-10 rounded-full border-2 border-primary">
                <AvatarImage
                  src={user.avatarUrl || '/default-avatar.png'}
                  alt={user.name || 'User Avatar'}
                />
                <AvatarFallback className="bg-primary/10 text-muted-foreground">
                  {user.name ? user.fullName.charAt(0).toUpperCase() : 'U'}
                </AvatarFallback>
              </Avatar>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Menu className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href="/account-settings">Cài đặt tài khoản</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={logout}>
                    Đăng xuất
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Link href="/auth/login">
              <Button>Đăng nhập</Button>
            </Link>
          )}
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
