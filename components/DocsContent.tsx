"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

const APP_NAME = "Lynkz";
const GITHUB_URL = "https://github.com/harshilarora250/lynkz";
const DOCS_URL = `${GITHUB_URL}/blob/main/DOCUMENTATION.md`;

const sections = [
  { id: "overview", label: "Overview" },
  { id: "quickstart", label: "Quick Start" },
  { id: "firebase", label: "Firebase Setup" },
  { id: "resend", label: "Resend (Email)" },
  { id: "deploy", label: "Deploy to Vercel" },
  { id: "features", label: "Features" },
  { id: "security", label: "Security" },
  { id: "faq", label: "FAQ" },
];

function Code({ children }: { children: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div style={{ position: "relative", margin: "12px 0" }}>
      <pre style={{ background: "#0f0f11", color: "#e4e4e7", borderRadius: 12, padding: "16px 20px", fontSize: 13, lineHeight: 1.7, overflowX: "auto", fontFamily: "ui-monospace, monospace" }}>
        {children}
      </pre>
      <button
        onClick={() => { navigator.clipboard.writeText(children); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
        style={{ position: "absolute", top: 10, right: 10, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", color: "#a0a0b0", borderRadius: 6, padding: "4px 10px", fontSize: 11, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}
      >
        {copied ? "Copied!" : "Copy"}
      </button>
    </div>
  );
}

function InlineCode({ children }: { children: string }) {
  return <code style={{ background: "#f4f4f5", border: "1px solid #e4e4e7", borderRadius: 5, padding: "2px 6px", fontSize: "0.9em", fontFamily: "ui-monospace, monospace" }}>{children}</code>;
}

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} style={{ fontSize: 22, fontWeight: 700, color: "#0f0f11", marginTop: 48, marginBottom: 16, letterSpacing: "-0.02em", scrollMarginTop: 80 }}>
      {children}
    </h2>
  );
}

function H3({ children }: { children: React.ReactNode }) {
  return <h3 style={{ fontSize: 16, fontWeight: 600, color: "#0f0f11", marginTop: 28, marginBottom: 10 }}>{children}</h3>;
}

function P({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 15, color: "#4b4b5b", lineHeight: 1.75, marginBottom: 14 }}>{children}</p>;
}

function Note({ children, type = "info" }: { children: React.ReactNode; type?: "info" | "warn" | "tip" }) {
  const styles = {
    info: { bg: "#f0f9ff", border: "#bae6fd", color: "#0369a1", icon: "ℹ️" },
    warn: { bg: "#fffbeb", border: "#fde68a", color: "#92400e", icon: "⚠️" },
    tip: { bg: "#f0fdf4", border: "#bbf7d0", color: "#166534", icon: "💡" },
  }[type];
  return (
    <div style={{ background: styles.bg, border: `1px solid ${styles.border}`, borderRadius: 10, padding: "12px 16px", marginBottom: 16, display: "flex", gap: 10 }}>
      <span style={{ flexShrink: 0 }}>{styles.icon}</span>
      <div style={{ fontSize: 14, color: styles.color, lineHeight: 1.6 }}>{children}</div>
    </div>
  );
}

