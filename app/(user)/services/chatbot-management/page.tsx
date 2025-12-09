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
import {
  useCheckHealthChatbot,
  useDeleteAllFileChatbot,
  useDeleteFileChatbot,
  useGetFilesChatbot,
  useUploadFileChatbot,
} from '@/hooks/useAIService'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function ChatbotManagementPage() {
  const {
    data: chatbotData,
    isLoading,
    refetch,
    isFetching,
  } = useGetFilesChatbot()
  const { mutateAsync: uploadFile, isPending: isUploading } =
    useUploadFileChatbot()
  const { mutateAsync: deleteFile, isPending: isDeletingFile } =
    useDeleteFileChatbot()
  const { mutateAsync: deleteAllFiles, isPending: isDeletingAll } =
    useDeleteAllFileChatbot()
  const { data: health, isLoading: isLoadingHealth } = useCheckHealthChatbot()

  const [fileToDelete, setFileToDelete] = useState<string | null>(null)
  const [showDeleteAllDialog, setShowDeleteAllDialog] = useState(false)

  const files = chatbotData?.files || []

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      await uploadFile(file)
      toast.success('Tải file lên thành công')
    } catch (error) {
      toast.error('Tải file lên thất bại')
    } finally {
      // Reset input value to allow uploading the same file again if needed
      event.target.value = ''
    }
  }

  const handleDelete = (filename: string) => {
    setFileToDelete(filename)
  }

  const confirmDeleteFile = async () => {
    if (!fileToDelete) return

    try {
      await deleteFile(fileToDelete)
      toast.success('Xóa file thành công')
    } catch (error) {
      toast.error('Xóa file thất bại')
    } finally {
      setFileToDelete(null)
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

  const handleReload = () => {
    refetch()
  }

  const handleDeleteAll = () => {
    setShowDeleteAllDialog(true)
  }

  const confirmDeleteAll = async () => {
    try {
      await deleteAllFiles()
      toast.success('Đã xóa tất cả file')
    } catch (error) {
      toast.error('Xóa tất cả file thất bại')
    } finally {
      setShowDeleteAllDialog(false)
    }
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="container mx-auto min-h-screen bg-pink-50 p-4 pb-24 md:p-8 md:pb-8"
    >
      <motion.div
        variants={item}
        className="mb-8 flex items-center justify-between"
      >
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold">Quản lý Chatbot</h1>
          <p className="text-muted-foreground">
            Quản lý các file context cho chatbot
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={handleReload}
            disabled={isFetching}
            title="Tải lại"
            className="shadow-none"
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
            />
          </Button>
          <Button
            variant="destructive"
            onClick={handleDeleteAll}
            disabled={files.length === 0}
            title="Xóa tất cả"
            className="shadow-none"
          >
            <Trash2 className="h-4 w-4" />
            <span className="hidden md:inline">Xóa Tất Cả</span>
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
            <Button
              asChild
              disabled={isUploading}
              className="h-9 px-3 shadow-none md:h-10 md:px-4"
            >
              <label htmlFor="file-upload" className="cursor-pointer">
                {isUploading ? (
                  'Đang tải...'
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span className="hidden md:inline">Thêm File</span>
                  </>
                )}
              </label>
            </Button>
          </div>
        </div>
      </motion.div>

      <motion.div
        variants={item}
        className="hidden rounded-md border bg-white lg:block"
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tên File</TableHead>
              <TableHead>Số Chunks</TableHead>
              <TableHead>Ngày Tải Lên</TableHead>
              <TableHead className="text-right">Hành Động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <AnimatePresence mode="popLayout">
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    Đang tải dữ liệu...
                  </TableCell>
                </TableRow>
              ) : files.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    Chưa có file nào được tải lên.
                  </TableCell>
                </TableRow>
              ) : (
                currentFiles.map((file) => (
                  <motion.tr
                    key={file.filename}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-blue-500" />
                        {file.filename}
                      </div>
                    </TableCell>
                    <TableCell>{file.chunks_count}</TableCell>
                    <TableCell>
                      {file.uploaded_at
                        ? format(new Date(file.uploaded_at), 'dd/MM/yyyy HH:mm')
                        : 'N/A'}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          file.filename && handleDelete(file.filename)
                        }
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

      {/* Mobile View */}
      <motion.div variants={item} className="flex flex-col gap-4 lg:hidden">
        <AnimatePresence mode="popLayout">
          {isLoading ? (
            <div className="py-8 text-center text-muted-foreground">
              Đang tải dữ liệu...
            </div>
          ) : files.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              Chưa có file nào được tải lên.
            </div>
          ) : (
            currentFiles.map((file) => (
              <motion.div
                key={file.filename}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card className="border-border bg-white shadow-none">
                  <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                    <div className="flex min-w-0 flex-1 items-center gap-2 font-medium">
                      <FileText className="h-4 w-4 shrink-0 text-blue-500" />
                      <span className="truncate text-sm">{file.filename}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="-mr-2 -mt-2 h-8 w-8 shrink-0 text-red-500 hover:bg-red-50 hover:text-red-600"
                      onClick={() =>
                        file.filename && handleDelete(file.filename)
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                      <div className="flex justify-between">
                        <span>Số chunks:</span>
                        <span className="font-medium text-foreground">
                          {file.chunks_count}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Ngày tải lên:</span>
                        <span className="font-medium text-foreground">
                          {file.uploaded_at
                            ? format(
                                new Date(file.uploaded_at),
                                'dd/MM/yyyy HH:mm',
                              )
                            : 'N/A'}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </motion.div>

      <ConfirmDialog
        open={!!fileToDelete}
        onOpenChange={(open) => !open && setFileToDelete(null)}
        title="Xác nhận xóa file"
        description={`Bạn có chắc chắn muốn xóa file "${fileToDelete}" không? Hành động này không thể hoàn tác.`}
        onConfirm={confirmDeleteFile}
        isLoading={isDeletingFile}
        variant="destructive"
        confirmText="Xóa"
        cancelText="Hủy"
      />

      <ConfirmDialog
        open={showDeleteAllDialog}
        onOpenChange={setShowDeleteAllDialog}
        title="Xác nhận xóa TẤT CẢ file"
        description="Bạn có chắc chắn muốn xóa TẤT CẢ file không? Hành động này không thể hoàn tác và chatbot sẽ mất toàn bộ context."
        onConfirm={confirmDeleteAll}
        isLoading={isDeletingAll}
        variant="destructive"
        confirmText="Xóa Tất Cả"
        cancelText="Hủy"
      />

      {/* Pagination Controls */}
      {/* {files.length > itemsPerPage && (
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
      )} */}
    </motion.div>
  )
}
