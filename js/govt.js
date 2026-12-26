import {store} from './store.js';
import {mountTyping,resultHTML,esc} from './typing-ui.js';
import {GOVT_PASSAGES_EN,HINDI_PARAGRAPHS,HINDI_SENTENCES} from './texts.js';
export const EXAMS=[
 {id:'ssc-chsl',name:'SSC CHSL Typing Practice',org:'Staff Selection Commission',url:'https://ssc.gov.in/',lang:'English / Hindi'},
 {id:'ssc-cgl',name:'SSC CGL Typing / DEST Practice',org:'Staff Selection Commission',url:'https://ssc.gov.in/',lang:'English / Hindi'},
 {id:'railway',name:'Railway Typing Practice',org:'Railway Recruitment Boards',url:'https://indianrailways.gov.in/',lang:'English / Hindi'},
 {id:'court',name:'Court / High Court Typing Practice',org:'Respective High Court',url:'https://www.sci.gov.in/',lang:'English / Hindi'},
 {id:'ldc',name:'State Clerk / LDC Practice',org:'State recruitment board',url:'https://www.india.gov.in/',lang:'English / Hindi'},
 {id:'deo',name:'Data Entry Operator Practice',org:'Various departments',url:'https://www.india.gov.in/',lang:'English'}];
export function renderGovt(el,ctx){
  const mocks=store.state.govt;
  const best=mocks.length?Math.max(...mocks.map(m=>m.wpm||0)):0;
  const avg=mocks.length?(mocks.reduce((a,m)=>a+(m.wpm||0),0)/mocks.length).toFixed(1):0;
  const avgAcc=mocks.length?(mocks.reduce((a,m)=>a+(m.accuracy||0),0)/mocks.length).toFixed(1):0;
  el.innerHTML=`<section class="page page-wide"><h1>Govt. Job Practice</h1>
   <p class="lead">Dedicated preparation for Indian government typing examinations — English and हिंदी.</p>
   <div class="notice">⚠️ Official speed, duration and layout requirements change with every recruitment.
   Where UngliType has not verified a requirement from the official notification, it says so clearly.
   <b>The latest official notification always takes precedence.</b></div>
   <div class="card-grid">${EXAMS.map(e=>`<div class="card"><b>${esc(e.name)}</b>
     <span class="muted">${esc(e.org)} · ${esc(e.lang)}</span>
     <span class="muted">Official requirement not verified. Please check the latest recruitment notification.</span>
     <a href="${e.url}" target="_blank" rel="noopener">Official website ↗</a></div>`).join('')}</div>
   <section class="panel"><h2>Start a mock test</h2>
    <div class="config-bar">
     <label>Exam <select data-cfg="exam">${EXAMS.map(e=>`<option value="${e.id}">${esc(e.name)}</option>`).join('')}</select></label>
     <label>Language <select data-cfg="lang"><option value="en">English</option><option value="hi">हिंदी (Unicode)</option></select></label>
     <label>Mode <select data-cfg="mode"><option value="learning">Learning (hints)</option>
       <option value="practice" selected>Practice</option><option value="exam">Examination (minimal)</option></select></label>
     <label>Duration <select data-cfg="duration"><option value="60">1 minute</option>
       <option value="300" selected>5 minutes</option><option value="600">10 minutes</option></select></label>
     <label>Practice target <select data-cfg="target">${[25,30,35,40].map(t=>`<option value="${t}">${t} WPM</option>`).join('')}</select></label>
     <button class="btn btn-primary" data-start>Start mock</button>
    </div>
    <p class="muted">Targets above are UngliType practice targets you choose — not universal government requirements.
    Hindi practice uses Unicode text with your system Hindi keyboard (e.g. InScript layout in your OS).
    Remington/Gail legacy layouts used in some exam centres behave differently from a browser; practise the layout your notification specifies.</p>
    <div data-type></div><div data-result></div></section>
   <section class="panel"><h2>Exam dashboard</h2>
    <div class="stat-grid">
     <div class="stat-card"><span>Mock tests</span><b>${mocks.length}</b></div>
     <div class="stat-card"><span>Best speed</span><b>${best} WPM</b></div>
     <div class="stat-card"><span>Average speed</span><b>${avg} WPM</b></div>
     <div class="stat-card"><span>Average accuracy</span><b>${avgAcc}%</b></div>
    </div>
    ${mocks.length?`<div class="table-wrap"><table><thead><tr><th>Date</th><th>Exam</th><th>Lang</th><th>WPM</th><th>Accuracy</th><th>Target</th></tr></thead><tbody>
      ${mocks.slice(0,10).map(m=>`<tr><td>${new Date(m.date).toLocaleDateString()}</td><td>${esc(m.examName||m.exam)}</td>
      <td>${m.lang==='hi'?'हिंदी':'English'}</td><td>${m.wpm}</td><td>${m.accuracy}%</td><td>${m.target} WPM</td></tr>`).join('')}
      </tbody></table></div>`:'<p class="muted">No mock tests yet. Your exam results are kept separate from general practice scores.</p>'}
   </section></section>`;
  let ui=null;
  el.querySelector('[data-start]').addEventListener('click',()=>{
    const get=k=>el.querySelector(`[data-cfg="${k}"]`).value;
    const exam=EXAMS.find(e=>e.id===get('exam')),lang=get('lang'),mode=get('mode'),
          duration=+get('duration'),target=+get('target');
    const passage=lang==='hi'
      ?(HINDI_PARAGRAPHS.join(' ')+' '+HINDI_SENTENCES.join(' ')).repeat(2)
      :GOVT_PASSAGES_EN.sort(()=>Math.random()-0.5).join(' ');
    el.querySelector('[data-result]').innerHTML=
      `<div class="notice">${esc(exam.name)} · ${lang==='hi'?'हिंदी':'English'} · ${duration/60} min · target ${target} WPM (practice target).
       ${mode==='exam'?'Examination mode: minimal interface. Do not refresh — progress is in this tab.':''}</div>`;
    ui?.destroy();
    ui=mountTyping(el.querySelector('[data-type]'),{text:passage,durationSec:duration,
      exam:mode==='exam',showKeyboard:mode==='learning',
      onFinish:stats=>{
        store.recordGovt({...stats,keyEvents:undefined,samples:undefined,exam:exam.id,examName:exam.name,lang,mode,target});
        el.querySelector('[data-result]').innerHTML=
         `<p class="notice">UngliType Practice Estimate — Not an Official Examination Score.
          ${stats.wpm>=target?`✅ You met your ${target} WPM practice target.`:`Target was ${target} WPM — keep practising, you are at ${stats.wpm} WPM.`}</p>`+
         resultHTML(stats,{title:'Mock test result'})+
         `<div class="actions"><a class="btn btn-primary" href="#govt">Back to Govt. dashboard</a>
          <a class="btn" href="#practice">Practice weak keys</a></div>`;
      }});
  });
  return ()=>ui?.destroy();
}