export default function DocsContent() {
  const [activeSection, setActiveSection] = useState("overview");

  return (
    <div style={{ minHeight: "100vh", background: "#fff", paddingTop: 56 }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "220px 1fr", gap: 0, minHeight: "calc(100vh - 56px)" }}>
        
        {/* Sidebar */}
        <aside style={{ borderRight: "1px solid var(--border)", padding: "32px 0", position: "sticky", top: 56, height: "calc(100vh - 56px)", overflowY: "auto" }}>
          <div style={{ padding: "0 20px" }}>
            <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#a0a0b0", marginBottom: 12 }}>Documentation</p>
            {sections.map(s => (
              <a key={s.id} href={`#${s.id}`} onClick={() => setActiveSection(s.id)}
                style={{ display: "block", padding: "7px 12px", borderRadius: 8, fontSize: 14, fontWeight: activeSection === s.id ? 600 : 400, color: activeSection === s.id ? "#0f0f11" : "#6b6b7b", background: activeSection === s.id ? "#f4f4f5" : "transparent", textDecoration: "none", marginBottom: 2, transition: "all 0.15s" }}>
                {s.label}
              </a>
            ))}
            <div style={{ marginTop: 24, paddingTop: 24, borderTop: "1px solid var(--border)" }}>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer"
                style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, color: "#6b6b7b", textDecoration: "none", padding: "6px 12px", borderRadius: 8 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
                View on GitHub
              </a>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <article style={{ padding: "40px 48px 80px", maxWidth: 720 }}>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>

            {/* Header */}
            <div style={{ marginBottom: 40, paddingBottom: 32, borderBottom: "1px solid var(--border)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <div style={{ width: 28, height: 28, background: "#18181b", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7h10M7 2l5 5-5 5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#6b6b7b" }}>{APP_NAME} Docs</span>
              </div>
              <h1 style={{ fontSize: 32, fontWeight: 700, color: "#0f0f11", letterSpacing: "-0.03em", marginBottom: 10 }}>Documentation</h1>
              <p style={{ fontSize: 16, color: "#6b6b7b", lineHeight: 1.6 }}>Everything you need to set up, deploy, and use {APP_NAME}.</p>
            </div>

            {/* Overview */}
            <H2 id="overview">Overview</H2>
            <P>{APP_NAME} is an open-source link-in-bio platform. Users create a public page at <InlineCode>lynkz.app/username</InlineCode> with all their links. Pages are secured with a PIN — no account or email required.</P>
            <P>Built with Next.js 16 (App Router), Tailwind CSS, Framer Motion, and Firebase Firestore. Deployable to Vercel in minutes.</P>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, margin: "20px 0" }}>
              {[["Next.js 16", "App Router + API Routes"], ["Firebase", "Firestore only, no auth"], ["Resend", "Magic link emails"], ["Vercel", "Hosting + serverless"]].map(([name, desc]) => (
                <div key={name} style={{ background: "#f7f7f8", border: "1px solid var(--border)", borderRadius: 10, padding: "14px 16px" }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: "#0f0f11", marginBottom: 2 }}>{name}</p>
                  <p style={{ fontSize: 12, color: "#6b6b7b" }}>{desc}</p>
                </div>
              ))}
            </div>

            {/* Quick Start */}
            <H2 id="quickstart">Quick Start</H2>
            <H3>1. Clone and install</H3>
            <Code>{`git clone ${GITHUB_URL}
cd lynkz
npm install`}</Code>

            <H3>2. Configure environment variables</H3>
            <Code>{`cp .env.example .env.local`}</Code>
            <P>Edit <InlineCode>.env.local</InlineCode> with your values:</P>
            <Code>{`NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}
RESEND_API_KEY=re_xxxxxxxxxxxx
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
NEXT_PUBLIC_APP_NAME=Lynkz`}</Code>

            <H3>3. Run locally</H3>
            <Code>{`npm run dev`}</Code>
            <P>Open <InlineCode>http://localhost:3000</InlineCode> in your browser.</P>

            {/* Firebase */}
            <H2 id="firebase">Firebase Setup</H2>
            <H3>Create a project</H3>
            <P>Go to <a href="https://console.firebase.google.com" target="_blank" rel="noopener noreferrer" style={{ color: "#18181b", fontWeight: 500 }}>console.firebase.google.com</a> and create a new project.</P>

            <H3>Enable Firestore</H3>
            <P>In the Firebase console: <strong>Build → Firestore Database → Create database</strong>. Choose your preferred region. Start in production mode.</P>

            <H3>Set Firestore rules</H3>
            <P>Go to <strong>Firestore → Rules</strong> and paste the contents of <InlineCode>firestore.rules</InlineCode> from the repo:</P>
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
    match /lockouts/{id} {
      allow read, write: if false;
    }
    match /magic_tokens/{token} {
      allow read, write: if false;
    }
  }
}`}</Code>

            <H3>Get your web app config</H3>
            <P>Go to <strong>Project Settings → Your apps → Add app → Web</strong>. Copy the config object values into your <InlineCode>.env.local</InlineCode>.</P>

            <H3>Get your service account key</H3>
            <P>Go to <strong>Project Settings → Service accounts → Generate new private key</strong>. Download the JSON file. Copy the entire contents (the whole JSON object) and paste it as the value of <InlineCode>FIREBASE_SERVICE_ACCOUNT_KEY</InlineCode> in Vercel.</P>
            <Note type="warn">The service account key is sensitive. Never commit it to Git. Only add it as a Vercel environment variable.</Note>

            {/* Resend */}
            <H2 id="resend">Resend (Email)</H2>
            <P>Resend is used for PIN recovery magic links. It&apos;s optional — the app works without it, but users won&apos;t be able to recover forgotten PINs.</P>

            <H3>Free tier limitation</H3>
            <Note type="warn">With Resend&apos;s free tier using <InlineCode>onboarding@resend.dev</InlineCode> as the sender, you can only send emails to the email address that owns your Resend account. To send to any email, verify a custom domain.</Note>

            <H3>Setup</H3>
            <P>1. Create a free account at <a href="https://resend.com" target="_blank" rel="noopener noreferrer" style={{ color: "#18181b", fontWeight: 500 }}>resend.com</a></P>
            <P>2. Get your API key from the dashboard</P>
            <P>3. Add to Vercel: <InlineCode>RESEND_API_KEY=re_xxxxxxxxxxxx</InlineCode></P>
            <P>4. Optionally verify a domain and set <InlineCode>RESEND_FROM_DOMAIN=yourdomain.com</InlineCode> to send to any email address</P>

            {/* Deploy */}
            <H2 id="deploy">Deploy to Vercel</H2>
            <H3>Option A — GitHub import (recommended)</H3>
            <P>1. Push your code to GitHub</P>
            <P>2. Go to <a href="https://vercel.com" target="_blank" rel="noopener noreferrer" style={{ color: "#18181b", fontWeight: 500 }}>vercel.com</a> → New Project → Import from GitHub</P>
            <P>3. Add all environment variables in <strong>Settings → Environment Variables</strong></P>
            <P>4. Deploy</P>

            <H3>Option B — Vercel CLI</H3>
            <Code>{`npm install -g vercel
