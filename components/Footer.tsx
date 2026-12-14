import Link from "next/link";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "BYObio";

export default function Footer() {
  return (
    <footer style={{ borderTop: "1px solid var(--border)", background: "#fff", padding: "24px 20px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 7, textDecoration: "none" }}>
          <div style={{ width: 22, height: 22, background: "#18181b", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="10" height="10" viewBox="0 0 14 14" fill="none">
              <path d="M2 7h10M7 2l5 5-5 5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: 14, color: "#6b6b7b" }}>{APP_NAME}</span>
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
          <Link href="/docs" style={{ fontSize: 13, color: "#a0a0b0", textDecoration: "none" }}>Docs</Link>
          <a href="https://github.com/theopenlauncher/lynkz" target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: "#a0a0b0", textDecoration: "none" }}>GitHub</a>
          <p style={{ fontSize: 13, color: "#a0a0b0" }}>MIT Licensed</p>
        </div>

        <Link href="/dashboard" style={{ fontSize: 13, fontWeight: 500, color: "#18181b", textDecoration: "none" }}>
          Create your page →
        </Link>
      </div>
    </footer>
  );
}
