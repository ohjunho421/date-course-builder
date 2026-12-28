import { defineConfig } from "@apps-in-toss/web-framework/config";

// 앱인토스 SDK 3.x 설정 (2.x granite.config.ts 대체).
// 콘솔에 등록한 appName과 정확히 일치해야 한다 — submission/inputs.md 기준 "date-course".
export default defineConfig({
  appName: "date-course",
  permissions: [],
  // SDK 3.13 타입에서 deprecated로 표시되지만 기존 브랜드 색 호환을 위해 유지한다.
  brand: { primaryColor: "#6E1423" },
  webBundleDir: "dist",
  webView: {
    pullToRefreshEnabled: false,
  },
});
