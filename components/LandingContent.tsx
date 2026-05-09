"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Lynkz";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5, delay, ease: "easeOut" as const },
});

const FEATURES = [
  {
    icon: "⚡",
    title: "Live in 60 seconds",
    desc: "No account, no email, no credit card. Pick a username, add your links, share. That's it.",
  },
  {
    icon: "🔒",
    title: "PIN protected",
    desc: "Your page is secured with a PIN only you know. Plus magic link recovery if you forget it.",
  },
  {
    icon: "🎨",
    title: "8 beautiful themes",
    desc: "Clean, Noir, Rose, Sky, Sage, Violet, Peach, Slate — with gradient and animated backgrounds.",
  },
  {
    icon: "📊",
    title: "Real analytics",
    desc: "See page views, link clicks, traffic sources, devices, and browsers. No third-party trackers.",
  },
  {
    icon: "⏰",
    title: "Link scheduling",
    desc: "Set a start and end date for any link. Perfect for limited-time offers and seasonal content.",
  },
  {
    icon: "🌐",
    title: "Social icon detection",
    desc: "Paste a YouTube, Instagram, Twitter, TikTok, GitHub or Spotify URL and the icon appears automatically.",
  },
  {
    icon: "📱",
    title: "Mobile-first",
    desc: "Every page looks perfect on phones. That's where 90% of your visitors will be.",
  },
  {
    icon: "📤",
    title: "Export your data",
    desc: "Download your links as JSON, CSV, or a standalone HTML page anytime. Your data is yours.",
  },
];

const STEPS = [
  { num: "01", title: "Pick a username", desc: "Choose something memorable. Your page will live at lynkz.app/yourname." },
  { num: "02", title: "Set your PIN", desc: "A 4-6 digit PIN protects your page. No password managers needed." },
  { num: "03", title: "Add your links", desc: "Paste any URL. Social platforms are detected and branded automatically." },
  { num: "04", title: "Share everywhere", desc: "Put lynkz.app/yourname in your Instagram bio, Twitter, YouTube — anywhere." },
];

const DEMO_LINKS = [
  { title: "YouTube Channel", platform: "YouTube", color: "#FF0000", bg: "#fff1f1" },
  { title: "Twitter / X", platform: "Twitter/X", color: "#000000", bg: "#f4f4f5" },
  { title: "My Portfolio", platform: null, color: "#7c3aed", bg: "#f5f3ff" },
  { title: "Newsletter", platform: null, color: "#ea580c", bg: "#fff7ed" },
  { title: "GitHub", platform: "GitHub", color: "#181717", bg: "#f4f4f5" },
];

