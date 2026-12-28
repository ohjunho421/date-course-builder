import { useCallback, useEffect, useState } from "react";
import HistoryLoading from "@/app/history/loading";
import HistoryView from "@/components/HistoryView";
import { setToken } from "@/lib/api";
import type { CourseSummary } from "@/lib/types";
import { getJson } from "../lib/http";
import { ensureSession } from "../lib/session";
import ErrorBox from "./ErrorBox";

type State =
  | { kind: "loading" }
  | { kind: "ok"; user: { name: string } | null; courses: CourseSummary[] }
  | { kind: "error"; message: string };

// /history — Next의 src/app/history/page.tsx 로직을 /api/me + /api/my-courses로 대신한다.
// 비로그인이면 user=null → HistoryView가 이 기기 저장소(LocalCourses)를 그린다.
export default function HistoryRoute() {
  const [state, setState] = useState<State>({ kind: "loading" });

  const load = useCallback(async () => {
    await ensureSession();
    const me = await getJson<{ user: { id: string; name: string } | null }>("/api/me");
    if (!me.ok) {
      // 세션 확인 실패 — 익명(기기 저장소)으로 보여준다
      setState({ kind: "ok", user: null, courses: [] });
      return;
    }
    if (!me.data.user) {
      setState({ kind: "ok", user: null, courses: [] });
      return;
    }
    const list = await getJson<{ courses: CourseSummary[] }>("/api/my-courses");
    if (list.ok) {
      setState({ kind: "ok", user: { name: me.data.user.name }, courses: list.data.courses ?? [] });
    } else {
      setState({ kind: "error", message: list.error });
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      await load();
      if (!alive) return;
    })();
    return () => {
      alive = false;
    };
  }, [load]);

  const logout = useCallback(() => {
    setToken(null);
    setState({ kind: "ok", user: null, courses: [] });
  }, []);

  if (state.kind === "loading") return <HistoryLoading />;
  if (state.kind === "error") {
    return <ErrorBox message={state.message} onRetry={() => void load()} />;
  }
  return <HistoryView user={state.user} courses={state.courses} onLogout={logout} />;
}
