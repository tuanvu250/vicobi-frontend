'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react'

export default function LandingFooter() {
  return (
    <footer className="border-t bg-muted/30 pb-8 pt-16">
      <div className="mx-auto max-w-7xl px-6 md:px-8">
        <div className="mb-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center text-xl font-bold">
              <div className="flex items-center">
                <Image
                  src="/Vicobi_Background_full.png"
                  alt="Logo"
                  width={100}
                  height={100}
                />
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Giải pháp quản lý tài chính cá nhân thông minh, <br /> giúp bạn
              đạt được tự do tài chính một cách <br /> dễ dàng và hiệu quả.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <Link
                href="#"
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                <Facebook className="h-5 w-5" />
              </Link>
              <Link
                href="#"
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                <Instagram className="h-5 w-5" />
              </Link>
              <Link
                href="#"
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                <Twitter className="h-5 w-5" />
              </Link>
              <Link
                href="#"
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                <Linkedin className="h-5 w-5" />
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 font-semibold">Sản phẩm</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <Link href="#" className="transition-colors hover:text-primary">
                  Tính năng
                </Link>
              </li>
              <li>
                <Link href="#" className="transition-colors hover:text-primary">
                  Liên hệ
                </Link>
              </li>
              <li>
                <Link href="#" className="transition-colors hover:text-primary">
                  Về chúng tôi
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="mb-4 font-semibold">Đăng ký nhận tin</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Nhận những mẹo quản lý tài chính mới nhất từ chúng tôi.
            </p>
            <div className="flex gap-2">
              <Input placeholder="Email của bạn" className="bg-background" />
              <Button size="icon">
                <Mail className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-6 space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <span>support@vicobi.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <span>+84 123 456 789</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t pt-8 text-sm text-muted-foreground md:flex-row">
          <p>&copy; {new Date().getFullYear()} Vicobi. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="#" className="transition-colors hover:text-primary">
              Điều khoản sử dụng
            </Link>
            <Link href="#" className="transition-colors hover:text-primary">
              Chính sách bảo mật
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
