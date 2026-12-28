import { useEffect } from "react";
import { HashRouter, Route, Routes, useLocation } from "react-router";
import LandingPage from "@/components/LandingPage";
import SiteFooter from "@/components/SiteFooter";
import ErrorBoundary from "./ErrorBoundary";
import CourseRoute from "./routes/CourseRoute";
import HistoryRoute from "./routes/HistoryRoute";
import { PrivacyRoute, TermsRoute } from "./routes/LegalRoutes";
import NewRoute from "./routes/NewRoute";
import NotFound from "./routes/NotFound";
import ResultsRoute from "./routes/ResultsRoute";
import ShareRoute from "./routes/ShareRoute";

function titleFor(pathname: string): string {
  if (pathname === "/new") return "새 코스 만들기 — 달에게 가는 길";
  if (pathname === "/history") return "내 코스 — 달에게 가는 길";
  if (pathname === "/terms") return "이용약관 — 달에게 가는 길";
  if (pathname === "/privacy") return "개인정보처리방침 — 달에게 가는 길";
  return "달에게 가는 길 — 네이버 링크로 만드는 데이트 코스";
}

function ScrollAndTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = titleFor(pathname);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <HashRouter>
      <ScrollAndTitle />
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <div style={{ flex: 1 }}>
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/new" element={<NewRoute />} />
              <Route path="/c/:slug" element={<CourseRoute />} />
              <Route path="/c/:slug/results" element={<ResultsRoute />} />
              <Route path="/c/:slug/share" element={<ShareRoute />} />
              <Route path="/history" element={<HistoryRoute />} />
              <Route path="/terms" element={<TermsRoute />} />
              <Route path="/privacy" element={<PrivacyRoute />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ErrorBoundary>
        </div>
        <SiteFooter />
      </div>
    </HashRouter>
  );
}
