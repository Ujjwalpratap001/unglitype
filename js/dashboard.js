import {store,ACHIEVEMENTS} from './store.js';
import {LESSONS} from './learn.js';
import {esc} from './typing-ui.js';
import {recommendations} from './smart.js';
export function renderProgress(el){
  const st=store.state,r=st.results;
  const best=r.length?Math.max(...r.map(x=>x.wpm||0)):0;
  const avg=r.length?(r.reduce((a,x)=>a+(x.wpm||0),0)/r.length).toFixed(1):0;
  const avgAcc=r.length?(r.reduce((a,x)=>a+(x.accuracy||0),0)/r.length).toFixed(1):0;
  const totalSec=Object.values(st.activity).reduce((a,d)=>a+(d.seconds||0),0);
  const stars=Object.values(st.lessons).reduce((a,l)=>a+(l.stars||0),0);
  const today=st.activity[store.today()]?.seconds||0;
  // activity heatmap: last 84 days
  const days=[];const now=new Date();
  for(let i=83;i>=0;i--){const d=new Date(now);d.setDate(d.getDate()-i);
    const key=d.toISOString().slice(0,10);days.push({key,s:st.activity[key]?.sessions||0});}
  const card=(k,v)=>`<div class="stat-card"><span>${k}</span><b>${v}</b></div>`;
  el.innerHTML=`<section class="page page-wide"><h1>Your Progress</h1>
   <p class="lead">Level ${store.level()} · ${st.xp} XP · 🔥 ${store.streak()} day streak ·
    Today ${Math.round(today/60)}/${store.settings.dailyGoalMin} min goal</p>
   <div class="stat-grid">${card('Best WPM',best)}${card('Average WPM',avg)}${card('Accuracy',avgAcc+'%')}
    ${card('Tests',r.length)}${card('Practice time',Math.round(totalSec/60)+' min')}${card('Lessons',Object.keys(st.lessons).length+'/'+LESSONS.length)}</div>
   <div class="pillar-grid">
    <section class="panel"><h2>📚 Learn</h2><p>${Object.keys(st.lessons).length} lessons · ⭐ ${stars} stars</p><a class="btn" href="#learn">Continue learning</a></section>
    <section class="panel"><h2>⌨️ Practice</h2><p>Best ${best} WPM · avg ${avg} WPM · ${avgAcc}% accuracy</p><a class="btn" href="#practice">New test</a></section>
    <section class="panel"><h2>🏆 Compete</h2><p>${st.games.length} games played</p><a class="btn" href="#compete">Play a game</a></section>
    <section class="panel"><h2>🏛️ Govt. Job</h2><p>${st.govt.length} mock tests${st.govt.length?' · best '+Math.max(...st.govt.map(g=>g.wpm||0))+' WPM':''}</p><a class="btn" href="#govt">Mock test</a></section>
   </div>
   <section class="panel"><h2>Activity</h2><div class="heatmap" role="img" aria-label="Practice activity, last 12 weeks">
     ${days.map(d=>`<i class="hm hm-${Math.min(4,d.s)}" title="${d.key}: ${d.s} session(s)"></i>`).join('')}</div>
     <p class="muted">Last 12 weeks. Real sessions only — no fake history.</p></section>
   <section class="panel"><h2>Recommendations</h2><ul>${recommendations(st.keyStats,r).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>
   <section class="panel"><h2>Achievements</h2><div class="badge-grid">
     ${ACHIEVEMENTS.map(([id,t,d])=>`<div class="badge${st.achievements.includes(id)?' badge-on':''}">
       <b>${st.achievements.includes(id)?'🏅':'🔒'} ${t}</b><span class="muted">${d}</span></div>`).join('')}
   </div></section>
   <section class="panel"><h2>Test history</h2>
    <label>Filter <select data-filter><option value="">All modes</option>
      ${[...new Set(r.map(x=>x.mode))].map(m=>`<option value="${esc(m)}">${esc(m)}</option>`).join('')}</select></label>
    <div data-history></div></section></section>`;
  const hist=el.querySelector('[data-history]');
  function draw(filter=''){
    const rows=r.filter(x=>!filter||x.mode===filter).slice(0,20);
    hist.innerHTML=rows.length?`<div class="table-wrap"><table><thead><tr><th>Date</th><th>Mode</th><th>WPM</th><th>Raw</th><th>Accuracy</th><th>Consistency</th></tr></thead>
     <tbody>${rows.map(x=>`<tr><td>${new Date(x.date).toLocaleString()}</td><td>${esc(x.mode||'practice')}</td>
      <td><b>${x.wpm}</b></td><td>${x.rawWpm}</td><td>${x.accuracy}%</td><td>${x.consistency}</td></tr>`).join('')}</tbody></table></div>`
     :'<p class="muted">No tests yet. <a href="#practice">Take your first test →</a></p>';
  }
  draw();
  el.querySelector('[data-filter]').addEventListener('change',e=>draw(e.target.value));
}
