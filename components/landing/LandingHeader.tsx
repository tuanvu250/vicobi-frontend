'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import Image from 'next/image'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/hooks/useAuth'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Menu, X } from 'lucide-react'
import { useUserProfile } from '@/hooks/useUsers'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'

const listNav = [
  { title: 'Tính năng', href: '#features' },
  { title: 'Về chúng tôi', href: '#about' },
  { title: 'Liên hệ', href: '#contact' },
]

export default function LandingHeader() {
  const { isAuthenticated, logout, isInitialized } = useAuth()
  const { data: profileResponse } = useUserProfile()
  const user = profileResponse?.profile
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={cn(
        'fixed left-0 right-0 top-0 z-50 transition-all duration-300',
        isScrolled
          ? 'border-b bg-background/80 py-2 shadow-sm backdrop-blur-md'
          : 'bg-transparent py-3',
      )}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 md:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center text-xl font-bold">
          <div className="flex items-center">
            <Image
              src="/Vicobi_Background_full.png"
              alt="Logo"
              width={100}
              height={100}
            />
          </div>
        </Link>

        {/* Navigation Links desktop */}
        <div className="hidden items-center gap-8 md:flex">
          {listNav.map((navItem) => (
            <Link
              key={navItem.title}
              href={navItem.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {navItem.title}
            </Link>
          ))}
        </div>

        {/* Auth Buttons / User Menu */}
        <div className="hidden items-center gap-4 md:flex">
          {!isInitialized ? (
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-28" />
              <Skeleton className="h-10 w-10 rounded-full" />
            </div>
          ) : isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              <Link href="/services/wallet">
                <Button variant="default" className="font-medium">
                  Vào ứng dụng
                </Button>
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-10 w-10 rounded-full p-0"
                  >
                    <Avatar className="h-10 w-10 border border-border">
                      <AvatarImage
                        src={user.avatarUrl || '/default-avatar.png'}
                        alt={user.fullName || 'User Avatar'}
                        className="object-cover"
                      />
                      <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                        {user.fullName
                          ? user.fullName.charAt(0).toUpperCase()
                          : 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      {user.fullName && (
                        <p className="font-medium">{user.fullName}</p>
                      )}
                      {user.email && (
                        <p className="w-[200px] truncate text-sm text-muted-foreground">
                          {user.email}
                        </p>
                      )}
                    </div>
                  </div>
                  <DropdownMenuItem asChild>
                    <Link href="/services/profile" className="cursor-pointer">
                      Cài đặt tài khoản
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => logout()}
                    className="cursor-pointer text-red-600 focus:text-red-600"
                  >
                    Đăng xuất
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/auth/login">
                <Button variant="default" className="font-medium">
                  Đăng nhập
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="md:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </Button>
        </div>
      </nav>

      {/* Mobile Menu Content */}
      {mobileMenuOpen && (
        <div className="absolute left-0 right-0 top-full flex flex-col gap-4 border-b bg-background p-4 shadow-lg animate-in slide-in-from-top-5 md:hidden">
          {listNav.map((navItem) => (
            <Link
              key={navItem.title}
              href={navItem.href}
              className="rounded-md px-4 py-2 text-base font-medium hover:bg-muted"
              onClick={() => setMobileMenuOpen(false)}
            >
              {navItem.title}
            </Link>
          ))}
          <div className="my-2 h-px bg-border" />
          {isAuthenticated && user ? (
            <>
              <div className="flex items-center gap-3 px-4 py-2">
                <Avatar className="rounded-full border">
                  <AvatarImage
                    src={profileResponse?.profile.avatarUrl || ''}
                    alt={profileResponse?.profile.fullName || 'User'}
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-pink-100 text-xl text-pink-500">
                    {profileResponse?.profile.fullName
                      ? profileResponse.profile.fullName.charAt(0).toUpperCase()
                      : 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="font-medium">{user.fullName}</span>
                  <span className="text-xs text-muted-foreground">
                    {user.email}
                  </span>
                </div>
              </div>
              <Link
                href="/services/wallet"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Button className="w-full">Vào ứng dụng</Button>
              </Link>
              <Button
                variant="outline"
                className="w-full border-red-200 text-red-600 hover:bg-red-50"
                onClick={() => {
                  logout()
                  setMobileMenuOpen(false)
                }}
              >
                Đăng xuất
              </Button>
            </>
          ) : (
            <div className="flex flex-col gap-3">
              <Link href="/auth/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="default" className="w-full">
                  Đăng nhập
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
