# Script Khởi Động Nhanh Docker cho Vicobi Frontend
# Cách dùng: .\docker-quick-start.ps1 [start|build|stop|clean|logs|restart]

param(
    [string]$Command = "start"
)

function Show-Usage {
    Write-Host "Cách dùng: .\docker-quick-start.ps1 [start|build|stop|clean|logs|restart]"
    Write-Host ""
    Write-Host "Lệnh:"
    Write-Host "  start    - Khởi động ứng dụng"
    Write-Host "  build    - Build lại Docker image (không dùng cache)"
    Write-Host "  stop     - Dừng tất cả containers"
    Write-Host "  clean    - Xóa containers, volumes và images"
    Write-Host "  logs     - Xem logs của container"
    Write-Host "  restart  - Khởi động lại containers"
}

switch ($Command.ToLower()) {
    "start" {
        Write-Host "🚀 Đang khởi động ứng dụng..." -ForegroundColor Green
        Write-Host "📦 Đang build image..." -ForegroundColor Yellow
        docker-compose build
        Write-Host "🚀 Đang khởi động container..." -ForegroundColor Yellow
        docker-compose up -d
        Write-Host "✅ Frontend đang chạy tại http://localhost:3000" -ForegroundColor Green
    }
    
    "build" {
        Write-Host "📦 Đang build Docker image (không dùng cache)..." -ForegroundColor Yellow
        docker-compose build --no-cache
        Write-Host "✅ Build hoàn tất!" -ForegroundColor Green
    }
    
    "stop" {
        Write-Host "🛑 Đang dừng containers..." -ForegroundColor Yellow
        docker-compose down
        Write-Host "✅ Đã dừng containers" -ForegroundColor Green
    }
    
    "clean" {
        Write-Host "🧹 Đang dọn dẹp Docker resources..." -ForegroundColor Yellow
        docker-compose down -v
        Write-Host "Đang xóa vicobi-frontend images..." -ForegroundColor Yellow
        docker images | Select-String "vicobi-frontend" | ForEach-Object {
            $imageId = ($_ -split '\s+')[2]
            docker rmi -f $imageId
        }
        Write-Host "✅ Dọn dẹp hoàn tất!" -ForegroundColor Green
    }
    
    "logs" {
        Write-Host "📋 Đang hiển thị logs..." -ForegroundColor Cyan
        docker-compose logs -f
    }
    
    "restart" {
        Write-Host "🔄 Đang khởi động lại containers..." -ForegroundColor Yellow
        docker-compose restart
        Write-Host "✅ Đã khởi động lại containers" -ForegroundColor Green
    }
    
    default {
        Show-Usage
        exit 1
    }
}
