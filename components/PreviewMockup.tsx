"use client";
import { motion } from "framer-motion";

const demoLinks = [
  { title: "My YouTube Channel", color: "#FF0000", bg: "#fff1f1" },
  { title: "Twitter / X", color: "#000000", bg: "#f4f4f5" },
  { title: "Portfolio", color: "#7c3aed", bg: "#f5f3ff" },
  { title: "Newsletter", color: "#ea580c", bg: "#fff7ed" },
];

export default function PreviewMockup() {
  return (
    <section style={{ padding: "80px 24px", background: "#fff" }}>
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        <motion.div
          initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}
          style={{ textAlign: "center", marginBottom: 56 }}
        >
          <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#a0a0b0", marginBottom: 12 }}>Live preview</p>
          <h2 style={{ fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#0f0f11" }}>
            Your page looks<br />
            <span style={{ color: "#a0a0b0" }}>like this</span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 24 }} whileInView={{ opacity: 1, scale: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}
          style={{ display: "flex", justifyContent: "center" }}
        >
          {/* Phone frame */}
          <div style={{ width: 280, background: "#0f0f11", borderRadius: 44, padding: 3, boxShadow: "0 32px 80px rgba(0,0,0,0.18), 0 8px 24px rgba(0,0,0,0.1)" }}>
            {/* Notch */}
            <div style={{ position: "relative", background: "#f7f7f8", borderRadius: 42, overflow: "hidden", minHeight: 540 }}>
              <div style={{ position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)", width: 80, height: 24, background: "#0f0f11", borderRadius: 12, zIndex: 10 }} />

              {/* Screen content */}
              <div style={{ padding: "52px 20px 28px", display: "flex", flexDirection: "column", alignItems: "center" }}>
                {/* Avatar */}
                <div style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, marginBottom: 12, boxShadow: "0 4px 16px rgba(118,75,162,0.3)" }}>
                  ✨
                </div>
                <p style={{ fontWeight: 600, fontSize: 15, color: "#0f0f11", marginBottom: 4 }}>@yourname</p>
                <p style={{ fontSize: 12, color: "#6b6b7b", marginBottom: 20, textAlign: "center" }}>Creator · Developer · Human</p>

                {/* Links */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
                  {demoLinks.map((link, i) => (
                    <motion.div
                      key={link.title}
                      initial={{ opacity: 0, x: -8 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                      transition={{ delay: 0.3 + i * 0.08, duration: 0.35 }}
                      style={{ background: link.bg, border: "1.5px solid rgba(0,0,0,0.06)", borderRadius: 12, padding: "10px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: link.color, flexShrink: 0 }} />
                        <span style={{ fontSize: 12, fontWeight: 500, color: "#0f0f11" }}>{link.title}</span>
                      </div>
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ color: "#a0a0b0", flexShrink: 0 }}>
                        <path d="M2.5 6h7M6 2.5L9.5 6 6 9.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </motion.div>
                  ))}
                </div>

                <p style={{ fontSize: 11, color: "#a0a0b0", marginTop: 20 }}>Made with BYObio</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
