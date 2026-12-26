# Competitor Research
All 10 named competitors (Monkeytype, TypingClub, Keybr, Typing.com, 10FastFingers, TypeRacer,
Ratatype, Nitro Type, TypingTest.com, TypingStudy) were visited and interacted with in a desktop
browser on 2026-12-26, in two batches, with no sign-up or purchase. Mobile layouts were inferred
only, not directly tested. Blocked or unverified areas are noted honestly per site below.

## Comparison (visited findings → original UngliType implementation)
| Website | Main Strength | Useful Feature | UngliType Implementation |
|---|---|---|---|
| Monkeytype | Frictionless configurable testing | Consistency chart, missed-word drill | Practice: zero-click start, raw/net WPM, consistency, speed graph, practice-weak-keys next action |
| TypingClub | Beginner curriculum + finger guidance | Placement test, key-group lessons | Learn: 5 levels, 30 lessons, virtual keyboard, finger colours, stars (placement test = future) |
| Keybr | Adaptive weak-key engine | Mastery-based letter unlocks | Smart Practice: per-key stats, heatmap, generated weak-key exercises (unlock progression = future) |
| Typing.com | Gamified structured learning | XP, daily goal, problem-key queue | XP/levels, daily goal, streaks, weak-key queue from real data |
| 10FastFingers | Standardised benchmarking/competition | Anti-AFK/anti-paste integrity | Daily Challenge (seeded), device leaderboard (integrity checks = future, needs backend validation) |
| TypeRacer | Racing | Opponent progress | Ghost Racer vs own best pace (no fake multiplayer) |
| Ratatype | Achievements | Certificates/achievements | Badges/XP from real activity (no official-cert claims) |
| Nitro Type | Gamification | Rewards | Games, XP, streaks, daily goal |
| TypingTest.com | Test flexibility | Custom tests | Time/words/custom/zen modes |
| TypingStudy | Learning | Step-by-step lessons | Curriculum with objectives per lesson |

No proprietary code, logos, layouts, illustrations or content copied. All passages are original.

## Batch 2 — visited/interacted as guest (2026-12-26, no sign-up)
- **TypeRacer**: one prominent Enter Race CTA, immediate guest race, countdown, opponent lanes above
  passage, current word underlined, separate input line, live position. → UngliType Ghost Racer lanes vs
  own-best pace, rematch via Play again.
- **Ratatype**: learning gated by free account (blocked, noted); guest test with duration selector,
  passage blurred until click-to-start, large clean passage, current-char highlight; WPM/CPM/accuracy/
  errors/rankings, tiered Bronze–Diamond certificates. → UngliType badges/XP tiers + shareable result;
  never claim an official certificate.
- **Nitro Type**: Play-as-guest prominent, 5 lanes, type in passage, live place/WPM, boost/garage/shop/
  events/teams rewards (account-gated persistence), bright classroom-friendly. → UngliType XP/streak/
  daily rewards, original games, no copied cars/shop.
- **TypingTest.com**: configurator (duration 30s–10m, difficulty, text type), net/gross WPM + accuracy +
  error rate explained, Normal/Pro/Phone modes (explicit phone mode), current word coloured, input echoed
  below, heavy ads. → UngliType configurator chips remembered locally, explained metrics, mobile layout.
- **TypingStudy**: 15 lessons progressively adding keys, finger diagram, exercise lines, live signs/
  progress/WPM/errors/accuracy/time, on-screen keyboard target highlight, many languages/layouts;
  ad-heavy, dated. → UngliType incremental curriculum home-row→rows→numbers/symbols, finger hints, EN/HI.

Adopted patterns: zero-friction guest start (no account wall before first test); focus mode with clear
current character, live HUD, instant restart (Tab+Enter); configurator chips; results that teach
(net vs gross, error/weak-key analysis, next lesson, shareable result); progression loop
(lessons/streaks/XP/daily challenge); phone-friendly responsive typing.

