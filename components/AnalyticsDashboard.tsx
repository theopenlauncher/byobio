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

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div style={{ background: "#fff", border: "1.5px solid #e4e4e7", borderRadius: 14, padding: "18px 20px" }}>
      <p style={{ fontSize: 12, fontWeight: 600, color: "#a0a0b0", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
      <p style={{ fontSize: 28, fontWeight: 700, color: "#0f0f11", letterSpacing: "-0.03em", lineHeight: 1 }}>{value.toLocaleString()}</p>
      {sub && <p style={{ fontSize: 12, color: "#6b6b7b", marginTop: 4 }}>{sub}</p>}
    </div>
  );
}

function BarRow({ label, value, max, color }: { label: string; value: number; max: number; color?: string }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
      <span style={{ fontSize: 13, color: "#6b6b7b", width: 110, flexShrink: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
      <div style={{ flex: 1, background: "#f4f4f5", borderRadius: 4, height: 8, overflow: "hidden" }}>
        <motion.div
          initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.5, ease: "easeOut" }}
          style={{ height: "100%", background: color || "#18181b", borderRadius: 4 }}
        />
      </div>
      <span style={{ fontSize: 12, fontWeight: 600, color: "#0f0f11", width: 36, textAlign: "right", flexShrink: 0 }}>{value}</span>
    </div>
  );
}

function MiniChart({ daily }: { daily: { date: string; views: number; clicks: number }[] }) {
  if (!daily.length) return null;
  const maxVal = Math.max(...daily.map((d) => Math.max(d.views, d.clicks)), 1);
  const W = 100 / daily.length;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 72, marginBottom: 8 }}>
        {daily.map((d, i) => (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 2 }}>
            <motion.div
              initial={{ height: 0 }} animate={{ height: `${(d.clicks / maxVal) * 100}%` }}
              transition={{ duration: 0.4, delay: i * 0.02 }}
              style={{ background: "#6b6b7b", borderRadius: "2px 2px 0 0", minHeight: d.clicks > 0 ? 3 : 0 }}
            />
            <motion.div
              initial={{ height: 0 }} animate={{ height: `${(d.views / maxVal) * 100}%` }}
              transition={{ duration: 0.4, delay: i * 0.02 }}
              style={{ background: "#18181b", borderRadius: "2px 2px 0 0", minHeight: d.views > 0 ? 3 : 0 }}
            />
          </div>
        ))}
      </div>
      {/* X axis labels - show only first, middle, last */}
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        {[0, Math.floor(daily.length / 2), daily.length - 1].map((idx) => (
          <span key={idx} style={{ fontSize: 10, color: "#a0a0b0" }}>
            {daily[idx]?.date.slice(5)}
          </span>
        ))}
      </div>
      {/* Legend */}
      <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <div style={{ width: 10, height: 10, borderRadius: 2, background: "#18181b" }} />
          <span style={{ fontSize: 11, color: "#6b6b7b" }}>Views</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <div style={{ width: 10, height: 10, borderRadius: 2, background: "#6b6b7b" }} />
          <span style={{ fontSize: 11, color: "#6b6b7b" }}>Clicks</span>
        </div>
      </div>
    </div>
  );
}

function topEntries(obj: Record<string, number>, limit = 5): [string, number][] {
  return Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, limit);
}

