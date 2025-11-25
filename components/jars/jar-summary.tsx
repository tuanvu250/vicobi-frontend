'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Jar } from '@/lib/api/services/fetchJars'
import { Calendar, Target } from 'lucide-react'

interface JarSummaryProps {
  jar: Jar
}

export const JarSummary = ({ jar }: JarSummaryProps) => {
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  return (
    <motion.div variants={item} className="grid gap-4 md:grid-cols-3">
      {/* Current Balance */}
      <Card
        className="rounded-2xl border-none text-white shadow-none"
        style={{ backgroundColor: jar.color || '#E9D5B7' }}
      >
        <CardContent className="flex flex-col justify-center p-6">
          <p className="text-base font-medium text-white/80">Số Dư Hiện Tại</p>
          <h3 className="mt-2 text-2xl font-bold">
            ₫{jar.currentBalance.toLocaleString()}
          </h3>
          <p className="mt-1 text-sm text-white/80">Trong hũ {jar.name}</p>
        </CardContent>
      </Card>

      {/* Target Amount */}
      <Card className="rounded-2xl border-none bg-white shadow-none">
        <CardContent className="flex flex-col justify-center p-6">
          <div className="flex items-center gap-2 text-gray-500">
            <Target className="h-4 w-4" />
            <p className="text-base font-medium">Mục Tiêu</p>
          </div>
          <h3 className="mt-2 text-2xl font-bold text-gray-900">
            ₫{jar.targetAmount.toLocaleString()}
          </h3>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full transition-all duration-500 ease-in-out"
              style={{
                width: `${Math.min(jar.progressPercent, 100)}%`,
                backgroundColor: jar.color || '#E9D5B7',
              }}
            />
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Đạt {jar.progressPercent}% mục tiêu
          </p>
        </CardContent>
      </Card>

      {/* Days Remaining */}
      <Card className="rounded-2xl border-none bg-white shadow-none">
        <CardContent className="flex flex-col justify-center p-6">
          <div className="flex items-center gap-2 text-gray-500">
            <Calendar className="h-4 w-4" />
            <p className="text-base font-medium">Thời Gian</p>
          </div>
          <h3 className="mt-2 text-2xl font-bold text-gray-900">
            {jar.daysRemaining > 0 ? jar.daysRemaining : 0}
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {jar.daysRemaining > 0 ? 'Ngày còn lại' : 'Đã hết hạn'}
          </p>
          {jar.endDate && (
            <p className="mt-1 text-xs text-gray-400">
              Đến ngày {new Date(jar.endDate).toLocaleDateString('vi-VN')}
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
