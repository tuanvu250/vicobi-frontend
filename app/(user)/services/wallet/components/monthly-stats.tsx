'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { ArrowUp, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export const MonthlyStats = () => {
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  return (
    <motion.div variants={item} className="grid gap-4 md:grid-cols-2">
      {/* Income This Month */}
      <Card className="rounded-2xl border-none bg-white shadow-none">
        <CardContent className="flex items-center justify-between p-6">
          <div>
            <p className="text-sm text-gray-500">Thu Nhập Tháng Này</p>
            <h3 className="mt-1 text-2xl font-bold text-green-600">
              ₫25,000,000
            </h3>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 text-green-600">
            <ArrowUp className="h-5 w-5" />
          </div>
        </CardContent>
      </Card>

      {/* Expense This Month */}
      <Card className="rounded-2xl border-none bg-white shadow-none">
        <CardContent className="flex items-center justify-between p-6">
          <div>
            <p className="text-sm text-gray-500">Chi Tiêu Tháng Này</p>
            <h3 className="mt-1 text-2xl font-bold text-red-600">₫8,500,000</h3>
          </div>
          <Button
            size="icon"
            variant="ghost"
            className="h-10 w-10 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700"
          >
            <ArrowRight className="h-5 w-5" />
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  )
}
