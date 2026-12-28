import { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router";
import CourseLoading from "@/app/c/[slug]/loading";
import CourseView from "@/components/CourseView";
import ShareBar from "@/components/ShareBar";
import type { Course, CourseMemory } from "@/lib/types";
import { getJson } from "../lib/http";
import { ensureSession } from "../lib/session";
import ErrorBox from "./ErrorBox";
import NotFound from "./NotFound";

type CoursePayload = {
  course: Course;
  memories: CourseMemory[];
  isOwner: boolean;
  viewerName: string | null;
  loginRequired: boolean;
};

type State =
  | { key: string; kind: "loading" }
  | { key: string; kind: "ok"; data: CoursePayload }
  | { key: string; kind: "notfound" }
  | { key: string; kind: "error"; message: string };

// /c/:slug?owner= — Next의 src/app/c/[slug]/page.tsx 로직을 GET /api/courses/[slug]로 대신한다.
export default function CourseRoute() {
  const { slug = "" } = useParams();
  const [search] = useSearchParams();
  const owner = search.get("owner") ?? "";
  const [reloadKey, setReloadKey] = useState(0);
  const retry = useCallback(() => setReloadKey((k) => k + 1), []);
  const requestKey = `${slug}?${owner}#${reloadKey}`;
  const [state, setState] = useState<State>({ key: "", kind: "loading" });

  useEffect(() => {
    let alive = true;
    (async () => {
      await ensureSession();
      const q = owner ? `?owner=${encodeURIComponent(owner)}` : "";
      const r = await getJson<CoursePayload>(`/api/courses/${encodeURIComponent(slug)}${q}`);
      if (!alive) return;
      if (r.ok) setState({ key: requestKey, kind: "ok", data: r.data });
      else if (r.status === 404) setState({ key: requestKey, kind: "notfound" });
      else setState({ key: requestKey, kind: "error", message: r.error });
    })();
    return () => {
      alive = false;
    };
  }, [slug, owner, requestKey]);

  // 요청 키가 바뀌면(새 slug·retry) 이전 결과를 숨기고 로딩 스켈레톤을 보여준다.
  const current: State = state.key === requestKey ? state : { key: requestKey, kind: "loading" };

  if (current.kind === "loading") return <CourseLoading />;
  if (current.kind === "notfound") return <NotFound message="코스를 찾을 수 없어요." />;
  if (current.kind === "error") return <ErrorBox message={current.message} onRetry={retry} />;

  const { course, memories, isOwner, viewerName, loginRequired } = current.data;
  return (
    <>
      <ShareBar slug={slug} ownerToken={isOwner && course.ownerToken ? course.ownerToken : undefined} />
      <CourseView
        course={course}
        initialMemories={memories}
        viewerName={viewerName}
        loginRequired={loginRequired}
      />
    </>
  );
}
