import Link from "next/link";

import { LogoMark } from "@/components/Logo";
const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "BYObio";

export default function Footer() {
  return (
    <footer style={{ borderTop: "1px solid var(--border)", background: "#fff", padding: "24px 20px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 7, textDecoration: "none" }}>
          <LogoMark size={22} />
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
