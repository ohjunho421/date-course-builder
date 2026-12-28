# 달에게 가는 길 — 앱인토스 미니앱 (`miniapp/`)

앱인토스(Apps in Toss) 토스 도메인 안에서 **CSR SPA**로 렌더링되는 미니앱. 루트 Next.js는 일반 웹 + `/api/*` 서버로 그대로 두고, UI 컴포넌트(`../src/components`)는 복사하지 않고 Vite alias shim으로 재사용한다. 설계는 `docs/appintoss-migration-plan.md` Phase 2.

## 스택

- Vite 8 + React 19.2 (루트와 같은 버전) + TypeScript
- `react-router` 7 (`HashRouter`)
- `@apps-in-toss/web-framework` 3.13 (SDK 3.x, `ait` CLI 포함) · dev 전용 `@apps-in-toss/devtools`
- Tailwind CSS 4 (`@tailwindcss/vite`) — 루트 `src/app/globals.css`를 그대로 import
- Leaflet (지도, `CourseMap`은 `next/dynamic` shim으로 지연 로드)

## 구성

| 경로 | 역할 |
|---|---|
| `apps-in-toss.config.ts` | SDK 3.x 설정 (`appName: "date-course"`, `webBundleDir: "dist"`) |
| `vite.config.ts` | alias shim + `process.env.NEXT_PUBLIC_API_BASE` define |
| `src/main.tsx` | 마운트, `?slug=` 딥링크 → `#/c/:slug` 변환, 익명 세션 시작 |
| `src/App.tsx` | HashRouter 라우트 (`/` `/new` `/c/:slug` `/c/:slug/results` `/c/:slug/share` `/history` `/terms` `/privacy`) |
| `src/routes/*` | Next 서버 컴포넌트가 하던 데이터 조회를 `GET /api/...`로 대신하는 라우트 뷰 |
| `src/shims/link.tsx` | `next/link` → react-router `Link` |
| `src/shims/navigation.ts` | `next/navigation` → `useRouter`·`usePathname`·`useSearchParams`·`notFound` |
| `src/shims/dynamic.tsx` | `next/dynamic` → `React.lazy` + `Suspense` |
| `src/shims/AdBanner.tsx` | 카카오 애드핏을 토스 환경에서 숨김(no-op) |
| `src/sdk.ts` | `@/lib/ait-sdk` → SDK 3.x (`TossAuth.login`, `Share.sendMessage`, `User.createAnonymousKeyAuthCode`) |
| `src/lib/toss-client.ts` | `@/lib/toss-client` → 토스 로그인 후 해시 라우터 이동 |
| `src/lib/session.ts` | 앱 시작 시 `User.createAnonymousKeyAuthCode()` → `POST /api/auth/toss/anon` → 토큰 저장(실패 시 익명 폴백) |
| `src/lib/http.ts` | `apiFetch` JSON 래퍼 |

Vite alias는 구체적인 것부터 `@/lib/ait-sdk` → `@/lib/toss-client` → `next/*` → `./AdBanner` → `@/*`(→ `../src/*`) → react 단일화 순서다.

## 빌드

```bash
# 루트에서 npm install 먼저 (타입·공용 의존성: @types/react, leaflet, nanoid 등)
cd miniapp
npm install
npm run build      # vite build && ait build → dist/ + date-course.ait
npm run typecheck  # tsc --noEmit
npm run preview    # dist/ 로컬 미리보기
```

- API base 기본값은 `https://date-course-builder-production.up.railway.app`. `.env`의 `NEXT_PUBLIC_API_BASE` 또는 `VITE_API_BASE`로 덮어쓴다.
- `date-course.ait`는 `miniapp/` 루트에 생성된다(둘 다 `.gitignore` 처리).
- `dist/`에는 페이지 이동 코드(`window.location.replace` 등)가 없다. `railway.app`은 API base URL과 약관 문서의 서비스 URL 상수에만 등장한다.

## 토스 환경 동작 메모

- **익명 식별키**: 앱 시작 시 저장된 토큰(`localStorage: dgg_token`)이 없으면 `User.createAnonymousKeyAuthCode()` → `POST /api/auth/toss/anon`으로 토큰을 받는다. 서버에 mTLS 인증서(`TOSS_MTLS_CERT_BASE64`·`TOSS_MTLS_KEY_BASE64`)가 없으면 503이므로 토큰 없이 익명으로 동작하고 '내 코스'는 기기 저장소로 폴백한다. 교환은 5초 상한 뒤에도 화면은 계속 진행한다.
- **토스 로그인**: 이름이 필요한 선택 기능(`TossLoginButton`)에서만 사용. 로그인 후 `window.location.hash`로 돌아온다.
- **공유**: 토스 환경에서 `ShareBar`·`SharePanel`의 링크는 `intoss://date-course?slug=<slug>`이며 `Share.sendMessage`로 보낸다. 앱 진입 시 `?slug=` 쿼리를 `#/c/<slug>`로 변환한다.
- **확대·축소**: `index.html` viewport `maximum-scale=1, user-scalable=0`.

## 남은 단계 (Phase 3)

1. 콘솔에 `date-course.ait` 업로드(또는 `ait token add` 후 `ait deploy`) → QR로 토스 앱에서 확인.
2. mTLS 인증서 발급 → Railway 환경변수 등록 시 익명 식별키·토스 로그인 활성화.
