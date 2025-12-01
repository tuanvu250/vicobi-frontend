# Hướng Dẫn Docker cho Vicobi Frontend

Tài liệu này cung cấp hướng dẫn chi tiết để chạy ứng dụng Vicobi Frontend sử dụng Docker.

## Yêu Cầu

- Docker Engine 20.10+ đã cài đặt
- Docker Compose 2.0+ đã cài đặt
- Ít nhất 2GB RAM khả dụng
- Cổng 3000 khả dụng

## Bắt Đầu Nhanh

### 1. Thiết Lập Môi Trường

Sao chép file môi trường mẫu và cập nhật với cấu hình của bạn:

```bash
cp .env.example .env
```

Chỉnh sửa file `.env` và điền các giá trị thực tế của bạn:

- Thông tin AWS Cognito
- URL Backend API
- URL AI Service

### 2. Khởi Động Ứng Dụng

Build và chạy ứng dụng:

```bash
# Build Docker image
docker-compose build

# Khởi động container
docker-compose up -d
```

Truy cập ứng dụng tại: `http://localhost:3000`

## Kiến Trúc

### Build Docker Đa Giai Đoạn

Dockerfile sử dụng quy trình build hai giai đoạn:

1. **Giai Đoạn Builder** (Node.js 20 Alpine)
   - Cài đặt dependencies
   - Build Next.js static export
   - Xuất ra thư mục `out/`

2. **Giai Đoạn Production** (Nginx Alpine)
   - Phục vụ static files bằng Nginx
   - Tối ưu cho hiệu suất và bảo mật
   - Kích thước image cuối cùng chỉ ~50MB

### Các File Cấu Hình

- `Dockerfile` - Định nghĩa build đa giai đoạn
- `docker-compose.yml` - Cấu hình chuẩn (cổng 3000)
- `nginx.conf` - Cấu hình Nginx cho SPA routing
- `.dockerignore` - Loại trừ các file không cần thiết khỏi build
- `.env.example` - Template biến môi trường

## Biến Môi Trường

Tất cả biến `NEXT_PUBLIC_*` phải được thiết lập tại **thời điểm build** vì Next.js static export nướng chún vào bundle.

### Biến Bắt Buộc

```env
NEXT_PUBLIC_API_BASE_URL=http://your-backend-api.com/api
NEXT_PUBLIC_AI_API_BASE_URL=http://your-ai-service.com/api
NEXT_PUBLIC_COGNITO_USER_POOL_ID=ap-southeast-1_xxxxxxxxx
NEXT_PUBLIC_COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
NEXT_PUBLIC_COGNITO_REGION=ap-southeast-1
NEXT_PUBLIC_COGNITO_DOMAIN=your-domain.auth.ap-southeast-1.amazoncognito.com
```

### Thay Đổi Biến Môi Trường

Sau khi cập nhật `.env`, bạn **phải rebuild** Docker image:

```bash
docker-compose build --no-cache
docker-compose up -d
```

## Các Lệnh Docker

### Lệnh Build

```bash
# Build image production
docker-compose build

# Build không dùng cache (build mới hoàn toàn)
docker-compose build --no-cache

# Build service cụ thể
docker-compose build frontend
```

### Lệnh Chạy

```bash
# Khởi động services ở nền
docker-compose up -d

# Khởi động và xem logs
docker-compose up

# Sử dụng script nhanh (Windows)
.\docker-quick-start.ps1 start

# Sử dụng script nhanh (Linux/Mac)
./docker-quick-start.sh start
```

### Lệnh Quản Lý

```bash
# Xem logs
docker-compose logs -f

# Xem logs của service cụ thể
docker-compose logs -f frontend

# Dừng services
docker-compose down

# Dừng và xóa volumes
docker-compose down -v

# Khởi động lại services
docker-compose restart

# Xem các container đang chạy
docker-compose ps

# Thực thi lệnh trong container
docker-compose exec frontend sh
```

### Lệnh Dọn Dẹp

```bash
# Xóa tất cả containers đã dừng
docker container prune

# Xóa images không sử dụng
docker image prune

# Xóa tất cả dữ liệu không sử dụng
docker system prune -a

# Sử dụng script (Windows)
.\docker-quick-start.ps1 clean
```

## Cấu Hình Nginx

File `nginx.conf` tùy chỉnh cung cấp:

- **SPA Routing**: Tất cả routes fallback về `index.html`
- **Gzip Compression**: Giảm sử dụng băng thông
- **Caching**: Cache mạnh mẽ cho static assets (1 năm)
- **Security Headers**: X-Frame-Options, X-XSS-Protection, v.v.
- **Health Check**: Endpoint `/health` cho giám sát

### Kiểm Tra Cấu Hình Nginx

```bash
# Kiểm tra cấu hình nginx
docker-compose exec frontend nginx -t

# Reload nginx không downtime
docker-compose exec frontend nginx -s reload
```

## Tích Hợp Với Các Dịch Vụ Backend

### Full Stack Docker Compose

Để chạy frontend cùng với các dịch vụ backend, tạo `docker-compose.fullstack.yml`:

