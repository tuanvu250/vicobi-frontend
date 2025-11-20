'use client'
import Footer from '@/components/common/Footer'
import Header from '@/components/common/Header'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()
  const { user, isAuthenticated, logout } = useAuth()

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="container mx-auto mt-8 flex min-h-[70vh] flex-1 flex-col items-center justify-center px-4 text-center">
        <div className="mt-8 flex flex-col gap-4">
          <Link href="/auth/create-profile" className="w-full underline">
            Tạo hồ sơ
          </Link>
        </div>
        <div className="mt-8 flex w-full max-w-md flex-col gap-4">
          {isAuthenticated ? (
            <>
              <p>Xin chào {user?.email}</p>
              <div className="flex gap-4">
                <Button className="btn-primary w-full" onClick={() => logout()}>
                  Đăng xuất
                </Button>
                <Button
                  className="btn-primary w-full"
                  onClick={() => router.push('/services/dashboard')}
                >
                  Tới trang dashboard
                </Button>
              </div>
            </>
          ) : (
            <>
              <p>Vui lòng đăng nhập</p>
              <Button className="btn-primary w-full">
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
