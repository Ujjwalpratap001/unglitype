// Virtual QWERTY keyboard: finger colours, target highlight, heatmap mode.
export const FINGER={q:'L-pinky',a:'L-pinky',z:'L-pinky',w:'L-ring',s:'L-ring',x:'L-ring',
 e:'L-middle',d:'L-middle',c:'L-middle',r:'L-index',f:'L-index',v:'L-index',t:'L-index',g:'L-index',b:'L-index',
 y:'R-index',h:'R-index',n:'R-index',u:'R-index',j:'R-index',m:'R-index',i:'R-middle',k:'R-middle',',':'R-middle',
 o:'R-ring',l:'R-ring','.':'R-ring',p:'R-pinky',';':'R-pinky','/':'R-pinky'};
export const FINGER_LABEL={'L-pinky':'Left pinky','L-ring':'Left ring','L-middle':'Left middle','L-index':'Left index',
 'R-index':'Right index','R-middle':'Right middle','R-ring':'Right ring','R-pinky':'Right pinky'};
const ROWS=['1234567890','qwertyuiop','asdfghjkl;','zxcvbnm,./'];
export function fingerFor(ch){return FINGER[String(ch||'').toLowerCase()]||null;}
export function heatLevel(stat){
  if(!stat||stat.attempts<5)return{label:'Not enough data',cls:'heat-none'};
  const acc=stat.correct/stat.attempts*100;
  if(acc>=97)return{label:'Strong',cls:'heat-strong'};
  if(acc>=92)return{label:'Good',cls:'heat-good'};
  if(acc>=85)return{label:'Average',cls:'heat-avg'};
  if(acc>=75)return{label:'Weak',cls:'heat-weak'};
  return{label:'Needs Attention',cls:'heat-bad'};
}
export function renderKeyboard(el,{target=null,heatmap=null,onKey=null}={}){
  el.innerHTML=''; el.className='vkeyboard'; el.setAttribute('aria-label','Virtual keyboard');
  const t=target?String(target).toLowerCase():null;
  for(const row of ROWS){
    const r=document.createElement('div');r.className='vk-row';
    for(const ch of row){
      const k=document.createElement(onKey?'button':'div');k.className='vk-key';
      const f=fingerFor(ch); if(f)k.dataset.finger=f;
      if(t===ch)k.classList.add('vk-target');
      if('asdfjkl;'.includes(ch))k.classList.add('vk-home');
      let title=ch.toUpperCase()+(f?` — ${FINGER_LABEL[f]}`:'');
      if(heatmap){const st=heatmap[ch];const h=heatLevel(st);k.classList.add(h.cls);
        title+=st&&st.attempts?` · ${h.label} · ${Math.round(st.correct/st.attempts*100)}% (${st.attempts} tries)`:` · ${h.label}`;}
      k.textContent=ch.toUpperCase();k.title=title;k.setAttribute('aria-label',title);
      if(onKey){k.type='button';k.addEventListener('click',()=>onKey(ch));}
      r.appendChild(k);
    }
    el.appendChild(r);
  }
  const sr=document.createElement('div');sr.className='vk-row';
  const sp=document.createElement(onKey?'button':'div');sp.className='vk-key vk-space'+(t===' '?' vk-target':'');
  sp.textContent='SPACE — thumbs';sp.title='Space — thumbs';
  if(onKey){sp.type='button';sp.addEventListener('click',()=>onKey(' '));}
  sr.appendChild(sp);el.appendChild(sr);
  return el;
}
export function highlightTarget(el,target){
  const t=target?String(target).toLowerCase():null;
  el.querySelectorAll('.vk-key').forEach(k=>{
    const isSpace=k.classList.contains('vk-space');
    k.classList.toggle('vk-target',isSpace?t===' ':k.textContent.toLowerCase()===t);
  });
}
