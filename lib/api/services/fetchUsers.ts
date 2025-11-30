import apiService from '../core'

export interface UserProfile {
  avatarUrl?: string | null
  birthDate?: Date | null
  cognitoSub: string
  createdAt: Date
  email: string
  fullName: string
  id: string
  language: string
  phoneNumber?: string | null
  profileCompleted: boolean
  timezone: string
  updatedAt: Date | null
}

export interface CreateUserProfilePayload {
  fullName: string
  phoneNumber?: string
  birthDate?: Date | null
  avatarUrl?: string | null
  language: string
  timezone: string
}

export interface UserProfileResponse {
  data: UserProfile
  isSuccess: boolean
  message: string
  metadata: unknown
}

export interface UpdateAvatarResponse {
  data: string // URL of the updated avatar
  isSuccess: boolean
  message: string
  metadata: unknown
}

export const UserService = {
  getUserProfile: async (): Promise<UserProfileResponse> => {
    const response =
      await apiService.get<UserProfileResponse>('/api/v1/users/me')
    return response.data
  },

  createUserProfile: async (
    profileData: Partial<CreateUserProfilePayload>,
  ): Promise<UserProfileResponse> => {
    console.log('Creating user profile with data:', profileData)
    const response = await apiService.post<UserProfileResponse>(
      '/api/v1/users/profile',
      profileData,
    )
    return response.data
  },

  updateAvatar: async (avatarFile: File): Promise<UpdateAvatarResponse> => {
    const formData = new FormData()
    formData.append('file', avatarFile)

    const response = await apiService.post<UpdateAvatarResponse>(
      '/api/v1/users/me/avatar',
      formData,
    )
    return response.data
  },

  updateUserProfile: async (
    profileData: Partial<CreateUserProfilePayload>,
  ): Promise<UserProfileResponse> => {
    console.log('Updating user profile with data:', profileData)
    const response = await apiService.put<UserProfileResponse>(
      `/api/v1/users/me`,
      profileData,
    )
    return response.data
  },

  deleteUserProfile: async () => {
    const response = await apiService.delete<void>(`/api/v1/users/me`)
    return response.data
  },
}
