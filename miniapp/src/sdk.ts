// 앱인토스 SDK 3.x 재수출.
// Vite alias(@/lib/ait-sdk)와 tsconfig paths가 이 파일을 가리킨다.
// 루트 웹 빌드의 src/lib/ait-sdk.js는 SDK 없이 reject하는 스텁이고, 실제 SDK는 미니앱만 가진다.
// 3.13 타입 기준: appLogin → TossAuth.login, share → Share.sendMessage (top-level 함수는 deprecated).
import { Share, TossAuth, User } from "@apps-in-toss/web-framework";

/** 토스 인증으로 로그인해 인가 코드를 받는다 */
export async function appLogin(): Promise<{
  authorizationCode: string;
  referrer: "DEFAULT" | "SANDBOX";
}> {
  return TossAuth.login();
}

/** 토스 네이티브 공유 시트를 연다 */
export async function share(message: { message: string }): Promise<void> {
  return Share.sendMessage(message);
}

/** 익명 식별키 교환용 일회용 인증 코드 (User.createAnonymousKeyAuthCode) */
export async function createAnonymousKeyAuthCode(): Promise<{ code: string; expiresIn: number }> {
  return User.createAnonymousKeyAuthCode();
}
