import {store} from './store.js';
import {mountTyping,resultHTML,esc} from './typing-ui.js';
import {starsFor} from './engine.js';
import {fingerFor,FINGER_LABEL} from './keyboard.js';
const L=(id,level,title,keys,text,objective)=>({id,level,title,keys,text,objective});
export const LEVELS=['Beginner','Elementary','Intermediate','Advanced','Professional'];
export const LESSONS=[
 L('b1',1,'Meet the Home Row','asdf jkl;','asdf jkl; asdf jkl; fdsa ;lkj asdf jkl;','Place fingers on A S D F and J K L ; — feel the bumps on F and J.'),
 L('b2',1,'Left Hand Basics','asdf','sad dad fad ads sass flask salad fall lad','Left fingers only: pinky A, ring S, middle D, index F.'),
 L('b3',1,'Right Hand Basics','jkl;','jak lad; kal; flask; jail; skill; lads;','Right fingers only: index J, middle K, ring L, pinky ;.'),
 L('b4',1,'Home Row Words','asdf jkl;','a sad lad falls; a flask; dad asks; salad days','Combine both hands without looking down.'),
 L('b5',1,'Index Fingers Reach','fg hj','flag glad half jag hall glass falls shall','Index fingers stretch to G and H, then return home.'),
 L('b6',1,'Accuracy First','asdf jkl;','all fall; sad salad; a glass flask; ask dad','Slow down. Aim for 98% accuracy before speed.'),
 L('e1',2,'Top Row Left','qwer','were queer power tower were row rope','Reach up with left fingers, return to home row.'),
 L('e2',2,'Top Row Right','uiop','pour your soup; pure joy; group tour','Reach up with right fingers, return home.'),
 L('e3',2,'Bottom Row','zxcv bnm','zebra box cave name move brave zen','Reach down gently; wrists stay still.'),
 L('e4',2,'Common Words','all letters','the quick brown fox jumps over the lazy dog','Every letter in one famous sentence.'),
 L('e5',2,'Capitals','Shift','India Delhi Mumbai Kolkata Chennai Jaipur','Use the opposite Shift key for capital letters.'),
 L('e6',2,'Basic Punctuation','.,','Hello, world. How are you? I am fine, thanks.','Comma, full stop and question mark rhythm.'),
 L('i1',3,'Longer Words','all','practice keyboard language computer student college','Build fluency with everyday long words.'),
 L('i2',3,'Sentence Flow','all','Practice a little every day and your fingers will learn.','Type full sentences with steady rhythm.'),
 L('i3',3,'Number Row','1234567890','123 456 789 0 2026 100 50 25 365 days','Numbers without looking; return home after each.'),
 L('i4',3,'Symbols','@#$%','email @ home #tag 100% $50 (test) [ok]','Common symbols for office and coding work.'),
 L('i5',3,'Paragraph','all','Learning touch typing is like learning a musical instrument. At first every key feels unfamiliar. With daily practice your fingers remember positions on their own.','Sustain accuracy over a full paragraph.'),
 L('i6',3,'Speed Builder','all','time work people way day man thing woman life child world school state family student group country problem hand part place case week company system','High-frequency words at a faster pace.'),
 L('a1',4,'Difficult Combos','all','rhythm quartz jigsaw vexed wizard galaxy oxygen','Tricky letter combinations and rare letters.'),
 L('a2',4,'Complex Punctuation','all','Wait — really? "Yes," she said; it\'s done: 100%!','Mixed punctuation under control.'),
 L('a3',4,'Mixed Content','all','Order 42 items by 10:30 AM; email ops@unglitype.in today.','Letters, numbers and symbols together.'),
 L('a4',4,'Long Passage','all','Government typing examinations reward calm and accurate work under time pressure. Candidates should practise with passages of different lengths and review mistakes after every mock test.','Exam-style sustained typing.'),
 L('a5',4,'Consistency','all','steady rhythm steady rhythm calm fingers calm mind steady rhythm every single day','Keep an even pace from start to finish.'),
 L('a6',4,'Vocabulary','all','extraordinary responsibility communication development environment opportunity','Long professional vocabulary.'),
 L('p1',5,'Precision Sprint','all','accuracy accuracy precision precision flawless flawless','Zero-error mindset at speed.'),
 L('p2',5,'Professional Passage','all','Technology changes quickly, but clear communication never goes out of style. Comfortable keyboard skills save time every single day in offices, courts, schools and businesses.','Professional long-form typing.'),
 L('p3',5,'Numbers & Data','all','2026-12-26 invoice 8841 total 12500 tax 18% net 14750','Data-entry style accuracy.'),
 L('p4',5,'Hard Words','all','bureaucracy questionnaire miscellaneous conscientious perseverance pronunciation','The hardest spellings, typed cleanly.'),
 L('p5',5,'Endurance','all','A good typist keeps eyes on the screen and trusts the home row. Small daily goals turn into big results over weeks and months. Students prepare for examinations with patience, discipline and focus, and consistent practice builds confidence for tests, interviews and work.','Long endurance passage.'),
 L('p6',5,'Mastery Test','all','The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs. How vexingly quick daft zebras jump!','Final mastery check across all keys.')];
