import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'
import { useEffect, useRef } from 'react'

export const useJarListTour = () => {
  const driverObj = useRef<ReturnType<typeof driver>>(null)

  useEffect(() => {
    driverObj.current = driver({
      showProgress: true,
      animate: true,
      popoverClass: 'driverjs-theme',
      steps: [
        {
          element: '#jar-list-header',
          disableActiveInteraction: true,
          popover: {
            title: 'Quản Lý Hũ',
            description:
              'Đây là nơi tổng hợp tất cả các hũ chi tiêu và thu nhập của bạn.',
            side: 'bottom',
            align: 'start',
          },
        },
        {
          element: '#jar-list-add-btn',
          disableActiveInteraction: true,
          popover: {
            title: 'Thêm Hũ Mới',
            description:
              'Tạo thêm các hũ mới để phân loại chi tiêu hoặc quản lý nguồn thu nhập.',
            side: 'left',
            align: 'start',
          },
        },
        {
          element: '#jar-list-income',
          disableActiveInteraction: true,
          popover: {
            title: 'Hũ Thu Nhập',
            description:
              'Các hũ này đại diện cho các nguồn thu nhập của bạn (Lương, Thưởng...). Tiền sẽ được phân bổ từ đây sang các hũ chi tiêu.',
            side: 'top',
            align: 'start',
          },
        },
        {
          element: '#jar-list-expense',
          disableActiveInteraction: true,
          popover: {
            title: 'Hũ Chi Tiêu',
            description:
              'Các hũ dùng cho mục đích chi tiêu cụ thể (Ăn uống, Di chuyển, Tiết kiệm...).',
            side: 'top',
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
