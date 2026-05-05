"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  getPage,
  createOrUpdatePage,
  updateLinks,
  PageData,
  LinkItem,
} from "@/lib/firebase";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Lynkz";

function generateId() {
  return Math.random().toString(36).slice(2, 10);
}

// ── Reusable Input ─────────────────────────────────────────────────────────────
function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  prefix,
  className = "",
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  prefix?: string;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {prefix && (
          <span
            className="absolute left-3 text-sm select-none pointer-events-none"
            style={{ color: "var(--text-subtle)" }}
          >
            {prefix}
          </span>
        )}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`input-field w-full px-3 py-2.5 text-sm ${prefix ? "pl-[calc(0.75rem+var(--prefix-len,3rem))]" : ""}`}
          style={prefix ? { paddingLeft: `${prefix.length * 8 + 12}px` } : {}}
        />
      </div>
    </div>
  );
}

// ── LinkItem Editor Row ────────────────────────────────────────────────────────
function LinkRow({
  link,
  onUpdate,
  onDelete,
  onToggle,
}: {
  link: LinkItem;
  onUpdate: (l: LinkItem) => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.25 }}
      className="glass rounded-xl p-4"
      style={{ opacity: link.active ? 1 : 0.5 }}
    >
      <div className="flex items-center gap-3 mb-3">
        {/* Drag handle visual */}
        <div className="flex flex-col gap-0.5 opacity-30 cursor-grab">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-4 h-px"
              style={{ background: "var(--text-muted)" }}
            />
          ))}
        </div>
        {/* Active toggle */}
        <button
          onClick={onToggle}
          className="relative w-9 h-5 rounded-full transition-colors flex-shrink-0"
          style={{
            background: link.active ? "var(--accent)" : "var(--surface-2)",
            border: "1px solid var(--border)",
          }}
          title={link.active ? "Active" : "Inactive"}
        >
          <span
            className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform"
            style={{ transform: link.active ? "translateX(16px)" : "translateX(0)" }}
          />
        </button>
        <span
          className="text-xs ml-auto"
          style={{ color: link.active ? "var(--accent-light)" : "var(--text-subtle)" }}
        >
          {link.active ? "Visible" : "Hidden"}
        </span>
        <button
          onClick={onDelete}
          className="p-1 rounded-lg transition-colors hover:bg-red-500/10"
          style={{ color: "var(--text-subtle)" }}
          title="Delete link"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M2 3.5h10M5.5 3.5V2.5a1 1 0 012 0v1M6 6v4M8 6v4M3 3.5l.8 7.5a1 1 0 001 .9h4.4a1 1 0 001-.9l.8-7.5"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
      <div className="flex flex-col gap-2">
        <input
          type="text"
          value={link.title}
          onChange={(e) => onUpdate({ ...link, title: e.target.value })}
          placeholder="Link title"
          className="input-field w-full px-3 py-2 text-sm"
        />
        <input
          type="url"
          value={link.url}
          onChange={(e) => onUpdate({ ...link, url: e.target.value })}
          placeholder="https://example.com"
          className="input-field w-full px-3 py-2 text-sm"
        />
      </div>
    </motion.div>
  );
}

// ── Live Preview Panel ─────────────────────────────────────────────────────────
function PreviewPanel({
  pageData,
  username,
}: {
  pageData: PageData | null;
  username: string;
}) {
  const links = pageData?.links?.filter((l) => l.active) || [];
  const title = pageData?.title || (username ? `@${username}` : "Your Page");
  const bio = pageData?.bio || "Your bio will appear here";

  return (
    <div
      className="sticky top-20 rounded-2xl overflow-hidden"
      style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
    >
      {/* Preview header */}
      <div
        className="px-4 py-3 flex items-center gap-2"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <div className="flex gap-1.5">
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div key={c} className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
          ))}
        </div>
        <div
          className="flex-1 text-center text-xs rounded-md py-0.5"
          style={{ color: "var(--text-subtle)", background: "var(--surface-2)" }}
        >
          {username ? `lynkz.app/${username}` : "your preview"}
        </div>
      </div>

      {/* Preview content */}
      <div
        className="p-6 flex flex-col items-center"
        style={{ minHeight: 400, background: "var(--bg)" }}
      >
        {/* Avatar */}
        <div
          className="w-16 h-16 rounded-full mb-3 flex items-center justify-center text-2xl font-semibold"
          style={{
            background: "linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%)",
            color: "white",
          }}
        >
          {title.charAt(0).toUpperCase()}
        </div>
        <h3 className="font-semibold text-base mb-1" style={{ color: "var(--text)" }}>
          {title}
        </h3>
        <p className="text-xs text-center mb-6 max-w-48" style={{ color: "var(--text-muted)" }}>
          {bio}
        </p>

        {/* Links */}
        <div className="w-full flex flex-col gap-2">
          <AnimatePresence>
            {links.length === 0 ? (
              <p className="text-center text-xs py-4" style={{ color: "var(--text-subtle)" }}>
                No active links yet
              </p>
            ) : (
              links.map((link) => (
                <motion.a
                  key={link.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  href={link.url || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-card rounded-xl px-4 py-2.5 flex items-center justify-between text-sm font-medium"
                  style={{ color: "var(--text)" }}
                >
                  <span className="truncate">{link.title || "Untitled"}</span>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ flexShrink: 0 }}>
                    <path d="M2 6h8M6 2l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </motion.a>
              ))
            )}
          </AnimatePresence>
        </div>

        <p className="mt-8 text-xs" style={{ color: "var(--text-subtle)" }}>
          Made with {APP_NAME} ✦
        </p>
      </div>
    </div>
  );
}

