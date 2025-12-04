import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'
import { useEffect, useRef } from 'react'

export const useWalletTour = () => {
  const driverObj = useRef<ReturnType<typeof driver>>(null)

  useEffect(() => {
    driverObj.current = driver({
      showProgress: true,
      animate: true,
      popoverClass: 'driverjs-theme',
      steps: [
        {
          element: '#wallet-page-title',
          disableActiveInteraction: true,
          popover: {
            title: 'Chào mừng đến với Ví Của Tôi',
            description:
              'Đây là nơi bạn quản lý toàn bộ tài chính cá nhân của mình. Hãy cùng đi qua một vòng để hiểu rõ hơn nhé!',
            side: 'bottom',
            align: 'start',
          },
        },
        {
          element: '#wallet-total-balance',
          disableActiveInteraction: true,
          popover: {
            title: 'Tổng Tài Sản',
            description:
              'Đây là tổng số tiền bạn đang có trong tất cả các nguồn (ví chính, hũ chi tiêu, tiết kiệm...).',
            side: 'bottom',
            align: 'start',
          },
        },
        {
          element: '#wallet-allocated-balance',
          disableActiveInteraction: true,
          popover: {
            title: 'Tiền Đã Phân Bổ',
            description:
              'Số tiền này đã được chia vào các hũ chi tiêu cụ thể (như Ăn uống, Di chuyển...).',
            side: 'bottom',
            align: 'start',
          },
        },
        {
          element: '#wallet-available-balance',
          disableActiveInteraction: true,
          popover: {
            title: 'Tiền Khả Dụng',
            description:
              'Số tiền thực tế còn lại trong ví chính mà bạn có thể sử dụng hoặc phân bổ tiếp.',
            side: 'bottom',
            align: 'start',
          },
        },
        {
          element: '#wallet-action-deposit',
          disableActiveInteraction: true,
          popover: {
            title: 'Nạp Tiền',
            description:
              'Nhấn vào đây để thêm tiền vào ví của bạn từ các nguồn bên ngoài.',
            side: 'top',
            align: 'start',
          },
        },
        {
          element: '#wallet-action-withdraw',
          disableActiveInteraction: true,
          popover: {
            title: 'Rút Tiền',
            description:
              'Sử dụng tính năng này khi bạn muốn rút tiền từ ví ra ngoài.',
            side: 'top',
            align: 'start',
          },
        },
        {
          element: '#wallet-action-sync',
          disableActiveInteraction: true,
          popover: {
            title: 'Đồng Bộ',
            description:
              'Cập nhật lại số dư thực tế nếu có sự sai lệch với hệ thống.',
            side: 'top',
            align: 'start',
          },
        },
        {
          element: '#wallet-transaction-stats',
          disableActiveInteraction: true,
          popover: {
            title: 'Thống Kê Giao Dịch',
            description:
              'Xem biểu đồ thu chi theo thời gian để nắm bắt tình hình tài chính.',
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
