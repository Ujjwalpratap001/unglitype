// Smart Practice: weak-key analysis + adaptive exercise generation (pure logic + UI helpers).
import {WORDS} from './texts.js';
export function keyReport(keyStats={}){
  return Object.entries(keyStats).filter(([,s])=>s.attempts>=3).map(([key,s])=>({
    key,attempts:s.attempts,accuracy:Math.round(s.correct/s.attempts*1000)/10,
    avgMs:s.dtCount?Math.round(s.totalDt/s.dtCount):null,
    mistypedAs:Object.entries(s.mistypedAs||{}).sort((a,b)=>b[1]-a[1]).slice(0,3)
  })).sort((a,b)=>a.accuracy-b.accuracy||b.attempts-a.attempts);
}
export function weakKeys(keyStats={},n=5){return keyReport(keyStats).filter(k=>k.accuracy<95).slice(0,n);}
export function generateExercise(keyStats={},wordCount=25,rng=Math.random){
  const weak=weakKeys(keyStats,6).map(k=>k.key);
  const pool=[...WORDS.easy,...WORDS.medium];
  let words;
  if(weak.length){
    const targeted=pool.filter(w=>weak.some(k=>w.includes(k)));
    words=[];
    for(let i=0;i<wordCount;i++){
      const src=(targeted.length&&rng()<0.75)?targeted:pool;
      words.push(src[Math.floor(rng()*src.length)]);
    }
    // sprinkle pure weak-key drills
    for(let i=4;i<wordCount;i+=7){const k=weak[Math.floor(rng()*weak.length)];words[i]=k.repeat(3);}
  }else{
    words=Array.from({length:wordCount},()=>pool[Math.floor(rng()*pool.length)]);
  }
  return {text:words.join(' '),weak};
}
export function recommendations(keyStats={},results=[]){
  const out=[];const weak=weakKeys(keyStats,3);
  if(weak.length)out.push(`Your weakest keys right now are ${weak.map(k=>k.key.toUpperCase()+' ('+k.accuracy+'%)').join(', ')}. A Smart Practice session will target them directly.`);
  const recent=results.slice(0,5);
  if(recent.length>=3){
    const avgAcc=recent.reduce((a,r)=>a+(r.accuracy||0),0)/recent.length;
    const avgWpm=recent.reduce((a,r)=>a+(r.wpm||0),0)/recent.length;
    if(avgAcc<92)out.push(`Recent accuracy averages ${avgAcc.toFixed(1)}%. Slow down slightly and aim for 95%+ before pushing speed.`);
    else if(avgWpm>0)out.push(`Recent average is ${avgWpm.toFixed(1)} WPM at ${avgAcc.toFixed(1)}% accuracy. Try a longer test or punctuation mode to level up.`);
    const cons=recent.map(r=>r.consistency).filter(v=>typeof v==='number');
    if(cons.length&&cons.reduce((a,b)=>a+b,0)/cons.length<70)out.push('Your speed varies a lot during tests. A consistency exercise with a steady rhythm will help.');
  }
  if(!out.length)out.push('Complete a few typing tests and UngliType will analyse your keys and recommend exactly what to practise next.');
  return out;
}
