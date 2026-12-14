"use client";

import { useState, useCallback, useRef, useMemo, useEffect, memo, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  getPage, createOrUpdatePage,
  PageData, LinkItem, PageTheme, DEFAULT_THEME,
} from "@/lib/firebase";
import { detectSocialPlatform, THEMES, BUTTON_STYLES, getThemeBg, BG_ANIMATIONS } from "@/lib/themes";
import { resolveAvatar } from "@/lib/avatar";
import { isValidPin } from "@/lib/auth";
import AnalyticsDashboard from "@/components/AnalyticsDashboard";
import { AuthCard, ErrBox, PinInput, UsernameInput } from "@/components/AuthComponents";
import { EmailConfirm } from "@/components/EmailConfirm";
import { SortableLinkList } from "@/components/SortableLinkList";
import QRCodeGenerator from "@/components/QRCodeGenerator";
import OnboardingSuccess from "@/components/OnboardingSuccess";
import { DashboardSidebar } from "@/components/DashboardSidebar";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "BYObio";
function generateId() { return Math.random().toString(36).slice(2, 10); }

function normalizeUrl(url: string): { url: string; warning: string | null } {
  if (!url) return { url, warning: null };
  if (url.startsWith("http://") || url.startsWith("https://")) return { url, warning: null };
  if (url.includes(".")) return { url: `https://${url}`, warning: "Added https:// automatically" };
  return { url, warning: "This doesn't look like a valid URL" };
}

function Label({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 6 }}>{children}</p>;
}
function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "white", border: "1.5px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>
      <div style={{ padding: "13px 20px", borderBottom: "1px solid var(--border)" }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>{title}</p>
      </div>
      <div style={{ padding: 20 }}>{children}</div>
    </div>
  );
}

