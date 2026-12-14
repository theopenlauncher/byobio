"use client";
import { motion } from "framer-motion";

const features = [
  { icon: "⚡", title: "Instant setup", desc: "No account, no email, no password. Just pick a username and go." },
  { icon: "🔗", title: "Your own URL", desc: "Get a clean shareable link — byobio.app/yourname — put it in your bio everywhere." },
  { icon: "✏️", title: "Live editing", desc: "Changes save instantly. Return any time with your username to update." },
  { icon: "🎨", title: "Beautiful themes", desc: "8 handcrafted themes with gradient backgrounds and color options." },
  { icon: "👁️", title: "Toggle links", desc: "Show or hide links without deleting them. Perfect for seasonal content." },
  { icon: "📱", title: "Mobile-first", desc: "Every page looks stunning on phones, where most visitors will see it." },
];

export default function FeatureGrid() {
  return (
    <section style={{ padding: "80px 24px", background: "#f7f7f8", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        <motion.div
          initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}
          style={{ textAlign: "center", marginBottom: 56 }}
        >
          <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#a0a0b0", marginBottom: 12 }}>Why BYObio</p>
          <h2 style={{ fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#0f0f11" }}>
            Everything you need,<br />
            <span style={{ color: "#a0a0b0" }}>nothing you don't</span>
          </h2>
        </motion.div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: 16, padding: "24px", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}
            >
              <div style={{ fontSize: 24, marginBottom: 12 }}>{f.icon}</div>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: "#0f0f11", marginBottom: 6 }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: "#6b6b7b", lineHeight: 1.6 }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
