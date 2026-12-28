// 앱 시작 시 토스 익명 식별키(User.createAnonymousKeyAuthCode)로 익명 세션 토큰을 만든다.
// 실패(mTLS 인증서 미발급·브리지 응답 없음·브라우저 미리보기 등)하면 토큰 없이 익명으로 계속 동작하고,
// '내 코스'는 기기 저장소(my-courses.ts)로 폴백한다.
import { apiFetch, getToken, setToken } from "@/lib/api";
import { createAnonymousKeyAuthCode } from "../sdk";
import { isTossEnv } from "./toss-client";

// 브리지·파트너 API가 응답하지 않아도 화면이 무한 로딩에 빠지지 않도록 상한을 둔다.
// (exchange는 계속 진행되므로 늦게 토큰이 도착하면 저장되고, 다음 요청부터 쓰인다.)
const EXCHANGE_TIMEOUT_MS = 5000;

let sessionPromise: Promise<void> | null = null;

async function exchange(): Promise<void> {
  if (!isTossEnv() || getToken()) return;
  try {
    const { code } = await createAnonymousKeyAuthCode();
    const res = await apiFetch("/api/auth/toss/anon", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && typeof data?.token === "string") {
      setToken(data.token);
    } else {
      console.warn("[toss] 익명 식별키 교환 응답 없음", res.status, data?.error);
    }
  } catch (e) {
    console.warn("[toss] 익명 식별키 교환을 건너뛰어요", e);
  }
}

/** 앱 시작 직후 한 번만: 저장된 토큰이 없으면 토스 익명 식별키 세션을 만든다 */
export function ensureSession(): Promise<void> {
  if (!sessionPromise) {
    sessionPromise = Promise.race([
      exchange(),
      new Promise<void>((resolve) => {
        setTimeout(resolve, EXCHANGE_TIMEOUT_MS);
      }),
    ]);
  }
  return sessionPromise;
}
