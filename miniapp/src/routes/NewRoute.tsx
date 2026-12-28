import { useEffect, useState } from "react";
import NewCourseLoading from "@/app/new/loading";
import Builder from "@/components/Builder";
import { apiFetch } from "@/lib/api";
import { ensureSession } from "../lib/session";

// /new — Next의 서버 컴포넌트(/new/page.tsx)가 하던 getSession()을 /api/me로 대신한다.
export default function NewRoute() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      await ensureSession();
      try {
        const res = await apiFetch("/api/me");
        const j = await res.json().catch(() => null);
        if (alive) setLoggedIn(!!j?.user);
      } catch {
        if (alive) setLoggedIn(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (loggedIn === null) return <NewCourseLoading />;
  return <Builder loggedIn={loggedIn} />;
}
