'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import { CheckCircle2 } from 'lucide-react'

export default function AboutUs() {
  return (
    <section id="about" className="overflow-hidden py-20 lg:py-32">
      <div className="container mx-auto px-4">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-8">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="relative">
              <div className="absolute -inset-4 rounded-xl bg-gradient-to-r from-primary to-purple-600 opacity-20 blur-2xl" />
              <div className="relative overflow-hidden rounded-2xl border bg-background shadow-2xl md:h-[400px]">
                <div className="flex h-full w-full items-center justify-center bg-muted/50">
                  <Image
                    src="/vicobi-logo.png"
                    alt="About Vicobi"
                    width={600}
                    height={600}
                    className="object-contain p-8"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h2 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              Về chúng tôi
            </h2>
            <p className="mb-8 text-lg text-muted-foreground">
              Vicobi được xây dựng với sứ mệnh giúp mọi người quản lý tài chính
              cá nhân một cách thông minh, đơn giản và hiệu quả hơn. Chúng tôi
              tin rằng tự do tài chính bắt đầu từ những thói quen nhỏ mỗi ngày.
            </p>

            <div className="space-y-4">
              {[
                'Phương pháp 6 chiếc hũ (JARS) đã được chứng minh hiệu quả.',
                'Ứng dụng công nghệ AI để tự động hóa việc nhập liệu.',
                'Bảo mật an toàn tuyệt đối cho dữ liệu người dùng.',
                'Đội ngũ hỗ trợ nhiệt tình, luôn lắng nghe ý kiến khách hàng.',
              ].map((item, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-primary" />
                  <span className="text-muted-foreground">{item}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
