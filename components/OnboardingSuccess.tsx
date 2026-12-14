"use client";

import { motion } from "framer-motion";
import { useState } from "react";

interface Props {
  username: string;
  onContinue: () => void;
}

export default function OnboardingSuccess({ username, onContinue }: Props) {
  const [copied, setCopied] = useState(false);
  const pageUrl = typeof window !== "undefined"
    ? `${window.location.origin}/${username}`
    : `https://byobio.app/${username}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(pageUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f7f7f8", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        style={{ width: "100%", maxWidth: 440, textAlign: "center" }}
      >
        {/* Success icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.15, duration: 0.4, type: "spring", stiffness: 200 }}
          style={{ width: 72, height: 72, background: "#f0fdf4", border: "2px solid #bbf7d0", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px", fontSize: 32 }}
        >
          🎉
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.35 }}>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: "#0f0f11", letterSpacing: "-0.02em", marginBottom: 8 }}>
            Your page is live!
          </h1>
          <p style={{ fontSize: 15, color: "#6b6b7b", lineHeight: 1.6, marginBottom: 28 }}>
            <strong>@{username}</strong> is ready to share. Copy your link and put it everywhere.
          </p>
        </motion.div>

        {/* URL display */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.35 }}
          style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: 14, padding: 20, marginBottom: 16 }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: "#a0a0b0", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.05em" }}>Your page URL</p>
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ flex: 1, background: "#f7f7f8", borderRadius: 10, padding: "10px 14px", fontSize: 14, fontWeight: 500, color: "#0f0f11", textAlign: "left", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {pageUrl}
            </div>
            <button onClick={handleCopy} className="btn btn-primary" style={{ flexShrink: 0, fontSize: 13, padding: "10px 16px" }}>
              {copied ? "✓ Copied!" : "Copy"}
            </button>
          </div>
        </motion.div>

        {/* Share options */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.42, duration: 0.35 }}
          style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          <a href={`https://twitter.com/intent/tweet?text=Check out my links!&url=${encodeURIComponent(pageUrl)}`}
            target="_blank" rel="noopener noreferrer"
            style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, background: "#000", color: "white", borderRadius: 10, padding: "10px", fontSize: 13, fontWeight: 500, textDecoration: "none" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
            Share on X
          </a>
          <button
            onClick={() => { if (navigator.share) navigator.share({ title: `@${username} on BYObio`, url: pageUrl }); else handleCopy(); }}
            style={{ flex: 1, background: "#f4f4f5", border: "1.5px solid var(--border)", borderRadius: 10, padding: "10px", fontSize: 13, fontWeight: 500, color: "#0f0f11", cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="11" cy="2.5" r="1.5" stroke="currentColor" strokeWidth="1.2" /><circle cx="11" cy="11.5" r="1.5" stroke="currentColor" strokeWidth="1.2" /><circle cx="3" cy="7" r="1.5" stroke="currentColor" strokeWidth="1.2" /><path d="M4.4 6.2L9.6 3.7M4.4 7.8l5.2 2.5" stroke="currentColor" strokeWidth="1.2" /></svg>
            More options
          </button>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.35 }}>
          <button onClick={onContinue} className="btn btn-secondary" style={{ width: "100%", padding: "12px", fontSize: 14, borderRadius: 12 }}>
            Go to dashboard — add your links →
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
