import { apiAIService } from '../core'

export interface HealthCheckResponse {
  status?: string
  gemini_service?: boolean
  voice_service?: boolean
  mongodb?: boolean
}

export interface TransactionItem {
  amount: number
  description: string
  quantity: number
}

export interface TranscriptionResponse {
  money_type?: string
  processing_time?: number
  tokens_used?: number
  total_amount: {
    expenses: number
    incomes: number
  }
  transactions: {
    expenses: TransactionItem[]
    incomes: TransactionItem[]
  }
  utc_time?: string
  voice_id?: string
}

export const AIService = {
  //Kiểm tra trạng thái hoạt động của service
  fetchHealthCheck: async (): Promise<HealthCheckResponse> => {
    const response = await apiAIService.get<HealthCheckResponse>(
      '/api/v1/ai/voices/health',
    )
    return response.data
  },

  //Xử lý file audio với transcription và trích xuất dữ liệu theo schema
  processAudioFile: async (file: File): Promise<TranscriptionResponse> => {
    const formData = new FormData()
    formData.append('file', file)
    const response = await apiAIService.post<TranscriptionResponse>(
      '/api/v1/ai/voices/process',
      formData,
    )
    console.log('AIService.processAudioFile response:', response.data)
    return response.data
  },

  //Lấy danh sách voice records của user hiện tại với phân trang
}
