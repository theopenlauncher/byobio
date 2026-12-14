"use client";

import { memo, useCallback, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { getPage } from "@/lib/firebase";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "BYObio";

export const AuthCard = memo(function AuthCard({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", background: "#f7f7f8", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: "easeOut" }} style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 32 }}>
          <div style={{ width: 32, height: 32, background: "#18181b", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="16" height="16" viewBox="0 0 14 14" fill="none"><path d="M2 7h10M7 2l5 5-5 5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: 18, color: "#0f0f11" }}>{APP_NAME}</span>
        </div>
        <div style={{ background: "#fff", border: "1.5px solid #e4e4e7", borderRadius: 20, padding: 32, boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}>
          {children}
        </div>
      </motion.div>
    </div>
  );
});

export function ErrBox({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div style={{ padding: "10px 14px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, fontSize: 13, color: "#dc2626", lineHeight: 1.5 }}>
      {message}
    </div>
  );
}

export const PinDots = memo(function PinDots({ filled }: { filled: number }) {
  return (
    <div style={{ display: "flex", gap: 10, justifyContent: "center", margin: "10px 0 14px" }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} style={{ width: 13, height: 13, borderRadius: "50%", background: i < filled ? "#18181b" : "transparent", border: "2px solid " + (i < filled ? "#18181b" : "#d1d5db"), transition: "background 0.12s, border-color 0.12s" }} />
      ))}
    </div>
  );
});

export const PinInput = memo(function PinInput({ value, onChange, onSubmit, disabled, autoFocus, placeholder }: {
  value: string; onChange: (v: string) => void; onSubmit: () => void;
  disabled?: boolean; autoFocus?: boolean; placeholder?: string;
}) {
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value.replace(/\D/g, "").slice(0, 6));
  }, [onChange]);
  const handleKey = useCallback((e: React.KeyboardEvent) => { if (e.key === "Enter") onSubmit(); }, [onSubmit]);
  return (
    <>
      <PinDots filled={value.length} />
      <input type="password" inputMode="numeric" pattern="[0-9]*" value={value} onChange={handleChange}
        onKeyDown={handleKey} disabled={disabled} autoFocus={autoFocus} placeholder={placeholder || "Enter PIN"}
        className="input-field" style={{ textAlign: "center", fontSize: 22, letterSpacing: 10, paddingLeft: 0, paddingRight: 0 }} />
    </>
  );
});

// Username input with availability check
export const UsernameInput = memo(function UsernameInput({ value, onChange, onSubmit }: {
  value: string; onChange: (v: string) => void; onSubmit: () => void;
}) {
  const [status, setStatus] = useState<"idle" | "checking" | "available" | "taken">("idle");

  useEffect(() => {
    if (!value || value.length < 2) { setStatus("idle"); return; }
    setStatus("checking");
    const timer = setTimeout(async () => {
      const page = await getPage(value);
      setStatus(page ? "taken" : "available");
    }, 500);
    return () => clearTimeout(timer);
  }, [value]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ""));
  }, [onChange]);
  const handleKey = useCallback((e: React.KeyboardEvent) => { if (e.key === "Enter") onSubmit(); }, [onSubmit]);

  const statusColor = status === "available" ? "#16a34a" : status === "taken" ? "#6b6b7b" : "transparent";
  const statusText = status === "available" ? "✓ Available" : status === "taken" ? "Page exists — enter PIN to edit" : status === "checking" ? "Checking…" : "";

  return (
    <div>
      <div style={{ position: "relative" }}>
        <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: "#a0a0b0", pointerEvents: "none", userSelect: "none" }}>byobio.app/</span>
        <input type="text" value={value} onChange={handleChange} onKeyDown={handleKey}
          placeholder="yourname" autoFocus autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
          className="input-field" style={{ paddingLeft: 92, fontSize: 15 }} />
      </div>
      {statusText && (
        <p style={{ fontSize: 12, color: statusColor, marginTop: 5, fontWeight: 500, minHeight: 16 }}>{statusText}</p>
      )}
      {value.length > 0 && value.length < 2 && (
        <p style={{ fontSize: 12, color: "#a0a0b0", marginTop: 5 }}>Username must be at least 2 characters</p>
      )}
    </div>
  );
});
