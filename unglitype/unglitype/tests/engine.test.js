'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../js/engine.js');

test('evaluate counts correct, incorrect, extra and untyped', () => {
  assert.deepEqual(
    [E.evaluate('abc', 'abx').correct, E.evaluate('abc', 'abx').incorrect],
    [2, 1]
  );
  assert.equal(E.evaluate('abc', 'abcd').extra, 1);
  assert.equal(E.evaluate('abc', 'a').untyped, 2);
  assert.equal(E.evaluate('abc', 'a').incorrect, 0);
});

test('identical Unicode text has no errors (grapheme-safe)', () => {
  const s = 'भारत एक विशाल देश है।';
  const ev = E.evaluate(s, s);
  assert.equal(ev.incorrect, 0);
  assert.equal(ev.correct, E.units(s).length);
});

test('perfect 60 second test of 9 characters = 1.8 WPM', () => {
  const st = E.computeStats({
    targetText: 'the quick', typedText: 'the quick',
    keystrokes: 9, correctKeystrokes: 9, seconds: 60, samples: []
  });
  assert.equal(st.gross, 1.8);
  assert.equal(st.net, 1.8);
  assert.equal(st.raw, 1.8);
  assert.equal(st.accuracy, 100);
});

test('one wrong key out of five in 60 seconds', () => {
  const st = E.computeStats({
    targetText: 'abcde', typedText: 'abxde',
    keystrokes: 5, correctKeystrokes: 4, seconds: 60, samples: []
  });
  assert.equal(st.gross, 1);
  assert.equal(st.net, 0.8);
  assert.equal(st.accuracy, 80);
});

test('backspaced mistakes raise raw WPM but not net', () => {
  // typed 'ab' correctly after one wrong key that was deleted: 3 keystrokes, 2 correct
  const st = E.computeStats({
    targetText: 'ab', typedText: 'ab',
    keystrokes: 3, correctKeystrokes: 2, seconds: 60, samples: []
  });
  assert.equal(st.raw, 0.6);
  assert.equal(st.net, 0.4);
  assert.equal(st.accuracy, 66.7);
});

test('consistency', () => {
  assert.equal(E.consistency([10, 10, 10]), 100);
  assert.equal(E.consistency([0, 20]), 0);
  assert.equal(E.consistency([30]), null);
});

test('zero duration never divides by zero', () => {
  const st = E.computeStats({ targetText: 'a', typedText: 'a', keystrokes: 1, correctKeystrokes: 1, seconds: 0 });
  assert.equal(st.net, 0);
});
