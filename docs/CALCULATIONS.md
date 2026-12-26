# Typing Calculations
Text is segmented into grapheme clusters (Intl.Segmenter, fallback code points) so Hindi matras and
संयुक्त अक्षर count as visible characters, never raw UTF-16 units.
- Gross WPM = (correct characters incl. spaces / 5) / minutes
- Raw WPM = (all typed characters incl. incorrect + extra / 5) / minutes
- Net WPM = max(0, Gross WPM - ((incorrect + extra) / 5) / minutes)
- Accuracy = correct / (correct + incorrect + extra) x 100
- CPM = correct characters / minutes
- Consistency = 100 - coefficient of variation (%) of per-second raw WPM samples, clamped 0-100
Govt. mock results use the same engine and are labelled "UngliType Practice Estimate — Not an Official
Examination Score" because official formulas vary by notification and were not verified per exam.
Unit tests: tests/engine.test.mjs (known fixtures, Hindi graphemes, timer, smart targeting, daily seed).
