import { apiFetch } from "@/lib/api";

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; error: string };

/** GET 요청 JSON 래퍼 — apiFetch(Bearer 토큰 + API base)를 쓴다 */
export async function getJson<T>(path: string): Promise<ApiResult<T>> {
  try {
    const res = await apiFetch(path);
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = data && typeof data.error === "string" ? data.error : "요청에 실패했어요.";
      return { ok: false, status: res.status, error: msg };
    }
    return { ok: true, data: data as T };
  } catch (e) {
    return { ok: false, status: 0, error: e instanceof Error ? e.message : "네트워크 오류가 났어요." };
  }
}
