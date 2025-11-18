import { Link } from 'lucide-react'

export function ErrorPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <h1 className="mb-4 text-5xl font-bold">404</h1>
      <p className="mb-8 text-center text-lg text-muted-foreground">
        Oops! Trang bạn đang tìm kiếm không tồn tại hoặc đã bị di chuyển.
      </p>
      <Link
        href="/"
        className="rounded-md bg-primary px-4 py-2 text-white hover:bg-primary/90"
      >
        Quay lại trang chủ
      </Link>
    </div>
  )
}
