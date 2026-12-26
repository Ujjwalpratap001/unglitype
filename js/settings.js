import {store} from './store.js';
import {esc} from './typing-ui.js';
export const THEMES=[
 {id:'classic',name:'Classic',badge:'Aa',desc:'Minimal, professional, distraction-free. Default.',sw:['#0f172a','#1e293b','#f59e0b','#f8fafc']},
 {id:'neumorphism',name:'Soft Neumorphism — Ice Blue',badge:'Ne',desc:'Soft raised surfaces on icy blue-grey.',sw:['#DCE7EF','#E5EFF6','#35B7C5','#172D43']},
 {id:'aurora',name:'Aurora Purple — Midnight',badge:'Au',desc:'Deep purple glass with violet glow.',sw:['#080610','#211833','#8B5CF6','#67E8F9']},
 {id:'after-effects',name:'After Effects — Purple',badge:'Ae',desc:'Deep violet creative-studio palette.',sw:['#1b1035','#6854D9','#7B68EE','#EDE9FE']},
 {id:'illustrator',name:'Illustrator — Amber',badge:'Ai',desc:'Warm amber on rich dark surfaces.',sw:['#1c1206','#D97706','#F59E0B','#FEF3C7']},
 {id:'photoshop',name:'Photoshop — Deep Blue',badge:'Ps',desc:'Technical deep-blue palette.',sw:['#04182e','#072A4D','#0B3C6D','#DBEAFE']},
 {id:'indesign',name:'InDesign — Crimson',badge:'Id',desc:'Premium editorial crimson.',sw:['#22040f','#7D133A','#9E1B4B','#FCE7F3']}];
