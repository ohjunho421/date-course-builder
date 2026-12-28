import Link from "../shims/link-compat";

export default function NotFound({ message = "페이지를 찾을 수 없어요." }: { message?: string }) {
  return (
    <div style={{ maxWidth: 420, margin: "0 auto", padding: "80px 24px", textAlign: "center" }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>🌙</div>
      <h1 className="serif" style={{ fontSize: 22, color: "var(--wine)", fontWeight: 700, marginBottom: 8 }}>
        {message}
      </h1>
      <p style={{ color: "var(--ink-soft)", fontSize: 14, marginBottom: 22 }}>
        주소가 바뀌었거나 삭제된 코스일 수 있어요.
      </p>
      <Link href="/" className="btn btn-wine">
        홈으로 가기
      </Link>
    </div>
  );
}
