# NS Applied AI — Editing your portfolio without breaking it

The website is intentionally data-driven. **Edit `src/projects.js` for almost all routine project updates.** You normally do not need to change page components or CSS.

## Add or update a project

Find the project entry by `id`. These fields matter most:

```js
{
  id: 'xpass-ai',                  // Keep stable; this is part of the page URL
  name: 'XPass AI',
  short: 'Explainable baggage X-ray classification',
  category: 'Computer vision',
  tags: ['Machine learning', 'Computer vision', 'Software'],
  status: 'Demo integration pending',
  statusKind: 'testing',         // testing | research | building
  featured: true,               // true = large card on homepage
  repoUrl: 'https://github.com/nikasoleimanzadeh/XPass-AI-Baggage-X-Ray-Scanner',
  publicRepo: true,             // false = hide the source button
  demoUrl: '',                  // blank = hide the live-demo button
  // ... the rest of the content
}
```

### Link a live demo

**Only when independently verified**, add the full HTTPS URL:

```js
demoUrl: 'https://YOUR-WORKING-APP.streamlit.app/',
```

The case-study page automatically gains a **Launch tested demo** button. Leave it blank if the app isn't publicly accessible or throws an error. Never publish a link to `localhost`.

### Update an unfinished project

Set `status`, `summary`, `approach`, `results` and `notes` to match real work. Do not invent test scores, client deliverables, training metrics or deployment claims. An empty `results: []` is fine.

### Unhide a GitHub repository

Set `publicRepo: true` only if the repository has actual code and has been checked for secrets, restricted course/client assets, dataset licenses, and sensitive Git history. Keep Root Tip `publicRepo:false` until its publication audit is done.

### Add contact details

At the top of `src/projects.js`, update:

```js
export const profile = {
  // ...
  contactEmail: '',  // e.g. a public professional inbox if you choose to publish one
  linkedin: '',      // optional public LinkedIn profile URL
};
```

Blank fields are hidden automatically.

## Change the look

Edit design tokens at the top of `src/styles.css` (`--lime`, `--ink`, `--panel`, etc.). All artwork uses CSS or local SVG: no stock photos, no third-party model/dataset images, no image licensing risk.

## Current content audit

1. **XPass:** app/model code exists; live deployment unverified.
2. **Root Tip:** substantial code and docs; publisher/restricted-asset review required.
3. **SentinelFlow:** project README exists; ML detector and app not yet verified.
4. **Marbet** supports local guide lookups and hosted Qwen selection. See [Marbet setup](MARBET.md). Keep sample data fictional and cite the separate Python evaluation only for the historical results. Run `node --test src/marbet/guide.test.js` after changing the guide.
5. **MLOps:** case study pending verified public source/evidence.
6. **GIS:** avoid sharing private client information without permission.
7. **Data science / financial work:** replace placeholders with named, documented projects.

## Redeploying

After you push a change to the portfolio GitHub repository's `main` branch, the Cloudflare Pages Git integration automatically starts a new build. Individual model repositories do not have to live in the portfolio repository.