// ── Theme Picker ──────────────────────────────────────────────────────────────
const ThemePicker = memo(function ThemePicker({ theme, onChange }: { theme: PageTheme; onChange: (t: PageTheme) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <Label>Color theme</Label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
          {THEMES.map((t) => (
            <button key={t.id} onClick={() => onChange({ ...theme, ...t, buttonStyle: theme.buttonStyle, bgAnimation: theme.bgAnimation })}
              style={{ border: theme.id === t.id ? "2.5px solid #18181b" : "1.5px solid var(--border)", borderRadius: 10, padding: 4, cursor: "pointer", background: "none" }}>
              <div style={{ width: "100%", aspectRatio: "1.5", borderRadius: 6, background: t.preview, border: "1px solid rgba(0,0,0,0.06)" }} />
              <span style={{ fontSize: 10, fontWeight: 500, color: "var(--text-muted)", display: "block", marginTop: 4 }}>{t.name}</span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <Label>Button style</Label>
        <div style={{ display: "flex", gap: 8 }}>
          {BUTTON_STYLES.map((s) => (
            <button key={s.id} onClick={() => onChange({ ...theme, buttonStyle: s.id })}
              style={{ flex: 1, padding: "8px 0", background: theme.buttonStyle === s.id ? "#18181b" : "#f4f4f5", color: theme.buttonStyle === s.id ? "white" : "var(--text-muted)", border: "1.5px solid " + (theme.buttonStyle === s.id ? "#18181b" : "var(--border)"), borderRadius: s.radius, cursor: "pointer", fontSize: 12, fontWeight: 500, fontFamily: "inherit" }}>
              {s.name}
            </button>
          ))}
        </div>
      </div>
      <div>
        <Label>Background animation</Label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {BG_ANIMATIONS.map((a) => (
            <button key={a.id} onClick={() => onChange({ ...theme, bgAnimation: a.id as PageTheme["bgAnimation"] })}
              style={{ padding: "10px 12px", background: theme.bgAnimation === a.id ? "#18181b" : "#f4f4f5", color: theme.bgAnimation === a.id ? "white" : "var(--text-muted)", border: "1.5px solid " + (theme.bgAnimation === a.id ? "#18181b" : "var(--border)"), borderRadius: 10, cursor: "pointer", fontSize: 12, fontWeight: 500, fontFamily: "inherit", textAlign: "left" }}>
              <p style={{ fontWeight: 600, marginBottom: 2 }}>{a.name}</p>
              <p style={{ fontSize: 11, opacity: 0.7 }}>{a.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
});

// ── Avatar Section ────────────────────────────────────────────────────────────
const AvatarSection = memo(function AvatarSection({ username, currentUrl, onChange }: { username: string; currentUrl?: string; onChange: (url: string) => void }) {
  const displayUrl = resolveAvatar(username, currentUrl);
  const [inputVal, setInputVal] = useState(currentUrl || "");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", overflow: "hidden", border: "2px solid var(--border)", flexShrink: 0 }}>
          <img src={displayUrl} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(e) => { (e.target as HTMLImageElement).src = resolveAvatar(username); }} />
        </div>
        <div>
          <p style={{ fontSize: 13, fontWeight: 500, color: "var(--text)", marginBottom: 3 }}>{currentUrl ? "Custom photo" : "Auto-generated avatar"}</p>
          <p style={{ fontSize: 12, color: "var(--text-subtle)", lineHeight: 1.5 }}>{currentUrl ? "Using your custom URL" : "Based on your username · DiceBear"}</p>
          {currentUrl && <button onClick={() => { setInputVal(""); onChange(""); }} style={{ fontSize: 12, color: "#dc2626", background: "none", border: "none", cursor: "pointer", padding: 0, marginTop: 4, fontFamily: "inherit" }}>Remove</button>}
        </div>
      </div>
      <div>
        <Label>Custom image URL (optional)</Label>
        <div style={{ display: "flex", gap: 8 }}>
          <input className="input-field" value={inputVal} onChange={(e) => setInputVal(e.target.value)} placeholder="https://example.com/photo.jpg" style={{ fontSize: 13 }} />
          <button className="btn btn-secondary" onClick={() => onChange(inputVal.trim())} style={{ flexShrink: 0, fontSize: 13 }}>Apply</button>
        </div>
      </div>
    </div>
  );
});

// ── Favicon Section ────────────────────────────────────────────────────────────
const FaviconSection = memo(function FaviconSection({ currentUrl, onChange }: { currentUrl?: string; onChange: (url: string) => void }) {
  const [inputVal, setInputVal] = useState(currentUrl || "");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, border: "1.5px solid var(--border)", background: "var(--bg-secondary)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 }}>
          {currentUrl
            ? <img src={currentUrl} alt="favicon" style={{ width: 28, height: 28, objectFit: "contain" }} onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            : <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="2" width="14" height="14" rx="3" stroke="var(--text-subtle)" strokeWidth="1.4" /><path d="M6 9h6M9 6v6" stroke="var(--text-subtle)" strokeWidth="1.4" strokeLinecap="round" /></svg>
          }
        </div>
        <div>
          <p style={{ fontSize: 13, fontWeight: 500, color: "var(--text)", marginBottom: 2 }}>{currentUrl ? "Custom favicon set" : "No custom favicon"}</p>
          <p style={{ fontSize: 12, color: "var(--text-subtle)" }}>Shown in browser tab · Square PNG or ICO</p>
          {currentUrl && <button onClick={() => { setInputVal(""); onChange(""); }} style={{ fontSize: 12, color: "#dc2626", background: "none", border: "none", cursor: "pointer", padding: 0, marginTop: 2, fontFamily: "inherit" }}>Remove</button>}
        </div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input className="input-field" value={inputVal} onChange={(e) => setInputVal(e.target.value)} placeholder="https://example.com/favicon.ico" style={{ fontSize: 13 }} />
        <button className="btn btn-secondary" onClick={() => onChange(inputVal.trim())} style={{ flexShrink: 0, fontSize: 13 }}>Apply</button>
      </div>
    </div>
  );
});

// ── Live Preview ──────────────────────────────────────────────────────────────
const LivePreview = memo(function LivePreview({ pageData, username }: { pageData: PageData | null; username: string }) {
  const theme = pageData?.theme || DEFAULT_THEME;
  const activeLinks = useMemo(() => pageData?.links?.filter((l) => l.active) || [], [pageData?.links]);
  const title = pageData?.title || username || "Your Name";
  const bio = pageData?.bio || "";
  const btnRadius = theme.buttonStyle === "pill" ? "999px" : theme.buttonStyle === "sharp" ? "4px" : "12px";
  const bg = useMemo(() => getThemeBg(theme), [theme]);

  return (
    <div style={{ position: "sticky", top: 80 }}>
      <p style={{ fontSize: 11, fontWeight: 600, color: "var(--text-subtle)", marginBottom: 10, letterSpacing: "0.06em", textTransform: "uppercase" }}>Live preview</p>
      <div style={{ background: "var(--bg-secondary)", border: "1.5px solid var(--border)", borderRadius: 14, overflow: "hidden", boxShadow: "0 4px 16px rgba(0,0,0,0.07)" }}>
        {/* Browser chrome */}
        <div style={{ padding: "10px 14px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8, background: "white" }}>
          <div style={{ display: "flex", gap: 5 }}>{["#ff5f57","#febc2e","#28c840"].map(c => <div key={c} style={{ width: 9, height: 9, borderRadius: "50%", background: c }} />)}</div>
          <div style={{ flex: 1, background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: 5, padding: "3px 10px", fontSize: 11, color: "var(--text-subtle)", textAlign: "center", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            byobio.app/{username || "yourname"}
          </div>
        </div>
        {/* Page */}
        <div style={{ background: bg, minHeight: 380, padding: "28px 18px 20px", display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
          {theme.bgAnimation && theme.bgAnimation !== "none" && (
            <div style={{ position: "absolute", top: 8, right: 8, fontSize: 10, background: "rgba(0,0,0,0.06)", borderRadius: 5, padding: "2px 7px", color: theme.mutedColor, zIndex: 1 }}>
              ✦ {theme.bgAnimation}
            </div>
          )}
          <div style={{ width: 64, height: 64, borderRadius: "50%", marginBottom: 10, overflow: "hidden", border: "3px solid " + (theme.cardColor + "80"), flexShrink: 0 }}>
            <img src={resolveAvatar(username, pageData?.avatarUrl)} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 4, marginBottom: 3 }}>
            <p style={{ fontWeight: 700, fontSize: 14, color: theme.textColor }}>{title}</p>
            {(pageData as PageData & { verified?: boolean })?.verified && (
              <span title="Verified" style={{ color: "#3b82f6", fontSize: 12 }}>✓</span>
            )}
          </div>
          {bio && <p style={{ fontSize: 11, color: theme.mutedColor, marginBottom: 14, textAlign: "center", maxWidth: 180, lineHeight: 1.5 }}>{bio}</p>}
          {!bio && <div style={{ marginBottom: 10 }} />}
          <div style={{ display: "flex", flexDirection: "column", gap: 7, width: "100%" }}>
            {activeLinks.length === 0
              ? <p style={{ fontSize: 11, color: theme.mutedColor, textAlign: "center", padding: "10px 0" }}>No active links yet</p>
              : activeLinks.map((link) => {
                  const social = detectSocialPlatform(link.url);
                  return (
                    <div key={link.id} style={{ background: theme.cardColor, borderRadius: btnRadius, padding: "9px 12px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.04)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 7, minWidth: 0 }}>
                        {social && <svg width="12" height="12" viewBox="0 0 24 24" fill={social.color} style={{ flexShrink: 0 }}><path d={social.icon} /></svg>}
                        <span style={{ fontSize: 11, fontWeight: 500, color: theme.textColor, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{link.title || "Untitled"}</span>
                      </div>
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none" style={{ color: theme.mutedColor, flexShrink: 0 }}><path d="M2 5h6M5 2l3 3-3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </div>
                  );
                })
            }
          </div>
          {!(pageData?.hideBranding) && <p style={{ fontSize: 9, color: theme.mutedColor + "80", marginTop: 16 }}>Made with {APP_NAME}</p>}
        </div>
      </div>
      <a href={`/${username}`} target="_blank" rel="noopener noreferrer" style={{ display: "block", textAlign: "center", marginTop: 10, fontSize: 13, color: "var(--text-muted)", textDecoration: "none", fontWeight: 500 }}>
        Open live page ↗
      </a>
    </div>
  );
});

// ── Magic Link Handler ────────────────────────────────────────────────────────
function MagicLinkHandler({ onSuccess }: { onSuccess: (username: string) => void }) {
  const params = useSearchParams();
  const magic = params.get("magic"); const u = params.get("u");
  const [status, setStatus] = useState<"verifying" | "error">("verifying");
  const [error, setError] = useState("");
  const ran = useRef(false);
  useEffect(() => {
    if (ran.current) return; ran.current = true;
    if (!magic || !u) { setStatus("error"); setError("Invalid magic link."); return; }
    fetch("/api/auth/magic-verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: magic, username: u }) })
      .then(r => r.json()).then(data => { if (data.success) onSuccess(u); else { setStatus("error"); setError(data.error || "Invalid or expired link."); } })
      .catch(() => { setStatus("error"); setError("Connection error."); });
  }, [magic, u, onSuccess]);
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "var(--bg-secondary)", gap: 16, padding: 24 }}>
      {status === "verifying"
        ? <p style={{ fontSize: 15, color: "var(--text-muted)" }}>Verifying your magic link…</p>
        : <><div style={{ padding: "12px 16px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, fontSize: 14, color: "#dc2626", maxWidth: 360, textAlign: "center" }}>{error}</div><Link href="/dashboard" style={{ fontSize: 13, color: "var(--text-muted)" }}>← Back</Link></>}
    </div>
  );
}

type AuthStep = "username" | "new-pin" | "returning-pin" | "forgot";
type NavSection = "links" | "analytics" | "design" | "profile";

// ── Mobile bottom nav ─────────────────────────────────────────────────────────
function MobileNav({ active, onNavigate }: { active: NavSection; onNavigate: (s: NavSection) => void }) {
  const items: { id: NavSection; label: string; icon: React.ReactNode }[] = [
    { id: "links", label: "Links", icon: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M7.5 10.5a3.5 3.5 0 005 0l2-2a3.5 3.5 0 00-5-5L8.5 4.5M10.5 7.5a3.5 3.5 0 00-5 0l-2 2a3.5 3.5 0 005 5L9.5 13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg> },
    { id: "analytics", label: "Analytics", icon: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M2 13l4-5 3 4 3-6 4 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg> },
    { id: "design", label: "Design", icon: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.5" /><path d="M6 9a3 3 0 006 0" stroke="currentColor" strokeWidth="1.5" /></svg> },
    { id: "profile", label: "Settings", icon: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="6.5" r="2.5" stroke="currentColor" strokeWidth="1.5" /><path d="M3 16c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg> },
  ];
  return (
    <nav className="mobile-nav">
      {items.map(item => (
        <button key={item.id} onClick={() => onNavigate(item.id)} className={`mobile-nav-item ${active === item.id ? "active" : ""}`}>
          <span className="mobile-nav-icon">{item.icon}</span>
          {item.label}
        </button>
      ))}
    </nav>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
function DashboardInner() {
  const params = useSearchParams();
  const hasMagic = !!(params.get("magic") && params.get("u"));

  const [step, setStep] = useState<AuthStep>("username");
  const [usernameInput, setUsernameInput] = useState(params.get("u") || "");
  const [pinInput, setPinInput] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [locked, setLocked] = useState(false);
  const [magicSent, setMagicSent] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  const [activeUsername, setActiveUsername] = useState("");
  const [pageData, setPageData] = useState<PageData | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [urlWarning, setUrlWarning] = useState("");
  const [activeSection, setActiveSection] = useState<NavSection>("links");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleAutoSave = useCallback((data: PageData) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSaved(false); setSaveError("");
    saveTimer.current = setTimeout(async () => {
      setSaving(true);
      try { await createOrUpdatePage(data.username, data); setSaved(true); setTimeout(() => setSaved(false), 2000); }
      catch { setSaveError("Save failed — check your connection"); }
      finally { setSaving(false); }
    }, 800);
  }, []);

  const enterDashboard = useCallback(async (un: string, isNew = false) => {
    const page = await getPage(un);
    setPageData(page || { username: un, title: un, bio: "", links: [], theme: DEFAULT_THEME });
    setActiveUsername(un);
    if (isNew) setShowOnboarding(true);
  }, []);

  if (hasMagic && !activeUsername) return <MagicLinkHandler onSuccess={(u) => enterDashboard(u, false)} />;
  if (showOnboarding && activeUsername) return <OnboardingSuccess username={activeUsername} onContinue={() => setShowOnboarding(false)} />;

  // Auth handlers
  const handleUsernameSubmit = async () => {
    const un = usernameInput.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (!un || un.length < 2) return;
    setAuthLoading(true); setAuthError("");
    try {
      const res = await fetch("/api/auth/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: un, pin: "CHECK_EXISTS" }) });
      const data = await res.json();
      setUsernameInput(un);
      if (data.noPin) { setIsClaiming(true); setStep("new-pin"); }
      else if (data.exists || res.status === 401) { setIsClaiming(false); setStep("returning-pin"); }
      else { setIsClaiming(false); setStep("new-pin"); }
    } catch { setAuthError("Connection error."); } finally { setAuthLoading(false); }
  };

  const handleSetPin = async () => {
    if (!isValidPin(pinInput)) { setAuthError("PIN must be 4–6 digits."); return; }
    if (pinInput !== confirmPin) { setAuthError("PINs don't match."); return; }
    setAuthLoading(true); setAuthError("");
    try {
      const res = await fetch("/api/auth/setup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: usernameInput, pin: pinInput, claim: isClaiming }) });
      const data = await res.json();
      if (!res.ok) { setAuthError(data.error || "Setup failed."); return; }
      await enterDashboard(usernameInput, !isClaiming);
    } catch { setAuthError("Connection error."); } finally { setAuthLoading(false); }
  };

  const handleVerifyPin = async () => {
    if (!pinInput) return;
    setAuthLoading(true); setAuthError("");
    try {
      const res = await fetch("/api/auth/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: usernameInput, pin: pinInput }) });
      const data = await res.json();
      if (res.status === 429) { setLocked(true); setAuthError(data.error); return; }
      if (!res.ok) { setAuthError(data.error || "Incorrect PIN."); setPinInput(""); return; }
      await enterDashboard(usernameInput, false);
    } catch { setAuthError("Connection error."); } finally { setAuthLoading(false); }
  };

  const handleForgotPin = async () => {
    setAuthLoading(true); setAuthError("");
    try {
      const res = await fetch("/api/auth/magic-send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: usernameInput }) });
      const data = await res.json();
      if (!res.ok) { setAuthError(data.error || "Failed to send email."); return; }
      setMagicSent(true);
    } catch { setAuthError("Connection error."); } finally { setAuthLoading(false); }
  };

  const update = useCallback((patch: Partial<PageData>) => {
    setPageData(prev => { if (!prev) return prev; const u = { ...prev, ...patch }; scheduleAutoSave(u); return u; });
  }, [scheduleAutoSave]);

  const updateLink = useCallback((id: string, link: LinkItem) => {
    setPageData(prev => { if (!prev) return prev; const u = { ...prev, links: prev.links.map(l => l.id === id ? link : l) }; scheduleAutoSave(u); return u; });
  }, [scheduleAutoSave]);

  const deleteLink = useCallback((id: string) => {
    setPageData(prev => { if (!prev) return prev; const u = { ...prev, links: prev.links.filter(l => l.id !== id) }; scheduleAutoSave(u); return u; });
  }, [scheduleAutoSave]);

  const toggleLink = useCallback((id: string) => {
    setPageData(prev => { if (!prev) return prev; const u = { ...prev, links: prev.links.map(l => l.id === id ? { ...l, active: !l.active } : l) }; scheduleAutoSave(u); return u; });
  }, [scheduleAutoSave]);

  const reorderLinks = useCallback((links: LinkItem[]) => {
    setPageData(prev => { if (!prev) return prev; const u = { ...prev, links }; scheduleAutoSave(u); return u; });
  }, [scheduleAutoSave]);

  const addLink = useCallback(() => {
    if (!newTitle.trim()) return;
    const { url: normUrl } = normalizeUrl(newUrl.trim());
    const link: LinkItem = { id: generateId(), title: newTitle.trim(), url: normUrl, active: true };
    setPageData(prev => { if (!prev) return prev; const u = { ...prev, links: [...prev.links, link] }; scheduleAutoSave(u); return u; });
    setNewTitle(""); setNewUrl(""); setUrlWarning("");
  }, [newTitle, newUrl, scheduleAutoSave]);

  // ── Auth screens ──────────────────────────────────────────────────────────
  if (!activeUsername) {
    if (step === "username") return (
      <AuthCard>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--text)", marginBottom: 6, letterSpacing: "-0.02em" }}>Welcome to {APP_NAME}</h1>
        <p style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 24, lineHeight: 1.5 }}>Enter a username to create or access your page.</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <UsernameInput value={usernameInput} onChange={setUsernameInput} onSubmit={handleUsernameSubmit} />
          {authError && <ErrBox message={authError} />}
          <button onClick={handleUsernameSubmit} disabled={authLoading || usernameInput.trim().length < 2} className="btn btn-primary"
            style={{ width: "100%", padding: "12px", fontSize: 15, borderRadius: 12, opacity: authLoading || usernameInput.trim().length < 2 ? 0.5 : 1 }}>
            {authLoading ? "Checking…" : "Continue →"}
          </button>
        </div>
        <p style={{ fontSize: 12, color: "var(--text-subtle)", marginTop: 14, textAlign: "center" }}>New users set a PIN · Returning users verify theirs</p>
      </AuthCard>
    );

    if (step === "new-pin") return (
      <AuthCard>
        <button onClick={() => { setStep("username"); setAuthError(""); setPinInput(""); setConfirmPin(""); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "var(--text-muted)", marginBottom: 20, padding: 0, fontFamily: "inherit" }}>← Back</button>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "#f0fdf4", border: "1px solid #bbf7d0", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 1a5 5 0 00-5 5v2H3a1 1 0 00-1 1v7a1 1 0 001 1h12a1 1 0 001-1V9a1 1 0 00-1-1h-1V6a5 5 0 00-5-5zm3 7H6V6a3 3 0 116 0v2z" fill="#16a34a" /></svg>
          </div>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.02em" }}>{isClaiming ? "Claim your page" : "Set your PIN"}</h1>
            <p style={{ fontSize: 12, color: "var(--text-muted)" }}>@{usernameInput} · {isClaiming ? "Existing page" : "New page"}</p>
          </div>
        </div>
        {isClaiming && <div style={{ marginBottom: 16, padding: "10px 14px", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, fontSize: 13, color: "#92400e" }}>This page existed before PINs. Set a PIN to secure it.</div>}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div><Label>Choose a PIN (4–6 digits)</Label><PinInput value={pinInput} onChange={setPinInput} onSubmit={handleSetPin} autoFocus placeholder="Choose a PIN" /></div>
          <div><Label>Confirm PIN</Label><PinInput value={confirmPin} onChange={setConfirmPin} onSubmit={handleSetPin} placeholder="Re-enter PIN" /></div>
          {authError && <ErrBox message={authError} />}
          <button onClick={handleSetPin} disabled={authLoading || !pinInput || !confirmPin} className="btn btn-primary"
            style={{ width: "100%", padding: "12px", fontSize: 15, borderRadius: 12, opacity: authLoading || !pinInput || !confirmPin ? 0.5 : 1 }}>
            {authLoading ? "Creating…" : isClaiming ? "Claim page →" : "Create page →"}
          </button>
        </div>
        <div style={{ marginTop: 16, padding: "10px 14px", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, fontSize: 12, color: "#92400e" }}>⚠️ No PIN recovery without a recovery email. Write it down.</div>
      </AuthCard>
    );

    if (step === "returning-pin") return (
      <AuthCard>
        <button onClick={() => { setStep("username"); setAuthError(""); setPinInput(""); setLocked(false); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "var(--text-muted)", marginBottom: 20, padding: 0, fontFamily: "inherit" }}>← Back</button>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "#f5f3ff", border: "1px solid #ddd6fe", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 1a5 5 0 00-5 5v2H3a1 1 0 00-1 1v7a1 1 0 001 1h12a1 1 0 001-1V9a1 1 0 00-1-1h-1V6a5 5 0 00-5-5zm3 7H6V6a3 3 0 116 0v2z" fill="#7c3aed" /></svg>
          </div>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.02em" }}>Enter your PIN</h1>
            <p style={{ fontSize: 12, color: "var(--text-muted)" }}>@{usernameInput}</p>
          </div>
        </div>
        <p style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.5 }}>3 wrong attempts locks you out for 24 hours.</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <PinInput value={pinInput} onChange={setPinInput} onSubmit={handleVerifyPin} disabled={locked} autoFocus placeholder="Your PIN" />
          {authError && <ErrBox message={authError} />}
          {!locked && <button onClick={handleVerifyPin} disabled={authLoading || !pinInput} className="btn btn-primary" style={{ width: "100%", padding: "12px", fontSize: 15, borderRadius: 12, opacity: authLoading || !pinInput ? 0.5 : 1 }}>{authLoading ? "Verifying…" : "Access dashboard →"}</button>}
          <button onClick={() => { setStep("forgot"); setAuthError(""); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "var(--text-muted)", fontFamily: "inherit", textDecoration: "underline", padding: 0 }}>Forgot PIN?</button>
        </div>
      </AuthCard>
    );

    if (step === "forgot") return (
      <AuthCard>
        <button onClick={() => { setStep("returning-pin"); setAuthError(""); setMagicSent(false); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "var(--text-muted)", marginBottom: 20, padding: 0, fontFamily: "inherit" }}>← Back</button>
        <h1 style={{ fontSize: 18, fontWeight: 700, color: "var(--text)", marginBottom: 6, letterSpacing: "-0.02em" }}>Forgot PIN</h1>
        <p style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 24, lineHeight: 1.5 }}>We&apos;ll send a magic link to the recovery email on <strong>@{usernameInput}</strong>&apos;s account.</p>
        {magicSent
          ? <div style={{ padding: "14px", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, fontSize: 14, color: "#166534" }}>✅ Magic link sent! Check your inbox — expires in 15 minutes.</div>
          : <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {authError && <ErrBox message={authError} />}
              <button onClick={handleForgotPin} disabled={authLoading} className="btn btn-primary" style={{ width: "100%", padding: "12px", fontSize: 15, borderRadius: 12, opacity: authLoading ? 0.5 : 1 }}>{authLoading ? "Sending…" : "Send magic link →"}</button>
              <p style={{ fontSize: 12, color: "var(--text-subtle)", textAlign: "center" }}>No recovery email? Create a new page.</p>
            </div>
        }
      </AuthCard>
    );
  }

  // ── Main editor (with sidebar layout) ────────────────────────────────────
  const pd = pageData as (PageData & { email?: string; hideBranding?: boolean; faviconUrl?: string }) | null;
  const hasEmail = !!pd?.email;

  return (
    <div className="dash-layout">
      {/* Desktop sidebar */}
      <DashboardSidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        username={activeUsername}
        avatarUrl={pageData?.avatarUrl ? resolveAvatar(activeUsername, pageData.avatarUrl) : undefined}
        displayName={pageData?.title}
        onSwitch={() => { setActiveUsername(""); setPageData(null); setStep("username"); setPinInput(""); setAuthError(""); setUsernameInput(""); }}
      />

      {/* Main content area */}
      <div className="dash-main">
        {/* Top bar */}
        <div className="dash-topbar">
          {/* Mobile logo */}
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 7, textDecoration: "none" }}>
            <div style={{ width: 26, height: 26, background: "#18181b", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="12" height="12" viewBox="0 0 14 14" fill="none"><path d="M2 7h10M7 2l5 5-5 5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            <span style={{ fontWeight: 700, fontSize: 14, color: "var(--text)" }}>{APP_NAME}</span>
          </Link>

          <div style={{ flex: 1 }} />

          {/* Save status */}
          <AnimatePresence>
            {saving && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ fontSize: 12, color: "var(--text-muted)" }}>Saving…</motion.span>}
            {saved && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ fontSize: 12, color: "#16a34a", display: "flex", alignItems: "center", gap: 4 }}><svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>Saved</motion.span>}
          </AnimatePresence>

          {/* Email warning */}
          {!hasEmail && (
            <button onClick={() => setActiveSection("profile")} style={{ fontSize: 12, background: "#fffbeb", border: "1px solid #fde68a", color: "#92400e", borderRadius: 8, padding: "5px 10px", cursor: "pointer", fontFamily: "inherit", fontWeight: 500, whiteSpace: "nowrap" }}>
              ⚠ Add recovery email
            </button>
          )}

          <button onClick={() => navigator.clipboard.writeText(`${window.location.origin}/${activeUsername}`)} className="btn btn-secondary" style={{ fontSize: 12, padding: "6px 12px" }}>Copy link</button>
          <a href={`/${activeUsername}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ fontSize: 12, padding: "6px 14px" }}>View ↗</a>
        </div>

        {/* Save error */}
        <AnimatePresence>
          {saveError && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              style={{ background: "#fef2f2", borderBottom: "1px solid #fecaca", padding: "8px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <p style={{ fontSize: 12, color: "#dc2626" }}>⚠️ {saveError}</p>
              <button onClick={() => setSaveError("")} style={{ background: "none", border: "none", color: "#dc2626", cursor: "pointer", fontSize: 16 }}>×</button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content */}
        <div className="dash-content">
          {/* Analytics — full width */}
          {activeSection === "analytics" && (
            <motion.div key="analytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <AnalyticsDashboard username={activeUsername} totalLinks={pageData?.links?.length || 0} />
            </motion.div>
          )}

          {/* Links / Design / Profile — two-column on desktop */}
          {activeSection !== "analytics" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 24, alignItems: "start" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <motion.div key={activeSection} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
                  {/* Links section */}
                  {activeSection === "links" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                      <SectionCard title="Add a link">
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          <input className="input-field" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addLink()} placeholder="Title — e.g. My YouTube Channel" />
                          <div>
                            <input className="input-field" type="url" value={newUrl}
                              onChange={(e) => { setNewUrl(e.target.value); const { warning } = normalizeUrl(e.target.value); setUrlWarning(warning || ""); }}
                              onKeyDown={(e) => e.key === "Enter" && addLink()} placeholder="https://..." />
                            {urlWarning && <p style={{ fontSize: 12, color: "#d97706", marginTop: 4 }}>⚠️ {urlWarning}</p>}
                          </div>
                          {newUrl && detectSocialPlatform(newUrl) && (() => {
                            const s = detectSocialPlatform(newUrl)!;
                            return <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 10px", background: s.color + "10", borderRadius: 8, fontSize: 12, color: s.color, fontWeight: 500 }}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill={s.color}><path d={s.icon} /></svg>Detected: {s.name}
                            </div>;
                          })()}
                          <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={addLink} disabled={!newTitle.trim()} className="btn btn-primary" style={{ flex: 1, padding: "10px", borderRadius: 10, opacity: !newTitle.trim() ? 0.4 : 1 }}>+ Add link</button>
                    <button onClick={() => {
                      const divider: LinkItem = { id: generateId(), type: "divider", title: "", url: "", active: true };
                      setPageData(prev => { if (!prev) return prev; const u = { ...prev, links: [...prev.links, divider] }; scheduleAutoSave(u); return u; });
                    }} className="btn btn-secondary" style={{ padding: "10px 14px", borderRadius: 10, fontSize: 13, flexShrink: 0 }} title="Add section divider">
                      — Divider
                    </button>
                  </div>
                        </div>
                      </SectionCard>

                      <SectionCard title={`Your links (${pageData?.links?.length || 0}) — drag to reorder`}>
                        <SortableLinkList links={pageData?.links || []} onReorder={reorderLinks} onUpdate={updateLink} onDelete={deleteLink} onToggle={toggleLink} />
                      </SectionCard>

                      <SectionCard title="Export links">
                        <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 12 }}>Download your links as JSON, CSV, or a standalone HTML page.</p>
                        <div style={{ display: "flex", gap: 8 }}>
                          {["json", "csv", "html"].map(fmt => (
                            <a key={fmt} href={`/api/export?username=${activeUsername}&format=${fmt}`} download className="btn btn-secondary" style={{ fontSize: 13, flex: 1, textAlign: "center" }}>.{fmt.toUpperCase()}</a>
                          ))}
                        </div>
                      </SectionCard>
                    </div>
                  )}

                  {/* Design section */}
                  {activeSection === "design" && (
                    <SectionCard title="Page design">
                      <ThemePicker theme={pageData?.theme || DEFAULT_THEME} onChange={(t) => update({ theme: t })} />
                    </SectionCard>
                  )}

                  {/* Profile / Settings section */}
                  {activeSection === "profile" && (
                    <SectionCard title="Settings">
                      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <AvatarSection username={activeUsername} currentUrl={pageData?.avatarUrl} onChange={(url) => update({ avatarUrl: url })} />
                        <hr className="divider" />
                        <div><Label>Display name</Label><input className="input-field" value={pageData?.title || ""} onChange={(e) => update({ title: e.target.value })} placeholder="Your Name" /></div>
                        <div><Label>Bio</Label><textarea className="input-field" value={pageData?.bio || ""} onChange={(e) => update({ bio: e.target.value })} placeholder="A short bio…" rows={3} style={{ resize: "vertical", fontFamily: "inherit" }} /></div>
                        <hr className="divider" />
                        <div><Label>PIN recovery email</Label><EmailConfirm currentEmail={pd?.email} onSave={(email) => update({ email } as Partial<PageData>)} /></div>
                        <hr className="divider" />
                        <div><Label>Page favicon</Label><FaviconSection currentUrl={pd?.faviconUrl} onChange={(url) => update({ faviconUrl: url } as Partial<PageData>)} /></div>
                        <hr className="divider" />
                        <div>
                          <Label>Branding</Label>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", background: "var(--bg-secondary)", borderRadius: 12, border: "1.5px solid var(--border)" }}>
                            <div>
                              <p style={{ fontSize: 13, fontWeight: 500, color: "var(--text)", marginBottom: 2 }}>Hide &quot;Made with {APP_NAME}&quot;</p>
                              <p style={{ fontSize: 12, color: "var(--text-subtle)" }}>Remove the footer branding from your page</p>
                            </div>
                            <button onClick={() => update({ hideBranding: !pd?.hideBranding } as Partial<PageData>)} className={`toggle ${pd?.hideBranding ? "on" : "off"}`}><span className="toggle-thumb" /></button>
                          </div>
                        </div>
                        <hr className="divider" />
                        <div>
                          <Label>Your page URL</Label>
                          <div style={{ display: "flex", gap: 8 }}>
                            <div style={{ flex: 1, background: "var(--bg-secondary)", border: "1.5px solid var(--border)", borderRadius: 12, padding: "10px 14px", fontSize: 14, color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              byobio.app/<strong style={{ color: "var(--text)" }}>{activeUsername}</strong>
                            </div>
                            <button className="btn btn-secondary" onClick={() => navigator.clipboard.writeText(`${window.location.origin}/${activeUsername}`)} style={{ flexShrink: 0 }}>Copy</button>
                          </div>
                        </div>
                        <hr className="divider" />
                        <button onClick={() => { setActiveUsername(""); setPageData(null); setStep("username"); setPinInput(""); setAuthError(""); setUsernameInput(""); }}
                          style={{ background: "none", border: "1.5px solid var(--border)", borderRadius: 10, padding: "10px 16px", fontSize: 13, color: "var(--text-muted)", cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}>
                          Switch account (@{activeUsername}) →
                        </button>
                      </div>
                    </SectionCard>
                  )}
                </motion.div>
              </div>

              {/* Preview — desktop only */}
              <div className="preview-col-desktop">
                <LivePreview pageData={pageData} username={activeUsername} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile bottom nav */}
      <MobileNav active={activeSection} onNavigate={setActiveSection} />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: "100vh", background: "var(--bg-secondary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "var(--text-subtle)", fontSize: 14 }}>Loading…</p>
      </div>
    }>
      <DashboardInner />
    </Suspense>
  );
}
