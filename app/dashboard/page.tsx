"use client";

import { useState, useCallback, useRef, useMemo, useEffect, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import {
  getPage, createOrUpdatePage,
  PageData, LinkItem, PageTheme, DEFAULT_THEME,
} from "@/lib/firebase";
import { detectSocialPlatform, THEMES, BUTTON_STYLES, getThemeBg } from "@/lib/themes";
import { resolveAvatar } from "@/lib/avatar";
import { isValidPin } from "@/lib/auth";
import AnalyticsDashboard from "@/components/AnalyticsDashboard";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Lynkz";
function generateId() { return Math.random().toString(36).slice(2, 10); }

// ── Small UI primitives ───────────────────────────────────────────────────────
function Label({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 12, fontWeight: 600, color: "#6b6b7b", marginBottom: 6 }}>{children}</p>;
}
function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>
      <div style={{ padding: "13px 20px", borderBottom: "1px solid var(--border)" }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: "#0f0f11" }}>{title}</p>
      </div>
      <div style={{ padding: 20 }}>{children}</div>
    </div>
  );
}
function ErrorBox({ message }: { message: string }) {
  return <div style={{ padding: "10px 14px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, fontSize: 13, color: "#dc2626", lineHeight: 1.5 }}>{message}</div>;
}
function PinDots({ length, filled }: { length: number; filled: number }) {
  return (
    <div style={{ display: "flex", gap: 10, justifyContent: "center", margin: "8px 0" }}>
      {Array.from({ length }).map((_, i) => (
        <motion.div key={i} animate={{ scale: i < filled ? 1.1 : 1 }} transition={{ duration: 0.1 }}
          style={{ width: 14, height: 14, borderRadius: "50%", background: i < filled ? "#18181b" : "transparent", border: "2px solid " + (i < filled ? "#18181b" : "#d1d5db"), transition: "background 0.15s" }} />
      ))}
    </div>
  );
}

// ── Link Row (memoized) ───────────────────────────────────────────────────────
const LinkRow = memo(function LinkRow({ link, onUpdate, onDelete, onToggle }: {
  link: LinkItem; onUpdate: (l: LinkItem) => void; onDelete: () => void; onToggle: () => void;
}) {
  const social = detectSocialPlatform(link.url);
  return (
    <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.2 }}
      style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: 12, padding: 14, opacity: link.active ? 1 : 0.55 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        {social ? (
          <div style={{ width: 28, height: 28, borderRadius: 8, background: social.color + "15", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill={social.color}><path d={social.icon} /></svg>
          </div>
        ) : (
          <div style={{ width: 28, height: 28, borderRadius: 8, background: "#f4f4f5", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M5 2.5h-2a1 1 0 00-1 1v6a1 1 0 001 1h6a1 1 0 001-1v-2M7 1.5h3.5v3.5M10.5 1.5L5 7" stroke="#6b6b7b" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 13, fontWeight: 500, color: "#0f0f11", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{link.title || "Untitled link"}</p>
          {social && <p style={{ fontSize: 11, color: social.color, fontWeight: 500 }}>{social.name}</p>}
        </div>
        <button onClick={onToggle} className={`toggle ${link.active ? "on" : "off"}`}><span className="toggle-thumb" /></button>
        <button onClick={onDelete} className="btn btn-danger" style={{ padding: "5px 8px", borderRadius: 8 }}>
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M1.5 3h10M4.5 3V2a1 1 0 012 0v1M5 5.5v4M8 5.5v4M2.5 3l.7 7.5a1 1 0 001 .9h4.6a1 1 0 001-.9l.7-7.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>
        </button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <input className="input-field" value={link.title} onChange={(e) => onUpdate({ ...link, title: e.target.value })} placeholder="Link title" style={{ fontSize: 13 }} />
        <input className="input-field" type="url" value={link.url} onChange={(e) => onUpdate({ ...link, url: e.target.value })} placeholder="https://example.com" style={{ fontSize: 13 }} />
      </div>
    </motion.div>
  );
});

// ── Theme Picker ──────────────────────────────────────────────────────────────
const ThemePicker = memo(function ThemePicker({ theme, onChange }: { theme: PageTheme; onChange: (t: PageTheme) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <Label>Color theme</Label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
          {THEMES.map((t) => (
            <button key={t.id} onClick={() => onChange({ ...theme, ...t, buttonStyle: theme.buttonStyle })}
              style={{ border: theme.id === t.id ? "2.5px solid #18181b" : "1.5px solid var(--border)", borderRadius: 10, padding: 4, cursor: "pointer", background: "none" }}>
              <div style={{ width: "100%", aspectRatio: "1.5", borderRadius: 6, background: t.preview, border: "1px solid rgba(0,0,0,0.06)" }} />
              <span style={{ fontSize: 10, fontWeight: 500, color: "#6b6b7b", display: "block", marginTop: 4 }}>{t.name}</span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <Label>Button style</Label>
        <div style={{ display: "flex", gap: 8 }}>
          {BUTTON_STYLES.map((s) => (
            <button key={s.id} onClick={() => onChange({ ...theme, buttonStyle: s.id })}
              style={{ flex: 1, padding: "8px 0", background: theme.buttonStyle === s.id ? "#18181b" : "#f4f4f5", color: theme.buttonStyle === s.id ? "white" : "#6b6b7b", border: "1.5px solid " + (theme.buttonStyle === s.id ? "#18181b" : "var(--border)"), borderRadius: s.radius, cursor: "pointer", fontSize: 12, fontWeight: 500, fontFamily: "inherit" }}>
              {s.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
});

// ── Avatar Section ────────────────────────────────────────────────────────────
function AvatarSection({ username, currentUrl, onChange }: { username: string; currentUrl?: string; onChange: (url: string) => void }) {
  const displayUrl = resolveAvatar(username, currentUrl);
  const [inputVal, setInputVal] = useState(currentUrl || "");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", overflow: "hidden", border: "2px solid var(--border)", flexShrink: 0 }}>
          <img src={displayUrl} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(e) => { (e.target as HTMLImageElement).src = resolveAvatar(username); }} />
        </div>
        <div>
          <p style={{ fontSize: 13, fontWeight: 500, color: "#0f0f11", marginBottom: 3 }}>{currentUrl ? "Custom photo" : "Auto-generated avatar"}</p>
          <p style={{ fontSize: 12, color: "#a0a0b0", lineHeight: 1.5 }}>{currentUrl ? "Using your custom image URL" : "Based on your username via DiceBear"}</p>
          {currentUrl && <button onClick={() => { setInputVal(""); onChange(""); }} style={{ fontSize: 12, color: "#dc2626", background: "none", border: "none", cursor: "pointer", padding: 0, marginTop: 4, fontFamily: "inherit" }}>Remove → use auto avatar</button>}
        </div>
      </div>
      <div>
        <Label>Custom image URL (optional)</Label>
        <div style={{ display: "flex", gap: 8 }}>
          <input className="input-field" value={inputVal} onChange={(e) => setInputVal(e.target.value)} placeholder="https://example.com/photo.jpg" style={{ fontSize: 13 }} />
          <button className="btn btn-secondary" onClick={() => onChange(inputVal.trim())} style={{ flexShrink: 0, fontSize: 13 }}>Apply</button>
        </div>
        <p style={{ fontSize: 12, color: "#a0a0b0", marginTop: 6 }}>Paste a direct image link from Twitter, GitHub, LinkedIn, Imgur, etc.</p>
      </div>
    </div>
  );
}

// ── Live Preview (memoized, only re-renders when preview data changes) ────────
const LivePreview = memo(function LivePreview({ pageData, username }: { pageData: PageData | null; username: string }) {
  const theme = pageData?.theme || DEFAULT_THEME;
  const activeLinks = useMemo(() => pageData?.links?.filter((l) => l.active) || [], [pageData?.links]);
  const title = pageData?.title || username || "Your Name";
  const bio = pageData?.bio || "";
  const btnRadius = theme.buttonStyle === "pill" ? "999px" : theme.buttonStyle === "sharp" ? "4px" : "12px";
  const bg = useMemo(() => getThemeBg(theme), [theme]);

  return (
    <div style={{ position: "sticky", top: 72 }}>
      <div style={{ background: "#f4f4f5", border: "1.5px solid var(--border)", borderRadius: 14, overflow: "hidden", boxShadow: "0 4px 16px rgba(0,0,0,0.07)" }}>
        <div style={{ padding: "10px 14px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ display: "flex", gap: 5 }}>
            {["#ff5f57","#febc2e","#28c840"].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />)}
          </div>
          <div style={{ flex: 1, background: "white", border: "1px solid var(--border)", borderRadius: 6, padding: "3px 10px", fontSize: 11, color: "#a0a0b0", textAlign: "center" }}>
            lynkz.app/{username || "yourname"}
          </div>
        </div>
        <div style={{ background: bg, minHeight: 420, padding: "32px 20px 24px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", marginBottom: 12, overflow: "hidden", border: "3px solid " + (theme.cardColor + "80"), boxShadow: "0 4px 16px rgba(0,0,0,0.1)", flexShrink: 0 }}>
            <img src={resolveAvatar(username, pageData?.avatarUrl)} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <p style={{ fontWeight: 700, fontSize: 15, color: theme.textColor, marginBottom: 4, textAlign: "center" }}>{title}</p>
          {bio && <p style={{ fontSize: 12, color: theme.mutedColor, marginBottom: 16, textAlign: "center", maxWidth: 200, lineHeight: 1.5 }}>{bio}</p>}
          {!bio && <div style={{ marginBottom: 12 }} />}
          <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
            {activeLinks.length === 0
              ? <p style={{ fontSize: 12, color: theme.mutedColor, textAlign: "center", padding: "12px 0" }}>No active links yet</p>
              : activeLinks.map((link) => {
                  const social = detectSocialPlatform(link.url);
                  return (
                    <div key={link.id} style={{ background: theme.cardColor, borderRadius: btnRadius, padding: "10px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1px solid rgba(0,0,0,0.05)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                        {social && <svg width="13" height="13" viewBox="0 0 24 24" fill={social.color} style={{ flexShrink: 0 }}><path d={social.icon} /></svg>}
                        <span style={{ fontSize: 12, fontWeight: 500, color: theme.textColor, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{link.title || "Untitled"}</span>
                      </div>
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ color: theme.mutedColor, flexShrink: 0 }}><path d="M2.5 6h7M6 2.5L9.5 6 6 9.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </div>
                  );
                })
            }
          </div>
          <p style={{ fontSize: 10, color: theme.mutedColor + "99", marginTop: 20 }}>Made with {APP_NAME}</p>
        </div>
      </div>
      {username && (
        <a href={`/${username}`} target="_blank" rel="noopener noreferrer" style={{ display: "block", textAlign: "center", marginTop: 12, fontSize: 13, color: "#6b6b7b", textDecoration: "none", fontWeight: 500 }}>
          Open live page ↗
        </a>
      )}
    </div>
  );
});

// ── Magic Link Handler ────────────────────────────────────────────────────────
function MagicLinkHandler({ onSuccess }: { onSuccess: (username: string) => void }) {
  const params = useSearchParams();
  const magic = params.get("magic");
  const u = params.get("u");
  const [status, setStatus] = useState<"verifying" | "success" | "error">("verifying");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!magic || !u) { setStatus("error"); setError("Invalid magic link."); return; }
    fetch("/api/auth/magic-verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: magic, username: u }),
    }).then(r => r.json()).then(data => {
      if (data.success) { setStatus("success"); onSuccess(u); }
      else { setStatus("error"); setError(data.error || "Invalid link."); }
    }).catch(() => { setStatus("error"); setError("Connection error."); });
  }, [magic, u, onSuccess]);

  if (status === "verifying") return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f7f7f8" }}>
      <p style={{ fontSize: 15, color: "#6b6b7b" }}>Verifying your magic link…</p>
    </div>
  );
  if (status === "error") return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#f7f7f8", gap: 12 }}>
      <ErrorBox message={error} />
      <Link href="/dashboard" style={{ fontSize: 13, color: "#6b6b7b" }}>← Go to dashboard</Link>
    </div>
  );
  return null;
}

// ── Auth types ────────────────────────────────────────────────────────────────
type AuthStep = "username" | "new-pin" | "returning-pin" | "forgot";

// ── Main Dashboard ────────────────────────────────────────────────────────────
function DashboardInner() {
  const params = useSearchParams();
  const hasMagic = params.get("magic") && params.get("u");

  // Auth state
  const [step, setStep] = useState<AuthStep>("username");
  const [usernameInput, setUsernameInput] = useState(params.get("u") || "");
  const [pinInput, setPinInput] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [locked, setLocked] = useState(false);
  const [magicSent, setMagicSent] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);

  // Editor state
  const [activeUsername, setActiveUsername] = useState("");
  const [pageData, setPageData] = useState<PageData | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [activeTab, setActiveTab] = useState<"links" | "profile" | "design" | "analytics">("links");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleAutoSave = useCallback((data: PageData) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSaved(false);
    saveTimer.current = setTimeout(async () => {
      setSaving(true);
      try { await createOrUpdatePage(data.username, data); setSaved(true); setTimeout(() => setSaved(false), 2000); }
      catch { /* silent */ }
      finally { setSaving(false); }
    }, 800);
  }, []);

  const enterDashboard = useCallback(async (un: string) => {
    const page = await getPage(un);
    setPageData(page || { username: un, title: un, bio: "", links: [], theme: DEFAULT_THEME });
    setActiveUsername(un);
  }, []);

  // If magic link in URL, show verifier
  if (hasMagic && !activeUsername) {
    return <MagicLinkHandler onSuccess={enterDashboard} />;
  }

  // ── Step 1: Username check ────────────────────────────────────────────────
  const handleUsernameSubmit = async () => {
    const un = usernameInput.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (!un) return;
    setAuthLoading(true); setAuthError("");
    try {
      const existing = await getPage(un);
      if (existing) {
        // Check if page has no PIN (legacy page) - allow claiming
        const res = await fetch("/api/auth/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: un, pin: "CHECK_EXISTS" }),
        });
        const data = await res.json();
        if (data.noPin) {
          setIsClaiming(true);
          setStep("new-pin");
        } else {
          setIsClaiming(false);
          setStep("returning-pin");
        }
      } else {
        setIsClaiming(false);
        setStep("new-pin");
      }
      setUsernameInput(un);
    } catch { setAuthError("Connection error. Try again."); }
    finally { setAuthLoading(false); }
  };

  // ── Step 2a: Set PIN ──────────────────────────────────────────────────────
  const handleSetPin = async () => {
    if (!isValidPin(pinInput)) { setAuthError("PIN must be 4–6 digits."); return; }
    if (pinInput !== confirmPin) { setAuthError("PINs don't match."); return; }
    setAuthLoading(true); setAuthError("");
    try {
      const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: usernameInput, pin: pinInput, claim: isClaiming }),
      });
      const data = await res.json();
      if (!res.ok) { setAuthError(data.error || "Setup failed."); return; }
      await enterDashboard(usernameInput);
    } catch { setAuthError("Connection error. Try again."); }
    finally { setAuthLoading(false); }
  };

  // ── Step 2b: Verify PIN ───────────────────────────────────────────────────
  const handleVerifyPin = async () => {
    if (!pinInput) return;
    setAuthLoading(true); setAuthError("");
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: usernameInput, pin: pinInput }),
      });
      const data = await res.json();
      if (res.status === 429) { setLocked(true); setAuthError(data.error); return; }
      if (!res.ok) { setAuthError(data.error || "Incorrect PIN."); setPinInput(""); return; }
      await enterDashboard(usernameInput);
    } catch { setAuthError("Connection error. Try again."); }
    finally { setAuthLoading(false); }
  };

  // ── Forgot PIN: send magic link ───────────────────────────────────────────
  const handleForgotPin = async () => {
    setAuthLoading(true); setAuthError("");
    try {
      const res = await fetch("/api/auth/magic-send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: usernameInput }),
      });
      const data = await res.json();
      if (!res.ok) { setAuthError(data.error || "Failed to send email."); return; }
      setMagicSent(true);
    } catch { setAuthError("Connection error. Try again."); }
    finally { setAuthLoading(false); }
  };

  // ── Editor helpers ────────────────────────────────────────────────────────
  const update = useCallback((patch: Partial<PageData>) => {
    setPageData(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...patch };
      scheduleAutoSave(updated);
      return updated;
    });
  }, [scheduleAutoSave]);

  const updateLink = useCallback((id: string, link: LinkItem) => {
    setPageData(prev => {
      if (!prev) return prev;
      const updated = { ...prev, links: prev.links.map((l) => l.id === id ? link : l) };
      scheduleAutoSave(updated);
      return updated;
    });
  }, [scheduleAutoSave]);

  const deleteLink = useCallback((id: string) => {
    setPageData(prev => {
      if (!prev) return prev;
      const updated = { ...prev, links: prev.links.filter((l) => l.id !== id) };
      scheduleAutoSave(updated);
      return updated;
    });
  }, [scheduleAutoSave]);

  const toggleLink = useCallback((id: string) => {
    setPageData(prev => {
      if (!prev) return prev;
      const updated = { ...prev, links: prev.links.map((l) => l.id === id ? { ...l, active: !l.active } : l) };
      scheduleAutoSave(updated);
      return updated;
    });
  }, [scheduleAutoSave]);

  const addLink = useCallback(() => {
    if (!newTitle.trim()) return;
    const link: LinkItem = { id: generateId(), title: newTitle.trim(), url: newUrl.trim(), active: true };
    setPageData(prev => {
      if (!prev) return prev;
      const updated = { ...prev, links: [...prev.links, link] };
      scheduleAutoSave(updated);
      return updated;
    });
    setNewTitle(""); setNewUrl("");
  }, [newTitle, newUrl, scheduleAutoSave]);

  const tabs = [
    { id: "links" as const, label: "Links" },
    { id: "profile" as const, label: "Profile" },
    { id: "design" as const, label: "Design" },
    { id: "analytics" as const, label: "Analytics" },
  ];

  // ── Auth card wrapper ─────────────────────────────────────────────────────
  const AuthCard = ({ children }: { children: React.ReactNode }) => (
    <div style={{ minHeight: "100vh", background: "#f7f7f8", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 32 }}>
          <div style={{ width: 32, height: 32, background: "#18181b", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="16" height="16" viewBox="0 0 14 14" fill="none"><path d="M2 7h10M7 2l5 5-5 5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: 18, color: "#0f0f11" }}>{APP_NAME}</span>
        </div>
        <div style={{ background: "#fff", border: "1.5px solid var(--border)", borderRadius: 20, padding: 32, boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}>
          {children}
        </div>
      </motion.div>
    </div>
  );

  // ── Render auth screens ───────────────────────────────────────────────────
  if (!activeUsername) {
    // Username step
    if (step === "username") return (
      <AuthCard>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: "#0f0f11", marginBottom: 6, letterSpacing: "-0.02em" }}>Welcome to {APP_NAME}</h1>
        <p style={{ fontSize: 14, color: "#6b6b7b", marginBottom: 28, lineHeight: 1.5 }}>Enter your username to create or access your link page.</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: "#a0a0b0", pointerEvents: "none" }}>lynkz.app/</span>
            <input className="input-field" value={usernameInput} onChange={(e) => setUsernameInput(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ""))} onKeyDown={(e) => e.key === "Enter" && handleUsernameSubmit()} placeholder="yourname" style={{ paddingLeft: 92, fontSize: 15 }} autoFocus />
          </div>
          {authError && <ErrorBox message={authError} />}
          <button onClick={handleUsernameSubmit} disabled={authLoading || !usernameInput.trim()} className="btn btn-primary" style={{ width: "100%", padding: "12px", fontSize: 15, borderRadius: 12, opacity: authLoading || !usernameInput.trim() ? 0.5 : 1 }}>
            {authLoading ? "Checking…" : "Continue →"}
          </button>
        </div>
        <p style={{ fontSize: 12, color: "#a0a0b0", marginTop: 16, textAlign: "center" }}>New users set a PIN · Returning users verify theirs</p>
      </AuthCard>
    );

    // New PIN step
    if (step === "new-pin") return (
      <AuthCard>
        <button onClick={() => { setStep("username"); setAuthError(""); setPinInput(""); setConfirmPin(""); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "#6b6b7b", marginBottom: 20, padding: 0, fontFamily: "inherit" }}>← Back</button>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "#f0fdf4", border: "1px solid #bbf7d0", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 1a5 5 0 00-5 5v2H3a1 1 0 00-1 1v7a1 1 0 001 1h12a1 1 0 001-1V9a1 1 0 00-1-1h-1V6a5 5 0 00-5-5zm3 7H6V6a3 3 0 116 0v2z" fill="#16a34a" /></svg>
          </div>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 700, color: "#0f0f11", letterSpacing: "-0.02em" }}>{isClaiming ? "Claim your page" : "Create your PIN"}</h1>
            <p style={{ fontSize: 12, color: "#6b6b7b" }}>@{usernameInput} · {isClaiming ? "Existing page, no PIN set" : "New page"}</p>
          </div>
        </div>
        {isClaiming && (
          <div style={{ marginBottom: 16, padding: "10px 14px", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, fontSize: 13, color: "#92400e" }}>
            This page was created before PINs were added. Set a PIN to claim it.
          </div>
        )}
        <p style={{ fontSize: 14, color: "#6b6b7b", marginBottom: 24, lineHeight: 1.5 }}>Set a 4–6 digit PIN. You&apos;ll need it every time you want to edit.</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <Label>Choose a PIN</Label>
            <PinDots length={6} filled={pinInput.length} />
            <input className="input-field" type="password" inputMode="numeric" value={pinInput} onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 6))} onKeyDown={(e) => e.key === "Enter" && handleSetPin()} placeholder="4–6 digits" style={{ textAlign: "center", fontSize: 20, letterSpacing: 8 }} autoFocus />
          </div>
          <div>
            <Label>Confirm PIN</Label>
            <PinDots length={6} filled={confirmPin.length} />
            <input className="input-field" type="password" inputMode="numeric" value={confirmPin} onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 6))} onKeyDown={(e) => e.key === "Enter" && handleSetPin()} placeholder="Re-enter PIN" style={{ textAlign: "center", fontSize: 20, letterSpacing: 8 }} />
          </div>
          {authError && <ErrorBox message={authError} />}
          <button onClick={handleSetPin} disabled={authLoading || !pinInput || !confirmPin} className="btn btn-primary" style={{ width: "100%", padding: "12px", fontSize: 15, borderRadius: 12, opacity: authLoading || !pinInput || !confirmPin ? 0.5 : 1 }}>
            {authLoading ? (isClaiming ? "Claiming page…" : "Creating page…") : (isClaiming ? "Claim page →" : "Create page →")}
          </button>
        </div>
        <div style={{ marginTop: 16, padding: "10px 14px", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, fontSize: 12, color: "#92400e" }}>
          ⚠️ No PIN recovery without a recovery email set. Write it down.
        </div>
      </AuthCard>
    );

    // Returning PIN step
    if (step === "returning-pin") return (
      <AuthCard>
        <button onClick={() => { setStep("username"); setAuthError(""); setPinInput(""); setLocked(false); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "#6b6b7b", marginBottom: 20, padding: 0, fontFamily: "inherit" }}>← Back</button>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "#f5f3ff", border: "1px solid #ddd6fe", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 1a5 5 0 00-5 5v2H3a1 1 0 00-1 1v7a1 1 0 001 1h12a1 1 0 001-1V9a1 1 0 00-1-1h-1V6a5 5 0 00-5-5zm3 7H6V6a3 3 0 116 0v2z" fill="#7c3aed" /></svg>
          </div>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 700, color: "#0f0f11", letterSpacing: "-0.02em" }}>Enter your PIN</h1>
            <p style={{ fontSize: 12, color: "#6b6b7b" }}>@{usernameInput}</p>
          </div>
        </div>
        <p style={{ fontSize: 14, color: "#6b6b7b", marginBottom: 24, lineHeight: 1.5 }}>3 wrong attempts locks you out for 24 hours.</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <PinDots length={6} filled={pinInput.length} />
            <input className="input-field" type="password" inputMode="numeric" value={pinInput} onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 6))} onKeyDown={(e) => e.key === "Enter" && handleVerifyPin()} placeholder="Your PIN" style={{ textAlign: "center", fontSize: 20, letterSpacing: 8 }} disabled={locked} autoFocus />
          </div>
          {authError && <ErrorBox message={authError} />}
          {!locked && (
            <button onClick={handleVerifyPin} disabled={authLoading || !pinInput} className="btn btn-primary" style={{ width: "100%", padding: "12px", fontSize: 15, borderRadius: 12, opacity: authLoading || !pinInput ? 0.5 : 1 }}>
              {authLoading ? "Verifying…" : "Access dashboard →"}
            </button>
          )}
          <button onClick={() => { setStep("forgot"); setAuthError(""); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "#6b6b7b", fontFamily: "inherit", textDecoration: "underline" }}>
            Forgot PIN?
          </button>
        </div>
      </AuthCard>
    );

    // Forgot PIN step
    if (step === "forgot") return (
      <AuthCard>
        <button onClick={() => { setStep("returning-pin"); setAuthError(""); setMagicSent(false); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "#6b6b7b", marginBottom: 20, padding: 0, fontFamily: "inherit" }}>← Back</button>
        <h1 style={{ fontSize: 18, fontWeight: 700, color: "#0f0f11", marginBottom: 6, letterSpacing: "-0.02em" }}>Forgot PIN</h1>
        <p style={{ fontSize: 14, color: "#6b6b7b", marginBottom: 24, lineHeight: 1.5 }}>
          We&apos;ll send a magic link to the recovery email on your account for <strong>@{usernameInput}</strong>.
        </p>
        {magicSent ? (
          <div style={{ padding: "14px 16px", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, fontSize: 14, color: "#166534", lineHeight: 1.6 }}>
            ✅ Magic link sent! Check your email. The link expires in 15 minutes.
          </div>
        ) : (
          <>
            {authError && <ErrorBox message={authError} />}
            <button onClick={handleForgotPin} disabled={authLoading} className="btn btn-primary" style={{ width: "100%", padding: "12px", fontSize: 15, borderRadius: 12, opacity: authLoading ? 0.5 : 1, marginTop: authError ? 12 : 0 }}>
              {authLoading ? "Sending…" : "Send magic link →"}
            </button>
            <p style={{ fontSize: 12, color: "#a0a0b0", marginTop: 12, textAlign: "center", lineHeight: 1.5 }}>
              No recovery email set? You&apos;ll need to contact support or create a new page.
            </p>
          </>
        )}
      </AuthCard>
    );
  }

  // ── Main editor ───────────────────────────────────────────────────────────
  const hasEmail = !!(pageData as unknown as { email?: string })?.email;
  return (
    <div style={{ minHeight: "100vh", background: "#f7f7f8" }}>
      {/* Email warning banner */}
      <AnimatePresence>
        {!hasEmail && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ overflow: "hidden", position: "fixed", top: 56, left: 0, right: 0, zIndex: 49 }}
          >
            <div style={{ background: "#fffbeb", borderBottom: "1px solid #fde68a", padding: "8px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
                  <path d="M7 1L13 12H1L7 1z" stroke="#d97706" strokeWidth="1.3" strokeLinejoin="round" />
                  <path d="M7 5.5v3M7 10v.5" stroke="#d97706" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
                <p style={{ fontSize: 13, color: "#92400e" }}>
                  <strong>No recovery email set.</strong> If you forget your PIN, you won't be able to recover access.
                </p>
              </div>
              <button
                onClick={() => setActiveTab("profile")}
                style={{ background: "#d97706", color: "white", border: "none", borderRadius: 7, padding: "5px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap", flexShrink: 0 }}
              >
                Add email →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Top bar */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(255,255,255,0.95)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--border)", height: 56, display: "flex", alignItems: "center", padding: "0 20px", gap: 16 }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 7, textDecoration: "none", flexShrink: 0 }}>
          <div style={{ width: 26, height: 26, background: "#18181b", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none"><path d="M2 7h10M7 2l5 5-5 5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: 14, color: "#0f0f11" }}>{APP_NAME}</span>
        </Link>
        <div style={{ width: 1, height: 20, background: "var(--border)" }} />
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 13, color: "#6b6b7b" }}>@{activeUsername}</span>
          <button onClick={() => { setActiveUsername(""); setPageData(null); setStep("username"); setPinInput(""); setAuthError(""); setUsernameInput(""); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 11, color: "#a0a0b0", padding: "2px 6px", fontFamily: "inherit" }}>(switch)</button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <AnimatePresence>
            {saving && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ fontSize: 12, color: "#a0a0b0" }}>Saving…</motion.span>}
            {saved && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ fontSize: 12, color: "#16a34a", display: "flex", alignItems: "center", gap: 4 }}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>Saved
            </motion.span>}
          </AnimatePresence>
          <button onClick={() => navigator.clipboard.writeText(`${window.location.origin}/${activeUsername}`)} className="btn btn-secondary" style={{ fontSize: 12, padding: "6px 12px" }}>Copy link</button>
          <a href={`/${activeUsername}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ fontSize: 12, padding: "6px 14px" }}>View page ↗</a>
        </div>
      </div>

      {/* Editor grid */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: `${hasEmail ? "72px" : "108px"} 20px 40px`, display: "grid", gridTemplateColumns: activeTab === "analytics" ? "1fr" : "1fr 340px", gap: 20, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Tabs */}
          <div style={{ display: "flex", gap: 4, background: "#fff", border: "1.5px solid var(--border)", borderRadius: 12, padding: 4 }}>
            {tabs.map((t) => (
              <button key={t.id} onClick={() => setActiveTab(t.id)} style={{ flex: 1, padding: "7px 0", borderRadius: 8, border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 13, fontWeight: 500, background: activeTab === t.id ? "#18181b" : "transparent", color: activeTab === t.id ? "white" : "#6b6b7b", transition: "all 0.15s" }}>
                {t.label}
              </button>
            ))}
          </div>

          {/* Links tab */}
          {activeTab === "links" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <SectionCard title="Add a link">
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <input className="input-field" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addLink()} placeholder="Title — e.g. My YouTube Channel" />
                  <input className="input-field" type="url" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addLink()} placeholder="URL — https://youtube.com/..." />
                  {newUrl && detectSocialPlatform(newUrl) && (() => {
                    const s = detectSocialPlatform(newUrl)!;
                    return <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 10px", background: s.color + "10", borderRadius: 8, fontSize: 12, color: s.color, fontWeight: 500 }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill={s.color}><path d={s.icon} /></svg>Detected: {s.name}
                    </div>;
                  })()}
                  <button onClick={addLink} disabled={!newTitle.trim()} className="btn btn-primary" style={{ width: "100%", padding: "10px", borderRadius: 10, opacity: !newTitle.trim() ? 0.4 : 1 }}>+ Add link</button>
                </div>
              </SectionCard>
              <SectionCard title={`Your links (${pageData?.links?.length || 0})`}>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <AnimatePresence>
                    {(!pageData?.links || pageData.links.length === 0)
                      ? <p style={{ fontSize: 13, color: "#a0a0b0", textAlign: "center", padding: "24px 0" }}>No links yet. Add your first one above.</p>
                      : pageData.links.map((link) => (
                          <LinkRow key={link.id} link={link} onUpdate={(l) => updateLink(link.id, l)} onDelete={() => deleteLink(link.id)} onToggle={() => toggleLink(link.id)} />
                        ))
                    }
                  </AnimatePresence>
                </div>
              </SectionCard>
            </motion.div>
          )}

          {/* Profile tab */}
          {activeTab === "profile" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <SectionCard title="Profile">
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <AvatarSection username={activeUsername} currentUrl={pageData?.avatarUrl} onChange={(url) => update({ avatarUrl: url })} />
                  <hr className="divider" />
                  <div><Label>Display name</Label><input className="input-field" value={pageData?.title || ""} onChange={(e) => update({ title: e.target.value })} placeholder="Your Name" /></div>
                  <div><Label>Bio</Label><textarea className="input-field" value={pageData?.bio || ""} onChange={(e) => update({ bio: e.target.value })} placeholder="A short bio about you…" rows={3} style={{ resize: "vertical", fontFamily: "inherit" }} /></div>
                  <hr className="divider" />
                  <div>
                    <Label>Recovery email (for magic link login)</Label>
                    <input className="input-field" type="email" value={(pageData as PageData & { email?: string })?.email || ""} onChange={(e) => update({ email: e.target.value } as Partial<PageData>)} placeholder="you@example.com" />
                    <p style={{ fontSize: 12, color: "#a0a0b0", marginTop: 6 }}>Used only for PIN recovery. Never shared.</p>
                  </div>
                  <hr className="divider" />
                  <div>
                    <Label>Your page URL</Label>
                    <div style={{ display: "flex", gap: 8 }}>
                      <div style={{ flex: 1, background: "#f7f7f8", border: "1.5px solid var(--border)", borderRadius: 12, padding: "10px 14px", fontSize: 14, color: "#6b6b7b" }}>
                        lynkz.app/<strong style={{ color: "#0f0f11" }}>{activeUsername}</strong>
                      </div>
                      <button className="btn btn-secondary" onClick={() => navigator.clipboard.writeText(`${window.location.origin}/${activeUsername}`)} style={{ flexShrink: 0 }}>Copy</button>
                    </div>
                  </div>
                </div>
              </SectionCard>
            </motion.div>
          )}

          {/* Design tab */}
          {activeTab === "design" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <SectionCard title="Page design">
                <ThemePicker theme={pageData?.theme || DEFAULT_THEME} onChange={(t) => update({ theme: t })} />
              </SectionCard>
            </motion.div>
          )}

          {/* Analytics tab */}
          {activeTab === "analytics" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <AnalyticsDashboard username={activeUsername} />
            </motion.div>
          )}
        </div>

        {/* Preview col - hidden on analytics tab */}
        {activeTab !== "analytics" && (
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: "#a0a0b0", marginBottom: 10, letterSpacing: "0.05em", textTransform: "uppercase" }}>Live preview</p>
            <LivePreview pageData={pageData} username={activeUsername} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#f7f7f8", display: "flex", alignItems: "center", justifyContent: "center" }}><p style={{ color: "#a0a0b0", fontSize: 14 }}>Loading…</p></div>}>
      <DashboardInner />
    </Suspense>
  );
}
