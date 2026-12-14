# BYObio Documentation

> One beautiful page for all your links. No account required.

## Table of Contents

- [Overview](#overview)
- [Quick Start](#quick-start)
- [Firebase Setup](#firebase-setup)
- [Resend Setup](#resend-setup)
- [Deploy to Vercel](#deploy-to-vercel)
- [Environment Variables](#environment-variables)
- [Features](#features)
- [Security](#security)
- [FAQ](#faq)

---

## Overview

BYObio (Bring Your Own Bio) is an open-source link-in-bio platform. Users create a public page at `byobio.app/username` secured with a PIN — no account or email required.

**Tech stack:** Next.js 16 (App Router), Tailwind CSS, Framer Motion, Firebase Firestore, Resend

---

## Quick Start

```bash
git clone https://github.com/theopenlauncher/lynkz
cd lynkz
npm install
cp .env.example .env.local
# Fill in .env.local with your Firebase + Resend credentials
npm run dev
```

Open http://localhost:3000

---

## Firebase Setup

1. Go to [console.firebase.google.com](https://console.firebase.google.com) and create a project
2. **Build → Firestore Database → Create database** (production mode, any region)
3. Go to **Firestore → Rules** and paste the contents of `firestore.rules`
4. **Project Settings → Your apps → Add app → Web** — copy the config values
5. **Project Settings → Service accounts → Generate new private key** — download the JSON

---

## Resend Setup

Resend is optional — only needed for magic link PIN recovery.

1. Create a free account at [resend.com](https://resend.com)
2. Get your API key from the dashboard
3. Add `RESEND_API_KEY` to your Vercel environment variables

> **Important:** With the free tier using `onboarding@resend.dev`, you can only send emails to the email address registered on your Resend account. To send to any email, verify a custom domain at resend.com/domains and set `RESEND_FROM_DOMAIN`.

---

## Deploy to Vercel

```bash
# Option A: CLI
npm install -g vercel
vercel

# Option B: GitHub
# Push to GitHub → vercel.com → New Project → Import
```

Add all environment variables in Vercel → Settings → Environment Variables, then redeploy.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | ✅ | Firebase web config |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | ✅ | Firebase web config |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | ✅ | Firebase web config |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | ✅ | Firebase web config |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | ✅ | Firebase web config |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | ✅ | Firebase web config |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | ✅ | Full JSON from service account key |
| `RESEND_API_KEY` | Optional | For magic link emails |
| `RESEND_FROM_DOMAIN` | Optional | Custom sender domain (e.g. `byobio.app`) |
| `NEXT_PUBLIC_APP_URL` | Recommended | Your production URL |
| `NEXT_PUBLIC_APP_NAME` | Optional | Defaults to `BYObio` |

---

## Features

- **PIN authentication** — SHA-256 hashed, 3-attempt lockout, 24hr IP ban
- **Magic link recovery** — via Resend email, single-use, 15min expiry
- **Analytics** — views, clicks, referrers, devices, browsers, daily chart
- **8 themes** — Clean, Noir, Rose, Sky, Sage, Violet, Peach, Slate
- **5 background animations** — Static, Gradient, Bubbles, Mesh, Wave
- **3 button styles** — Rounded, Pill, Sharp
- **Link scheduling** — show/hide links on a schedule
- **Social icon detection** — YouTube, Instagram, Twitter/X, TikTok, GitHub, LinkedIn, Spotify, Discord, Twitch, Patreon
- **Drag to reorder** — rearrange links with drag and drop
- **Export** — JSON, CSV, or standalone HTML
- **Custom favicon** — per-page favicon via URL
- **Hide branding** — remove "Made with BYObio" footer
- **DiceBear avatars** — auto-generated, or paste a custom image URL

---

## Security

### Server-side only (never reaches browser)
- `FIREBASE_SERVICE_ACCOUNT_KEY` — Firebase Admin SDK
- `RESEND_API_KEY` — email sending
- PIN verification logic (`app/api/auth/verify`)
- IP lockout logic
- Magic token generation and validation

### Client-side (intentionally public)
- `NEXT_PUBLIC_FIREBASE_*` — Firebase client SDK. Security comes from Firestore rules, not key secrecy.

### Sensitive fields auto-stripped
`pinHash`, `email`, `createdAt`, `updatedAt` are deleted in `lib/firebase-admin.ts` before data reaches any client component. Firestore rules also prevent clients from writing these fields directly.

---

## FAQ

**What if I forget my PIN?**  
If you've set a recovery email in Profile → PIN recovery email, use the "Forgot PIN?" link to get a magic link. Without a recovery email, there's no recovery — write your PIN down.

**Can I change my username?**  
Not currently. The username is the Firestore document ID. Create a new page and re-add your links.

**Is my data private?**  
Page content (title, bio, links, theme) is publicly readable. Your PIN hash and recovery email are never exposed to clients.

**Can I self-host?**  
Yes. Replace Firebase with any Firestore-compatible DB, Resend with any email provider, and Vercel with any Node.js host.

---

Built with ♥ using Next.js + Firebase · [GitHub](https://github.com/theopenlauncher/lynkz)
