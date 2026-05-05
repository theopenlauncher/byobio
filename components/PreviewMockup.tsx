"use client";
import { motion } from "framer-motion";

const demoLinks = [
  { title: "YouTube Channel", color: "#ff4444" },
  { title: "Twitter / X", color: "#1d9bf0" },
  { title: "My Portfolio", color: "var(--accent-light)" },
  { title: "Newsletter", color: "var(--accent-2)" },
];

export default function PreviewMockup() {
  return (
    <section className="py-20 px-6 relative overflow-hidden">
      {/* Center glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 50%, rgba(110,90,240,0.1) 0%, transparent 70%)",
        }}
      />

      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: "easeOut" as const }}
          className="text-center mb-14"
        >
          <p
            className="text-xs font-medium tracking-widest uppercase mb-4"
            style={{ color: "var(--accent-light)" }}
          >
            Live preview
          </p>
          <h2
            className="text-3xl sm:text-5xl tracking-tight"
            style={{ fontWeight: 300, color: "var(--text)" }}
          >
            Your page looks like{" "}
            <span className="font-serif italic" style={{ color: "var(--text-muted)" }}>
              this
            </span>
          </h2>
        </motion.div>

        {/* Phone mockup */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 40 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: "easeOut" as const }}
          className="flex justify-center"
        >
          <div
            className="relative w-72 rounded-[40px] overflow-hidden glow-accent"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border-hover)",
              padding: "2px",
            }}
          >
            {/* Phone notch */}
            <div
              className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-6 rounded-full z-10"
              style={{ background: "var(--bg)" }}
            />

            {/* Screen */}
            <div
              className="rounded-[38px] overflow-hidden"
              style={{ background: "var(--bg)", minHeight: 560, padding: "40px 20px 30px" }}
            >
              {/* Avatar placeholder */}
              <div className="flex flex-col items-center pt-6 mb-6">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  className="w-16 h-16 rounded-full mb-3 flex items-center justify-center text-2xl"
                  style={{
                    background: "linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%)",
                  }}
                >
                  ✨
                </motion.div>
                <p className="font-semibold text-base" style={{ color: "var(--text)" }}>
                  @yourname
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                  Creator · Developer · Human
                </p>
              </div>

              {/* Links */}
              <div className="flex flex-col gap-2.5">
                {demoLinks.map((link, i) => (
                  <motion.div
                    key={link.title}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 + i * 0.08, duration: 0.4 }}
                    className="link-card rounded-xl px-4 py-3 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ background: link.color }}
                      />
                      <span className="text-sm font-medium" style={{ color: "var(--text)" }}>
                        {link.title}
                      </span>
                    </div>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      style={{ color: "var(--text-subtle)" }}
                    >
                      <path
                        d="M3 7h8M7 3l4 4-4 4"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </motion.div>
                ))}
              </div>

              {/* Powered by */}
              <p
                className="text-center text-xs mt-8"
                style={{ color: "var(--text-subtle)" }}
              >
                Made with Lynkz ✦
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
