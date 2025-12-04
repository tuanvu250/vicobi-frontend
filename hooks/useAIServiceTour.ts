import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'
import { useEffect, useRef } from 'react'

export const useAIServiceTour = () => {
  const driverObj = useRef<ReturnType<typeof driver>>(null)

  useEffect(() => {
    driverObj.current = driver({
      showProgress: true,
      animate: true,
      popoverClass: 'driverjs-theme',
      steps: [
        {
          element: '#ai-page-title',
          disableActiveInteraction: true,
          popover: {
            title: 'Trợ lý AI Thông minh',
            description:
              'Khám phá các công cụ AI giúp bạn quản lý tài chính dễ dàng hơn.',
            side: 'bottom',
            align: 'start',
          },
        },
        {
          element: '#ai-voice-card',
          disableActiveInteraction: true,
          popover: {
            title: 'Ghi âm giao dịch',
            description:
              'Chỉ cần nói chi tiêu của bạn, AI sẽ tự động phân tích và tạo giao dịch.',
            side: 'right',
            align: 'start',
          },
        },
        {
          element: '#ai-bill-card',
          disableActiveInteraction: true,
          popover: {
            title: 'Quét hóa đơn',
            description:
              'Chụp ảnh hóa đơn, AI sẽ trích xuất thông tin và nhập liệu cho bạn.',
            side: 'left',
            align: 'start',
          },
        },
      ],
      nextBtnText: 'Tiếp theo',
      prevBtnText: 'Quay lại',
      doneBtnText: 'Hoàn thành',
    })
  }, [])

  const startTour = () => {
    driverObj.current?.drive()
  }

  return { startTour }
}
