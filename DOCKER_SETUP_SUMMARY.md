# Tóm Tắt Cấu Hình Docker cho Vicobi Frontend

## Các File Đã Tạo

### Files Docker Cốt Lõi

1. **`.dockerignore`**
   - Loại trừ các file không cần thiết khỏi Docker build context
   - Giảm thời gian build và kích thước image
   - Loại trừ: node_modules, .git, .next, out, tài liệu, v.v.

2. **`Dockerfile`**
   - Build đa giai đoạn (Builder + Production)
   - Giai đoạn Builder: Node.js 20-alpine để build static export
   - Giai đoạn Production: Nginx-alpine để serve static files
   - Kích thước image cuối: ~50MB
   - Bao gồm health check

3. **`nginx.conf`**
   - Tối ưu cho SPA routing (fallback về index.html)
   - Gzip compression đã bật
   - Cache mạnh mẽ cho static assets (1 năm)
   - Security headers đã cấu hình
   - Health check endpoint tại `/health`

### Files Docker Compose

4. **`docker-compose.yml`** (Cấu Hình Chuẩn)
   - Frontend service trên cổng 3000
   - Biến môi trường build-time
   - Health checks đã cấu hình
   - Network: vicobi-network

### Files Môi Trường

5. **`.env.example`**
   - Template cho tất cả biến môi trường cần thiết
   - Cấu hình AWS Cognito
   - API endpoints (backend và AI service)
   - Hướng dẫn và comments chi tiết

6. **`.env.development`**
   - Biến môi trường riêng cho development
   - API endpoints localhost
   - Development Cognito pool settings

### Tài Liệu

7. **`DOCKER.md`**
   - Hướng dẫn thiết lập Docker chi tiết
   - Hướng dẫn bắt đầu nhanh
   - Tài liệu biến môi trường
   - Tham khảo các lệnh Docker
   - Hướng dẫn khắc phục sự cố
   - Khuyến nghị triển khai production
   - Ví dụ tích hợp CI/CD
   - Cân nhắc bảo mật

### Scripts Hỗ Trợ

8. **`docker-quick-start.sh`** (Linux/Mac)
   - Bash script cho các thao tác Docker nhanh
   - Lệnh: start, build, stop, clean, logs, restart

9. **`docker-quick-start.ps1`** (Windows)
   - PowerShell script cho các thao tác Docker nhanh
   - Cùng lệnh với phiên bản bash
   - Output có màu sắc

## Tổng Quan Kiến Trúc

```
┌─────────────────────────────────────────┐
│    Quy Trình Docker Build Đa Giai Đoạn    │
├─────────────────────────────────────────┤
│                                         │
│  Giai Đoạn 1: Builder (Node.js)        │
│  ├─ Cài dependencies                   │
│  ├─ Copy source files                  │
│  ├─ Build static export → folder out/  │
│  └─ Biến môi trường được nướng vào     │
│                                         │
│  Giai Đoạn 2: Production (Nginx)       │
│  ├─ Copy nginx.conf                    │
│  ├─ Copy files đã build từ giai đoạn 1 │
│  ├─ Image siêu nhẹ ~50MB               │
│  └─ Serve static files cực nhanh       │
│                                         │
└─────────────────────────────────────────┘
```

## Tính Năng Chính

### 1. **Build Đa Giai Đoạn**

- Tách biệt môi trường build và runtime
- Image production nhỏ hơn (~50MB so với ~1GB)
- Bảo mật tăng cường (không có build tools trong production)

### 2. **Chiến Lược Môi Trường**

- Inject build-time cho biến `NEXT_PUBLIC_*`
- Bắt buộc vì Next.js static export nướng biến env
- Phải rebuild image sau khi thay đổi env

### 3. **SPA Routing**

- Nginx được cấu hình cho client-side routing
- Tất cả routes fallback về index.html
- MIME types chính xác cho tất cả assets

### 4. **Tối Ưư Hiệu Suất**

- Gzip compression cho tất cả text files
- Cache dài hạn cho static assets
- Không cache cho HTML files (để cập nhật)

## Tham Khảo Nhanh Sử Dụng

### Khởi Động Ứng Dụng

```bash
# Sử dụng Docker Compose
docker-compose up -d

# Sử dụng script hỗ trợ (PowerShell)
.\docker-quick-start.ps1 start

# Sử dụng script hỗ trợ (Bash)
./docker-quick-start.sh start
```

