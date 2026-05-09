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
import OnboardingSuccess from "@/components/OnboardingSuccess";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Lynkz";
function generateId() { return Math.random().toString(36).slice(2, 10); }

// Validate URL and auto-add https://
function normalizeUrl(url: string): { url: string; warning: string | null } {
  if (!url) return { url, warning: null };
  if (url.startsWith("http://") || url.startsWith("https://")) return { url, warning: null };
  if (url.includes(".")) return { url: `https://${url}`, warning: `Added https:// automatically` };
  return { url, warning: "This doesn't look like a valid URL" };
}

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
      <div>
        <Label>Background animation</Label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {BG_ANIMATIONS.map((a) => (
            <button key={a.id} onClick={() => onChange({ ...theme, bgAnimation: a.id as PageTheme["bgAnimation"] })}
              style={{ padding: "10px 12px", background: theme.bgAnimation === a.id ? "#18181b" : "#f4f4f5", color: theme.bgAnimation === a.id ? "white" : "#6b6b7b", border: "1.5px solid " + (theme.bgAnimation === a.id ? "#18181b" : "var(--border)"), borderRadius: 10, cursor: "pointer", fontSize: 12, fontWeight: 500, fontFamily: "inherit", textAlign: "left" }}>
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
          <p style={{ fontSize: 13, fontWeight: 500, color: "#0f0f11", marginBottom: 3 }}>{currentUrl ? "Custom photo" : "Auto-generated avatar"}</p>
          <p style={{ fontSize: 12, color: "#a0a0b0", lineHeight: 1.5 }}>{currentUrl ? "Using your custom URL" : "Based on your username · DiceBear"}</p>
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
        <div style={{ width: 40, height: 40, borderRadius: 10, border: "1.5px solid var(--border)", background: "#f7f7f8", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 }}>
          {currentUrl ? (
            <img src={currentUrl} alt="favicon" style={{ width: 28, height: 28, objectFit: "contain" }} onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
          ) : (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="2" width="14" height="14" rx="3" stroke="#a0a0b0" strokeWidth="1.4" /><path d="M6 9h6M9 6v6" stroke="#a0a0b0" strokeWidth="1.4" strokeLinecap="round" /></svg>
          )}
        </div>
        <div>
          <p style={{ fontSize: 13, fontWeight: 500, color: "#0f0f11", marginBottom: 2 }}>{currentUrl ? "Custom favicon set" : "No custom favicon"}</p>
          <p style={{ fontSize: 12, color: "#a0a0b0" }}>Shown in browser tab · Square PNG or ICO recommended</p>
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

// ── Live Preview (desktop only) ───────────────────────────────────────────────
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
          <div style={{ display: "flex", gap: 5 }}>{["#ff5f57","#febc2e","#28c840"].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />)}</div>
          <div style={{ flex: 1, background: "white", border: "1px solid var(--border)", borderRadius: 6, padding: "3px 10px", fontSize: 11, color: "#a0a0b0", textAlign: "center", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            lynkz.app/{username || "yourname"}
          </div>
        </div>
        <div style={{ background: bg, minHeight: 420, padding: "32px 20px 24px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          {theme.bgAnimation && theme.bgAnimation !== "none" && (
            <div style={{ position: "absolute", top: 8, right: 8, fontSize: 10, background: "rgba(0,0,0,0.06)", borderRadius: 5, padding: "2px 7px", color: theme.mutedColor }}>
              ✦ {theme.bgAnimation}
            </div>
          )}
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
          {!(pageData?.hideBranding) && <p style={{ fontSize: 10, color: theme.mutedColor + "99", marginTop: 20 }}>Made with {APP_NAME}</p>}
        </div>
      </div>
      {username && <a href={`/${username}`} target="_blank" rel="noopener noreferrer" style={{ display: "block", textAlign: "center", marginTop: 12, fontSize: 13, color: "#6b6b7b", textDecoration: "none", fontWeight: 500 }}>Open live page ↗</a>}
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
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#f7f7f8", gap: 16, padding: 24 }}>
      {status === "verifying"
        ? <p style={{ fontSize: 15, color: "#6b6b7b" }}>Verifying your magic link…</p>
        : <><div style={{ padding: "12px 16px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, fontSize: 14, color: "#dc2626", maxWidth: 360, textAlign: "center" }}>{error}</div><Link href="/dashboard" style={{ fontSize: 13, color: "#6b6b7b" }}>← Back to dashboard</Link></>}
    </div>
  );
}

type AuthStep = "username" | "new-pin" | "returning-pin" | "forgot";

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
  const [activeTab, setActiveTab] = useState<"links" | "profile" | "design" | "analytics">("links");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleAutoSave = useCallback((data: PageData) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSaved(false); setSaveError("");
    saveTimer.current = setTimeout(async () => {
      setSaving(true);
      try {
        await createOrUpdatePage(data.username, data);
        setSaved(true); setTimeout(() => setSaved(false), 2000);
      } catch (e) {
        setSaveError("Save failed — check your connection");
        console.error(e);
      } finally { setSaving(false); }
    }, 800);
  }, []);

  const enterDashboard = useCallback(async (un: string, isNew = false) => {
    const page = await getPage(un);
    setPageData(page || { username: un, title: un, bio: "", links: [], theme: DEFAULT_THEME });
    setActiveUsername(un);
    if (isNew) setShowOnboarding(true);
  }, []);

  if (hasMagic && !activeUsername) return <MagicLinkHandler onSuccess={(u) => enterDashboard(u, false)} />;

  // Show onboarding after new page creation
  if (showOnboarding && activeUsername) {
    return <OnboardingSuccess username={activeUsername} onContinue={() => setShowOnboarding(false)} />;
  }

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
    } catch { setAuthError("Connection error. Try again."); } finally { setAuthLoading(false); }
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
    setPageData(prev => { if (!prev) return prev; const updated = { ...prev, ...patch }; scheduleAutoSave(updated); return updated; });
  }, [scheduleAutoSave]);

  const updateLink = useCallback((id: string, link: LinkItem) => {
    setPageData(prev => { if (!prev) return prev; const updated = { ...prev, links: prev.links.map((l) => l.id === id ? link : l) }; scheduleAutoSave(updated); return updated; });
  }, [scheduleAutoSave]);

  const deleteLink = useCallback((id: string) => {
    setPageData(prev => { if (!prev) return prev; const updated = { ...prev, links: prev.links.filter((l) => l.id !== id) }; scheduleAutoSave(updated); return updated; });
  }, [scheduleAutoSave]);

  const toggleLink = useCallback((id: string) => {
    setPageData(prev => { if (!prev) return prev; const updated = { ...prev, links: prev.links.map((l) => l.id === id ? { ...l, active: !l.active } : l) }; scheduleAutoSave(updated); return updated; });
  }, [scheduleAutoSave]);

  const reorderLinks = useCallback((links: LinkItem[]) => {
    setPageData(prev => { if (!prev) return prev; const updated = { ...prev, links }; scheduleAutoSave(updated); return updated; });
  }, [scheduleAutoSave]);

  const addLink = useCallback(() => {
    if (!newTitle.trim()) return;
    const { url: normalizedUrl } = normalizeUrl(newUrl.trim());
    const link: LinkItem = { id: generateId(), title: newTitle.trim(), url: normalizedUrl, active: true };
    setPageData(prev => { if (!prev) return prev; const updated = { ...prev, links: [...prev.links, link] }; scheduleAutoSave(updated); return updated; });
    setNewTitle(""); setNewUrl(""); setUrlWarning("");
  }, [newTitle, newUrl, scheduleAutoSave]);

  const tabs = [
    { id: "links" as const, label: "Links" },
    { id: "profile" as const, label: "Profile" },
    { id: "design" as const, label: "Design" },
    { id: "analytics" as const, label: "Analytics" },
  ];

  // ── Auth screens ──────────────────────────────────────────────────────────
  if (!activeUsername) {
    if (step === "username") return (
      <AuthCard>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: "#0f0f11", marginBottom: 6, letterSpacing: "-0.02em" }}>Welcome to {APP_NAME}</h1>
        <p style={{ fontSize: 14, color: "#6b6b7b", marginBottom: 24, lineHeight: 1.5 }}>Enter a username to create your page or access an existing one.</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <UsernameInput value={usernameInput} onChange={setUsernameInput} onSubmit={handleUsernameSubmit} />
          {authError && <ErrBox message={authError} />}
          <button onClick={handleUsernameSubmit} disabled={authLoading || usernameInput.trim().length < 2} className="btn btn-primary"
            style={{ width: "100%", padding: "12px", fontSize: 15, borderRadius: 12, opacity: authLoading || usernameInput.trim().length < 2 ? 0.5 : 1 }}>
            {authLoading ? "Checking…" : "Continue →"}
          </button>
        </div>
        <p style={{ fontSize: 12, color: "#a0a0b0", marginTop: 14, textAlign: "center" }}>New users set a PIN · Returning users verify theirs</p>
      </AuthCard>
    );

    if (step === "new-pin") return (
      <AuthCard>
        <button onClick={() => { setStep("username"); setAuthError(""); setPinInput(""); setConfirmPin(""); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "#6b6b7b", marginBottom: 20, padding: 0, fontFamily: "inherit" }}>← Back</button>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "#f0fdf4", border: "1px solid #bbf7d0", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 1a5 5 0 00-5 5v2H3a1 1 0 00-1 1v7a1 1 0 001 1h12a1 1 0 001-1V9a1 1 0 00-1-1h-1V6a5 5 0 00-5-5zm3 7H6V6a3 3 0 116 0v2z" fill="#16a34a" /></svg>
          </div>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 700, color: "#0f0f11", letterSpacing: "-0.02em" }}>{isClaiming ? "Claim your page" : "Set your PIN"}</h1>
            <p style={{ fontSize: 12, color: "#6b6b7b" }}>@{usernameInput} · {isClaiming ? "Existing page" : "New page"}</p>
          </div>
        </div>
        {isClaiming && <div style={{ marginBottom: 16, padding: "10px 14px", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, fontSize: 13, color: "#92400e" }}>This page existed before PINs were added. Set a PIN to secure it.</div>}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div><Label>Choose a PIN (4–6 digits)</Label><PinInput value={pinInput} onChange={setPinInput} onSubmit={handleSetPin} autoFocus placeholder="Choose a PIN" /></div>
          <div><Label>Confirm PIN</Label><PinInput value={confirmPin} onChange={setConfirmPin} onSubmit={handleSetPin} placeholder="Re-enter PIN" /></div>
          {authError && <ErrBox message={authError} />}
          <button onClick={handleSetPin} disabled={authLoading || !pinInput || !confirmPin} className="btn btn-primary"
            style={{ width: "100%", padding: "12px", fontSize: 15, borderRadius: 12, opacity: authLoading || !pinInput || !confirmPin ? 0.5 : 1 }}>
            {authLoading ? "Creating…" : isClaiming ? "Claim page →" : "Create page →"}
          </button>
        </div>
        <div style={{ marginTop: 16, padding: "10px 14px", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, fontSize: 12, color: "#92400e" }}>⚠️ No PIN recovery without a recovery email. Write it down somewhere safe.</div>
      </AuthCard>
    );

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
        <p style={{ fontSize: 14, color: "#6b6b7b", marginBottom: 20, lineHeight: 1.5 }}>3 wrong attempts locks you out for 24 hours.</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <PinInput value={pinInput} onChange={setPinInput} onSubmit={handleVerifyPin} disabled={locked} autoFocus placeholder="Your PIN" />
          {authError && <ErrBox message={authError} />}
          {!locked && <button onClick={handleVerifyPin} disabled={authLoading || !pinInput} className="btn btn-primary" style={{ width: "100%", padding: "12px", fontSize: 15, borderRadius: 12, opacity: authLoading || !pinInput ? 0.5 : 1 }}>{authLoading ? "Verifying…" : "Access dashboard →"}</button>}
          <button onClick={() => { setStep("forgot"); setAuthError(""); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "#6b6b7b", fontFamily: "inherit", textDecoration: "underline", padding: 0 }}>Forgot PIN?</button>
        </div>
      </AuthCard>
    );

    if (step === "forgot") return (
      <AuthCard>
        <button onClick={() => { setStep("returning-pin"); setAuthError(""); setMagicSent(false); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "#6b6b7b", marginBottom: 20, padding: 0, fontFamily: "inherit" }}>← Back</button>
        <h1 style={{ fontSize: 18, fontWeight: 700, color: "#0f0f11", marginBottom: 6, letterSpacing: "-0.02em" }}>Forgot PIN</h1>
        <p style={{ fontSize: 14, color: "#6b6b7b", marginBottom: 24, lineHeight: 1.5 }}>We&apos;ll send a magic link to the recovery email on <strong>@{usernameInput}</strong>&apos;s account.</p>
        {magicSent
          ? <div style={{ padding: "14px 16px", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, fontSize: 14, color: "#166534" }}>✅ Magic link sent! Check your inbox — expires in 15 minutes.</div>
          : <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {authError && <ErrBox message={authError} />}
              <button onClick={handleForgotPin} disabled={authLoading} className="btn btn-primary" style={{ width: "100%", padding: "12px", fontSize: 15, borderRadius: 12, opacity: authLoading ? 0.5 : 1 }}>{authLoading ? "Sending…" : "Send magic link →"}</button>
              <p style={{ fontSize: 12, color: "#a0a0b0", textAlign: "center" }}>No recovery email? You&apos;ll need to create a new page.</p>
            </div>
        }
      </AuthCard>
    );
  }

  // ── Main editor ───────────────────────────────────────────────────────────
  const pd = pageData as (PageData & { email?: string; hideBranding?: boolean; faviconUrl?: string }) | null;
  const hasEmail = !!pd?.email;

  return (
    <div style={{ minHeight: "100vh", background: "#f7f7f8" }}>
      {/* Email warning banner */}
      <AnimatePresence>
        {!hasEmail && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} style={{ overflow: "hidden", position: "fixed", top: 56, left: 0, right: 0, zIndex: 49 }}>
            <div style={{ background: "#fffbeb", borderBottom: "1px solid #fde68a", padding: "8px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <p style={{ fontSize: 12, color: "#92400e", margin: 0 }}><strong>No recovery email.</strong> Add one in Profile to enable PIN recovery.</p>
              <button onClick={() => setActiveTab("profile")} style={{ background: "#d97706", color: "white", border: "none", borderRadius: 7, padding: "4px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap", flexShrink: 0 }}>Add →</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Save error banner */}
      <AnimatePresence>
        {saveError && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ position: "fixed", top: hasEmail ? 56 : 92, left: 0, right: 0, zIndex: 48, background: "#fef2f2", borderBottom: "1px solid #fecaca", padding: "8px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <p style={{ fontSize: 12, color: "#dc2626" }}>⚠️ {saveError}</p>
            <button onClick={() => setSaveError("")} style={{ background: "none", border: "none", color: "#dc2626", cursor: "pointer", fontSize: 16 }}>×</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top bar */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(255,255,255,0.95)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--border)", height: 56, display: "flex", alignItems: "center", padding: "0 16px", gap: 12 }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 7, textDecoration: "none", flexShrink: 0 }}>
          <div style={{ width: 26, height: 26, background: "#18181b", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none"><path d="M2 7h10M7 2l5 5-5 5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: 14, color: "#0f0f11" }}>{APP_NAME}</span>
        </Link>
        <div style={{ width: 1, height: 20, background: "var(--border)", flexShrink: 0 }} />
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
          <span style={{ fontSize: 13, color: "#6b6b7b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>@{activeUsername}</span>
          <button onClick={() => { setActiveUsername(""); setPageData(null); setStep("username"); setPinInput(""); setAuthError(""); setUsernameInput(""); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 11, color: "#a0a0b0", padding: "2px 6px", fontFamily: "inherit", flexShrink: 0 }}>(switch)</button>
        </div>
        <div className="topbar-actions" style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <AnimatePresence>
            {saving && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ fontSize: 12, color: "#a0a0b0" }}>Saving…</motion.span>}
            {saved && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ fontSize: 12, color: "#16a34a", display: "flex", alignItems: "center", gap: 4 }}><svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>Saved</motion.span>}
          </AnimatePresence>
          <button onClick={() => navigator.clipboard.writeText(`${window.location.origin}/${activeUsername}`)} className="btn btn-secondary copy-btn" style={{ fontSize: 12, padding: "6px 10px" }}>Copy link</button>
          <a href={`/${activeUsername}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ fontSize: 12, padding: "6px 12px" }}>View ↗</a>
        </div>
      </div>

      {/* Editor — responsive grid */}
      <div className="dashboard-grid" style={{ maxWidth: 1100, margin: "0 auto", padding: `${hasEmail ? "72px" : "108px"} 16px 40px`, display: "grid", gridTemplateColumns: "1fr 340px", gap: 20, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Tabs — scrollable on mobile */}
          <div style={{ display: "flex", gap: 4, background: "#fff", border: "1.5px solid var(--border)", borderRadius: 12, padding: 4, overflowX: "auto" }}>
            {tabs.map((t) => (
              <button key={t.id} onClick={() => setActiveTab(t.id)} style={{ flex: 1, minWidth: 70, padding: "7px 8px", borderRadius: 8, border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 13, fontWeight: 500, background: activeTab === t.id ? "#18181b" : "transparent", color: activeTab === t.id ? "white" : "#6b6b7b", transition: "all 0.15s", whiteSpace: "nowrap" }}>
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
                  <button onClick={addLink} disabled={!newTitle.trim()} className="btn btn-primary" style={{ width: "100%", padding: "10px", borderRadius: 10, opacity: !newTitle.trim() ? 0.4 : 1 }}>+ Add link</button>
                </div>
              </SectionCard>

              <SectionCard title={`Your links (${pageData?.links?.length || 0}) — drag to reorder`}>
                <SortableLinkList links={pageData?.links || []} onReorder={reorderLinks} onUpdate={updateLink} onDelete={deleteLink} onToggle={toggleLink} />
              </SectionCard>

              <SectionCard title="Export links">
                <p style={{ fontSize: 13, color: "#6b6b7b", marginBottom: 12 }}>Download your links as JSON, CSV, or a standalone HTML page.</p>
                <div style={{ display: "flex", gap: 8 }}>
                  {["json", "csv", "html"].map(fmt => (
                    <a key={fmt} href={`/api/export?username=${activeUsername}&format=${fmt}`} download className="btn btn-secondary" style={{ fontSize: 13, flex: 1, textAlign: "center" }}>.{fmt.toUpperCase()}</a>
                  ))}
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
                  <div><Label>Bio</Label><textarea className="input-field" value={pageData?.bio || ""} onChange={(e) => update({ bio: e.target.value })} placeholder="A short bio…" rows={3} style={{ resize: "vertical", fontFamily: "inherit" }} /></div>
                  <hr className="divider" />
                  <div><Label>PIN recovery email</Label><EmailConfirm currentEmail={pd?.email} onSave={(email) => update({ email } as Partial<PageData>)} /></div>
                  <hr className="divider" />
                  <div><Label>Page favicon</Label><FaviconSection currentUrl={pd?.faviconUrl} onChange={(url) => update({ faviconUrl: url } as Partial<PageData>)} /></div>
                  <hr className="divider" />
                  <div>
                    <Label>Branding</Label>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", background: "#f7f7f8", borderRadius: 12, border: "1.5px solid var(--border)" }}>
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 500, color: "#0f0f11", marginBottom: 2 }}>Hide &quot;Made with {APP_NAME}&quot;</p>
                        <p style={{ fontSize: 12, color: "#a0a0b0" }}>Remove the footer branding from your page</p>
                      </div>
                      <button onClick={() => update({ hideBranding: !pd?.hideBranding } as Partial<PageData>)} className={`toggle ${pd?.hideBranding ? "on" : "off"}`}><span className="toggle-thumb" /></button>
                    </div>
                  </div>
                  <hr className="divider" />
                  <div>
                    <Label>Your page URL</Label>
                    <div style={{ display: "flex", gap: 8 }}>
                      <div style={{ flex: 1, background: "#f7f7f8", border: "1.5px solid var(--border)", borderRadius: 12, padding: "10px 14px", fontSize: 14, color: "#6b6b7b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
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

        {/* Preview col — hidden on mobile via CSS class */}
        {activeTab !== "analytics" && (
          <div className="preview-col">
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
