import {store} from './store.js';
import {renderLearn} from './learn.js';
import {renderPractice} from './practice.js';
import {renderCompete} from './compete.js';
import {renderGovt} from './govt.js';
import {renderProgress} from './dashboard.js';
import {renderSettings,applyTheme} from './settings.js';
const main=document.getElementById('app');
let cleanup=null;
const PILLARS=[
 ['learn','📚','LEARN','Touch typing from zero — finger placement, home row, 30 guided lessons with stars.'],
 ['practice','⌨️','PRACTICE','Professional tests: time, words, quotes, custom text, smart weak-key training.'],
 ['compete','🏆','COMPETE','Word Falling, Ghost Racer, Daily Challenge and more games.'],
 ['govt','🏛️','GOVT. JOB PRACTICE','SSC, Railway, Court and clerk exam mocks in English and हिंदी.']];
function home(el){
  const st=store.state;
  const best=st.results.length?Math.max(...st.results.map(r=>r.wpm||0)):0;
  el.innerHTML=`<section class="hero">
   <p class="eyebrow">Learn. Practice. Compete. Achieve.</p>
   <h1>UngliType — Four Pillars. One Platform. Better Typing.</h1>
   <p class="lead">Free online typing test, touch-typing lessons, typing games and government exam
   practice in English and Hindi. No sign-up — just open and type. <span lang="hi">Ungli chalao, speed badhao!</span></p>
   <div class="actions"><a class="btn btn-primary btn-lg" href="#practice">▶ Start practising</a>
    <a class="btn btn-lg" href="#learn">Learn from zero</a></div>
   ${best?`<p class="muted">Your best: <b>${best} WPM</b> · 🔥 ${store.streak()} day streak · Level ${store.level()}</p>`:''}
   ${!st.onboarded?`<div class="panel onboard"><h2>What is your goal?</h2><div class="config-bar">
     ${[['learn','Learn typing'],['speed','Improve speed'],['accuracy','Improve accuracy'],['govt','Govt. exam'],['compete','Compete']]
       .map(([g,l])=>`<button class="chip" data-goal="${g}">${l}</button>`).join('')}</div>
     <p class="muted">We will point you to the right pillar. You can change anytime.</p></div>`:''}
  </section>
  <section class="pillar-grid" aria-label="Four pillars">
   ${PILLARS.map(([route,icon,t,d])=>`<a class="card pillar" href="#${route}"><span class="pillar-icon">${icon}</span>
     <b>${t}</b><span class="muted">${d}</span><span class="pillar-go">Open →</span></a>`).join('')}
  </section>
  <section class="panel"><h2>How it works</h2><ol class="steps">
   <li><b>Learn</b> correct finger placement with guided lessons.</li>
   <li><b>Practice</b> with real tests — WPM, raw WPM, accuracy and consistency measured honestly.</li>
   <li><b>Smart Practice</b> finds your weak keys and builds exercises for them.</li>
   <li><b>Compete</b> in games and daily challenges, or prepare for <b>Govt. exams</b> with mock tests.</li></ol>
   <p class="muted">7 themes · guest mode · progress saved on your device · works on phone and computer.</p></section>`;
  el.querySelectorAll('[data-goal]').forEach(b=>b.addEventListener('click',()=>{
    store.setSetting('goal',b.dataset.goal);store.state.onboarded=true;
    try{localStorage.setItem('unglitype-v1',JSON.stringify(store.state));}catch(e){}
    location.hash={learn:'#learn',speed:'#practice',accuracy:'#practice',govt:'#govt',compete:'#compete'}[b.dataset.goal];
  }));
}
function about(el){
  el.innerHTML=`<section class="page"><h1>About UngliType</h1>
   <p class="lead">UngliType is an independent typing platform created by <b>Ujjwal Pratap Singh</b>.</p>
   <p>Most typing websites only measure your speed. UngliType is built around four pillars —
   <b>Learn</b> touch typing from zero, <b>Practice</b> with professional tests and smart weak-key training,
   <b>Compete</b> through games and daily challenges, and <b>Govt. Job Practice</b> for SSC, Railway, Court
   and clerk examinations in English and Hindi.</p>
   <h2>Creator</h2><p>Designed and developed by <b>Ujjwal Pratap Singh</b>, a B.Tech CSE student at
   GLA University, Mathura, who builds web products for students and exam aspirants in India.</p>
   <p><a href="https://github.com/Ujjwalpratap001" target="_blank" rel="noopener">GitHub ↗</a> ·
      <a href="https://ujjwalpratap001.github.io/ujjwal-portfolio/" target="_blank" rel="noopener">Portfolio ↗</a></p>
   <h2>Philosophy</h2><p>Real functionality over decoration, honest statistics over fake numbers,
   and a distraction-free typing experience that is free for everyone.</p></section>`;
}
function route(){
  cleanup?.();cleanup=null;
  const hash=(location.hash||'#home').slice(1);
  const [page,sub]=hash.split('/');
  document.querySelectorAll('[data-nav]').forEach(a=>
    a.classList.toggle('nav-on',a.dataset.nav===page||(page===''&&a.dataset.nav==='home')));
  window.scrollTo(0,0);
  const ctx={};
  if(page==='learn')cleanup=renderLearn(main,ctx,sub);
  else if(page==='practice')cleanup=renderPractice(main,ctx,sub==='smart'?{mode:'smart'}:{});
  else if(page==='compete')cleanup=renderCompete(main,ctx,sub);
  else if(page==='govt')cleanup=renderGovt(main,ctx);
  else if(page==='progress')renderProgress(main);
  else if(page==='settings')renderSettings(main,ctx);
  else if(page==='about')about(main);
  else home(main);
  main.focus({preventScroll:true});
}
applyTheme(store.settings.theme);
document.documentElement.classList.toggle('reduced-motion',!!store.settings.reducedMotion);
window.addEventListener('hashchange',route);
document.getElementById('menuBtn')?.addEventListener('click',()=>{
  document.getElementById('mainNav').classList.toggle('nav-open');});
document.querySelectorAll('[data-nav]').forEach(a=>a.addEventListener('click',()=>{
  document.getElementById('mainNav').classList.remove('nav-open');}));
route();
