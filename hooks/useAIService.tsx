import {
  AIService,
  AskChatbot,
  errorResponse,
} from '@/lib/api/services/fetchAIService'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export function useCheckHealthAIService(options?: { enabled?: boolean }) {
  const { isLoading, isError, data, error, refetch, isFetching } = useQuery({
    queryKey: ['ai-service-health'],
    queryFn: () => AIService.fetchHealthCheck(),
    enabled: options?.enabled,
  })
  return {
    isLoading,
    isError,
    data,
    error,
    refetch,
    isFetching,
  }
}

export function useProcessAudioFile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => AIService.processAudioFile(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-service-health'] })
    },
    onError: (error) => {
      console.error('Error processing audio file:', error)
    },
  })
}

export function useHealthCheckBill(options?: { enabled?: boolean }) {
  const { isLoading, isError, data, error, refetch, isFetching } = useQuery({
    queryKey: ['ai-service-health-bill'],
    queryFn: () => AIService.fetchHealthCheckBill(),
    enabled: options?.enabled,
  })
  return {
    isLoading,
    isError,
    data,
    error,
    refetch,
    isFetching,
  }
}

export function useScanBill() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => AIService.processAudioFileBill(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-service-health-bill'] })
    },
    onError: (error: errorResponse) => {
      console.error('Error processing audio file:', error)
    },
  })
}

export function useCheckHealthChatbot() {
  const { isLoading, isError, data, error, refetch, isFetching } = useQuery({
    queryKey: ['ai-service-health-chatbot'],
    queryFn: () => AIService.fetchHealthCheckChatbot(),
  })
  return {
    isLoading,
    isError,
    data,
    error,
    refetch,
    isFetching,
  }
}

export function useGetFilesChatbot() {
  const { isLoading, isError, data, error, refetch, isFetching } = useQuery({
    queryKey: ['ai-service-files-chatbot'],
    queryFn: () => AIService.listFileChatbot(),
  })
  return {
    isLoading,
    isError,
    data,
    error,
    refetch,
    isFetching,
  }
}

export function useUploadFileChatbot() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => AIService.uploadFileChatbot(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-service-files-chatbot'] })
    },
    onError: (error) => {
      console.error('Error uploading file:', error)
    },
  })
}

export function useDeleteFileChatbot() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (filename: string) => AIService.deleteFileChatbot(filename),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-service-files-chatbot'] })
    },
    onError: (error) => {
      console.error('Error deleting file:', error)
    },
  })
}

export function useDeleteAllFileChatbot() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => AIService.deleteAllFileChatbot(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-service-files-chatbot'] })
    },
    onError: (error) => {
      console.error('Error deleting file:', error)
    },
  })
}

export function useAskChatbot() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: AskChatbot) => AIService.askChatbot(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-service-files-chatbot'] })
    },
    onError: (error) => {
      console.error('Error deleting file:', error)
    },
  })
}
