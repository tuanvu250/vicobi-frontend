'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  Calendar,
  AlertCircle,
  ShoppingCart,
  Plane,
  Landmark,
  Wallet,
} from 'lucide-react'
import { Jar } from '@/lib/api/services/fetchJars'

// Helper to get icon based on name (simple heuristic)
const getIcon = (name: string) => {
  const lowerName = name.toLowerCase()
  if (lowerName.includes('chi tiêu'))
    return <ShoppingCart className="h-5 w-5 text-teal-500" />
  if (lowerName.includes('du lịch'))
    return <Plane className="h-5 w-5 text-blue-500" />
  if (lowerName.includes('tiết kiệm'))
    return <Landmark className="h-5 w-5 text-purple-500" />
  if (lowerName.includes('khẩn cấp'))
    return <AlertCircle className="h-5 w-5 text-orange-500" />
  return <Wallet className="h-5 w-5 text-yellow-500" />
}

// Helper to get color based on name
const getColorClass = (name: string) => {
  const lowerName = name.toLowerCase()
  if (lowerName.includes('chi tiêu')) return 'bg-teal-500'
  if (lowerName.includes('du lịch')) return 'bg-blue-500'
  if (lowerName.includes('tiết kiệm')) return 'bg-purple-500'
  if (lowerName.includes('khẩn cấp')) return 'bg-orange-500'
  return 'bg-yellow-500'
}

export const JarCard = ({ jar }: { jar: Jar }) => {
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  const colorClass = getColorClass(jar.name)

  return (
    <motion.div variants={item}>
      <Card className="h-full border-none shadow-sm transition-shadow hover:shadow-md">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getIcon(jar.name)}
              <h4 className="font-semibold text-gray-800">{jar.name}</h4>
            </div>
            <div className={`h-2 w-2 rounded-full ${colorClass}`}></div>
          </div>

          <div className="mt-4">
            <h3 className="text-2xl font-bold text-gray-900">
              ₫{jar.allocatedAmount.toLocaleString()}
            </h3>
          </div>

          <div className="mt-4 space-y-2">
            <Progress
              value={jar.progressPercent}
              className={`h-2 ${colorClass.replace('bg-', 'text-')}`}
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>
                {jar.progressPercent}% của ₫{jar.targetAmount.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
            <Calendar className="h-3 w-3" />
            <span>Còn 5 ngày</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