// ── Main Dashboard ─────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const [usernameInput, setUsernameInput] = useState("");
  const [activeUsername, setActiveUsername] = useState("");
  const [pageData, setPageData] = useState<PageData | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [newLinkTitle, setNewLinkTitle] = useState("");
  const [newLinkUrl, setNewLinkUrl] = useState("");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-save with debounce
  const scheduleAutoSave = useCallback(
    (data: PageData) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      setSaved(false);
      saveTimer.current = setTimeout(async () => {
        setSaving(true);
        try {
          await createOrUpdatePage(data.username, data);
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        } catch {
          // silent
        } finally {
          setSaving(false);
        }
      }, 600);
    },
    []
  );

  const handleLoadPage = async () => {
    const un = usernameInput.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (!un) return;
    setError("");
    setLoading(true);
    try {
      const existing = await getPage(un);
      if (existing) {
        setPageData(existing);
      } else {
        const fresh: PageData = {
          username: un,
          title: `${un}'s links`,
          bio: "",
          links: [],
          theme: "default",
        };
        await createOrUpdatePage(un, fresh);
        setPageData(fresh);
      }
      setActiveUsername(un);
    } catch {
      setError("Couldn't connect to Firebase. Check your .env config.");
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: keyof PageData, value: string) => {
    if (!pageData) return;
    const updated = { ...pageData, [field]: value };
    setPageData(updated);
    scheduleAutoSave(updated);
  };

  const updateLinkField = (id: string, link: LinkItem) => {
    if (!pageData) return;
    const links = pageData.links.map((l) => (l.id === id ? link : l));
    const updated = { ...pageData, links };
    setPageData(updated);
    scheduleAutoSave(updated);
  };

  const deleteLink = (id: string) => {
    if (!pageData) return;
    const links = pageData.links.filter((l) => l.id !== id);
    const updated = { ...pageData, links };
    setPageData(updated);
    scheduleAutoSave(updated);
  };

  const toggleLink = (id: string) => {
    if (!pageData) return;
    const links = pageData.links.map((l) =>
      l.id === id ? { ...l, active: !l.active } : l
    );
    const updated = { ...pageData, links };
    setPageData(updated);
    scheduleAutoSave(updated);
  };

  const addLink = () => {
    if (!pageData || !newLinkTitle.trim()) return;
    const link: LinkItem = {
      id: generateId(),
      title: newLinkTitle.trim(),
      url: newLinkUrl.trim(),
      active: true,
    };
    const updated = { ...pageData, links: [...pageData.links, link] };
    setPageData(updated);
    scheduleAutoSave(updated);
    setNewLinkTitle("");
    setNewLinkUrl("");
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      {/* Top bar */}
      <div
        className="fixed top-0 left-0 right-0 z-50 px-6 py-4 flex items-center justify-between"
        style={{
          background: "rgba(10,10,15,0.9)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <Link href="/" className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: "var(--accent)" }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 7h10M7 2l5 5-5 5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="font-semibold text-sm" style={{ color: "var(--text)" }}>
            {APP_NAME}
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded-md"
            style={{ background: "var(--surface-2)", color: "var(--text-muted)" }}
          >
            Dashboard
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <AnimatePresence>
            {saving && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-xs"
                style={{ color: "var(--text-muted)" }}
              >
                Saving…
              </motion.span>
            )}
            {saved && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-xs flex items-center gap-1"
                style={{ color: "#6dcfa0" }}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Saved
              </motion.span>
            )}
          </AnimatePresence>

          {activeUsername && (
            <a
              href={`/${activeUsername}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost px-3 py-1.5 text-xs font-medium flex items-center gap-1.5"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M5 2H2a1 1 0 00-1 1v7a1 1 0 001 1h7a1 1 0 001-1V7M7 1h4v4M10 1L5.5 5.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              View page
            </a>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className="pt-20 px-4 sm:px-6 pb-16 max-w-6xl mx-auto">
        {/* Username entry */}
        {!activeUsername ? (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center justify-center min-h-[70vh] max-w-md mx-auto gap-4 text-center"
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center mb-2"
              style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ color: "var(--accent-light)" }}>
                <circle cx="10" cy="7" r="3" stroke="currentColor" strokeWidth="1.6" />
                <path d="M3 18c0-3.9 3.1-7 7-7s7 3.1 7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            <h1 className="text-2xl font-semibold" style={{ color: "var(--text)" }}>
              Enter your username
            </h1>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Your username becomes your unique URL. Choose something memorable.
            </p>

            <div className="w-full flex gap-2 mt-2">
              <div className="flex-1 relative">
                <span
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none"
                  style={{ color: "var(--text-subtle)" }}
                >
                  lynkz.app/
                </span>
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) =>
                    setUsernameInput(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ""))
                  }
                  onKeyDown={(e) => e.key === "Enter" && handleLoadPage()}
                  placeholder="yourname"
                  className="input-field w-full py-2.5 text-sm"
                  style={{ paddingLeft: "90px" }}
                  autoFocus
                />
              </div>
              <button
                onClick={handleLoadPage}
                disabled={loading || !usernameInput.trim()}
                className="btn-primary px-5 py-2.5 text-sm whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Loading…" : "Continue"}
              </button>
            </div>

            {error && (
              <p className="text-sm text-red-400 bg-red-400/10 rounded-lg px-4 py-2 w-full text-left">
                {error}
              </p>
            )}

            <p className="text-xs" style={{ color: "var(--text-subtle)" }}>
              Returning? Enter your existing username to edit.
            </p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 pt-6"
          >
            {/* Editor column */}
            <div className="flex flex-col gap-5">
              {/* Profile section */}
              <div
                className="glass rounded-2xl p-5"
                style={{ border: "1px solid var(--border)" }}
              >
                <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--text-muted)" }}>
                  Profile
                </h2>
                <div className="flex flex-col gap-3">
                  <Input
                    label="Page title"
                    value={pageData?.title || ""}
                    onChange={(v) => updateField("title", v)}
                    placeholder="Your Name"
                  />
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                      Bio
                    </label>
                    <textarea
                      value={pageData?.bio || ""}
                      onChange={(e) => updateField("bio", e.target.value)}
                      placeholder="A short bio about you…"
                      rows={2}
                      className="input-field w-full px-3 py-2.5 text-sm resize-none"
                      style={{ fontFamily: "inherit" }}
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-xs" style={{ color: "var(--text-subtle)" }}>
                      Your page:
                    </span>
                    <a
                      href={`/${activeUsername}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium"
                      style={{ color: "var(--accent-light)" }}
                    >
                      lynkz.app/{activeUsername} →
                    </a>
                  </div>
                </div>
              </div>

              {/* Links section */}
              <div
                className="glass rounded-2xl p-5"
                style={{ border: "1px solid var(--border)" }}
              >
                <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--text-muted)" }}>
                  Links
                </h2>

                {/* Add link form */}
                <div
                  className="rounded-xl p-4 mb-4"
                  style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
                >
                  <p className="text-xs font-medium mb-3" style={{ color: "var(--text-muted)" }}>
                    Add a new link
                  </p>
                  <div className="flex flex-col gap-2">
                    <input
                      type="text"
                      value={newLinkTitle}
                      onChange={(e) => setNewLinkTitle(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addLink()}
                      placeholder="Link title (e.g. My YouTube)"
                      className="input-field w-full px-3 py-2 text-sm"
                    />
                    <input
                      type="url"
                      value={newLinkUrl}
                      onChange={(e) => setNewLinkUrl(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addLink()}
                      placeholder="https://youtube.com/c/yourchannel"
                      className="input-field w-full px-3 py-2 text-sm"
                    />
                    <button
                      onClick={addLink}
                      disabled={!newLinkTitle.trim()}
                      className="btn-primary py-2 text-sm flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                      </svg>
                      Add link
                    </button>
                  </div>
                </div>

                {/* Existing links */}
                <div className="flex flex-col gap-2">
                  <AnimatePresence>
                    {(!pageData?.links || pageData.links.length === 0) ? (
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-sm text-center py-8"
                        style={{ color: "var(--text-subtle)" }}
                      >
                        No links yet. Add your first link above.
                      </motion.p>
                    ) : (
                      pageData.links.map((link) => (
                        <LinkRow
                          key={link.id}
                          link={link}
                          onUpdate={(l) => updateLinkField(link.id, l)}
                          onDelete={() => deleteLink(link.id)}
                          onToggle={() => toggleLink(link.id)}
                        />
                      ))
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Share section */}
              <div
                className="glass rounded-2xl p-5"
                style={{ border: "1px solid var(--border)" }}
              >
                <h2 className="text-sm font-semibold mb-3" style={{ color: "var(--text-muted)" }}>
                  Share your page
                </h2>
                <div
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5"
                  style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
                >
                  <span className="text-sm flex-1 truncate" style={{ color: "var(--text-muted)" }}>
                    lynkz.app/{activeUsername}
                  </span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(
                        `${window.location.origin}/${activeUsername}`
                      );
                    }}
                    className="btn-ghost px-3 py-1.5 text-xs font-medium flex-shrink-0"
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>

            {/* Preview column */}
            <div className="hidden lg:block">
              <PreviewPanel pageData={pageData} username={activeUsername} />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
