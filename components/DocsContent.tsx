"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

const APP_NAME = "BYObio";
const GITHUB_URL = "https://github.com/theopenlauncher/lynkz";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "quickstart", label: "Quick Start" },
  { id: "firebase", label: "Firebase Setup" },
  { id: "resend", label: "Resend (Email)" },
  { id: "deploy", label: "Deploy to Vercel" },
  { id: "env-vars", label: "Environment Variables" },
  { id: "features", label: "Features" },
  { id: "security", label: "Security" },
  { id: "faq", label: "FAQ" },
];

function Code({ children }: { children: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div style={{ position: "relative", margin: "14px 0" }}>
      <pre style={{ background: "#0f0f11", color: "#e4e4e7", borderRadius: 12, padding: "18px 20px 18px 20px", fontSize: 13, lineHeight: 1.75, overflowX: "auto", fontFamily: "ui-monospace, 'Cascadia Code', monospace", WebkitOverflowScrolling: "touch" }}>
        <code>{children}</code>
      </pre>
      <button onClick={() => { navigator.clipboard.writeText(children); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
        style={{ position: "absolute", top: 10, right: 10, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", color: "#a0a0b0", borderRadius: 6, padding: "4px 10px", fontSize: 11, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}>
        {copied ? "Copied!" : "Copy"}
      </button>
    </div>
  );
}

function IC({ children }: { children: string }) {
  return <code style={{ background: "#f4f4f5", border: "1px solid #e4e4e7", borderRadius: 5, padding: "1px 6px", fontSize: "0.88em", fontFamily: "ui-monospace, monospace" }}>{children}</code>;
}

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return <h2 id={id} style={{ fontSize: 20, fontWeight: 700, color: "#0f0f11", marginTop: 52, marginBottom: 14, letterSpacing: "-0.02em", scrollMarginTop: 80, paddingBottom: 10, borderBottom: "1px solid var(--border)" }}>{children}</h2>;
}

function H3({ children }: { children: React.ReactNode }) {
  return <h3 style={{ fontSize: 15, fontWeight: 600, color: "#0f0f11", marginTop: 28, marginBottom: 10 }}>{children}</h3>;
}

function P({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 15, color: "#4b4b5b", lineHeight: 1.8, marginBottom: 14 }}>{children}</p>;
}

function Note({ children, type = "info" }: { children: React.ReactNode; type?: "info" | "warn" | "tip" }) {
  const s = { info: { bg: "#f0f9ff", border: "#bae6fd", color: "#0369a1", icon: "ℹ️" }, warn: { bg: "#fffbeb", border: "#fde68a", color: "#92400e", icon: "⚠️" }, tip: { bg: "#f0fdf4", border: "#bbf7d0", color: "#166534", icon: "💡" } }[type];
  return (
    <div style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: 10, padding: "12px 16px", marginBottom: 16, display: "flex", gap: 10, alignItems: "flex-start" }}>
      <span style={{ flexShrink: 0, marginTop: 1 }}>{s.icon}</span>
      <div style={{ fontSize: 14, color: s.color, lineHeight: 1.6 }}>{children}</div>
    </div>
  );
}

