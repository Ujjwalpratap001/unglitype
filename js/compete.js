import {store} from './store.js';
import {WORDS,SENTENCES} from './texts.js';
import {pickWords,seededRandom} from './engine.js';
import {mountTyping,resultHTML,esc} from './typing-ui.js';
const GAMES=[
 ['falling','🌧️ Word Falling','Type falling words before they hit the ground. 3 lives.'],
 ['racer','🏎️ Ghost Racer','Race your own best speed — the ghost car is your personal best pace.'],
 ['timeattack','⏱️ Time Attack','How many correct words in 60 seconds?'],
 ['accuracy','🎯 Accuracy Challenge','One paragraph. Highest accuracy wins.'],
 ['daily','📅 Daily Challenge','Same text for everyone today. Beat yesterday\'s you.']];
export function dailyText(date=new Date()){
  const rng=seededRandom('unglitype-'+date.toISOString().slice(0,10));
  return pickWords(WORDS.medium,40,rng);
}
export function renderCompete(el,ctx,game){
  if(game&&GAMES.some(g=>g[0]===game))return renderGame(el,ctx,game);
  const best=store.state.games;
  el.innerHTML=`<section class="page"><h1>Compete</h1>
   <p class="lead">Games and challenges that make practice addictive — no account needed.</p>
   <div class="card-grid">${GAMES.map(([id,t,d])=>`<a class="card" href="#compete/${id}"><b>${t}</b><span class="muted">${d}</span></a>`).join('')}</div>
   <section class="panel"><h2>Your device leaderboard</h2>
   <p class="muted">Scores saved on this device only. Global leaderboards need a server with score validation — planned, not faked.</p>
   ${best.length?`<div class="table-wrap"><table><thead><tr><th>Game</th><th>Score</th><th>WPM</th><th>Accuracy</th><th>Date</th></tr></thead><tbody>
     ${[...best].sort((a,b)=>(b.score||0)-(a.score||0)).slice(0,10).map(g=>`<tr><td>${esc(g.game)}</td><td>${g.score??'—'}</td>
     <td>${g.wpm??'—'}</td><td>${g.accuracy??'—'}%</td><td>${new Date(g.date).toLocaleDateString()}</td></tr>`).join('')}</tbody></table></div>`
    :'<p>No games played yet. Pick one above!</p>'}
   </section></section>`;
}
function shell(el,title,desc){
  el.innerHTML=`<section class="page page-wide"><p><a href="#compete">← All games</a></p>
   <h1>${title}</h1><p class="lead">${desc}</p><div data-game></div><div data-result></div></section>`;
  return el.querySelector('[data-game]');
}
function finish(el,game,stats,score){
  store.recordGame({game,score,wpm:stats.wpm,accuracy:stats.accuracy,elapsedSec:stats.elapsedSec});
  el.querySelector('[data-result]').innerHTML=resultHTML(stats,{title:'Game result — score '+score})+
   `<div class="actions"><a class="btn btn-primary" href="#compete/${game}">Play again</a><a class="btn" href="#compete">All games</a></div>`;
}
function renderGame(el,ctx,game){
  if(game==='falling')return falling(el);
  const meta=GAMES.find(g=>g[0]===game);
  const box=shell(el,meta[1],meta[2]);
  let text,duration=null;
  if(game==='racer'){text=pickWords(WORDS.easy,40);
    const pb=Math.max(20,...store.state.results.map(r=>r.wpm||0));
    box.innerHTML=`<div class="race"><div class="race-lane"><span>🏎️ You</span><div class="race-track"><i data-you></i></div></div>
     <div class="race-lane"><span>👻 Ghost (${pb} WPM)</span><div class="race-track"><i data-ghost></i></div></div></div><div data-type></div>`;
    const started=Date.now();
    const ghostEl=box.querySelector('[data-ghost]'),youEl=box.querySelector('[data-you]');
    const totalChars=text.length, ghostSecs=(totalChars/5)/pb*60;
    const iv=setInterval(()=>{const p=Math.min(100,(Date.now()-started)/1000/ghostSecs*100);ghostEl.style.left=p+'%';
      if(p>=100)clearInterval(iv);},100);
    const ui=mountTyping(box.querySelector('[data-type]'),{text,onFinish:stats=>{clearInterval(iv);
      const won=stats.wpm>=pb;finish(el,game,stats,Math.round(stats.wpm*(won?1.5:1)));}});
    const obs=setInterval(()=>{youEl.style.left=(ui.session.stats().progress)+'%';if(ui.session.finished)clearInterval(obs);},150);
    return ()=>{clearInterval(iv);clearInterval(obs);ui.destroy();};
  }
  if(game==='timeattack'){text=pickWords(WORDS.easy,220);duration=60;}
  if(game==='accuracy'){text=SENTENCES.slice(0,3).join(' ');}
  if(game==='daily'){text=dailyText();}
  const ui=mountTyping(box,{text,durationSec:duration,onFinish:stats=>{
    const score=game==='accuracy'?Math.round(stats.accuracy*10+stats.wpm)
      :Math.round(stats.correct/5*stats.accuracy/100*10);
    finish(el,game,stats,score);}});
  return ()=>ui.destroy();
}
function falling(el){
  const box=shell(el,'🌧️ Word Falling','Type the word and press Enter (or finish it) before it lands. Speed rises every 5 words.');
  box.innerHTML=`<div class="fall-hud"><span>Score <b data-score>0</b></span><span>Lives <b data-lives>❤️❤️❤️</b></span>
    <button class="btn btn-primary" data-start>Start game</button></div>
   <div class="fall-area" data-area><p class="muted fall-msg">Press Start, then type each falling word.</p></div>
   <input class="fall-input" data-input placeholder="Type the falling word…" autocomplete="off" autocapitalize="off" aria-label="Type the falling word">`;
  const area=box.querySelector('[data-area]'),input=box.querySelector('[data-input]');
  let raf=null,words=[],score=0,lives=3,spawnAt=0,speed=28,startedAt=0,correctChars=0,typedChars=0,running=false;
  function end(){
    running=false;cancelAnimationFrame(raf);
    const secs=Math.max(1,(Date.now()-startedAt)/1000);
    const stats={wpm:Math.round(correctChars/5/(secs/60)*10)/10,rawWpm:Math.round(typedChars/5/(secs/60)*10)/10,
      netWpm:0,accuracy:typedChars?Math.round(correctChars/typedChars*1000)/10:100,consistency:0,cpm:Math.round(correctChars/(secs/60)),
      correct:correctChars,incorrect:typedChars-correctChars,extra:0,missing:0,elapsedSec:Math.round(secs),totalWords:score,samples:[]};
    finish(el,'falling',stats,score);
  }
  function loop(t){
    if(!running)return;
    if(t-spawnAt>Math.max(900,2200-score*60)){spawnAt=t;
      const w=WORDS.easy[Math.floor(Math.random()*WORDS.easy.length)];
      const node=document.createElement('span');node.className='fall-word';node.textContent=w;
      node.style.left=(5+Math.random()*80)+'%';node.style.top='-30px';area.appendChild(node);
      words.push({w,node,y:-30});}
    const dt=1/60;
    for(const it of [...words]){it.y+=speed*dt;it.node.style.top=it.y+'px';
      if(it.y>area.clientHeight-34){it.node.remove();words=words.filter(x=>x!==it);lives--;
        box.querySelector('[data-lives]').textContent='❤️'.repeat(Math.max(0,lives))||'💀';
        if(lives<=0){end();return;}}}
    raf=requestAnimationFrame(loop);
  }
  box.querySelector('[data-start]').addEventListener('click',e=>{
    e.target.disabled=true;area.innerHTML='';words=[];score=0;lives=3;speed=28;
    correctChars=0;typedChars=0;startedAt=Date.now();running=true;input.focus();raf=requestAnimationFrame(loop);});
  input.addEventListener('input',()=>{
    const v=input.value.trim().toLowerCase();
    const hit=words.find(x=>x.w===v);
    if(hit){typedChars+=v.length+1;correctChars+=v.length+1;score++;speed+=1.6;
      box.querySelector('[data-score]').textContent=score;
      hit.node.remove();words=words.filter(x=>x!==hit);input.value='';}
  });
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&input.value.trim()){typedChars+=input.value.trim().length;input.value='';}});
  return ()=>{running=false;cancelAnimationFrame(raf);};
}
