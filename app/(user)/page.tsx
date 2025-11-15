'use client'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="mt-8 flex flex-col gap-4">
        {isAuthenticated ? (
          <>
            <p>Xin chào {user?.email}</p>
            <Button className="btn-primary" onClick={logout}>Đăng xuất</Button>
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