export function applyTheme(id){
  document.documentElement.dataset.theme=id;
  try{localStorage.setItem('unglitype-theme',id);}catch(e){}
}
export function KeyboardShortcutThemeCard(theme,selected,onSelect){
  const b=document.createElement('button');b.type='button';
  b.className='theme-card'+(selected?' theme-on':'');b.dataset.themeCard=theme.id;
  b.setAttribute('aria-pressed',selected?'true':'false');
  b.innerHTML=`<span class="theme-badge">${theme.badge}</span>
   <span class="theme-meta"><b>${esc(theme.name)}</b><small>${esc(theme.desc)}</small></span>
   <span class="swatches">${theme.sw.map(c=>`<i style="background:${c}"></i>`).join('')}</span>
   <span class="theme-keys" aria-hidden="true">${'QWERTY'.split('').map(k=>`<kbd>${k}</kbd>`).join('')}</span>
   ${selected?'<span class="theme-check">✓ Active</span>':''}`;
  b.addEventListener('mouseenter',()=>b.querySelectorAll('kbd').forEach((k,i)=>setTimeout(()=>k.classList.add('kbd-lit'),i*60)));
  b.addEventListener('mouseleave',()=>b.querySelectorAll('kbd').forEach(k=>k.classList.remove('kbd-lit')));
  b.addEventListener('click',()=>onSelect(theme.id));
  return b;
}
export function renderSettings(el,ctx){
  const s=store.settings;
  const toggle=(key,label,desc)=>`<div class="setting"><div><b>${label}</b><p class="muted">${desc}</p></div>
    <button class="switch${s[key]?' switch-on':''}" data-toggle="${key}" role="switch" aria-checked="${!!s[key]}" aria-label="${label}"><i></i></button></div>`;
  el.innerHTML=`<section class="page page-wide"><h1>Settings</h1>
   <p class="lead">Simple controls, explained in plain words. Everything applies instantly and is saved on this device.</p>
   <div class="config-bar"><span>Preset:</span>
    ${['beginner','standard','advanced','custom'].map(p=>`<button class="chip${s.preset===p?' chip-on':''}" data-preset="${p}">${p[0].toUpperCase()+p.slice(1)}</button>`).join('')}
    <button class="btn btn-ghost" data-reset-settings>Reset settings</button></div>
   <section class="panel"><h2>Appearance — 7 themes</h2><div class="theme-grid" data-themes></div></section>
   <section class="panel"><h2>Typing Experience</h2>
    <div class="setting"><div><b>Font size</b><p class="muted">Size of the typing text.</p></div>
      <input type="range" min="18" max="36" value="${s.fontSize}" data-range="fontSize" aria-label="Font size"></div>
    <div class="setting"><div><b>Cursor style</b><p class="muted">How the current letter is highlighted.</p></div>
      <select data-select="cursor">${['line','block','underline'].map(c=>`<option${s.cursor===c?' selected':''}>${c}</option>`).join('')}</select></div>
    ${toggle('smoothCursor','Smooth cursor','Makes the typing cursor move smoothly between letters.')}
    ${toggle('showKeyboard','Show keyboard','Displays a virtual keyboard while practising.')}
    ${toggle('showStats','Show statistics','Shows live WPM and accuracy during a test.')}
   </section>
   <section class="panel"><h2>Sound &amp; Effects</h2>
    ${toggle('sound','Sound effects','Plays optional soft sounds when typing.')}
    ${toggle('reducedMotion','Reduced motion','Reduces unnecessary animations.')}
   </section>
   <section class="panel"><h2>Language &amp; Keyboard</h2>
    <div class="setting"><div><b>Typing language</b><p class="muted">Default language for practice tests.</p></div>
      <select data-select="language"><option value="en"${s.language==='en'?' selected':''}>English</option>
      <option value="hi"${s.language==='hi'?' selected':''}>हिंदी (Unicode)</option></select></div>
    <div class="setting"><div><b>Daily goal (minutes)</b><p class="muted">Your daily practice target.</p></div>
      <input type="number" min="1" max="180" value="${s.dailyGoalMin}" data-number="dailyGoalMin" aria-label="Daily goal minutes"></div>
   </section>
   <section class="panel"><h2>Account &amp; Privacy</h2>
    <p>UngliType works guest-first: <b>no account needed</b>. Your progress, settings and history are stored
    only in this browser (localStorage) — nothing is sent to a server. Cloud accounts and cross-device sync
    are a planned backend phase.</p>
    <div class="actions"><button class="btn" data-export>Export my data</button>
     <label class="btn">Import data <input type="file" accept="application/json" data-import hidden></label>
     <button class="btn btn-danger" data-reset-all>Delete all my data</button></div>
    <p class="muted" data-msg></p></section></section>`;
  const grid=el.querySelector('[data-themes]');
  function drawThemes(){grid.innerHTML='';for(const t of THEMES)
    grid.appendChild(KeyboardShortcutThemeCard(t,store.settings.theme===t.id,id=>{
      store.setSetting('theme',id);applyTheme(id);drawThemes();}));}
  drawThemes();
  el.querySelectorAll('[data-preset]').forEach(b=>b.addEventListener('click',()=>{
    if(b.dataset.preset!=='custom')store.applyPreset(b.dataset.preset);renderSettings(el,ctx);}));
  el.querySelector('[data-reset-settings]').addEventListener('click',()=>{
    store.resetSettings();applyTheme(store.settings.theme);renderSettings(el,ctx);});
  el.querySelectorAll('[data-toggle]').forEach(b=>b.addEventListener('click',()=>{
    const k=b.dataset.toggle;store.setSetting(k,!store.settings[k]);
    b.classList.toggle('switch-on',store.settings[k]);b.setAttribute('aria-checked',store.settings[k]);
    document.documentElement.classList.toggle('reduced-motion',store.settings.reducedMotion);}));
  el.querySelectorAll('[data-range]').forEach(n=>n.addEventListener('input',()=>store.setSetting(n.dataset.range,+n.value)));
  el.querySelectorAll('[data-select]').forEach(n=>n.addEventListener('change',()=>store.setSetting(n.dataset.select,n.value)));
  el.querySelectorAll('[data-number]').forEach(n=>n.addEventListener('change',()=>store.setSetting(n.dataset.number,Math.max(1,+n.value||10))));
  el.querySelector('[data-export]').addEventListener('click',()=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([store.exportData()],{type:'application/json'}));
    a.download='unglitype-data.json';a.click();URL.revokeObjectURL(a.href);});
  el.querySelector('[data-import]').addEventListener('change',async e=>{
    const f=e.target.files[0];if(!f)return;
    try{store.importData(await f.text());applyTheme(store.settings.theme);
      el.querySelector('[data-msg]').textContent='Data imported successfully.';renderSettings(el,ctx);}
    catch(err){el.querySelector('[data-msg]').textContent='Import failed: '+err.message;}});
  el.querySelector('[data-reset-all]').addEventListener('click',()=>{
    if(confirm('Delete ALL UngliType data on this device? This cannot be undone.')){
      store.resetAll();applyTheme('classic');renderSettings(el,ctx);}});
}
