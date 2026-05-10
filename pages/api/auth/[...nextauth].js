import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

// ============================================================
// GIẢ LẬP BACKEND: Dữ liệu người dùng
// ============================================================
const USERS = [
  {
    id: "1",
    username: "student",
    password: "123456",
    role: "ROLE_STUDENT",
    name: "Nguyễn Văn A",
  },
  {
    id: "2",
    username: "advisor",
    password: "123456",
    role: "ROLE_ADVISOR",
    name: "Trần Thị B",
  },
];

// ============================================================
// GIẢ LẬP BACKEND: Hàm đăng nhập - trả về 2 token
// ============================================================
function fakeLogin(username, password) {
  const user = USERS.find(
    (u) => u.username === username && u.password === password
  );
  if (!user) return null;

  const now = Date.now();
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
    accessToken: `access_token_${now}`,
    refreshToken: `refresh_token_${now}`,
    // accessToken hết hạn sau 60 giây
    accessTokenExpires: now + 60 * 1000,
  };
}

// ============================================================
// GIẢ LẬP BACKEND: Hàm refresh token
// ============================================================
async function refreshAccessToken(token) {
  try {
    console.log("🔄 [NextAuth] Token hết hạn, đang refresh...");

    // Giả lập gọi API backend để refresh (delay 300ms)
    await new Promise((resolve) => setTimeout(resolve, 300));

    const now = Date.now();

    // Giả lập backend trả về token mới
    const refreshedToken = {
      accessToken: `access_token_${now}`,
      refreshToken: token.refreshToken, // giữ nguyên refreshToken (rotating nếu muốn)
      accessTokenExpires: now + 60 * 1000, // gia hạn thêm 60 giây
    };

    console.log("✅ [NextAuth] Refresh thành công! Token mới:", refreshedToken.accessToken);
    return {
      ...token,
      ...refreshedToken,
      error: undefined,
    };
  } catch (error) {
    console.error("❌ [NextAuth] Refresh thất bại:", error);
    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}

// ============================================================
// CẤU HÌNH NEXTAUTH
// ============================================================
export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const result = fakeLogin(credentials.username, credentials.password);
        if (result) {
          return result;
        }
        // Trả null => NextAuth sẽ báo lỗi "CredentialsSignin"
        return null;
      },
    }),
  ],

  callbacks: {
    // ----------------------------------------------------------
    // JWT CALLBACK: chạy mỗi khi JWT được tạo hoặc cập nhật
    // ----------------------------------------------------------
    async jwt({ token, user }) {
      // Lần đầu đăng nhập: user có giá trị -> lưu vào token
      if (user) {
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
        token.accessTokenExpires = user.accessTokenExpires;
        token.role = user.role;
        token.username = user.username;
        return token;
      }

      // Nếu accessToken còn hạn -> trả token hiện tại
      if (Date.now() < token.accessTokenExpires) {
        return token;
      }

      // accessToken hết hạn -> tự động refresh
      return await refreshAccessToken(token);
    },

    // ----------------------------------------------------------
    // SESSION CALLBACK: chạy mỗi khi session được đọc
    // Đưa các thông tin cần thiết lên client
    // ----------------------------------------------------------
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      session.refreshToken = token.refreshToken;
      session.accessTokenExpires = token.accessTokenExpires;
      session.role = token.role;
      session.user.username = token.username;
      session.error = token.error;
      return session;
    },
  },

  pages: {
    signIn: "/login",
  },

  session: {
    strategy: "jwt",
  },

  secret: process.env.NEXTAUTH_SECRET || "nextauth-secret-key-for-exercise",
};

export default NextAuth(authOptions);
