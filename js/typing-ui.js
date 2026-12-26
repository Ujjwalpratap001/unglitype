import {TypingSession,graphemes} from './engine.js';
import {store} from './store.js';
import {renderKeyboard,highlightTarget} from './keyboard.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export {esc};
let audioCtx=null;
function click(ok){ if(!store.settings.sound)return;
  try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
  const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=ok?660:220;
  g.gain.setValueAtTime(0.04,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+0.07);
  o.connect(g).connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+0.08);}catch(e){}
}
// Reusable typing workspace. opts: text, durationSec, showKeyboard, onFinish(stats), onRestart
export function mountTyping(el,{text,durationSec=null,showKeyboard=null,exam=false,onFinish=null}={}){
  const s=store.settings;
  el.innerHTML=`
   <div class="type-stats" ${s.showStats&&!exam?'':'hidden'}>
     <span><b data-st="wpm">0</b> WPM</span><span><b data-st="raw">0</b> raw</span>
     <span><b data-st="acc">100</b>% acc</span><span><b data-st="time">${durationSec??0}</b>s</span>
     <span class="type-prog"><i data-st="bar"></i></span>
   </div>
   <div class="type-box" tabindex="0" role="textbox" aria-label="Typing area. Click here and start typing." aria-multiline="true">
     <div class="type-text"></div>
     <div class="type-hint">Click here and start typing</div>
     <input class="type-hidden" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-hidden="true" tabindex="-1">
   </div>
   <div class="type-actions">
     <button class="btn btn-ghost" data-act="restart" type="button">↻ Restart <kbd>Tab</kbd>+<kbd>Enter</kbd></button>
     ${exam?'<button class="btn btn-primary" data-act="submit" type="button">Submit test</button>':''}
     <span class="muted" data-st="finger"></span>
   </div>
   <div data-kb></div>
   <p class="sr-only" aria-live="polite" data-live></p>`;
  const box=el.querySelector('.type-box'),textEl=el.querySelector('.type-text'),
        hidden=el.querySelector('.type-hidden'),kbEl=el.querySelector('[data-kb]');
  textEl.style.fontSize=s.fontSize+'px';
  if(s.cursor==='block')textEl.classList.add('cursor-block');
  if(s.cursor==='underline')textEl.classList.add('cursor-underline');
  if(s.smoothCursor&&!s.reducedMotion)textEl.classList.add('cursor-smooth');
  const chars=graphemes(text);
  textEl.innerHTML=chars.map((c,i)=>`<span class="ch" data-i="${i}">${c===' '?'&nbsp;':esc(c)}</span>`).join('');
  const spans=[...textEl.children];
  const useKb=showKeyboard??s.showKeyboard;
  if(useKb)renderKeyboard(kbEl,{target:chars[0]});
  let session,timer=null,destroyed=false;
  function paint(stats){
    spans.forEach((sp,i)=>{
      const st=session.states[i];
      sp.className='ch'+(st!=='pending'?' ch-'+st:'')+(i===session.pos&&!session.finished?' ch-current':'');
    });
    const cur=spans[session.pos];
    if(cur){const boxR=box.getBoundingClientRect(),r=cur.getBoundingClientRect();
      if(r.bottom>boxR.bottom-10||r.top<boxR.top)cur.scrollIntoView({block:'center',behavior:s.reducedMotion?'auto':'smooth'});}
    const set=(k,v)=>{const n=el.querySelector(`[data-st="${k}"]`);if(n)n.textContent=v;};
    set('wpm',Math.round(stats.wpm));set('raw',Math.round(stats.rawWpm));set('acc',Math.round(stats.accuracy));
    set('time',stats.remainingSec??Math.round(stats.elapsedSec));
    const bar=el.querySelector('[data-st="bar"]');if(bar)bar.style.width=stats.progress+'%';
    el.querySelector('.type-hint').style.opacity=stats.started?0:1;
    if(useKb)highlightTarget(kbEl,chars[session.pos]);
    const f=el.querySelector('[data-st="finger"]');
    if(f&&chars[session.pos])f.textContent='Next: '+(chars[session.pos]===' '?'SPACE':chars[session.pos].toUpperCase());
  }
  function newSession(){
    session=new TypingSession(text,{durationSec,
      onUpdate:(stats,ev)=>{if(!destroyed){paint(stats);if(ev)click(ev.correct);}},
      onFinish:stats=>{clearInterval(timer);store.recordKeyEvents(stats.keyEvents);
        el.querySelector('[data-live]').textContent=`Test finished. ${stats.wpm} words per minute, ${stats.accuracy} percent accuracy.`;
        onFinish?.(stats);}});
    paint(session.stats());
  }
  function ensureTimer(){if(!timer)timer=setInterval(()=>{if(session.started&&!session.finished)session.tick();},200);}
  function handleKey(e){
    if(destroyed||session.finished)return;
    if(e.key==='Tab'){e.preventDefault();box.dataset.tab='1';return;}
    if(e.key==='Enter'&&box.dataset.tab){e.preventDefault();box.dataset.tab='';restart();return;}
    if(e.key==='Backspace'){e.preventDefault();session.backspace();return;}
    if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();ensureTimer();session.input(e.key);}
  }
  box.addEventListener('keydown',handleKey);
  box.addEventListener('click',()=>{hidden.focus({preventScroll:true});box.focus({preventScroll:true});});
  hidden.addEventListener('input',()=>{
    const v=hidden.value;hidden.value='';
    if(!v)return;ensureTimer();
    // mobile keyboards may send composed text; feed grapheme by grapheme
    for(const ch of graphemes(v))session.input(ch);
  });
  hidden.addEventListener('keydown',e=>{if(e.key==='Backspace'){e.preventDefault();session.backspace();}});
  function restart(){clearInterval(timer);timer=null;newSession();box.focus({preventScroll:true});}
  el.querySelector('[data-act="restart"]').addEventListener('click',restart);
  el.querySelector('[data-act="submit"]')?.addEventListener('click',()=>session.finish());
  newSession();
  setTimeout(()=>{if(!destroyed)box.focus({preventScroll:true});},60);
  return {restart,get session(){return session;},destroy(){destroyed=true;clearInterval(timer);}};
}
export function resultHTML(stats,{title='Result',pb=null}={}){
  const row=(k,v)=>`<div class="stat-card"><span>${k}</span><b>${v}</b></div>`;
  const pts=(stats.samples||[]).map((v,i)=>`${i*10},${60-Math.min(58,v)}`).join(' ');
  return `<section class="result" aria-label="${esc(title)}">
   <h2>${esc(title)}</h2>
   <div class="result-hero"><div><b>${stats.wpm}</b><span>WPM</span></div>
   <div><b>${stats.accuracy}%</b><span>Accuracy</span></div>
   <div><b>${stats.rawWpm}</b><span>Raw WPM</span></div>
   <div><b>${stats.consistency}</b><span>Consistency</span></div></div>
   ${pb!=null?`<p class="muted">${stats.wpm>=pb?'🎉 New personal best!':'Personal best: '+pb+' WPM'}</p>`:''}
   ${pts?`<svg class="graph" viewBox="0 0 300 64" preserveAspectRatio="none" role="img" aria-label="Speed graph"><polyline points="${pts}" fill="none" stroke="var(--accent-primary)" stroke-width="2.5"/></svg>`:''}
   <div class="stat-grid">
    ${row('Net WPM',stats.netWpm)}${row('CPM',stats.cpm)}${row('Correct chars',stats.correct)}
    ${row('Incorrect',stats.incorrect)}${row('Extra',stats.extra)}${row('Missing',stats.missing)}
    ${row('Time',stats.elapsedSec+'s')}${row('Words',stats.totalWords)}
   </div></section>`;
}
export async function shareResult(stats,label='UngliType'){
  const text=`I typed ${stats.wpm} WPM at ${stats.accuracy}% accuracy on UngliType (${label}). Four Pillars. One Platform. Better Typing.`;
  try{if(navigator.share){await navigator.share({title:'UngliType result',text,url:location.href});return 'shared';}}catch(e){}
  try{await navigator.clipboard.writeText(text+' '+location.href);return 'copied';}catch(e){return 'failed';}
}