export default function AnalyticsDashboard({ username }: { username: string }) {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(7);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics/stats?username=${username}&days=${days}`);
      const data = await res.json();
      setStats(data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [username, days]);

  useEffect(() => { load(); }, [load]);

  const ctr = stats && stats.totalViews > 0
    ? ((stats.totalClicks / stats.totalViews) * 100).toFixed(1)
    : "0.0";

  const topReferrers = stats ? topEntries(stats.referrers) : [];
  const topDevices = stats ? topEntries(stats.devices) : [];
  const topBrowsers = stats ? topEntries(stats.browsers) : [];
  const maxReferrer = topReferrers[0]?.[1] || 1;
  const maxDevice = topDevices[0]?.[1] || 1;
  const maxBrowser = topBrowsers[0]?.[1] || 1;
  const linkEntries = stats
    ? Object.entries(stats.links).sort((a, b) => b[1].clicks - a[1].clicks)
    : [];
  const maxLinkClicks = linkEntries[0]?.[1]?.clicks || 1;

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "60px 0", color: "#a0a0b0", fontSize: 14 }}>
        Loading analytics…
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Time range picker */}
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <div style={{ display: "flex", background: "#fff", border: "1.5px solid #e4e4e7", borderRadius: 10, padding: 3, gap: 2 }}>
          {[7, 14, 30].map((d) => (
            <button key={d} onClick={() => setDays(d)}
              style={{ padding: "5px 12px", borderRadius: 7, border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 12, fontWeight: 500, background: days === d ? "#18181b" : "transparent", color: days === d ? "white" : "#6b6b7b", transition: "all 0.15s" }}>
              {d}d
            </button>
          ))}
        </div>
      </div>

      {/* Top stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
        <StatCard label="Page views" value={stats?.totalViews || 0} />
        <StatCard label="Link clicks" value={stats?.totalClicks || 0} />
        <StatCard label="Click rate" value={`${ctr}%`} sub="clicks ÷ views" />
      </div>

      {/* Chart */}
      <div style={{ background: "#fff", border: "1.5px solid #e4e4e7", borderRadius: 14, padding: "18px 20px" }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: "#0f0f11", marginBottom: 16 }}>Traffic — last {days} days</p>
        {stats?.daily && stats.daily.every(d => d.views === 0 && d.clicks === 0)
          ? <p style={{ fontSize: 13, color: "#a0a0b0", textAlign: "center", padding: "16px 0" }}>No data yet. Share your page to start tracking!</p>
          : <MiniChart daily={stats?.daily || []} />
        }
      </div>

      {/* Link performance */}
      {linkEntries.length > 0 && (
        <div style={{ background: "#fff", border: "1.5px solid #e4e4e7", borderRadius: 14, padding: "18px 20px" }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: "#0f0f11", marginBottom: 14 }}>Link performance</p>
          {linkEntries.map(([id, data]) => (
            <BarRow key={id} label={data.title || id} value={data.clicks} max={maxLinkClicks} color="#18181b" />
          ))}
        </div>
      )}

      {/* Referrers + Devices side by side */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div style={{ background: "#fff", border: "1.5px solid #e4e4e7", borderRadius: 14, padding: "18px 20px" }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: "#0f0f11", marginBottom: 14 }}>Traffic sources</p>
          {topReferrers.length === 0
            ? <p style={{ fontSize: 12, color: "#a0a0b0" }}>No data yet</p>
            : topReferrers.map(([source, count]) => (
                <BarRow key={source} label={source} value={count} max={maxReferrer} color="#6b6b7b" />
              ))
          }
        </div>
        <div style={{ background: "#fff", border: "1.5px solid #e4e4e7", borderRadius: 14, padding: "18px 20px" }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: "#0f0f11", marginBottom: 14 }}>Devices</p>
          {topDevices.length === 0
            ? <p style={{ fontSize: 12, color: "#a0a0b0" }}>No data yet</p>
            : topDevices.map(([device, count]) => (
                <BarRow key={device} label={device} value={count} max={maxDevice} color="#0f0f11" />
              ))
          }
        </div>
      </div>

      {/* Browsers + OS */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div style={{ background: "#fff", border: "1.5px solid #e4e4e7", borderRadius: 14, padding: "18px 20px" }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: "#0f0f11", marginBottom: 14 }}>Browsers</p>
          {topBrowsers.length === 0
            ? <p style={{ fontSize: 12, color: "#a0a0b0" }}>No data yet</p>
            : topBrowsers.map(([browser, count]) => (
                <BarRow key={browser} label={browser} value={count} max={maxBrowser} color="#6b6b7b" />
              ))
          }
        </div>
        <div style={{ background: "#fff", border: "1.5px solid #e4e4e7", borderRadius: 14, padding: "18px 20px" }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: "#0f0f11", marginBottom: 14 }}>Operating systems</p>
          {stats && Object.keys(stats.os).length === 0
            ? <p style={{ fontSize: 12, color: "#a0a0b0" }}>No data yet</p>
            : topEntries(stats?.os || {}).map(([os, count]) => (
                <BarRow key={os} label={os} value={count} max={topEntries(stats?.os || {})[0]?.[1] || 1} color="#0f0f11" />
              ))
          }
        </div>
      </div>

      {/* Last activity */}
      {stats?.lastActivity && (
        <p style={{ fontSize: 12, color: "#a0a0b0", textAlign: "center" }}>
          Last activity: {new Date(stats.lastActivity).toLocaleString()}
        </p>
      )}
    </div>
  );
}
