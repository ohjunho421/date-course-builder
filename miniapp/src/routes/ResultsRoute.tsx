import { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router";
import ResultsView from "@/components/ResultsView";
import type { Course, CourseResponse } from "@/lib/types";
import { getJson } from "../lib/http";
import { ensureSession } from "../lib/session";
import ErrorBox from "./ErrorBox";
import NotFound from "./NotFound";

type CoursePayload = { course: Course; isOwner: boolean };

type State =
  | { key: string; kind: "loading" }
  | { key: string; kind: "ok"; course: Course; responses: CourseResponse[] | null }
  | { key: string; kind: "notfound" }
  | { key: string; kind: "error"; message: string };

// /c/:slug/results?key= — 결과 조회 (key가 ownerToken과 같을 때만 응답을 보여준다).
export default function ResultsRoute() {
  const { slug = "" } = useParams();
  const [search] = useSearchParams();
  const key = search.get("key") ?? "";
  const [reloadKey, setReloadKey] = useState(0);
  const retry = useCallback(() => setReloadKey((k) => k + 1), []);
  const requestKey = `${slug}?${key}#${reloadKey}`;
  const [state, setState] = useState<State>({ key: "", kind: "loading" });

  useEffect(() => {
    let alive = true;
    (async () => {
      await ensureSession();
      const q = key ? `?owner=${encodeURIComponent(key)}` : "";
      const courseRes = await getJson<CoursePayload>(`/api/courses/${encodeURIComponent(slug)}${q}`);
      if (!alive) return;
      if (!courseRes.ok) {
        if (courseRes.status === 404) setState({ key: requestKey, kind: "notfound" });
        else setState({ key: requestKey, kind: "error", message: courseRes.error });
        return;
      }
      const { course, isOwner } = courseRes.data;
      let responses: CourseResponse[] | null = null;
      if (key && isOwner) {
        const res = await getJson<{ responses: CourseResponse[] }>(
          `/api/courses/${encodeURIComponent(slug)}/responses?token=${encodeURIComponent(key)}`
        );
        if (!alive) return;
        if (res.ok) responses = res.data.responses;
        else if (res.status !== 403) {
          setState({ key: requestKey, kind: "error", message: res.error });
          return;
        }
      }
      setState({ key: requestKey, kind: "ok", course, responses });
    })();
    return () => {
      alive = false;
    };
  }, [slug, key, requestKey]);

  const current: State = state.key === requestKey ? state : { key: requestKey, kind: "loading" };

  if (current.kind === "loading") return <ResultsLoading />;
  if (current.kind === "notfound") return <NotFound message="코스를 찾을 수 없어요." />;
  if (current.kind === "error") return <ErrorBox message={current.message} onRetry={retry} />;
  return <ResultsView course={current.course} responses={current.responses} />;
}

function ResultsLoading() {
  return (
    <div style={{ maxWidth: 520, margin: "0 auto", padding: "44px 18px 60px" }}>
      <div className="skeleton" style={{ width: 90, height: 12, margin: "0 auto 12px" }} />
      <div className="skeleton" style={{ width: "60%", height: 28, margin: "0 auto 22px" }} />
      <div className="skeleton" style={{ width: "100%", height: 120, borderRadius: 18, marginBottom: 14 }} />
      <div className="skeleton" style={{ width: "100%", height: 120, borderRadius: 18 }} />
    </div>
  );
}
