'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'

import { User, Shield, Menu, X, LogOutIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

import { ProfileSection } from './profileSection'
import { SecuritySection } from './securitySection'
import { useAuth } from '@/hooks/useAuth'

const sidebarItems = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'logout', label: 'Đăng xuất', icon: LogOutIcon },
  ,
]

export function SettingsPage() {
  const [activeSection, setActiveSection] = useState('profile')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const { logout } = useAuth()

  const renderContent = () => {
    switch (activeSection) {
      case 'profile':
        return <ProfileSection setActiveTab={setActiveSection} />
      case 'security':
        return <SecuritySection />
      default:
        return <ProfileSection setActiveTab={setActiveSection} />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile menu button */}
      <div className="fixed left-4 top-20 z-50 lg:hidden">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Sidebar */}
      <div
        className={cn(
          'fixed bottom-0 left-0 top-16 z-30 w-64 transform border-r bg-card transition-transform duration-200 ease-in-out lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="p-6">
          <nav className="space-y-2">
            {sidebarItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'logout') {
                      logout()
                    } else {
                      setActiveSection(item.id)
                      setSidebarOpen(false)
                    }
                  }}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    item.id === 'logout'
                      ? 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
                      : activeSection === item.id
                        ? 'bg-secondary text-secondary-foreground'
                        : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground',
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:ml-64">
        <div className="p-6 lg:p-8">
          <div className="mx-auto max-w-4xl">{renderContent()}</div>
        </div>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="top-100 fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}