vercel`}</Code>

            <H3>Required environment variables</H3>
            <div style={{ background: "#f7f7f8", border: "1px solid var(--border)", borderRadius: 10, overflow: "hidden", margin: "12px 0" }}>
              {[
                ["NEXT_PUBLIC_FIREBASE_API_KEY", "Required", "Firebase web app config"],
                ["NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN", "Required", "Firebase web app config"],
                ["NEXT_PUBLIC_FIREBASE_PROJECT_ID", "Required", "Firebase web app config"],
                ["NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET", "Required", "Firebase web app config"],
                ["NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID", "Required", "Firebase web app config"],
                ["NEXT_PUBLIC_FIREBASE_APP_ID", "Required", "Firebase web app config"],
                ["FIREBASE_SERVICE_ACCOUNT_KEY", "Required", "Full JSON from service account"],
                ["RESEND_API_KEY", "Optional", "For magic link emails"],
                ["RESEND_FROM_DOMAIN", "Optional", "Custom sender domain"],
                ["NEXT_PUBLIC_APP_URL", "Recommended", "Your Vercel URL"],
                ["NEXT_PUBLIC_APP_NAME", "Optional", "Defaults to Lynkz"],
              ].map(([key, req, desc]) => (
                <div key={String(key)} style={{ display: "grid", gridTemplateColumns: "2fr 80px 2fr", gap: 12, padding: "10px 16px", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                  <code style={{ fontFamily: "ui-monospace, monospace", color: "#0f0f11" }}>{String(key)}</code>
                  <span style={{ color: req === "Required" ? "#dc2626" : "#a0a0b0", fontWeight: 500 }}>{String(req)}</span>
                  <span style={{ color: "#6b6b7b" }}>{String(desc)}</span>
                </div>
              ))}
            </div>

            {/* Features */}
            <H2 id="features">Features</H2>

            <H3>PIN authentication</H3>
            <P>Each page is protected by a 4-6 digit PIN hashed with SHA-256 + salt. The raw PIN never touches Firestore. Wrong PIN attempts are tracked per IP address — 3 failures locks the IP out for 24 hours.</P>

            <H3>Magic link recovery</H3>
            <P>Users can add a recovery email in their Profile tab. If they forget their PIN, they can request a magic link sent to that email. The link is single-use and expires in 15 minutes.</P>

            <H3>Analytics</H3>
            <P>Every page view and link click is tracked server-side. The Analytics tab shows total views, clicks, click rate, traffic sources, devices, browsers, OS breakdown, and a daily chart for 7/14/30 days.</P>

            <H3>Themes</H3>
            <P>8 built-in color themes: Clean, Noir, Rose, Sky, Sage, Violet, Peach, Slate. 3 button styles: Rounded, Pill, Sharp. 5 background animations: Static, Gradient, Bubbles, Mesh, Wave.</P>

            <H3>Link scheduling</H3>
            <P>Each link can have a <InlineCode>scheduledStart</InlineCode> and <InlineCode>scheduledEnd</InlineCode> datetime. Links outside their schedule are hidden from the public page automatically.</P>

            <H3>Export</H3>
            <P>Links can be exported as JSON (structured data), CSV (spreadsheet-compatible), or HTML (standalone page). Accessible from the Links tab in the dashboard.</P>

            {/* Security */}
            <H2 id="security">Security</H2>

            <H3>What&apos;s server-side only</H3>
            <P>All PIN logic runs in Vercel serverless functions (<InlineCode>app/api/</InlineCode>). The Firebase Admin SDK, service account key, and Resend API key never reach the browser.</P>

            <H3>What&apos;s client-side</H3>
            <P>The Firebase client SDK runs in the browser for dashboard reads/writes. The <InlineCode>NEXT_PUBLIC_FIREBASE_*</InlineCode> variables are intentionally public — security comes from Firestore rules, not key secrecy.</P>

            <H3>Sensitive fields</H3>
            <P><InlineCode>pinHash</InlineCode>, <InlineCode>email</InlineCode>, and billing fields are stripped in <InlineCode>lib/firebase-admin.ts</InlineCode> before data is passed to any client component. Firestore rules also block clients from writing these fields directly.</P>

            <Note type="tip">Run <InlineCode>firebase deploy --only firestore:rules</InlineCode> to push the rules file, or paste them manually in the Firebase console.</Note>

            {/* FAQ */}
            <H2 id="faq">FAQ</H2>

            {[
              ["What if someone guesses my username and tries to edit my page?", "They'd need your PIN. 3 wrong attempts locks their IP for 24 hours. The PIN is hashed — even if someone read your Firestore database, they couldn't recover it."],
              ["Can I change my username?", "Not currently — the username is the Firestore document ID. You'd need to create a new page and re-add your links."],
              ["What happens if I forget my PIN?", "If you've set a recovery email in your Profile tab, you can use the Forgot PIN flow to get a magic link. Without a recovery email, there's currently no recovery path — write your PIN down somewhere safe."],
              ["Is my data private?", "Page content (title, bio, links, theme) is publicly readable — that's how the public page works. Your PIN hash and recovery email are never exposed to the client. Analytics data is only accessible server-side."],
              ["Can I self-host this?", "Yes. The only external services are Firebase (can be replaced with any Firestore-compatible DB), Resend (optional, only for magic links), and Vercel (can deploy to any Node.js host)."],
              ["How do I add custom domains?", "Not built-in yet. You can point a custom domain to your Vercel deployment and all pages will work at your domain automatically."],
            ].map(([q, a]) => (
              <div key={String(q)} style={{ marginBottom: 20, paddingBottom: 20, borderBottom: "1px solid var(--border)" }}>
                <p style={{ fontSize: 15, fontWeight: 600, color: "#0f0f11", marginBottom: 8 }}>{String(q)}</p>
                <p style={{ fontSize: 14, color: "#6b6b7b", lineHeight: 1.7 }}>{String(a)}</p>
              </div>
            ))}

            {/* Footer links */}
            <div style={{ marginTop: 48, padding: "20px 24px", background: "#f7f7f8", borderRadius: 14, border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <div>
                <p style={{ fontSize: 13, fontWeight: 600, color: "#0f0f11", marginBottom: 2 }}>Something missing?</p>
                <p style={{ fontSize: 13, color: "#6b6b7b" }}>Open an issue or PR on GitHub.</p>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <a href={`${GITHUB_URL}/issues`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ fontSize: 13 }}>Open issue</a>
                <Link href="/dashboard" className="btn btn-primary" style={{ fontSize: 13 }}>Create your page →</Link>
              </div>
            </div>

          </motion.div>
        </article>
      </div>
    </div>
  );
}
