import { AIService } from '@/lib/api/services/fetchAIService'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export function useCheckHealthAIService() {
  const { isLoading, isError, data, error, refetch, isFetching } = useQuery({
    queryKey: ['ai-service-health'],
    queryFn: () => AIService.fetchHealthCheck(),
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
