'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Calendar, Loader2, Trash, RefreshCw } from 'lucide-react'
import { Jar } from '@/lib/api/services/fetchJars'
import Image from 'next/image'
import Link from 'next/link'
import { useDeleteJar } from '@/hooks/useJars'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { useState } from 'react'
import { ExtendJarModal } from '@/components/modal/jar/extend-jar-modal'

interface JarCardProps {
  jar: Jar
  onSuccess?: () => void
}

export const JarCard = ({ jar, onSuccess }: JarCardProps) => {
  const { mutate: deleteJar, isPending } = useDeleteJar()

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showExtendDialog, setShowExtendDialog] = useState(false)

  const handleDeleteJar = () => {
    deleteJar(jar.id, {
      onSuccess: () => {
        toast.success('Xóa hũ thành công')
        onSuccess?.()
        setShowDeleteDialog(false)
      },
      onError: (error) => {
        toast.error('Xóa hũ thất bại')
      },
    })
  }

  const canExtend =
    jar.endDate &&
    jar.expiryNotifiedAt &&
    new Date() >= new Date(jar.endDate) &&
    new Date() <= new Date(jar.expiryNotifiedAt)

  return (
    <>
      <motion.div variants={item}>
        <Link href={`/services/jar?id=${jar.id}`}>
          <Card
            className="h-full rounded-2xl border-none shadow-none transition-transform hover:scale-105"
            style={{ backgroundColor: jar.color || '#ec4899' }}
          >
            <CardContent className="p-5">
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
                <div className="flex items-center gap-2">
                  {canExtend && (
                    <div
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white hover:bg-white/20"
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setShowExtendDialog(true)
                      }}
                      title="Gia hạn hũ"
                    >
                      <RefreshCw className="h-4 w-4 font-bold text-green-600" />
                    </div>
                  )}
                  {isPending && (
                    <div className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white hover:bg-white/20">
                      <Loader2 className="h-4 w-4 animate-spin font-bold" />
                    </div>
                  )}
                  {!jar.isDefault && !isPending && (
                    <div
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white hover:bg-white/20"
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setShowDeleteDialog(true)
                      }}
                    >
                      <Trash className="h-4 w-4 font-bold" />
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-2xl font-bold text-white">
                  ₫{jar.currentBalance.toLocaleString()}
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
                    {jar.progressPercent}% của ₫
                    {jar.jarType === 0
                      ? jar.targetAmount.toLocaleString()
                      : jar.allocatedAmount.toLocaleString()}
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
        </Link>
      </motion.div>

      <ExtendJarModal
        open={showExtendDialog}
        onOpenChange={setShowExtendDialog}
        jar={jar}
        onSuccess={onSuccess}
      />

      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Bạn có chắc chắn muốn xóa hũ này?"
        description="Hành động này không thể hoàn tác. Hũ và tất cả giao dịch liên quan sẽ bị xóa vĩnh viễn."
        onConfirm={handleDeleteJar}
        confirmText="Xóa"
        cancelText="Hủy"
        variant="destructive"
        isLoading={isPending}
      />
    </>
  )
}
