// 약관·개인정보처리방침 — 루트 Next 페이지 컴포넌트(src/app/terms·privacy/page.tsx)를 그대로 재사용한다.
// 두 파일은 next에서 type-only import(Metadata)만 하고 런타임 next 의존이 없다.
import PrivacyPage from "@/app/privacy/page";
import TermsPage from "@/app/terms/page";

export function TermsRoute() {
  return <TermsPage />;
}

export function PrivacyRoute() {
  return <PrivacyPage />;
}