## Batch 1 — visited/interacted desktop (2026-12-26, no sign-up/purchase; mobile inferred only)
- **Monkeytype**: the test *is* the homepage — minimal icons, mode chips (punctuation/numbers/time/
  words/quote/zen/custom) above large dimmed text, smooth caret, no input box. Result shows WPM,
  accuracy, raw WPM, consistency, time, correct/incorrect/extra/missed chars, WPM/raw/burst/error
  graph, and next/repeat/practice-missed-words/replay/screenshot actions. Extensive themes, settings
  and shortcuts; leaderboards; no games or lessons. (Browser profile was already signed in, so guest
  depth was not assessed.) → UngliType Practice zero-click start, consistency + speed graph, one
  clear next action after results.
- **TypingClub**: "Get Started" opened a guest course (edclub) with no account — 685 sequential,
  mostly locked lessons, score/progress, placement test, dynamic practice, games, goals in ~21–75 WPM
  bands. Lesson 1's animated finger video (F/J home-row bumps) stalled at the end, so the exercise
  and result were not reached. Strongest beginner curriculum of the ten. → UngliType Learn key-group
  lessons with finger guidance; placement test noted as future work.
- **Keybr**: practice is the homepage, left rail, prominent ads. Guided lesson with current key (P),
  generated natural words biased to that key, colour-coded keyboard finger zones, letter strip showing
  unlocked keys with speed/accuracy; live last/top speed and accuracy, learning rate, 30-minute daily
  goal; letters unlock progressively toward a target speed (35 WPM shown); natural-words/capitals/
  punctuation/source options; deep settings (stop-on-error, cursor, sounds, layout/geometry/zones);
  multiplayer and high scores. (Local progress pre-existed in the profile.) → UngliType Smart Practice
  weak-key generation + heatmap; mastery unlocks noted as future work.
- **Typing.com**: Lessons/Tests/Games/Progress/Themes; tests at 1/3/5 minutes plus sentence/paragraph/
  custom. The 1-minute test uses large text on ruled lines, countdown, redo, sound, read-aloud, green
  correct characters, with ads/PLUS upsells; XP level, 15-minute daily goal, account prompt to save.
  Structured units start with J/F/space in small key groups with reviews; Adaptive Practice/Problem
  Keys were empty before any data. → UngliType XP/daily-goal loop and problem-key queue.
- **10FastFingers**: security check cleared; Test/Games/Sign In, cards for Typing Test/Competition/
  Multiplayer/Text Practice/Custom, many languages. 1-minute common-words test is a dense block with
  current-word highlight, timer and restart; rapid entry triggered "AFK detected" and reset the test
  (an anti-abandonment pattern), so no clean final score was captured. Saved results and competition
  entry were not verified without an account. → UngliType standardised daily sprint; integrity checks
  noted as future work.

### Cross-site patterns (batch 1)
- Start typing immediately; account deferred until saving progress matters.
- One clear next action after results (next / retry / practise misses).
- Legible adaptation: name the weak key, show its speed/accuracy, state the unlock target, explain
  why a drill was generated.
- Modes separated by intent (learn vs test vs compete), not one overloaded screen.
- Settings with live preview and accessibility options; gentle integrity/focus handling; no ads
  inside the typing area.

### Implemented vs future (checked against code, 2026-12-26)
- **Already implemented**: guest-first zero-click practice; WPM/raw/net/accuracy/consistency with
  speed graph; per-key tracking, heatmap and weak-key generated exercises with a "Practice weak keys"
  next action; 30-lesson curriculum with finger guidance and stars; XP/levels/streaks/daily goal;
  seeded Daily Challenge and device leaderboard; ghost race vs own best.
- **Future / not yet implemented** (do not claim otherwise): placement test; missed-*word* drill
  (weak-*key* drill exists); Keybr-style mastery letter unlocks; anti-paste/anti-AFK integrity and
  server-validated global leaderboards (backend phase); real-time multiplayer.