function PhoneMockup() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32, rotate: -2 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: "easeOut" as const }}
      style={{ width: 260, flexShrink: 0 }}
    >
      <div style={{ background: "#0f0f11", borderRadius: 40, padding: 3, boxShadow: "0 32px 80px rgba(0,0,0,0.2), 0 8px 24px rgba(0,0,0,0.1)" }}>
        <div style={{ background: "#f7f7f8", borderRadius: 37, overflow: "hidden", minHeight: 520, position: "relative" }}>
          {/* Notch */}
          <div style={{ position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)", width: 72, height: 22, background: "#0f0f11", borderRadius: 11, zIndex: 10 }} />
          
          <div style={{ padding: "50px 18px 24px", display: "flex", flexDirection: "column", alignItems: "center" }}>
            {/* Avatar */}
            <div style={{ width: 60, height: 60, borderRadius: "50%", background: "linear-gradient(135deg, #667eea, #764ba2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, marginBottom: 10, boxShadow: "0 4px 16px rgba(118,75,162,0.3)" }}>✨</div>
            <p style={{ fontWeight: 700, fontSize: 14, color: "#0f0f11", marginBottom: 2 }}>@yourname</p>
            <p style={{ fontSize: 11, color: "#6b6b7b", marginBottom: 18, textAlign: "center" }}>Creator · Developer · Human</p>

            <div style={{ display: "flex", flexDirection: "column", gap: 7, width: "100%" }}>
              {DEMO_LINKS.map((link, i) => (
                <motion.div
                  key={link.title}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.07, duration: 0.35 }}
                  style={{ background: link.bg, border: "1.5px solid rgba(0,0,0,0.06)", borderRadius: 11, padding: "9px 12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <div style={{ width: 7, height: 7, borderRadius: "50%", background: link.color, flexShrink: 0 }} />
                    <span style={{ fontSize: 11, fontWeight: 500, color: "#0f0f11" }}>{link.title}</span>
                  </div>
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5h6M5 2l3 3-3 3" stroke="#a0a0b0" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </motion.div>
              ))}
            </div>
            <p style={{ fontSize: 10, color: "#a0a0b0", marginTop: 16 }}>Made with {APP_NAME}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function LandingContent() {
  const [username, setUsername] = useState("");
  const router = useRouter();

  const handleClaim = () => {
    const un = username.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (un) router.push(`/dashboard?u=${un}`);
    else router.push("/dashboard");
  };

  return (
    <main>
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "80px 24px 60px", position: "relative", overflow: "hidden", background: "#fff" }}>
        {/* Dot grid */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle, #e4e4e7 1px, transparent 1px)", backgroundSize: "28px 28px", opacity: 0.5, pointerEvents: "none" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(255,255,255,0) 0%, white 70%)", pointerEvents: "none" }} />

        <div style={{ position: "relative", zIndex: 1, maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr auto", gap: 60, alignItems: "center" }}>
          {/* Left */}
          <div style={{ maxWidth: 580 }}>
            <motion.div {...fadeUp(0)}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#f4f4f5", border: "1px solid #e4e4e7", borderRadius: 999, padding: "5px 12px", fontSize: 12, fontWeight: 500, color: "#6b6b7b", marginBottom: 24 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", display: "inline-block" }} />
                Free · No account needed · Open source
              </div>
            </motion.div>

            <motion.h1 {...fadeUp(0.06)} style={{ fontSize: "clamp(38px, 6vw, 68px)", fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1.05, color: "#0f0f11", marginBottom: 20 }}>
              One link for<br />
              <span style={{ color: "#a0a0b0" }}>everything you make.</span>
            </motion.h1>

            <motion.p {...fadeUp(0.12)} style={{ fontSize: 18, color: "#6b6b7b", lineHeight: 1.6, marginBottom: 32, maxWidth: 460 }}>
              {APP_NAME} gives you a single, beautiful page for all your links. Share it everywhere. No signup, no subscription, no friction.
            </motion.p>

            {/* Username claim input */}
            <motion.div {...fadeUp(0.18)} style={{ display: "flex", gap: 8, maxWidth: 440 }}>
              <div style={{ flex: 1, position: "relative" }}>
                <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: "#a0a0b0", pointerEvents: "none", userSelect: "none" }}>
                  lynkz.app/
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ""))}
                  onKeyDown={(e) => e.key === "Enter" && handleClaim()}
                  placeholder="yourname"
                  className="input-field"
                  style={{ paddingLeft: 88, fontSize: 15, height: 48 }}
                />
              </div>
              <button onClick={handleClaim} className="btn btn-primary" style={{ fontSize: 15, padding: "0 22px", height: 48, borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.12)", flexShrink: 0 }}>
                Claim →
              </button>
            </motion.div>

            <motion.p {...fadeUp(0.22)} style={{ fontSize: 13, color: "#a0a0b0", marginTop: 12 }}>
              No signup · Just pick a username and go
            </motion.p>
          </div>

          {/* Right — phone mockup */}
          <div style={{ display: "flex", justifyContent: "center" }}>
            <PhoneMockup />
          </div>
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────────────────────── */}
      <section style={{ padding: "80px 24px", background: "#f7f7f8", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <motion.div {...fadeUp(0)} style={{ textAlign: "center", marginBottom: 56 }}>
            <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#a0a0b0", marginBottom: 10 }}>How it works</p>
            <h2 style={{ fontSize: "clamp(26px, 4vw, 42px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#0f0f11" }}>
              Up and running in under a minute
            </h2>
          </motion.div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 24 }}>
            {STEPS.map((step, i) => (
              <motion.div key={step.num} {...fadeUp(i * 0.07)} style={{ position: "relative" }}>
                {i < STEPS.length - 1 && (
                  <div style={{ position: "absolute", top: 20, left: "calc(100% - 12px)", width: 24, height: 1, background: "#e4e4e7", zIndex: 1 }} className="hidden-mobile" />
                )}
                <div style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: 16, padding: 24 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#a0a0b0", letterSpacing: "0.05em", marginBottom: 12 }}>{step.num}</div>
                  <h3 style={{ fontSize: 16, fontWeight: 600, color: "#0f0f11", marginBottom: 8 }}>{step.title}</h3>
                  <p style={{ fontSize: 14, color: "#6b6b7b", lineHeight: 1.6 }}>{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────────────── */}
      <section style={{ padding: "80px 24px", background: "#fff" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <motion.div {...fadeUp(0)} style={{ textAlign: "center", marginBottom: 56 }}>
            <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#a0a0b0", marginBottom: 10 }}>Features</p>
            <h2 style={{ fontSize: "clamp(26px, 4vw, 42px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#0f0f11" }}>
              Everything you need,<br />
              <span style={{ color: "#a0a0b0" }}>nothing you don&apos;t</span>
            </h2>
          </motion.div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
            {FEATURES.map((f, i) => (
              <motion.div key={f.title} {...fadeUp(i * 0.05)}
                style={{ background: "#f7f7f8", border: "1.5px solid var(--border)", borderRadius: 16, padding: 22 }}
              >
                <div style={{ fontSize: 22, marginBottom: 10 }}>{f.icon}</div>
                <h3 style={{ fontSize: 14, fontWeight: 600, color: "#0f0f11", marginBottom: 6 }}>{f.title}</h3>
                <p style={{ fontSize: 13, color: "#6b6b7b", lineHeight: 1.6 }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Comparison ────────────────────────────────────────────────────── */}
      <section style={{ padding: "80px 24px", background: "#f7f7f8", borderTop: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <motion.div {...fadeUp(0)} style={{ textAlign: "center", marginBottom: 48 }}>
            <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#a0a0b0", marginBottom: 10 }}>Why {APP_NAME}?</p>
            <h2 style={{ fontSize: "clamp(26px, 4vw, 42px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#0f0f11" }}>
              Simple beats complex
            </h2>
          </motion.div>

          <motion.div {...fadeUp(0.1)} style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1.5px solid var(--border)" }}>
                  <th style={{ padding: "14px 20px", textAlign: "left", fontSize: 13, fontWeight: 600, color: "#6b6b7b" }}>Feature</th>
                  <th style={{ padding: "14px 20px", textAlign: "center", fontSize: 13, fontWeight: 700, color: "#0f0f11" }}>{APP_NAME}</th>
                  <th style={{ padding: "14px 20px", textAlign: "center", fontSize: 13, fontWeight: 600, color: "#6b6b7b" }}>Others</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["No account needed", true, false],
                  ["Open source", true, false],
                  ["PIN-based security", true, false],
                  ["Built-in analytics", true, "paid"],
                  ["Link scheduling", true, "paid"],
                  ["Hide branding", true, "paid"],
                  ["Export your data", true, false],
                  ["Custom favicon", true, "paid"],
                ].map(([feature, ours, theirs], i) => (
                  <tr key={String(feature)} style={{ borderBottom: i < 7 ? "1px solid var(--border)" : "none", background: i % 2 === 0 ? "transparent" : "#fafafa" }}>
                    <td style={{ padding: "12px 20px", fontSize: 14, color: "#0f0f11" }}>{String(feature)}</td>
                    <td style={{ padding: "12px 20px", textAlign: "center" }}>
                      {ours === true ? <span style={{ color: "#16a34a", fontSize: 16 }}>✓</span> : <span style={{ color: "#dc2626", fontSize: 16 }}>✗</span>}
                    </td>
                    <td style={{ padding: "12px 20px", textAlign: "center" }}>
                      {theirs === true ? <span style={{ color: "#16a34a", fontSize: 16 }}>✓</span>
                        : theirs === "paid" ? <span style={{ fontSize: 11, background: "#fef9c3", color: "#a16207", padding: "2px 8px", borderRadius: 999, fontWeight: 500 }}>Paid</span>
                        : <span style={{ color: "#dc2626", fontSize: 16 }}>✗</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────────── */}
      <section style={{ padding: "100px 24px", background: "#fff", borderTop: "1px solid var(--border)" }}>
        <motion.div {...fadeUp(0)} style={{ maxWidth: 540, margin: "0 auto", textAlign: "center" }}>
          <h2 style={{ fontSize: "clamp(28px, 5vw, 52px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#0f0f11", marginBottom: 16, lineHeight: 1.1 }}>
            Your page is one click away
          </h2>
          <p style={{ fontSize: 16, color: "#6b6b7b", marginBottom: 36, lineHeight: 1.6 }}>
            No forms to fill out. No email to verify. Just pick a username and start sharing.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/dashboard" className="btn btn-primary" style={{ fontSize: 15, padding: "13px 28px", borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.12)" }}>
              Create your free page →
            </Link>
            <Link href="/docs" className="btn btn-secondary" style={{ fontSize: 15, padding: "13px 28px", borderRadius: 12 }}>
              Read the docs
            </Link>
          </div>
          <p style={{ fontSize: 13, color: "#a0a0b0", marginTop: 16 }}>Free forever · Open source · No account needed</p>
        </motion.div>
      </section>
    </main>
  );
}
