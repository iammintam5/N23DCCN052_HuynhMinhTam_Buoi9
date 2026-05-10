import { SessionProvider } from "next-auth/react";
import "../styles/globals.css";

/**
 * _app.js: Bọc toàn bộ ứng dụng bằng SessionProvider
 * để các trang con có thể dùng useSession()
 */
export default function App({ Component, pageProps: { session, ...pageProps } }) {
  return (
    <SessionProvider session={session}>
      <Component {...pageProps} />
    </SessionProvider>
  );
}
