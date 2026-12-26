<div align="center">

# 👆 UngliType ⌨️

### Four Pillars. One Platform. Better Typing.
**Learn. Practice. Compete. Achieve.** · *Ungli chalao, speed badhao!*

**Free Online Typing Test, Touch Typing Lessons, Typing Games & Govt Exam Practice**

🌐 **Live:** https://ujjwalpratap001.github.io/unglitype/

</div>

---

**UngliType** is an independent typing platform created by **Ujjwal Pratap Singh** for beginners,
students, competitive typists and Indian government-job aspirants. No sign-up, no fees — open and type.

## 🏛️ The Four Pillars

| Pillar | What you get |
|---|---|
| 📚 **Learn** | 5 levels, 30 guided lessons, finger-placement virtual keyboard, stars & progression |
| ⌨️ **Practice** | Time/words/sentences/paragraphs/quotes/custom/zen tests, WPM + raw + net + accuracy + consistency, results graph, **Smart Practice** weak-key heatmap & adaptive exercises |
| 🏆 **Compete** | Word Falling, Ghost Racer (vs your best pace), Time Attack, Accuracy Challenge, Daily Challenge, XP/badges/streaks |
| 🏛️ **Govt. Job Practice** | SSC CHSL/CGL, Railway, Court, LDC, DEO mock tests in English & हिंदी (Unicode), learning/practice/examination modes, separate exam dashboard |

Plus: **7 themes** (Classic, Soft Neumorphism Ice Blue, Aurora Purple, After Effects, Illustrator,
Photoshop, InDesign palettes), guest-first local profile with history/activity heatmap, simple explained
settings with presets, data export/import, mobile-friendly, keyboard accessible.

> ⚠️ Government exam requirements change per notification. Where a requirement is not verified from the
> official notification, UngliType says so, and mock results are labelled
> *"UngliType Practice Estimate — Not an Official Examination Score."*

## 🛠️ Tech

Static site — vanilla HTML/CSS/JS ES modules, **no build step, no dependencies**, GitHub Pages from `main`.
Grapheme-aware typing engine (Hindi matras/संयुक्त अक्षर handled correctly), design-token theme system,
localStorage guest profile. Architecture & formulas: [docs/](docs/).

```bash
# run locally
python3 -m http.server 8000   # then open http://localhost:8000
# tests
node --test tests/engine.test.mjs
```

## 📌 Honest status

- ✅ Shipped: all four pillars, smart practice, 7 themes, SEO landing pages, guest progress.
- 🔜 Pending backend phase: cloud accounts/cross-device sync, real-time multiplayer,
  server-validated global leaderboards. These are **not faked** — Compete uses ghost races and a
  clearly-labelled device leaderboard until a backend with anti-cheat validation exists.
- See [docs/ROADMAP-STATUS.md](docs/ROADMAP-STATUS.md) for phase-by-phase status.

## 👨‍💻 Creator

Designed and developed by **[Ujjwal Pratap Singh](https://github.com/Ujjwalpratap001)** —
B.Tech CSE, GLA University, Mathura · [Portfolio](https://ujjwalpratap001.github.io/ujjwal-portfolio/)

## 📄 License

Code is open to read and learn from; the UngliType name and branding belong to the project.

---

<div align="center"><b>👆 UngliType — Four Pillars. One Platform. Better Typing. ⌨️</b></div>
