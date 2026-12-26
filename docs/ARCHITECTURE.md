# Architecture
Static site, no build step, vanilla HTML/CSS/JS ES modules, GitHub Pages from `main` root.
Canonical: https://ujjwalpratap001.github.io/unglitype/
Why: instant load, typing input performance, crawlable SEO landing pages, zero secrets/backend risk,
reliable deployment. Hash routes keep one app shell; static folders serve SEO landing pages.

Modules: js/engine.js (grapheme typing engine + calculations, pure), js/texts.js (original EN/HI content),
js/store.js (guest localStorage profile), js/typing-ui.js (reusable typing workspace),
js/keyboard.js (finger colours/heatmap), js/learn.js, js/practice.js, js/smart.js, js/compete.js,
js/govt.js, js/dashboard.js, js/settings.js (7 themes + KeyboardShortcutThemeCard), js/app.js (router/home/about).
CSS design tokens via [data-theme] on <html>; theme persisted, applied pre-paint by inline head script.

## Pending backend phase (honest)
Cloud accounts, cross-device sync, real-time multiplayer rooms and server-validated global leaderboards
require a backend (auth + database + anti-cheat validation + rate limiting). They are NOT implemented and
NOT faked: v1 is guest-first local profile, ghost races, and a clearly-labelled device leaderboard.
Recommended next step: Firebase Auth + Firestore with security rules, or a small API service, with
server-side score plausibility checks before any global ranking is shown.
