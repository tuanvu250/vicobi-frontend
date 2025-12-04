import {
  CreateUserProfilePayload,
  UserProfileResponse,
  UserService,
} from '@/lib/api/services/fetchUsers'
import { useAuthStore } from '@/lib/store/authStore'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

export const useUserProfile = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const router = useRouter()

  return useQuery({
    queryKey: ['userProfile'],
    queryFn: () => UserService.getUserProfile(),
    enabled: isAuthenticated,
    select: (data: UserProfileResponse) => ({
      profile: data.data,
      message: data.message,
      isSuccess: data.isSuccess,
    }),
    retry: (failureCount, error: unknown) => {
      // Check for 401 Unauthorized
      if (
        error &&
        typeof error === 'object' &&
        'status' in error &&
        error.status === 401
      ) {
        return false
      }

      // Check for specific error message
      if (
        error &&
        typeof error === 'object' &&
        'error' in error &&
        error.error &&
        typeof error.error === 'object' &&
        'message' in error.error &&
        error.error.message === 'Người dùng không tồn tại.'
      ) {
        router.push('/auth/create-profile')
        toast.success('Đăng nhập thành công!', {
          description: 'Vui lòng tạo hồ sơ người dùng',
        })
        return false
      }

      return failureCount < 0
    },
  })
}

export const useCreateUserProfile = () => {
  const router = useRouter()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (profileData: Partial<CreateUserProfilePayload>) =>
      UserService.createUserProfile(profileData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] })
    },
    onError: (error) => {
      console.error('Error creating user profile:', error)
      toast.error('Đã có lỗi xảy ra khi tạo hồ sơ người dùng.')
    },
  })
}

export const useUpdateUserProfile = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (profileData: Partial<CreateUserProfilePayload>) =>
      UserService.updateUserProfile(profileData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] })
    },
    onError: (error) => {
      console.error('Error updating user profile:', error)
    },
  })
}

export const useUpdateAvatar = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (avatarFile: File) => UserService.updateAvatar(avatarFile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] })
    },
    onError: (error) => {
      console.error('Error updating avatar:', error)
    },
  })
}

export const useDeleteUserProfile = () => {
  const queryClient = useQueryClient()
  const { logout } = useAuthStore()
  return useMutation({
    mutationFn: () => UserService.deleteUserProfile(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] })
      logout()
    },
    onError: (error) => {
      console.error('Error deleting user profile:', error)
      toast.error('Đã có lỗi xảy ra khi xóa hồ sơ người dùng.')
    },
  })
}
