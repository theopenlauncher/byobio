"use client";

import { useState, useRef, useEffect } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "BYObio";

// ── Animation helpers ─────────────────────────────────────────────────────────
function FadeUp({ children, delay = 0, className = "", style }: { children: React.ReactNode; delay?: number; className?: string; style?: React.CSSProperties }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div ref={ref} className={className}
      style={style}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

function FadeIn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  return (
    <motion.div ref={ref}
      initial={{ opacity: 0 }}
      animate={inView ? { opacity: 1 } : {}}
      transition={{ duration: 0.6, delay }}
    >
      {children}
    </motion.div>
  );
}

// ── Animated phone mockup ─────────────────────────────────────────────────────
const DEMO_LINKS = [
  { title: "YouTube Channel", color: "#FF0000", bg: "#fff1f1" },
  { title: "Twitter / X", color: "#000000", bg: "#f4f4f5" },
  { title: "My Portfolio", color: "#7c3aed", bg: "#f5f3ff" },
  { title: "Newsletter", color: "#ea580c", bg: "#fff7ed" },
  { title: "GitHub", color: "#181717", bg: "#f4f4f5" },
];

function PhoneMockup() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotate: 3 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      style={{ width: 240, flexShrink: 0 }}
    >
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <div style={{ background: "#0f0f11", borderRadius: 36, padding: "3px", boxShadow: "0 40px 80px rgba(0,0,0,0.22), 0 10px 30px rgba(0,0,0,0.12), 0 0 0 1px rgba(255,255,255,0.08)" }}>
          <div style={{ background: "#f7f7f8", borderRadius: 33, overflow: "hidden", minHeight: 480, position: "relative" }}>
            {/* Notch */}
            <div style={{ position: "absolute", top: 10, left: "50%", transform: "translateX(-50%)", width: 60, height: 18, background: "#0f0f11", borderRadius: 9, zIndex: 10 }} />
            <div style={{ padding: "44px 16px 24px", display: "flex", flexDirection: "column", alignItems: "center" }}>
              {/* Avatar */}
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.7 }}
                style={{ width: 56, height: 56, borderRadius: "50%", background: "linear-gradient(135deg, #667eea, #764ba2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: 10, boxShadow: "0 6px 20px rgba(118,75,162,0.35)" }}
              >
                ✨
              </motion.div>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
                style={{ fontWeight: 700, fontSize: 13, color: "#0f0f11", marginBottom: 2 }}>@yourname</motion.p>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.85 }}
                style={{ fontSize: 10, color: "#6b6b7b", marginBottom: 16, textAlign: "center" }}>Creator · Developer · Human</motion.p>
              <div style={{ display: "flex", flexDirection: "column", gap: 7, width: "100%" }}>
                {DEMO_LINKS.map((link, i) => (
                  <motion.div key={link.title}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.9 + i * 0.08, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    style={{ background: link.bg, border: "1px solid rgba(0,0,0,0.06)", borderRadius: 11, padding: "9px 12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                      <div style={{ width: 7, height: 7, borderRadius: "50%", background: link.color }} />
                      <span style={{ fontSize: 10, fontWeight: 500, color: "#0f0f11" }}>{link.title}</span>
                    </div>
                    <svg width="9" height="9" viewBox="0 0 9 9" fill="none"><path d="M1.5 4.5h6M4.5 1.5l3 3-3 3" stroke="#a0a0b0" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </motion.div>
                ))}
              </div>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}
                style={{ fontSize: 9, color: "#a0a0b0", marginTop: 14 }}>Made with {APP_NAME}</motion.p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Floating feature cards around phone ──────────────────────────────────────
function FloatingCard({ children, delay, style }: { children: React.ReactNode; delay: number; style: React.CSSProperties }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: "absolute", background: "white", border: "1.5px solid var(--border)",
        borderRadius: 12, padding: "10px 14px", boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
        fontSize: 12, fontWeight: 500, color: "var(--text)", display: "flex", alignItems: "center",
        gap: 7, whiteSpace: "nowrap", zIndex: 10, ...style,
      }}
    >
      {children}
    </motion.div>
  );
}

