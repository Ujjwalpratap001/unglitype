import test from 'node:test';import assert from 'node:assert';
import {TypingSession,calculate,graphemes,starsFor,seededRandom,pickWords} from '../js/engine.js';
import {generateExercise,weakKeys,recommendations} from '../js/smart.js';
import {dailyText} from '../js/compete.js';
import {LESSONS} from '../js/learn.js';
test('graphemes: Hindi matras and conjuncts stay together',()=>{
  assert.deepEqual(graphemes('कि'),['कि']);
  assert.ok(graphemes('संयुक्त').length< 'संयुक्त'.length);
  assert.deepEqual(graphemes('abc'),['a','b','c']);
});
test('calculate known fixture: 250 correct chars in 60s = 50 WPM',()=>{
  const r=calculate({correct:250,incorrect:0,extra:0,typed:250,seconds:60});
  assert.equal(r.wpm,50);assert.equal(r.rawWpm,50);assert.equal(r.accuracy,100);assert.equal(r.cpm,250);
});
test('calculate mistakes lower net and accuracy',()=>{
  const r=calculate({correct:200,incorrect:50,extra:0,typed:250,seconds:60});
  assert.equal(r.wpm,40);assert.equal(r.rawWpm,50);assert.equal(r.accuracy,80);assert.ok(r.netWpm<40);
});
test('session typing, backspace, finish',()=>{
  const s=new TypingSession('abc');
  s.input('a');s.input('x');assert.equal(s.stats().correct,1);assert.equal(s.stats().incorrect,1);
  s.backspace();s.input('b');s.input('c');
  assert.equal(s.finished,true);assert.equal(s.stats().accuracy,100);
});
test('session extra chars counted',()=>{
  const s=new TypingSession('ab',{durationSec:60});
  s.input('a');s.input('b');s.input('z');
  assert.equal(s.stats().extra,1);assert.equal(s.finished,false);
});
test('timed session finishes on tick',()=>{
  const s=new TypingSession('hello world',{durationSec:1});
  const t0=performance.now();s.start(t0);s.input('h',t0);
  s.tick(t0+1500);assert.equal(s.finished,true);
});
test('Hindi session typing',()=>{
  const target='हिंदी भाषा';const s=new TypingSession(target);
  for(const g of graphemes(target))s.input(g);
  assert.equal(s.stats().accuracy,100);assert.equal(s.finished,true);
});
test('stars thresholds',()=>{
  assert.equal(starsFor({accuracy:80,wpm:10}),1);
  assert.equal(starsFor({accuracy:96,wpm:30,targetWpm:25}),4);
  assert.equal(starsFor({accuracy:99,wpm:60,targetWpm:25}),5);
});
test('seeded daily text is deterministic',()=>{
  assert.equal(dailyText(new Date('2026-12-26')),dailyText(new Date('2026-12-26')));
  assert.notEqual(dailyText(new Date('2026-12-26')),dailyText(new Date('2026-12-27')));
});
test('smart exercise targets weak keys',()=>{
  const stats={r:{attempts:20,correct:10,totalDt:0,dtCount:0,mistypedAs:{t:5}},
               q:{attempts:20,correct:19,totalDt:0,dtCount:0,mistypedAs:{}}};
  assert.equal(weakKeys(stats)[0].key,'r');
  const ex=generateExercise(stats,40,seededRandom('x'));
  assert.ok(ex.weak.includes('r'));
  assert.ok(ex.text.split(' ').filter(w=>w.includes('r')).length>=8);
  assert.ok(recommendations(stats,[])[0].includes('R'));
});
test('curriculum has 30 lessons across 5 levels',()=>{
  assert.equal(LESSONS.length,30);
  for(let l=1;l<=5;l++)assert.equal(LESSONS.filter(x=>x.level===l).length,6);
});
test('pickWords count',()=>{assert.equal(pickWords(['a','b','c'],10,seededRandom(1)).split(' ').length,10);});
