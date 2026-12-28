import { Component, type ErrorInfo, type ReactNode } from "react";
import { NotFoundError } from "./shims/navigation";
import ErrorBox from "./routes/ErrorBox";
import NotFound from "./routes/NotFound";

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

// 라우트 렌더 중 notFound()/예외를 잡아 안내 화면을 그린다.
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[miniapp] route error", error, info);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (error instanceof NotFoundError) return <NotFound />;
    return <ErrorBox message={error.message || "알 수 없는 오류가 났어요."} onRetry={() => this.setState({ error: null })} />;
  }
}
