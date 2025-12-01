'use client'

import { motion } from 'framer-motion'
import { Wallet, ScanLine, Bot, PieChart, ShieldCheck, Zap } from 'lucide-react'

const features = [
  {
    icon: Wallet,
    title: 'Quản lý hũ chi tiêu',
    description:
      'Phân bổ thu nhập vào các hũ chi tiêu theo phương pháp 6 chiếc hũ (JARS) để quản lý ngân sách hiệu quả.',
    color: 'text-blue-500',
    bg: 'bg-blue-50 dark:bg-blue-900/20',
  },
  {
    icon: ScanLine,
    title: 'Quét hóa đơn AI',
    description:
      'Tự động trích xuất thông tin từ hóa đơn chỉ trong vài giây với công nghệ OCR tiên tiến.',
    color: 'text-green-500',
    bg: 'bg-green-50 dark:bg-green-900/20',
  },
  {
    icon: Bot,
    title: 'Trợ lí ảo AI',
    description:
      'Nhận lời khuyên tài chính cá nhân hóa và giải đáp mọi thắc mắc về quản lý tiền bạc.',
    color: 'text-purple-500',
    bg: 'bg-purple-50 dark:bg-purple-900/20',
  },
]

export default function Features() {
  return (
    <section id="features" className="bg-muted/30 py-20 lg:py-32">
      <div className="container mx-auto px-4">
        <div className="mb-16 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Tính năng nổi bật
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Vicobi cung cấp đầy đủ các công cụ bạn cần để làm chủ tài chính cá
            nhân một cách dễ dàng.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="group rounded-2xl border bg-background p-8 shadow-sm transition-all hover:shadow-md"
            >
              <div
                className={`mb-6 inline-flex rounded-xl p-3 ${feature.bg} ${feature.color}`}
              >
                <feature.icon className="h-8 w-8" />
              </div>
              <h3 className="mb-3 text-xl font-bold">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
