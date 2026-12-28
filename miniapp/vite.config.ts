import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import aitDevtools from "@apps-in-toss/devtools/unplugin";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const r = (p: string) => path.resolve(rootDir, p);
// miniapp/node_modules 기준으로 해석한다 — 루트 ../src 컴포넌트가 부르는 react도 같은 사본을 쓰게 한다.
const req = createRequire(import.meta.url);

// 운영 API 서버(Railway). .env의 NEXT_PUBLIC_API_BASE 또는 VITE_API_BASE로 덮어쓸 수 있다.
const DEFAULT_API_BASE = "https://date-course-builder-production.up.railway.app";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, rootDir, "");
  const apiBase = env.VITE_API_BASE || env.NEXT_PUBLIC_API_BASE || DEFAULT_API_BASE;

  return {
    plugins: [aitDevtools.vite(), react(), tailwindcss()],
    resolve: {
      // 구체적인 것 먼저 — @/lib/ait-sdk·toss-client가 @/* 보다 먼저 매칭돼야 한다.
      alias: [
        // 앱인토스 SDK 3.x 재수출 (루트 웹 빌드의 스텁 src/lib/ait-sdk.js 대신)
        { find: /^@\/lib\/ait-sdk$/, replacement: r("./src/sdk.ts") },
        // 미니앱용 toss-client: 토스 로그인 후 해시 라우터로 이동한다
        { find: /^@\/lib\/toss-client$/, replacement: r("./src/lib/toss-client.ts") },
        // Next.js 모듈 → react-router / React.lazy 기반 shim
        { find: /^next\/link$/, replacement: r("./src/shims/link.tsx") },
        { find: /^next\/navigation$/, replacement: r("./src/shims/navigation.ts") },
        { find: /^next\/dynamic$/, replacement: r("./src/shims/dynamic.tsx") },
        // 카카오 애드핏(제3자 광고 SDK)은 앱인토스 환경에서 렌더하지 않는다
        { find: /^\.\/AdBanner$/, replacement: r("./src/shims/AdBanner.tsx") },
        // 루트 UI 컴포넌트 재사용
        { find: /^@\/(.*)$/, replacement: r("../src/$1") },
        // React 사본 단일화 — ../src 컴포넌트와 miniapp 엔트리가 같은 React를 쓰도록 고정
        { find: /^react$/, replacement: req.resolve("react") },
        { find: /^react\/jsx-runtime$/, replacement: req.resolve("react/jsx-runtime") },
        { find: /^react\/jsx-dev-runtime$/, replacement: req.resolve("react/jsx-dev-runtime") },
        { find: /^react-dom$/, replacement: req.resolve("react-dom") },
        { find: /^react-dom\/client$/, replacement: req.resolve("react-dom/client") },
      ],
    },
    define: {
      // src/lib/api.ts 가 빌드 시점에 API base를 읽는다
      "process.env.NEXT_PUBLIC_API_BASE": JSON.stringify(apiBase),
    },
    optimizeDeps: {
      // SDK와 브리지 엔트리를 Vite pre-bundle에서 빼서 devtools unplugin이 mock으로 바꿔 끼울 수 있게 한다
      exclude: [
        "@apps-in-toss/web-framework",
        "@apps-in-toss/web-bridge",
        "@apps-in-toss/web-analytics",
        "@apps-in-toss/webview-bridge",
      ],
    },
    build: {
      outDir: "dist",
      emptyOutDir: true,
    },
    server: {
      fs: {
        // 루트 ../src 컴포넌트를 읽는다
        allow: [rootDir, r("..")],
      },
    },
  } satisfies import("vite").UserConfig;
});
