"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";

// Hardcoded featured pages — update these with real BYObio pages as you get users
const FEATURED = [
  {
    username: "demo",
    title: "Demo Page",
    bio: "This is what your BYObio page looks like",
    theme: { bgColor: "#f7f7f8", cardColor: "#ffffff", textColor: "#0f0f11", mutedColor: "#6b6b7b", accentColor: "#18181b" },
    links: ["YouTube Channel", "Twitter / X", "Portfolio", "Newsletter"],
    emoji: "✨",
  },
  {
    username: "creator",
    title: "Content Creator",
    bio: "Making videos · Writing · Building things",
    theme: { bgColor: "#f5f3ff", cardColor: "#ffffff", textColor: "#2e1065", mutedColor: "#6d28d9", accentColor: "#7c3aed" },
    links: ["Latest Video", "My Blog", "Merch Store", "Discord"],
    emoji: "🎬",
  },
  {
    username: "designer",
    title: "UI Designer",
    bio: "Crafting beautiful interfaces",
    theme: { bgColor: "#fff1f2", cardColor: "#ffffff", textColor: "#1c0a0d", mutedColor: "#9f4455", accentColor: "#e11d48" },
    links: ["Dribbble", "Figma Community", "Hire Me", "Portfolio"],
    emoji: "🎨",
  },
  {
    username: "dev",
    title: "Full-Stack Dev",
    bio: "Building in public · Open source",
    theme: { bgColor: "#0f0f11", cardColor: "#1c1c1f", textColor: "#f0f0f5", mutedColor: "#8888a0", accentColor: "#ffffff" },
    links: ["GitHub", "Dev.to Blog", "Twitter/X", "Projects"],
    emoji: "💻",
  },
];

function MiniPage({ page }: { page: typeof FEATURED[0] }) {
  const { theme } = page;
  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: "0 16px 48px rgba(0,0,0,0.12)" }}
      transition={{ duration: 0.2 }}
      style={{ borderRadius: 20, overflow: "hidden", border: "1.5px solid rgba(0,0,0,0.08)", boxShadow: "0 4px 16px rgba(0,0,0,0.06)", cursor: "pointer" }}
    >
      <Link href={`/${page.username}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", display: "block" }}>
        {/* Page preview */}
        <div style={{ background: theme.bgColor, padding: "24px 20px 20px", display: "flex", flexDirection: "column", alignItems: "center", minHeight: 260 }}>
          {/* Avatar */}
          <div style={{ width: 52, height: 52, borderRadius: "50%", background: theme.accentColor, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: 10, border: `3px solid ${theme.cardColor}`, boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
            {page.emoji}
          </div>
          <p style={{ fontSize: 13, fontWeight: 700, color: theme.textColor, marginBottom: 3, textAlign: "center" }}>{page.title}</p>
          <p style={{ fontSize: 11, color: theme.mutedColor, marginBottom: 14, textAlign: "center", lineHeight: 1.5 }}>{page.bio}</p>

          {/* Mini links */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6, width: "100%" }}>
            {page.links.slice(0, 3).map((link, i) => (
              <div key={i} style={{ background: theme.cardColor, borderRadius: 9, padding: "7px 11px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
                <span style={{ fontSize: 11, fontWeight: 500, color: theme.textColor }}>{link}</span>
                <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                  <path d="M1.5 4.5h6M4.5 1.5l3 3-3 3" stroke={theme.mutedColor} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            ))}
            {page.links.length > 3 && (
              <p style={{ fontSize: 10, color: theme.mutedColor, textAlign: "center", paddingTop: 2 }}>
                +{page.links.length - 3} more
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{ background: "white", padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "1px solid rgba(0,0,0,0.06)" }}>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: "#0f0f11", marginBottom: 1 }}>@{page.username}</p>
            <p style={{ fontSize: 11, color: "#a0a0b0" }}>byobio.app/{page.username}</p>
          </div>
          <div style={{ fontSize: 10, fontWeight: 600, color: "#a0a0b0", background: "#f4f4f5", padding: "3px 8px", borderRadius: 999 }}>
            View →
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function FeaturedSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section style={{ padding: "80px 20px", background: "var(--bg-secondary)", borderTop: "1px solid var(--border)" }}>
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          style={{ textAlign: "center", marginBottom: 48 }}
        >
          <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#a0a0b0", marginBottom: 10 }}>Inspiration</p>
          <h2 style={{ fontSize: "clamp(24px, 4vw, 42px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#0f0f11", marginBottom: 12 }}>
            See what&apos;s possible
          </h2>
          <p style={{ fontSize: 16, color: "#6b6b7b", lineHeight: 1.6 }}>
            Real BYObio pages from creators, designers, and developers.
          </p>
        </motion.div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
          {FEATURED.map((page, i) => (
            <motion.div key={page.username}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.45, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <MiniPage page={page} />
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.5, duration: 0.4 }}
          style={{ textAlign: "center", marginTop: 36 }}
        >
          <Link href="/dashboard" className="btn btn-secondary" style={{ fontSize: 14, padding: "10px 24px" }}>
            Create your page →
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
