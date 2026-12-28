// next/navigation shim — react-router의 훅으로 바꿔 끼운다.
import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router";

export class NotFoundError extends Error {
  constructor() {
    super("NEXT_NOT_FOUND");
    this.name = "NotFoundError";
  }
}

export function useRouter() {
  const navigate = useNavigate();
  return useMemo(
    () => ({
      push: (href: string) => {
        navigate(href);
      },
      replace: (href: string) => {
        navigate(href, { replace: true });
      },
      back: () => {
        navigate(-1);
      },
      forward: () => {
        navigate(1);
      },
      refresh: () => {
        /* SPA — 새로고침할 서버 렌더가 없다 */
      },
      prefetch: () => {
        /* no-op */
      },
    }),
    [navigate]
  );
}

export function usePathname(): string {
  return useLocation().pathname;
}

/** Next와 같은 형태의 읽기 전용 URLSearchParams 반환 */
export function useSearchParams(): URLSearchParams {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export function notFound(): never {
  throw new NotFoundError();
}

export function redirect(href: string): never {
  throw new RedirectError(href);
}

export class RedirectError extends Error {
  href: string;
  constructor(href: string) {
    super("NEXT_REDIRECT");
    this.name = "RedirectError";
    this.href = href;
  }
}
