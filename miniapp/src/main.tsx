import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import App from "./App";
import { ensureSession } from "./lib/session";

// intoss://date-course?slug=<slug> 딥링크(및 ?owner=·?key=)를 해시 라우트로 옮긴다.
// 예: /?slug=abc → /#/c/abc
function applyDeepLink() {
  const { pathname, search, hash } = window.location;
  const params = new URLSearchParams(search);
  const slug = params.get("slug");
  if (!slug) return;
  if (hash && hash !== "#" && hash !== "#/") return; // 이미 앱 라우트가 있으면 그대로 둔다
  const key = params.get("key");
  const owner = params.get("owner");
  let target = `/c/${encodeURIComponent(slug)}`;
  if (key) target += `/results?key=${encodeURIComponent(key)}`;
  else if (owner) target += `?owner=${encodeURIComponent(owner)}`;
  window.history.replaceState(null, "", `${pathname}#${target}`);
}

applyDeepLink();
// 앱 시작과 동시에 익명 식별키 세션 교환을 시도한다 (실패해도 익명으로 계속 동작)
void ensureSession();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
