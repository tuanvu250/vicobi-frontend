'use client'
import Footer from '@/components/common/Footer'
import Header from '@/components/common/Header'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import Link from 'next/link'

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth()

  return (
    <div>
      <Header />

      <main className="flex min-h-screen flex-col items-center justify-center p-24">
        <div className="mt-8 flex flex-col gap-4">
          <Link href="/auth/create-profile" className="underline">
            Tạo hồ sơ
          </Link>
        </div>
        <div className="mt-8 flex flex-col gap-4">
          {isAuthenticated ? (
            <>
              <p>Xin chào {user?.email}</p>
              <Button className="btn-primary" onClick={() => logout()}>
                Đăng xuất
              </Button>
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

      <Footer />
    </div>
  )
}
