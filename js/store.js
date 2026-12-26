// Guest-first local profile. All data stays in this browser (localStorage).
const KEY='unglitype-v1';
export const DEFAULT_SETTINGS={theme:'classic',preset:'standard',fontSize:26,cursor:'line',smoothCursor:true,
 showKeyboard:true,showStats:true,sound:false,reducedMotion:false,language:'en',layout:'qwerty',dailyGoalMin:10,goal:'speed'};
const blank=()=>({settings:{...DEFAULT_SETTINGS},results:[],lessons:{},keyStats:{},govt:[],games:[],
 activity:{},xp:0,achievements:[],onboarded:false,createdAt:new Date().toISOString()});
let state=load();
function load(){try{if(typeof localStorage==='undefined')return blank();const raw=localStorage.getItem(KEY);if(!raw)return blank();const p=JSON.parse(raw);
 return {...blank(),...p,settings:{...DEFAULT_SETTINGS,...(p.settings||{})}};}catch(e){return blank();}}
function save(){try{if(typeof localStorage!=='undefined')localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
export const store={
 get state(){return state;},
 get settings(){return state.settings;},
 setSetting(k,v){state.settings[k]=v;if(k!=='preset')state.settings.preset='custom';save();},
 applyPreset(name){
   const p={beginner:{fontSize:30,showKeyboard:true,showStats:true,smoothCursor:true,sound:false},
     standard:{fontSize:26,showKeyboard:true,showStats:true,smoothCursor:true,sound:false},
     advanced:{fontSize:22,showKeyboard:false,showStats:true,smoothCursor:false,sound:false}}[name];
   if(p)Object.assign(state.settings,p); state.settings.preset=name; save();
 },
 resetSettings(){state.settings={...DEFAULT_SETTINGS};save();},
 today(){return new Date().toISOString().slice(0,10);},
 touchActivity(seconds=0){
   const d=this.today(); const a=state.activity[d]||{sessions:0,seconds:0};
   a.sessions++; a.seconds+=Math.round(seconds); state.activity[d]=a;
 },
 addXp(n){state.xp+=n;},
 recordResult(r){
   const rec={id:Date.now()+'-'+Math.random().toString(36).slice(2,7),date:new Date().toISOString(),...r};
   state.results.unshift(rec); state.results=state.results.slice(0,300);
   this.touchActivity(r.elapsedSec||0); this.addXp(Math.max(5,Math.round((r.wpm||0)/2)));
   this.checkAchievements(); save(); return rec;
 },
 recordKeyEvents(events=[]){
   for(const e of events){
     if(!e.expected||e.expected===' ')continue;
     const k=e.expected.toLowerCase();
     const s=state.keyStats[k]||{attempts:0,correct:0,totalDt:0,dtCount:0,mistypedAs:{}};
     s.attempts++; if(e.correct)s.correct++; else if(e.typed)s.mistypedAs[e.typed]=(s.mistypedAs[e.typed]||0)+1;
     if(e.dtMs>0&&e.dtMs<3000){s.totalDt+=e.dtMs;s.dtCount++;}
     state.keyStats[k]=s;
   } save();
 },
 completeLesson(id,stars,stats){
   const prev=state.lessons[id];
   state.lessons[id]={stars:Math.max(stars,prev?.stars||0),bestWpm:Math.max(stats.wpm,prev?.bestWpm||0),
     bestAccuracy:Math.max(stats.accuracy,prev?.bestAccuracy||0),completedAt:new Date().toISOString(),
     attempts:(prev?.attempts||0)+1};
   this.touchActivity(stats.elapsedSec||0); this.addXp(10+stars*5); this.checkAchievements(); save();
 },
 recordGovt(r){const rec={id:Date.now()+'',date:new Date().toISOString(),...r};state.govt.unshift(rec);
   state.govt=state.govt.slice(0,200);this.touchActivity(r.elapsedSec||0);this.addXp(20);this.checkAchievements();save();return rec;},
 recordGame(r){const rec={id:Date.now()+'',date:new Date().toISOString(),...r};state.games.unshift(rec);
   state.games=state.games.slice(0,200);this.touchActivity(r.elapsedSec||0);this.addXp(10);this.checkAchievements();save();return rec;},
 streak(){
   let n=0; const d=new Date();
   if(!state.activity[d.toISOString().slice(0,10)])d.setDate(d.getDate()-1);
   while(state.activity[d.toISOString().slice(0,10)]){n++;d.setDate(d.getDate()-1);}
   return n;
 },
 level(){return Math.floor(Math.sqrt(state.xp/100))+1;},
 checkAchievements(){
   const has=id=>state.achievements.includes(id); const add=id=>{if(!has(id))state.achievements.push(id);};
   if(state.results.length>=1)add('first-test');
   if(Object.keys(state.lessons).length>=1)add('first-lesson');
   if(state.results.some(r=>r.wpm>=30))add('wpm-30');
   if(state.results.some(r=>r.wpm>=50))add('wpm-50');
   if(state.results.some(r=>r.accuracy>=95))add('acc-95');
   if(state.results.length>=100)add('tests-100');
   if(this.streak()>=7)add('streak-7');
   if(state.games.length>=1)add('first-game');
   if(state.govt.length>=1)add('first-mock');
 },
 exportData(){return JSON.stringify(state,null,2);},
 importData(json){const p=JSON.parse(json);if(!p||typeof p!=='object'||!p.settings)throw new Error('Invalid UngliType data file');
   state={...blank(),...p,settings:{...DEFAULT_SETTINGS,...p.settings}};save();},
 resetAll(){state=blank();save();}
};
export const ACHIEVEMENTS=[
 ['first-test','First Test','Complete your first typing test'],['first-lesson','First Lesson','Complete a Learn lesson'],
 ['wpm-30','30 WPM','Reach 30 WPM in a test'],['wpm-50','50 WPM','Reach 50 WPM in a test'],
 ['acc-95','Sharp Shooter','95% accuracy in a test'],['tests-100','Century','Complete 100 tests'],
 ['streak-7','7-Day Streak','Practice 7 days in a row'],['first-game','Player','Play a Compete game'],
 ['first-mock','Exam Ready','Complete a Govt. mock test']];
