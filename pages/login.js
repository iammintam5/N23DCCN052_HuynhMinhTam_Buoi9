import { useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { useEffect } from "react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { data: session, status } = useSession();

  // Nếu đã đăng nhập rồi thì redirect về trang chủ
  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/");
    }
  }, [status, router]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      username,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result.error) {
      setError("❌ Sai tên đăng nhập hoặc mật khẩu!");
    } else {
      router.push("/");
    }
  };

  if (status === "loading") {
    return <div className="loading-screen">Đang tải...</div>;
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="lock-icon">🔐</div>
        <h1>Đăng Nhập</h1>
        <p className="subtitle">NextAuth Token Refresh Demo</p>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Tên đăng nhập</label>
            <input
              type="text"
              placeholder="Nhập username..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Mật khẩu</label>
            <input
              type="password"
              placeholder="Nhập password..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="error-msg">{error}</div>}

          <button type="submit" disabled={loading} className="btn-login">
            {loading ? "Đang đăng nhập..." : "Đăng Nhập"}
          </button>
        </form>

        <div className="credentials-hint">
          <p><strong>Tài khoản demo:</strong></p>
          <div className="cred-row">
            <span className="cred-label">Student:</span>
            <code>student</code> / <code>123456</code>
            <span className="badge badge-student">ROLE_STUDENT</span>
          </div>
          <div className="cred-row">
            <span className="cred-label">Advisor:</span>
            <code>advisor</code> / <code>123456</code>
            <span className="badge badge-advisor">ROLE_ADVISOR</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        .login-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .login-card {
          background: white;
          border-radius: 20px;
          padding: 50px 40px;
          width: 100%;
          max-width: 440px;
          box-shadow: 0 30px 80px rgba(0,0,0,0.3);
          text-align: center;
        }
        .lock-icon {
          font-size: 56px;
          margin-bottom: 15px;
        }
        h1 {
          font-size: 28px;
          color: #333;
          margin-bottom: 8px;
        }
        .subtitle {
          color: #888;
          font-size: 13px;
          margin-bottom: 30px;
        }
        .form-group {
          text-align: left;
          margin-bottom: 18px;
        }
        label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: #555;
          margin-bottom: 6px;
        }
        input {
          width: 100%;
          padding: 12px 15px;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s;
          box-sizing: border-box;
        }
        input:focus {
          border-color: #667eea;
        }
        .error-msg {
          background: #ffe8e8;
          color: #d32f2f;
          padding: 10px 15px;
          border-radius: 8px;
          font-size: 13px;
          margin-bottom: 15px;
        }
        .btn-login {
          width: 100%;
          padding: 14px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: opacity 0.2s;
          margin-bottom: 25px;
        }
        .btn-login:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .credentials-hint {
          background: #f8f8f8;
          border-radius: 10px;
          padding: 18px;
          text-align: left;
          font-size: 13px;
        }
        .credentials-hint p {
          color: #667eea;
          font-weight: 700;
          margin-bottom: 10px;
        }
        .cred-row {
          display: flex;
          align-items: center;
          gap: 6px;
          margin: 7px 0;
          flex-wrap: wrap;
        }
        .cred-label {
          color: #555;
          font-weight: 600;
          min-width: 60px;
        }
        code {
          background: white;
          border: 1px solid #ddd;
          padding: 2px 7px;
          border-radius: 4px;
          color: #d63384;
          font-weight: 700;
        }
        .badge {
          padding: 2px 8px;
          border-radius: 10px;
          font-size: 11px;
          font-weight: 700;
          margin-left: 4px;
        }
        .badge-student {
          background: #fff3cd;
          color: #856404;
        }
        .badge-advisor {
          background: #d1e7ff;
          color: #0a58ca;
        }
        .loading-screen {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          color: #667eea;
        }
      `}</style>
    </div>
  );
}
