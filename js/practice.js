import {store} from './store.js';
import {mountTyping,resultHTML,shareResult,esc} from './typing-ui.js';
import {WORDS,SENTENCES,PARAGRAPHS,QUOTES,HINDI_WORDS,HINDI_SENTENCES,CODE_TEXTS,withPunctuation,withNumbers} from './texts.js';
import {pickWords} from './engine.js';
import {generateExercise,keyReport,recommendations} from './smart.js';
import {renderKeyboard} from './keyboard.js';
const MODES=[['time','Time'],['words','Words'],['sentences','Sentences'],['paragraph','Paragraph'],
 ['quotes','Quotes'],['custom','Custom'],['smart','Smart Practice'],['zen','Zen']];
function buildText(cfg){
  const lang=cfg.lang;
  if(cfg.mode==='smart')return generateExercise(store.state.keyStats,30).text;
  if(cfg.mode==='custom')return cfg.custom.trim()||'Type your own custom text here and practise it again and again.';
  if(cfg.mode==='quotes')return QUOTES[Math.floor(Math.random()*QUOTES.length)]+' '+QUOTES[Math.floor(Math.random()*QUOTES.length)];
  if(cfg.mode==='sentences')return (lang==='hi'?HINDI_SENTENCES:SENTENCES).sort(()=>Math.random()-0.5).slice(0,3).join(' ');
  if(cfg.mode==='paragraph')return PARAGRAPHS[Math.floor(Math.random()*PARAGRAPHS.length)];
  if(cfg.mode==='zen')return SENTENCES.join(' ');
  const pool=lang==='hi'?HINDI_WORDS:WORDS[cfg.difficulty]||WORDS.easy;
  let text=pickWords(pool,cfg.mode==='words'?cfg.count:220);
  if(cfg.punct&&lang!=='hi')text=withPunctuation(text);
  if(cfg.numbers)text=withNumbers(text);
  if(cfg.code)text=CODE_TEXTS.join(' ');
  return text;
}
export function renderPractice(el,ctx,preset={}){
  const cfg={mode:preset.mode||'time',duration:preset.duration||60,count:50,difficulty:'easy',
    punct:false,numbers:false,code:false,lang:store.settings.language||'en',custom:''};
  el.innerHTML=`<section class="page page-wide"><h1>Practice</h1>
   <p class="lead">Distraction-free typing tests with honest statistics.</p>
   <div class="mode-bar" role="tablist" aria-label="Test mode">
    ${MODES.map(([m,l])=>`<button class="chip${cfg.mode===m?' chip-on':''}" data-mode="${m}" role="tab">${l}</button>`).join('')}
   </div>
   <div class="config-bar" data-config></div>
   <div data-type></div><div data-result></div>
   <div data-smart></div></section>`;
  let ui=null;
  const configEl=el.querySelector('[data-config]');
  function configHTML(){
    const sel=(name,opts,val)=>`<label>${{duration:'Duration',count:'Words',difficulty:'Difficulty',lang:'Language'}[name]||name} <select data-cfg="${name}">${opts.map(([v,l])=>
      `<option value="${v}"${String(val)===String(v)?' selected':''}>${l}</option>`).join('')}</select></label>`;
    let h='';
    if(cfg.mode==='time')h+=sel('duration',[[15,'15s'],[30,'30s'],[60,'60s'],[120,'120s'],[300,'5 min']],cfg.duration);
    if(cfg.mode==='words')h+=sel('count',[[10,'10 words'],[25,'25 words'],[50,'50 words'],[100,'100 words']],cfg.count);
    if(['time','words'].includes(cfg.mode)){
      h+=sel('difficulty',[['easy','Easy'],['medium','Medium'],['hard','Hard']],cfg.difficulty);
      h+=`<label><input type="checkbox" data-cfg="punct" ${cfg.punct?'checked':''}> Punctuation</label>
          <label><input type="checkbox" data-cfg="numbers" ${cfg.numbers?'checked':''}> Numbers</label>
          <label><input type="checkbox" data-cfg="code" ${cfg.code?'checked':''}> Code</label>`;
    }
    h+=sel('lang',[['en','English'],['hi','हिंदी (Unicode)']],cfg.lang);
    if(cfg.mode==='custom')h+=`<label class="grow">Your text <input data-cfg="custom" placeholder="Paste or type your own passage…" value="${esc(cfg.custom)}"></label>`;
    if(cfg.mode==='smart')h+=`<span class="muted">Exercises generated from your real weak keys.</span>`;
    h+=`<button class="btn btn-primary" data-new>New test</button>`;
    configEl.innerHTML=h;
    configEl.querySelectorAll('[data-cfg]').forEach(n=>n.addEventListener('change',()=>{
      const k=n.dataset.cfg;cfg[k]=n.type==='checkbox'?n.checked:(['duration','count'].includes(k)?+n.value:n.value);
      if(k==='lang')store.setSetting('language',cfg.lang);
      start();
    }));
    configEl.querySelector('[data-new]').addEventListener('click',start);
  }
  function smartPanel(){
    const box=el.querySelector('[data-smart]');
    if(cfg.mode!=='smart'){box.innerHTML='';return;}
    const report=keyReport(store.state.keyStats);
    box.innerHTML=`<section class="panel"><h2>Your key heatmap</h2><div data-heat></div>
     <p class="muted">Hover or tap a key for details. Colour + label show strength; at least 5 attempts needed per key.</p>
     ${report.length?`<div class="table-wrap"><table><thead><tr><th>Key</th><th>Accuracy</th><th>Tries</th><th>Avg time</th><th>Often typed as</th></tr></thead>
       <tbody>${report.slice(0,10).map(k=>`<tr><td><b>${esc(k.key.toUpperCase())}</b></td><td>${k.accuracy}%</td><td>${k.attempts}</td>
       <td>${k.avgMs?k.avgMs+' ms':'—'}</td><td>${k.mistypedAs.map(([c,n])=>esc(c)+' ×'+n).join(', ')||'—'}</td></tr>`).join('')}</tbody></table></div>`
       :'<p>No key data yet — finish a test first and your weak keys will appear here.</p>'}
     <h3>Recommendations</h3><ul>${recommendations(store.state.keyStats,store.state.results).map(r=>`<li>${esc(r)}</li>`).join('')}</ul></section>`;
    renderKeyboard(box.querySelector('[data-heat]'),{heatmap:store.state.keyStats});
  }
  function start(){
    configHTML();smartPanel();
    el.querySelector('[data-result]').innerHTML='';
    ui?.destroy();
    const text=buildText(cfg);
    ui=mountTyping(el.querySelector('[data-type]'),{text,
      durationSec:cfg.mode==='time'?cfg.duration:null,
      onFinish:stats=>{
        const pb=Math.max(0,...store.state.results.map(r=>r.wpm||0));
        store.recordResult({...stats,keyEvents:undefined,samples:undefined,mode:cfg.mode,
          duration:cfg.mode==='time'?cfg.duration:null,lang:cfg.lang,pillar:'practice'});
        el.querySelector('[data-result]').innerHTML=resultHTML(stats,{title:'Test result',pb})+
         `<div class="actions"><button class="btn btn-primary" data-again>↻ Retake</button>
          <button class="btn" data-weak>Practice weak keys</button>
          <button class="btn" data-share>Share result</button>
          <a class="btn" href="#progress">Full statistics</a></div><p class="muted" data-share-msg></p>`;
        el.querySelector('[data-again]').addEventListener('click',start);
        el.querySelector('[data-weak]').addEventListener('click',()=>{cfg.mode='smart';syncChips();start();});
        el.querySelector('[data-share]').addEventListener('click',async()=>{
          const r=await shareResult(stats,cfg.mode+' mode');
          el.querySelector('[data-share-msg]').textContent=r==='copied'?'Result copied — paste it anywhere.':r==='shared'?'Shared!':'Sharing not available in this browser.';
        });
        smartPanel();
      }});
  }
  function syncChips(){el.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('chip-on',b.dataset.mode===cfg.mode));}
  el.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{cfg.mode=b.dataset.mode;syncChips();start();}));
  start();
  return ()=>ui?.destroy();
}
