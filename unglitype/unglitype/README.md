# UngliType

Free typing platform: learn touch typing, practise speed and accuracy, compete, and prepare for government typing tests in English and Hindi.

Created and developed by **Ujjwal Pratap Singh**.

## Run it

No build step. Open `index.html` in a browser, or serve the folder:

    npx serve .        # or: python3 -m http.server 8080

Tests (Node 18+, no dependencies):

    npm test

## Pillars

- **Learn**: 10 lessons in 5 levels, finger-colour keyboard, 5-star progression with thresholds in `js/data.js` (`LEARN`).
- **Practice**: timed (15/30/60/120 s), word-count (10/25/50/100), passage, sentences, paragraphs, weak-key focus, and your own pasted text. Paste is blocked so every keystroke counts.
- **Compete**: daily challenge (same text per date), 60-second time attack, ghost race against your best 60-second net speed, and local rankings.
- **Govt. Job Practice**: exam categories, English and Hindi practice, 10-minute mock examination. Official requirements are **not** verified yet, so each shows "Official requirement not verified".
- **Progress**: real session statistics, activity calendar, streak, keyboard heatmap, and personalised recommendations derived from your key data.
- **Settings**: presets, keyboard display, reduced motion, text size, seven themes (Classic default).

## Calculations

Defined in `js/engine.js` and covered by `tests/engine.test.js`.

- Gross WPM = typed characters ÷ 5 ÷ minutes
- Raw WPM = all keystrokes (including corrected ones) ÷ 5 ÷ minutes
- Net WPM = correct characters ÷ 5 ÷ minutes
- Accuracy = correct keystrokes ÷ all keystrokes × 100
- Consistency = 100 × (1 − coefficient of variation of per-second WPM), clamped to 0–100. Shown as "—" for under two seconds of samples.
- Characters are counted by grapheme cluster (`Intl.Segmenter`), so Hindi matras and conjuncts are not split.

## Data and privacy

No server, no accounts. Tests, key statistics, lessons, mock results and settings live in the browser's `localStorage` under the `ungli:` prefix. "Delete all data" on the Progress page clears them.

## Before you publish

1. Replace every `YOUR-DOMAIN` in `index.html`, `about.html`, `sitemap.xml` and `robots.txt` with your real address.
2. In the repository settings, enable GitHub Pages from the `main` branch, root folder.
3. Open the live site and check the pages load on refresh (`#/…` routes stay on the same page).

## Known limitations (honest status)

- Not built yet: Word Falling, Speed Racer, Word Shooter games; real-time multiplayer; global leaderboards with server-side validation; Google or email sign-in; cross-device sync; a Hindi InScript on-screen layout.
- Govt. Job Practice: no official requirement has been verified. Check each notification before adding any speed or duration.
- Hindi input depends on the operating system keyboard. UngliType does not change layouts.
- Competitor sites were not browsed for this build.
- Contrast: Neumorphism's specified green and red are darkened for text, so text remains readable.
- Accuracy and speed numbers are practice estimates and are labelled as such.
- Canonical URLs and sitemap contain the `YOUR-DOMAIN` placeholder until deployment.
