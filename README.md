# HueFrame

A browser-based photography album background designer. Upload a photo, extract a five-color palette locally in the browser, explore six matching background styles, fine-tune the preview, and export a PNG.

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Import this GitHub repository in Vercel.
2. Framework preset: Vite.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. No environment variables are required for this frontend prototype.

## Current MVP scope

- Photo upload and browser-side color sampling.
- Six palette-inspired background treatments.
- Live album-cover preview and basic controls.
- PNG background export.
- No accounts, payments, or server-side photo storage yet.

Photos are processed in the browser for this prototype and are not uploaded to a HueFrame backend.