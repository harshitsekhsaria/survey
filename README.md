# Monster Mission — Tiny Terrors Gen Z Survey (Netlify Package)

## Folder Structure
- `index.html` — Gamified survey with original Tiny Terrors plushie, keychain, and reveal artwork
- `admin.html` — Password-protected Response Dashboard + live charts + CSV export
- `images/` — Cropped Tiny Terrors plushies, keychains, lineups, and Level 7 reveal banner
- `netlify/functions/submit.mjs` — Serverless endpoint saving responses to Netlify Blobs
- `netlify/functions/responses.mjs` — Password-protected endpoint serving/deleting responses
- `netlify.toml` & `package.json` — Netlify build & Blobs configuration

## How to Deploy on Netlify (2 minutes)
1. **Recommended (enables the `admin.html` backend + Netlify Blobs):**
   - Push this folder to a GitHub repository.
   - In Netlify: **Add new site → Import an existing project → Select your repo → Deploy**.
   - Netlify automatically installs `@netlify/blobs` and activates `/.netlify/functions/submit` and `/.netlify/functions/responses`.
   - Go to **Site configuration → Environment variables** and add:
     - Key: `ADMIN_PASSWORD`
     - Value: your chosen password (default fallback if unset: `tinyterrors2026`).
   - Visit `https://your-site.netlify.app/` for the survey and `https://your-site.netlify.app/admin.html` for the responses dashboard.

2. **Alternative (Netlify CLI):**
   ```bash
   npm install
   npx netlify-cli deploy --prod
   ```