// ── Ticker / marquee of feature tags ─────────────────────────────────────────
const TAGS = ["No signup needed", "PIN secured", "8 themes", "Analytics", "Link scheduling", "Social icons", "Drag to reorder", "Export links", "Custom favicon", "Mobile-first", "Open source", "Free forever"];

function FeatureTicker() {
  return (
    <div style={{ overflow: "hidden", position: "relative", width: "100%", padding: "16px 0" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 60, background: "linear-gradient(to right, white, transparent)", zIndex: 2, pointerEvents: "none" }} />
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 60, background: "linear-gradient(to left, white, transparent)", zIndex: 2, pointerEvents: "none" }} />
      <motion.div
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        style={{ display: "flex", gap: 10, width: "max-content" }}
      >
        {[...TAGS, ...TAGS].map((tag, i) => (
          <div key={i} style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: 999, padding: "5px 14px", fontSize: 13, fontWeight: 500, color: "var(--text-muted)", flexShrink: 0 }}>
            {tag}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

// ── Counter animation ─────────────────────────────────────────────────────────
function AnimatedNumber({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const start = Date.now();
    const duration = 1800;
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, target]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

// ── Main component ────────────────────────────────────────────────────────────
export default function LandingContent() {
  const [username, setUsername] = useState("");
  const router = useRouter();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 80]);

  const handleClaim = () => {
    const un = username.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    router.push(un ? `/dashboard?u=${un}` : "/dashboard");
  };

  return (
    <main style={{ overflowX: "hidden" }}>

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section ref={heroRef} style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "80px 20px 60px", position: "relative", overflow: "hidden", background: "#fff" }}>
        {/* Animated dot grid */}
        <motion.div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle, #d4d4d8 1px, transparent 1px)", backgroundSize: "28px 28px", opacity: heroOpacity, pointerEvents: "none" }} />
        {/* Radial fade */}
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(255,255,255,0) 20%, white 75%)", pointerEvents: "none" }} />
        {/* Top glow */}
        <motion.div style={{ position: "absolute", top: -100, left: "50%", transform: "translateX(-50%)", width: 600, height: 400, background: "radial-gradient(ellipse, rgba(99,102,241,0.08) 0%, transparent 70%)", pointerEvents: "none", y: heroY }} />

        <motion.div style={{ position: "relative", zIndex: 1, width: "100%", opacity: heroOpacity }}>
          <div className="hero-grid" style={{ padding: "0" }}>
            {/* Left side */}
            <div>
              {/* Badge */}
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#f4f4f5", border: "1px solid #e4e4e7", borderRadius: 999, padding: "5px 12px", fontSize: 12, fontWeight: 500, color: "#6b6b7b", marginBottom: 22 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", display: "inline-block", boxShadow: "0 0 0 3px rgba(34,197,94,0.15)" }} />
                  Free · Open source · No account
                </div>
              </motion.div>

              {/* Headline */}
              <motion.h1
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.07, ease: [0.16, 1, 0.3, 1] }}
                style={{ fontSize: "clamp(36px, 6vw, 68px)", fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1.05, color: "#0f0f11", marginBottom: 18 }}
              >
                One link.<br />
                <span style={{ color: "#a0a0b0" }}>Everything you make.</span>
              </motion.h1>

              {/* Subheadline */}
              <motion.p
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                style={{ fontSize: "clamp(15px, 2.5vw, 18px)", color: "#6b6b7b", lineHeight: 1.65, marginBottom: 32, maxWidth: 480 }}
              >
                {APP_NAME} gives you a single, beautiful page for all your links — with analytics, themes, and scheduling built in. No account required.
              </motion.p>

              {/* Claim input */}
              <motion.div
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="hero-claim-row" style={{ display: "flex", gap: 8, marginBottom: 12, maxWidth: 460 }}>
                  <div style={{ flex: 1, position: "relative" }}>
                    <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: "#a0a0b0", pointerEvents: "none", userSelect: "none" }}>byobio.app/</span>
                    <input type="text" value={username}
                      onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ""))}
                      onKeyDown={(e) => e.key === "Enter" && handleClaim()}
                      placeholder="yourname" className="input-field"
                      style={{ paddingLeft: 88, fontSize: 15, height: 48, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}
                    />
                  </div>
                  <button onClick={handleClaim} className="btn btn-primary" style={{ fontSize: 15, padding: "0 22px", height: 48, borderRadius: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.15)", flexShrink: 0 }}>
                    Claim →
                  </button>
                </div>
                <p style={{ fontSize: 13, color: "#a0a0b0" }}>No signup · Just pick a username and go</p>
              </motion.div>

              {/* Social proof numbers */}
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ delay: 0.45, duration: 0.5 }}
                style={{ display: "flex", gap: 28, marginTop: 36, flexWrap: "wrap" }}
              >
                {[
                  { num: 0, suffix: " sec", label: "to set up" },
                  { num: 8, suffix: "", label: "beautiful themes" },
                  { num: 100, suffix: "%", label: "free forever" },
                ].map((s) => (
                  <div key={s.label}>
                    <p style={{ fontSize: 22, fontWeight: 700, color: "#0f0f11", letterSpacing: "-0.03em", lineHeight: 1 }}>
                      {s.num === 0 ? "60" : <AnimatedNumber target={s.num} suffix={s.suffix} />}
                      {s.num === 0 && s.suffix}
                    </p>
                    <p style={{ fontSize: 12, color: "#a0a0b0", marginTop: 2 }}>{s.label}</p>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right side — phone */}
            <div className="hero-phone" style={{ position: "relative", display: "flex", justifyContent: "center" }}>
              {/* Floating badges — desktop only */}
              <div style={{ position: "relative" }}>
                <FloatingCard delay={1.2} style={{ top: 20, left: -110, display: "none" }}>
                  <span style={{ fontSize: 14 }}>📊</span> 2.4k views today
                </FloatingCard>
                <FloatingCard delay={1.35} style={{ bottom: 60, right: -100, display: "none" }}>
                  <span style={{ color: "#22c55e" }}>●</span> Live · 3 clicks
                </FloatingCard>
                <PhoneMockup />
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Feature ticker ───────────────────────────────────────────────── */}
      <div style={{ borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
        <FeatureTicker />
      </div>

      {/* ── How it works ─────────────────────────────────────────────────── */}
      <section style={{ padding: "80px 20px", background: "#fff" }}>
        <div className="section-inner">
          <FadeUp>
            <div style={{ textAlign: "center", marginBottom: 52 }}>
              <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#a0a0b0", marginBottom: 10 }}>How it works</p>
              <h2 style={{ fontSize: "clamp(24px, 4vw, 42px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#0f0f11" }}>
                Up and running<br />
                <span style={{ color: "#a0a0b0" }}>in under a minute</span>
              </h2>
            </div>
          </FadeUp>

          <div className="steps-grid">
            {[
              { num: "01", icon: "⌨️", title: "Pick a username", desc: "Choose something memorable — your page lives at byobio.app/yourname instantly." },
              { num: "02", icon: "🔒", title: "Set your PIN", desc: "A 4–6 digit PIN protects your page. No password managers or emails needed." },
              { num: "03", icon: "🔗", title: "Add your links", desc: "Paste any URL. Social platforms are detected and branded automatically." },
              { num: "04", icon: "🚀", title: "Share everywhere", desc: "Put your link in your Instagram bio, Twitter, YouTube, TikTok — anywhere." },
            ].map((step, i) => (
              <FadeUp key={step.num} delay={i * 0.1}>
                <div style={{ background: "var(--bg-secondary)", border: "1.5px solid var(--border)", borderRadius: 16, padding: 24, height: "100%" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                    <span style={{ fontSize: 22 }}>{step.icon}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#d4d4d8", letterSpacing: "0.05em" }}>{step.num}</span>
                  </div>
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: "#0f0f11", marginBottom: 8 }}>{step.title}</h3>
                  <p style={{ fontSize: 13, color: "#6b6b7b", lineHeight: 1.65 }}>{step.desc}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────────────── */}
      <section style={{ padding: "80px 20px", background: "var(--bg-secondary)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
        <div className="section-inner">
          <FadeUp>
            <div style={{ textAlign: "center", marginBottom: 52 }}>
              <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#a0a0b0", marginBottom: 10 }}>Features</p>
              <h2 style={{ fontSize: "clamp(24px, 4vw, 42px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#0f0f11" }}>
                Everything you need,<br />
                <span style={{ color: "#a0a0b0" }}>nothing you don&apos;t</span>
              </h2>
            </div>
          </FadeUp>

          <div className="features-grid">
            {[
              { icon: "⚡", title: "Live in 60 seconds", desc: "No forms. No email. Pick a username, set a PIN, share. Done." },
              { icon: "🔒", title: "PIN protected", desc: "SHA-256 hashed PIN with 3-attempt lockout and magic link recovery." },
              { icon: "🎨", title: "8 beautiful themes", desc: "Clean, Noir, Rose, Sky, Sage, Violet, Peach, Slate — with animated backgrounds." },
              { icon: "📊", title: "Built-in analytics", desc: "Views, clicks, referrers, devices, browsers. No third-party trackers." },
              { icon: "⏰", title: "Link scheduling", desc: "Show or hide links on a schedule. Perfect for launches and limited offers." },
              { icon: "🌐", title: "Social detection", desc: "Paste a URL from YouTube, Instagram, TikTok — the icon appears automatically." },
              { icon: "↕️", title: "Drag to reorder", desc: "Rearrange your links by dragging. Changes save automatically." },
              { icon: "📤", title: "Export your data", desc: "Download as JSON, CSV, or standalone HTML. Your data is always yours." },
            ].map((f, i) => (
              <FadeUp key={f.title} delay={i * 0.05}>
                <motion.div whileHover={{ y: -3, boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}
                  style={{ background: "white", border: "1.5px solid var(--border)", borderRadius: 16, padding: 22, cursor: "default", transition: "box-shadow 0.2s" }}>
                  <div style={{ fontSize: 22, marginBottom: 12 }}>{f.icon}</div>
                  <h3 style={{ fontSize: 14, fontWeight: 600, color: "#0f0f11", marginBottom: 7 }}>{f.title}</h3>
                  <p style={{ fontSize: 13, color: "#6b6b7b", lineHeight: 1.65 }}>{f.desc}</p>
                </motion.div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Live demo / preview section ───────────────────────────────────── */}
      <section style={{ padding: "80px 20px", background: "#fff" }}>
        <div className="section-inner">
          <FadeUp style={{ textAlign: "center", marginBottom: 52 }}>
            <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#a0a0b0", marginBottom: 10 }}>Themes</p>
            <h2 style={{ fontSize: "clamp(24px, 4vw, 42px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#0f0f11" }}>
              Your page, your style
            </h2>
            <p style={{ fontSize: 16, color: "#6b6b7b", marginTop: 12, lineHeight: 1.6 }}>
              8 handcrafted themes with gradient and animated backgrounds. Switch in one click.
            </p>
          </FadeUp>

          {/* Theme swatches */}
          <FadeIn>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", marginBottom: 40 }}>
              {[
                { name: "Clean", bg: "#f7f7f8" },
                { name: "Noir", bg: "#0f0f11" },
                { name: "Rose", bg: "linear-gradient(135deg, #fff1f2, #ffe4e6)" },
                { name: "Sky", bg: "linear-gradient(135deg, #f0f9ff, #e0f2fe)" },
                { name: "Sage", bg: "linear-gradient(135deg, #f0fdf4, #dcfce7)" },
                { name: "Violet", bg: "linear-gradient(135deg, #f5f3ff, #ede9fe)" },
                { name: "Peach", bg: "linear-gradient(135deg, #fff7ed, #ffedd5)" },
                { name: "Slate", bg: "#f8fafc" },
              ].map((t, i) => (
                <motion.div key={t.name}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05, duration: 0.3 }}
                  whileHover={{ scale: 1.08 }}
                  style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: t.bg, border: "1.5px solid rgba(0,0,0,0.08)", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }} />
                  <span style={{ fontSize: 11, color: "#6b6b7b", fontWeight: 500 }}>{t.name}</span>
                </motion.div>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── Comparison ───────────────────────────────────────────────────── */}
      <section style={{ padding: "80px 20px", background: "var(--bg-secondary)", borderTop: "1px solid var(--border)" }}>
        <div className="section-inner" style={{ maxWidth: 680 }}>
          <FadeUp>
            <div style={{ textAlign: "center", marginBottom: 44 }}>
              <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#a0a0b0", marginBottom: 10 }}>Why {APP_NAME}?</p>
              <h2 style={{ fontSize: "clamp(24px, 4vw, 42px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#0f0f11" }}>
                Simple beats complex
              </h2>
            </div>
          </FadeUp>

          <FadeUp delay={0.1}>
            <div style={{ background: "white", border: "1.5px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>
              <table className="compare-table">
                <thead>
                  <tr style={{ borderBottom: "2px solid var(--border)" }}>
                    <th style={{ fontSize: 13, fontWeight: 600, color: "#6b6b7b" }}>Feature</th>
                    <th style={{ textAlign: "center", fontSize: 13, fontWeight: 700, color: "#0f0f11" }}>{APP_NAME}</th>
                    <th style={{ textAlign: "center", fontSize: 13, fontWeight: 600, color: "#6b6b7b" }}>Others</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["No account needed", true, false],
                    ["Open source", true, false],
                    ["PIN-based security", true, false],
                    ["Built-in analytics", true, "paid"],
                    ["Link scheduling", true, "paid"],
                    ["Export your data", true, false],
                    ["Custom favicon", true, "paid"],
                    ["Hide branding", true, "paid"],
                  ].map(([feat, ours, theirs], i) => (
                    <tr key={String(feat)} style={{ background: i % 2 ? "var(--bg-secondary)" : "white" }}>
                      <td style={{ fontSize: 14, color: "#0f0f11" }}>{String(feat)}</td>
                      <td style={{ textAlign: "center" }}>
                        <span style={{ color: "#16a34a", fontSize: 18, fontWeight: 700 }}>✓</span>
                      </td>
                      <td style={{ textAlign: "center" }}>
                        {theirs === true ? <span style={{ color: "#16a34a", fontSize: 18, fontWeight: 700 }}>✓</span>
                          : theirs === "paid" ? <span style={{ fontSize: 11, background: "#fef9c3", color: "#a16207", padding: "2px 8px", borderRadius: 999, fontWeight: 600 }}>Paid</span>
                          : <span style={{ color: "#dc2626", fontSize: 18, fontWeight: 700 }}>✗</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ── Final CTA ────────────────────────────────────────────────────── */}
      <section style={{ padding: "100px 20px", background: "#0f0f11", position: "relative", overflow: "hidden" }}>
        {/* Background glow */}
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 500, height: 300, background: "radial-gradient(ellipse, rgba(99,102,241,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />
        {/* Dot grid */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)", backgroundSize: "28px 28px", pointerEvents: "none" }} />

        <FadeUp>
          <div style={{ maxWidth: 540, margin: "0 auto", textAlign: "center", position: "relative", zIndex: 1 }}>
            <h2 style={{ fontSize: "clamp(28px, 5vw, 52px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#ffffff", marginBottom: 16, lineHeight: 1.1 }}>
              Your page is one<br />click away
            </h2>
            <p style={{ fontSize: 16, color: "rgba(255,255,255,0.5)", marginBottom: 36, lineHeight: 1.6 }}>
              No forms. No email. Just pick a username and start sharing everything you create.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "white", color: "#0f0f11", padding: "14px 28px", borderRadius: 12, fontSize: 15, fontWeight: 600, textDecoration: "none", boxShadow: "0 4px 24px rgba(255,255,255,0.12)" }}>
                  Create your free page →
                </Link>
              </motion.div>
              <Link href="/docs" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.7)", padding: "14px 28px", borderRadius: 12, fontSize: 15, fontWeight: 500, textDecoration: "none", border: "1px solid rgba(255,255,255,0.12)" }}>
                Read the docs
              </Link>
            </div>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.3)", marginTop: 20 }}>
              Free forever · Open source · MIT licensed
            </p>
          </div>
        </FadeUp>
      </section>

    </main>
  );
}
