'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Trash2, Upload, FileText, Plus, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { motion, AnimatePresence } from 'framer-motion'

interface ChatbotFile {
  id: string
  name: string
  size: string
  uploadedAt: Date
}

const MOCK_FILES: ChatbotFile[] = [
  {
    id: '1',
    name: 'context-v1.pdf',
    size: '2.5 MB',
    uploadedAt: new Date('2023-10-27'),
  },
  {
    id: '2',
    name: 'pricing-policy.docx',
    size: '1.2 MB',
    uploadedAt: new Date('2023-10-28'),
  },
  {
    id: '3',
    name: 'user-guide.pdf',
    size: '4.8 MB',
    uploadedAt: new Date('2023-11-01'),
  },
]

export default function ChatbotManagementPage() {
  const [files, setFiles] = useState<ChatbotFile[]>(MOCK_FILES)
  const [isUploading, setIsUploading] = useState(false)

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsUploading(true)

    // Simulate upload delay
    setTimeout(() => {
      const newFile: ChatbotFile = {
        id: Math.random().toString(36).substring(7),
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        uploadedAt: new Date(),
      }

      setFiles((prev) => [newFile, ...prev])
      setIsUploading(false)
      toast.success('Tải file lên thành công')
    }, 1000)
  }

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa file này không?')) {
      setFiles((prev) => prev.filter((f) => f.id !== id))
      toast.success('Xóa file thành công')
    }
  }

  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  const totalPages = Math.ceil(files.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentFiles = files.slice(startIndex, endIndex)

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  const [isReloading, setIsReloading] = useState(false)

  const handleReload = () => {
    setIsReloading(true)
    setTimeout(() => {
      setFiles(MOCK_FILES)
      setIsReloading(false)
      toast.success('Đã tải lại danh sách file')
    }, 1000)
  }

  const handleDeleteAll = () => {
    if (
      confirm(
        'Bạn có chắc chắn muốn xóa TẤT CẢ file không? Hành động này không thể hoàn tác.',
      )
    ) {
      setFiles([])
      toast.success('Đã xóa tất cả file')
    }
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="container mx-auto h-screen bg-pink-50 p-8"
    >
      <motion.div
        variants={item}
        className="mb-8 flex items-center justify-between"
      >
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold">Quản lý Chatbot Context</h1>
          <p className="text-muted-foreground">
            Quản lý các file context cho chatbot
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={handleReload}
            disabled={isReloading}
            title="Tải lại"
            className="shadow-none"
          >
            <RefreshCw
              className={`h-4 w-4 ${isReloading ? 'animate-spin' : ''}`}
            />
          </Button>
          <Button
            variant="destructive"
            onClick={handleDeleteAll}
            disabled={files.length === 0}
            title="Xóa tất cả"
            className="shadow-none"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Xóa Tất Cả
          </Button>
          <div className="relative">
            <input
              type="file"
              id="file-upload"
              className="hidden"
              onChange={handleFileUpload}
              accept=".pdf,.doc,.docx,.txt"
              disabled={isUploading}
            />
            <Button asChild disabled={isUploading} className="shadow-none">
              <label htmlFor="file-upload" className="cursor-pointer">
                {isUploading ? (
                  'Đang tải...'
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Thêm File Context
                  </>
                )}
              </label>
            </Button>
          </div>
        </div>
      </motion.div>

      <motion.div variants={item} className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tên File</TableHead>
              <TableHead>Kích Thước</TableHead>
              <TableHead>Ngày Tải Lên</TableHead>
              <TableHead className="text-right">Hành Động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <AnimatePresence mode="popLayout">
              {files.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    Chưa có file nào được tải lên.
                  </TableCell>
                </TableRow>
              ) : (
                currentFiles.map((file) => (
                  <motion.tr
                    key={file.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-blue-500" />
                        {file.name}
                      </div>
                    </TableCell>
                    <TableCell>{file.size}</TableCell>
                    <TableCell>
                      {format(file.uploadedAt, 'dd/MM/yyyy HH:mm')}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(file.id)}
                        className="text-red-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </motion.tr>
                ))
              )}
            </AnimatePresence>
          </TableBody>
        </Table>
      </motion.div>

      {/* Pagination Controls */}
      {files.length > itemsPerPage && (
        <motion.div
          variants={item}
          className="flex items-center justify-end space-x-2 py-4"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Trước
          </Button>
          <div className="text-sm font-medium">
            Trang {currentPage} / {totalPages}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Sau
          </Button>
        </motion.div>
      )}
    </motion.div>
  )
}
