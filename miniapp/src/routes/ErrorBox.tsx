import Link from "../shims/link-compat";

export default function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div style={{ maxWidth: 420, margin: "0 auto", padding: "80px 24px", textAlign: "center" }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>😢</div>
      <h1 className="serif" style={{ fontSize: 22, color: "var(--wine)", fontWeight: 700, marginBottom: 8 }}>
        불러오지 못했어요
      </h1>
      <p style={{ color: "var(--ink-soft)", fontSize: 14, marginBottom: 22 }}>{message}</p>
      <div style={{ display: "flex", gap: 9, justifyContent: "center" }}>
        {onRetry && (
          <button type="button" className="btn btn-ghost" onClick={onRetry}>
            다시 시도
          </button>
        )}
        <Link href="/" className="btn btn-wine">
          홈으로 가기
        </Link>
      </div>
    </div>
  );
}