```yaml
version: '3.8'

services:
  backend:
    image: vicobi-backend:latest
    ports:
      - '8000:8000'
    networks:
      - vicobi-network

  ai-service:
    image: vicobi-ai:latest
    ports:
      - '8001:8001'
    networks:
      - vicobi-network

  frontend:
    build:
      context: .
      args:
        - NEXT_PUBLIC_API_BASE_URL=http://backend:8000/api
        - NEXT_PUBLIC_AI_API_BASE_URL=http://ai-service:8001/api
        # ... các biến env khác
    ports:
      - '3000:80'
    depends_on:
      - backend
      - ai-service
    networks:
      - vicobi-network

networks:
  vicobi-network:
    driver: bridge
```

Chạy với:

```bash
docker-compose -f docker-compose.fullstack.yml up -d
```

## Khắc Phục Sự Cố

### Build Thất Bại

```bash
# Xóa Docker cache và rebuild
docker-compose build --no-cache

# Kiểm tra logs build
docker-compose build --progress=plain
```

### Container Thoát Ngay Lập Tức

```bash
# Xem logs của container
docker-compose logs frontend

# Kiểm tra trạng thái container
docker-compose ps
```

### Cổng Đã Được Sử Dụng

```bash
# Thay đổi cổng trong docker-compose.yml
ports:
  - "3001:80"  # Sử dụng cổng 3001 thay vì 3000
```

### Biến Môi Trường Không Hoạt Động

Lưu ý: Biến `NEXT_PUBLIC_*` được nướng vào tại thời điểm build!

```bash
# Sau khi thay đổi .env, phải rebuild:
docker-compose build --no-cache
docker-compose up -d
```

### Lỗi Phân Quyền (Linux/Mac)

```bash
# Sửa quyền sở hữu của node_modules
sudo chown -R $USER:$USER node_modules .next
```

## Tối Ưư Hiệu Suất

### Kích Thước Image

Image production hiện tại: ~50MB (nginx:alpine + static files)

### Thời Gian Build

- Build lần đầu: 2-3 phút
- Build tiếp theo: 30-60 giây (với cache)

### Hiệu Suất Runtime

- Nginx phục vụ static files với overhead tối thiểu
- Gzip compression đã bật
- Cache mạnh mẽ cho static assets

## Kiểm Tra Sức Khỏe

Frontend container bao gồm health check:

```bash
# Kiểm tra trạng thái sức khỏe
docker-compose ps

# Health check thủ công
curl http://localhost:3000/health
```

## Cân Nhắc Bảo Mật

1. **Không bao giờ commit file `.env`** vào version control
2. Sử dụng **quản lý secrets** cho production (AWS Secrets Manager, v.v.)
3. Giữ **Docker images cập nhật** thường xuyên
4. Sử dụng **HTTPS** trong production (thêm reverse proxy như Traefik)
5. Triển khai **rate limiting** ở mức reverse proxy

## Tích Hợp CI/CD

### Ví Dụ GitHub Actions

```yaml
- name: Build Docker Image
  run: |
    docker build \
      --build-arg NEXT_PUBLIC_API_BASE_URL=${{ secrets.API_BASE_URL }} \
      --build-arg NEXT_PUBLIC_COGNITO_USER_POOL_ID=${{ secrets.COGNITO_POOL_ID }} \
      -t vicobi-frontend:${{ github.sha }} .
```

### Push Lên AWS ECR

```bash
# Đăng nhập vào ECR
aws ecr get-login-password --region ap-southeast-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.ap-southeast-1.amazonaws.com

# Tag và push
docker tag vicobi-frontend:latest <account-id>.dkr.ecr.ap-southeast-1.amazonaws.com/vicobi-frontend:latest
docker push <account-id>.dkr.ecr.ap-southeast-1.amazonaws.com/vicobi-frontend:latest
```

## Triển Khai Production

### Thiết Lập Khuyến Nghị

1. Sử dụng **docker-compose.yml**
2. Thiết lập **reverse proxy** (Nginx/Traefik) với SSL
3. Cấu hình **giám sát** (health checks, logs)
4. Triển khai **chính sách auto-restart**
5. Thiết lập **log rotation**
6. Sử dụng **Docker secrets** cho dữ liệu nhạy cảm

### Checklist Triển Khai Production

- [ ] Copy `.env.example` thành `.env`
- [ ] Điền tất cả biến môi trường bắt buộc
- [ ] Cập nhật API URLs thành production endpoints
- [ ] Cấu hình AWS Cognito production credentials
- [ ] Build Docker image với production env vars
- [ ] Test image locally trước khi deploy
- [ ] Thiết lập reverse proxy với SSL
- [ ] Cấu hình monitoring và logging
- [ ] Thiết lập auto-restart policies
- [ ] Triển khai backup strategy
- [ ] Cấu hình log rotation
- [ ] Thiết lập CI/CD pipeline

## Hỗ Trợ

Để biết các vấn đề hoặc câu hỏi:

1. Kiểm tra logs: `docker-compose logs -f`
2. Xác minh biến môi trường trong `.env`
3. Đảm bảo tất cả services cần thiết đang chạy
4. Kiểm tra trạng thái Docker daemon

## Giấy Phép

Cấu hình Docker này là một phần của dự án Vicobi Frontend.
