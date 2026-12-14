"use client";

import Link from "next/link";
import { memo } from "react";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "BYObio";

type NavSection = "links" | "analytics" | "design" | "profile";

interface Props {
  activeSection: NavSection;
  onNavigate: (s: NavSection) => void;
  username: string;
  avatarUrl?: string;
  displayName?: string;
  onSwitch: () => void;
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`sidebar-item ${active ? "active" : ""}`}>
      <span style={{ width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{icon}</span>
      {label}
    </button>
  );
}

export const DashboardSidebar = memo(function DashboardSidebar({ activeSection, onNavigate, username, avatarUrl, displayName, onSwitch }: Props) {
  return (
    <aside className="dash-sidebar">
      {/* Logo */}
      <div style={{ padding: "20px 18px 16px", borderBottom: "1px solid var(--border)" }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 9, textDecoration: "none" }}>
          <div style={{ width: 32, height: 32, background: "#18181b", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="15" height="15" viewBox="0 0 14 14" fill="none">
              <path d="M2 7h10M7 2l5 5-5 5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: 16, color: "var(--text)" }}>{APP_NAME}</span>
        </Link>
      </div>

      {/* Nav */}
      <div style={{ padding: "16px 12px", flex: 1 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <NavItem active={activeSection === "links"} onClick={() => onNavigate("links")} label="Links"
            icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6.5 9.5a3.5 3.5 0 005 0l2-2a3.5 3.5 0 00-5-5L7.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M9.5 6.5a3.5 3.5 0 00-5 0l-2 2a3.5 3.5 0 005 5L8.5 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>}
          />
          <NavItem active={activeSection === "analytics"} onClick={() => onNavigate("analytics")} label="Analytics"
            icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 12l4-4 3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
          />
          <NavItem active={activeSection === "design"} onClick={() => onNavigate("design")} label="Appearance"
            icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" /><path d="M8 5v3l2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>}
          />
          <NavItem active={activeSection === "profile"} onClick={() => onNavigate("profile")} label="Settings"
            icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="6" r="2.5" stroke="currentColor" strokeWidth="1.5" /><path d="M2.5 14c0-3 2.5-5 5.5-5s5.5 2 5.5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>}
          />
        </div>

        {/* Quick actions */}
        <div style={{ marginTop: 28 }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: "var(--text-subtle)", letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 8, paddingLeft: 14 }}>Quick Actions</p>
          <button onClick={() => onNavigate("links")}
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", fontSize: 13, color: "var(--text-muted)", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", width: "100%", borderRadius: 8, transition: "all 0.15s" }}
            onMouseOver={e => (e.currentTarget.style.background = "var(--bg-secondary)")}
            onMouseOut={e => (e.currentTarget.style.background = "none")}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            Add Link
          </button>
          <a href={`/${username}`} target="_blank" rel="noopener noreferrer"
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", fontSize: 13, color: "var(--text-muted)", textDecoration: "none", borderRadius: 8, transition: "all 0.15s" }}
            onMouseOver={e => (e.currentTarget.style.background = "var(--bg-secondary)")}
            onMouseOut={e => (e.currentTarget.style.background = "none")}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M5 2H2.5a1 1 0 00-1 1v8.5a1 1 0 001 1h9a1 1 0 001-1V9M8 1h5v5M13 1L7.5 6.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Share Profile
          </a>
        </div>
      </div>

      {/* User footer */}
      <div style={{ padding: "12px 12px 16px", borderTop: "1px solid var(--border)" }}>
        <button onClick={onSwitch}
          style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "8px 10px", borderRadius: 10, border: "none", background: "none", cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}
          onMouseOver={e => (e.currentTarget.style.background = "var(--bg-secondary)")}
          onMouseOut={e => (e.currentTarget.style.background = "none")}
        >
          <div style={{ width: 34, height: 34, borderRadius: "50%", overflow: "hidden", flexShrink: 0, background: "#18181b", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {avatarUrl
              ? <img src={avatarUrl} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              : <span style={{ fontSize: 14, fontWeight: 700, color: "white" }}>{username.charAt(0).toUpperCase()}</span>
            }
          </div>
          <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{displayName || username}</p>
            <p style={{ fontSize: 11, color: "var(--text-muted)" }}>@{username}</p>
          </div>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0, color: "var(--text-subtle)" }}>
            <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </aside>
  );
});
