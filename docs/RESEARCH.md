# Competitor Research
Browser research of the 10 named competitors (Monkeytype, TypingClub, Keybr, Typing.com, 10FastFingers,
TypeRacer, Ratatype, Nitro Type, TypingTest.com, TypingStudy) was delegated in parallel; findings will be
merged here when they arrive. No visit claims are made until then.

## Patterns adopted (from product spec, original implementation)
| Website | Main Strength | Useful Feature | UngliType Implementation |
|---|---|---|---|
| Monkeytype | Serious typing tests | Advanced statistics | Practice engine: raw/net WPM, consistency, graph |
| TypingClub | Guided learning | Finger guidance | Learn: virtual keyboard, finger colours |
| Keybr | Adaptive practice | Weak-key detection | Smart Practice heatmap + generated exercises |
| Typing.com | Education | Structured curriculum | Learn: 5 levels, 30 lessons, stars |
| 10FastFingers | Competition | Rankings/challenges | Daily Challenge (seeded), device leaderboard |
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
Batch 1 (Monkeytype/TypingClub/Keybr/Typing.com/10FastFingers) research pending at time of writing.
