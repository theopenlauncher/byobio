"use client";
import { motion } from "framer-motion";
import Link from "next/link";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "BYObio";

export default function CTASection() {
  return (
    <section style={{ padding: "80px 24px", background: "#f7f7f8", borderTop: "1px solid var(--border)" }}>
      <motion.div
        initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}
        style={{ maxWidth: 560, margin: "0 auto", textAlign: "center" }}
      >
        <h2 style={{ fontSize: "clamp(28px, 4vw, 46px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#0f0f11", marginBottom: 16, lineHeight: 1.1 }}>
          Ready to share<br />everything in one place?
        </h2>
        <p style={{ fontSize: 16, color: "#6b6b7b", marginBottom: 32, lineHeight: 1.6 }}>
          Join creators who use {APP_NAME} to connect their audience to everything they make. No signup, always free.
        </p>
        <Link href="/dashboard" className="btn btn-primary" style={{ fontSize: 15, padding: "13px 28px", borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.12)" }}>
          Create your free page →
        </Link>
        <p style={{ fontSize: 13, color: "#a0a0b0", marginTop: 14 }}>No account · Free forever</p>
      </motion.div>
    </section>
  );
}
