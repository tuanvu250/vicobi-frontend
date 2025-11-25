import {
  ActionJarResponse,
  CreateJarPayload,
  JarService,
  JarsResponse,
  UpdateJarPayload,
} from '@/lib/api/services/fetchJars'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export const useJars = () => {
  const { isLoading, isError, data, error, refetch, isFetching } = useQuery({
    queryKey: ['jars'],
    queryFn: () => JarService.getAllJars(),
    select: (data: JarsResponse) => ({
      jars: data.data,
      isSuccess: data.isSuccess,
    }),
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

export const useGetJarById = (jarId: string) => {
  const { isLoading, isError, data, error, refetch, isFetching } = useQuery({
    queryKey: ['jar', jarId],
    enabled: !!jarId,
    queryFn: () => JarService.getJarById(jarId),
    select: (data: ActionJarResponse) => ({
      jar: data.data,
      isSuccess: data.isSuccess,
    }),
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

export const useCreateNewJar = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (jarData: Partial<CreateJarPayload>) =>
      JarService.createNewJar(jarData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jars'] })
    },
    onError: (error) => {
      console.error('Error creating new jar:', error)
    },
  })
}

export const useUpdateJar = (jarId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (jarData: Partial<UpdateJarPayload>) =>
      JarService.updateJar(jarId, jarData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jars'] })
    },
    onError: (error) => {
      console.error('Error updating jar:', error)
    },
  })
}

export const useDeleteJar = (jarId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => JarService.deleteJar(jarId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jars'] })
    },
    onError: (error) => {
      console.error('Error deleting jar:', error)
    },
  })
}
