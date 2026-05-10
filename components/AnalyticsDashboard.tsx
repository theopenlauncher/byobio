"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";

interface StatsData {
  totalViews: number;
  totalClicks: number;
  lastActivity: string | null;
  devices: Record<string, number>;
  browsers: Record<string, number>;
  os: Record<string, number>;
  referrers: Record<string, number>;
  links: Record<string, { clicks: number; title: string; url: string }>;
  daily: { date: string; views: number; clicks: number }[];
}

function topEntries(obj: Record<string, number>, limit = 6): [string, number][] {
  return Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, limit);
}

function formatNum(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1) + "k";
  return String(n);
}

function BarChart({ data }: { data: { date: string; views: number; clicks: number }[] }) {
  if (!data.length) return (
    <p style={{ fontSize: 13, color: "var(--text-subtle)", textAlign: "center", padding: "40px 0" }}>
      No data yet. Share your page to start tracking!
    </p>
  );
  const maxVal = Math.max(...data.map(d => Math.max(d.views, d.clicks)), 1);
  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 160 }}>
        {data.map((d, i) => (
          <div key={i} style={{ flex: 1, display: "flex", gap: 2, alignItems: "flex-end", justifyContent: "center" }}>
            <motion.div
              initial={{ height: 0 }} animate={{ height: `${(d.views / maxVal) * 150}px` }}
              transition={{ duration: 0.5, delay: i * 0.02, ease: "easeOut" }}
              style={{ flex: 1, background: "#18181b", borderRadius: "3px 3px 0 0", minHeight: d.views > 0 ? 3 : 0 }}
              title={`${d.date}: ${d.views} views`}
            />
            <motion.div
              initial={{ height: 0 }} animate={{ height: `${(d.clicks / maxVal) * 150}px` }}
              transition={{ duration: 0.5, delay: i * 0.02 + 0.05, ease: "easeOut" }}
              style={{ flex: 1, background: "#d1d5db", borderRadius: "3px 3px 0 0", minHeight: d.clicks > 0 ? 3 : 0 }}
              title={`${d.date}: ${d.clicks} clicks`}
            />
          </div>
        ))}
      </div>
      <div style={{ height: 1, background: "var(--border)", margin: "8px 0" }} />
      <div style={{ display: "flex", gap: 5 }}>
        {data.map((d, i) => {
          const date = new Date(d.date + "T00:00:00");
          const label = date.toLocaleDateString("en", { weekday: "short" });
          const show = data.length <= 7 || i % Math.ceil(data.length / 7) === 0;
          return (
            <div key={i} style={{ flex: 1, textAlign: "center", fontSize: 11, color: "var(--text-subtle)" }}>
              {show ? label : ""}
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface Props {
  username: string;
  totalLinks?: number;
}

export default function AnalyticsDashboard({ username, totalLinks = 0 }: Props) {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(7);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics/stats?username=${username}&days=${days}`);
      const data = await res.json();
      setStats(data);
    } catch { /* silent */ } finally { setLoading(false); }
  }, [username, days]);

  useEffect(() => { load(); }, [load]);

  const ctr = stats && stats.totalViews > 0
    ? ((stats.totalClicks / stats.totalViews) * 100).toFixed(1) + "%" : "0.0%";
  const topReferrers = stats ? topEntries(stats.referrers) : [];
  const linkEntries = stats ? Object.entries(stats.links).sort((a, b) => b[1].clicks - a[1].clicks) : [];

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 300, color: "var(--text-subtle)", fontSize: 14 }}>
      Loading analytics…
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.02em", marginBottom: 3 }}>Analytics Dashboard</h1>
          <p style={{ fontSize: 14, color: "var(--text-muted)" }}>Track your link performance and audience insights</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <div style={{ display: "flex", background: "white", border: "1.5px solid var(--border)", borderRadius: 10, padding: 3, gap: 2 }}>
            {[7, 14, 30].map((d) => (
              <button key={d} onClick={() => setDays(d)} style={{ padding: "5px 12px", borderRadius: 7, border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 12, fontWeight: 500, background: days === d ? "#18181b" : "transparent", color: days === d ? "white" : "var(--text-muted)", transition: "all 0.15s" }}>
                Last {d} days
              </button>
            ))}
          </div>
          <a href={`/api/export?username=${username}&format=csv`} download className="btn btn-primary" style={{ fontSize: 13, padding: "8px 16px", gap: 6 }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2v7M4 6l3 3 3-3M2 10v1a1 1 0 001 1h8a1 1 0 001-1v-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Export
          </a>
        </div>
      </div>

      {/* 4 stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        {[
          { label: "Total Views", value: formatNum(stats?.totalViews || 0), icon: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="3" stroke="currentColor" strokeWidth="1.5" /><path d="M2 9c2-4 4.5-6 7-6s5 2 7 6c-2 4-4.5 6-7 6s-5-2-7-6z" stroke="currentColor" strokeWidth="1.5" /></svg> },
          { label: "Total Clicks", value: formatNum(stats?.totalClicks || 0), icon: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M4 14l5-9 3 5 2-3 2 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg> },
          { label: "Click Rate", value: ctr, icon: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M3 3l6 6-2 2 4 4M13 3h2v2M13 3l-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg> },
          { label: "Total Links", value: totalLinks, badge: `${totalLinks} Active`, icon: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M7.5 10.5a3.5 3.5 0 005 0l2-2a3.5 3.5 0 00-5-5L8.5 4.5M10.5 7.5a3.5 3.5 0 00-5 0l-2 2a3.5 3.5 0 005 5L9.5 13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg> },
        ].map((card, i) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: i * 0.06 }}
            style={{ background: "white", border: "1.5px solid var(--border)", borderRadius: 16, padding: "20px 22px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ width: 36, height: 36, background: "var(--bg-secondary)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>
                {card.icon}
              </div>
              {"badge" in card && card.badge && <span style={{ fontSize: 11, fontWeight: 500, color: "var(--text-subtle)" }}>{card.badge}</span>}
            </div>
            <p style={{ fontSize: 28, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.03em", lineHeight: 1 }}>{card.value}</p>
            <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>{card.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Chart + Traffic Sources */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 14 }}>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}
          style={{ background: "white", border: "1.5px solid var(--border)", borderRadius: 16, padding: 22 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: "var(--text)" }}>Views &amp; Clicks Over Time</h2>
            <div style={{ display: "flex", gap: 12 }}>
              {[["#18181b", "Views"], ["#d1d5db", "Clicks"]].map(([color, label]) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: color }} />
                  <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{label}</span>
                </div>
              ))}
            </div>
          </div>
          <BarChart data={stats?.daily || []} />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.25 }}
          style={{ background: "white", border: "1.5px solid var(--border)", borderRadius: 16, padding: 22 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: "var(--text)", marginBottom: 16 }}>Traffic Sources</h2>
          {topReferrers.length === 0
            ? <p style={{ fontSize: 13, color: "var(--text-subtle)" }}>No data yet</p>
            : (() => {
                const total = topReferrers.reduce((s, [, v]) => s + v, 0);
                return topReferrers.map(([source, count]) => {
                  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                  return (
                    <div key={source} style={{ marginBottom: 14 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 5 }}>
                        <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text)" }}>{source}</span>
                        <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)" }}>{pct}%</span>
                      </div>
                      <div style={{ height: 6, background: "var(--bg-tertiary)", borderRadius: 3 }}>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6, ease: "easeOut" }}
                          style={{ height: "100%", background: "#18181b", borderRadius: 3 }} />
                      </div>
                    </div>
                  );
                });
              })()
          }
        </motion.div>
      </div>

      {/* Top Performing Links table */}
      {linkEntries.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }}
          style={{ background: "white", border: "1.5px solid var(--border)", borderRadius: 16, padding: 22 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: "var(--text)", marginBottom: 18 }}>Top Performing Links</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 80px 80px 80px", gap: 12, padding: "0 0 10px", borderBottom: "1px solid var(--border)" }}>
            {["Link", "Views", "Clicks", "CTR"].map(h => (
              <span key={h} style={{ fontSize: 11, fontWeight: 600, color: "var(--text-subtle)", letterSpacing: "0.05em", textTransform: "uppercase" }}>{h}</span>
            ))}
          </div>
          {linkEntries.slice(0, 6).map(([id, data]) => {
            const ctrVal = stats && stats.totalViews > 0 ? ((data.clicks / (stats.totalViews || 1)) * 100).toFixed(1) : "0.0";
            const urlHost = data.url ? (() => { try { return new URL(data.url).hostname.replace("www.", ""); } catch { return data.url; } })() : "";
            return (
              <div key={id} style={{ display: "grid", gridTemplateColumns: "1fr 80px 80px 80px", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--border)", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: "var(--bg-secondary)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M6.5 9.5a3.5 3.5 0 005 0l1-1a3.5 3.5 0 00-5-5L7 4" stroke="var(--text-muted)" strokeWidth="1.3" strokeLinecap="round" /><path d="M7.5 4.5a3.5 3.5 0 00-5 0l-1 1a3.5 3.5 0 005 5L7 10" stroke="var(--text-muted)" strokeWidth="1.3" strokeLinecap="round" /></svg>
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 500, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{data.title || id}</p>
                    <p style={{ fontSize: 11, color: "var(--text-subtle)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{urlHost}</p>
                  </div>
                </div>
                <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text)" }}>{formatNum(stats?.totalViews || 0)}</span>
                <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text)" }}>{data.clicks}</span>
                <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text)" }}>{ctrVal}%</span>
              </div>
            );
          })}
        </motion.div>
      )}

      {/* Devices + Browsers */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {[{ title: "Devices", data: topEntries(stats?.devices || {}) }, { title: "Browsers", data: topEntries(stats?.browsers || {}) }].map(({ title, data }) => (
          <motion.div key={title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.35 }}
            style={{ background: "white", border: "1.5px solid var(--border)", borderRadius: 16, padding: 22 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: "var(--text)", marginBottom: 14 }}>{title}</h2>
            {data.length === 0 ? <p style={{ fontSize: 13, color: "var(--text-subtle)" }}>No data yet</p>
              : data.map(([name, count]) => {
                  const total = data.reduce((s, [, v]) => s + v, 0);
                  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                  return (
                    <div key={name} style={{ marginBottom: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <span style={{ fontSize: 13, color: "var(--text)", fontWeight: 500 }}>{name}</span>
                        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{count}</span>
                      </div>
                      <div style={{ height: 5, background: "var(--bg-tertiary)", borderRadius: 3 }}>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.5, ease: "easeOut" }}
                          style={{ height: "100%", background: "#18181b", borderRadius: 3 }} />
                      </div>
                    </div>
                  );
                })
            }
          </motion.div>
        ))}
      </div>

      {stats?.lastActivity && (
        <p style={{ fontSize: 12, color: "var(--text-subtle)", textAlign: "center" }}>
          Last activity: {new Date(stats.lastActivity).toLocaleString()}
        </p>
      )}
    </div>
  );
}
