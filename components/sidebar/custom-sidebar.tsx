'use client'

import * as React from 'react'
import {
  Bot,
  History,
  Wallet,
  PanelLeft,
  ChevronLeft,
  BadgeCheck,
  LogOut,
  Settings,
  PiggyBank,
  MessagesSquareIcon,
  UserCircle,
} from 'lucide-react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'

const menuItems = [
  {
    name: 'Ví Của Tôi',
    url: '/services/wallet',
    icon: Wallet,
  },
  {
    name: 'Hũ Của Tôi',
    url: '/services/jar',
    icon: PiggyBank,
  },
  {
    name: 'Lịch Sử Giao Dịch',
    url: '/services/transaction-history',
    icon: History,
  },
  {
    name: 'AI',
    url: '/services/transaction-ai',
    icon: Bot,
  },
]

const userMenuItems = [
  {
    name: 'Hồ Sơ',
    url: '/services/profile',
    icon: UserCircle,
  },
  {
    name: 'Cài Đặt',
    url: '/services/security-setting',
    icon: Settings,
  },
]

// Create context for sidebar state
const SidebarContext = React.createContext<{
  isCollapsed: boolean
  setIsCollapsed: (value: boolean) => void
}>({
  isCollapsed: false,
  setIsCollapsed: () => {},
})

export function useSidebarState() {
  return React.useContext(SidebarContext)
}

export function CustomSidebarProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [isCollapsed, setIsCollapsed] = React.useState(false)

  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsCollapsed(true)
      } else {
        setIsCollapsed(false)
      }
    }

    // Initial check
    handleResize()

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <SidebarContext.Provider value={{ isCollapsed, setIsCollapsed }}>
      {children}
    </SidebarContext.Provider>
  )
}

export function CustomSidebar() {
  const { isCollapsed, setIsCollapsed } = useSidebarState()
  const pathname = usePathname()
  const { logout } = useAuth()

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed)
  }

  return (
    <div
      className={cn(
        'fixed left-0 top-0 z-50 h-screen border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-300 ease-in-out',
        isCollapsed ? 'w-16' : 'w-64',
      )}
    >
      <div className="flex h-full flex-col">
        {/* Header */}
        <div
          className={cn(
            'flex items-center justify-between border-b border-sidebar-border p-4',
            isCollapsed && 'justify-center',
          )}
        >
          {!isCollapsed && (
            <Link className="flex items-center justify-center" href="/">
              <Image
                src="/Vicobi_Background_full.png"
                width={150}
                height={60}
                alt="Vicobi"
                className="transition-all duration-200"
              />
            </Link>
          )}
          <button
            onClick={toggleSidebar}
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-md text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
              isCollapsed && 'h-10 w-10',
            )}
          >
            {isCollapsed ? (
              <PanelLeft className="h-5 w-5" />
            ) : (
              <ChevronLeft className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          <nav className="flex flex-col gap-2">
            {menuItems.map((item) => {
              const isActive =
                pathname === item.url || pathname?.startsWith(`${item.url}/`)
              const Icon = item.icon

              return (
                <Link
                  key={item.url}
                  href={item.url}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-4 py-3 font-medium transition-all hover:bg-sidebar-primary/10 hover:text-sidebar-foreground active:scale-[0.98]',
                    isActive &&
                      'bg-black text-white hover:bg-black/90 hover:text-white',
                    isCollapsed && 'h-10 w-10 justify-center p-2',
                  )}
                  title={isCollapsed ? item.name : undefined}
                >
                  <Icon className={cn('h-6 w-6', isCollapsed && 'h-5 w-5')} />
                  {!isCollapsed && (
                    <span className="text-base font-medium">{item.name}</span>
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Trợ Lý Ảo */}
          <div className="mt-4 border-t border-sidebar-border pt-4">
            <Link
              href="/services/"
              className={cn(
                'flex items-center gap-3 rounded-lg bg-sidebar-accent/50 px-4 py-3 font-medium text-sidebar-foreground transition-all hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                isCollapsed && 'h-10 w-10 justify-center p-2',
              )}
              title={isCollapsed ? 'Trợ Lý Ảo' : undefined}
            >
              <MessagesSquareIcon
                className={cn('h-6 w-6', isCollapsed && 'h-5 w-5')}
              />
              {!isCollapsed && <span>Trợ Lý Ảo</span>}
            </Link>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-sidebar-border p-4">
          <div className="flex flex-col gap-2">
            {userMenuItems.map((item) => {
              const isActive =
                pathname === item.url || pathname?.startsWith(`${item.url}/`)
              const Icon = item.icon

              return (
                <Link
                  key={item.url}
                  href={item.url}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-4 py-3 font-medium transition-all hover:bg-sidebar-primary/10 hover:text-sidebar-foreground',
                    isActive &&
                      'bg-black text-white hover:bg-black/90 hover:text-white',
                    isCollapsed && 'h-10 w-10 justify-center p-2',
                  )}
                  title={isCollapsed ? item.name : undefined}
                >
                  <Icon className={cn('h-6 w-6', isCollapsed && 'h-5 w-5')} />
                  {!isCollapsed && (
                    <span className="text-base">{item.name}</span>
                  )}
                </Link>
              )
            })}

            {/* Logout */}
            <button
              onClick={() => logout()}
              className={cn(
                'flex items-center gap-3 rounded-lg px-4 py-3 font-medium text-red-500 transition-all hover:bg-red-50 hover:text-red-600',
                isCollapsed && 'h-10 w-10 justify-center p-2',
              )}
              title={isCollapsed ? 'Đăng Xuất' : undefined}
            >
              <LogOut className={cn('h-6 w-6', isCollapsed && 'h-5 w-5')} />
              {!isCollapsed && <span>Đăng Xuất</span>}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
