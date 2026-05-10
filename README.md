# NextAuth Token Refresh - Bài Tập Hoàn Chỉnh

## Mô tả
Ứng dụng Next.js minh họa cơ chế tự động refresh token với NextAuth, hỗ trợ 2 role người dùng với quyền truy cập khác nhau.

## Cấu trúc project

```
nextauth-exercise/
├── pages/
│   ├── _app.js                    # SessionProvider bọc toàn bộ app
│   ├── login.js                   # Trang đăng nhập
│   ├── index.js                   # Dashboard (chỉ ROLE_ADVISOR)
│   └── api/auth/[...nextauth].js  # NextAuth config + callbacks
├── styles/
│   └── globals.css
├── package.json
├── next.config.js
└── README.md
```

## Cài đặt & Chạy

```bash
npm install
npm run dev
```

Truy cập: http://localhost:3000

## Tài khoản demo

| Username | Password | Role          |
|----------|----------|---------------|
| student  | 123456   | ROLE_STUDENT  |
| advisor  | 123456   | ROLE_ADVISOR  |

## Hướng dẫn demo Token Refresh

1. **Đăng nhập** với tài khoản `advisor / 123456`
2. **Bấm "Lấy danh sách lớp"** → API thành công (token còn hạn)
3. **Chờ ~60 giây** cho đến khi đồng hồ đếm về 0s
4. **Bấm lại "Lấy danh sách lớp"** → NextAuth tự động phát hiện token hết hạn, gọi `refreshAccessToken()`, và gọi API thành công!
5. Mở **F12 → Console** để thấy log: `Token hết hạn, đang refresh...`

## Phân quyền

- **ROLE_ADVISOR**: Truy cập Dashboard, xem danh sách lớp
- **ROLE_STUDENT**: Bị từ chối truy cập (hiển thị trang "Bị Từ Chối")
- **Chưa đăng nhập**: Tự động redirect về `/login`

## Luồng hoạt động

```
Đăng nhập
    ↓
authorize() trong CredentialsProvider
    ↓ trả về { accessToken, refreshToken, accessTokenExpires, role }
jwt() callback lưu vào JWT
    ↓
session() callback expose lên client
    ↓
Mỗi lần getSession() / update():
    - Nếu Date.now() < accessTokenExpires → dùng token cũ
    - Nếu hết hạn → gọi refreshAccessToken() → cập nhật token mới
```
