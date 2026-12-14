"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { PageData, DEFAULT_THEME, isLinkScheduleActive, getLinkUrl } from "@/lib/firebase";
import { detectSocialPlatform, getThemeBg } from "@/lib/themes";
import { resolveAvatar } from "@/lib/avatar";
import AnimatedBackground from "@/components/AnimatedBackground";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "BYObio";

async function track(username: string, type: "view" | "click", extra?: object) {
  try {
    await fetch("/api/analytics/track", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, type, ...extra }),
    });
  } catch { /* silent */ }
}

export default function PublicPageClient({ page, username }: { page: PageData | null; username: string }) {
  const tracked = useRef(false);

  useEffect(() => {
    if (!tracked.current) { tracked.current = true; track(username, "view"); }
  }, [username]);

  useEffect(() => {
    if (page?.faviconUrl) {
      let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
      if (!link) { link = document.createElement("link"); link.rel = "icon"; document.head.appendChild(link); }
      link.href = page.faviconUrl;
    }
  }, [page?.faviconUrl]);

  if (!page) {
    return (
      <div style={{ minHeight: "100vh", background: "#f7f7f8", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center" }}>
        <div style={{ width: 52, height: 52, background: "white", border: "1.5px solid #e4e4e7", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><circle cx="11" cy="11" r="9" stroke="#a0a0b0" strokeWidth="1.6" /><path d="M11 7v5M11 15v.5" stroke="#a0a0b0" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </div>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#0f0f11", marginBottom: 8, letterSpacing: "-0.02em" }}>Page not found</h1>
        <p style={{ fontSize: 14, color: "#6b6b7b", marginBottom: 24 }}>
          <strong>@{username}</strong> hasn&apos;t created their page yet.
        </p>
        <Link href="/dashboard" style={{ background: "#18181b", color: "white", padding: "11px 22px", borderRadius: 10, fontSize: 14, fontWeight: 500, textDecoration: "none" }}>
          Claim @{username}
        </Link>
        <Link href="/" style={{ display: "block", marginTop: 14, fontSize: 13, color: "#a0a0b0", textDecoration: "none" }}>← Back to {APP_NAME}</Link>
      </div>
    );
  }

  const theme = page.theme || DEFAULT_THEME;
  const visibleLinks = page.links?.filter(isLinkScheduleActive) || [];
  const bg = getThemeBg(theme);
  const btnRadius = theme.buttonStyle === "pill" ? "999px" : theme.buttonStyle === "sharp" ? "6px" : "14px";
  const bgAnimation = theme.bgAnimation || "none";

  return (
    <div style={{ minHeight: "100vh", background: bg, display: "flex", flexDirection: "column", position: "relative" }}>
      <AnimatedBackground animation={bgAnimation} bgColor={theme.bgColor} accentColor={theme.accentColor} />

      <main style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "clamp(40px, 8vw, 70px) 20px 40px", width: "100%", position: "relative", zIndex: 1 }}>
        <div style={{ width: "100%", maxWidth: 440 }}>
          {/* Avatar */}
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, ease: "easeOut" }}
            style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
            <div style={{ width: 88, height: 88, borderRadius: "50%", overflow: "hidden", border: `3px solid ${theme.cardColor}`, boxShadow: "0 4px 24px rgba(0,0,0,0.1)", flexShrink: 0 }}>
              <img src={resolveAvatar(username, page.avatarUrl)} alt={page.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          </motion.div>

          {/* Name & bio */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.06, ease: "easeOut" }}
            style={{ textAlign: "center", marginBottom: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginBottom: 6 }}>
            <h1 style={{ fontSize: "clamp(18px, 5vw, 22px)", fontWeight: 700, color: theme.textColor, letterSpacing: "-0.02em" }}>{page.title}</h1>
            {(page as PageData & { verified?: boolean }).verified && (
              <span title="Verified page" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 20, height: 20, borderRadius: "50%", background: "#3b82f6", flexShrink: 0 }}>
                <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                  <path d="M2 5.5l2.5 2.5 4.5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            )}
          </div>
            {page.bio && <p style={{ fontSize: 14, color: theme.mutedColor, lineHeight: 1.65, maxWidth: 300, margin: "0 auto" }}>{page.bio}</p>}
          </motion.div>

          {/* Links */}
          <div className="public-links">
            {visibleLinks.length === 0
              ? <p style={{ textAlign: "center", fontSize: 14, color: theme.mutedColor, padding: "24px 0" }}>No links yet.</p>
              : visibleLinks.map((link, i) => {
                  const social = detectSocialPlatform(link.url);
                  if (link.type === "divider") {
                    return (
                      <div key={link.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 0" }}>
                        <div style={{ flex: 1, height: 1, background: `${theme.mutedColor}30` }} />
                        {link.title && <span style={{ fontSize: 11, color: theme.mutedColor, fontWeight: 500, flexShrink: 0 }}>{link.title}</span>}
                        <div style={{ flex: 1, height: 1, background: `${theme.mutedColor}30` }} />
                      </div>
                    );
                  }
                  const href = getLinkUrl(link);
                  return (
                    <motion.a key={link.id} href={href} target="_blank" rel="noopener noreferrer"
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.1 + i * 0.05, ease: "easeOut" }}
                      whileHover={{ y: -2 }}
                      onClick={() => track(username, "click", { linkId: link.id, linkTitle: link.title, linkUrl: link.url })}
                      style={{ background: theme.cardColor, borderRadius: btnRadius, padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", textDecoration: "none", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1px solid rgba(0,0,0,0.05)", cursor: "pointer", WebkitTapHighlightColor: "transparent" }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                        {link.icon ? (
                          <div style={{ width: 34, height: 34, borderRadius: 9, background: `${theme.accentColor}10`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 18 }}>
                            {link.icon}
                          </div>
                        ) : social ? (
                          <div style={{ width: 34, height: 34, borderRadius: 9, background: social.color + "14", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill={social.color}><path d={social.icon} /></svg>
                          </div>
                        ) : (
                          <div style={{ width: 34, height: 34, borderRadius: 9, background: theme.accentColor + "12", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M5 2.5H3a1 1 0 00-1 1v7a1 1 0 001 1h8a1 1 0 001-1V3.5a1 1 0 00-1-1H8M5 1.5h4v2H5v-2z" stroke={theme.accentColor} strokeWidth="1.2" strokeLinecap="round" /></svg>
                          </div>
                        )}
                        <div style={{ minWidth: 0 }}>
                          <p style={{ fontSize: 14, fontWeight: 600, color: theme.textColor, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{link.title}</p>
                          {social && <p style={{ fontSize: 11, color: social.color, fontWeight: 500 }}>{social.name}</p>}
                        </div>
                      </div>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ color: theme.mutedColor, flexShrink: 0 }}>
                        <path d="M3.5 8h9M8 3.5L12.5 8 8 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </motion.a>
                  );
                })
            }
          </div>

          {/* Share */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4, duration: 0.3 }} style={{ marginTop: 28, display: "flex", justifyContent: "center" }}>
            <button
              onClick={() => { const url = window.location.href; if (navigator.share) navigator.share({ title: page.title, url }); else navigator.clipboard.writeText(url); }}
              style={{ background: "rgba(0,0,0,0.06)", border: "none", borderRadius: 999, padding: "8px 18px", fontSize: 13, fontWeight: 500, color: theme.mutedColor, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontFamily: "inherit", WebkitTapHighlightColor: "transparent" }}
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><circle cx="10" cy="2" r="1.5" stroke="currentColor" strokeWidth="1.2" /><circle cx="10" cy="11" r="1.5" stroke="currentColor" strokeWidth="1.2" /><circle cx="3" cy="6.5" r="1.5" stroke="currentColor" strokeWidth="1.2" /><path d="M4.3 5.8L8.7 3.3M4.3 7.2l4.4 2.5" stroke="currentColor" strokeWidth="1.2" /></svg>
              Share this page
            </button>
          </motion.div>
        </div>
      </main>

      {!page.hideBranding && (
        <footer style={{ padding: "16px 20px", display: "flex", justifyContent: "center", position: "relative", zIndex: 1 }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 5, textDecoration: "none", opacity: 0.45 }}>
            <div style={{ width: 14, height: 14, background: theme.textColor, borderRadius: 3, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="7" height="7" viewBox="0 0 14 14" fill="none"><path d="M2 7h10M7 2l5 5-5 5" stroke={theme.cardColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            <span style={{ fontSize: 11, fontWeight: 500, color: theme.textColor }}>Made with {APP_NAME}</span>
          </Link>
        </footer>
      )}
    </div>
  );
}
