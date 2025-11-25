import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Các route công khai không cần đăng nhập
const publicRoutes = [
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/verify-otp',
  '/auth/create-profile',
]

// Các route dành cho admin
const adminRoutes = ['/admin']

// Các route dành cho member (và admin)
const memberRoutes = ['/services']

// Hàm giải mã JWT để lấy thông tin role (chạy trên Edge Runtime)
function decodeToken(token: string) {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    )
    return JSON.parse(jsonPayload)
  } catch (error) {
    return null
  }
}

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 1. Cho phép truy cập các file tĩnh và API routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.startsWith('/api') ||
    pathname.includes('.') // file có đuôi mở rộng (vd: favicon.ico)
  ) {
    return NextResponse.next()
  }

  // 2. Kiểm tra route công khai
  // Trang chủ '/' là công khai
  if (pathname === '/') {
    return NextResponse.next()
  }

  // Các route auth bắt đầu bằng publicRoutes
  const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route))
  if (isPublicRoute) {
    return NextResponse.next()
  }

  // 3. Kiểm tra Token
  const token = request.cookies.get('auth-token')?.value

  if (!token) {
    // Nếu không có token và truy cập route bảo vệ -> Redirect về login
    const loginUrl = new URL('/auth/login', request.url)
    return NextResponse.redirect(loginUrl)
  }

  // 4. Kiểm tra Role
  const decoded = decodeToken(token)
  const role = decoded?.['custom:role']

  // Kiểm tra quyền Admin
  if (adminRoutes.some((route) => pathname.startsWith(route))) {
    if (role !== 'admin') {
      // Không phải admin -> Về trang chủ (hoặc trang 403 nếu có)
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  // Kiểm tra quyền Member
  if (memberRoutes.some((route) => pathname.startsWith(route))) {
    // Member route cho phép cả member và admin
    if (role !== 'member' && role !== 'admin') {
      // Không có quyền -> Về trang chủ
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
