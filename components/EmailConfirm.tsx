"use client";

import { useState, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  currentEmail?: string;
  onSave: (email: string) => void;
}

function isValidEmail(e: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
}

export const EmailConfirm = memo(function EmailConfirm({ currentEmail, onSave }: Props) {
  const [editing, setEditing] = useState(false);
  const [email1, setEmail1] = useState("");
  const [email2, setEmail2] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  // Already has email — show masked version with change option
  if (currentEmail && !editing) {
    const masked = currentEmail.replace(/(.{2}).+(@.+)/, "$1***$2");
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1L13 12.5H1L7 1z" fill="#16a34a" />
              <path d="M7 5v3.5M7 10v.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            <span style={{ fontSize: 13, color: "#166534", fontWeight: 500 }}>Recovery email set</span>
          </div>
          <span style={{ fontSize: 13, color: "#166534" }}>{masked}</span>
        </div>
        <button
          onClick={() => { setEditing(true); setSaved(false); setEmail1(""); setEmail2(""); setError(""); }}
          style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, color: "#6b6b7b", textAlign: "left", padding: 0, fontFamily: "inherit", textDecoration: "underline" }}
        >
          Change recovery email
        </button>
      </div>
    );
  }

  const handleConfirm = () => {
    setError("");
    if (!isValidEmail(email1)) { setError("Enter a valid email address."); return; }
    if (email1 !== email2) { setError("Emails don't match."); return; }
    onSave(email1);
    setSaved(true);
    setEditing(false);
    setEmail1("");
    setEmail2("");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {editing && (
        <button
          onClick={() => { setEditing(false); setError(""); }}
          style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, color: "#6b6b7b", textAlign: "left", padding: 0, fontFamily: "inherit" }}
        >
          ← Cancel
        </button>
      )}

      <div>
        <p style={{ fontSize: 12, fontWeight: 600, color: "#6b6b7b", marginBottom: 5 }}>Recovery email</p>
        <input
          type="email"
          className="input-field"
          value={email1}
          onChange={(e) => { setEmail1(e.target.value); setError(""); }}
          placeholder="you@example.com"
          style={{ fontSize: 14 }}
          autoComplete="off"
        />
      </div>

      <div>
        <p style={{ fontSize: 12, fontWeight: 600, color: "#6b6b7b", marginBottom: 5 }}>Confirm email</p>
        <input
          type="email"
          className="input-field"
          value={email2}
          onChange={(e) => { setEmail2(e.target.value); setError(""); }}
          placeholder="Re-enter your email"
          style={{ fontSize: 14 }}
          autoComplete="off"
          onKeyDown={(e) => e.key === "Enter" && handleConfirm()}
        />
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ padding: "8px 12px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, fontSize: 13, color: "#dc2626" }}
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={handleConfirm}
        disabled={!email1 || !email2}
        className="btn btn-primary"
        style={{ opacity: !email1 || !email2 ? 0.45 : 1, borderRadius: 10, padding: "10px", fontSize: 14 }}
      >
        Confirm & save email
      </button>

      <p style={{ fontSize: 12, color: "#a0a0b0", lineHeight: 1.5 }}>
        Used only for PIN recovery via magic link. Never shown publicly or shared.
      </p>
    </div>
  );
});
