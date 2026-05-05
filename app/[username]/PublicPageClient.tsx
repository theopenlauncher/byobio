"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { PageData } from "@/lib/firebase";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Lynkz";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.07, ease: "easeOut" as const },
  }),
};

export default function PublicPageClient({
  page,
  username,
}: {
  page: PageData | null;
  username: string;
}) {
  const APP_URL = typeof window !== "undefined" ? window.location.origin : "";

  if (!page) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
        style={{ background: "var(--bg)" }}
      >
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6"
          style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" style={{ color: "var(--text-subtle)" }}>
            <circle cx="14" cy="14" r="11" stroke="currentColor" strokeWidth="1.8" />
            <path d="M14 10v5M14 18v1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
        <h1 className="text-2xl font-semibold mb-2" style={{ color: "var(--text)" }}>
          Page not found
        </h1>
        <p className="text-sm mb-8" style={{ color: "var(--text-muted)" }}>
          <strong>@{username}</strong> hasn&apos;t created their page yet.
        </p>
        <Link
          href="/dashboard"
          className="btn-primary px-6 py-2.5 text-sm font-medium"
        >
          Claim @{username}
        </Link>
        <Link
          href="/"
          className="mt-4 text-xs"
          style={{ color: "var(--text-subtle)" }}
        >
          ← Back to {APP_NAME}
        </Link>
      </div>
    );
  }

  const activeLinks = page.links?.filter((l) => l.active) || [];

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "var(--bg)" }}
    >
      {/* Ambient background */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% -10%, rgba(110,90,240,0.15) 0%, transparent 70%)",
        }}
      />

      <main className="flex-1 flex flex-col items-center px-5 py-16 relative z-10">
        <div className="w-full max-w-sm">
          {/* Avatar */}
          <motion.div
            custom={0}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="flex flex-col items-center mb-8"
          >
            <div
              className="w-20 h-20 rounded-full mb-4 flex items-center justify-center text-3xl font-bold"
              style={{
                background:
                  "linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%)",
                color: "white",
                boxShadow: "0 8px 32px rgba(110,90,240,0.25)",
              }}
            >
              {page.title?.charAt(0)?.toUpperCase() || username.charAt(0).toUpperCase()}
            </div>
            <h1 className="text-xl font-semibold mb-1.5" style={{ color: "var(--text)" }}>
              {page.title}
            </h1>
            {page.bio && (
              <p
                className="text-sm text-center leading-relaxed max-w-xs"
                style={{ color: "var(--text-muted)" }}
              >
                {page.bio}
              </p>
            )}
          </motion.div>

          {/* Links */}
          <div className="flex flex-col gap-3 w-full">
            {activeLinks.length === 0 ? (
              <motion.p
                custom={1}
                variants={fadeUp}
                initial="hidden"
                animate="show"
                className="text-sm text-center py-8"
                style={{ color: "var(--text-subtle)" }}
              >
                No links added yet.
              </motion.p>
            ) : (
              activeLinks.map((link, i) => (
                <motion.a
                  key={link.id}
                  custom={i + 1}
                  variants={fadeUp}
                  initial="hidden"
                  animate="show"
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-card rounded-2xl px-5 py-4 flex items-center justify-between group"
                >
                  <span
                    className="font-medium text-sm"
                    style={{ color: "var(--text)" }}
                  >
                    {link.title}
                  </span>
                  <motion.div
                    whileHover={{ x: 2 }}
                    transition={{ duration: 0.15 }}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      style={{ color: "var(--text-subtle)" }}
                    >
                      <path
                        d="M3 8h10M9 4l4 4-4 4"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </motion.div>
                </motion.a>
              ))
            )}
          </div>

          {/* Share button */}
          <motion.div
            custom={activeLinks.length + 2}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-8 flex justify-center"
          >
            <button
              onClick={() => {
                const url = `${APP_URL}/${username}`;
                if (navigator.share) {
                  navigator.share({ title: page.title, url });
                } else {
                  navigator.clipboard.writeText(url);
                }
              }}
              className="btn-ghost px-4 py-2 text-xs flex items-center gap-2 font-medium"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <circle cx="9" cy="2" r="1.5" stroke="currentColor" strokeWidth="1.2" />
                <circle cx="9" cy="10" r="1.5" stroke="currentColor" strokeWidth="1.2" />
                <circle cx="3" cy="6" r="1.5" stroke="currentColor" strokeWidth="1.2" />
                <path d="M4.4 5.3L7.6 3M4.4 6.7l3.2 2.3" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              Share this page
            </button>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 flex justify-center">
        <Link
          href="/"
          className="text-xs flex items-center gap-1.5 hover:opacity-80 transition-opacity"
          style={{ color: "var(--text-subtle)" }}
        >
          <div
            className="w-4 h-4 rounded flex items-center justify-center"
            style={{ background: "var(--accent)", opacity: 0.8 }}
          >
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
              <path d="M1 4h6M4 1l3 3-3 3" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          Made with {APP_NAME}
        </Link>
      </footer>
    </div>
  );
}
