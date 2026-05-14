"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const EMOJI_GROUPS = [
  { label: "Popular", emojis: ["🔗", "⭐", "🎯", "🚀", "💡", "🎨", "📱", "💻", "🛒", "📧", "📞", "💬", "🎵", "📸", "🎬", "📝", "💼", "🌐", "❤️", "🔥"] },
  { label: "Social", emojis: ["📺", "🐦", "📸", "🎮", "🎙️", "🎤", "📻", "📡", "🗞️", "📰"] },
  { label: "Business", emojis: ["💰", "📊", "📈", "🤝", "🏆", "🎁", "📦", "🛍️", "💳", "🏦"] },
  { label: "Creative", emojis: ["🎨", "✏️", "🖌️", "📷", "🎬", "🎭", "🎪", "🖼️", "🎵", "🎸"] },
  { label: "Other", emojis: ["🌟", "✨", "💫", "⚡", "🌈", "🍀", "🌸", "🌺", "🦋", "🌙"] },
];

interface Props {
  value?: string;
  onChange: (emoji: string) => void;
}

export default function EmojiPicker({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative", display: "inline-block" }}>
      <button
        onClick={() => setOpen(o => !o)}
        title="Pick an icon"
        style={{ width: 38, height: 38, borderRadius: 9, border: "1.5px solid var(--border)", background: "var(--bg-secondary)", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s", flexShrink: 0 }}
        onMouseOver={e => (e.currentTarget.style.borderColor = "var(--border-hover)")}
        onMouseOut={e => (e.currentTarget.style.borderColor = "var(--border)")}
      >
        {value || "😀"}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 4 }}
            transition={{ duration: 0.15 }}
            style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, zIndex: 100, background: "white", border: "1.5px solid var(--border)", borderRadius: 14, boxShadow: "0 12px 40px rgba(0,0,0,0.12)", width: 260, overflow: "hidden" }}
          >
            {/* Group tabs */}
            <div style={{ display: "flex", borderBottom: "1px solid var(--border)", padding: "6px 8px", gap: 2, overflowX: "auto" }}>
              {EMOJI_GROUPS.map((g, i) => (
                <button key={g.label} onClick={() => setActiveGroup(i)}
                  style={{ padding: "4px 8px", borderRadius: 6, border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 11, fontWeight: 500, background: activeGroup === i ? "#18181b" : "transparent", color: activeGroup === i ? "white" : "var(--text-muted)", whiteSpace: "nowrap", transition: "all 0.12s" }}>
                  {g.label}
                </button>
              ))}
            </div>

            {/* Emoji grid */}
            <div style={{ padding: "10px 10px 12px", display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 2 }}>
              {/* Clear option */}
              <button onClick={() => { onChange(""); setOpen(false); }}
                style={{ aspectRatio: "1", borderRadius: 6, border: "1px dashed var(--border)", background: "none", cursor: "pointer", fontSize: 11, color: "var(--text-subtle)", display: "flex", alignItems: "center", justifyContent: "center", gridColumn: "span 2", transition: "all 0.12s" }}
                title="No icon">
                None
              </button>
              {EMOJI_GROUPS[activeGroup].emojis.map(emoji => (
                <button key={emoji} onClick={() => { onChange(emoji); setOpen(false); }}
                  style={{ aspectRatio: "1", borderRadius: 6, border: value === emoji ? "2px solid #18181b" : "1px solid transparent", background: value === emoji ? "#f4f4f5" : "none", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.12s" }}
                  onMouseOver={e => { if (value !== emoji) e.currentTarget.style.background = "#f4f4f5"; }}
                  onMouseOut={e => { if (value !== emoji) e.currentTarget.style.background = "none"; }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
