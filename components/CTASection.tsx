"use client";
import { motion } from "framer-motion";
import Link from "next/link";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Lynkz";

export default function CTASection() {
  return (
    <section className="py-32 px-6 relative overflow-hidden">
      {/* Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(110,90,240,0.12) 0%, transparent 70%)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: "easeOut" as const }}
        className="max-w-2xl mx-auto text-center relative z-10"
      >
        <div
          className="inline-block px-4 py-2 rounded-full text-xs font-medium mb-6"
          style={{
            background: "rgba(110,90,240,0.1)",
            border: "1px solid rgba(110,90,240,0.2)",
            color: "var(--accent-light)",
          }}
        >
          Start in 30 seconds
        </div>

        <h2
          className="text-4xl sm:text-6xl tracking-tight mb-6"
          style={{ fontWeight: 300, color: "var(--text)" }}
        >
          Ready to share{" "}
          <span className="font-serif italic gradient-text">everything</span>
          <br />
          in one place?
        </h2>

        <p className="text-base mb-10" style={{ color: "var(--text-muted)" }}>
          Join thousands of creators who use {APP_NAME} to connect their audience
          to everything they make. No signup needed.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/dashboard"
            className="btn-primary px-8 py-3.5 text-base font-medium inline-flex items-center gap-2 glow-accent"
          >
            Create your free page
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <span className="text-sm" style={{ color: "var(--text-subtle)" }}>
            Always free · No account
          </span>
        </div>
      </motion.div>
    </section>
  );
}
