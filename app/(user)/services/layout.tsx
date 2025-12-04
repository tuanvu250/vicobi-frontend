'use client'

import {
  CustomSidebar,
  CustomSidebarProvider,
  useSidebarState,
} from '@/components/sidebar/custom-sidebar'
import AuthGuard from '@/lib/providers/AuthGuard'

import { cn } from '@/lib/utils'

function LayoutContent({ children }: { children: React.ReactNode }) {
  const { isCollapsed } = useSidebarState()

  return (
    <div className="flex min-h-screen">
      <CustomSidebar />
      <main
        className={cn(
          'mb-16 flex flex-1 flex-col transition-all duration-300 lg:mb-0',
          isCollapsed ? 'lg:ml-16' : 'lg:ml-64',
        )}
      >
        <div className="flex flex-1 flex-col gap-4">{children}</div>
      </main>
    </div>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthGuard>
      <CustomSidebarProvider>
        <LayoutContent>{children}</LayoutContent>
      </CustomSidebarProvider>
    </AuthGuard>
  )
}
