# Hướng Dẫn Sử Dụng Docker - Vicobi Frontend

## 🚀 Bắt Đầu Nhanh

### Bước 1: Chuẩn Bị Môi Trường

```bash
# Copy file môi trường mẫu
cp .env.example .env
```

Mở file `.env` và điền các thông tin:

- AWS Cognito credentials (User Pool ID, Client ID, Region)
- URL Backend API
- URL AI Service

### Bước 2: Khởi Động

**Cách 1: Dùng Script Nhanh (Khuyến nghị)**

```powershell
.\docker-quick-start.ps1 start
```

**Cách 2: Dùng Docker Compose**

```bash
docker-compose up -d
```

### Bước 3: Truy Cập

Mở trình duyệt: **http://localhost:3000**

## 📋 Các Lệnh Thường Dùng

### Sử Dụng Script (Windows)

```powershell
# Khởi động
.\docker-quick-start.ps1 start

# Xem logs
.\docker-quick-start.ps1 logs

# Khởi động lại
.\docker-quick-start.ps1 restart

# Dừng
.\docker-quick-start.ps1 stop

# Build lại (sau khi sửa .env)
.\docker-quick-start.ps1 build

# Dọn dẹp toàn bộ
.\docker-quick-start.ps1 clean
```

### Sử Dụng Docker Compose

```bash
# Khởi động
docker-compose up -d

# Xem logs
docker-compose logs -f

# Dừng
docker-compose down

# Build lại
docker-compose build --no-cache
docker-compose up -d
```

## ⚠️ Lưu Ý Quan Trọng

### Khi Nào Cần Rebuild?

Bạn **BẮT BUỘC phải rebuild** Docker image khi:

- Thay đổi file `.env`
- Thay đổi biến môi trường `NEXT_PUBLIC_*`
- Cập nhật code

```bash
# Rebuild không cache
docker-compose build --no-cache
docker-compose up -d
```

### Tại Sao?

Next.js static export "nướng" tất cả biến `NEXT_PUBLIC_*` vào code khi build. Nếu không rebuild, các thay đổi sẽ không có hiệu lực!

## 🔧 Khắc Phục Sự Cố

### Build Thất Bại

```bash
# Xóa cache và build lại
docker-compose build --no-cache
```

### Cổng 3000 Đã Được Sử Dụng

Sửa file `docker-compose.yml`:

```yaml
ports:
  - '3001:80' # Đổi 3000 thành 3001
```

### Xem Logs Lỗi

```bash
# Xem logs container
docker-compose logs -f frontend

# Kiểm tra trạng thái
docker-compose ps
```

### Container Không Chạy

```bash
# Kiểm tra logs
docker-compose logs frontend

# Khởi động lại
docker-compose restart
```

## 📁 Cấu Trúc Files Docker

```
vicobi-frontend/
├── Dockerfile              # Build image
├── docker-compose.yml      # Cấu hình chạy
├── nginx.conf              # Cấu hình web server
├── .dockerignore           # Files bỏ qua khi build
├── .env.example            # Template môi trường
├── .env                    # Môi trường thực (tự tạo)
├── docker-quick-start.ps1  # Script nhanh (Windows)
└── docker-quick-start.sh   # Script nhanh (Linux/Mac)
```

## 🎯 Workflow Làm Việc

### Development

1. Sửa code trong editor
2. Rebuild Docker image: `.\docker-quick-start.ps1 build`
3. Test lại ứng dụng

### Thay Đổi Môi Trường

1. Sửa file `.env`
2. Rebuild: `docker-compose build --no-cache`
3. Khởi động lại: `docker-compose up -d`

### Deploy Production

1. Cập nhật `.env` với production values
2. Build image: `docker-compose build`
3. Push image lên registry (ECR, Docker Hub)
4. Deploy trên server production

## 💡 Tips

### Xem Logs Real-time

```bash
docker-compose logs -f frontend
```

### Vào Trong Container

```bash
docker-compose exec frontend sh
```

### Kiểm Tra Health

```bash
curl http://localhost:3000/health
```

### Dọn Dẹp Docker

```bash
# Xóa images không dùng
docker image prune

# Xóa containers đã dừng
docker container prune

# Xóa tất cả (cẩn thận!)
docker system prune -a
```

## 📚 Tài Liệu Chi Tiết

- [DOCKER.md](./DOCKER.md) - Hướng dẫn đầy đủ
- [DOCKER_SETUP_SUMMARY.md](./DOCKER_SETUP_SUMMARY.md) - Tóm tắt cấu hình
- [README.md](./README.md) - Tài liệu dự án

## ✅ Checklist Triển Khai

- [ ] Copy và điền `.env` file
- [ ] Test build locally: `docker-compose build`
- [ ] Test chạy locally: `docker-compose up -d`
- [ ] Kiểm tra http://localhost:3000
- [ ] Xem logs không có lỗi: `docker-compose logs -f`
- [ ] Test các tính năng chính
- [ ] Sẵn sàng deploy production!

## 🆘 Cần Trợ Giúp?

1. Kiểm tra logs: `docker-compose logs -f`
2. Xác minh `.env` đã điền đầy đủ
3. Rebuild image: `docker-compose build --no-cache`
4. Đọc [DOCKER.md](./DOCKER.md) để biết thêm chi tiết

---

**Lưu ý**: File này là hướng dẫn đơn giản. Xem DOCKER.md để biết hướng dẫn chi tiết và troubleshooting nâng cao.
