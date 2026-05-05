import Link from "next/link";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Lynkz";

export default function Footer() {
  return (
    <footer
      className="py-12 px-6 mt-10"
      style={{ borderTop: "1px solid var(--border)" }}
    >
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center"
            style={{ background: "var(--accent)" }}
          >
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
              <path
                d="M2 7h10M7 2l5 5-5 5"
                stroke="white"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="font-semibold text-sm" style={{ color: "var(--text-muted)" }}>
            {APP_NAME}
          </span>
        </div>
        <p className="text-xs" style={{ color: "var(--text-subtle)" }}>
          Built with Next.js & Firebase · Open source
        </p>
        <Link
          href="/dashboard"
          className="text-xs font-medium"
          style={{ color: "var(--accent-light)" }}
        >
          Create your page →
        </Link>
      </div>
    </footer>
  );
}
