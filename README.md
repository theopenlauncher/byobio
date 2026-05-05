# Lynkz — Link-in-Bio Platform

> One beautiful page for all your links. No account required.

![Next.js](https://img.shields.io/badge/Next.js-16-black) ![Firebase](https://img.shields.io/badge/Firebase-Firestore-orange) ![Tailwind](https://img.shields.io/badge/Tailwind-v4-blue)

---

## Quick Start

### 1. Clone & Install

```bash
git clone [<your-repo>](https://github.com/harshilarora250/lynkz)
cd lynkz
npm install
```

### 2. Configure Firebase

```bash
cp .env.example .env.local
```

Edit `.env.local` with your Firebase credentials:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_APP_NAME=Lynkz
```

### 3. Firebase Setup

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project
3. Click **Firestore Database** → **Create database** → Start in **test mode**
4. Copy your config from **Project Settings → Your apps → Web app**

**Firestore Rules** (for production, set up after testing):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /pages/{username} {
      allow read: if true;
      allow write: if true;
    }
  }
}
```

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Add your `.env.local` variables in Vercel → Project → Settings → Environment Variables.

Or use the Vercel dashboard and import from GitHub.

---

## User Flow

1. Visit `/` — landing page
2. Click "Create your page" → `/dashboard`
3. Enter a username (e.g. `john`)
4. Add your links, set title & bio
5. Share `yourdomain.com/john`

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| Next.js 16 (App Router) | Framework |
| Tailwind CSS v4 | Styling |
| Framer Motion | Animations |
| Firebase Firestore | Data persistence |
| Lucide React | Icons |

## Project Structure

```
lynkz/
├── app/
│   ├── page.tsx              # Landing page
│   ├── layout.tsx            # Root layout
│   ├── globals.css           # Design tokens + global styles
│   ├── dashboard/
│   │   └── page.tsx          # Editor dashboard
│   └── [username]/
│       ├── page.tsx          # Public page (SSR + SEO)
│       └── PublicPageClient.tsx
├── components/
│   ├── Navbar.tsx
│   ├── HeroSection.tsx
│   ├── FeatureGrid.tsx
│   ├── PreviewMockup.tsx
│   ├── CTASection.tsx
│   └── Footer.tsx
├── lib/
│   └── firebase.ts           # Firebase helpers
└── .env.example
```

## Customization

- **App name**: Set `NEXT_PUBLIC_APP_NAME` in `.env.local`
- **Colors**: Edit CSS variables in `app/globals.css` (`:root`)
- **Branding**: Update `Navbar.tsx` and `Footer.tsx`

---

Built with ♥ using Next.js + Firebase
