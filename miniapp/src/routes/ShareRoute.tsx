import { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router";
import SharePanel from "@/components/SharePanel";
import type { Course } from "@/lib/types";
import { getJson } from "../lib/http";
import { ensureSession } from "../lib/session";
import ErrorBox from "./ErrorBox";
import NotFound from "./NotFound";

type CoursePayload = { course: Course; isOwner: boolean };

type State =
  | { key: string; kind: "loading" }
  | { key: string; kind: "ok"; title: string; token: string }
  | { key: string; kind: "notfound" }
  | { key: string; kind: "error"; message: string };

// /c/:slug/share?key= — 공유 패널. key가 ownerToken과 같을 때만 결과 보기 토큰을 넘긴다.
export default function ShareRoute() {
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
      const r = await getJson<CoursePayload>(`/api/courses/${encodeURIComponent(slug)}${q}`);
      if (!alive) return;
      if (r.ok) {
        const { course, isOwner } = r.data;
        setState({ key: requestKey, kind: "ok", title: course.title, token: key && isOwner ? key : "" });
      } else if (r.status === 404) {
        setState({ key: requestKey, kind: "notfound" });
      } else {
        setState({ key: requestKey, kind: "error", message: r.error });
      }
    })();
    return () => {
      alive = false;
    };
  }, [slug, key, requestKey]);

  const current: State = state.key === requestKey ? state : { key: requestKey, kind: "loading" };

  if (current.kind === "loading") return <ShareLoading />;
  if (current.kind === "notfound") return <NotFound message="코스를 찾을 수 없어요." />;
  if (current.kind === "error") return <ErrorBox message={current.message} onRetry={retry} />;
  return <SharePanel slug={slug} token={current.token} title={current.title} />;
}

function ShareLoading() {
  return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: "52px 18px 60px", textAlign: "center" }}>
      <div className="skeleton" style={{ width: 56, height: 56, borderRadius: "50%", margin: "0 auto 14px" }} />
      <div className="skeleton" style={{ width: "60%", height: 28, margin: "0 auto 10px" }} />
      <div className="skeleton" style={{ width: "80%", height: 15, margin: "0 auto 26px" }} />
      <div className="skeleton" style={{ width: "100%", height: 76, borderRadius: 16 }} />
    </div>
  );
}
