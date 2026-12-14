# BYObio

> One beautiful page for all your links. No account required.

[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore-orange)](https://firebase.google.com)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-black)](https://vercel.com)

BYObio (Bring Your Own Bio) is an open-source link-in-bio platform. Create a beautiful page at `byobio.app/yourname` in under a minute. Secured with a PIN — no account or email needed.

## Quick Start

```bash
git clone https://github.com/theopenlauncher/lynkz
cd lynkz
npm install
cp .env.example .env.local
npm run dev
```

## Documentation

Full setup guide, Firebase configuration, environment variables, and feature docs:

**[→ Read the Documentation](./DOCUMENTATION.md)**

Or visit the in-app docs at `/docs`.

## Tech Stack

- **Next.js 16** — App Router, API Routes
- **Firebase Firestore** — data persistence
- **Resend** — magic link emails
- **Framer Motion** — animations
- **@dnd-kit** — drag to reorder links

## License

MIT
