'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { EnumJarPurpose, EnumJarType, Jar } from '@/lib/api/services/fetchJars'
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
        style={{ backgroundColor: jar.color || '#ec4899' }}
      >
        <CardContent className="flex flex-col justify-center p-6">
          <p className="text-base font-medium text-white/80">Số Dư Hiện Tại</p>
          <h3 className="mt-2 text-2xl font-bold">
            ₫{jar.currentBalance.toLocaleString()}
          </h3>
          <p className="mt-1 text-sm text-white/80">Trong hũ {jar.name}</p>
        </CardContent>
      </Card>

      {/* Allocated Amount */}
      <Card className="rounded-2xl border-none bg-white shadow-none">
        <CardContent className="flex flex-col justify-center p-6">
          <div className="flex items-center gap-2 text-gray-500">
            <Target className="h-4 w-4" />
            <p className="text-base font-medium">Tiền đã phân bổ</p>
          </div>
          {jar.isDefault ? (
            <div className="flex items-center">
              <p className="mt-1 text-2xl font-bold">₫</p>
              <p className="mt-1 text-5xl font-bold">∞</p>
            </div>
          ) : (
            <h3 className="mt-2 text-2xl font-bold text-gray-900">
              ₫
              {jar.jarType === EnumJarType.Income
                ? jar.targetAmount.toLocaleString()
                : jar.allocatedAmount.toLocaleString()}
            </h3>
          )}
          <p className="mt-1 text-sm text-gray-500">Trong hũ {jar.name}</p>
        </CardContent>
      </Card>

      {/* Days Remaining */}
      <Card className="rounded-2xl border-none bg-white shadow-none">
        <CardContent className="flex flex-col justify-center p-6">
          <div className="flex items-center gap-2 text-gray-500">
            <Calendar className="h-4 w-4" />
            <p className="text-base font-medium">Thời Gian</p>
          </div>
          {jar.isDefault ? (
            <div className="flex items-center">
              <p className="mt-1 text-5xl font-bold">∞</p>
            </div>
          ) : (
            <h3 className="mt-2 text-2xl font-bold text-gray-900">
              {jar.daysRemaining > 0 ? jar.daysRemaining : 0}
            </h3>
          )}

          <p className="mt-1 text-sm text-gray-500">
            {jar.daysRemaining > 0 || jar.isDefault
              ? 'Ngày còn lại'
              : 'Đã hết hạn'}
          </p>
          {jar.endDate && !jar.isDefault && (
            <p className="mt-1 text-xs text-gray-400">
              Đến ngày {new Date(jar.endDate).toLocaleDateString('vi-VN')}
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
