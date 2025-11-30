'use client'

import { Button } from '@/components/ui/button'
import { motion } from 'framer-motion'
import { ArrowRight, Wallet, ScanLine, PieChart } from 'lucide-react'
import Link from 'next/link'

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-background pt-16 md:pt-20 lg:pt-24">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
              Quản lý tài chính <br />
              <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                Thông minh & Hiệu quả
              </span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground sm:text-xl">
              Vicobi giúp bạn theo dõi chi tiêu, quản lý ngân sách và đạt được
              mục tiêu tài chính với sự hỗ trợ của AI.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
              <Button size="lg" className="gap-2 text-lg" asChild>
                <Link href="/auth/register">
                  Bắt đầu ngay <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="text-lg" asChild>
                <Link href="/auth/login">Đăng nhập</Link>
              </Button>
            </div>
          </motion.div>

          {/* Dashboard Preview Animation */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative mt-16 w-full max-w-5xl"
          >
            <div className="relative overflow-hidden rounded-xl border bg-card">
              {/* Fake Browser Header */}
              <div className="flex items-center gap-2 border-b bg-muted/50 px-4 py-3">
                <div className="flex gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-red-500" />
                  <div className="h-3 w-3 rounded-full bg-yellow-500" />
                  <div className="h-3 w-3 rounded-full bg-green-500" />
                </div>
                <div className="mx-auto h-6 w-2/3 rounded-md bg-muted" />
              </div>

              {/* Dashboard Content */}
              <div className="grid grid-cols-12 gap-0 bg-background md:h-[500px]">
                {/* Sidebar */}
                <div className="hidden border-r bg-muted/10 p-4 md:col-span-2 md:block">
                  <div className="space-y-4">
                    <div className="h-8 w-8 rounded-lg bg-primary/20" />
                    <div className="space-y-2">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className="h-8 w-full rounded-md bg-muted/50"
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Main Content */}
                <div className="col-span-12 p-6 md:col-span-10">
                  <div className="mb-6 flex items-center justify-between">
                    <div className="h-8 w-48 rounded-md bg-muted/50" />
                    <div className="h-8 w-8 rounded-full bg-muted/50" />
                  </div>

                  <div className="grid gap-6 md:grid-cols-3">
                    {/* Stats Cards */}
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      className="rounded-xl border bg-card p-4 shadow-sm"
                    >
                      <div className="flex items-center gap-4">
                        <div className="rounded-lg bg-blue-100 p-2 text-blue-600 dark:bg-blue-900/20">
                          <Wallet className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">
                            Tổng số dư
                          </p>
                          <p className="text-2xl font-bold">12.500.000 ₫</p>
                        </div>
                      </div>
                    </motion.div>

                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      className="rounded-xl border bg-card p-4 shadow-sm"
                    >
                      <div className="flex items-center gap-4">
                        <div className="rounded-lg bg-green-100 p-2 text-green-600 dark:bg-green-900/20">
                          <PieChart className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">
                            Thu nhập tháng
                          </p>
                          <p className="text-2xl font-bold">25.000.000 ₫</p>
                        </div>
                      </div>
                    </motion.div>

                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      className="rounded-xl border bg-card p-4 shadow-sm"
                    >
                      <div className="flex items-center gap-4">
                        <div className="rounded-lg bg-purple-100 p-2 text-purple-600 dark:bg-purple-900/20">
                          <ScanLine className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">
                            Chi tiêu tháng
                          </p>
                          <p className="text-2xl font-bold">8.350.000 ₫</p>
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  <div className="mt-6 grid gap-6 md:grid-cols-2">
                    {/* Expense Jars */}
                    <div className="rounded-xl border bg-card p-6 shadow-sm">
                      <div className="mb-4 flex items-center justify-between">
                        <h3 className="font-semibold">Các hũ chi tiêu</h3>
                        <PieChart className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="space-y-4">
                        {[
                          {
                            label: 'Chi tiêu hằng ngày',
                            value: 55,
                            color: 'bg-red-500',
                          },
                          {
                            label: 'Du lịch',
                            value: 10,
                            color: 'bg-blue-500',
                          },
                          {
                            label: 'Giải trí',
                            value: 25,
                            color: 'bg-purple-500',
                          },
                        ].map((item, i) => (
                          <div key={i} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="text-muted-foreground">
                                {item.label}
                              </span>
                              <span className="font-medium">{item.value}%</span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${item.value}%` }}
                                transition={{
                                  duration: 1,
                                  delay: 0.5 + i * 0.1,
                                }}
                                className={`h-full ${item.color}`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recent Transactions */}
                    <div className="rounded-xl border bg-card p-6 shadow-sm">
                      <h3 className="mb-4 font-semibold">Giao dịch gần đây</h3>
                      <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0"
                          >
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-full bg-muted" />
                              <div className="space-y-1">
                                <div className="h-3 w-24 rounded bg-muted" />
                                <div className="h-2 w-16 rounded bg-muted/50" />
                              </div>
                            </div>
                            <div className="h-4 w-16 rounded bg-muted" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute -left-4 -top-4 -z-10 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
            <div className="absolute -bottom-4 -right-4 -z-10 h-72 w-72 rounded-full bg-purple-500/20 blur-3xl" />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
