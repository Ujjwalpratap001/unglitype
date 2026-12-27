/*
 * UngliType typing engine: pure functions only (no DOM), so they can be unit tested.
 *
 * Definitions (all documented in README.md):
 *  - units(text): visible characters, split by grapheme cluster (Intl.Segmenter when available).
 *  - evaluate(target, typed): compares position by position.
 *      correct   = typed unit equals target unit at the same position
 *      incorrect = typed unit differs from target unit at that position
 *      extra     = typed units beyond the end of the target
 *      untyped   = target units never typed (not counted as errors in timed tests)
 *  - Gross WPM = typed units / 5 / minutes
 *  - Raw WPM   = every keystroke (including ones later corrected) / 5 / minutes
 *  - Net WPM   = correct units / 5 / minutes
 *  - Accuracy  = correct keystrokes / all keystrokes * 100
 *  - Consistency = 100 * (1 - coefficient of variation of per-second WPM samples), clamped 0..100
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.UngliEngine = api;
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var seg = (typeof Intl !== 'undefined' && Intl.Segmenter)
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;

  function units(text) {
    if (!text) return [];
    if (seg) {
      var out = [];
      for (var s of seg.segment(text)) out.push(s.segment);
      return out;
    }
    return Array.from(text);
  }

  function evaluate(targetText, typedText) {
    var t = units(targetText);
    var y = units(typedText);
    var correct = 0, incorrect = 0;
    var n = Math.min(t.length, y.length);
    for (var i = 0; i < n; i++) {
      if (t[i] === y[i]) correct++;
      else incorrect++;
    }
    return {
      correct: correct,
      incorrect: incorrect,
      extra: Math.max(0, y.length - t.length),
      untyped: Math.max(0, t.length - y.length),
      typedLength: y.length,
      targetLength: t.length
    };
  }

  function round(n, d) {
    var p = Math.pow(10, d || 0);
    return Math.round(n * p) / p;
  }

  function consistency(samples) {
    var v = (samples || []).filter(function (x) { return isFinite(x); });
    if (v.length < 2) return null; // too short to measure
    var mean = v.reduce(function (a, b) { return a + b; }, 0) / v.length;
    if (mean <= 0) return null;
    var variance = v.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0) / v.length;
    var cv = Math.sqrt(variance) / mean;
    return round(Math.max(0, Math.min(100, (1 - cv) * 100)), 1);
  }

  function computeStats(o) {
    var seconds = Math.max(0, o.seconds || 0);
    var minutes = seconds / 60;
    var ev = evaluate(o.targetText, o.typedText);
    var keys = o.keystrokes || 0;
    var ck = o.correctKeystrokes || 0;
    var perMin = function (n) { return minutes > 0 ? round(n / 5 / minutes, 1) : 0; };
    return {
      seconds: round(seconds, 1),
      gross: perMin(ev.typedLength),
      raw: perMin(keys),
      net: perMin(ev.correct),
      accuracy: keys > 0 ? round(ck / keys * 100, 1) : 0,
      consistency: consistency(o.samples),
      correct: ev.correct,
      incorrect: ev.incorrect,
      extra: ev.extra,
      untyped: ev.untyped,
      typedChars: ev.typedLength,
      keystrokes: keys,
      correctKeystrokes: ck,
      words: Math.round(ev.typedLength / 5)
    };
  }

  return {
    units: units,
    evaluate: evaluate,
    consistency: consistency,
    computeStats: computeStats,
    round: round
  };
}));
