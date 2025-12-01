#!/bin/bash
# Script Khởi Động Nhanh Docker cho Vicobi Frontend
# Cách dùng: ./docker-quick-start.sh [start|build|stop|clean|logs|restart]

set -e

COMMAND=${1:-start}

case $COMMAND in
  start)
    echo "🚀 Đang khởi động ứng dụng..."
    echo "📦 Đang build image..."
    docker-compose build
    echo "🚀 Đang khởi động container..."
    docker-compose up -d
    echo "✅ Frontend đang chạy tại http://localhost:3000"
    ;;
  
  build)
    echo "📦 Đang build Docker image (không dùng cache)..."
    docker-compose build --no-cache
    echo "✅ Build hoàn tất!"
    ;;
  
  stop)
    echo "🛑 Đang dừng containers..."
    docker-compose down
    echo "✅ Đã dừng containers"
    ;;
  
  clean)
    echo "🧹 Đang dọn dẹp Docker resources..."
    docker-compose down -v
    echo "Đang xóa vicobi-frontend images..."
    docker images | grep vicobi-frontend | awk '{print $3}' | xargs -r docker rmi -f
    echo "✅ Dọn dẹp hoàn tất!"
    ;;
  
  logs)
    echo "📋 Đang hiển thị logs..."
    docker-compose logs -f
    ;;
  
  restart)
    echo "🔄 Đang khởi động lại containers..."
    docker-compose restart
    echo "✅ Đã khởi động lại containers"
    ;;
  
  *)
    echo "Cách dùng: $0 [start|build|stop|clean|logs|restart]"
    echo ""
    echo "Lệnh:"
    echo "  start    - Khởi động ứng dụng"
    echo "  build    - Build lại Docker image (không dùng cache)"
    echo "  stop     - Dừng tất cả containers"
    echo "  clean    - Xóa containers, volumes và images"
    echo "  logs     - Xem logs của container"
    echo "  restart  - Khởi động lại containers"
    exit 1
    ;;
esac
