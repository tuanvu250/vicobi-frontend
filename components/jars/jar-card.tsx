'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Calendar } from 'lucide-react'
import { Jar } from '@/lib/api/services/fetchJars'
import Image from 'next/image'

export const JarCard = ({ jar }: { jar: Jar }) => {
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  return (
    <motion.div variants={item}>
      <Card
        className="h-full rounded-2xl border-none shadow-none"
        style={{ backgroundColor: jar.color || '#E9D5B7' }}
      >
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative h-10 w-10 rounded-full bg-white/20 p-2">
                {jar.icon ? (
                  <Image
                    src={
                      jar.icon ||
                      'https://cdn.emoji.yajihum.dev/travel-and-place/32.png'
                    }
                    alt={jar.name}
                    fill
                    className="object-contain p-1"
                    unoptimized
                  />
                ) : (
                  <div className="h-full w-full rounded-full bg-white/20" />
                )}
              </div>
              <h4 className="font-semibold text-white">{jar.name}</h4>
            </div>
            <div className="h-3 w-3 rounded-full bg-white"></div>
          </div>

          <div className="mt-6">
            <h3 className="text-3xl font-bold text-white">
              ₫{jar.allocatedAmount.toLocaleString()}
            </h3>
          </div>

          <div className="mt-6 space-y-2">
            {/* Custom Progress Bar for Hex Color */}
            <div className="h-2 w-full overflow-hidden rounded-full bg-black/20">
              <div
                className="h-full bg-white transition-all duration-500 ease-in-out"
                style={{
                  width: `${Math.min(jar.progressPercent, 100)}%`,
                }}
              />
            </div>
            <div className="flex justify-between text-xs text-white/80">
              <span>
                {jar.progressPercent}% của ₫{jar.targetAmount.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-white/80">
            <Calendar className="h-3 w-3" />
            <span>
              {jar.daysRemaining > 0
                ? `${jar.daysRemaining} ngày còn lại`
                : 'Hũ đã hết hạn'}
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
