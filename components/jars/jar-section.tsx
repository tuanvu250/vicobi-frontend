'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { JarCard } from './jar-card'
import { Jar } from '@/lib/api/services/fetchJars'

interface JarSectionProps {
  title: string
  subtitle: string
  jars: Jar[]
  showAddButton?: boolean
}

export const JarSection = ({
  title,
  subtitle,
  jars,
  showAddButton = false,
}: JarSectionProps) => {
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  return (
    <motion.div variants={item} className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{title}</h2>
          <p className="text-sm text-gray-500">{subtitle}</p>
        </div>
        {showAddButton && (
          <Button className="bg-pink-500 text-white hover:bg-pink-600">
            <Plus className="mr-2 h-4 w-4" /> Thêm Hũ
          </Button>
        )}
      </div>

      <div
        className={`grid gap-4 ${jars.length > 1 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}
      >
        {jars.map((jar) => (
          <JarCard key={jar.name} jar={jar} />
        ))}
      </div>
    </motion.div>
  )
}
