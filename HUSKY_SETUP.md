# Husky + ESLint + Commitlint Setup

## Git Hooks đã được cài đặt

### Pre-commit Hook

- Tự động chạy ESLint và Prettier cho files đã staged
- Chỉ check files bạn vừa sửa (nhanh hơn)
- Tự động fix lỗi ESLint và format code

### Commit Message Hook

- Validate format của commit message
- Phải follow Conventional Commits format

## Cách sử dụng

### Commit thông thường

```bash
git add .
git commit -m "feat: add user profile page"
```

### Format commit message đúng

```
<type>: <description>

Ví dụ:
feat: thêm trang profile người dùng
fix: sửa lỗi CORS trong login API
docs: cập nhật README
chore: config husky và eslint
refactor: tái cấu trúc auth store
style: format code với prettier
perf: tối ưu query performance
test: thêm unit tests cho login form
```

### Các type được chấp nhận

- `feat`: Tính năng mới
- `fix`: Fix bug
- `docs`: Cập nhật documentation
- `style`: Format code (không ảnh hưởng logic)
- `refactor`: Refactor code
- `perf`: Cải thiện performance
- `test`: Thêm tests
- `chore`: Các thay đổi khác (config, dependencies...)
- `revert`: Revert commit trước
- `build`: Thay đổi build system
- `ci`: Thay đổi CI/CD

### NPM Scripts mới

```bash
# Fix ESLint errors tự động
npm run lint:fix

# Check TypeScript types
npm run type-check

# Format tất cả files với Prettier
npm run format
```

## Workflow khi commit

1. Sửa code của bạn
2. `git add <files>`
3. `git commit -m "feat: description"`
4. Husky tự động chạy:
   - ESLint check + auto-fix
   - Prettier format
   - TypeScript type check (nếu cần)
   - Commit message validation
5. Nếu pass → commit thành công ✅
6. Nếu fail → commit bị block, fix rồi commit lại ❌

## Skip hooks (không khuyến nghị)

```bash
# Chỉ dùng trong trường hợp khẩn cấp
git commit -m "feat: something" --no-verify
```

## Troubleshooting

### Hook không chạy?

```bash
# Reinstall hooks
npm run prepare
```

### Muốn tắt tạm thời?

```bash
# Xóa executable permission
chmod -x .husky/pre-commit
```
