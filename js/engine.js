// UngliType typing engine — pure, testable, grapheme-aware.
// Formulas documented in docs/CALCULATIONS.md
export function graphemes(text){
  const s=String(text??'');
  if(typeof Intl!=='undefined' && Intl.Segmenter){
    try{ return [...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(s)].map(x=>x.segment); }catch(e){}
  }
  return [...s];
}
export const round1=n=>Math.round(n*10)/10;
export function calculate({correct=0,incorrect=0,extra=0,typed=0,seconds=0,samples=[]}={}){
  const mins=Math.max(seconds,0)/60;
  const grossWpm=mins>0?(correct/5)/mins:0;          // correct chars incl spaces /5
  const rawWpm=mins>0?((typed||correct+incorrect+extra)/5)/mins:0;
  const netWpm=Math.max(0,grossWpm-(mins>0?(incorrect+extra)/5/mins:0));
  const attempts=correct+incorrect+extra;
  const accuracy=attempts>0?correct/attempts*100:100;
  const cpm=mins>0?correct/mins:0;
  let consistency=100;
  if(samples.length>2){
    const mean=samples.reduce((a,b)=>a+b,0)/samples.length;
    if(mean>0){const sd=Math.sqrt(samples.reduce((a,b)=>a+(b-mean)**2,0)/samples.length);consistency=Math.max(0,Math.min(100,100-(sd/mean*100)));}
  }
  return {wpm:round1(grossWpm),grossWpm:round1(grossWpm),rawWpm:round1(rawWpm),netWpm:round1(netWpm),
    accuracy:round1(accuracy),cpm:Math.round(cpm),consistency:Math.round(consistency)};
}
export class TypingSession{
  constructor(target,{durationSec=null,onUpdate=null,onFinish=null}={}){
    this.target=graphemes(target); this.durationSec=durationSec;
    this.onUpdate=onUpdate; this.onFinish=onFinish;
    this.reset();
  }
  reset(){
    this.pos=0; this.states=new Array(this.target.length).fill('pending'); // correct|incorrect
    this.extraChars=[]; this.startedAt=null; this.finishedAt=null; this.finished=false;
    this.keyEvents=[]; this.samples=[]; this.lastSampleAt=0; this.correctKeys=0; this.totalKeys=0;
    this.lastKeyAt=null;
  }
  get elapsedSec(){ if(!this.startedAt) return 0; return ((this.finishedAt||this._now||performance.now())-this.startedAt)/1000; }
  get remainingSec(){ return this.durationSec==null?null:Math.max(0,this.durationSec-this.elapsedSec); }
  start(now=performance.now()){ if(!this.startedAt){this.startedAt=now;this.lastKeyAt=now;} }
  input(char,now=performance.now()){
    if(this.finished) return null;
    const chars=graphemes(char); let last=null;
    for(const ch of chars) last=this.inputOne(ch,now);
    return last;
  }
  inputOne(ch,now){
    if(this.finished) return null;
    this.start(now);
    const expected=this.target[this.pos];
    const dt=this.lastKeyAt?now-this.lastKeyAt:0; this.lastKeyAt=now;
    this.totalKeys++;
    let correct=false, extra=false;
    if(expected===undefined){ extra=true; this.extraChars.push(ch); }
    else{
      correct=(ch===expected);
      this.states[this.pos]=correct?'correct':'incorrect';
      this.pos++;
    }
    if(correct) this.correctKeys++;
    const ev={expected:expected??null,typed:ch,correct,extra,dtMs:Math.round(dt),at:now};
    this.keyEvents.push(ev);
    this.maybeSample(now);
    if(this.pos>=this.target.length && this.durationSec==null) this.finish(now);
    this.onUpdate?.(this.stats(),ev);
    return ev;
  }
  backspace(){
    if(this.finished) return;
    if(this.extraChars.length){this.extraChars.pop();}
    else if(this.pos>0){this.pos--;this.states[this.pos]='pending';}
    this.onUpdate?.(this.stats(),null);
  }
  maybeSample(now){
    if(now-this.lastSampleAt>=1000){this.lastSampleAt=now;const s=this.stats();if(s.elapsedSec>=1)this.samples.push(s.rawWpm);}
  }
  tick(now=performance.now()){
    this._now=now;
    if(this.finished||!this.startedAt) return this.stats();
    this.maybeSample(now);
    if(this.durationSec!=null && this.elapsedSec>=this.durationSec) this.finish(now);
    else this.onUpdate?.(this.stats(),null);
    return this.stats();
  }
  finish(now=performance.now()){
    if(this.finished) return this.stats();
    this.finished=true; this.finishedAt=now;
    const s=this.stats(); this.onFinish?.(s); return s;
  }
  stats(){
    let correct=0,incorrect=0;
    for(let i=0;i<this.pos;i++) this.states[i]==='correct'?correct++:incorrect++;
    const extra=this.extraChars.length;
    const elapsed=this.elapsedSec;
    const calc=calculate({correct,incorrect,extra,typed:correct+incorrect+extra,seconds:elapsed,samples:this.samples});
    const totalWords=this.target.join('').trim()?this.target.join('').trim().split(/\s+/).length:0;
    return {...calc,correct,incorrect,extra,missing:Math.max(0,this.target.length-this.pos),
      typed:correct+incorrect+extra,totalChars:this.target.length,totalWords,
      elapsedSec:round1(elapsed),remainingSec:this.remainingSec==null?null:round1(this.remainingSec),
      progress:this.target.length?Math.min(100,this.pos/this.target.length*100):0,
      finished:this.finished,started:!!this.startedAt,keyEvents:this.keyEvents,samples:[...this.samples]};
  }
}
export function starsFor({accuracy=0,wpm=0,targetAccuracy=95,targetWpm=25}={}){
  let s=1; if(accuracy>=85)s=2; if(accuracy>=targetAccuracy)s=3;
  if(accuracy>=targetAccuracy&&wpm>=targetWpm)s=4;
  if(accuracy>=Math.min(99,targetAccuracy+3)&&wpm>=targetWpm*1.4)s=5;
  return s;
}
export function seededRandom(seed){
  let h=2166136261; for(const c of String(seed)){h^=c.codePointAt(0);h=Math.imul(h,16777619);}
  return ()=>{h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;return (h>>>0)/4294967296;};
}
export function pickWords(words,count,rng=Math.random){
  const out=[]; let last='';
  for(let i=0;i<count;i++){let w=words[Math.floor(rng()*words.length)];if(w===last&&words.length>1)w=words[Math.floor(rng()*words.length)];out.push(w);last=w;}
  return out.join(' ');
}
