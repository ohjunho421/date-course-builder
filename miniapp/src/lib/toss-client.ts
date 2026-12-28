// 앱인토스 미니앱용 toss-client (루트 src/lib/toss-client.ts 대체 — Vite alias @/lib/toss-client).
// 루트 웹과 달리 로그인 후 이동을 해시 라우터(window.location.hash)로 한다.
import { useSyncExternalStore } from "react";
import { appLogin, share } from "@/lib/ait-sdk";
import { apiFetch, setToken } from "@/lib/api";

// 앱인토스 WebView(react-native-webview)에서만 주입되는 브릿지로 환경을 감지한다.
export function isTossEnv(): boolean {
  return typeof window !== "undefined" && !!(window as { ReactNativeWebView?: unknown }).ReactNativeWebView;
}

const emptySubscribe = () => () => {};

/** SSR/hydration 안전한 앱인토스 환경 감지 훅 */
export function useTossEnv(): boolean {
  return useSyncExternalStore(emptySubscribe, isTossEnv, () => false);
}

/** 토스 로그인: TossAuth.login()으로 인가 코드를 받아 서버 세션(토큰)을 만든다 */
export async function tossLogin(next: string): Promise<void> {
  const { authorizationCode, referrer } = await appLogin();
  const res = await apiFetch("/api/auth/toss/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ authorizationCode, referrer }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || "토스 로그인에 실패했어요.");
  }
  if (typeof data?.token === "string") setToken(data.token);
  // HashRouter — SPA 폴백 여부와 무관하게 해시 경로로 돌아간다
  window.location.hash = next.startsWith("/") ? next : "/";
}

/** 토스 네이티브 공유 시트로 메시지를 공유한다 */
export async function tossShare(message: string): Promise<void> {
  await share({ message });
}
