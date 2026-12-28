// 카카오 애드핏(제3자 광고 SDK)은 앱인토스 환경에서 렌더하지 않는다 (전환 계획 Phase 2-8).
// 인앱 광고는 토스 애즈 기준이라 제3자 광고 SDK는 반려 위험이 있다.
import type { CSSProperties } from "react";

interface AdBannerProps {
  unit?: string;
  width?: number;
  height?: number;
  style?: CSSProperties;
}

export default function AdBanner(props: AdBannerProps) {
  void props;
  return null;
}
