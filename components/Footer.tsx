import Link from "next/link";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Lynkz";

export default function Footer() {
  return (
    <footer style={{ borderTop: "1px solid var(--border)", padding: "24px", background: "#fff" }}>
      <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 22, height: 22, background: "#18181b", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="11" height="11" viewBox="0 0 14 14" fill="none">
              <path d="M2 7h10M7 2l5 5-5 5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span style={{ fontWeight: 600, fontSize: 14, color: "#6b6b7b" }}>{APP_NAME}</span>
        </div>
        <p style={{ fontSize: 13, color: "#a0a0b0" }}>Built with Next.js & Firebase</p>
        <Link href="/dashboard" style={{ fontSize: 13, fontWeight: 500, color: "#18181b", textDecoration: "none" }}>
          Create your page →
        </Link>
      </div>
    </footer>
  );
}
