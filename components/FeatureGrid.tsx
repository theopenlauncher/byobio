"use client";
import { motion } from "framer-motion";

const features = [
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M10 2l1.8 5.4H17l-4.4 3.2 1.7 5.4L10 13l-4.3 3 1.7-5.4L3 7.4h5.2L10 2z" fill="currentColor" />
      </svg>
    ),
    title: "Instant setup",
    desc: "No account, no email, no password. Just pick a username and start adding links.",
    gradient: "rgba(110,90,240,0.1)",
    accent: "var(--accent-light)",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.6" />
        <path d="M10 2c-2.2 2.7-3.5 5.2-3.5 8s1.3 5.3 3.5 8M10 2c2.2 2.7 3.5 5.2 3.5 8s-1.3 5.3-3.5 8M2 10h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
    title: "Your own URL",
    desc: "Get a clean, shareable link at lynkz.app/yourname — put it everywhere.",
    gradient: "rgba(240,160,90,0.1)",
    accent: "var(--accent-2)",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="2" y="4" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <path d="M7 8h6M7 12h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
    title: "Live editing",
    desc: "Changes save instantly. Edit your links anytime — just return to your dashboard.",
    gradient: "rgba(80,200,140,0.1)",
    accent: "#6dcfa0",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M10 2L2 7l8 5 8-5-8-5zM2 12l8 5 8-5M2 9.5l8 5 8-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "Beautifully designed",
    desc: "Every page looks stunning out of the box. No design skills required.",
    gradient: "rgba(200,100,200,0.1)",
    accent: "#c77ee0",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M4 10l4 4 8-8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "Toggle links on/off",
    desc: "Show or hide links without deleting them. Seasonal content made easy.",
    gradient: "rgba(90,160,240,0.1)",
    accent: "#6baaf5",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M4 6h12M4 10h8M4 14h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
    title: "Simple by design",
    desc: "No clutter, no bloat. Just the essential features that actually matter.",
    gradient: "rgba(110,90,240,0.06)",
    accent: "var(--accent-light)",
  },
];

export default function FeatureGrid() {
  return (
    <section className="py-32 px-6 relative">
      <div className="max-w-5xl mx-auto">
        {/* Section label */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p
            className="text-xs font-medium tracking-widest uppercase mb-4"
            style={{ color: "var(--accent-light)" }}
          >
            Why Lynkz
          </p>
          <h2
            className="text-3xl sm:text-5xl tracking-tight"
            style={{ fontWeight: 300, color: "var(--text)" }}
          >
            Everything you need,{" "}
            <span className="font-serif italic" style={{ color: "var(--text-muted)" }}>
              nothing you don&apos;t
            </span>
          </h2>
        </motion.div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.07, ease: "easeOut" as const }}
              whileHover={{ y: -3 }}
              className="glass rounded-2xl p-6 group cursor-default"
              style={{
                background: `linear-gradient(135deg, ${f.gradient} 0%, rgba(255,255,255,0.02) 100%)`,
              }}
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center mb-4"
                style={{
                  background: `${f.gradient.replace("0.1", "0.2")}`,
                  color: f.accent,
                }}
              >
                {f.icon}
              </div>
              <h3
                className="text-base font-semibold mb-2"
                style={{ color: "var(--text)" }}
              >
                {f.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {f.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
