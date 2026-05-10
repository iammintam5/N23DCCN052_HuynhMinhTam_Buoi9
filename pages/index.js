import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const { data: session, status, update } = useSession();
  const router = useRouter();

  // Đếm ngược thời gian còn lại của accessToken
  const [timeLeft, setTimeLeft] = useState(null);
  // Kết quả gọi API
  const [apiResult, setApiResult] = useState(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  // Log các sự kiện token
  const [logs, setLogs] = useState([]);

  // -------------------------------------------------------
  // 1. Chưa đăng nhập -> redirect về /login
  // -------------------------------------------------------
  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  // -------------------------------------------------------
  // 2. Đếm ngược thời gian accessToken
  // -------------------------------------------------------
  useEffect(() => {
    if (!session?.accessTokenExpires) return;

    const interval = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.floor((session.accessTokenExpires - Date.now()) / 1000)
      );
      setTimeLeft(remaining);
    }, 500);

    return () => clearInterval(interval);
  }, [session?.accessTokenExpires]);

  // -------------------------------------------------------
  // 3. Phát hiện lỗi refresh token
  // -------------------------------------------------------
  useEffect(() => {
    if (session?.error === "RefreshAccessTokenError") {
      addLog("❌ Refresh token thất bại! Đang đăng xuất...", "error");
      signOut({ callbackUrl: "/login" });
    }
  }, [session?.error]);

  const addLog = (message, type = "info") => {
    const time = new Date().toLocaleTimeString("vi-VN");
    setLogs((prev) => [{ time, message, type }, ...prev].slice(0, 10));
  };

  // -------------------------------------------------------
  // 4. Hàm giả lập gọi API backend (cần accessToken)
  // -------------------------------------------------------
  const handleGetClasses = async () => {
    setApiLoading(true);
    setApiError(null);
    setApiResult(null);

    try {
      // Buộc NextAuth cập nhật session (trigger jwt callback -> tự động refresh nếu cần)
      addLog("📤 Đang gọi API lấy danh sách lớp...", "info");

      // Cập nhật session để NextAuth kiểm tra và refresh token nếu cần
      const updatedSession = await update();
      const tokenToUse = updatedSession?.accessToken || session?.accessToken;

      addLog(`🔑 Dùng token: ${tokenToUse?.slice(0, 25)}...`, "token");

      // Giả lập delay API call
      await new Promise((r) => setTimeout(r, 500));

      // Giả lập phản hồi từ backend
      const now = new Date();
      const expiresAt = new Date(
        updatedSession?.accessTokenExpires || session?.accessTokenExpires
      );

      const result = {
        classes: [
          { id: 1, name: "Lớp A1", students: 30 },
          { id: 2, name: "Lớp A2", students: 28 },
          { id: 3, name: "Lớp A3", students: 32 },
        ],
        accessToken: tokenToUse,
        expiresAt: expiresAt.toLocaleTimeString("vi-VN"),
        timestamp: now.toLocaleTimeString("vi-VN"),
      };

      setApiResult(result);
      addLog("✅ Gọi API thành công!", "success");
    } catch (err) {
      setApiError("Gọi API thất bại: " + err.message);
      addLog("❌ Gọi API thất bại!", "error");
    } finally {
      setApiLoading(false);
    }
  };

  // -------------------------------------------------------
  // Loading / chưa đăng nhập
  // -------------------------------------------------------
  if (status === "loading") {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Đang tải...</p>
      </div>
    );
  }

  if (!session) return null;

  // -------------------------------------------------------
  // ROLE_STUDENT -> Bị từ chối truy cập
  // -------------------------------------------------------
  if (session.role === "ROLE_STUDENT") {
    return (
      <div className="denied-page">
        <div className="denied-card">
          <div className="x-icon">❌</div>
          <h2>Bị Từ Chối Truy Cập</h2>
          <p>
            Bạn không có quyền truy cập trang này.
            <br />
            Chỉ <strong>Cố Vấn (ROLE_ADVISOR)</strong> mới được phép.
          </p>
          <div className="role-badge">Role của bạn: {session.role}</div>
          <p className="user-info">Đăng nhập với: <strong>{session.user?.username}</strong></p>
          <button
            className="btn-logout"
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            Đăng Xuất
          </button>
        </div>

        <style jsx>{`
          .denied-page {
            min-height: 100vh;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
          }
          .denied-card {
            background: white;
            border-radius: 20px;
            padding: 50px 40px;
            max-width: 420px;
            width: 100%;
            text-align: center;
            box-shadow: 0 30px 80px rgba(0,0,0,0.3);
          }
          .x-icon { font-size: 64px; margin-bottom: 20px; }
          h2 { color: #d32f2f; font-size: 24px; margin-bottom: 15px; }
          p { color: #555; line-height: 1.6; margin-bottom: 15px; }
          .role-badge {
            background: #ffe8e8;
            color: #d32f2f;
            padding: 10px 20px;
            border-radius: 8px;
            font-weight: 700;
            margin: 15px 0;
            display: inline-block;
          }
          .user-info { font-size: 13px; color: #888; }
          .btn-logout {
            width: 100%;
            padding: 13px;
            background: #d32f2f;
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 15px;
            font-weight: 700;
            cursor: pointer;
            margin-top: 20px;
            transition: background 0.2s;
          }
          .btn-logout:hover { background: #b71c1c; }
        `}</style>
      </div>
    );
  }

  // -------------------------------------------------------
  // ROLE_ADVISOR -> Dashboard đầy đủ
  // -------------------------------------------------------
  const tokenExpired = timeLeft === 0;
  const tokenWarning = timeLeft !== null && timeLeft <= 10 && timeLeft > 0;

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">

        {/* HEADER */}
        <div className="dash-header">
          <div className="dash-title">
            <span>📊</span>
            <h1>Dashboard Cố Vấn</h1>
          </div>
          <button
            className="btn-logout"
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            🚪 Đăng Xuất
          </button>
        </div>

        {/* THÔNG TIN SESSION */}
        <div className="info-grid">
          <div className="info-card">
            <div className="info-icon">👤</div>
            <div>
              <div className="info-label">Người dùng</div>
              <div className="info-value">{session.user?.username}</div>
            </div>
          </div>
          <div className="info-card">
            <div className="info-icon">🔑</div>
            <div>
              <div className="info-label">Role</div>
              <div className="info-value role-advisor">{session.role}</div>
            </div>
          </div>
          <div className="info-card">
            <div className="info-icon">⏱️</div>
            <div>
              <div className="info-label">Access Token hết hạn sau</div>
              <div
                className={`info-value ${
                  tokenExpired
                    ? "token-expired"
                    : tokenWarning
                    ? "token-warning"
                    : "token-ok"
                }`}
              >
                {timeLeft !== null ? `${timeLeft}s` : "..."}
                {tokenExpired && " (Đã hết hạn — sẽ tự động refresh!)"}
              </div>
            </div>
          </div>
          <div className="info-card">
            <div className="info-icon">🎫</div>
            <div>
              <div className="info-label">Access Token hiện tại</div>
              <div className="info-value token-text">
                {session.accessToken?.slice(0, 30)}...
              </div>
            </div>
          </div>
        </div>

        {/* HƯỚNG DẪN DEMO */}
        <div className="demo-guide-card">
          <h3>🎯 Hướng dẫn demo Token Refresh</h3>
          <ol>
            <li>✅ Bấm <strong>"Lấy danh sách lớp"</strong> → API thành công (token còn hạn)</li>
            <li>⏳ Chờ đến khi đồng hồ đếm về <strong>0s</strong> (khoảng 60 giây)</li>
            <li>🔄 Bấm lại <strong>"Lấy danh sách lớp"</strong> → NextAuth <em>tự động refresh</em> token phía sau!</li>
            <li>🔍 Mở <strong>F12 → Console</strong> để thấy log: <code>Token hết hạn, đang refresh...</code></li>
            <li>👀 Token hiện tại ở trên sẽ thay đổi sau khi refresh thành công!</li>
          </ol>
        </div>

        {/* NÚT GỌI API */}
        <div className="action-section">
          <button
            className="btn-primary"
            onClick={handleGetClasses}
            disabled={apiLoading}
          >
            {apiLoading ? "⏳ Đang gọi API..." : "📋 Lấy danh sách lớp"}
          </button>
        </div>

        {/* KẾT QUẢ API */}
        {apiResult && (
          <div className="result-card success">
            <h4>✅ Kết quả API:</h4>
            <pre>{JSON.stringify(apiResult, null, 2)}</pre>
          </div>
        )}

        {apiError && (
          <div className="result-card error">
            <h4>❌ Lỗi:</h4>
            <p>{apiError}</p>
          </div>
        )}

        {/* LOG */}
        {logs.length > 0 && (
          <div className="log-card">
            <h4>📝 Nhật ký hoạt động:</h4>
            <div className="log-list">
              {logs.map((log, i) => (
                <div key={i} className={`log-item log-${log.type}`}>
                  <span className="log-time">[{log.time}]</span>
                  <span className="log-msg">{log.message}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .dashboard-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 30px 20px;
        }
        .dashboard-container {
          max-width: 900px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 25px;
        }
        .dash-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: white;
          border-radius: 15px;
          padding: 20px 30px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.2);
        }
        .dash-title {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 24px;
        }
        .dash-title h1 {
          font-size: 22px;
          color: #333;
          margin: 0;
        }
        .btn-logout {
          padding: 10px 20px;
          background: #dc3545;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s;
        }
        .btn-logout:hover { background: #c82333; }

        .info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }
        .info-card {
          background: white;
          border-radius: 12px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 15px;
          box-shadow: 0 5px 20px rgba(0,0,0,0.15);
        }
        .info-icon { font-size: 30px; }
        .info-label {
          font-size: 12px;
          color: #888;
          font-weight: 600;
          text-transform: uppercase;
          margin-bottom: 4px;
        }
        .info-value {
          font-size: 14px;
          font-weight: 700;
          color: #333;
          word-break: break-all;
        }
        .role-advisor { color: #667eea; }
        .token-ok { color: #28a745; font-size: 20px; }
        .token-warning { color: #fd7e14; font-size: 20px; }
        .token-expired { color: #dc3545; font-size: 16px; }
        .token-text { font-size: 11px; color: #888; font-family: monospace; }

        .demo-guide-card {
          background: white;
          border-radius: 15px;
          padding: 25px 30px;
          box-shadow: 0 5px 20px rgba(0,0,0,0.15);
        }
        .demo-guide-card h3 {
          color: #667eea;
          margin-bottom: 15px;
          font-size: 16px;
        }
        .demo-guide-card ol {
          padding-left: 20px;
          line-height: 2;
          color: #444;
          font-size: 14px;
        }
        code {
          background: #f0f0f0;
          padding: 2px 8px;
          border-radius: 4px;
          color: #d63384;
          font-weight: 600;
        }

        .action-section {
          text-align: center;
        }
        .btn-primary {
          padding: 15px 40px;
          background: white;
          color: #667eea;
          border: 3px solid #667eea;
          border-radius: 10px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-primary:hover:not(:disabled) {
          background: #667eea;
          color: white;
        }
        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .result-card {
          background: white;
          border-radius: 15px;
          padding: 25px;
          box-shadow: 0 5px 20px rgba(0,0,0,0.15);
        }
        .result-card.success { border-left: 5px solid #28a745; }
        .result-card.error { border-left: 5px solid #dc3545; }
        .result-card h4 { margin-bottom: 12px; }
        .result-card pre {
          background: #f8f8f8;
          padding: 15px;
          border-radius: 8px;
          overflow-x: auto;
          font-size: 12px;
          line-height: 1.5;
          color: #333;
        }

        .log-card {
          background: #1e1e2e;
          border-radius: 15px;
          padding: 25px;
          box-shadow: 0 5px 20px rgba(0,0,0,0.15);
        }
        .log-card h4 { color: #cdd6f4; margin-bottom: 15px; }
        .log-list { display: flex; flex-direction: column; gap: 6px; }
        .log-item {
          display: flex;
          gap: 10px;
          font-size: 13px;
          font-family: monospace;
          padding: 6px 10px;
          border-radius: 6px;
        }
        .log-info { background: #313244; color: #cdd6f4; }
        .log-success { background: #1e3a2f; color: #a6e3a1; }
        .log-error { background: #3b1e1e; color: #f38ba8; }
        .log-token { background: #2a2a40; color: #cba6f7; }
        .log-time { color: #6c7086; min-width: 90px; }

        .loading-screen {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 15px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          font-size: 18px;
        }

        @media (max-width: 600px) {
          .info-grid { grid-template-columns: 1fr; }
          .dash-header { flex-direction: column; gap: 15px; }
        }
      `}</style>
    </div>
  );
}
