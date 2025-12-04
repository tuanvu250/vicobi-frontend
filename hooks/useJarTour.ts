import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'
import { useEffect, useRef } from 'react'

export const useJarTour = () => {
  const driverObj = useRef<ReturnType<typeof driver>>(null)

  useEffect(() => {
    driverObj.current = driver({
      showProgress: true,
      animate: true,
      popoverClass: 'driverjs-theme',
      steps: [
        {
          element: '#jar-header',
          disableActiveInteraction: true,
          popover: {
            title: 'Thông tin Hũ',
            description:
              'Tên hũ, biểu tượng và các tùy chọn cài đặt (chỉnh sửa, xóa) nằm ở đây.',
            side: 'bottom',
            align: 'start',
          },
        },
        {
          element: '#jar-summary',
          disableActiveInteraction: true,
          popover: {
            title: 'Tổng quan Hũ',
            description:
              'Xem số dư hiện tại, mục tiêu tiết kiệm và số tiền còn lại cần đạt được.',
            side: 'bottom',
            align: 'start',
          },
        },
        {
          element: '#jar-actions',
          disableActiveInteraction: true,
          popover: {
            title: 'Thao tác nhanh',
            description: 'Nạp tiền, rút tiền hoặc đồng bộ số dư cho hũ này.',
            side: 'top',
            align: 'start',
          },
        },
        {
          element: '#jar-toolbar',
          disableActiveInteraction: true,
          popover: {
            title: 'Công cụ lọc',
            description:
              'Tìm kiếm và lọc các giao dịch theo thời gian, số tiền hoặc từ khóa.',
            side: 'bottom',
            align: 'start',
          },
        },
        {
          element: '#jar-toolbar-create-transaction-btn',
          disableActiveInteraction: true,
          popover: {
            title: 'Tạo Giao Dịch',
            description:
              'Ghi lại các khoản thu chi mới cho hũ này một cách nhanh chóng.',
            side: 'left',
            align: 'start',
          },
        },
        {
          element: '#jar-transaction-table',
          disableActiveInteraction: true,
          popover: {
            title: 'Lịch sử giao dịch',
            description:
              'Danh sách chi tiết các giao dịch thu chi liên quan đến hũ này.',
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
