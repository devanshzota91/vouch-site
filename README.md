# Vouch, decoded

A playful, interactive explainer about Vouch, an AI wardrobe and styling app from Bengaluru. Built with Next.js (App Router) and deployed on Vercel.

## Pages

| Route | What's there |
| --- | --- |
| `/` | Full-screen intro, animated wardrobe rail, closet check game, links to every section |
| `/market` | India's online fashion market and Gen Z's share |
| `/evidence` | Does AI styling and try-on lift sales? |
| `/rivals` | Myntra, Ajio, Glance, Google and ChatGPT launches (filterable) |
| `/closet-apps` | Alta, Whering and other closet apps |
| `/pricing` | Will Indians pay? Price ladder and earnings calculator |
| `/questions` | Three big questions, evidence for and against |

## Folder structure

```
app/                 Routes (one folder per page) plus layout, global styles and 404
components/          Reusable UI; client components are marked "use client"
data/content.ts      All copy, numbers and page list
data/sources.ts      Every source link, referenced by id from content.ts
public/media/        All media files, listed in data/media.ts (intro.mp4 is git-ignored)
```

To change a number or sentence, edit `data/content.ts`. To add a page, create `app/<name>/page.tsx` and add it to `pages` in `data/content.ts`; it then appears in the menu, footer and previous/next links.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Optional: place your own `intro.mp4` in `public/media/` to play it behind the opening screen. Without it, the opening shows on a dark background.

## Responsive design

Layouts use fluid type and auto-fitting grids. The menu collapses into a full-screen menu below 1024px (phones and portrait iPads), tap targets are at least 44px, the intro uses `svh` units so it fits phone browsers, and safe-area insets keep content clear of notches.
