"use client";

import { useState, useRef } from "react";
import { motion, useInView } from "framer-motion";

export default function WaitlistSection() {
  const [email, setEmail] = useState("");
  const [useCase, setUseCase] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  const handleSubmit = async () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error"); setMessage("Enter a valid email address."); return;
    }
    setStatus("loading");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, useCase }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus("success");
        setMessage(data.alreadyJoined ? "You're already on the list! We'll be in touch." : "You're on the list! We'll email you when Pro launches.");
      } else {
        setStatus("error"); setMessage(data.error || "Something went wrong.");
      }
    } catch {
      setStatus("error"); setMessage("Connection error. Try again.");
    }
  };

  return (
    <section style={{ padding: "80px 20px", background: "#fff", borderTop: "1px solid var(--border)" }}>
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 24 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        style={{ maxWidth: 560, margin: "0 auto", textAlign: "center" }}
      >
        {/* Badge */}
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#fef9c3", border: "1px solid #fde68a", borderRadius: 999, padding: "5px 12px", fontSize: 12, fontWeight: 600, color: "#a16207", marginBottom: 20 }}>
          ✦ Pro plan coming soon
        </div>

        <h2 style={{ fontSize: "clamp(24px, 4vw, 40px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#0f0f11", marginBottom: 14, lineHeight: 1.1 }}>
          Get early access to Pro
        </h2>
        <p style={{ fontSize: 16, color: "#6b6b7b", marginBottom: 32, lineHeight: 1.65 }}>
          Pro will unlock unlimited links, advanced analytics, priority support, and more. Join the waitlist and get 50% off at launch.
        </p>

        {/* Features preview */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 32, textAlign: "left" }}>
          {[
            ["🔗", "Unlimited links"],
            ["📊", "90-day analytics"],
            ["🎨", "Exclusive themes"],
            ["✓", "Priority support"],
            ["🏷️", "Custom domain"],
            ["💰", "50% launch discount"],
          ].map(([icon, label]) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: 10 }}>
              <span style={{ fontSize: 16, flexShrink: 0 }}>{icon}</span>
              <span style={{ fontSize: 13, fontWeight: 500, color: "#0f0f11" }}>{label}</span>
            </div>
          ))}
        </div>

        {status === "success" ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ padding: "20px 24px", background: "#f0fdf4", border: "1.5px solid #bbf7d0", borderRadius: 14 }}
          >
            <div style={{ fontSize: 28, marginBottom: 8 }}>🎉</div>
            <p style={{ fontSize: 15, fontWeight: 600, color: "#166534", marginBottom: 4 }}>You&apos;re on the list!</p>
            <p style={{ fontSize: 14, color: "#15803d" }}>{message}</p>
          </motion.div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setStatus("idle"); setMessage(""); }}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder="your@email.com"
              className="input-field"
              style={{ fontSize: 15, height: 48, textAlign: "center" }}
            />
            <input
              type="text"
              value={useCase}
              onChange={(e) => setUseCase(e.target.value)}
              placeholder="What will you use BYObio for? (optional)"
              className="input-field"
              style={{ fontSize: 14, color: "var(--text-muted)" }}
            />
            {status === "error" && (
              <p style={{ fontSize: 13, color: "#dc2626" }}>{message}</p>
            )}
            <button
              onClick={handleSubmit}
              disabled={status === "loading"}
              className="btn btn-primary"
              style={{ width: "100%", padding: "13px", fontSize: 15, borderRadius: 12, opacity: status === "loading" ? 0.6 : 1, boxShadow: "0 4px 12px rgba(0,0,0,0.12)" }}
            >
              {status === "loading" ? "Joining…" : "Join the waitlist →"}
            </button>
            <p style={{ fontSize: 12, color: "var(--text-subtle)" }}>No spam. One email when Pro launches.</p>
          </div>
        )}
      </motion.div>
    </section>
  );
}
