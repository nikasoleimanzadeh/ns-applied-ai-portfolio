# NS Applied AI — Engineering Portfolio

A responsive, multi-page-feeling React + Vite portfolio website for **Nika Soleimanzadeh**, prepared for **nsappliedai.com**. The site showcases real code and research projects while clearly distinguishing tested implementations, research case studies, and work in progress.

## What's inside

- Dark technical visual system (desktop, tablet, mobile)
- Home, Projects, About, Contact and individual project case-study pages
- Working project filter chips and navigation (hash routes, so static hosting needs no route rewrites)
- Eight editable project records; three primary verified case studies: XPass AI, Root Tip CV/RL and SentinelFlow
- Live-demo buttons **only appear after you add a verified URL**
- GitHub source links shown only for repositories approved for sharing
- No backend, secrets, authentication or paid services needed for the portfolio website itself

## Quick start — Windows / VS Code

Install **Node.js 20.19+** (Node.js 22 LTS is a good choice). Extract the ZIP to a regular folder, then open the folder in VS Code.

Open **Terminal → New Terminal** (PowerShell):

```powershell
npm install
npm run dev
```

Open the `http://localhost:5173/` URL displayed in the terminal. You can also use the included `start_windows.bat` by double-clicking it, or run `powershell -ExecutionPolicy Bypass -File .\start_windows.ps1`.

For a production build:

```powershell
npm run build
npm run preview
```

The compiled, deployable site is placed in `dist/`.

## Where to edit information

**`src/projects.js` is the content control panel.** Update status, evidence, text, technology tags, public repository links and `demoUrl` there. See `EDITING.md` for exact examples.

- `src/App.jsx`: layout, pages, interactions and project visualizations
- `src/styles.css`: colors, spacing, typography, mobile layout
- `public/favicon.svg`: browser icon
- `index.html`: title, meta description, SEO

## Deploy to your own domain with Cloudflare Pages

1. Create a new **public** GitHub repository, e.g. `ns-applied-ai-portfolio`, under your desired account.
2. Push the **contents of this folder** (not the outer ZIP file) to its `main` branch.
3. In Cloudflare open **Workers & Pages → Create application → Pages → Import/Connect Git repository**.
4. Select the website repo and set:
   - Framework preset: **React (Vite)**, if offered
   - Production branch: `main`
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Root directory: leave default if the website files are at the repository root
5. Deploy. Test the generated `*.pages.dev` URL before linking your domain.
6. Go to your **Pages project → Custom domains → Set up a domain**, enter `nsappliedai.com`, and follow Cloudflare's instructions. Your registered domain is already managed by Cloudflare.
7. Add `www.nsappliedai.com` later if desired and configure the preferred redirect.

**Do not** use Workers' quick-start “Deploy a site” to deploy a different starter template. We want the actual Pages Git deployment.

The website uses `#/...` navigation and therefore works as a static app on Pages without additional SPA rewrite rules.

## Git commands for a new repository

Once you have created the empty target repository on GitHub:

```powershell
git init
git add .
git commit -m "Launch NS Applied AI portfolio V1"
git branch -M main
git remote add origin https://github.com/nikasoleimanzadeh/ns-applied-ai-portfolio.git
git push -u origin main
```

If you already initialized the website folder as a Git repository, don't run `git init` again. If the remote exists, use `git remote set-url origin ...` instead. Adjust the repository path if you chose a different name.

## Honest release boundaries

- XPass includes real source code and trained model artifacts, but its hosted Streamlit inference has not yet been verified. The app's README notes its 94% test accuracy and 11 missed sharp images; it is **not** an operational security-screening system.
- Root Tip's README explicitly flags a public-asset/client-data audit. **Before sending recruiters to that repository, resolve any data rights and publication concerns and check its full history.** The website currently withholds its source link while still showing a text-only case study.
- SentinelFlow remains in development; the project does not claim a trained, deployed intrusion detector.
- Marbet's current public repo is empty. The website hides a link to that empty repo until actual content is published.
- MLOps, GIS, stocks and broader data-science descriptions are placeholders to be confirmed and expanded with real artifacts.
- No personal email, LinkedIn address or resume was invented. Add only contact details you choose to publish.

## Testing notes

The provided source files have been checked for JavaScript/JSX syntax and basic structure. **Full Vite build and live browser testing could not be completed in the build environment because npm registry connectivity was unavailable.** Run `npm install && npm run build` on your own machine or Cloudflare and check the browser console before announcing the live site.

## Stack

React 19 · Vite 7 · HTML/CSS · Vanilla SVG illustrations · Cloudflare Pages (target)

## Version 2: Root Tip interactive lab

The Root Tip case study now includes an interactive public-safe geometric demonstration at `#/labs/root-tip`. See `ARTT_LAB.md` for accurate scope, behavior, and how to test it. Run `npm run test:root-lab` to validate the browser-side math against the original Python synthetic coordinate demo's mapping assumptions. This does **not** imply live U-Net or OT-2 simulator deployment.