### Quản Lý

```bash
# Xem logs
docker-compose logs -f

# Dừng containers
docker-compose down

# Rebuild (sau khi thay đổi env)
docker-compose build --no-cache
docker-compose up -d

# Dọn dẹp tất cả
.\docker-quick-start.ps1 clean
```

## Biến Môi Trường Cần Thiết

### AWS Cognito

- `NEXT_PUBLIC_COGNITO_USER_POOL_ID`
- `NEXT_PUBLIC_COGNITO_CLIENT_ID`
- `NEXT_PUBLIC_COGNITO_REGION`
- `NEXT_PUBLIC_COGNITO_DOMAIN`

### Cấu Hình API

- `NEXT_PUBLIC_API_BASE_URL`
- `NEXT_PUBLIC_AI_API_BASE_URL`

### Ứng Dụng

- `NEXT_PUBLIC_APP_ENV` (tùy chọn)
- `NEXT_PUBLIC_APP_URL` (tùy chọn)

## Checklist Triển Khai Production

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

## Tùy Chọn Tích Hợp

### Với Các Dịch Vụ Backend

Tạo `docker-compose.fullstack.yml` để chạy tất cả services cùng nhau:

- Frontend (ứng dụng này)
- Backend API
- AI Service
- Database
- Redis cache

### Tích Hợp CI/CD

Các workflow mẫu được cung cấp cho:

- GitHub Actions
- Push lên AWS ECR
- Triển khai tự động

## Cân Nhắc Bảo Mật

1. **Không bao giờ commit file `.env`** - Sử dụng `.env.example` làm template
2. **Sử dụng quản lý secrets** trong production (AWS Secrets Manager)
3. **Giữ images cập nhật** - Rebuild thường xuyên cho security patches
4. **Bật HTTPS** - Sử dụng reverse proxy với SSL termination
5. **Triển khai rate limiting** - Ở mức reverse proxy

## Khắc Phục Sự Cố

### Các Vấn Đề Thường Gặp

**Build thất bại:**

```bash
docker-compose build --no-cache
```

**Biến môi trường không hoạt động:**
Nhớ rebuild sau khi thay đổi `.env`!

**Cổng đã được sử dụng:**
Thay đổi port mapping trong docker-compose.yml

**Lỗi phân quyền (Linux/Mac):**

```bash
sudo chown -R $USER:$USER node_modules .next
```

## Các Bước Tiếp Theo

1. **Thiết lập biến môi trường** - Copy và cấu hình file `.env`
2. **Test locally** - Chạy thử nghiệm trước
3. **Build production image** - Test production build locally
4. **Triển khai** - Làm theo checklist triển khai production
5. **Giám sát** - Thiết lập logging và monitoring
6. **Bảo trì** - Giữ images và dependencies cập nhật

## Hỗ Trợ

Để biết hướng dẫn chi tiết, xem:

- [DOCKER.md](./DOCKER.md) - Tài liệu Docker đầy đủ
- [README.md](./README.md) - Tài liệu dự án chính

## Khuyến Nghị

### Các Cân Nhắc (Đã Giải Quyết)

1. **✅ Chiến lược môi trường**: Sử dụng build-time args cho biến NEXT_PUBLIC (đúng cho static export)

2. **✅ Đơn giản hóa**: Chỉ một file docker-compose.yml chuẩn
   - Phù hợp cho hầu hết các trường hợp sử dụng
   - Dễ bảo trì và quản lý

3. **✅ Tích hợp backend**: Template được cung cấp trong DOCKER.md cho full-stack setup

### Khuyến Nghị Production

1. **Sử dụng orchestration** - Cân nhắc Kubernetes để scaling
2. **Triển khai CDN** - CloudFront hoặc tương tự cho static assets
3. **Thiết lập monitoring** - CloudWatch, Datadog, hoặc Prometheus
4. **Bật auto-scaling** - Dựa trên traffic patterns
5. **Chiến lược backup** - Backup định kỳ cấu hình
6. **Disaster recovery** - Triển khai multi-region cho HA

---

**Đã tạo:** 1 Tháng 12, 2025
**Phiên bản cấu hình Docker:** 1.0.0
**Tương thích với:** Next.js 16.0.1, Node.js 20+, Docker 20.10+
