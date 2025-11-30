'use client'

import { Button } from '@/components/ui/button'
import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'

export default function CTA() {
  return (
    <section className="border-t border-border bg-gradient-to-b from-primary/5 to-transparent py-20 md:py-32">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center justify-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl space-y-6"
          >
            <h2 className="text-balance text-4xl font-bold md:text-5xl">
              Sẵn sàng kiểm soát tài chính?
            </h2>
            <p className="text-lg text-muted-foreground">
              Tham gia cùng hàng ngàn người dùng đang quản lý tài chính hiệu quả
              với Vicobi. Bắt đầu miễn phí hôm nay.
            </p>
            <div className="flex justify-center pt-4">
              <Link href="/auth/create-profile">
                <Button size="lg" className="gap-2 px-8">
                  Đăng ký miễn phí <CheckCircle2 className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
