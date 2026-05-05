"use client";
import { motion } from "framer-motion";
import Link from "next/link";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Lynkz";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.1, ease: "easeOut" as const },
  }),
};

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Grid background */}
      <div className="absolute inset-0 grid-pattern opacity-60" />

      {/* Gradient blobs */}
      <div className="absolute inset-0 hero-gradient" />

      {/* Radial fade overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 100% 60% at 50% 100%, var(--bg) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center pt-20">
        {/* Badge */}
        <motion.div
          custom={0}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="inline-flex items-center gap-2 mb-8"
        >
          <div
            className="px-3 py-1.5 rounded-full text-xs font-medium tracking-wide flex items-center gap-1.5"
            style={{
              background: "rgba(110,90,240,0.12)",
              border: "1px solid rgba(110,90,240,0.25)",
              color: "var(--accent-light)",
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: "var(--accent-light)" }}
            />
            No account needed · Free forever
          </div>
        </motion.div>

        {/* Headline */}
        <motion.h1
          custom={1}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="text-5xl sm:text-7xl leading-[1.05] tracking-tight mb-6"
          style={{ fontWeight: 300 }}
        >
          <span className="font-serif italic gradient-text">One page</span>
          <br />
          <span style={{ color: "var(--text)" }}>for all your links</span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          custom={2}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="text-lg sm:text-xl leading-relaxed max-w-xl mx-auto mb-10"
          style={{ color: "var(--text-muted)" }}
        >
          Create your {APP_NAME} page in seconds. Share one link that connects
          everyone to everything you create.
        </motion.p>

        {/* CTA */}
        <motion.div
          custom={3}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="flex flex-col sm:flex-row items-center justify-center gap-3"
        >
          <Link
            href="/dashboard"
            className="btn-primary px-8 py-3.5 text-base font-medium inline-flex items-center gap-2 glow-accent"
          >
            Create your page
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M3 8h10M9 4l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
          <span className="text-sm" style={{ color: "var(--text-subtle)" }}>
            No signup · Just pick a username
          </span>
        </motion.div>

        {/* Scroll hint */}
        <motion.div
          custom={5}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-xs" style={{ color: "var(--text-subtle)" }}>
            Scroll to explore
          </span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              style={{ color: "var(--text-subtle)" }}
            >
              <path
                d="M8 3v10M4 9l4 4 4-4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