export default function DocsContent() {
  const [active, setActive] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => { entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }); },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    sections.forEach(s => { const el = document.getElementById(s.id); if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, []);

  return (
    <div style={{ paddingTop: 56, minHeight: "100vh" }}>
      {/* Mobile section picker */}
      <div style={{ display: "none", padding: "12px 16px", borderBottom: "1px solid var(--border)", background: "white" }} className="docs-mobile-nav">
        <button onClick={() => setMobileMenuOpen(o => !o)}
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", background: "var(--bg-secondary)", border: "1.5px solid var(--border)", borderRadius: 10, padding: "10px 14px", cursor: "pointer", fontFamily: "inherit", fontSize: 14, fontWeight: 500, color: "var(--text)" }}>
          <span>📖 {sections.find(s => s.id === active)?.label || "Overview"}</span>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d={mobileMenuOpen ? "M4 10l4-4 4 4" : "M4 6l4 4 4-4"} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        {mobileMenuOpen && (
          <div style={{ marginTop: 8, background: "white", border: "1.5px solid var(--border)", borderRadius: 12, overflow: "hidden" }}>
            {sections.map(s => (
              <a key={s.id} href={`#${s.id}`} onClick={() => setMobileMenuOpen(false)}
                style={{ display: "block", padding: "10px 14px", fontSize: 14, color: active === s.id ? "#0f0f11" : "#6b6b7b", fontWeight: active === s.id ? 600 : 400, textDecoration: "none", background: active === s.id ? "var(--bg-secondary)" : "white", borderBottom: "1px solid var(--border)" }}>
                {s.label}
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="docs-layout">
        {/* Sidebar */}
        <aside className="docs-sidebar">
          <div style={{ padding: "0 16px" }}>
            <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#a0a0b0", marginBottom: 12 }}>Documentation</p>
            {sections.map(s => (
              <a key={s.id} href={`#${s.id}`} onClick={() => setActive(s.id)}
                style={{ display: "block", padding: "7px 12px", borderRadius: 8, fontSize: 13, fontWeight: active === s.id ? 600 : 400, color: active === s.id ? "#0f0f11" : "#6b6b7b", background: active === s.id ? "#f4f4f5" : "transparent", textDecoration: "none", marginBottom: 2, transition: "all 0.12s" }}>
                {s.label}
              </a>
            ))}
            <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid var(--border)" }}>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer"
                style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, color: "#6b6b7b", textDecoration: "none", padding: "6px 12px", borderRadius: 8, transition: "all 0.12s" }}
                onMouseOver={e => (e.currentTarget.style.background = "var(--bg-secondary)")}
                onMouseOut={e => (e.currentTarget.style.background = "transparent")}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" /></svg>
                GitHub
              </a>
            </div>
          </div>
        </aside>

        {/* Content */}
        <motion.article className="docs-content" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>

          {/* Header */}
          <div style={{ marginBottom: 36, paddingBottom: 28, borderBottom: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <div style={{ width: 26, height: 26, background: "#18181b", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="12" height="12" viewBox="0 0 14 14" fill="none"><path d="M2 7h10M7 2l5 5-5 5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#6b6b7b" }}>{APP_NAME} Docs</span>
            </div>
            <h1 style={{ fontSize: 30, fontWeight: 700, color: "#0f0f11", letterSpacing: "-0.03em", marginBottom: 8 }}>Documentation</h1>
            <p style={{ fontSize: 15, color: "#6b6b7b", lineHeight: 1.6 }}>Everything you need to set up, deploy, and use {APP_NAME}.</p>
          </div>

          <H2 id="overview">Overview</H2>
          <P>{APP_NAME} (Bring Your Own Bio) is an open-source link-in-bio platform. Users create a public page at <IC>byobio.app/username</IC> secured with a PIN — no account or email required.</P>
          <P>Built with Next.js 16, Firebase Firestore, Resend, Framer Motion, and @dnd-kit. Deploy to Vercel in minutes.</P>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, margin: "20px 0" }}>
            {[["Next.js 16", "App Router + API Routes"], ["Firebase", "Firestore only, no auth"], ["Resend", "Magic link emails"], ["Vercel", "Hosting + serverless"]].map(([name, desc]) => (
              <div key={name} style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: 10, padding: "12px 14px" }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: "#0f0f11", marginBottom: 3 }}>{name}</p>
                <p style={{ fontSize: 12, color: "#6b6b7b" }}>{desc}</p>
              </div>
            ))}
          </div>

          <H2 id="quickstart">Quick Start</H2>
          <H3>1. Clone and install</H3>
          <Code>{`git clone ${GITHUB_URL}\ncd lynkz\nnpm install`}</Code>
          <H3>2. Configure environment</H3>
          <Code>{`cp .env.example .env.local\n# Edit .env.local with your Firebase + Resend credentials`}</Code>
          <H3>3. Run locally</H3>
          <Code>{`npm run dev\n# Open http://localhost:3000`}</Code>

          <H2 id="firebase">Firebase Setup</H2>
          <H3>Create a project</H3>
          <P>Go to <a href="https://console.firebase.google.com" target="_blank" rel="noopener noreferrer" style={{ color: "#18181b", fontWeight: 500 }}>console.firebase.google.com</a> and create a new project.</P>
          <H3>Enable Firestore</H3>
          <P><strong>Build → Firestore Database → Create database</strong> → choose your region → Start in production mode.</P>
          <H3>Set Firestore rules</H3>
          <P>Go to <strong>Firestore → Rules</strong> and paste the contents of <IC>firestore.rules</IC> from the repo, then click Publish.</P>
          <Code>{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /pages/{username} {
      allow read: if true;
      allow write: if !('pinHash' in request.resource.data)
                   && !('email' in request.resource.data);
    }
    match /analytics/{username} {
      allow read: if false;
      allow write: if true;
    }
    match /analytics/{username}/daily/{day} {
      allow read: if false;
      allow write: if true;
    }
    match /lockouts/{id} { allow read, write: if false; }
    match /magic_tokens/{token} { allow read, write: if false; }
  }
}`}</Code>
          <H3>Get your web app config</H3>
          <P><strong>Project Settings → Your apps → Add app → Web</strong> — copy the config values into your <IC>.env.local</IC>.</P>
          <H3>Get service account key</H3>
          <P><strong>Project Settings → Service accounts → Generate new private key</strong> — download the JSON file and paste the entire contents as <IC>FIREBASE_SERVICE_ACCOUNT_KEY</IC>.</P>
          <Note type="warn">The service account key is sensitive. Never commit it. Only add it as a Vercel environment variable.</Note>

          <H2 id="resend">Resend (Email)</H2>
          <P>Resend is optional — only needed for magic link PIN recovery. The app works without it.</P>
          <Note type="warn">With Resend&apos;s free tier using <IC>onboarding@resend.dev</IC>, you can only send to the email registered on your Resend account. To send to any email, verify a custom domain at resend.com/domains and set <IC>RESEND_FROM_DOMAIN</IC>.</Note>
          <H3>Setup steps</H3>
          <P>1. Create a free account at <a href="https://resend.com" target="_blank" rel="noopener noreferrer" style={{ color: "#18181b", fontWeight: 500 }}>resend.com</a></P>
          <P>2. Get your API key from the Resend dashboard</P>
          <P>3. Add to Vercel: <IC>RESEND_API_KEY=re_xxxxxxxxxxxx</IC></P>
          <P>4. Optionally verify a domain and set <IC>RESEND_FROM_DOMAIN=yourdomain.com</IC></P>

          <H2 id="deploy">Deploy to Vercel</H2>
          <H3>Option A — GitHub import (recommended)</H3>
          <P>Push to GitHub → <a href="https://vercel.com" target="_blank" rel="noopener noreferrer" style={{ color: "#18181b", fontWeight: 500 }}>vercel.com</a> → New Project → Import → Add environment variables → Deploy.</P>
          <H3>Option B — Vercel CLI</H3>
          <Code>{`npm install -g vercel\nvercel`}</Code>
          <Note type="tip">After adding environment variables in Vercel, always redeploy for them to take effect.</Note>

          <H2 id="env-vars">Environment Variables</H2>
          <div style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden", margin: "16px 0", overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 500 }}>
              <thead>
                <tr style={{ borderBottom: "1.5px solid var(--border)" }}>
                  {["Variable", "Required", "Description"].map(h => <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b6b7b", letterSpacing: "0.04em" }}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {[
                  ["NEXT_PUBLIC_FIREBASE_API_KEY", "✅", "Firebase web config"],
                  ["NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN", "✅", "Firebase web config"],
                  ["NEXT_PUBLIC_FIREBASE_PROJECT_ID", "✅", "Firebase web config"],
                  ["NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET", "✅", "Firebase web config"],
                  ["NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID", "✅", "Firebase web config"],
                  ["NEXT_PUBLIC_FIREBASE_APP_ID", "✅", "Firebase web config"],
                  ["FIREBASE_SERVICE_ACCOUNT_KEY", "✅", "Full JSON from service account"],
                  ["RESEND_API_KEY", "Optional", "For magic link emails"],
                  ["RESEND_FROM_DOMAIN", "Optional", "Custom sender domain"],
                  ["NEXT_PUBLIC_APP_URL", "Recommended", "Your production URL"],
                  ["NEXT_PUBLIC_APP_NAME", "Optional", "Defaults to BYObio"],
                ].map(([key, req, desc]) => (
                  <tr key={String(key)} style={{ borderBottom: "1px solid var(--border)", background: "white" }}>
                    <td style={{ padding: "9px 14px" }}><code style={{ fontSize: 12, fontFamily: "ui-monospace, monospace", color: "#0f0f11" }}>{String(key)}</code></td>
                    <td style={{ padding: "9px 14px", fontSize: 13, color: req === "✅" ? "#dc2626" : "#a0a0b0", fontWeight: 500 }}>{String(req)}</td>
                    <td style={{ padding: "9px 14px", fontSize: 13, color: "#6b6b7b" }}>{String(desc)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <H2 id="features">Features</H2>
          {[
            ["PIN authentication", "SHA-256 hashed with salt. 3-attempt lockout per IP, 24-hour ban stored in Firestore."],
            ["Magic link recovery", "Single-use token, 15-minute expiry. Sent via Resend to a recovery email set in the dashboard."],
            ["Analytics", "Page views + link clicks tracked server-side. Traffic sources, devices, browsers, daily chart for 7/14/30 days."],
            ["Themes", "8 color themes, 3 button styles, 5 background animations (Static, Gradient, Bubbles, Mesh, Wave)."],
            ["Link scheduling", "Per-link start/end datetimes. Links outside their window are hidden automatically on the public page."],
            ["Drag to reorder", "dnd-kit based, works on mouse and touch. New order saves automatically."],
            ["Export", "JSON (structured data), CSV (spreadsheet), HTML (standalone self-hostable page)."],
            ["Custom favicon", "Per-page favicon via direct URL. Applied client-side via document.head injection."],
            ["Hide branding", "Toggle to remove the Made with BYObio footer on your public page."],
            ["Social icon detection", "YouTube, Instagram, Twitter/X, TikTok, GitHub, LinkedIn, Spotify, Discord, Twitch, Patreon."],
          ].map(([title, desc]) => (
            <div key={String(title)} style={{ marginBottom: 16, padding: "14px 16px", background: "var(--bg-secondary)", borderRadius: 12, border: "1px solid var(--border)" }}>
              <p style={{ fontSize: 14, fontWeight: 600, color: "#0f0f11", marginBottom: 4 }}>{String(title)}</p>
              <p style={{ fontSize: 13, color: "#6b6b7b", lineHeight: 1.65 }}>{String(desc)}</p>
            </div>
          ))}

          <H2 id="security">Security</H2>
          <H3>Server-side only</H3>
          <P>All PIN logic, IP lockout, magic token generation/validation, and email sending run in Vercel serverless functions. <IC>FIREBASE_SERVICE_ACCOUNT_KEY</IC> and <IC>RESEND_API_KEY</IC> never reach the browser.</P>
          <H3>Client-side</H3>
          <P>The Firebase client SDK runs in the browser for dashboard reads/writes. The <IC>NEXT_PUBLIC_FIREBASE_*</IC> variables are intentionally public — security comes from Firestore rules, not key secrecy.</P>
          <H3>Sensitive field stripping</H3>
          <P><IC>pinHash</IC>, <IC>email</IC>, <IC>updatedAt</IC>, and <IC>createdAt</IC> are deleted in <IC>lib/firebase-admin.ts</IC> before any data reaches a client component. Firestore rules also block clients from writing these fields.</P>
          <Note type="tip">Run <IC>firebase deploy --only firestore:rules</IC> to push rules via CLI, or paste manually in the Firebase console.</Note>

          <H2 id="faq">FAQ</H2>
          {[
            ["What if I forget my PIN?", "If you've set a recovery email in Settings → PIN recovery email, use 'Forgot PIN?' on the login screen for a magic link. Without a recovery email, there's no recovery — write your PIN down."],
            ["Can I change my username?", "Not yet. The username is the Firestore document ID. Create a new page and re-add your links."],
            ["Is my data private?", "Page content (title, bio, links, theme) is publicly readable. Your PIN hash and recovery email are never exposed to clients."],
            ["Can I self-host?", "Yes. Replace Firebase with any Firestore-compatible DB, Resend with any email provider, and Vercel with any Node.js host."],
            ["Why does the magic link fail?", "With Resend's free tier, you can only send to your own Resend account email. Verify a domain at resend.com/domains to send to any address."],
            ["How do I add a custom domain?", "Not built-in. Point a custom domain to your Vercel deployment and all pages work at your domain automatically."],
          ].map(([q, a]) => (
            <div key={String(q)} style={{ marginBottom: 20, paddingBottom: 20, borderBottom: "1px solid var(--border)" }}>
              <p style={{ fontSize: 15, fontWeight: 600, color: "#0f0f11", marginBottom: 8 }}>{String(q)}</p>
              <p style={{ fontSize: 14, color: "#6b6b7b", lineHeight: 1.75 }}>{String(a)}</p>
            </div>
          ))}

          {/* Footer CTA */}
          <div style={{ marginTop: 48, padding: "20px 24px", background: "var(--bg-secondary)", borderRadius: 14, border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, color: "#0f0f11", marginBottom: 2 }}>Something missing?</p>
              <p style={{ fontSize: 13, color: "#6b6b7b" }}>Open an issue or PR on GitHub.</p>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <a href={`${GITHUB_URL}/issues`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ fontSize: 13 }}>Open issue</a>
              <Link href="/dashboard" className="btn btn-primary" style={{ fontSize: 13 }}>Create your page →</Link>
            </div>
          </div>

        </motion.article>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .docs-mobile-nav { display: block !important; }
        }
      `}</style>
    </div>
  );
}
