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
  Menu,
  FileText,
} from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'

const menuItems = [
  {
    name: 'Ví Của Tôi',
    shortName: 'Ví',
    url: '/services/wallet',
    icon: Wallet,
  },
  {
    name: 'Hũ Của Tôi',
    shortName: 'Hũ',
    url: '/services/jar',
    icon: PiggyBank,
  },
  {
    name: 'AI',
    shortName: 'AI',
    url: '/services/transaction-ai',
    icon: Bot,
  },
  {
    name: 'Trợ Lý AI',
    shortName: 'Trợ Lý',
    url: '/services/chatbot',
    icon: MessagesSquareIcon,
  },
  {
    name: 'Lịch Sử Giao Dịch',
    shortName: 'Giao Dịch',
    url: '/services/transaction-history',
    icon: History,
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
  const { logout, user } = useAuth()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false)

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed)
  }

  return (
    <div
      className={cn(
        'fixed z-50 bg-sidebar text-sidebar-foreground transition-all duration-300 ease-in-out',
        // Mobile styles
        'bottom-0 left-0 h-16 w-full border-t border-sidebar-border',
        // Desktop styles
        'lg:top-0 lg:h-screen lg:border-r lg:border-t-0',
        isCollapsed ? 'lg:w-16' : 'lg:w-64',
      )}
    >
      <div className="flex h-full flex-row justify-between lg:flex-col lg:justify-start">
        {/* Header */}
        <div
          className={cn(
            'hidden items-center justify-between border-b border-sidebar-border p-4 lg:flex',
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
        <div className="no-scrollbar flex-1 overflow-x-auto overflow-y-hidden p-1 lg:overflow-y-auto lg:p-4">
          <nav className="flex h-full w-full flex-row items-center justify-between gap-1 lg:flex-col lg:items-stretch lg:justify-start lg:gap-2">
            {menuItems.map((item) => {
              const isActive =
                pathname === item.url || pathname?.startsWith(`${item.url}/`)
              const Icon = item.icon

              return (
                <Link
                  key={item.url}
                  href={item.url}
                  className={cn(
                    'flex items-center justify-center gap-1 rounded-lg px-2 py-1 font-medium transition-all hover:bg-sidebar-primary/10 hover:text-sidebar-foreground active:scale-[0.98] lg:justify-start lg:gap-3 lg:px-4 lg:py-3',
                    isActive &&
                      'bg-black text-white hover:bg-black/90 hover:text-white',
                    isCollapsed && 'lg:h-10 lg:w-10 lg:justify-center lg:p-2',
                    'flex-col text-xs lg:flex-row lg:text-base',
                    'flex-1 lg:flex-none',
                    item.url === '/services/transaction-history' &&
                      'hidden lg:flex',
                  )}
                  title={isCollapsed ? item.name : undefined}
                >
                  <Icon className={cn('h-6 w-6', isCollapsed && 'h-5 w-5')} />
                  {!isCollapsed && (
                    <span className="hidden text-base font-medium lg:inline">
                      {item.name}
                    </span>
                  )}
                  <span className="text-[10px] lg:hidden">
                    {item.shortName}
                  </span>
                </Link>
              )
            })}

            {user?.['custom:role'] === 'admin' && (
              <Link
                href="/services/chatbot-management"
                className={cn(
                  'flex items-center justify-center gap-1 rounded-lg px-2 py-1 font-medium transition-all hover:bg-sidebar-primary/10 hover:text-sidebar-foreground active:scale-[0.98] lg:justify-start lg:gap-3 lg:px-4 lg:py-3',
                  (pathname === '/services/chatbot-management' ||
                    pathname?.startsWith('/services/chatbot-management/')) &&
                    'bg-black text-white hover:bg-black/90 hover:text-white',
                  isCollapsed && 'lg:h-10 lg:w-10 lg:justify-center lg:p-2',
                  'flex-col text-xs lg:flex-row lg:text-base',
                  'flex-1 lg:flex-none',
                  'hidden lg:flex',
                )}
                title={isCollapsed ? 'Quản lý Chatbot' : undefined}
              >
                <FileText className={cn('h-6 w-6', isCollapsed && 'h-5 w-5')} />
                {!isCollapsed && (
                  <span className="hidden text-base font-medium lg:inline">
                    Quản lý Chatbot
                  </span>
                )}
                <span className="text-[10px] lg:hidden">QL Chatbot</span>
              </Link>
            )}

            {/* Mobile Menu Trigger */}
            <div className="flex-1 lg:hidden">
              <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <SheetTrigger asChild>
                  <button
                    className={cn(
                      'flex flex-col items-center justify-center gap-1 rounded-lg px-2 py-1 font-medium transition-all hover:bg-sidebar-primary/10 hover:text-sidebar-foreground active:scale-[0.98]',
                      'w-full text-xs',
                    )}
                  >
                    <Menu className="h-6 w-6" />
                    <span className="text-[10px]">Thêm</span>
                  </button>
                </SheetTrigger>
                <SheetContent side="bottom" className="h-[50vh]">
                  <SheetHeader className="mb-4 text-left">
                    <SheetTitle>Menu</SheetTitle>
                  </SheetHeader>
                  <div className="flex flex-col gap-2">
                    <Link
                      href="/services/transaction-history"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-4 py-3 font-medium transition-all hover:bg-sidebar-primary/10 hover:text-sidebar-foreground',
                        pathname === '/services/transaction-history' &&
                          'bg-black text-white hover:bg-black/90 hover:text-white',
                      )}
                    >
                      <History className="h-6 w-6" />
                      <span className="text-base">Lịch Sử Giao Dịch</span>
                    </Link>
                    {user?.['custom:role'] === 'admin' && (
                      <Link
                        href="/services/chatbot-management"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={cn(
                          'flex items-center gap-3 rounded-lg px-4 py-3 font-medium transition-all hover:bg-sidebar-primary/10 hover:text-sidebar-foreground',
                          pathname === '/services/chatbot-management' &&
                            'bg-black text-white hover:bg-black/90 hover:text-white',
                        )}
                      >
                        <FileText className="h-6 w-6" />
                        <span className="text-base">Quản Lý Chatbot</span>
                      </Link>
                    )}
                    {userMenuItems.map((item) => {
                      const isActive =
                        pathname === item.url ||
                        pathname?.startsWith(`${item.url}/`)
                      const Icon = item.icon

                      return (
                        <Link
                          key={item.url}
                          href={item.url}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={cn(
                            'flex items-center gap-3 rounded-lg px-4 py-3 font-medium transition-all hover:bg-sidebar-primary/10 hover:text-sidebar-foreground',
                            isActive &&
                              'bg-black text-white hover:bg-black/90 hover:text-white',
                          )}
                        >
                          <Icon className="h-6 w-6" />
                          <span className="text-base">{item.name}</span>
                        </Link>
                      )
                    })}

                    {false && user?.['custom:role'] === 'admin' && (
                      <Link
                        href="/services/chatbot-management"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={cn(
                          'flex items-center gap-3 rounded-lg px-4 py-3 font-medium transition-all hover:bg-sidebar-primary/10 hover:text-sidebar-foreground',
                          (pathname === '/services/chatbot-management' ||
                            pathname?.startsWith(
                              '/services/chatbot-management/',
                            )) &&
                            'bg-black text-white hover:bg-black/90 hover:text-white',
                        )}
                      >
                        <FileText className="h-6 w-6" />
                        <span className="text-base">Quản lý Chatbot</span>
                      </Link>
                    )}

                    {/* Logout */}
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false)
                        logout()
                      }}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-4 py-3 font-medium text-red-500 transition-all hover:bg-red-50 hover:text-red-600',
                      )}
                    >
                      <LogOut className="h-6 w-6" />
                      <span>Đăng Xuất</span>
                    </button>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </nav>
        </div>

        {/* Footer */}
        <div className="hidden border-t border-sidebar-border p-4 lg:block">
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
