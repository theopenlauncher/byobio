"use client";
import { motion } from "framer-motion";
import Link from "next/link";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "BYObio";

export default function HeroSection() {
  return (
    <section style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "80px 24px 60px", position: "relative", overflow: "hidden", background: "#fff" }}>
      {/* Subtle dot grid */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        backgroundImage: "radial-gradient(circle, #e4e4e7 1px, transparent 1px)",
        backgroundSize: "28px 28px",
        opacity: 0.6,
      }} />
      {/* Fade edges */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(255,255,255,0) 0%, white 70%)", pointerEvents: "none" }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 680, margin: "0 auto", textAlign: "center" }}>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#f4f4f5", border: "1px solid #e4e4e7", borderRadius: 999, padding: "5px 12px", fontSize: 12, fontWeight: 500, color: "#6b6b7b", marginBottom: 28 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", display: "inline-block" }} />
            No account needed · Free forever
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.08 }}
          style={{ fontSize: "clamp(40px, 7vw, 72px)", fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1.05, color: "#0f0f11", marginBottom: 20 }}
        >
          One link.<br />
          <span style={{ color: "#a0a0b0" }}>Everything you make.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15 }}
          style={{ fontSize: 18, color: "#6b6b7b", lineHeight: 1.6, maxWidth: 480, margin: "0 auto 36px", fontWeight: 400 }}
        >
          Create your {APP_NAME} page in seconds. Share one URL that connects people to everything you create, sell, or share.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.22 }}
          style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}
        >
          <Link href="/dashboard" className="btn btn-primary" style={{ fontSize: 15, padding: "13px 28px", borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.12)" }}>
            Create your free page →
          </Link>
          <p style={{ fontSize: 13, color: "#a0a0b0" }}>Pick a username, add links — done in 60 seconds</p>
        </motion.div>
      </div>
    </section>
  );
}
