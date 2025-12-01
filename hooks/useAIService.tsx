import { AIService, errorResponse } from '@/lib/api/services/fetchAIService'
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

export function useHealthCheckBill() {
  const { isLoading, isError, data, error, refetch, isFetching } = useQuery({
    queryKey: ['ai-service-health-bill'],
    queryFn: () => AIService.fetchHealthCheckBill(),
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
