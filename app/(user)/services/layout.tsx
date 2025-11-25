'use client'

import {
  CustomSidebar,
  CustomSidebarProvider,
  useSidebarState,
} from '@/components/sidebar/custom-sidebar'

function LayoutContent({ children }: { children: React.ReactNode }) {
  const { isCollapsed } = useSidebarState()

  return (
    <div className="flex min-h-screen">
      <CustomSidebar />
      <main
        className="flex-1 transition-all duration-300"
        style={{ marginLeft: isCollapsed ? '4rem' : '16rem' }}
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
    <CustomSidebarProvider>
      <LayoutContent>{children}</LayoutContent>
    </CustomSidebarProvider>
  )
}
