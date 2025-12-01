import { boolean } from 'zod'
import apiService from '../core'

export interface UpdateNotiPayload {
  emailNotificationsEnabled: boolean
}

export interface userNotification {
  id: string
  cogSub: string
  email: string
  createAt: string
}

export interface Notification {
  id: string
  user: userNotification
  emailNotificationsEnabled: boolean
  language: number
  lastUpdatedAt: string
  createdAt: string
}

export interface NotificationResponse {
  isSuccess: boolean
  message: string
  data: Notification
  metadata: null
}

export interface UpdateNotiResponse {
  isSuccess: boolean
  message: string
  data: Notification
  metadata: null
}

export const NotificationService = {
  //Lấy thông tin cài đặt thông báo của người dùng
  getNotification: async (): Promise<NotificationResponse> => {
    const reponse = await apiService.get<NotificationResponse>(
      '/api/v1/notifications/me',
    )
    return reponse.data
  },

  //Cập nhật thông tin cài đặt thông báo của người dùng
  updateNotification: async (
    payload: Partial<UpdateNotiPayload>,
  ): Promise<UpdateNotiResponse> => {
    const response = await apiService.put<UpdateNotiResponse>(
      '/api/v1/notifications/me',
      payload,
    )
    return response.data
  },
}
