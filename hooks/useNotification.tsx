import {
  NotificationService,
  UpdateNotiPayload,
} from '@/lib/api/services/fetchNotification'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export function useNotification() {
  const { isLoading, isError, data, error, refetch, isFetching } = useQuery({
    queryKey: ['notification'],
    queryFn: () => NotificationService.getNotification(),
  })

  return { isLoading, isError, data, error, refetch, isFetching }
}

export function useUpdateNotification() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: Partial<UpdateNotiPayload>) =>
      NotificationService.updateNotification(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification'] })
    },
  })
}