export function lessonById(id){return LESSONS.find(l=>l.id===id);}
export function renderLearn(el,ctx,lessonId){
  if(lessonId&&lessonById(lessonId))return renderLesson(el,ctx,lessonById(lessonId));
  const done=store.state.lessons;
  const totalStars=Object.values(done).reduce((a,l)=>a+(l.stars||0),0);
  el.innerHTML=`<section class="page"><h1>Learn Typing</h1>
   <p class="lead">From zero to professional, one lesson at a time. Sit straight, feet flat, wrists relaxed — fingers rest on <b>A S D F</b> and <b>J K L ;</b></p>
   <p class="muted">${Object.keys(done).length}/${LESSONS.length} lessons completed · ⭐ ${totalStars} stars</p>
   ${LEVELS.map((name,i)=>`<h2>Level ${i+1} — ${name}</h2><div class="card-grid">
     ${LESSONS.filter(l=>l.level===i+1).map(l=>{const d=done[l.id];return `<a class="card lesson-card" href="#learn/${l.id}">
       <b>${esc(l.title)}</b><span class="muted">Keys: ${esc(l.keys)}</span>
       <span>${d?'⭐'.repeat(d.stars)+'☆'.repeat(5-d.stars):'Not started'}</span>
       ${d?`<span class="muted">Best ${d.bestWpm} WPM · ${d.bestAccuracy}%</span>`:''}</a>`;}).join('')}
   </div>`).join('')}</section>`;
}
function renderLesson(el,ctx,lesson){
  const idx=LESSONS.indexOf(lesson),next=LESSONS[idx+1];
  el.innerHTML=`<section class="page"><p><a href="#learn">← All lessons</a></p>
   <h1>${esc(lesson.title)}</h1><p class="lead">${esc(lesson.objective)}</p>
   <p class="muted">Level ${lesson.level} · ${LEVELS[lesson.level-1]} · Target keys: <b>${esc(lesson.keys)}</b>
   ${fingerFor(lesson.keys[0])?` · starts with ${FINGER_LABEL[fingerFor(lesson.keys[0])]}`:''}</p>
   <div data-type></div><div data-result></div></section>`;
  const tw=el.querySelector('[data-type]');
  const ui=mountTyping(tw,{text:lesson.text,showKeyboard:true,onFinish:stats=>{
    const stars=starsFor({accuracy:stats.accuracy,wpm:stats.wpm});
    store.completeLesson(lesson.id,stars,stats);
    el.querySelector('[data-result]').innerHTML=resultHTML(stats,{title:'Lesson complete — '+'⭐'.repeat(stars)})+
     `<div class="actions"><button class="btn" data-again>↻ Practise again</button>
      ${next?`<a class="btn btn-primary" href="#learn/${next.id}">Next: ${esc(next.title)} →</a>`:'<a class="btn btn-primary" href="#practice">Go to Practice →</a>'}</div>`;
    el.querySelector('[data-again]').addEventListener('click',()=>{el.querySelector('[data-result]').innerHTML='';ui.restart();});
  }});
  return ()=>ui.destroy();
}
