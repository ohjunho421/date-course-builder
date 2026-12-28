// next/link shim — react-router의 Link로 바꿔 끼운다. 루트 컴포넌트는 수정하지 않는다.
import { forwardRef, type AnchorHTMLAttributes } from "react";
import { Link as RouterLink } from "react-router";

type HrefObject = { pathname?: string; search?: string; hash?: string; query?: Record<string, string> };
type LinkHref = string | HrefObject;

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: LinkHref;
  replace?: boolean;
  scroll?: boolean;
  prefetch?: boolean | null;
}

function toPath(href: LinkHref): string {
  if (typeof href === "string") return href;
  let out = href.pathname ?? "";
  if (href.query) {
    const qs = new URLSearchParams(href.query).toString();
    if (qs) out += `?${qs}`;
  }
  if (href.search) out += href.search.startsWith("?") ? href.search : `?${href.search}`;
  if (href.hash) out += href.hash.startsWith("#") ? href.hash : `#${href.hash}`;
  return out || "/";
}

const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { href, replace, scroll, prefetch, children, ...rest },
  ref
) {
  void scroll;
  void prefetch;
  const to = toPath(href);

  // 외부 링크·메일은 일반 앵커로
  if (/^(https?:|mailto:|tel:)/i.test(to)) {
    return (
      <a ref={ref} href={to} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <RouterLink ref={ref} to={to} replace={replace} {...rest}>
      {children}
    </RouterLink>
  );
});

export default Link;
