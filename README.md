# Dr. Heart — Website y khoa Tim bẩm sinh

## Chạy local

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

## Đăng nhập CMS (`/login`)

| Tài khoản | Mật khẩu | Quyền |
|-----------|----------|-------|
| `bsan` | `123456` | **Admin** — duyệt, sửa, xóa mọi bài, xuất bản trực tiếp |
| `bsnghi` | `123456` | **Mod** — viết bài, gửi chờ duyệt, sửa/xóa bài của mình |

## Workflow mod

1. Mod soạn bài → **Gửi kiểm duyệt**
2. Admin vào `/admin` → bấm **Duyệt** trên bài `PENDING_REVIEW`
3. Bài chuyển sang **Đã xuất bản** và hiện trên trang chủ
