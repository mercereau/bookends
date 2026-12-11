/* =========================================================
   1. FORM CONTENT — edit prompts here.
   Each dimension has a 1–5 scale (optional) and one or more prompts.
   IDs are stored with entries, so keep them stable once you have data.
   ========================================================= */
const DIMENSIONS = {
  emotional:     {label:"Emotional",     icon:"💗", color:"#d98b3a"},
  physical:      {label:"Physical",      icon:"💪", color:"#c0604d"},
  spiritual:     {label:"Spiritual",     icon:"🕊️", color:"#8a6bb8"},
  social:        {label:"Social",        icon:"🧑‍🤝‍🧑", color:"#3f8f9b"},
  intellectual:  {label:"Intellectual",  icon:"💡", color:"#4a6fb5"},
  occupational:  {label:"Occupational",  icon:"🗓️", color:"#5d8a4a"},
  environmental: {label:"Environmental", icon:"🌿", color:"#3f8a6a"},
  financial:     {label:"Financial",     icon:"🏦", color:"#b08a2e"},
  community:     {label:"Community",     icon:"🏡", color:"#a0607a"},
  closing:       {label:"Closing",       icon:"⭐", color:"#c99a2e"},
};

/* Color-blind friendly palette (based on Okabe & Ito), used when the Settings preference is on.
   Icons and labels always carry the meaning too, so color is never the only cue. */
const DIM_COLORS_STD = Object.fromEntries(Object.entries(DIMENSIONS).map(([k,d])=>[k,d.color]));
const DIM_COLORS_CVD = {  // chosen so every pair stays distinct under typical vision, deuteranopia, protanopia and tritanopia
  emotional:"#992288", physical:"#993300", spiritual:"#8811cc", social:"#5588cc", intellectual:"#1122ff",
  occupational:"#997744", environmental:"#006655", financial:"#bb7722", community:"#dd3388", closing:"#a87d00",
};
/* Large text: the phone's text size can make the root font much bigger than 16px. Width-based media queries don't see that,
   so mark the page and let CSS stack tight layouts instead of clipping text. */
function applyTextSize(){
  const px=parseFloat(getComputedStyle(document.documentElement).fontSize)||16, w=window.innerWidth/px; // viewport width in root ems
  const de=document.documentElement;
  de.classList.toggle("text-l", w<20);   // e.g. a phone with larger text (about 20px+ on a 390px screen)
  de.classList.toggle("text-xl", w<14);  // accessibility sizes (about 28px+)
}
applyTextSize(); addEventListener("resize",applyTextSize); addEventListener("pageshow",applyTextSize);
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) applyTextSize(); });

function applyColorMode(mode){
  const cvd = mode==="cvd";
  document.documentElement.classList.toggle("cvd", cvd);
  for(const k in DIMENSIONS) DIMENSIONS[k].color = (cvd?DIM_COLORS_CVD:DIM_COLORS_STD)[k];
}
try{ applyColorMode(JSON.parse(localStorage.getItem("ir_prefs")||"{}").colorMode); }catch(e){} // before first paint

const FORMS = {
  morning: {
    title: "Morning Intention", icon: "🌅",
    sections: [
      {dim:"emotional", scale:{id:"emotional_scale", q:"How emotionally balanced do I feel this morning?", low:"Dysregulated", high:"Calm and Grounded"},
        prompts:[{id:"emotional_text", q:"What emotion is most present for me this morning, and how do I plan to support myself through it? If a 5, how do I maintain this emotion?"}]},
      {dim:"physical", scale:{id:"physical_scale", q:"How connected do I feel to my body's needs this morning?", low:"Disconnected", high:"Fully Attuned"},
        prompts:[{id:"physical_text", q:"What specific movement, rest, or nourishment can I offer myself today?"}]},
      {dim:"spiritual", scale:{id:"spiritual_scale", q:"How connected do I feel to my values or a sense of purpose?", low:"Disconnected", high:"Deeply Aligned"},
        prompts:[{id:"spiritual_text", q:"What intention, practice, or ritual will help me feel grounded today?"}]},
      {dim:"social", scale:{id:"social_scale", q:"How connected or supported do I feel in my relationships?", low:"Isolated", high:"Supported and Connected"},
        prompts:[{id:"social_text", q:"How can I show up today in a way that honors healthy connection and boundaries?"}]},
      {dim:"intellectual", scale:{id:"intellectual_scale", q:"How mentally engaged or curious do I feel this morning?", low:"Unfocused", high:"Engaged and Curious"},
        prompts:[{id:"intellectual_text", q:"What is something I can learn, read, or explore that will support my growth today?"}]},
      {dim:"occupational", scale:{id:"occupational_scale", q:"How purposeful or structured does my day feel?", low:"Drifting", high:"Purposeful and Structured"},
        prompts:[{id:"occupational_text", q:"What task, routine, or goal today will help me feel focused and fulfilled?"}]},
      {dim:"environmental", scale:{id:"environmental_scale", q:"How supported do I feel by my space/environment?", low:"Overwhelming", high:"Comforting and Supportive"},
        prompts:[{id:"environmental_text", q:"What is one way I can tidy, adjust, or tend to my environment today?"}]},
      {dim:"financial", scale:{id:"financial_scale", q:"How secure or mindful do I feel about finances today?", low:"Anxious", high:"Mindful and Secure"},
        prompts:[{id:"financial_text", q:"What financial habit or awareness can I carry with me today?"}]},
      {dim:"community",
        prompts:[{id:"community_text", q:"What is one way we can support or uplift our community today — as a group or in how we each show up?"}]},
    ]
  },
  night: {
    title: "Nightly Reflection", icon: "🌙",
    sections: [
      {dim:"emotional", scale:{id:"emotional_scale", q:"How well did I regulate and understand my emotions today?", low:"Overwhelmed", high:"Balanced and Insightful"},
        prompts:[{id:"emotional_text", q:"How did I respond to my emotions today, and what helped me feel regulated?"}]},
      {dim:"physical", scale:{id:"physical_scale", q:"How well did I care for my body's needs today?", low:"Low", high:"Nourished and Cared For"},
        prompts:[{id:"physical_text", q:"What helped me feel strong or rested?"},
                 {id:"sleep_text", q:"What sleep hygiene exercise will I engage in tonight?"}]},
      {dim:"spiritual", scale:{id:"spiritual_scale", q:"How grounded or connected did I feel today?", low:"Disconnected", high:"Grounded and Inspired"},
        prompts:[{id:"spiritual_text", q:"When did I feel most aligned with my values or beliefs today?"}]},
      {dim:"social", scale:{id:"social_scale", q:"How meaningful were my social connections today?", low:"Isolated", high:"Connected and Valued"},
        prompts:[{id:"social_text", q:"What moments of connection or boundary-setting stood out today?"}]},
      {dim:"intellectual", scale:{id:"intellectual_scale", q:"How mentally engaged or stimulated did I feel today?", low:"Low", high:"Inspired and Engaged"},
        prompts:[{id:"intellectual_text", q:"What did I learn, explore, or reflect on today?"}]},
      {dim:"occupational", scale:{id:"occupational_scale", q:"How purposeful did my day feel?", low:"Directionless", high:"Meaningful and Focused"},
        prompts:[{id:"occupational_text", q:"What gave me a sense of accomplishment or purpose today?"}]},
      {dim:"environmental", scale:{id:"environmental_scale", q:"How well did my space support me today?", low:"Distracting", high:"Supportive and Comfortable"},
        prompts:[{id:"environmental_text", q:"What did I notice or change about my environment today?"}]},
      {dim:"financial", scale:{id:"financial_scale", q:"How mindful was I with my finances today?", low:"Avoidant", high:"Mindful and Aligned"},
        prompts:[{id:"financial_text", q:"Did I take any steps toward financial awareness or responsibility today?"}]},
      {dim:"closing",
        prompts:[{id:"proud_text", q:"What's one thing I'm proud of today?"}]},
    ]
  }
};

/* =========================================================
   2. BADGES — add more by appending to this list.
   `test(s)` gets the stats object (see computeStats) and returns
   true when earned. `progress(s)` is optional: returns [current, goal].
   Badges reward showing up, never the ratings themselves.
   ========================================================= */
const BADGES = [
  {id:"first-steps",  em:"👣", name:"First Steps",     desc:"Got started with Bookends. Showing up for yourself starts here.", test:s=>s.started>=1},
  {id:"first-light",  em:"🌅", name:"First Light",     desc:"Log your first morning intention", test:s=>s.mornings>=1},
  {id:"evening-glow", em:"🌙", name:"Evening Glow",    desc:"Log your first nightly reflection", test:s=>s.nights>=1},
  {id:"full-circle",  em:"⭕", name:"Full Circle",     desc:"Morning and night on the same day", test:s=>s.fullDays>=1},
  {id:"proud-first",  em:"💛", name:"Proud of You",    desc:"Name your first proud moment", test:s=>s.proud>=1},
  {id:"feelings-wheel", em:"🎡", name:"Name It to Tame It", desc:"Use the feelings wheel to name how you feel", test:s=>s.feelings>=1},
  {id:"backup-first", em:"💾", name:"Safe Keeping",   desc:"Download a backup of your entries", test:s=>s.backups>=1},
  {id:"home-screen",  em:"📱", name:"Right at Home",  desc:"Open Bookends from your Home Screen", test:s=>s.homeScreen>=1},
  {id:"share-first",  em:"🤝", name:"In This Together", desc:"Download a summary to share with your provider", test:s=>s.shares>=1},
  {id:"curious-mind", em:"🤖", name:"Curious Mind",    desc:"Download your data to explore it with an AI assistant", test:s=>s.insights>=1},
  {id:"reminder-set", em:"⏰", name:"Friendly Reminder", desc:"Set up a check-in reminder", test:s=>s.reminders>=1},
  {id:"skill-first",  em:"🧰", name:"Toolbox",       desc:"Open a coping skill", test:s=>s.skills>=1},
  {id:"full-picture", em:"🎯", name:"Full Picture",    desc:"Rate every wellness area in one check-in", test:s=>s.allScales>=1},
  {id:"streak-2",     em:"✨", name:"Two in a Row",    desc:"Check in two days in a row", test:s=>s.longest>=2, progress:s=>[s.longest,2]},
  {id:"entries-5",    em:"🙌", name:"High Five",       desc:"5 total check-ins", test:s=>s.total>=5, progress:s=>[s.total,5]},
  {id:"aff-first",    em:"🌤️", name:"Open Mind",       desc:"Read your first daily affirmation", test:s=>s.affDays>=1},
  {id:"aff-3",        em:"☀️", name:"Sunny Streak",    desc:"Read affirmations 3 days in a row", test:s=>s.affLongest>=3, progress:s=>[s.affLongest,3]},
  {id:"aff-7",        em:"🌞", name:"Week of Light",   desc:"Read affirmations 7 days in a row", test:s=>s.affLongest>=7, progress:s=>[s.affLongest,7]},
  {id:"aff-30",       em:"🌈", name:"Daily Light",     desc:"Read affirmations 30 days in a row", test:s=>s.affLongest>=30, progress:s=>[s.affLongest,30]},
  {id:"aff-50",       em:"📖", name:"Well Read",       desc:"Read affirmations on 50 different days", test:s=>s.affDays>=50, progress:s=>[s.affDays,50]},
  {id:"aff-suggest",  em:"🌱", name:"Gentle Nudges",   desc:"Discover 10 different wellness suggestions", test:s=>s.affSuggest>=10, progress:s=>[s.affSuggest,10]},
  {id:"full-3",       em:"🎩", name:"Hat Trick",       desc:"3 full days with both check-ins", test:s=>s.fullDays>=3, progress:s=>[s.fullDays,3]},
  {id:"streak-3",     em:"🌱", name:"Sprouting",       desc:"3-day logging streak",   test:s=>s.longest>=3,   progress:s=>[s.longest,3]},
  {id:"streak-7",     em:"🌿", name:"Rooted",          desc:"7-day logging streak",   test:s=>s.longest>=7,   progress:s=>[s.longest,7]},
  {id:"streak-14",    em:"🪴", name:"Steady Growth",   desc:"14-day logging streak",  test:s=>s.longest>=14,  progress:s=>[s.longest,14]},
  {id:"streak-30",    em:"🌳", name:"Flourishing",     desc:"30-day logging streak",  test:s=>s.longest>=30,  progress:s=>[s.longest,30]},
  {id:"streak-60",    em:"🏔️", name:"Solid Ground",    desc:"60-day logging streak",  test:s=>s.longest>=60,  progress:s=>[s.longest,60]},
  {id:"streak-90",    em:"🌲", name:"Evergreen",       desc:"90-day logging streak",  test:s=>s.longest>=90,  progress:s=>[s.longest,90]},
  {id:"streak-180",   em:"🌄", name:"Half a Year",     desc:"180-day logging streak", test:s=>s.longest>=180, progress:s=>[s.longest,180]},
  {id:"streak-365",   em:"☀️", name:"Full Orbit",      desc:"365-day logging streak", test:s=>s.longest>=365, progress:s=>[s.longest,365]},
  {id:"bookends",     em:"📖", name:"Bookends",        desc:"7 days in a row with both check-ins", test:s=>s.longestFull>=7, progress:s=>[s.longestFull,7]},
  {id:"welcome-back", em:"🤗", name:"Welcome Back",    desc:"Return after a break of 3+ days. Coming back counts.", test:s=>s.comebacks>=1},
  {id:"early-riser",  em:"🐓", name:"Early Riser",     desc:"5 morning check-ins before 9 AM", test:s=>s.early>=5, progress:s=>[s.early,5]},
  {id:"proud-10",     em:"🏅", name:"Proud Moments",   desc:"Name 10 things you're proud of", test:s=>s.proud>=10, progress:s=>[s.proud,10]},
  {id:"thorough",     em:"🔍", name:"Leave No Stone",  desc:"Answer every question in a check-in", test:s=>s.complete>=1},
  {id:"entries-25",   em:"✍️", name:"Journaler",       desc:"25 total check-ins",  test:s=>s.total>=25,  progress:s=>[s.total,25]},
  {id:"entries-100",  em:"📚", name:"Devoted",         desc:"100 total check-ins", test:s=>s.total>=100, progress:s=>[s.total,100]},
  {id:"holiday-spirit", em:"🎁", name:"Holiday Spirit", desc:"Check in on 5 different holidays", test:s=>s.holidays>=5, progress:s=>[s.holidays,5]},
];

/* ---------- Monthly badges: one per calendar month with enough check-in days ---------- */
const MONTHLY_MIN_DAYS = 15;
const MONTH_EMOJI = ["❄️","💗","🍀","🌷","🌼","☀️","🏖️","🌻","🍎","🍂","🍁","⛄"];

/* ---------- Holiday badges: earned the first time you check in on each holiday ----------
   rule: {m,d} fixed date · {m,wd,n} nth weekday of month (wd 0=Sun, n=-1 last) · {easter:true} */
const HOLIDAYS = [
  {id:"new-year",          em:"🎆", name:"New Year's Day",          rule:{m:1,d:1}},
  {id:"valentines",        em:"💝", name:"Valentine's Day",         rule:{m:2,d:14}},
  {id:"easter",            em:"🐣", name:"Easter",                  rule:{easter:true}},
  {id:"mothers-day",       em:"💐", name:"Mother's Day",            rule:{m:5,wd:0,n:2}},
  {id:"memorial-day",      em:"🎗️", name:"Memorial Day",            rule:{m:5,wd:1,n:-1}},
  {id:"fathers-day",       em:"👔", name:"Father's Day",            rule:{m:6,wd:0,n:3}},
  {id:"independence-day",  em:"🎇", name:"Independence Day",        rule:{m:7,d:4}},
  {id:"labor-day",         em:"🛠️", name:"Labor Day",               rule:{m:9,wd:1,n:1}},
  {id:"mental-health-day", em:"💚", name:"World Mental Health Day", rule:{m:10,d:10}},
  {id:"halloween",         em:"🎃", name:"Halloween",               rule:{m:10,d:31}},
  {id:"veterans-day",      em:"🎖️", name:"Veterans Day",            rule:{m:11,d:11}},
  {id:"thanksgiving",      em:"🦃", name:"Thanksgiving",            rule:{m:11,wd:4,n:4}},
  {id:"christmas-eve",     em:"🕯️", name:"Christmas Eve",           rule:{m:12,d:24}},
  {id:"christmas",         em:"🎄", name:"Christmas",               rule:{m:12,d:25}},
  {id:"new-years-eve",     em:"🥂", name:"New Year's Eve",          rule:{m:12,d:31}},
];

/* =========================================================
   3. STORAGE — swap this layer for your own backend later.
   Interface: list() -> entries[], save(entry), remove(key)
   ========================================================= */
const LS_KEY = "ir_entries_v1";
/* Everything on this device lives under one localStorage key. Safety rules:
   - never save over data that couldn't be read (a damaged copy is set aside, and the last good copy is used if there is one)
   - keep the previous good copy under LS_PREV_KEY as a safety net (dropped first if space runs out)
   - a failed save throws and tells the person, instead of failing silently */
const LS_PREV_KEY="ir_entries_v1_prev", LS_BAD_KEY="ir_entries_v1_unreadable";
let storageWarned=0;
function storageProblem(msg){ const now=Date.now(); if(now-storageWarned<15000) return; storageWarned=now; try{ toast(msg); }catch(e){} console.warn("[Bookends] "+msg); }
const LocalStore = {
  kind:"local", unreadable:false,
  _parse(raw){ if(raw==null) return {}; const o=JSON.parse(raw); if(!o||typeof o!=="object"||Array.isArray(o)) throw new Error("not an object"); return o; },
  _read(){
    let raw; try{ raw=localStorage.getItem(LS_KEY); }catch(e){ return {}; }     // storage blocked: nothing to read, and writes will fail loudly
    try{ const o=this._parse(raw); this.unreadable=false; return o; }
    catch(e){
      try{ if(!localStorage.getItem(LS_BAD_KEY)) localStorage.setItem(LS_BAD_KEY,raw); }catch(_){}
      try{ const prev=this._parse(localStorage.getItem(LS_PREV_KEY)); if(Object.keys(prev).length){ this.unreadable=false; localStorage.setItem(LS_KEY,JSON.stringify(prev)); console.warn("[Bookends] Saved data couldn't be read; restored the previous copy."); return prev; } }catch(_){}
      this.unreadable=true; return {};
    }
  },
  _write(o){
    if(this.unreadable){ const err=new Error("unreadable"); err.code="unreadable"; storageProblem("Bookends couldn't read your saved data, so it won't save over it. Nothing was changed."); throw err; }
    const next=JSON.stringify(o);
    let cur=null; try{ cur=localStorage.getItem(LS_KEY); }catch(_){}
    try{ if(cur && cur!==next) localStorage.setItem(LS_PREV_KEY,cur); }catch(_){ try{ localStorage.removeItem(LS_PREV_KEY); }catch(__){} }
    try{ localStorage.setItem(LS_KEY,next); }
    catch(e){
      try{ localStorage.removeItem(LS_PREV_KEY); localStorage.setItem(LS_KEY,next); return; }catch(_){}   // make room by dropping the safety copy, then try once more
      const err=new Error("save failed"); err.code="quota_exceeded";
      storageProblem("Couldn't save: this browser's storage is full or blocked. Download a backup in Settings.");
      throw err;
    }
  },
  async list(){ return Object.values(this._read()); },
  async save(e){ const o=this._read(); o[e.key]=e; this._write(o); },
  async remove(k){ const o=this._read(); delete o[k]; this._write(o); },
};

/* iPhone app storage: one journal file managed by the BookendsStore plugin (app/ios).
   Read once on launch and kept in memory; each save writes the whole journal, one save at a time.
   The plugin keeps a safety copy, encrypts the file while the phone is locked, and it's part of the iCloud backup. */
const NativeStore = {
  kind:"native", unreadable:false, _o:null, _q:Promise.resolve(),
  _call(method,opts){ return window.Capacitor.nativePromise("BookendsStore",method,opts||{}); },
  async _load(){
    if(this._o) return this._o;
    const r=await this._call("read");
    if(r && r.unreadable){ this.unreadable=true; this._o={}; return this._o; }
    if(r && typeof r.data==="string"){ this._o=LocalStore._parse(r.data); return this._o; }
    // No journal yet: bring over anything saved in the app's web storage by an earlier version. The old copy stays as it is.
    let o={}; try{ o=LocalStore._parse(localStorage.getItem(LS_KEY)); }catch(e){ o={}; }
    this._o=o;
    if(Object.keys(o).length) await this._persist();
    return this._o;
  },
  _persist(){
    if(this.unreadable){ const err=new Error("unreadable"); err.code="unreadable"; storageProblem("Bookends couldn't read your saved data, so it won't save over it. Nothing has been deleted."); return Promise.reject(err); }
    const data=JSON.stringify(this._o);
    const run=this._q.catch(()=>{}).then(()=>this._call("write",{data}));
    this._q=run;
    return run.catch(e=>{ const err=new Error("save failed"); err.code="save_failed"; storageProblem("Couldn't save on this iPhone. Try again, and download a backup in Settings."); throw err; });
  },
  async list(){ return Object.values(await this._load()); },
  async save(e){ const o=await this._load(); o[e.key]=e; await this._persist(); remindersMaybeChanged(e); },
  async remove(k){ const o=await this._load(); const e=o[k]; delete o[k]; await this._persist(); remindersMaybeChanged(e||{key:k}); },
};
/* =========================================================
   4. DATE + STATS HELPERS
   ========================================================= */
const pad=n=>String(n).padStart(2,"0");
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d);};
const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return ymd(d);};
const today=()=>ymd(new Date());
const fmtDate=s=>parse(s).toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function allQuestionIds(kind){
  const ids=[]; FORMS[kind].sections.forEach(s=>{ if(s.scale) ids.push(s.scale.id); s.prompts.forEach(p=>ids.push(p.id)); });
  return ids;
}
function isComplete(e){ return allQuestionIds(e.kind).every(id=>{const v=e.answers[id]; return v!==undefined && v!==null && String(v).trim()!=="";}); }

function runLength(dateSet, end){ let n=0, d=end; while(dateSet.has(d)){ n++; d=addDays(d,-1);} return n; }
function longestRun(dates){ // dates sorted asc unique
  let best=0,cur=0,prev=null;
  for(const d of dates){ cur = (prev && addDays(prev,1)===d) ? cur+1 : 1; best=Math.max(best,cur); prev=d; }
  return best;
}
function easterDate(y){ // Anonymous Gregorian algorithm
  const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),
        h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),
        mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;
  return new Date(y,mo-1,da);
}
function nthWeekday(y,m,wd,n){
  if(n>0){ const d=new Date(y,m-1,1); d.setDate(1+((wd-d.getDay()+7)%7)+7*(n-1)); return d; }
  const d=new Date(y,m,0); d.setDate(d.getDate()-((d.getDay()-wd+7)%7)); return d;
}
const _holidayCache={};
function holidayMap(y){
  if(_holidayCache[y]) return _holidayCache[y];
  const map={};
  for(const h of HOLIDAYS){ const r=h.rule; const d=r.easter?easterDate(y):r.d?new Date(y,r.m-1,r.d):nthWeekday(y,r.m,r.wd,r.n); (map[ymd(d)] ||= []).push(h); }
  return (_holidayCache[y]=map);
}
const holidaysOn=ds=>holidayMap(+ds.slice(0,4))[ds]||[];

// Badges generated from your data (monthly + holidays). Defined as they're earned.
const DYN_BADGES={};
const badgeList=()=>BADGES.concat(Object.values(DYN_BADGES));
function dynamicBadges(entries, out){
  const days=[...new Set(entries.map(e=>e.date))].filter(d=>d<=today()).sort();
  const byMonth={}; days.forEach(d=>(byMonth[d.slice(0,7)] ||= []).push(d));
  for(const [ym,ds] of Object.entries(byMonth)){
    if(ds.length<MONTHLY_MIN_DAYS) continue;
    const label=parse(ym+"-01").toLocaleDateString(undefined,{month:"long",year:"numeric"}), id="month-"+ym;
    DYN_BADGES[id]={id, em:MONTH_EMOJI[+ym.slice(5)-1], name:label, desc:`Checked in on ${MONTHLY_MIN_DAYS}+ days in ${label}`};
    out[id]=ds[MONTHLY_MIN_DAYS-1];
  }
  for(const d of days) for(const h of holidaysOn(d)){
    const id="holiday-"+h.id; if(out[id]) continue;
    DYN_BADGES[id]={id, em:h.em, name:h.name, desc:`You checked in on ${h.name}. Holidays can be a lot, and you still made time for yourself.`};
    out[id]=d;
  }
}
/* Skill badges: one for each skill group, the first time you use a skill from it, plus a few for practicing */
const SKILL_GROUP_BADGES={
  pause:{em:"✋",name:"Paused",desc:"Used a skill to pause before reacting"},
  ground:{em:"🌱",name:"Grounded",desc:"Used a skill to come back to the here and now"},
  calm:{em:"🌬️",name:"Calm Body",desc:"Used a skill to calm your body"},
  ride:{em:"🌊",name:"Wave Rider",desc:"Used a skill to get through a hard moment"},
  kind:{em:"💛",name:"Kind to Me",desc:"Used a skill to be kind to yourself"},
  ask:{em:"🗣️",name:"Spoke Up",desc:"Used a skill for asking for what you need"},
  think:{em:"🧭",name:"Clear Head",desc:"Used a skill to check your thinking"},
  unstuck:{em:"🪜",name:"Unstuck",desc:"Used a skill to take a next step"},
  base:{em:"🛡️",name:"Baseline Keeper",desc:"Used a skill to protect your baseline"}
};
function skillBadges(out){
  const G=SKILLS.data?.groups; if(!G) return;
  // trying a suggested skill on a hard day: earned once, for the action, never for the rating
  const tried=Object.keys(S.nudges||{}).filter(d=>d<=today()&&S.nudges[d].some(x=>x.action==="opened")).sort()[0];
  if(tried){ DYN_BADGES["nudge-tried"]={id:"nudge-tried",em:"🫶",name:"Showed Up Anyway",desc:"Tried a suggested skill on a hard day"}; if(!out["nudge-tried"]) out["nudge-tried"]=tried; }
  const uses=Object.keys(S.skillLog||{}).filter(d=>d<=today()).sort().flatMap(d=>skillUsesOn(d).map(r=>({...r,d})));
  if(!uses.length) return;
  const add=(id,b,d)=>{ DYN_BADGES[id]={id,...b}; if(!out[id]) out[id]=d; };
  const groupOf={}; G.forEach(g=>g.skills.forEach(id=>groupOf[id]=g.id));
  const seen={}; uses.forEach(u=>{ const g=groupOf[u.id]; if(g && !seen[g]) seen[g]=u.d; });
  for(const g of G){ if(!seen[g.id]) continue;
    add("skillgroup-"+g.id, SKILL_GROUP_BADGES[g.id]||{em:g.icon||"🧰",name:g.title,desc:`Used a skill from “${g.title}”`}, seen[g.id]); }
  if(G.every(g=>seen[g.id])) add("skill-all-groups",{em:"🗃️",name:"Full Toolbox",desc:"Used a skill from every group"}, Object.values(seen).sort().pop());
  const firstHelp=uses.find(u=>u.helped==="yes"||u.helped==="little");
  if(firstHelp) add("skill-helped",{em:"🔑",name:"Found What Works",desc:"A skill helped you"}, firstHelp.d);
  const distinct=[]; uses.forEach(u=>{ if(!distinct.find(x=>x.id===u.id)) distinct.push(u); });
  if(distinct.length>=5) add("skill-5",{em:"🎒",name:"Skill Explorer",desc:"Tried 5 different skills"}, distinct[4].d);
  if(distinct.length>=10) add("skill-10",{em:"🧳",name:"Skill Collector",desc:"Tried 10 different skills"}, distinct[9].d);
  if(uses.length>=10) add("skill-uses-10",{em:"🔁",name:"Practice Makes Progress",desc:"Used skills 10 times"}, uses[9].d);
}
function monthProgress(){ // this month's progress toward its badge, for "next up" hints
  const ym=today().slice(0,7), n=new Set(S.entries.filter(e=>e.date.startsWith(ym)).map(e=>e.date)).size;
  if(n>=MONTHLY_MIN_DAYS) return null;
  const label=parse(ym+"-01").toLocaleDateString(undefined,{month:"long",year:"numeric"});
  return {b:{em:MONTH_EMOJI[+ym.slice(5)-1],name:label,desc:`Check in on ${MONTHLY_MIN_DAYS} days in ${label}`},c:n,g:MONTHLY_MIN_DAYS,r:n/MONTHLY_MIN_DAYS};
}
function nextUp(s,earned){
  const c=BADGES.filter(b=>!earned[b.id]&&b.progress).map(b=>{const [c,g]=b.progress(s);return {b,c,g,r:c/g};});
  const m=monthProgress(); if(m && m.c>0) c.push(m);
  return c.sort((a,b)=>b.r-a.r)[0];
}
function computeStats(entries, asOf=today()){
  const es = entries.filter(e=>e.date<=asOf);
  const byDate = {};
  es.forEach(e=>{ (byDate[e.date] ||= {})[e.kind]=e; });
  const dates = Object.keys(byDate).sort();
  const fullDates = dates.filter(d=>byDate[d].morning && byDate[d].night);
  const set = new Set(dates);
  const current = set.has(asOf) ? runLength(set, asOf) : runLength(set, addDays(asOf,-1));
  let comebacks=0; for(let i=1;i<dates.length;i++){ const gap=(parse(dates[i])-parse(dates[i-1]))/864e5; if(gap>=4) comebacks++; }
  const early = es.filter(e=>e.kind==="morning" && e.createdAt && ymd(new Date(e.createdAt))===e.date && new Date(e.createdAt).getHours()<9).length;
  return {
    total: es.length,
    mornings: es.filter(e=>e.kind==="morning").length,
    nights: es.filter(e=>e.kind==="night").length,
    fullDays: fullDates.length,
    current, longest: longestRun(dates), longestFull: longestRun(fullDates),
    comebacks, early,
    proud: es.filter(e=>e.kind==="night" && (e.answers.proud_text||"").trim()).length,
    backups: (S.backups||[]).filter(d=>d<=asOf).length,
    shares: (S.shares||[]).filter(d=>d<=asOf).length,
    reminders: Object.values(S.reminders||{}).filter(r=>r?.date && r.date<=asOf).length,
    skills: S.skillDate && S.skillDate<=asOf ? 1 : 0,
    homeScreen: S.homeDate && S.homeDate<=asOf ? 1 : 0,
    started: S.startDate && S.startDate<=asOf ? 1 : 0,
    insights: (S.insights||[]).filter(d=>d<=asOf).length,
    feelings: es.filter(e=>Array.isArray(e.answers.emotional_feelings) && e.answers.emotional_feelings.length).length,
    complete: es.filter(isComplete).length,
    holidays: new Set(dates.flatMap(d=>holidaysOn(d).map(h=>h.id))).size,
    allScales: es.filter(e=>FORMS[e.kind].sections.filter(x=>x.scale).every(x=>e.answers[x.scale.id])).length,
    ...affStats(asOf),
    byDate, dates,
  };
}
/* Affirmation reading history: S.affLog = { "YYYY-MM-DD": [ids revealed] } */
function affStats(asOf){
  const days=Object.keys(S.affLog||{}).filter(d=>d<=asOf && S.affLog[d].length).sort();
  const set=new Set(days), types={}; (AFF.data?.affirmations||[]).forEach(a=>types[a.id]=a.type);
  const sugg=new Set(); days.forEach(d=>S.affLog[d].forEach(id=>{ if(types[id]==="suggestion") sugg.add(id); }));
  return { affDays:days.length, affLongest:longestRun(days), affSuggest:sugg.size,
           affCurrent: set.has(asOf)?runLength(set,asOf):runLength(set,addDays(asOf,-1)) };
}
function earnedBadges(entries){
  // returns {badgeId: dateEarned}
  const out={}; const dates=[...new Set(entries.map(e=>e.date).concat(Object.keys(S.affLog||{}),S.backups||[],S.shares||[],Object.values(S.reminders||{}).map(r=>r.date).filter(Boolean),S.homeDate?[S.homeDate]:[],S.startDate?[S.startDate]:[],S.insights||[],S.skillDate?[S.skillDate]:[]))].filter(d=>d<=today()).sort();
  for(const d of dates){
    const s=computeStats(entries,d);
    for(const b of BADGES) if(!out[b.id] && b.test(s)) out[b.id]=d;
    if(Object.keys(out).length===BADGES.length) break;
  }
  dynamicBadges(entries,out);
  skillBadges(out);
  dailyLogBadges(out);
  return out;
}

/* =========================================================
   5. APP STATE + RENDERING
   ========================================================= */
const S = { histDay:null, affLog:{}, skillLog:{}, backups:[], homeDate:null, startDate:null, startAt:null, visits:{}, insights:[], nudges:{}, logs:{}, logCfg:null, shares:[], reminders:{}, prefs:{affMode:"popup",colorMode:"standard",skillNudge:true,showWriting:false,dailyLog:true,morningStart:5,morningEnd:12,nightStart:17,nightEnd:24}, store:null, entries:[], view:"today", form:null, cal:new Date() };
const $app = document.getElementById("app");

function scrollToHash(){
  const h=decodeURIComponent((location.hash||"").slice(1)); if(!/^about-[a-z-]+$/.test(h)) return false;
  if(S.view!=="about"){ S.view="about"; S.form=null; document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.v==="about")); render(); }
  const el=document.getElementById(h); if(el){ el.scrollIntoView({behavior:"smooth",block:"start"}); el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }
  return true;
}
window.addEventListener("hashchange",scrollToHash);
function setView(v){ if(v!=="about" && /^#about-/.test(location.hash)){ try{ history.replaceState(null,"",location.pathname+location.search); }catch(e){} }
  if(v==="badges") return showBadges();
  if(v!=="history") S.entryDay=null;
  S.view=v; S.form=null; document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.v===v)); render(); window.scrollTo(0,0); }
document.getElementById("tabs").addEventListener("click",e=>{ const b=e.target.closest("button"); if(b) setView(b.dataset.v); });

function getEntry(date,kind){ return S.entries.find(e=>e.date===date && e.kind===kind); }
function avgRating(e){ const v=Object.entries(e.answers).filter(([k])=>k.endsWith("_scale")).map(([,v])=>+v).filter(Boolean); return v.length?(v.reduce((a,b)=>a+b,0)/v.length):null; }

function render(){
  ({today:renderToday, skills:renderSkills, history:renderHistory, settings:renderSettings, about:renderAbout})[S.view]();
  if(S.view==="today" && pendingCelebration.length && !S.form){ const b=pendingCelebration; pendingCelebration=[]; setTimeout(()=>celebrate(b,computeStats(S.entries)),250); }
  if(S.form) renderForm(); else closeSheet();
}

function renderToday(){
  const t=today(), s=computeStats(S.entries), m=getEntry(t,"morning"), n=getEntry(t,"night");
  const h=new Date().getHours(), morningOpen=isOpen("morning",h), nightOpen=isOpen("night",h);
  document.getElementById("greeting").textContent = h<12?"Good morning. What's your intention today?": h<18?"Good afternoon. Checking in with yourself?":"Good evening. Time to reflect on the day.";
  const earned=earnedBadges(S.entries);
  const days=[...Array(7)].map((_,i)=>addDays(t,i-6));
  $app.innerHTML = `
    <div class="grid stats">
      <div class="card stat streak"><div class="n">${s.current}🔥</div><div class="l">day streak</div></div>
      <div class="card stat"><div class="n">${s.longest}</div><div class="l">longest<span class="hide-sm"> streak</span></div></div>
      <div class="card stat"><div class="n">${s.total}</div><div class="l">check-ins</div></div>
      <button class="card stat stat-link" id="toBadges"><div class="n">${Object.keys(earned).length}🏅</div><div class="l">${Object.keys(earned).length===1?"badge":"badges"}<span class="hide-sm"> earned</span> <span class="go-arrow">→</span></div></button>
    </div>
    ${roughDayHTML()}
    ${holidayBannerHTML(earned)}
    ${visitNudgeHTML()}
    ${S.prefs.affMode==="embedded"?affirmCardHTML():affEntryHTML()}
    <div class="grid checkins">
      ${ciCard("morning",m,morningOpen,"Set the tone for your day","Start check-in →",closedMsg("morning"))}
      ${ciCard("night",n,nightOpen,"Look back on how today went","Start reflection →",closedMsg("night"))}
    </div>
    ${dailyLogBoxHTML()}
    ${skillLinkHTML()}
    <div class="card" style="margin-top:14px">
      <div class="shelf-head"><span class="small muted">Your week on the shelf</span>
        <span class="legend"><span><i style="background:var(--morning)"></i>Morning</span><span><i class="lg-n" style="background:var(--night)"></i>Night</span></span></div>
      ${shelfHTML(days,s,t)}
      ${nextBadgeHint(s,earned)}
    </div>
    ${storeNote()}
  `;
  $app.querySelectorAll("[data-open]:not([disabled])").forEach(b=>b.onclick=()=>openForm(b.dataset.open,t));
  scheduleWindowFlip();
  $app.querySelectorAll(".book[data-d]").forEach(b=>b.onclick=()=>dayPicker(b.dataset.d));
  document.getElementById("toBadges").onclick=()=>showBadges();
  const ae=document.getElementById("affEntry"); if(ae) ae.onclick=()=>openAffSheet(false);
  if(S.prefs.affMode==="embedded") bindAffirm();
  const qb=document.getElementById("quickBackup"); if(qb) qb.onclick=downloadBackup;
  bindSkillLink();
  bindDailyLogBox();
}
/* Time windows (each person can change these in Settings):
   morning intention: midnight until prefs.morningEnd · nightly reflection: prefs.nightStart until midnight. 24h clock. */
/* Each check-in has its own window: start ≤ hour < end, 1–8 hours long, no overlap, ending by midnight (24). */
const WIN_MIN = 1, WIN_MAX = 8;
function win(kind){ const P=S.prefs; return kind==="morning" ? [P.morningStart,P.morningEnd] : [P.nightStart,P.nightEnd]; }
function isOpen(kind,h=new Date().getHours()){ const [a,b]=win(kind); return h>=a && h<b; }
function closedMsg(kind,h=new Date().getHours()){
  const [a,b]=win(kind); return h<a ? `Opens at ${hourLabel(a)}` : `Closed at ${hourLabel(b)} · back tomorrow`;
}
function fixWindows(p){ // keep every window valid: 1–8 hours, morning before night, night ends by midnight
  const cl=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  p.morningStart=cl(p.morningStart,0,22);
  p.morningEnd=cl(p.morningEnd,p.morningStart+WIN_MIN,Math.min(p.morningStart+WIN_MAX,23));
  p.nightStart=cl(p.nightStart,p.morningEnd,23);
  p.nightEnd=cl(p.nightEnd,p.nightStart+WIN_MIN,Math.min(p.nightStart+WIN_MAX,24));
  return p;
}
const hourLabel=h=>h===12?"noon":h%24===0&&h?"midnight":new Date(2000,0,1,h).toLocaleTimeString(undefined,{hour:"numeric"});
function ciCard(kind,entry,open,blurb,cta,closedMsg){
  const F=FORMS[kind];
  if(entry) return `<button class="card ci ${kind} done ${open?"":"past"}" data-open="${kind}">
      <span class="ico">${F.icon}</span><span class="ci-title">${F.title}</span>
      <span class="st">Logged · avg ${avgRating(entry)?.toFixed(1)??"–"}/5</span>
      <span class="go">${open?"Review / edit →":"Review →"}</span></button>`;
  return `<button class="card ci ${kind} ${open?"":"closed"}" data-open="${kind}" ${open?"":"disabled aria-disabled=\"true\""}>
      <span class="ico">${F.icon}</span><span class="ci-title">${F.title}</span>
      <span class="st">${open?blurb:closedMsg}</span>
      ${open?`<span class="go">${cta}</span>`:""}</button>`;
}
// Re-render Today when the clock crosses midnight or the cutoff
let flipTimer=null;
function scheduleWindowFlip(){
  clearTimeout(flipTimer);
  const now=new Date(), next=new Date(now);
  const h=now.getHours(), b=[...win("morning"),...win("night")].filter(x=>x>h&&x<24).sort((a,c)=>a-c)[0];
  if(b!==undefined) next.setHours(b,0,5,0); else { next.setDate(next.getDate()+1); next.setHours(0,0,5,0); }
  flipTimer=setTimeout(()=>{ if(!S.form && S.view==="today") render(); }, next-now);
}
function holidayBannerHTML(earned){
  const hs=holidaysOn(today()); if(!hs.length) return "";
  const h=hs[0], got=earned["holiday-"+h.id] && S.entries.some(e=>e.date===today());
  return `<div class="note holiday">${h.em} <b>Happy ${h.name}.</b> ${got?"You checked in today. Be gentle with yourself and enjoy the day.":"Holidays can be a lot. A few minutes for yourself today earns a holiday badge."}</div>`;
}
const BOOK_HEIGHTS=[74,82,66,78,84,70,76];   // Sun..Sat, in px
/* Last 7 days as books on a shelf, between two bookends. Top of the spine = morning, bottom = night. */
function shelfHTML(days,s,t){
  const books=days.map(d=>{
    const r=s.byDate[d]||{}, m=!!r.morning, n=!!r.night;
    const h=BOOK_HEIGHTS[parse(d).getDay()];            // each weekday keeps its own height as the week rolls along
    const name=parse(d).toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"});
    const what=m&&n?"morning and night":m?"morning":n?"night":"no check-ins";
    return `<button class="book ${m||n?"":"empty"} ${d===t?"today":""}" data-d="${d}" style="height:${h}px" aria-label="${name}: ${what}">
        <span class="b-m ${m?"on":""}"></span><span class="b-n ${n?"on":""}"></span></button>`;
  }).join("");
  const labels=days.map(d=>`<span class="${d===t?"today":""}">${parse(d).toLocaleDateString(undefined,{weekday:"narrow"})}</span>`).join("");
  return `<div class="shelf"><span class="bookend l" aria-hidden="true"></span><div class="books">${books}</div><span class="bookend r" aria-hidden="true"></span></div>
    <div class="plank" aria-hidden="true"></div><div class="shelf-days">${labels}</div>`;
}
function nextBadgeHint(s,earned){
  const next = nextUp(s,earned);
  if(!next) return "";
  return `<div class="note">Next up: <b>${next.b.em} ${next.b.name}</b> — ${next.b.desc.toLowerCase()} (${Math.min(next.c,next.g)}/${next.g})</div>`;
}
function storeNote(){
  const d=lastBackup(), days=d?Math.round((parse(today())-parse(d.slice(0,10)))/864e5):null;
  if(!S.entries.length || (days!==null && days<14)) return "";
  return `<div class="note warn backup-note">${IS_NATIVE?"Entries are saved on this iPhone.":"Entries are saved in this browser only."} ${d?`Your last backup was ${days} days ago.`:"You haven't downloaded a backup yet."} <button class="linkbtn" id="quickBackup">Download backup</button></div>`;
}

/* =========================================================
   DAILY AFFIRMATIONS — content lives in data/affirmations.json.
   Counts are kept per visitor in their own browser (no server):
   how many affirmations they've revealed today and how many
   visits they've made today. Both reset at local midnight.
   ========================================================= */
const AFF_KEY="ir_affirm_v1";
const AFF={data:null};
const AFF_FALLBACK={ settings:{dailyLimit:3,visitNudgeAfter:5},
  affirmations:[{id:"f1",type:"affirmation",text:"Showing up for myself today, in any small way, is enough."},
                {id:"f2",type:"suggestion",text:"Step outside for five minutes and let daylight hit your face."},
                {id:"f3",type:"affirmation",text:"I am allowed to begin again, as many times as I need."}],
  breakReminders:["That's your affirmations for today. Time for a screen break."],
  visitNudges:["You've stopped by quite a few times today. Maybe step away from the screen for a while."] };
async function loadAffirmations(){
  try{ const r=await fetch("data/affirmations.json",{cache:"no-cache"}); if(!r.ok) throw 0; const d=await r.json(); if(!Array.isArray(d.affirmations)||!d.affirmations.length) throw 0; AFF.data=d; }
  catch(e){ AFF.data=AFF_FALLBACK; }
}
function affState(){
  let st=null; try{ st=JSON.parse(localStorage.getItem(AFF_KEY)||"null"); }catch(e){}
  if(!st||st.date!==today()) st={date:today(),shown:[],visits:0};
  return st;
}
function affSave(st){ try{ localStorage.setItem(AFF_KEY,JSON.stringify(st)); }catch(e){} }
function countVisit(){ // once per browser tab per day; reloading the same tab doesn't count again
  try{ if(sessionStorage.getItem("ir_visit")===today()) return; sessionStorage.setItem("ir_visit",today()); }catch(e){}
  const st=affState(); st.visits++; affSave(st);
}
function seeded(str){ let h=1779033703^str.length; for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19;}
  return ()=>{ h=Math.imul(h^h>>>16,2246822507); h=Math.imul(h^h>>>13,3266489909); h^=h>>>16; return (h>>>0)/4294967296; }; }
function dailyOrder(){ // everyone gets the same order on the same day
  const list=AFF.data.affirmations, rnd=seeded("bookends-"+today()), idx=list.map((_,i)=>i);
  for(let i=idx.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [idx[i],idx[j]]=[idx[j],idx[i]]; }
  return idx.map(i=>list[i]);
}
const pickByDay=(arr,salt=0)=>arr[(parseInt(today().replace(/-/g,""),10)+salt)%arr.length];
function untilTomorrow(){ const n=new Date(), m=new Date(n); m.setHours(24,0,0,0); const mins=Math.round((m-n)/6e4); return mins>=60?`${Math.floor(mins/60)}h ${mins%60}m`:`${mins}m`; }
function affLimit(){ return Math.max(1, +AFF.data.settings?.dailyLimit || 3); }
function visitNudgeHTML(){
  if(!AFF.data) return "";
  const st=affState(), after=+AFF.data.settings?.visitNudgeAfter||0;
  if(!after || st.visits<=after) return "";
  return `<div class="note nudge">🌿 ${esc(pickByDay(AFF.data.visitNudges||AFF_FALLBACK.visitNudges))} <span class="muted">(${st.visits} visits today)</span></div>`;
}
function affirmCardHTML(){
  if(!AFF.data) return "";
  const st=affState(), lim=affLimit(), order=dailyOrder(), n=Math.min(st.shown.length,lim);
  const idx=(AFF.viewIdx!=null && AFF.viewIdx<n) ? AFF.viewIdx : n-1;   // which of today's affirmations is on screen
  const dots=[...Array(lim)].map((_,i)=> i<n
      ? `<button class="aff-dot on ${i===idx?"cur":""}" data-i="${i}" aria-label="Show affirmation ${i+1}" ${i===idx?'aria-current="true"':""}></button>`
      : `<i></i>`).join("");
  const nav = n>1
    ? `<span class="aff-nav"><button class="aff-arrow" data-step="-1" ${idx===0?"disabled":""} aria-label="Previous affirmation">‹</button><span class="aff-dots">${dots}</span><button class="aff-arrow" data-step="1" ${idx===n-1?"disabled":""} aria-label="Next affirmation">›</button></span>`
    : `<span class="aff-dots" role="img" aria-label="${n} of ${lim} today">${dots}</span>`;
  const foot=`<div class="aff-foot">${nav}<span>${n} of ${lim} today · ${st.visits} visit${st.visits===1?"":"s"} today${(()=>{const c=affStats(today()).affCurrent;return c>1?` · ☀️ ${c}-day reading streak`:"";})()}</span></div>`;
  if(n===0) return `<section class="card aff" id="aff">
      <div class="aff-label">🌤️ Today's affirmation</div>
      <p class="aff-hint">A thought for your day is waiting. You get ${lim} a day, then it's time for a screen break.</p>
      <button class="btn" id="affReveal">Reveal today's affirmation</button>${foot}</section>`;
  const a=order[idx%order.length], D=a.area&&DIMENSIONS[a.area];
  const more = n<lim
    ? `<button class="btn ghost" id="affMore">One more <span class="muted">(${lim-n} left)</span></button>`
    : `<div class="aff-break"><b>📵 Time for a tech break</b><p>${esc(pickByDay(AFF.data.breakReminders||AFF_FALLBACK.breakReminders,n))}</p><span class="small muted">New affirmations in ${untilTomorrow()}</span></div>`;
  return `<section class="card aff ${a.type==="suggestion"?"sugg":""}" id="aff">
      <div class="aff-label">${a.type==="suggestion"?"🌱 Wellness suggestion":"🌤️ Today's affirmation"}${D?` <span class="aff-area" style="--dc:${D.color}">${D.icon} ${D.label}</span>`:""}${n>1?` <span class="aff-pos">${idx+1} of ${n}</span>`:""}</div>
      <blockquote class="aff-text">${esc(a.text)}</blockquote>
      ${a.source?.url&&/^https:\/\//.test(a.source.url)?`<a class="aff-src" href="${esc(a.source.url)}" target="_blank" rel="noopener noreferrer">Inspired by ${esc(a.source.name||"source")} ↗</a>`:""}
      ${more}${foot}</section>`;
}
const AFF_META_KEY="meta_affirmations";
/* Days a backup was downloaded (for the Safe Keeping badge). Not part of the backup file itself. */
const BACKUPS_META_KEY="meta_backups";
/* Running inside the iPhone app (Capacitor) rather than a browser. The Home Screen tips and badge are for the website. */
const IS_NATIVE=(()=>{ try{ return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); }catch(e){ return false; } })();
document.documentElement.classList.toggle("native",IS_NATIVE);
/* App lock (iPhone app only): asks for Face ID, Touch ID or the passcode on launch and after a minute away.
   The check happens on the phone (the BookendsLock plugin in app/ios); nothing about it is stored or sent anywhere. */
const LOCK_AFTER_MS=60*1000;
const LOCK={kind:"Face ID", available:false, locked:false, hiddenAt:0, busy:false, inerted:[], watch:null};
const lockNative=(method,opts)=>window.Capacitor.nativePromise("BookendsLock",method,opts||{});
async function lockStatus(){
  if(!IS_NATIVE) return;
  try{ const r=await lockNative("status"); LOCK.available=!!r.available; LOCK.kind=r.type==="faceID"?"Face ID":r.type==="touchID"?"Touch ID":"your passcode"; }
  catch(e){ LOCK.available=false; }
  const b=document.getElementById("lockGo"); if(b) b.textContent=`Unlock with ${LOCK.kind}`;
}
async function lockAuth(reason){
  if(LOCK.busy) return false; LOCK.busy=true;
  try{ const r=await lockNative("authenticate",{reason}); return !!(r&&r.ok); }catch(e){ return false; }
  finally{ LOCK.busy=false; }
}
function lockPrefOn(){ // readable before the rest of the data loads, so the lock covers the screen right away
  if(S.prefs && S.prefs.appLock) return true;
  try{ return JSON.parse(localStorage.getItem("ir_prefs")||"{}").appLock===true; }catch(e){ return false; }
}
function showLock(){
  if(!IS_NATIVE || LOCK.locked || !lockPrefOn()) return;
  LOCK.locked=true;
  const el=document.createElement("div"); el.id="appLock";
  el.setAttribute("role","dialog"); el.setAttribute("aria-modal","true"); el.setAttribute("aria-labelledby","lockTitle");
  const mark=document.querySelector("svg.mark")?.cloneNode(true);
  if(mark){ mark.removeAttribute("role"); mark.removeAttribute("aria-label"); mark.setAttribute("aria-hidden","true"); mark.setAttribute("class","mark lock-mark"); }
  el.innerHTML=`<div class="lock-in">${mark?mark.outerHTML:""}<h2 id="lockTitle">Bookends is locked</h2>
    <p class="muted">Your journal stays private until you unlock it.</p>
    <button class="btn" id="lockGo">Unlock with ${esc(LOCK.kind)}</button></div>`;
  LOCK.inerted=[...document.body.children].filter(c=>!c.inert); LOCK.inerted.forEach(c=>c.inert=true);
  document.body.appendChild(el);
  // pop-ups that open while locked (an affirmation, a badge) stay behind the lock too
  LOCK.watch=new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{ if(n.nodeType===1 && n!==el && !n.inert){ n.inert=true; LOCK.inerted.push(n); } })));
  LOCK.watch.observe(document.body,{childList:true});
  el.querySelector("#lockGo").onclick=unlockApp;
  el.querySelector("#lockGo").focus();
  unlockApp();
}
async function unlockApp(){
  if(!(await lockAuth("Unlock your journal"))) return;
  LOCK.watch?.disconnect(); LOCK.watch=null;
  LOCK.inerted.forEach(c=>c.inert=false); LOCK.inerted=[];
  document.getElementById("appLock")?.remove(); LOCK.locked=false;
}
if(IS_NATIVE){
  document.addEventListener("visibilitychange",()=>{
    if(document.visibilityState==="hidden") LOCK.hiddenAt=Date.now();
    else { if(LOCK.hiddenAt && Date.now()-LOCK.hiddenAt>LOCK_AFTER_MS) showLock(); scheduleReminders(); }
  });
}
/* First day Bookends was opened from the Home Screen (installed web app), for the Right at Home badge. */
const HOME_META_KEY="meta_homescreen";
const isHomeScreenApp=()=>{ try{ return navigator.standalone===true || matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches; }catch(e){ return false; } };
function noteHomeScreen(){ // returns any badges this newly earns
  if(S.homeDate || !isHomeScreenApp()) return [];
  const before=earnedBadges(S.entries); S.homeDate=today();
  const doc={key:HOME_META_KEY,kind:"meta",date:S.homeDate,updatedAt:new Date().toISOString(),v:1};
  affSaving=affSaving.then(()=>S.store.save(doc)).catch(()=>{});
  const after=earnedBadges(S.entries); return badgeList().filter(b=>after[b.id]&&!before[b.id]);
}
/* Visits: when Bookends was opened, kept privately with the rest of the data (same storage, backups, Delete all).
   History shows only how many times per day; the timestamps are kept for later analysis (by you, an AI, or a provider).
   A visit counts at most once per 30 minutes, so reloads and quick app switches don't inflate it. */
const VISITS_META_KEY="meta_visits", VISIT_GAP_MS=30*60*1000, VISITS_PER_DAY_MAX=48;
function cleanVisits(v){
  const out={}; if(!v||typeof v!=="object") return out;
  for(const [d,list] of Object.entries(v)) if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&Array.isArray(list)){
    const ok=[...new Set(list.map(String).filter(t=>!isNaN(new Date(t))))].sort().slice(-VISITS_PER_DAY_MAX); if(ok.length) out[d]=ok; }
  return out;
}
function saveVisits(){
  const doc={key:VISITS_META_KEY,kind:"meta",visits:S.visits,updatedAt:new Date().toISOString(),v:1};
  affSaving=affSaving.then(()=>S.store.save(doc)).catch(()=>{});
}
function lastVisitAt(){ let m=""; for(const list of Object.values(S.visits)) { const t=list[list.length-1]; if(t>m) m=t; } return m; }
function recordVisit(){
  if(!S.store) return false;
  const now=new Date(), last=lastVisitAt();
  if(last && now-new Date(last)<VISIT_GAP_MS) return false;
  const d=today(); (S.visits[d] ||= []).push(now.toISOString()); S.visits[d]=S.visits[d].slice(-VISITS_PER_DAY_MAX);
  saveVisits(); return true;
}
const visitCount=d=>(S.visits[d]||[]).length;
const visitText=n=>n===1?"Opened Bookends once":`Opened Bookends ${n} times`;
const START_META_KEY="meta_started";
function noteStarted(date){ // First Steps badge: tapping "Get started" (or, for people who were here before the welcome, their first day)
  if(S.startDate) return [];
  const before=earnedBadges(S.entries); S.startDate=date||today(); S.startAt=date?null:new Date().toISOString();
  const doc={key:START_META_KEY,kind:"meta",date:S.startDate,...(S.startAt?{at:S.startAt,firstVisit:true}:{}),updatedAt:new Date().toISOString(),v:1};
  if(S.startAt) console.info(`[Bookends] First visit: started ${S.startAt}`);
  affSaving=affSaving.then(()=>S.store.save(doc)).catch(()=>{});
  const after=earnedBadges(S.entries); return badgeList().filter(b=>after[b.id]&&!before[b.id]);
}
/* Days the data file (for AI or a provider) was downloaded, for the Curious Mind badge. */
const INSIGHTS_META_KEY="meta_insights";
function noteInsights(){
  const before=earnedBadges(S.entries);
  if(!S.insights.includes(today())){ S.insights=[...S.insights,today()].sort();
    const doc={key:INSIGHTS_META_KEY,kind:"meta",days:S.insights,updatedAt:new Date().toISOString(),v:1};
    affSaving=affSaving.then(()=>S.store.save(doc)).catch(()=>{}); }
  const after=earnedBadges(S.entries), fresh=badgeList().filter(b=>after[b.id]&&!before[b.id]);
  if(fresh.length){ if(!S.form) render(); celebrate(fresh,computeStats(S.entries)); return true; }
  return false;
}
/* Days a provider summary (report or data) was downloaded, for the In This Together badge. */
const SHARES_META_KEY="meta_shares";
function noteShare(){ // records today and celebrates any new badge; returns true if one was shown
  const before=earnedBadges(S.entries);
  if(!(S.shares||[]).includes(today())){ S.shares=[...(S.shares||[]),today()].sort();
    const doc={key:SHARES_META_KEY,kind:"meta",days:S.shares,updatedAt:new Date().toISOString(),v:1};
    affSaving=affSaving.then(()=>S.store.save(doc)).catch(()=>{}); }
  const after=earnedBadges(S.entries), fresh=badgeList().filter(b=>after[b.id]&&!before[b.id]);
  if(fresh.length){ if(!S.form) render(); celebrate(fresh,computeStats(S.entries)); return true; }
  return false;
}
/* Calendar reminders: a repeating daily event (.ics) at the start of a check-in window. No server involved.
   S.reminders = { morning:{hour, date}, night:{hour, date} } remembers what was set, for the status line and the badge. */
const REMINDERS_META_KEY="meta_reminders";
let pendingCelebration=[];   // badges to celebrate the next time the Today screen shows
function icsText(kind){
  const [a,b]=win(kind), now=new Date(), pad=n=>String(n).padStart(2,"0");
  const start=`${today().replace(/-/g,"")}T${pad(a)}0000`;   // floating local time, so it follows the phone's time zone
  const stamp=now.toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"");
  const esc=t=>t.replace(/\\/g,"\\\\").replace(/([,;])/g,"\\$1").replace(/\n/g,"\\n");
  const until=b===24?"midnight":hourLabel(b), url=location.origin.startsWith("http")?location.origin+"/":"https://bookends.day/";
  const title=kind==="morning"?"🌅 Morning intention":"🌙 Nightly reflection";
  const body=kind==="morning"?`Your morning window is open until ${until}. Take a few minutes to set an intention. ${url}`:`Your evening window is open until ${until}. Take a few minutes to look back on today. ${url}`;
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Bookends//Reminders//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH",
    "BEGIN:VEVENT",`UID:bookends-${kind}-reminder@bookends.day`,`DTSTAMP:${stamp}`,`DTSTART:${start}`,"DURATION:PT15M","RRULE:FREQ=DAILY",
    `SUMMARY:${esc(title)}`,`DESCRIPTION:${esc(body)}`,`URL:${url}`,"TRANSP:TRANSPARENT",
    "BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:${esc(title)}`,"TRIGGER:PT0M","END:VALARM",
    "END:VEVENT","END:VCALENDAR",""].join("\r\n");
}
async function setReminder(kind){
  const ok=await saveFile(`bookends-${kind}-reminder.ics`, icsText(kind), "text/calendar");
  if(!ok) return;
  const before=earnedBadges(S.entries);
  S.reminders={...(S.reminders||{}), [kind]:{hour:win(kind)[0], date:(S.reminders?.[kind]?.date)||today()}};
  const doc={key:REMINDERS_META_KEY,kind:"meta",reminders:S.reminders,updatedAt:new Date().toISOString(),v:1};
  affSaving=affSaving.then(()=>S.store.save(doc)).catch(()=>{});
  const after=earnedBadges(S.entries), fresh=badgeList().filter(b=>after[b.id]&&!before[b.id]);
  if(fresh.length) pendingCelebration.push(...fresh);
  render();
  toast(`${kind==="morning"?"Morning":"Nightly"} reminder downloaded. Open it to add it to your calendar.`);
}
/* iPhone app reminders: local notifications scheduled on the phone (the BookendsReminders plugin in app/ios).
   A week is kept scheduled and rebuilt whenever check-ins, the daily log, windows or reminder settings change,
   so a reminder never goes off for something already done. The lock screen text never includes anything written.
   S.reminders also stores { on, date } per kind here (morning, night, log); log has a time like "20:00". */
const REM_DAYS=7;
const REM_TEXT={
  morning:["Good morning. Your intention is waiting. ☀️","A fresh page for a new day. Set your intention when you're ready. 🌅","Morning! What would make today feel good? ☀️","Start the day on purpose: your morning check-in is open. 🌅"],
  night:["Time to wind down with tonight's reflection. 🌙","How did today go? Your evening check-in is open. 🌙","A few quiet minutes to look back on the day. ✨","Close the day kindly: your reflection is ready. 🌙"],
  log:["Your daily log is ready when you are. 📓","A minute for your daily log? 📓","Checking in with yourself: your daily log is open. 📓"],
};
const remOn=k=>!!(S.reminders?.[k]?.on);
const remLogTime=()=>{ const t=S.reminders?.log?.time; return /^\d{2}:\d{2}$/.test(t||"")?t:"20:00"; };
const remCall=(method,opts)=>window.Capacitor.nativePromise("BookendsReminders",method,opts||{});
let remTimer=null;
function remindersMaybeChanged(e){
  if(!IS_NATIVE || !e) return;
  if(FORMS[e.kind] || e.kind==="log" || [PREFS_KEY,LOG_CFG_KEY,REMINDERS_META_KEY].includes(e.key)){ clearTimeout(remTimer); remTimer=setTimeout(scheduleReminders,300); }
}
async function scheduleReminders(){
  if(!IS_NATIVE) return;
  const now=new Date(), items=[], clear=[];
  const done=(k,ds)=>k==="log"?!!S.logs?.[ds]:S.entries.some(e=>e.date===ds&&e.kind===k);
  for(let i=0;i<REM_DAYS;i++){
    const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i), ds=ymd(d), n=Math.floor(d.getTime()/864e5);
    const add=(k,h,m)=>{
      const id=`bk-${k}-${ds}`;
      if(done(k,ds)){ if(i===0) clear.push(id); return; }
      const at=new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,m||0); if(at<=now) return;
      items.push({id, at:at.getTime(), title:"Bookends", body:REM_TEXT[k][n%REM_TEXT[k].length]});
    };
    if(remOn("morning")) add("morning",win("morning")[0]);
    if(remOn("night")) add("night",win("night")[0]);
    if(remOn("log") && S.prefs.dailyLog!==false && logCfg().setup){ const [h,m]=remLogTime().split(":").map(Number); add("log",h,m); }
  }
  try{ await remCall("replace",{items,clear}); }catch(e){}
}
function saveReminders(){
  const doc={key:REMINDERS_META_KEY,kind:"meta",reminders:S.reminders,updatedAt:new Date().toISOString(),v:1};
  affSaving=affSaving.then(()=>S.store.save(doc)).catch(()=>{});
}
async function remAllowed(){ // asks the first time; after that iOS remembers the answer
  try{
    let st=(await remCall("permission")).status;
    if(st==="prompt") st=(await remCall("request")).granted?"granted":"denied";
    return st==="granted";
  }catch(e){ return false; }
}
async function setNativeReminder(kind,on){
  if(on && !(await remAllowed())){ toast("Notifications are off for Bookends. Turn them on in your iPhone's Settings → Notifications → Bookends."); render(); return; }
  const before=earnedBadges(S.entries), prev=S.reminders?.[kind]||{};
  S.reminders={...(S.reminders||{}), [kind]:{...prev, on, date:prev.date||(on?today():undefined), ...(kind==="log"?{time:remLogTime()}:{hour:win(kind)[0]})}};
  if(!S.reminders[kind].date) delete S.reminders[kind].date;
  saveReminders();
  const after=earnedBadges(S.entries), fresh=badgeList().filter(b=>after[b.id]&&!before[b.id]);
  if(fresh.length) pendingCelebration.push(...fresh);
  render();
  if(on) toast(kind==="log"?`Daily log reminder set for ${remTimeLabel(remLogTime())}.`:`${kind==="morning"?"Morning":"Evening"} reminder set for ${hourLabel(win(kind)[0])}.`);
}
const remTimeLabel=t=>{ const [h,m]=t.split(":").map(Number); return new Date(2000,0,1,h,m).toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"}); };
function nativeReminderCardHTML(){
  const row=(k,em,title,desc)=>`<label class="pref" style="border-top:0;padding:4px 2px"><span><b>${em} ${title}</b><span class="small muted">${desc}</span></span><input type="checkbox" class="switch" data-rem="${k}" ${remOn(k)?"checked":""}></label>`;
  const logReady=LOG.data && S.prefs.dailyLog!==false && logCfg().setup;
  const times=[]; for(let h=6;h<24;h++) for(const m of [0,30]) times.push(`${String(h).padStart(2,"0")}:${m?"30":"00"}`);
  return `<div class="card" style="margin-top:14px" id="reminderCard">
      <h2 style="font-size:1.15rem">Reminders</h2>
      <p class="small muted">A gentle nudge when each check-in opens, skipped on days you've already done it. Reminders are set up on this iPhone, and the lock screen never shows anything you've written.</p>
      ${row("morning","🌅","Morning intention",`At ${hourLabel(win("morning")[0])}, when your morning window opens.`)}
      ${row("night","🌙","Nightly reflection",`At ${hourLabel(win("night")[0])}, when your evening window opens.`)}
      ${logReady?`${row("log","📓","Daily log",`At ${remTimeLabel(remLogTime())}, if you haven't filled it in yet.`)}
        ${remOn("log")?`<label class="log-field" style="margin:4px 2px 0"><span class="small">Daily log reminder time</span><select id="remLogTime">${times.map(t=>`<option value="${t}" ${t===remLogTime()?"selected":""}>${remTimeLabel(t)}</option>`).join("")}</select></label>`:""}`:""}
    </div>`;
}
function bindNativeReminders(){
  document.querySelectorAll("[data-rem]").forEach(x=>x.onchange=()=>setNativeReminder(x.dataset.rem,x.checked));
  const t=document.getElementById("remLogTime");
  if(t) t.onchange=()=>{ S.reminders={...S.reminders, log:{...S.reminders.log, time:t.value}}; saveReminders(); render(); toast(`Daily log reminder moved to ${remTimeLabel(t.value)}.`); };
}
/* Tip jar (iPhone app only): one-time In-App Purchase tips through the BookendsTips plugin. They unlock nothing,
   and nothing about them is stored. The website has no tip jar. */
const TIP_IDS=["day.bookends.app.tip.small","day.bookends.app.tip.medium","day.bookends.app.tip.large"];
const TIP_ICON={"day.bookends.app.tip.small":"☕","day.bookends.app.tip.medium":"🥐","day.bookends.app.tip.large":"🍽️"};
let TIPS=null, tipBusy=false;
const tipCall=(method,opts)=>window.Capacitor.nativePromise("BookendsTips",method,opts||{});
async function loadTips(){
  const row=document.getElementById("tipRow"); if(!row) return;
  try{ if(!TIPS) TIPS=(await tipCall("products",{ids:TIP_IDS})).products||[]; }catch(e){ TIPS=null; }
  if(!document.getElementById("tipRow")) return;
  if(!TIPS||!TIPS.length){ row.innerHTML=`<span class="small muted">Tips aren't available right now. Thank you for thinking of it.</span>`; return; }
  row.innerHTML=TIPS.map(t=>`<button class="btn ghost tip-btn" data-tip="${esc(t.id)}"><span aria-hidden="true">${TIP_ICON[t.id]||"💛"}</span><span>${esc(t.name)}</span><b>${esc(t.price)}</b></button>`).join("");
  row.querySelectorAll("[data-tip]").forEach(b=>b.onclick=()=>leaveTip(b.dataset.tip));
}
async function leaveTip(id){
  if(tipBusy) return; tipBusy=true;
  document.querySelectorAll("[data-tip]").forEach(b=>b.disabled=true);
  let st="failed"; try{ st=(await tipCall("purchase",{id})).status; }catch(e){}
  tipBusy=false; document.querySelectorAll("[data-tip]").forEach(b=>b.disabled=false);
  if(st==="purchased") modal(`<div style="font-size:2.4rem;text-align:center" aria-hidden="true">💛</div><h2 style="text-align:center">Thank you</h2>
    <p style="text-align:center">That means a lot. I hope Bookends keeps being a good place to start and end your days.</p>
    <div class="actions" style="justify-content:center"><button class="btn" data-close>You're welcome</button></div>`);
  else if(st==="pending") toast("Your tip is waiting for approval. Thank you!");
  else if(st==="failed") toast("The tip didn't go through, and you weren't charged. Try again later.");
}
function reminderStatus(kind){
  const r=S.reminders?.[kind], a=win(kind)[0];
  if(!r) return `Goes off every day at ${hourLabel(a)}, when the window opens.`;
  if(r.hour!==a) return `Your window now opens at ${hourLabel(a)}. Set it again to update, then delete the old ${hourLabel(r.hour)} reminder from your calendar.`;
  return `✓ Set for ${hourLabel(a)}. Tap again if you need to re-add it.`;
}
function saveBackupLog(){ const doc={key:BACKUPS_META_KEY,kind:"meta",days:S.backups,updatedAt:new Date().toISOString(),v:1};
  affSaving=affSaving.then(()=>S.store.save(doc)).catch(()=>{}); }
let affSaving=Promise.resolve();
function saveAffLog(){ // one write at a time; kept with the user's entries
  const doc={key:AFF_META_KEY,kind:"meta",days:S.affLog,times:S.affTimes||{},updatedAt:new Date().toISOString(),v:1};
  affSaving=affSaving.then(()=>S.store.save(doc)).catch(()=>{});
}
function revealAffirmation(){
  const st=affState(), lim=affLimit(); if(st.shown.length>=lim) return;
  const order=dailyOrder(), id=order[st.shown.length%order.length].id; st.shown.push(id); affSave(st); AFF.viewIdx=null;
  const before=earnedBadges(S.entries);
  const day=today(); S.affLog[day]=[...new Set([...(S.affLog[day]||[]),id])];
  ((S.affTimes||(S.affTimes={}))[day] ||= {})[id] ||= new Date().toISOString();   // when it was read, for later analysis
  saveAffLog();
  const now=earnedBadges(S.entries), fresh=badgeList().filter(b=>now[b.id] && !before[b.id]);
  const el=document.getElementById("aff"); if(el){ el.outerHTML=affirmCardHTML(); document.getElementById("aff").classList.add("aff-in"); bindAffirm(); }
  refreshAffEntry();
  if(!fresh.length) return;
  if(affBg){ affPendingBadges.push(...fresh); return; } // celebrate after the pop-up closes
  setTimeout(()=>{ if(!S.form && S.view==="today"){ const y=scrollY; render(); scrollTo(0,y); } celebrate(fresh,computeStats(S.entries)); },450);
}
let affPendingBadges=[];
function bindAffirm(){
  const r=document.getElementById("affReveal"); if(r) r.onclick=revealAffirmation;
  const m=document.getElementById("affMore"); if(m) m.onclick=revealAffirmation;
  const show=i=>{ AFF.viewIdx=i; const el=document.getElementById("aff"); if(!el) return; el.outerHTML=affirmCardHTML(); document.getElementById("aff").classList.add("aff-in"); bindAffirm(); };
  document.querySelectorAll("#aff .aff-dot[data-i]").forEach(b=>b.onclick=()=>show(+b.dataset.i));
  document.querySelectorAll("#aff .aff-arrow[data-step]").forEach(b=>b.onclick=()=>{
    const st=affState(), n=Math.min(st.shown.length,affLimit()); const cur=(AFF.viewIdx!=null&&AFF.viewIdx<n)?AFF.viewIdx:n-1;
    show(Math.max(0,Math.min(n-1,cur+(+b.dataset.step))));
  });
}

/* Compact row on the Today screen; the affirmation itself opens in a pop-up */
function affEntryHTML(){
  if(!AFF.data || S.prefs.affMode!=="popup") return "";
  const st=affState(), lim=affLimit(), n=Math.min(st.shown.length,lim);
  const sub = n===0 ? "A thought for your day is waiting"
            : n<lim ? `${n} of ${lim} read today · tap for another`
            : "All set for today · tap to see it again";
  return `<button class="card aff-entry ${n>=lim?"done":""}" id="affEntry">
      <span class="ae-ico">🌤️</span>
      <span class="ae-txt"><b>Today's affirmation</b><span class="small muted">${sub}</span></span>
      <span class="ae-go">${n===0?"Open":"View"} →</span></button>`;
}
function refreshAffEntry(){
  const el=document.getElementById("affEntry"); if(!el) return;
  el.outerHTML=affEntryHTML(); const ne=document.getElementById("affEntry"); if(ne) ne.onclick=()=>openAffSheet(false);
}
let affBg=null;
function openAffSheet(autoReveal){
  if(!AFF.data || S.prefs.affMode!=="popup") return;
  AFF.viewIdx=null;
  closeAffSheet(true);
  affBg=document.createElement("div"); affBg.className="sheet-bg aff-bg";
  affBg.innerHTML=`<div class="sheet aff-sheet" role="dialog" aria-modal="true" aria-labelledby="aff-title">
      <div class="sheet-head"><div class="sheet-title"><span class="sheet-ico">🌤️</span><div><h2 id="aff-title">Today's affirmation</h2></div></div>
        <button class="xbtn" id="affClose" aria-label="Close">✕</button></div>
      <div class="sheet-body">${affirmCardHTML()}</div>
      <div class="sheet-foot"><span class="small muted" style="margin-right:auto">Pops up once a day. <button class="linkbtn" id="affPrefs">Change</button></span><button class="btn" id="affDone">Close</button></div>
    </div>`;
  affBg.addEventListener("mousedown",e=>{ if(e.target===affBg) closeAffSheet(); });
  document.body.appendChild(affBg); document.body.classList.add("noscroll");
  affBg.querySelector("#affClose").onclick=affBg.querySelector("#affDone").onclick=()=>closeAffSheet();
  const pr=affBg.querySelector("#affPrefs"); if(pr) pr.onclick=()=>{ closeAffSheet(); setView("settings"); };
  bindAffirm();
  if(autoReveal && affState().shown.length===0) setTimeout(revealAffirmation,350);
}
function closeAffSheet(instant){
  if(!affBg) return; const bg=affBg; affBg=null;
  if(!S.form) document.body.classList.remove("noscroll");
  if(instant) return bg.remove();
  bg.classList.add("closing"); setTimeout(()=>bg.remove(),180);
  if(affPendingBadges.length){
    const fresh=affPendingBadges; affPendingBadges=[];
    setTimeout(()=>{ if(!S.form && S.view==="today"){ const y=scrollY; render(); scrollTo(0,y); } celebrate(fresh,computeStats(S.entries)); },250);
  }
}
document.addEventListener("keydown",e=>{ if(e.key==="Escape" && affBg && !modalEl){ e.preventDefault(); closeAffSheet(); } });
function maybeAutoAffirm(){ // once per day, on the first visit, unless turned off in Settings
  if(!AFF.data || S.prefs.affMode!=="popup" || S.view!=="today" || S.form) return;
  const st=affState(); if(st.autoShown || st.shown.length) return;
  st.autoShown=true; affSave(st);
  setTimeout(()=>openAffSheet(true),700);
}

/* ---------- Preferences (kept in this browser) ---------- */
const PREFS_KEY="meta_prefs";
const DEFAULT_PREFS={affMode:"popup", colorMode:"standard", skillNudge:true, showWriting:false, dailyLog:true, appLock:false, morningStart:5, morningEnd:12, nightStart:17, nightEnd:24};
const AFF_MODES=["off","embedded","popup"];
function normalizePrefs(p){ // also upgrades the earlier on/off switches
  const out={...DEFAULT_PREFS, ...p};
  if(!AFF_MODES.includes(out.affMode)) out.affMode = p.affEnabled===false ? "off" : "popup";
  if(!("affMode" in p) && p.affEnabled===false) out.affMode="off";
  if(!["standard","cvd"].includes(out.colorMode)) out.colorMode="standard";
  out.skillNudge = out.skillNudge!==false;
  out.showWriting = out.showWriting===true;
  out.dailyLog = out.dailyLog!==false;
  out.appLock = out.appLock===true;
  for(const k of ["morningStart","morningEnd","nightStart","nightEnd"]) out[k]=Number.isInteger(+out[k])?+out[k]:DEFAULT_PREFS[k];
  fixWindows(out);
  delete out.affEnabled; delete out.affAuto; return out;
}
function savePrefs(){
  try{ localStorage.setItem("ir_prefs",JSON.stringify(S.prefs)); }catch(e){}
  const doc={key:PREFS_KEY,kind:"meta",prefs:S.prefs,updatedAt:new Date().toISOString(),v:1};
  affSaving=affSaving.then(()=>S.store.save(doc)).catch(()=>{});
}

/* ---------- Form: a pop-up window, one wellness area per step ---------- */
let sheetBg=null;
function sheetEl(){
  if(!sheetBg){
    sheetBg=document.createElement("div"); sheetBg.className="sheet-bg";
    sheetBg.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"></div>`;
    sheetBg.addEventListener("mousedown",e=>{ if(e.target===sheetBg) requestClose(); });
    document.body.appendChild(sheetBg); document.body.classList.add("noscroll");
  }
  return sheetBg.querySelector(".sheet");
}
function closeSheet(){
  if(!sheetBg) return;
  const bg=sheetBg; sheetBg=null; document.body.classList.remove("noscroll"); document.onkeydown=null;
  bg.classList.add("closing"); setTimeout(()=>bg.remove(),180);
}
function requestClose(){
  if(!S.form) return closeSheet();
  if(S.form.dirty) confirmBox("Discard this check-in?","Your answers haven't been saved yet.","Discard",()=>{S.form=null;render();});
  else { S.form=null; render(); }
}
function openForm(kind,date,step=0){
  const ex=getEntry(date,kind);
  S.form={kind,date,answers:{...(ex?.answers||{})},existing:!!ex,startedAt:ex?.startedAt||new Date().toISOString(),step,dirty:false,readOnly:date<today() || (date===today() && !isOpen(kind)),ideas:{},writeOpen:{},wheelCore:null,wheelOpen:false}; // locked once its window has closed (and on finished days). A check-in started while open can still be saved after the window closes.
  const F=S.form; F.feel=Array.isArray(F.answers[FEEL_KEY])?[...F.answers[FEEL_KEY]]:[]; F.feelLine=feelLine(F.feel,F.kind);
  renderForm();
}
const hasVal=v=>v!==undefined && v!==null && String(v).trim()!=="";
function sectionIds(sec){ return (sec.scale?[sec.scale.id]:[]).concat(sec.prompts.map(p=>p.id)); }
function goStep(n,dir){
  const F=S.form, N=FORMS[F.kind].sections.length;
  F.step=Math.max(0,Math.min(N-1,n)); F.dir=dir; renderForm();
}
/* ---------- Writing help: hints, tap-to-add ideas (data/suggestions.json) and the feelings wheel ---------- */
const SUG={data:null};
async function loadSuggestions(){
  try{ const r=await fetch("data/suggestions.json",{cache:"no-cache"}); if(!r.ok) throw 0; SUG.data=await r.json(); }
  catch(e){ SUG.data=null; }   // no file, no ideas: the form still works with a plain placeholder
}
const sugFor=(kind,pid)=>SUG.data?.prompts?.[kind]?.[pid]||null;
function pickIdeas(kind,pid,avoid=[]){   // pinned ideas always come first, then a random few
  const sg=sugFor(kind,pid), pinned=sg?.pinned||[], pool=(sg?.ideas||[]).filter(t=>!pinned.includes(t)), n=SUG.data?.settings?.shown||3;
  for(let i=pool.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [pool[i],pool[j]]=[pool[j],pool[i]]; }
  const fresh=pool.filter(t=>!avoid.includes(t));
  return pinned.concat((fresh.length>=n?fresh:pool).slice(0,n));
}
function ideasHTML(F,pid){
  const shown=F.ideas[pid]; if(!shown?.length) return "";
  const val=F.answers[pid]||"";
  return `<div class="ideas" data-for="${pid}"><span class="ideas-label">Ideas</span>${shown.map(t=>{ const on=val.includes(t);
    return `<button type="button" class="idea ${on?"on":""}" data-t="${esc(t)}" aria-pressed="${on}">${on?"✓":"+"} ${esc(t)}</button>`; }).join("")}
    <button type="button" class="idea-more" data-more="${pid}" aria-label="More ideas">↻ More</button></div>`;
}
function addIdea(F,v,t){
  v=v.replace(/\s+$/,""); if(!v) return t;
  const sep = F.feelLine && v===F.feelLine ? "\n" : /[.!?]$/.test(v) ? " " : ". ";
  return v+sep+t;
}
function removeIdea(v,t){
  const i=v.indexOf(t); if(i<0) return v;
  return (v.slice(0,i)+v.slice(i+t.length)).replace(/^[ .]+/,"").replace(/\. *\./g,".").replace(/ {2,}/g," ").replace(/\s+$/,"");
}
/* Feelings wheel: pick up to 3 words; they become the first line of the emotional answer. */
const WHEEL_ID="emotional_text", FEEL_KEY="emotional_feelings";
const wheelData=()=>SUG.data?.feelingsWheel?.groups?.length?SUG.data.feelingsWheel:null;
function feelLine(list,kind){ if(!list.length) return ""; const w=list.length===1?list[0]:list.slice(0,-1).join(", ")+" and "+list[list.length-1]; return kind==="night"?`Today I felt ${w}.`:`Feeling ${w}.`; }
function wheelHTML(F){
  const W=wheelData(), max=W.max||3, G=W.groups, n=G.length, cx=110, cy=110, R=104, r=44;
  const pt=(a,rad)=>[cx+rad*Math.cos(a), cy+rad*Math.sin(a)];
  const wedges=G.map((g,i)=>{
    const a0=-Math.PI/2+i*2*Math.PI/n, a1=a0+2*Math.PI/n, am=(a0+a1)/2, act=F.wheelCore===i;
    const off=act?6:0, dx=off*Math.cos(am), dy=off*Math.sin(am);
    const [x0,y0]=pt(a0,R),[x1,y1]=pt(a1,R),[x2,y2]=pt(a1,r),[x3,y3]=pt(a0,r),[tx,ty]=pt(am,(R+r)/2);
    const picked=G[i].feelings.filter(f=>F.feel.includes(f)).length;
    return `<g class="wedge ${act?"on":""}" data-core="${i}" transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})" role="button" tabindex="0" aria-label="${esc(g.core)}">
      <path d="M${x0},${y0}A${R},${R} 0 0 1 ${x1},${y1}L${x2},${y2}A${r},${r} 0 0 0 ${x3},${y3}Z" fill="${g.color}"/>
      <text x="${tx}" y="${ty+4}" text-anchor="middle">${esc(g.core)}${picked?" •":""}</text></g>`;
  }).join("");
  const core=F.wheelCore!=null?G[F.wheelCore]:null;
  return `<div class="wheel-wrap">
    <svg class="wheel" viewBox="0 0 220 220" aria-label="Feelings wheel">${wedges}
      <circle cx="${cx}" cy="${cy}" r="${r-4}" class="wheel-hub"/><text x="${cx}" y="${cy-2}" text-anchor="middle" class="hub-n">${F.feel.length}/${max}</text>
      <text x="${cx}" y="${cy+13}" text-anchor="middle" class="hub-t">chosen</text></svg>
    <div class="wheel-side">
      ${core?`<div class="small muted">${esc(core.core)} feelings. Tap up to ${max} that fit.</div>
        <div class="feel-list" style="--fc:${core.color}">${core.feelings.map(f=>`<button type="button" class="feel ${F.feel.includes(f)?"on":""}" data-f="${esc(f)}" aria-pressed="${F.feel.includes(f)}">${esc(f)}</button>`).join("")}</div>`
        :`<div class="small muted">Tap a color on the wheel to see more specific feelings, then pick up to ${max} that fit.</div>`}
      ${F.feel.length?`<div class="feel-chosen">${F.feel.map(f=>`<button type="button" class="feel on" data-f="${esc(f)}" aria-label="Remove ${esc(f)}">${esc(f)} ✕</button>`).join("")}</div>`:""}
    </div></div>`;
}
/* Writing is optional: the questions, ideas and feelings wheel stay tucked away until someone opens them
   (or already wrote something, or turned on "Always show writing questions" in Settings). */
function writingHTML(F,sec){
  // feelings picked on the wheel don't count as writing, so the note area stays closed
  const own=p=>{ let v=String(F.answers[p.id]||""); if(p.id===WHEEL_ID && F.feelLine && v.startsWith(F.feelLine)) v=v.slice(F.feelLine.length); return v.trim(); };
  const answered=sec.prompts.some(p=>own(p));
  const wheelHere=!F.readOnly && wheelData() && sec.prompts.some(p=>p.id===WHEEL_ID);
  const promptHTML=p=>{ const sg=sugFor(F.kind,p.id), wheel=!F.readOnly && p.id===WHEEL_ID && wheelData();
    if(!F.readOnly && sg && !F.ideas[p.id]) F.ideas[p.id]=pickIdeas(F.kind,p.id);
    return `<div class="q"><label class="qt" for="${p.id}">${esc(p.q)}</label>
      ${wheel?`<button type="button" class="wheel-toggle ${F.wheelOpen?"open":""}" aria-expanded="${F.wheelOpen}">🎡 ${F.wheelOpen?"Hide the feelings wheel":"Name it with the feelings wheel"}</button>
        <div class="wheel-panel" ${F.wheelOpen?"":"hidden"}>${F.wheelOpen?wheelHTML(F):""}</div>`:""}
      <textarea id="${p.id}" data-id="${p.id}" placeholder="${F.readOnly?"No answer":esc(sg?.hint?sg.hint+" Or skip.":"Write freely… or skip")}" ${F.readOnly?"readonly":""}>${esc(F.answers[p.id]||"")}</textarea>
      ${F.readOnly?"":ideasHTML(F,p.id)}</div>`; };
  if(F.readOnly){
    const done=sec.prompts.filter(p=>hasVal(F.answers[p.id]));
    return done.length?done.map(promptHTML).join(""):(sec.scale?"":`<p class="muted">No answer</p>`);
  }
  if(S.prefs.showWriting || answered || F.writeOpen[F.step])
    return sec.prompts.map(promptHTML).join("")+(!S.prefs.showWriting && !answered?`<div class="write-hide-row"><button type="button" class="linkbtn write-hide">Hide writing</button></div>`:"");
  return `${wheelHere?`<div class="q wheel-q"><button type="button" class="wheel-toggle ${F.wheelOpen?"open":""}" aria-expanded="${F.wheelOpen}">🎡 ${F.wheelOpen?"Hide the feelings wheel":"Name it with the feelings wheel"}</button>
      <div class="wheel-panel" ${F.wheelOpen?"":"hidden"}>${F.wheelOpen?wheelHTML(F):""}</div></div>`:""}
    <div class="write-closed">${sec.scale?"":sec.prompts.map(p=>`<p class="qt">${esc(p.q)}</p>`).join("")}
    <button type="button" class="write-toggle" aria-expanded="false">✏️ ${sec.scale?"Add a note":"Write about it"} <span class="muted">(optional)</span></button></div>`;
}
function renderForm(){
  const F=S.form, def=FORMS[F.kind], N=def.sections.length, sec=def.sections[F.step], D=DIMENSIONS[sec.dim];
  const last=F.step===N-1, $s=sheetEl();
  $s.className=`sheet ${F.kind}`;
  $s.innerHTML = `
    <div class="sheet-head">
      <div class="sheet-title"><span class="sheet-ico">${def.icon}</span>
        <div><h2 id="sheet-title">${def.title}</h2>
        <span class="sheet-date">${F.date===today()?"Today · ":""}${fmtDate(F.date)}${F.readOnly?` · <span class="ro-tag">🔒 Read only</span>`:""}</span></div></div>
      <button class="xbtn" id="back" aria-label="Close">✕</button>
    </div>
    <div class="steps" role="group" aria-label="Steps">${def.sections.map((x,i)=>{const XD=DIMENSIONS[x.dim]; const done=sectionIds(x).some(id=>hasVal(F.answers[id]));
      return `<button class="stepdot ${i===F.step?"cur":""} ${done?"done":""}" style="--dc:${XD.color}" data-step="${i}" title="${XD.label}" aria-label="${XD.label}${done?", answered":""}" ${i===F.step?'aria-current="step"':""}>${XD.icon}</button>`;}).join("")}</div>
    <div class="sheet-body">
      <div class="stepcount">Step ${F.step+1} of ${N}</div>
      <section class="dim ${F.noAnim?"":"step-in"} ${F.dir==="back"?"from-left":""}" style="--dc:${D.color}">
        <h3><span>${D.icon}</span>${D.label}${sec.dim==="closing"?"":" Wellness"}</h3>
        ${sec.scale?`<div class="q"><label class="qt">${esc(sec.scale.q)}</label>
          <div class="scale" data-id="${sec.scale.id}">${[1,2,3,4,5].map(v=>`<button type="button" data-v="${v}" class="${+F.answers[sec.scale.id]===v?"on":""}" aria-label="${v}" ${F.readOnly?"disabled":""}>${v}</button>`).join("")}</div>
          <div class="anchors"><span>1 = ${esc(sec.scale.low)}</span><span>5 = ${esc(sec.scale.high)}</span></div></div>`:""}
        ${writingHTML(F,sec)}
      </section>
      ${F.existing&&!last&&!F.readOnly?`<div style="text-align:right;margin-top:10px"><button class="linkbtn" id="savenow">Save changes now</button></div>`:""}
    </div>
    <div class="sheet-foot">
      ${F.existing&&last&&!F.readOnly?`<button class="btn danger" id="del" style="margin-right:auto">Delete</button>`:""}
      <button class="btn ghost" id="prev" ${F.step===0?"disabled":""}>← Back</button>
      ${last
        ?(F.readOnly?`<button class="btn" id="roClose">Close</button>`:`<button class="btn" id="save">${F.existing?"Save changes":"Complete ✓"}</button>`)
        :`<button class="btn" id="next">Next: ${DIMENSIONS[def.sections[F.step+1].dim].label} →</button>`}
    </div>`;
  const keepScroll=F.noAnim; F.noAnim=false;
  if(!keepScroll) $s.querySelector(".sheet-body").scrollTop=0;
  const wo=$s.querySelector(".write-toggle"); if(wo) wo.onclick=()=>{ F.writeOpen[F.step]=true; F.noAnim=true; renderForm(); sheetEl().querySelector(".dim textarea")?.focus(); };
  const wh=$s.querySelector(".write-hide"); if(wh) wh.onclick=()=>{ F.writeOpen[F.step]=false; F.noAnim=true; renderForm(); sheetEl().querySelector(".write-toggle")?.focus(); };
  $s.querySelector(".stepdot.cur")?.scrollIntoView({block:"nearest",inline:"nearest"});
  if(!$s.contains(document.activeElement)) setTimeout(()=>{ if(sheetBg && !$s.contains(document.activeElement)) $s.focus({preventScroll:true}); },0);
  const rc=$s.querySelector("#roClose"); if(rc) rc.onclick=()=>{ S.form=null; render(); };
  const refreshDot=()=>{ if(F.readOnly) return; F.dirty=true; const dot=$s.querySelector(`.stepdot[data-step="${F.step}"]`); dot.classList.toggle("done",sectionIds(sec).some(id=>hasVal(F.answers[id]))); };
  $s.querySelectorAll(".scale").forEach(el=>el.onclick=e=>{
    if(F.readOnly) return;
    const b=e.target.closest("button"); if(!b) return;
    const v=+b.dataset.v; const id=el.dataset.id;
    F.answers[id] = (+F.answers[id]===v)?undefined:v;
    el.querySelectorAll("button").forEach(x=>x.classList.toggle("on",+x.dataset.v===F.answers[id]));
    refreshDot();
  });
  const syncIdeas=pid=>{ const box=$s.querySelector(`.ideas[data-for="${pid}"]`); if(box) box.outerHTML=ideasHTML(F,pid); bindIdeas(); };
  const setText=(pid,v)=>{ const ta=$s.querySelector(`textarea[data-id="${pid}"]`); ta.value=v; F.answers[pid]=v; refreshDot(); syncIdeas(pid); };
  $s.querySelectorAll("textarea").forEach(t=>t.oninput=()=>{F.answers[t.dataset.id]=t.value; refreshDot(); syncIdeas(t.dataset.id); t.focus();});
  function bindIdeas(){
    $s.querySelectorAll(".ideas").forEach(box=>{ const pid=box.dataset.for;
      box.querySelectorAll(".idea").forEach(b=>b.onclick=()=>{ const t=b.dataset.t, v=F.answers[pid]||"";
        setText(pid, v.includes(t)?removeIdea(v,t):addIdea(F,v,t)); });
      box.querySelector(".idea-more").onclick=()=>{ // keep the ideas already added, swap out the rest
        const pinned=sugFor(F.kind,pid)?.pinned||[], n=(SUG.data?.settings?.shown||3)+pinned.length;
        const keep=[...new Set(pinned.concat(F.ideas[pid].filter(t=>(F.answers[pid]||"").includes(t))))];
        F.ideas[pid]=keep.concat(pickIdeas(F.kind,pid,F.ideas[pid]).filter(t=>!keep.includes(t))).slice(0,Math.max(n,keep.length+1)); syncIdeas(pid); };
    });
  }
  bindIdeas();
  // feelings wheel
  const wt=$s.querySelector(".wheel-toggle");
  const drawWheel=()=>{ const panel=$s.querySelector(".wheel-panel"); panel.hidden=!F.wheelOpen; panel.innerHTML=F.wheelOpen?wheelHTML(F):"";
    wt.classList.toggle("open",F.wheelOpen); wt.setAttribute("aria-expanded",F.wheelOpen); wt.textContent=`🎡 ${F.wheelOpen?"Hide the feelings wheel":"Name it with the feelings wheel"}`;
    panel.querySelectorAll(".wedge").forEach(g=>{ const go=()=>{ F.wheelCore=+g.dataset.core; drawWheel(); }; g.onclick=go; g.onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); go(); } }; });
    panel.querySelectorAll(".feel").forEach(b=>b.onclick=()=>toggleFeel(b.dataset.f)); };
  function toggleFeel(f){
    const max=wheelData().max||3;
    if(F.feel.includes(f)) F.feel=F.feel.filter(x=>x!==f);
    else if(F.feel.length>=max) return toast(`Pick up to ${max}. Tap one you chose to swap it out.`);
    else F.feel=[...F.feel,f];
    const ta=$s.querySelector(`textarea[data-id="${WHEEL_ID}"]`); let v=ta?ta.value:(F.answers[WHEEL_ID]||"");
    if(F.feelLine && v.startsWith(F.feelLine)) v=v.slice(F.feelLine.length).replace(/^[ \n]+/,"");
    F.feelLine=feelLine(F.feel,F.kind);
    F.answers[FEEL_KEY]=F.feel.length?[...F.feel]:undefined;
    const nv=F.feelLine?(v?F.feelLine+"\n"+v:F.feelLine):v;
    if(ta) setText(WHEEL_ID,nv); else { F.answers[WHEEL_ID]=nv||undefined; refreshDot(); }
    drawWheel();
  }
  if(wt){ wt.onclick=()=>{ F.wheelOpen=!F.wheelOpen; if(F.wheelOpen&&F.wheelCore==null) F.wheelCore=null; drawWheel(); }; if(F.wheelOpen) drawWheel(); }
  $s.querySelectorAll(".stepdot").forEach(b=>b.onclick=()=>{const n=+b.dataset.step; goStep(n,n<F.step?"back":"fwd");});
  $s.querySelector("#back").onclick=requestClose;
  $s.querySelector("#prev").onclick=()=>goStep(F.step-1,"back");
  const nx=$s.querySelector("#next"); if(nx) nx.onclick=()=>goStep(F.step+1,"fwd");
  const sv=$s.querySelector("#save"); if(sv) sv.onclick=saveForm;
  const sn=$s.querySelector("#savenow"); if(sn) sn.onclick=saveForm;
  const del=$s.querySelector("#del"); if(del) del.onclick=()=>confirmBox("Delete this check-in?","This can't be undone.","Delete",async()=>{
    const key=`${F.date}_${F.kind}`; try{ await S.store.remove(key); }catch(e){ return toast("Couldn't delete — try again."); }
    S.entries=S.entries.filter(e=>e.key!==key); S.form=null; render(); toast("Check-in deleted");
  });
  // keyboard: Esc closes; 1–5 picks a rating when not typing; ←/→ moves between steps
  document.onkeydown = ev=>{
    if(!S.form || modalEl) return;
    if(ev.key==="Escape"){ ev.preventDefault(); return requestClose(); }
    if(ev.target.tagName==="TEXTAREA" || ev.target.tagName==="INPUT") return;
    if(/^[1-5]$/.test(ev.key) && sec.scale && !F.readOnly){ $s.querySelector(`.scale button[data-v="${ev.key}"]`)?.click(); }
    else if(ev.key==="ArrowRight" && !last) goStep(F.step+1,"fwd");
    else if(ev.key==="ArrowLeft" && F.step>0) goStep(F.step-1,"back");
  };
}
async function saveForm(){
  if(S.form?.readOnly) return;
  const F=S.form; const btn=sheetEl().querySelector("#save,#savenow"); btn.disabled=true;
  const answers={}; Object.entries(F.answers).forEach(([k,v])=>{ if(v!==undefined && String(v).trim()!=="") answers[k]=typeof v==="string"?v.trim():v; });
  if(!Object.keys(answers).length){ btn.disabled=false; return toast("Answer at least one question first."); }
  const key=`${F.date}_${F.kind}`; const prev=getEntry(F.date,F.kind); const now=new Date().toISOString();
  const entry={key,date:F.date,kind:F.kind,answers,...((prev?.startedAt||!prev)?{startedAt:prev?.startedAt||F.startedAt}:{}),createdAt:prev?.createdAt||now,updatedAt:now,v:1};
  const before=earnedBadges(S.entries);
  try{ await S.store.save(entry); }
  catch(e){ btn.disabled=false; return toast(e?.code==="quota_exceeded"?"Couldn't save: this browser's storage is full or blocked. Download a backup in Settings.":e?.code==="unreadable"?"Bookends couldn't read your saved data, so it won't save over it. Nothing was changed.":e?.code==="save_failed"?"Couldn't save on this iPhone. Try again, and download a backup in Settings.":"Couldn't save — check your connection and try again."); }
  S.entries=S.entries.filter(e=>e.key!==key).concat(entry);
  const after=earnedBadges(S.entries);
  const fresh=badgeList().filter(b=>after[b.id] && !before[b.id]);
  S.form=null; S.view="today"; document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.v==="today"));
  render(); window.scrollTo(0,0);
  const s=computeStats(S.entries);   // a low rating shows a skill suggestion on Today (roughDayHTML), not in a pop-up
  if(fresh.length){ celebrate(fresh,s); }
  else if(!prev){ confetti(70); winCard(F.kind,s); }
  else toast("Changes saved");
}

/* ---------- Skills: DBT-based coping skills (data/skills.json) ---------- */
const SKILLS={data:null}, SKILLS_META_KEY="meta_skills", SKILL_NUDGE_KEY="ir_skill_nudge_hidden";
let skillBg=null, skillPendingBadges=[];
async function loadSkills(){
  try{ const r=await fetch("data/skills.json",{cache:"no-cache"}); if(!r.ok) throw 0; const d=await r.json(); if(!Array.isArray(d.skills)) throw 0; SKILLS.data=d; }
  catch(e){ SKILLS.data=null; }
}
const skillById=id=>SKILLS.data?.skills.find(x=>x.id===id);
const groupOfSkill=id=>SKILLS.data?.groups.find(g=>g.skills.includes(id));
const CRISIS_LINE=`<p class="small muted skill-crisis">If you're in crisis or thinking about hurting yourself, call or text <b>988</b> (US) any time.</p>`;
/* Which skills have helped: counts from the skill log, best first ("yes" counts fully, "a little" counts half) */
function helpedSkills(){
  const m={};
  for(const d of Object.keys(S.skillLog)) for(const r of skillUsesOn(d)){
    if(r.helped!=="yes"&&r.helped!=="little") continue;
    const x=m[r.id] ||= {id:r.id,yes:0,little:0,last:""}; x[r.helped]++; if(d>x.last) x.last=d; }
  return Object.values(m).filter(x=>skillById(x.id)).sort((a,b)=>(b.yes+b.little/2)-(a.yes+a.little/2)||b.last.localeCompare(a.last));
}
const helpedText=x=>{ const n=x.yes+x.little; return x.yes? (n===1?"Helped once":`Helped ${n} times`) : (n===1?"Helped a little once":`Helped a little ${n} times`); };
function skillCardHTML(k,h){
  return `<button class="card skill-card${h?" helped":""}" data-skill="${k.id}">
        <span class="skill-name">${esc(k.name)}<span class="go" aria-hidden="true">→</span></span><span class="small muted">${esc(k.tagline)}</span>${h?`<span class="helped-chip">💛 ${helpedText(h)}</span>`:""}</button>`;
}
function renderSkills(){
  const D=SKILLS.data;
  const hl=helpedSkills(), hm=Object.fromEntries(hl.map(x=>[x.id,x]));
  if(!D){ document.getElementById("app").innerHTML=`<div class="card"><h2>Skills</h2><p class="muted">Skills couldn't load right now. Check your connection and try again.</p>${CRISIS_LINE}</div>`; return; }
  document.getElementById("app").innerHTML=`
    <div class="card skills-intro"><h2>🧰 Skills</h2><p>${esc(D.intro)}</p>${CRISIS_LINE}</div>
    ${hl.length?`<section class="skill-group helped-group" aria-labelledby="sg-helped">
      <h3 id="sg-helped"><span aria-hidden="true">💛</span> What's helped me</h3>
      <p class="small muted">Your top 3, based on what you said helped.</p>
      <div class="grid skill-grid">${hl.slice(0,3).map(x=>skillCardHTML(skillById(x.id),x)).join("")}</div>
    </section>`:""}
    ${D.groups.map(g=>`<section class="skill-group" aria-labelledby="sg-${g.id}">
      <h3 id="sg-${g.id}"><span aria-hidden="true">${g.icon}</span> ${esc(g.title)}</h3>
      <div class="grid skill-grid">${g.skills.map(id=>{ const k=skillById(id); return k?skillCardHTML(k,hm[id]):""; }).join("")}</div>
    </section>`).join("")}
    <div class="card skills-more"><p class="small muted">${esc(D.learnMore.text)}</p>
      <p class="small">${D.learnMore.links.map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.name)} ↗</a>`).join(" · ")}</p></div>`;
  document.querySelectorAll("[data-skill]").forEach(b=>b.onclick=()=>openSkill(b.dataset.skill));
}
function openSkill(id,opts={}){
  const k=skillById(id); if(!k) return;
  closeSkill(true);
  const g=groupOfSkill(id), st={i:0, all:false};
  skillBg=document.createElement("div"); skillBg.className="sheet-bg skill-bg";
  skillBg.innerHTML=`<div class="sheet skill-sheet" role="dialog" aria-modal="true" aria-labelledby="skill-title">
      <div class="sheet-head"><div class="sheet-title"><span class="sheet-ico" aria-hidden="true">${g?.icon||"🧰"}</span><div><h2 id="skill-title">${esc(k.name)}</h2><div class="small muted">${esc(k.tagline)}</div></div></div>
        <button class="xbtn" id="skClose" aria-label="Close">✕</button></div>
      <div class="sheet-body" id="skBody"></div>
      <div class="sheet-foot" id="skFoot"></div>
    </div>`;
  skillBg.addEventListener("mousedown",e=>{ if(e.target===skillBg) closeSkill(); });
  document.body.appendChild(skillBg); document.body.classList.add("noscroll");
  skillBg.querySelector("#skClose").onclick=()=>closeSkill();
  const n=k.steps.length;
  const draw=()=>{
    const body=skillBg.querySelector("#skBody"), foot=skillBg.querySelector("#skFoot");
    body.innerHTML=`<p class="skill-when"><b>Use it:</b> ${esc(k.when)}</p>
      ${st.all?`<ol class="skill-steps">${k.steps.map(x=>`<li><span class="skill-key" aria-hidden="true">${esc(x.k)}</span><div><b>${esc(x.t)}</b><p>${esc(x.d)}</p></div></li>`).join("")}</ol>`
        :`<div class="skill-step" aria-live="polite"><div class="skill-step-n small muted">Step ${st.i+1} of ${n}</div>
            <div class="skill-key big" aria-hidden="true">${esc(k.steps[st.i].k)}</div><h3>${esc(k.steps[st.i].t)}</h3><p>${esc(k.steps[st.i].d)}</p>
            <div class="skill-dots" aria-hidden="true">${k.steps.map((_,j)=>`<span class="${j===st.i?"on":""}"></span>`).join("")}</div></div>`}
      <p class="small"><button class="linkbtn" id="skAll">${st.all?"Go one step at a time":"Show all steps at once"}</button></p>
      ${CRISIS_LINE}
      <p class="small muted">${esc(k.origin||"Adapted from DBT.")} Learn more: <a href="${esc(k.source.url)}" target="_blank" rel="noopener">${esc(k.source.name)} ↗</a></p>`;
    foot.innerHTML=st.all?`<button class="btn" id="skDone">Done</button>`
      :`<button class="btn ghost" id="skPrev" ${st.i===0?"disabled":""}>← Back</button><button class="btn" id="skNext">${st.i===n-1?"Done":"Next →"}</button>`;
    body.querySelector("#skAll").onclick=()=>{ st.all=!st.all; draw(); };
    const dn=foot.querySelector("#skDone"); if(dn) dn.onclick=ask;
    const pv=foot.querySelector("#skPrev"); if(pv) pv.onclick=()=>{ if(st.i>0){ st.i--; draw(); } };
    const nx=foot.querySelector("#skNext"); if(nx) nx.onclick=()=>{ if(st.i<n-1){ st.i++; draw(); body.scrollTop=0; } else ask(); };
  };
  // at the end, ask if it helped; the answer goes in today's log
  const ask=()=>{
    if(!rec.completed){ rec.completed=true; saveSkillLog(); }
    const body=skillBg.querySelector("#skBody"), foot=skillBg.querySelector("#skFoot");
    body.innerHTML=`<div class="skill-step skill-ask"><div class="skill-key big" aria-hidden="true">💭</div><h3 id="skAskQ">Did this help?</h3>
        <p class="muted">Your answer goes in today's log, so over time you can see which skills work best for you.</p>
        <div class="skill-rate" role="group" aria-labelledby="skAskQ">
          <button class="btn" data-helped="yes">👍 Yes, it helped</button>
          <button class="btn ghost" data-helped="little">🤏 A little</button>
          <button class="btn ghost" data-helped="no">😐 Not really</button></div>
        <div class="skill-note"><label for="skNote">What happened? <span class="muted">(optional)</span></label>
          <textarea id="skNote" rows="3" maxlength="1000" placeholder="What was going on, what you felt, or anything you noticed"></textarea>
          <p class="small muted">Saved in today's log with your answer.</p></div></div>`;
    foot.innerHTML=`<button class="btn ghost" id="skSkip">Skip</button><button class="btn" id="skSave" disabled>Save</button>`;
    let pick=null; const save=foot.querySelector("#skSave"), note=body.querySelector("#skNote");
    const sync=()=>{ save.disabled=!pick && !note.value.trim(); };
    foot.querySelector("#skSkip").onclick=()=>closeSkill();
    save.onclick=()=>{ if(pick) return answer(pick); rec.note=note.value.trim(); saveSkillLog(); closeSkill(); };
    note.oninput=sync;
    body.querySelectorAll("[data-helped]").forEach(b=>{ b.setAttribute("aria-pressed","false"); b.onclick=()=>{
      pick=pick===b.dataset.helped?null:b.dataset.helped;
      body.querySelectorAll("[data-helped]").forEach(x=>{ const on=x.dataset.helped===pick; x.setAttribute("aria-pressed",on); x.classList.toggle("ghost",!on); });
      sync(); }; });
    body.querySelector("[data-helped='yes']").classList.add("ghost");
    body.scrollTop=0; body.querySelector("[data-helped]").focus();
  };
  const answer=h=>{
    const t=skillBg.querySelector("#skNote")?.value.trim(); if(t) rec.note=t;
    const before=earnedBadges(S.entries);
    rec.helped=h; saveSkillLog();
    const after=earnedBadges(S.entries); skillPendingBadges=skillPendingBadges.concat(badgeList().filter(b=>after[b.id]&&!before[b.id]&&!skillPendingBadges.includes(b)));
    const msg={yes:["💛","Glad it helped.","It's in today's log. Come back to it anytime."],
      little:["🌱","A little still counts.","It's in today's log. Skills get stronger the more you practice them."],
      no:["🤍","That's okay.","Not every skill fits every moment. It's in today's log, and there are plenty of others to try."]}[h];
    const body=skillBg.querySelector("#skBody"), foot=skillBg.querySelector("#skFoot");
    body.innerHTML=`<div class="skill-step" aria-live="polite"><div class="skill-key big" aria-hidden="true">${msg[0]}</div><h3>${msg[1]}</h3><p>${msg[2]}</p></div>`;
    foot.innerHTML=(h==="yes"?"":`<button class="btn ghost" id="skOther">Try another skill</button>`)+`<button class="btn" id="skFin">Done</button>`;
    const o=foot.querySelector("#skOther"); if(o) o.onclick=()=>{ closeSkill(); if(S.view!=="skills"){ S.view="skills"; render(); } window.scrollTo(0,0); };
    foot.querySelector("#skFin").onclick=()=>closeSkill(); foot.querySelector("#skFin").focus();
  };
  draw();
  // opening a skill counts as using it: log it now, and the first one earns a badge (shown after the skill closes)
  const before=earnedBadges(S.entries), day=today(), nowIso=new Date().toISOString();
  const prevUse=(S.skillLog[day]||[]).filter(r=>r.id===id).pop();
  let rec;
  if(prevUse && new Date(nowIso)-new Date(prevUse.at)<=REPEAT_MS && !prevUse.helped && !prevUse.note) rec=prevUse;   // a quick re-open is the same use
  else { rec={id, at:nowIso}; (S.skillLog[day] ||= []).push(rec); }
  if(opts.fromNudge) rec.fromNudge=true;
  if(!S.skillDate) S.skillDate=day;
  saveSkillLog();
  const after=earnedBadges(S.entries); skillPendingBadges=badgeList().filter(b=>after[b.id]&&!before[b.id]);
}
function closeSkill(instant){
  if(!skillBg) return; const bg=skillBg; skillBg=null;
  if(!S.form) document.body.classList.remove("noscroll");
  if(instant) return bg.remove();
  bg.classList.add("closing"); setTimeout(()=>bg.remove(),180);
  if(skillPendingBadges.length){ const fresh=skillPendingBadges; skillPendingBadges=[]; render(); setTimeout(()=>celebrate(fresh,computeStats(S.entries)),260); }
}
/* Skill log: S.skillLog = { "YYYY-MM-DD": [{id, at, helped:"yes"|"little"|"no"}] }. Opening a skill counts as using it. */
const HELPED_LABEL={yes:"Helped",little:"Helped a little",no:"Didn't help this time"};
function saveSkillLog(){
  const doc={key:SKILLS_META_KEY,kind:"meta",date:S.skillDate,log:S.skillLog,updatedAt:new Date().toISOString(),v:2};
  affSaving=affSaving.then(()=>S.store.save(doc)).catch(()=>{});
}
function cleanSkillLog(log){
  const out={}; if(!log||typeof log!=="object") return out;
  for(const [d,list] of Object.entries(log)) if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&Array.isArray(list)){
    const ok=list.filter(r=>r&&typeof r.id==="string").map(r=>({id:r.id,at:String(r.at||""),...(r.completed?{completed:true}:{}),...(r.fromNudge?{fromNudge:true}:{}),...(HELPED_LABEL[r.helped]?{helped:r.helped}:{}),...(typeof r.note==="string"&&r.note.trim()?{note:r.note.trim().slice(0,1000)}:{})}));
    if(ok.length) out[d]=ok; }        // kept exactly as saved; quick repeats are merged only when reading (skillUsesOn)
  return out;
}
/* Opening the same skill again within 2 minutes counts as one use (quick re-taps, accidental double opens).
   The merged use keeps the first time and any answer or note from either. */
const REPEAT_MS=2*60*1000;
const hasInfo=r=>!!(r.helped||r.note||r.completed);
const skillUsesOn=d=>mergeQuickRepeats(S.skillLog[d]||[]);   // the merged view used for display, counts, badges and exports
function mergeQuickRepeats(list){
  const out=[];
  for(const r of [...list].sort((a,b)=>a.at.localeCompare(b.at))){
    const k=out.findLast?.(x=>x.id===r.id) ?? [...out].reverse().find(x=>x.id===r.id);
    const close=k && Math.abs(new Date(r.at)-new Date(k.at))<=REPEAT_MS;
    if(close && (!hasInfo(k)||!hasInfo(r))){
      Object.assign(k,{...(r.completed||k.completed?{completed:true}:{}),...(r.fromNudge||k.fromNudge?{fromNudge:true}:{}),...((k.helped||r.helped)?{helped:k.helped||r.helped}:{}),...((k.note||r.note)?{note:k.note||r.note}:{})});
    } else out.push({...r});
  }
  return out;
}
/* Full skill log for one day in History: every skill, when, how it went, and any note */
function skillsDayLogHTML(d){
  const list=skillUsesOn(d); if(!list.length) return "";
  const rows=list.map(r=>{ const k=skillById(r.id), good=r.helped==="yes"||r.helped==="little";
    return `<li class="${good?"good":""}"><div class="sl-top"><span class="sl-time">${clock(r.at)||""}</span><b class="sl-name">${esc(k?k.name:r.id)}</b><span class="sl-res">${good?"💛 ":""}${r.helped?HELPED_LABEL[r.helped]:"Used"}</span></div>${r.note?`<p class="sl-note">${esc(r.note)}</p>`:""}</li>`; }).join("");
  return `<div class="dd-block skills-used"><div class="dd-head"><h3>🧰 Skills I used</h3></div><ul class="skill-log">${rows}</ul></div>`;
}
function skillsDayHTML(d){
  // only skills that helped, once each, as small tags ("a little" gets a lighter tag)
  const best={}; for(const r of skillUsesOn(d)) if(r.helped==="yes"||r.helped==="little") best[r.id]=best[r.id]==="yes"?"yes":r.helped;
  const ids=Object.keys(best); if(!ids.length) return "";
  const tags=ids.map(id=>{ const k=skillById(id); const lab=esc(k?k.name:id);
    return `<li class="sk-tag ${best[id]}" title="${best[id]==="yes"?"Helped":"Helped a little"}">${lab}${best[id]==="little"?'<span class="sr-only"> (helped a little)</span>':""}</li>`; }).join("");
  return `<div class="dd-block skills-used"><div class="dd-head"><h3>🧰 Skills that helped</h3></div><ul class="sk-tags">${tags}</ul></div>`;
}
/* A gentle link on Today. After a low Emotional rating today, it gets a warmer message (can be turned off in Settings). */
/* Skill suggestions after low ratings (1 or 2). The area-to-skill matches live in data/skills.json → "suggestions".
   Skills that have helped before come first; ones that keep not helping drop back. */
const LOW_RATING=2, SKILL_NUDGE_MS=60*60*1000;
let skillNudgeTimer=null, roughNow=null;
// When areas tie on their rating, the more important one comes first. Everything else shares the last rank.
const AREA_RANK={emotional:0, social:1, spiritual:2, physical:2};
const areaRank=dim=>AREA_RANK[dim]??3;
function lowAreas(entries){
  const A=SKILLS.data?.suggestions?.areas||{}, m={};
  for(const e of entries) for(const sec of FORMS[e.kind].sections){
    if(!sec.scale||!A[sec.dim]) continue; const v=+e.answers[sec.scale.id];
    if(v && v<=LOW_RATING) m[sec.dim]=Math.min(m[sec.dim]||9,v); }
  const order=Object.keys(DIMENSIONS);
  return Object.entries(m).sort((x,y)=>x[1]-y[1]||areaRank(x[0])-areaRank(y[0])||order.indexOf(x[0])-order.indexOf(y[0])).map(([dim,v])=>({dim,v}));
}
function skillHistory(){
  const h={}; for(const d of Object.keys(S.skillLog)) for(const r of skillUsesOn(d)){ const x=h[r.id] ||= {yes:0,little:0,no:0}; if(x[r.helped]!=null) x[r.helped]++; }
  return h;
}
/* One suggestion: the lowest-rated area (ties go to the higher-ranked area), then the best skill for it:
   one that has helped before, otherwise the first on that area's list (time of day breaks a near-tie).
   A skill that didn't help two or more times, and never helped, is skipped. */
function suggestSkill(lows,kind){
  const SG=SKILLS.data?.suggestions; if(!SG) return null;
  const hist=skillHistory();
  const skip=id=>{ const x=hist[id]; return !skillById(id) || (x && x.no>=2 && !x.yes && !x.little); };
  for(const {dim} of lows){
    const list=(SG.areas[dim]?.skills||[]).filter(id=>!skip(id)); if(!list.length) continue;
    const helped=list.filter(id=>hist[id]&&(hist[id].yes||hist[id].little))
      .sort((a,b)=>(hist[b].yes*2+hist[b].little)-(hist[a].yes*2+hist[a].little)||list.indexOf(a)-list.indexOf(b));
    if(helped.length) return {id:helped[0],dim,helped:true};
    const tod=SG[kind]||[];
    const pick=(list[1] && tod.includes(list[1]) && !tod.includes(list[0]))?list[1]:list[0];
    return {id:pick,dim,helped:false};
  }
  return null;
}
const areaName=dim=>DIMENSIONS[dim]?.label||dim;
function lowHeadline(lows){
  return lows.length===1?`${areaName(lows[0].dim)} sounds hard right now.`:lows.length===2?`${areaName(lows[0].dim)} and ${areaName(lows[1].dim)} sound hard right now.`:"A few areas sound hard right now.";
}
/* Today: a "Rough day?" card near the top for an hour after a check-in with a low rating (new or edited),
   and otherwise a small link to Skills below the check-ins */
function roughDay(){
  if(!SKILLS.data) return null;
  const t=today(), ents=["morning","night"].map(k=>getEntry(t,k)).filter(Boolean);
  // The card shows for an hour after today's latest change to a check-in, while any check-in today has a low rating.
  // Saving or editing either check-in restarts the hour and brings it back, even after "Not now".
  const lowEnts=S.prefs.skillNudge?ents.filter(e=>lowAreas([e]).length):[];
  const savedAt=lowEnts.length?Math.max(0,...ents.map(e=>+new Date(e.updatedAt||e.createdAt)||0)):0, left=savedAt+SKILL_NUDGE_MS-Date.now();
  let hidden=false;
  try{ const v=localStorage.getItem(SKILL_NUDGE_KEY)||"", at=/^\d{4}-\d{2}-\d{2}$/.test(v)?+parse(v):+new Date(v); hidden=!!v && at>=savedAt; }catch(e){}   // "Not now" only covers changes made before it was tapped
  clearTimeout(skillNudgeTimer);
  const fresh=lowEnts.length && left>0;
  if(fresh) skillNudgeTimer=setTimeout(()=>{ if(S.view==="today" && !S.form){ const y=scrollY; render(); scrollTo(0,y); } }, left+500);
  const lows=fresh?lowAreas(lowEnts):[], kind=getEntry(t,"night")?"night":"morning", sug=suggestSkill(lows,kind);
  return sug && !hidden ? {lows,sug,savedAt} : null;
}
/* Nudge log: each "Rough day?" card that was shown, and what happened (opened the skill, dismissed, or browsed all skills).
   Kept privately with the rest of the data for later analysis. */
const NUDGES_META_KEY="meta_nudges";
function saveNudges(){ const doc={key:NUDGES_META_KEY,kind:"meta",log:S.nudges,updatedAt:new Date().toISOString(),v:1}; affSaving=affSaving.then(()=>S.store.save(doc)).catch(()=>{}); }
function logNudge(action,r){
  const d=today(), forAt=new Date(r.savedAt).toISOString(), list=(S.nudges[d] ||= []);
  if(action==="shown" && list.some(x=>x.action==="shown"&&x.for===forAt)) return;     // once per change
  list.push({at:new Date().toISOString(), action, skill:r.sug.id, area:r.sug.dim, lowAreas:r.lows.map(l=>({area:l.dim,rating:l.v})), for:forAt});
  saveNudges();
}
function cleanNudges(v){
  const out={}; if(!v||typeof v!=="object") return out;
  for(const [d,list] of Object.entries(v)) if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&Array.isArray(list)){
    const ok=list.filter(x=>x&&typeof x.action==="string"&&typeof x.skill==="string"&&!isNaN(new Date(x.at))); if(ok.length) out[d]=ok; }
  return out;
}
/* One row per card shown: when, which skill, and how it ended */
function nudgeOutcomes(d){
  const list=S.nudges[d]||[];
  return list.filter(x=>x.action==="shown").map(sh=>{
    const after=list.filter(x=>x.for===sh.for && x.action!=="shown");
    const end=after.find(x=>x.action==="opened")||after.find(x=>x.action==="dismissed");
    return {at:sh.at, skill:sh.skill, area:sh.area, lowAreas:sh.lowAreas, outcome:end?end.action:"no response", outcomeAt:end?.at||null, browsedAllSkills:after.some(x=>x.action==="all skills")};
  });
}
function roughDayHTML(){
  const r=roughDay(); if(!r) return "";
  roughNow=r; logNudge("shown",r);
  const {lows,sug}=r, k=skillById(sug.id), note=SKILLS.data.suggestions.areas[sug.dim]?.note;
  return `<div class="card skill-nudge" role="region" aria-label="Skill suggestion">
      <div class="sn-text"><b>Rough day?</b> <span class="muted">${esc(lowHeadline(lows))} Thanks for being honest. A short skill might help.${note?" "+esc(note):""}</span></div>
      <button class="suggest-skill" data-try="${sug.id}"><span class="sg-name">${esc(k.name)} <span aria-hidden="true">→</span></span><span class="small muted">${esc(k.tagline)}</span><span class="sg-why">${sug.helped?`💛 Helped you before · For ${esc(areaName(sug.dim))}`:`For ${esc(areaName(sug.dim))}`}</span></button>
      <div class="skill-nudge-actions"><button class="linkbtn" id="toSkills">All skills</button><button class="linkbtn" id="hideNudge">Not now</button></div>
      ${lows.some(l=>l.dim==="emotional"&&l.v===1)?CRISIS_LINE:""}</div>`;
}
function skillLinkHTML(){
  if(!SKILLS.data || roughDay()) return "";
  return `<button class="skill-link" id="toSkills">🧰 Feeling overwhelmed? Try a coping skill →</button>`;
}
function bindSkillLink(){
  const card=document.querySelector(".skill-nudge"), r=card?roughNow:null;
  const dismiss=()=>{ try{ localStorage.setItem(SKILL_NUDGE_KEY,new Date().toISOString()); }catch(e){} };
  const b=document.getElementById("toSkills"); if(b) b.onclick=()=>{ if(r) logNudge("all skills",r); setView("skills"); };
  // tapping the suggested skill opens it and clears the card from Today
  document.querySelectorAll("[data-try]").forEach(b=>b.onclick=()=>{
    const before=earnedBadges(S.entries);
    if(r) logNudge("opened",r); dismiss(); openSkill(b.dataset.try,{fromNudge:true});
    const after=earnedBadges(S.entries), got=badgeList().filter(x=>after[x.id]&&!before[x.id]&&!skillPendingBadges.some(y=>y.id===x.id));
    skillPendingBadges=skillPendingBadges.concat(got);       // celebrated after the skill closes
    if(S.view==="today"&&!S.form){ const y=scrollY; render(); scrollTo(0,y); } });
  const h=document.getElementById("hideNudge"); if(h) h.onclick=()=>{ if(r) logNudge("dismissed",r); dismiss(); render(); };
}

/* ---------- Daily log (a DBT-style diary card) ----------
   Content lives in data/daily-log.json. One log per day (doc key "log_YYYY-MM-DD", kind "log"), editable that day.
   Setup (sections and target behaviors) is a meta doc. Sensitive sections stay out of exports unless chosen. */
const LOG={data:null};
const LOG_CFG_KEY="meta_dailylog";
let EXPORT_SENS=false;   // include the sensitive daily log sections in the next download (set from the Settings switch, off by default)
async function loadDailyLog(){
  try{ const r=await fetch("data/daily-log.json",{cache:"no-cache"}); if(!r.ok) throw 0; const d=await r.json(); if(!Array.isArray(d.sections)) throw 0; LOG.data=d; }
  catch(e){ LOG.data=null; }
}
const logSection=id=>LOG.data?.sections.find(s=>s.id===id);
const logKey=d=>"log_"+d;
const getLog=d=>S.logs[d]||null;
function logCfg(){ return S.logCfg||{setup:false,sections:{},targets:[]}; }
function logOn(id){ const c=logCfg(), s=logSection(id); return s? (c.sections[id]!==undefined ? !!c.sections[id] : !!s.default) : false; }
const TARGETS_MAX=3;
const activeTargets=()=>logCfg().targets.filter(t=>t.on);
const logEnabledSections=()=>(LOG.data?.sections||[]).filter(s=>logOn(s.id));
function saveLogCfg(){ const doc={key:LOG_CFG_KEY,kind:"meta",...S.logCfg,updatedAt:new Date().toISOString(),v:1}; affSaving=affSaving.then(()=>S.store.save(doc)).catch(()=>{}); }
function cleanLogCfg(c){
  if(!c||typeof c!=="object") return null;
  return {setup:!!c.setup, setupAt:c.setupAt||null, sections:(c.sections&&typeof c.sections==="object")?{...c.sections}:{},
    targets:Array.isArray(c.targets)?c.targets.map((t,i)=>typeof t==="string"?{id:"tb"+i,name:t.slice(0,80),on:true,addedAt:c.setupAt||null}:(t&&t.id&&t.name?{id:String(t.id),name:String(t.name).slice(0,80),on:t.on!==false,addedAt:t.addedAt||null}:null)).filter(Boolean):[]};
}
const scaleEnds=it=>it.reversed?["hard to focus","focused"]:["none","most intense"];

/* Which support message (if any) the answers call for */
function logSupport(a){
  const out=[]; const n=k=>+a[k]||0;
  if(n("suicidal")>0||a.suicidal_plan==="yes"||n("selfharm")>0||a.selfharm_acted==="yes") out.push("crisis");
  if(n("harmothers")>0||a.harmothers_plan==="yes") out.push("others");
  if(n("substance_urge")>0||a.substance_used==="yes") out.push("substance");
  if((a.appetite||[]).some(x=>["restricting","binge","purge"].includes(x))) out.push("eating");
  return out;
}
function supportHTML(kinds){
  if(!kinds.length||!LOG.data) return "";
  const S2=LOG.data.support;
  return `<div class="log-support" role="note">${kinds.map(k=>`<p>${esc(S2[k])}</p>`).join("")}${kinds.some(k=>k==="crisis"||k==="others")?`<p class="small">${esc(S2.notMonitored)}</p>`:""}</div>`;
}

/* Today: a dotted box above the skill link that nudges setup, then the day's log */
function dailyLogBoxHTML(){
  if(!LOG.data || S.prefs.dailyLog===false) return "";
  const c=logCfg(), lg=getLog(today());
  // styled like the coping-skill link below it
  if(!c.setup) return `<button class="skill-link" id="logSetup">📓 Set up your daily log →</button>`;
  if(!lg) return `<button class="skill-link" id="logOpen">📓 Fill in today's daily log →</button>`;
  return `<button class="skill-link done" id="logOpen">📓 Daily log done for today ✓ <span class="muted">View or edit →</span></button>${supportHTML(logSupport(lg.answers).filter(k=>k==="crisis"||k==="others"))}`;
}
function bindDailyLogBox(){
  const s=document.getElementById("logSetup"); if(s) s.onclick=()=>openLogSetup();
  const o=document.getElementById("logOpen"); if(o) o.onclick=()=>openLog(today());
}

/* Setup sheet */
let logBg=null, logPendingBadges=[];
function closeLogSheet(instant){
  if(!logBg) return; const bg=logBg; logBg=null;
  if(!S.form) document.body.classList.remove("noscroll");
  if(instant) bg.remove(); else { bg.classList.add("closing"); setTimeout(()=>bg.remove(),180); }
  if(S.view==="today"||S.view==="history"||S.view==="settings"){ const y=scrollY; render(); scrollTo(0,y); }
  if(logPendingBadges.length){ const fresh=logPendingBadges; logPendingBadges=[]; setTimeout(()=>celebrate(fresh,computeStats(S.entries)),260); }
}
function logSheet(title,sub,bodyHTML,footHTML){
  closeLogSheet(true);
  logBg=document.createElement("div"); logBg.className="sheet-bg log-bg";
  logBg.innerHTML=`<div class="sheet log-sheet" role="dialog" aria-modal="true" aria-labelledby="log-title">
      <div class="sheet-head"><div class="sheet-title"><span class="sheet-ico" aria-hidden="true">📓</span><div><h2 id="log-title">${esc(title)}</h2><div class="small muted">${esc(sub)}</div></div></div>
        <button class="xbtn" id="logClose" aria-label="Close">✕</button></div>
      <div class="sheet-body" id="logBody">${bodyHTML}</div>
      <div class="sheet-foot" id="logFoot">${footHTML}</div></div>`;
  logBg.addEventListener("mousedown",e=>{ if(e.target===logBg) logRequestClose(); });
  document.body.appendChild(logBg); document.body.classList.add("noscroll");
  logBg.querySelector("#logClose").onclick=()=>logRequestClose();
  return logBg;
}
function openLogSetup(){
  const c=logCfg(), D=LOG.data; if(!D) return;
  const body=`<p>${esc(D.intro)}</p><p class="small muted">${esc(D.privacy)}</p>
    <h3 class="log-h">What to track</h3>
    <p class="small muted log-sens-note"><span class="log-tag">🔒 Sensitive</span> sections stay out of anything you share unless you turn on <b>Include sensitive information</b> in Settings → Share or explore your data.</p>
    <div class="log-setup-list">${D.sections.map(s=>`<label class="pref log-setup-item"><span><b>${logIcon(s)} ${esc(s.title)}${s.sensitive||(s.items||[]).some(it=>it.sensitive)?` <span class="log-tag">🔒 Sensitive</span>`:""}</b><span class="small muted">${esc(s.about)}</span></span><input type="checkbox" class="switch" data-sec="${s.id}" ${logOn(s.id)?"checked":""}></label>${s.type==="targets"?`<div class="log-tb-wrap" id="tbWrap" ${logOn(s.id)?"":"hidden"}></div>`:""}`).join("")}</div>`;
  const bg=logSheet(c.setup?"Daily log setup":"Set up your daily log","Choose what fits you. You can change this any time.",body,`<button class="btn ghost" id="logCancel">Cancel</button><button class="btn" id="logSaveSetup">${c.setup?"Save":"Start my daily log"}</button>`);
  bg.querySelector("#logCancel").onclick=()=>closeLogSheet();
  // target behaviors: add with a name; after that a behavior can only be turned off or deleted (names are fixed so past logs stay clear)
  const tbs=JSON.parse(JSON.stringify(c.targets||[])); let adding=false;
  const wrap=bg.querySelector("#tbWrap");
  const drawTb=()=>{
    const onCount=tbs.filter(t=>t.on).length;
    wrap.innerHTML=`${tbs.length?`<ul class="log-tb-list">${tbs.map(t=>`<li class="log-tb ${t.on?"":"off"}"><span class="log-tb-name">${esc(t.name)}</span>
        <label class="log-tb-switch"><span class="sr-only">Track ${esc(t.name)}</span><input type="checkbox" class="switch" data-tbon="${t.id}" ${t.on?"checked":""}></label>
        <button type="button" class="linkbtn log-tb-del" data-tbdel="${t.id}" aria-label="Delete ${esc(t.name)}">Delete</button></li>`).join("")}</ul>`:`<p class="small muted">No behaviors yet.</p>`}
      ${adding?`<div class="log-tb-add"><label class="log-field"><span class="small">New behavior</span><input type="text" id="tbName" maxlength="80" placeholder="e.g. Isolating"></label>
          <div class="log-tb-add-btns"><button type="button" class="btn" id="tbAddGo">Add</button><button type="button" class="linkbtn" id="tbAddCancel">Cancel</button></div>
          <p class="small muted">Once added, a behavior can be turned off or deleted, but not renamed.</p></div>`
        :`<button type="button" class="linkbtn" id="tbAdd">+ Add a behavior</button>`}
      ${onCount>=TARGETS_MAX?`<p class="small muted">You're tracking ${TARGETS_MAX}, the most at once. Turn one off to track another.</p>`:""}`;
    wrap.querySelectorAll("[data-tbon]").forEach(x=>x.onchange=()=>{ const t=tbs.find(y=>y.id===x.dataset.tbon);
      if(x.checked && tbs.filter(y=>y.on).length>=TARGETS_MAX){ x.checked=false; return toast(`You can track up to ${TARGETS_MAX} at a time.`); }
      t.on=x.checked; drawTb(); });
    wrap.querySelectorAll("[data-tbdel]").forEach(x=>x.onclick=()=>{ const i=tbs.findIndex(y=>y.id===x.dataset.tbdel); if(i>=0){ tbs.splice(i,1); drawTb(); wrap.querySelector("#tbAdd")?.focus(); } });
    const ad=wrap.querySelector("#tbAdd"); if(ad) ad.onclick=()=>{ adding=true; drawTb(); wrap.querySelector("#tbName").focus(); };
    const ac=wrap.querySelector("#tbAddCancel"); if(ac) ac.onclick=()=>{ adding=false; drawTb(); wrap.querySelector("#tbAdd")?.focus(); };
    const go=wrap.querySelector("#tbAddGo"), nm=wrap.querySelector("#tbName");
    const doAdd=()=>{ const v=nm.value.trim(); if(!v) return nm.focus();
      if(tbs.some(t=>t.name.toLowerCase()===v.toLowerCase())) return toast("You already have that one.");
      tbs.push({id:"tb"+Date.now().toString(36)+Math.random().toString(36).slice(2,5), name:v.slice(0,80), on:tbs.filter(t=>t.on).length<TARGETS_MAX, addedAt:new Date().toISOString()});
      adding=false; drawTb(); wrap.querySelector("#tbAdd")?.focus(); };
    if(go){ go.onclick=doAdd; nm.onkeydown=e=>{ if(e.key==="Enter"){ e.preventDefault(); doAdd(); } }; }
  };
  drawTb();
  const tsw=bg.querySelector('[data-sec="targets"]'); if(tsw) tsw.onchange=()=>{ wrap.hidden=!tsw.checked; };
  bg.querySelector("#logSaveSetup").onclick=()=>{
    const before=earnedBadges(S.entries), sections={};
    bg.querySelectorAll("[data-sec]").forEach(x=>sections[x.dataset.sec]=x.checked);
    const targets=tbs;
    S.logCfg={...c, setup:true, setupAt:c.setupAt||new Date().toISOString(), sections, targets};
    saveLogCfg();
    const after=earnedBadges(S.entries); logPendingBadges=badgeList().filter(b=>after[b.id]&&!before[b.id]);
    toast(c.setup?"Daily log updated":"Daily log is ready"); closeLogSheet();
  };
}

/* The log itself */
// ratings and yes/no look and work like the check-in scale: full-width buttons, with what the ends mean underneath
function chipsHTML(name,max,val,label,ro,low,high){
  const set=val!==undefined&&val!=="";
  return `<div class="scale log-scale" role="radiogroup" aria-label="${esc(label)}">${Array.from({length:max+1},(_,i)=>`<button type="button" class="${set&&+val===i?"on":""}" role="radio" aria-checked="${set&&+val===i}" data-k="${name}" data-v="${i}" ${ro?"disabled":""}>${i}</button>`).join("")}</div>
    ${low?`<div class="anchors" aria-hidden="true"><span>0 = ${esc(low)}</span><span>${max} = ${esc(high)}</span></div>`:""}`;
}
function ynHTML(name,val,label,ro){
  return `<div class="scale log-scale log-yn" role="radiogroup" aria-label="${esc(label)}">${["yes","no"].map(v=>`<button type="button" class="${val===v?"on":""}" role="radio" aria-checked="${val===v}" data-k="${name}" data-v="${v}" ${ro?"disabled":""}>${v==="yes"?"Yes":"No"}</button>`).join("")}</div>`;
}
// multi-select lists look like a checklist so it's clear you can pick more than one
function checksHTML(key,checks,sel,label,ro){
  sel=sel||[];
  return `<div class="log-item-label">Check all that apply</div><div class="log-checklist" role="group" aria-label="${esc(label)}: check all that apply">${checks.map(c=>{ const on=sel.includes(c.id);
    return `<button type="button" class="log-check ${on?"on":""}" role="checkbox" aria-checked="${on}" data-check="${key}" data-id="${c.id}" ${ro?"disabled":""}><span class="log-box" aria-hidden="true">${on?"✓":""}</span><span>${esc(c.label)}</span></button>`; }).join("")}</div>`;
}
const fmtSleep=h=>h>=12?"12+ hours":`${h} hour${h===1?"":"s"}`;
function noteHTML(name,val,label,ro){ return `<label class="log-field"><span class="small muted">${esc(label)}</span><input type="text" maxlength="300" data-note="${name}" value="${esc(val||"")}" ${ro?"readonly":""}></label>`; }
// section icons are emoji, plus a few small drawings for things emoji doesn't have
const LOG_SVG={"pill-bottle":`<svg class="log-ico" width="1.15em" height="1.15em" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="5.5" y="1.5" width="13" height="5" rx="1.4" fill="#f4f4f2" stroke="#8a8f94" stroke-width=".9"/><path d="M8 2.6v2.8M10.7 2.6v2.8M13.3 2.6v2.8M16 2.6v2.8" stroke="#b7bbbf" stroke-width=".8"/><rect x="6.5" y="6.5" width="11" height="2" rx=".6" fill="#c7680f"/><rect x="6" y="8" width="12" height="14.5" rx="2.2" fill="#f0892a"/><rect x="7.5" y="9.5" width="2" height="11.5" rx="1" fill="#fff" opacity=".28"/><rect x="7.6" y="12" width="8.8" height="6.6" rx=".9" fill="#fff"/><rect x="9" y="13.6" width="6" height="1" rx=".5" fill="#f0892a"/><rect x="9" y="15.6" width="4" height="1" rx=".5" fill="#f5b06e"/></svg>`};
const logIcon=sec=>LOG_SVG[sec.icon]||sec.icon;
function logSectionHTML(sec,a,ro,d){
  const head=`<div class="log-sec-head"><h3><span aria-hidden="true">${logIcon(sec)}</span>${esc(sec.title)}</h3>${!ro&&(sec.items||sec.type==="checks"||sec.type==="sleep")?`<button type="button" class="linkbtn" data-none="${sec.id}">Nothing to report</button>`:""}</div><p class="small muted">${esc(sec.about)}</p>`;
  let inner="";
  if(sec.items) inner=sec.items.map(it=>{
    const v=a[it.id];
    return `<div class="log-item"><div class="log-item-label">${esc(it.label)}</div>${chipsHTML(it.id,it.scale,v,it.label,ro,...scaleEnds(it))}
      ${it.acted&&(+v>0||a[it.id+"_acted"])?`<div class="log-sub"><span class="log-q">Did you act on it?</span>${ynHTML(it.id+"_acted",a[it.id+"_acted"],it.label+": acted on it",ro)}${a[it.id+"_acted"]==="yes"?noteHTML(it.id+"_note",a[it.id+"_note"],"What happened? (optional)",ro):""}</div>`:""}
      ${it.plan&&(+v>0||a[it.id+"_plan"])?`<div class="log-sub"><span class="log-q">Do you have a plan, intent, or the means?</span>${ynHTML(it.id+"_plan",a[it.id+"_plan"],it.label+": plan",ro)}${a[it.id+"_plan"]==="yes"?noteHTML(it.id+"_note",a[it.id+"_note"],"Anything you want to note (optional)",ro):""}</div>`:""}</div>`;
  }).join("");
  else if(sec.type==="targets"){
    const list=ro?Object.entries(a.targets||{}).map(([id,t])=>({id,name:t.name||logCfg().targets.find(x=>x.id===id)?.name||"Target behavior"})):activeTargets();
    if(!list.length) inner=`<p class="small">${ro?"None logged.":`No behaviors yet. <button type="button" class="linkbtn" id="logToSetup">Add one in setup</button>`}</p>`;
    else { const used=[...new Set(skillUsesOn(d).map(r=>r.id))];
      inner=list.map(tb=>{ const t=(a.targets||{})[tb.id]||{}, sk=t.skills||[], nm=tb.name, K=k=>`tg|${tb.id}|${k}`;
        const opts=[...new Set([...used,...sk])].filter(id=>skillById(id));
        return `<div class="log-item log-target"><div class="log-item-label"><b>${esc(nm)}</b></div>
          <div class="log-sub"><span class="log-q">Urge</span>${chipsHTML(K("urge"),5,t.urge,nm+": urge",ro,"none","strong")}</div>
          <div class="log-sub"><span class="log-q">Did you do it?</span>${ynHTML(K("acted"),t.acted,nm+": did it",ro)}</div>
          <div class="log-sub"><span class="log-q">Did it get in the way of your day?</span>${ynHTML(K("affected"),t.affected,nm+": got in the way",ro)}</div>
          <div class="log-sub"><span class="log-q">Skills you tried</span><div class="log-skill-chips">${opts.map(id=>`<button type="button" class="log-chip wide ${sk.includes(id)?"on":""}" aria-pressed="${sk.includes(id)}" data-tskill="${tb.id}" data-id="${id}" ${ro?"disabled":""}>${esc(skillById(id).name)}</button>`).join("")||(ro?`<span class="small muted">None noted</span>`:"")}
            ${ro?"":`<select class="log-add-skill" data-tadd="${tb.id}" aria-label="Add a skill for ${esc(nm)}"><option value="">+ Add a skill</option>${(SKILLS.data?.skills||[]).filter(k=>!opts.includes(k.id)).map(k=>`<option value="${k.id}">${esc(k.name)}</option>`).join("")}</select>`}</div></div>
          ${noteHTML(K("note"),t.note,"Notes (optional)",ro)}</div>`; }).join(""); }
  }
  else if(sec.type==="sleep"){
    const hs=a.sleep_hours!==undefined;
    inner=`<div class="log-item log-hours ${hs?"":"unset"}"><div class="log-item-label log-hours-head"><label for="logHours">Hours of sleep</label>
        <span><output id="logHoursOut" for="logHours">${hs?fmtSleep(a.sleep_hours):"Not answered"}</output>${hs&&!ro?` <button type="button" class="linkbtn" id="logHoursClear">Clear</button>`:""}</span></div>
      <input type="range" id="logHours" class="log-range" min="0" max="12" step="0.5" value="${hs?Math.min(12,a.sleep_hours):7}" data-range="sleep_hours" aria-valuetext="${hs?fmtSleep(a.sleep_hours):"Not answered"}" ${ro?"disabled":""}>
      <div class="anchors" aria-hidden="true"><span>0</span><span>6</span><span>12+</span></div></div>
      <div class="log-item">${checksHTML("sleep_checks",sec.checks,a.sleep_checks,sec.title,ro)}</div>
      ${noteHTML("sleep_other",a.sleep_other,"Anything else? (optional)",ro)}`;
  }
  else if(sec.type==="checks"){
    inner=`<div class="log-item">${checksHTML(sec.id,sec.checks,a[sec.id],sec.title,ro)}</div>
      ${noteHTML(sec.id+"_other",a[sec.id+"_other"],"Anything else? (optional)",ro)}`;
  }
  else if(sec.type==="meds"){
    inner=`<div class="log-item"><div class="log-item-label">I took my medication as prescribed</div>${ynHTML("meds_taken",a.meds_taken,"Took medication as prescribed",ro)}</div>
      <div class="log-item"><div class="log-item-label">Any medication changes in the last 24 hours?</div>${ynHTML("meds_changed",a.meds_changed,"Medication changes",ro)}${a.meds_changed==="yes"?noteHTML("meds_note",a.meds_note,"What changed? (optional)",ro):""}</div>`;
  }
  else if(sec.type==="substance"){
    inner=`<div class="log-item"><div class="log-item-label">Urge to use</div>${chipsHTML("substance_urge",5,a.substance_urge,"Urge to use",ro,"none","most intense")}</div>
      <div class="log-item"><div class="log-item-label">Did you use in the last 24 hours?</div>${ynHTML("substance_used",a.substance_used,"Used in the last 24 hours",ro)}${a.substance_used==="yes"?noteHTML("substance_note",a.substance_note,"What, and how much? (optional)",ro):""}</div>`;
  }
  const sup=sec.support?supportHTML(logSupport(a).filter(k=>sec.id==="safety"?(k==="crisis"&&(+a.suicidal>0||a.suicidal_plan==="yes"))||k==="others":sec.id==="urges"?k==="crisis":k===sec.support)):(sec.id==="urges"?supportHTML(logSupport(a).filter(k=>k==="crisis"&&(+a.selfharm>0||a.selfharm_acted==="yes"))):"");
  return `<section class="dim log-sec" data-sec="${sec.id}" aria-labelledby="ls-${sec.id}">${head.replace("<h3>",`<h3 id="ls-${sec.id}">`)}${inner}${sup}</section>`;
}
let LF=null;   // the log being edited
function openLog(d){
  if(!LOG.data) return;
  const ex=getLog(d), ro=d!==today();
  LF={date:d, answers:JSON.parse(JSON.stringify(ex?.answers||{})), existing:!!ex, ro, startedAt:ex?.startedAt||new Date().toISOString(), step:0, anim:true, dir:"fwd"}; LF.orig=JSON.stringify(LF.answers);
  logSheet("Daily Log", "", "", "");
  logBg.querySelector("#log-title").nextElementSibling.outerHTML=`<span class="sheet-date">${d===today()?"Today · ":""}${fmtDate(d)}${ro?` · <span class="ro-tag">🔒 Read only</span>`:""}</span>`;
  logBg.addEventListener("keydown",e=>{ // ←/→ move between sections, like the check-ins
    if(!LF||e.target.closest("input,textarea,select")) return;
    const n=logWalkSections().length;
    if(e.key==="ArrowRight"&&LF.step<n-1){ e.preventDefault(); logGo(LF.step+1); }
    else if(e.key==="ArrowLeft"&&LF.step>0){ e.preventDefault(); logGo(LF.step-1); } });
  drawLog();
}
// the sections to step through: Target behaviors only when there's a behavior to log (or, on a past day, one was logged)
function logWalkSections(){
  return logEnabledSections().filter(s=>s.type!=="targets" || (LF?.ro ? logHasAnswers({targets:LF.answers.targets}) : activeTargets().length>0));
}
// a section counts as answered once anything in it has a value
function logSecDone(sec,a){
  if(sec.type==="targets") return logHasAnswers({targets:a.targets});
  const ids=(sec.items||[]).map(it=>it.id).concat(sec.id);
  return Object.keys(a).some(k=>ids.some(id=>k===id||k.startsWith(id+"_")) && logHasAnswers({[k]:a[k]}));
}
// closing an edited log asks first, the same as a check-in
function logRequestClose(){
  if(LF && !LF.ro && JSON.stringify(LF.answers)!==LF.orig) return confirmBox("Discard this daily log?","Your answers haven't been saved yet.","Discard",()=>{ LF=null; closeLogSheet(); });
  LF=null; closeLogSheet();
}
function logGo(n){ if(!LF) return; LF.dir=n<LF.step?"back":"fwd"; LF.step=n; LF.anim=true; drawLog(); logBg?.querySelector(".stepdot.cur")?.focus({preventScroll:true}); }
function drawLog(keepScroll){
  if(!logBg||!LF) return;
  const body=logBg.querySelector("#logBody"), foot=logBg.querySelector("#logFoot"), y=body.scrollTop, a=LF.answers;
  const secs=logWalkSections(), N=secs.length;
  LF.step=Math.max(0,Math.min(LF.step,N-1));
  const sec=secs[LF.step], last=LF.step>=N-1, anim=LF.anim; LF.anim=false;
  let steps=logBg.querySelector("#logSteps");
  if(!steps){ steps=document.createElement("div"); steps.id="logSteps"; steps.className="steps log-steps"; steps.setAttribute("role","group"); steps.setAttribute("aria-label","Sections"); body.before(steps); }
  steps.hidden=N<2; steps.style.display=N<2?"none":"";
  steps.innerHTML=secs.map((x,i)=>{ const done=logSecDone(x,a);
    return `<button type="button" class="stepdot ${i===LF.step?"cur":""} ${done?"done":""}" data-lstep="${i}" title="${esc(x.title)}" aria-label="${esc(x.title)}${done?", answered":""}" ${i===LF.step?'aria-current="step"':""}><span aria-hidden="true">${logIcon(x)}</span></button>`; }).join("");
  body.innerHTML=N?`<div class="stepcount">Section ${LF.step+1} of ${N}${LF.step===0&&!LF.ro?`<br>The last 24 hours. Skip anything that doesn't apply.`:""}</div>
      <div class="${anim?"step-in":""} ${anim&&LF.dir==="back"?"from-left":""}">${logSectionHTML(sec,a,LF.ro,LF.date)}</div>
      ${last&&!LF.ro?`<p class="small muted log-privacy">${esc(LOG.data.privacy)}</p>`:""}
      ${LF.existing&&!last&&!LF.ro?`<div style="text-align:right;margin-top:10px"><button type="button" class="linkbtn" id="logSaveNow">Save changes now</button></div>`:""}`
    :`<p>No sections are turned on. <button type="button" class="linkbtn" id="logToSetup">Open setup</button></p>`;
  foot.innerHTML=!N?`<button class="btn" id="logDone">Close</button>`
    :`<button class="btn ghost" id="logPrev" ${LF.step===0?"disabled":""}>← Back</button>`
     +(last?(LF.ro?`<button class="btn" id="logDone">Close</button>`:`<button class="btn" id="logSave">${LF.existing?"Save changes":"Save today's log"}</button>`)
           :`<button class="btn" id="logNext">Next: ${esc(secs[LF.step+1].title)} →</button>`);
  if(keepScroll) body.scrollTop=y; else body.scrollTop=0;
  steps.querySelector(".stepdot.cur")?.scrollIntoView({block:"nearest",inline:"nearest"});
  steps.querySelectorAll("[data-lstep]").forEach(b=>b.onclick=()=>logGo(+b.dataset.lstep));
  const pv=foot.querySelector("#logPrev"); if(pv) pv.onclick=()=>logGo(LF.step-1);
  const nx=foot.querySelector("#logNext"); if(nx) nx.onclick=()=>logGo(LF.step+1);
  const sn=body.querySelector("#logSaveNow"); if(sn) sn.onclick=saveLog;
  const set=(k,v)=>{ if(v===undefined||v==="") delete a[k]; else a[k]=v; };
  const tgt=id=>{ if(!a.targets||Array.isArray(a.targets)) a.targets={}; return a.targets[id] ||= {name:logCfg().targets.find(x=>x.id===id)?.name||""}; };
  body.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{
    const k=b.dataset.k, raw=b.dataset.v, v=/^\d+$/.test(raw)?+raw:raw;
    if(k.startsWith("tg|")){ const [,id,f]=k.split("|"), t=tgt(id); t[f]=t[f]===v?undefined:v; }
    else set(k, a[k]===v?undefined:v);
    drawLog(true);
  });
  body.querySelectorAll("[data-check]").forEach(b=>b.onclick=()=>{ const k=b.dataset.check, id=b.dataset.id, l=new Set(a[k]||[]); l.has(id)?l.delete(id):l.add(id); a[k]=[...l]; if(!a[k].length) delete a[k]; drawLog(true); });
  body.querySelectorAll("[data-tskill]").forEach(b=>b.onclick=()=>{ const t=tgt(b.dataset.tskill), l=new Set(t.skills||[]); l.has(b.dataset.id)?l.delete(b.dataset.id):l.add(b.dataset.id); t.skills=[...l]; drawLog(true); });
  body.querySelectorAll("[data-tadd]").forEach(x=>x.onchange=()=>{ if(!x.value) return; const t=tgt(x.dataset.tadd); t.skills=[...new Set([...(t.skills||[]),x.value])]; drawLog(true); });
  body.querySelectorAll("[data-note]").forEach(x=>x.oninput=()=>{ const k=x.dataset.note; if(k.startsWith("tg|")) tgt(k.split("|")[1]).note=x.value; else set(k,x.value); });
  body.querySelectorAll("[data-range]").forEach(x=>{ const out=body.querySelector("#logHoursOut");
    x.oninput=()=>{ const n=+x.value; set(x.dataset.range,n); out.textContent=fmtSleep(n); x.setAttribute("aria-valuetext",fmtSleep(n)); x.closest(".log-hours").classList.remove("unset"); };
    x.onchange=()=>{ drawLog(true); body.querySelector("#logHours")?.focus(); };
    // a tap on the thumb right where it sits still counts as an answer
    x.onpointerup=()=>{ if(a[x.dataset.range]===undefined){ x.oninput(); drawLog(true); body.querySelector("#logHours")?.focus(); } }; });
  const hc=body.querySelector("#logHoursClear"); if(hc) hc.onclick=()=>{ set("sleep_hours",undefined); drawLog(true); body.querySelector("#logHours")?.focus(); };
  body.querySelectorAll("[data-none]").forEach(b=>b.onclick=()=>{ const sec=logSection(b.dataset.none);
    (sec.items||[]).forEach(it=>{ a[it.id]=it.reversed?undefined:0; if(it.reversed) delete a[it.id]; delete a[it.id+"_acted"]; delete a[it.id+"_plan"]; delete a[it.id+"_note"]; });
    if(sec.type==="checks"){ a[sec.id]=sec.id==="appetite"?["normal"]:[]; }
    if(sec.type==="sleep"){ a.sleep_checks=[...new Set([...(a.sleep_checks||[]).filter(x=>x==="well"),"well"])]; }
    drawLog(true); });
  const ts=body.querySelector("#logToSetup"); if(ts) ts.onclick=()=>{ closeLogSheet(true); openLogSetup(); };
  const dn=foot.querySelector("#logDone"); if(dn) dn.onclick=()=>{ LF=null; closeLogSheet(); };
  const sv=foot.querySelector("#logSave"); if(sv) sv.onclick=saveLog;
}
function logHasAnswers(a){ return Object.keys(a).some(k=>{ const v=a[k]; return k==="targets"?Object.values(v||{}).some(t=>t&&Object.entries(t).some(([f,x])=>f!=="name"&&x!==undefined&&x!==""&&!(Array.isArray(x)&&!x.length))):!(v===undefined||v===""||(Array.isArray(v)&&!v.length)); }); }
async function saveLog(){
  if(!LF) return;
  if(!logHasAnswers(LF.answers)){ LF=null; closeLogSheet(); return toast("Nothing to save, so nothing was changed."); }
  const before=earnedBadges(S.entries), now=new Date().toISOString(), prev=getLog(LF.date);
  const doc={key:logKey(LF.date),kind:"log",date:LF.date,answers:LF.answers,startedAt:LF.startedAt,createdAt:prev?.createdAt||now,updatedAt:now,v:1};
  try{ await S.store.save(doc); }catch(e){ return toast(e?.code==="unreadable"?"Bookends couldn't read your saved data, so it won't save over it. Nothing was changed.":"Couldn't save. Please try again."); }
  S.logs[LF.date]=doc;
  const after=earnedBadges(S.entries); logPendingBadges=badgeList().filter(b=>after[b.id]&&!before[b.id]);
  const sup=logSupport(doc.answers).filter(k=>k==="crisis"||k==="others");
  if(sup.length) logPendingBadges=[];   // safety comes first: no celebration now (badges still show in History)
  LF=null; closeLogSheet();
  if(!logPendingBadges.length && !sup.length) toast(prev?"Daily log updated":"Daily log saved. Thanks for checking in with yourself.");
  if(sup.length) setTimeout(()=>modal(`<div class="big" aria-hidden="true">🛟</div><h2>Please reach out</h2>${supportHTML(sup)}<div class="actions" style="justify-content:center"><button class="btn" data-close>OK</button></div>`),250);
}

/* A readable summary, for History and the provider report */
function logSummaryRows(lg,{sensitive=true}={}){
  const a=lg.answers, rows=[];
  for(const sec of logEnabledSections().concat((LOG.data?.sections||[]).filter(s=>!logOn(s.id)))){
    if(!sensitive && sec.sensitive) continue;
    if(sec.items) sec.items.forEach(it=>{ if(!sensitive && it.sensitive) return; const v=a[it.id]; if(v===undefined) return;
      let txt=`${v}/${it.scale}`; if(a[it.id+"_acted"]) txt+=`, acted on it: ${a[it.id+"_acted"]}`; if(a[it.id+"_plan"]) txt+=`, plan or means: ${a[it.id+"_plan"]}`; if(a[it.id+"_note"]) txt+=` (${a[it.id+"_note"]})`;
      if(+v>0||it.reversed||a[it.id+"_acted"]==="yes"||a[it.id+"_plan"]==="yes") rows.push([it.label,txt,it.sensitive||sec.sensitive]); });
    else if(sec.type==="targets") Object.entries(a.targets||{}).forEach(([id,t])=>{ if(!t) return; const nm=t.name||logCfg().targets.find(x=>x.id===id)?.name||"Target behavior";
      const bits=[t.urge!==undefined?`urge ${t.urge}/5`:"", t.acted?`did it: ${t.acted}`:"", t.affected?`got in the way: ${t.affected}`:"", (t.skills||[]).length?`skills: ${(t.skills||[]).map(id=>skillById(id)?.name||id).join(", ")}`:"", t.note?`(${t.note})`:""].filter(Boolean);
      if(bits.length) rows.push([nm,bits.join(", "),false]); });
    else if(sec.type==="sleep"){ const bits=[a.sleep_hours!==undefined?fmtSleep(a.sleep_hours):"", ...(a.sleep_checks||[]).map(id=>sec.checks.find(c=>c.id===id)?.label).filter(Boolean), a.sleep_other||""].filter(Boolean); if(bits.length) rows.push(["Sleep",bits.join(", "),false]); }
    else if(sec.type==="checks"){ const bits=[...(a[sec.id]||[]).map(id=>sec.checks.find(c=>c.id===id)?.label).filter(Boolean), a[sec.id+"_other"]||""].filter(Boolean); if(bits.length) rows.push([sec.title,bits.join(", "),!!sec.sensitive]); }
    else if(sec.type==="meds"){ const bits=[a.meds_taken?`took as prescribed: ${a.meds_taken}`:"", a.meds_changed?`changes: ${a.meds_changed}${a.meds_note?` (${a.meds_note})`:""}`:""].filter(Boolean); if(bits.length) rows.push(["Medication",bits.join(", "),false]); }
    else if(sec.type==="substance"){ const bits=[a.substance_urge!==undefined?`urge ${a.substance_urge}/5`:"", a.substance_used?`used: ${a.substance_used}${a.substance_note?` (${a.substance_note})`:""}`:""].filter(Boolean); if(bits.length) rows.push(["Substance use",bits.join(", "),true]); }
  }
  return rows;
}
function dailyLogDayHTML(d){
  const lg=getLog(d); if(!lg) return "";
  const rows=logSummaryRows(lg);
  return `<div class="dd-block log-day"><div class="dd-head"><h3>📓 Daily log</h3><button class="linkbtn" data-log-open="${d}">${d===today()?"View or edit":"View"}</button></div>
    ${rows.length?`<dl class="log-sum">${rows.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`:`<p class="small muted">Logged, with nothing notable to report.</p>`}</div>`;
}

/* Exports: daily log per day; sensitive sections only when chosen */
function logExport(d,withNotes,sensitive){
  const lg=getLog(d); if(!lg) return null;
  const a=lg.answers, out={loggedAt:utc(lg.createdAt)}; if(utc(lg.updatedAt)!==utc(lg.createdAt)) out.updatedAt=utc(lg.updatedAt);
  for(const sec of LOG.data?.sections||[]){
    if(sec.sensitive && !sensitive) continue;
    if(sec.items){ const o={}; sec.items.forEach(it=>{ if(it.sensitive&&!sensitive) return; if(a[it.id]!==undefined){ o[it.id]={rating:a[it.id],outOf:it.scale}; if(a[it.id+"_acted"]) o[it.id].actedOnIt=a[it.id+"_acted"]; if(a[it.id+"_plan"]) o[it.id].planIntentOrMeans=a[it.id+"_plan"]; if(withNotes&&a[it.id+"_note"]) o[it.id].note=a[it.id+"_note"]; } }); if(Object.keys(o).length) out[sec.id]=o; }
    else if(sec.type==="targets"){ const o=Object.entries(a.targets||{}).map(([id,t])=>{ if(!t) return null; const nm=t.name||logCfg().targets.find(x=>x.id===id)?.name||"Target behavior"; if(t.urge===undefined&&!t.acted&&!t.affected&&!(t.skills||[]).length&&!t.note) return null; return {behavior:nm, ...(t.urge!==undefined?{urge:t.urge,outOf:5}:{}), ...(t.acted?{didIt:t.acted}:{}), ...(t.affected?{gotInTheWay:t.affected}:{}), ...((t.skills||[]).length?{skillsTried:t.skills.map(id=>skillById(id)?.name||id)}:{}), ...(withNotes&&t.note?{note:t.note}:{})}; }).filter(Boolean); if(o.length) out.targets=o; }
    else if(sec.type==="sleep"){ if(a.sleep_hours!==undefined||(a.sleep_checks||[]).length) out.sleep={...(a.sleep_hours!==undefined?{hours:Math.min(12,a.sleep_hours),...(a.sleep_hours>=12?{hoursOrMore:true}:{})}:{}), ...((a.sleep_checks||[]).length?{notes:a.sleep_checks.map(id=>sec.checks.find(c=>c.id===id)?.label||id)}:{}), ...(withNotes&&a.sleep_other?{other:a.sleep_other}:{})}; }
    else if(sec.type==="checks"){ if((a[sec.id]||[]).length) out[sec.id]={checked:a[sec.id].map(id=>sec.checks.find(c=>c.id===id)?.label||id), ...(withNotes&&a[sec.id+"_other"]?{other:a[sec.id+"_other"]}:{})}; }
    else if(sec.type==="meds"){ if(a.meds_taken||a.meds_changed) out.medication={...(a.meds_taken?{tookAsPrescribed:a.meds_taken}:{}), ...(a.meds_changed?{changed:a.meds_changed}:{}), ...(withNotes&&a.meds_note?{note:a.meds_note}:{})}; }
    else if(sec.type==="substance"){ if(a.substance_urge!==undefined||a.substance_used) out.substance={...(a.substance_urge!==undefined?{urge:a.substance_urge,outOf:5}:{}), ...(a.substance_used?{used:a.substance_used}:{}), ...(withNotes&&a.substance_note?{note:a.substance_note}:{})}; }
  }
  return out;
}

/* Badges for keeping a daily log: always for showing up, never for what's in it */
function dailyLogBadges(out){
  if(!LOG.data) return;
  const add=(id,em,name,desc,d)=>{ DYN_BADGES[id]={id,em,name,desc}; if(d && !out[id]) out[id]=d; };
  const c=logCfg();
  if(c.setup && c.setupAt) add("log-setup","🛠️","Made It Yours","Set up your daily log",ymd(new Date(c.setupAt)));
  const firstTb=c.targets.map(t=>t.addedAt).filter(Boolean).sort()[0];
  if(c.setup && firstTb) add("log-targets","🎯","Know Your Targets","Named a target behavior to work on",ymd(new Date(firstTb)));
  const days=Object.keys(S.logs).filter(d=>d<=today()).sort(); if(!days.length) return;
  add("log-first","📓","First Page","Filled out your first daily log",days[0]);
  [[3,"📗","Getting the Hang of It"],[7,"📘","A Week of Pages"],[14,"📙","Two Weeks of Pages"],[30,"📚","A Month of Pages"],[60,"🗂️","Chapter Two"],[100,"💯","A Hundred Pages"],[365,"🏛️","A Year of Pages"]]
    .forEach(([n,em,name])=>{ if(days.length>=n) add("log-"+n,em,name,`Filled out ${n} daily logs`,days[n-1]); });
  // three logs within any seven days
  for(let i=2;i<days.length;i++) if((parse(days[i])-parse(days[i-2]))/86400000<=6){ add("log-3in7","🗓️","Three in a Week","Filled out three daily logs in one week",days[i]); break; }
  // seven days in a row
  let run=1; for(let i=1;i<days.length;i++){ run=addDays(days[i-1],1)===days[i]?run+1:1; if(run>=7){ add("log-7row","🔗","Seven Straight","Filled out a daily log seven days in a row",days[i]); break; } }
  // back after a break of a week or more
  for(let i=1;i<days.length;i++) if((parse(days[i])-parse(days[i-1]))/86400000>=8){ add("log-back","🔄","Back to the Page","Came back to your daily log after a break",days[i]); break; }
  // morning, night and daily log on the same day
  const full=days.find(d=>getEntry(d,"morning")&&getEntry(d,"night")); if(full) add("log-fullday","🌗","The Whole Day","Morning intention, nightly reflection and daily log on the same day",full);
  // weekend: Saturday and Sunday of the same weekend
  const sat=days.find(d=>parse(d).getDay()===6 && days.includes(addDays(d,1))); if(sat) add("log-weekend","🛋️","Weekend Pages","Filled out your daily log on a Saturday and Sunday",addDays(sat,1));
  // noted a skill for a target behavior
  const sk=days.find(d=>Object.values(S.logs[d].answers.targets||{}).some(t=>(t?.skills||[]).length)); if(sk) add("log-skills","🧰","Skills on Paper","Noted the skills you tried for a target behavior",sk);
  // sleep hours on 7 days
  const sl=days.filter(d=>S.logs[d].answers.sleep_hours!==undefined); if(sl.length>=7) add("log-sleep7","😴","Sleep Detective","Logged your sleep on seven days",sl[6]);
  // every turned-on section filled in one log
  const ev=days.find(d=>{ const a=S.logs[d].answers, secs=logEnabledSections(); return secs.length>=3 && secs.every(s=>s.items?s.items.some(it=>a[it.id]!==undefined):s.type==="targets"?Object.values(a.targets||{}).some(t=>t&&(t.urge!==undefined||t.acted||t.affected))||!activeTargets().length:s.type==="sleep"?(a.sleep_hours!==undefined||(a.sleep_checks||[]).length):s.type==="checks"?(a[s.id]||[]).length:s.type==="meds"?!!(a.meds_taken||a.meds_changed):s.type==="substance"?(a.substance_urge!==undefined||!!a.substance_used):true); });
  if(ev) add("log-complete","✅","Every Page Turned","Filled in every section of your daily log",ev);
}

/* ---------- History ---------- */
function showDayInHistory(d){
  S.histDay=d; S.cal=new Date(+d.slice(0,4),+d.slice(5,7)-1,1); setView("history");
  setTimeout(()=>document.getElementById("dayDetail")?.scrollIntoView({behavior:"smooth",block:"start"}),50);
}
function dayDetailHTML(d){
  const isToday=d===today(), ents=["morning","night"].map(k=>[k,getEntry(d,k)]);
  const parts=ents.map(([k,e])=>{
    if(!e) return "";
    const rows=sectionsWithAnswers(e).filter(x=>x.rating||x.notes.length).map(x=>{
      const D=DIMENSIONS[x.sec.dim];
      return `<li style="--dc:${D.color}"><div class="dd-row"><span class="dd-area">${D.icon} ${x.sec.dim==="closing"?"Proud of":D.label}</span>${x.rating?dots(x.rating):""}</div>
        ${x.notes.map(n=>`<div class="dd-q">${esc(n.q)}</div><div class="dd-a">${esc(n.a)}</div>`).join("")}</li>`;
    }).join("");
    return `<div class="dd-block ${k}"><div class="dd-head"><h3>${FORMS[k].icon} ${FORMS[k].title}</h3><button class="linkbtn" data-open-k="${k}">Open</button></div>
      ${rows?`<ul class="dd-list">${rows}</ul>`:`<p class="muted small">Checked in, no answers recorded.</p>`}</div>`;
  }).join("");
  const none=!ents.some(([,e])=>e), sk=skillsDayLogHTML(d)+dailyLogDayHTML(d), bd=dayBadgesListHTML(d), vc=visitCount(d);
  return `<section class="card day-detail" id="dayDetail">
      <div class="dd-top"><h2>${isToday?"Today · ":""}${fmtDate(d)}</h2><button class="xbtn" id="ddClose" aria-label="Close day">✕</button></div>
      ${vc?`<p class="dd-visits small muted"><span aria-hidden="true">📖</span> ${visitText(vc)}</p>`:""}
      ${none&&!sk&&!bd?`<p class="muted">${isToday?"Nothing logged yet today.":"No check-ins this day. That's okay. There's always tomorrow."}</p>`:parts+sk+bd}
    </section>`;
}
function renderHistory(){
  const s=computeStats(S.entries), t=today();
  const c=S.cal, y=c.getFullYear(), mo=c.getMonth();
  const first=new Date(y,mo,1), startPad=first.getDay(), dim=new Date(y,mo+1,0).getDate();
  const cells=[]; for(let i=0;i<startPad;i++) cells.push(`<span></span>`);
  for(let d=1; d<=dim; d++){ const ds=ymd(new Date(y,mo,d)); const r=s.byDate[ds]||{};
    cells.push(`<button class="cell ${ds>t?"future":""} ${ds===t?"today":""} ${ds===S.histDay?"sel":""}" data-d="${ds}" title="${fmtDate(ds)}" ${ds>t?"disabled":""}><span class="m ${r.morning?"on":""}"></span><span class="n ${r.night?"on":""}"></span></button>`); }
  const days=historyDays();
  $app.innerHTML = `
    ${S.histDay?dayDetailHTML(S.histDay):""}
    <div class="card" ${S.histDay?'style="margin-top:14px"':""}>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
        <button class="back" id="prev">←</button>
        <h2 style="font-size:1.1rem">${c.toLocaleDateString(undefined,{month:"long",year:"numeric"})}</h2>
        <button class="back" id="next">→</button>
      </div>
      <div class="cal">${"SMTWTFS".split("").map(d=>`<span class="h">${d}</span>`).join("")}${cells.join("")}</div>
      <div class="legend"><span><i style="background:var(--morning)"></i>Morning</span><span><i class="lg-n" style="background:var(--night)"></i>Night</span><span class="muted">Tap a day to see everything you wrote</span></div>
    </div>
    ${badgesSectionHTML()}
    <div class="section-title"><h2>Trends</h2><span class="small muted">last 30 days · 1–5</span></div>
    <div class="card">${trendsHTML()}</div>
    ${logTrendsSectionHTML()}
    <div class="section-title"><h2>Entries</h2><span class="small muted">${days.length?"Swipe or use the arrows":""}</span></div>
    <div id="entryPager">${entryPagerHTML(days)}</div>
  `;
  document.getElementById("prev").onclick=()=>{S.cal=new Date(y,mo-1,1);render();};
  document.getElementById("next").onclick=()=>{S.cal=new Date(y,mo+1,1);render();};
  $app.querySelectorAll(".cell[data-d]:not(.future)").forEach(b=>b.onclick=()=>{ S.histDay=b.dataset.d; render(); document.getElementById("dayDetail")?.scrollIntoView({behavior:"smooth",block:"start"}); });
  const ddc=document.getElementById("ddClose"); if(ddc) ddc.onclick=()=>{ S.histDay=null; render(); };
  $app.querySelectorAll(".day-detail [data-open-k]").forEach(b=>b.onclick=()=>openForm(b.dataset.openK,S.histDay));
  const ba=document.getElementById("badgesAll"); if(ba) ba.onclick=()=>{ S.badgesAll=!S.badgesAll; const y=scrollY; render(); scrollTo(0,y); document.getElementById("badgesAll")?.focus(); };
  focusBadgeAfterRender();
  $app.querySelectorAll(".bd-row").forEach(b=>b.onclick=()=>showBadges(b.dataset.badge));
  bindHistoryRows($app);
  bindEntryPager(days);
}
function bindHistoryRows(root){
  root.querySelectorAll(".entry-row[data-k]").forEach(b=>b.onclick=()=>{const e=S.entries.find(x=>x.key===b.dataset.k); if(e) openForm(e.kind,e.date);});
  root.querySelectorAll("[data-log-open]").forEach(b=>b.onclick=()=>openLog(b.dataset.logOpen));
  root.querySelectorAll("[data-day-open]").forEach(b=>b.onclick=()=>{ S.histDay=b.dataset.dayOpen; render(); document.getElementById("dayDetail")?.scrollIntoView({behavior:"smooth",block:"start"}); });
}
/* Entries, one day at a time. Days run oldest (left) to newest (right): swipe right or tap ← for an older day. */
function entryPagerIndex(days){ const i=S.entryDay?days.indexOf(S.entryDay):0; return i<0?0:i; }
function entryPagerHTML(days){
  if(!days.length) return `<div class="card muted">No entries yet. Your first check-in will show up here.</div>`;
  const i=entryPagerIndex(days), n=days.length;
  return `<div class="pager-view"><div class="pager-slide">${dayEntryHTML(days[i])}</div></div>
    <div class="pager-nav"><button class="back" data-pg="1" ${i>=n-1?"disabled":""} aria-label="Older day">← Older</button>
      <span class="small muted" aria-live="polite">${n-i} of ${n}</span>
      <button class="back" data-pg="-1" ${i===0?"disabled":""} aria-label="Newer day">Newer →</button></div>`;
}
function bindEntryPager(days){
  const box=document.getElementById("entryPager"); if(!box||!days.length) return;
  const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let busy=false;
  const wire=()=>{ bindHistoryRows(box); box.querySelectorAll("[data-pg]").forEach(b=>b.onclick=()=>go(+b.dataset.pg)); };
  // dir +1 = older (slides in from the left), -1 = newer (from the right)
  const go=dir=>{
    const i=entryPagerIndex(days), j=i+dir, slide=box.querySelector(".pager-slide");
    if(busy||j<0||j>=days.length){ if(slide){ slide.style.transition="transform .2s"; slide.style.transform=""; } return; }
    S.entryDay=days[j];
    const swap=()=>{ const hadFocus=box.contains(document.activeElement)&&document.activeElement.dataset.pg;
      box.innerHTML=entryPagerHTML(days); wire();
      if(hadFocus) (box.querySelector(`[data-pg="${hadFocus}"]:not(:disabled)`)||box.querySelector("[data-pg]:not(:disabled)"))?.focus();
      if(still) return;
      const ns=box.querySelector(".pager-slide"); ns.style.transition="none"; ns.style.transform=`translateX(${-dir*40}%)`; ns.style.opacity="0";
      requestAnimationFrame(()=>requestAnimationFrame(()=>{ ns.style.transition="transform .22s ease-out, opacity .22s"; ns.style.transform=""; ns.style.opacity=""; }));
    };
    if(still||!slide) return swap();
    busy=true; slide.style.transition="transform .16s ease-in, opacity .16s"; slide.style.transform=`translateX(${dir*60}%)`; slide.style.opacity="0";
    setTimeout(()=>{ busy=false; swap(); },160);
  };
  wire();
  // Swipe: follow the finger sideways, let vertical moves scroll the page
  let x0=null, y0=0, dx=0, horiz=null, swiped=false;
  box.addEventListener("touchstart",e=>{ if(e.touches.length!==1||busy) return; x0=e.touches[0].clientX; y0=e.touches[0].clientY; dx=0; horiz=null; },{passive:true});
  box.addEventListener("touchmove",e=>{ if(x0===null) return; const t=e.touches[0]; dx=t.clientX-x0; const dy=t.clientY-y0;
    if(horiz===null && (Math.abs(dx)>8||Math.abs(dy)>8)) horiz=Math.abs(dx)>Math.abs(dy)*1.2;
    if(horiz && !still){ const s=box.querySelector(".pager-slide"), i=entryPagerIndex(days), edge=(dx>0&&i>=days.length-1)||(dx<0&&i===0);
      if(s){ s.style.transition="none"; s.style.transform=`translateX(${edge?dx/4:dx}px)`; } } },{passive:true});
  box.addEventListener("touchend",()=>{ if(x0===null) return; const far=horiz&&Math.abs(dx)>50; x0=null;
    if(far){ swiped=true; setTimeout(()=>swiped=false,350); go(dx>0?1:-1); }
    else if(horiz){ const s=box.querySelector(".pager-slide"); if(s){ s.style.transition="transform .2s"; s.style.transform=""; } } });
  box.addEventListener("touchcancel",()=>{ x0=null; const s=box.querySelector(".pager-slide"); if(s){ s.style.transition="transform .2s"; s.style.transform=""; } });
  box.addEventListener("click",e=>{ if(swiped){ e.stopPropagation(); e.preventDefault(); } },true);
  box.addEventListener("keydown",e=>{ if(e.target.closest("input,textarea,select")) return;
    if(e.key==="ArrowLeft"){ e.preventDefault(); go(1); } else if(e.key==="ArrowRight"){ e.preventDefault(); go(-1); } });
}
/* Entries grouped by day: check-ins and skills, in the order they happened, with times */
function historyDays(){
  return [...new Set(S.entries.map(e=>e.date).concat(Object.keys(S.skillLog).filter(d=>S.skillLog[d].length),S.startAt&&S.startDate?[S.startDate]:[],Object.keys(S.visits),Object.keys(S.logs)))].filter(d=>d<=today()).sort().reverse();
}
const clock=iso=>{ const t=iso?new Date(iso):null; return t&&!isNaN(t)?t.toLocaleTimeString([], {hour:"numeric",minute:"2-digit"}):""; };
function dayEntryHTML(d){
  const ev=[];
  for(const k of ["morning","night"]){ const e=getEntry(d,k); if(!e) continue;
    const edited=e.updatedAt&&e.createdAt&&new Date(e.updatedAt)-new Date(e.createdAt)>60000;
    ev.push({at:e.createdAt||"", sort:e.createdAt||(k==="morning"?"0":"2"), html:`<li><button class="entry-row" data-k="${e.key}"><span class="er-time">${clock(e.createdAt)||"&nbsp;"}</span><span class="er-ico" aria-hidden="true">${FORMS[k].icon}</span><span class="er-text"><b>${FORMS[k].title}</b>${edited?`<span class="small muted"> · edited ${clock(e.updatedAt)}</span>`:""}</span><span class="avg">${avgRating(e)?.toFixed(1)??"–"}</span></button></li>`}); }
  for(const r of skillUsesOn(d)){ const k=skillById(r.id);
    ev.push({sort:r.at||"1", html:`<li><div class="entry-row skill-row"><span class="er-time">${clock(r.at)||"&nbsp;"}</span><span class="er-ico" aria-hidden="true">🧰</span><span class="er-text"><b>${esc(k?k.name:r.id)}</b><span class="small muted"> · ${r.helped?HELPED_LABEL[r.helped]:"Used"}</span>${r.note?`<span class="er-note">${esc(r.note)}</span>`:""}</span></div></li>`}); }
  const lg=getLog(d);
  if(lg) ev.push({sort:lg.createdAt||"1", html:`<li><button class="entry-row" data-log-open="${d}"><span class="er-time">${clock(lg.createdAt)||"&nbsp;"}</span><span class="er-ico" aria-hidden="true">📓</span><span class="er-text"><b>Daily log</b>${lg.updatedAt&&lg.createdAt&&new Date(lg.updatedAt)-new Date(lg.createdAt)>60000?`<span class="small muted"> · edited ${clock(lg.updatedAt)}</span>`:""}</span></button></li>`});
  const NUDGE_WORD={opened:"You tried it",dismissed:"You tapped Not now","no response":"No response"};
  for(const n of nudgeOutcomes(d)){ const k=skillById(n.skill);
    ev.push({sort:n.at, html:`<li><div class="entry-row skill-row"><span class="er-time">${clock(n.at)||"&nbsp;"}</span><span class="er-ico" aria-hidden="true">💡</span><span class="er-text"><b>Suggested ${esc(k?k.name:n.skill)}</b><span class="small muted"> · ${NUDGE_WORD[n.outcome]||esc(n.outcome)}</span></span></div></li>`}); }
  if(S.startAt && S.startDate===d) ev.push({sort:S.startAt, html:`<li><div class="entry-row skill-row"><span class="er-time">${clock(S.startAt)||"&nbsp;"}</span><span class="er-ico" aria-hidden="true">👣</span><span class="er-text"><b>First visit</b><span class="small muted"> · Started Bookends</span></span></div></li>`});
  ev.sort((a,b)=>a.sort.localeCompare(b.sort));
  const vc=visitCount(d);
  return `<section class="card day-entry"><button class="de-head" data-day-open="${d}"><h3>${d===today()?"Today · ":""}${fmtDate(d)}</h3><span class="small muted">View day →</span></button>${ev.length?`<ul class="de-list">${ev.map(x=>x.html).join("")}</ul>`:""}${vc?`<p class="de-visits small muted"><span aria-hidden="true">📖</span> ${visitText(vc)}</p>`:""}</section>`;
}
function trendsHTML(){
  const t=today(), days=[...Array(30)].map((_,i)=>addDays(t,i-29));
  const dims=Object.keys(DIMENSIONS).filter(k=>FORMS.morning.sections.concat(FORMS.night.sections).some(s=>s.dim===k && s.scale));
  if(!S.entries.length) return `<div class="muted small">Trends appear once you've logged a few check-ins.</div>`;
  // first row: overall = the average of all ratings in each check-in
  const rows=[{icon:"✨",label:"Overall",val:e=>avgRating(e),cls:" overall"}].concat(dims.map(k=>({icon:DIMENSIONS[k].icon,label:DIMENSIONS[k].label,val:e=>+e.answers[k+"_scale"]||null,cls:""})));
  return rows.map(R=>{
    const line=kind=>{ const pts=days.map((d,i)=>{const e=getEntry(d,kind); const v=e&&R.val(e); return v?[i,+v]:null;}).filter(Boolean);
      if(!pts.length) return {svg:"",vals:[]};
      const xy=pts.map(([i,v])=>`${(i/29*100).toFixed(1)},${(30-(v-1)/4*26-2).toFixed(1)}`);
      return {svg:`<polyline class="ln-${kind}" fill="none" stroke="${kind==="morning"?"var(--morning)":"var(--night)"}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="${xy.join(" ")}"/>`+xy.map(p=>`<circle cx="${p.split(",")[0]}" cy="${p.split(",")[1]}" r="1.4" fill="${kind==="morning"?"var(--morning)":"var(--night)"}"/>`).join(""), vals:pts.map(p=>p[1])};
    };
    const m=line("morning"), n=line("night"); const all=m.vals.concat(n.vals);
    const avg=all.length?(all.reduce((a,b)=>a+b,0)/all.length).toFixed(1):"–";
    return `<div class="trend${R.cls}"><span>${R.icon} ${R.label}</span><svg viewBox="0 0 100 32" preserveAspectRatio="none">${m.svg}${n.svg}</svg><b style="text-align:right">${avg}</b></div>`;
  }).join("") + `<div class="legend"><span><i style="background:var(--morning)"></i>Morning</span><span><i class="lg-n" style="background:var(--night)"></i>Night</span></div>`;
}
/* Daily log trends: one small chart per measurement, last 30 days. Only measurements with something logged show up. */
function sparkSVG(vals,min,max,color){
  const pts=vals.map((v,i)=>v==null?null:[(i/(vals.length-1)*100).toFixed(1),(30-(Math.min(max,Math.max(min,v))-min)/(max-min)*26-2).toFixed(1)]).filter(Boolean);
  if(!pts.length) return "";
  return `<polyline fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="${pts.map(p=>p.join(",")).join(" ")}"/>`+pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="1.4" fill="${color}"/>`).join("");
}
function logTrendRows(days){
  const groups=[], num=v=>v===undefined||v===null||v===""||isNaN(+v)?null:+v;
  const series=get=>days.map(d=>{ const lg=getLog(d); return lg?num(get(lg.answers)):null; });
  for(const sec of LOG.data?.sections||[]){
    const rows=[];
    if(sec.items) sec.items.forEach(it=>rows.push({label:it.label,lock:!!it.sensitive,hint:it.reversed?"higher is better":"",vals:series(a=>a[it.id]),min:0,max:it.scale||5,fmt:v=>v.toFixed(1)}));
    else if(sec.type==="targets"){ const ids=new Set(logCfg().targets.map(t=>t.id)); days.forEach(d=>Object.keys(getLog(d)?.answers.targets||{}).forEach(id=>ids.add(id)));
      ids.forEach(id=>{ const nm=logCfg().targets.find(t=>t.id===id)?.name||days.map(d=>getLog(d)?.answers.targets?.[id]?.name).find(Boolean)||"Target behavior";
        rows.push({label:nm,hint:"urge",vals:series(a=>a.targets?.[id]?.urge),min:0,max:5,fmt:v=>v.toFixed(1)}); }); }
    else if(sec.type==="sleep") rows.push({label:"Hours of sleep",hint:"",vals:series(a=>a.sleep_hours),min:0,max:12,fmt:v=>`${v.toFixed(1)}h`});
    else if(sec.type==="substance") rows.push({label:"Urge to use",hint:"",vals:series(a=>a.substance_urge),min:0,max:5,fmt:v=>v.toFixed(1)});
    const shown=rows.filter(r=>r.vals.some(v=>v!=null));
    if(shown.length) groups.push({sec,rows:shown});
  }
  return groups;
}
function logTrendsSectionHTML(){
  if(!LOG.data || !Object.keys(S.logs).length) return "";
  const t=today(), days=[...Array(30)].map((_,i)=>addDays(t,i-29)), groups=logTrendRows(days);
  const body=groups.length?groups.map(g=>`<div class="lt-group"><h3>${esc(g.sec.title)}${g.sec.sensitive?' <span class="small muted" title="Sensitive">🔒</span>':""}</h3>
    ${g.rows.map(r=>{ const v=r.vals.filter(x=>x!=null), avg=v.reduce((a,b)=>a+b,0)/v.length;
      return `<div class="trend"><span>${esc(r.label)}${r.lock?' <span title="Sensitive">🔒</span>':""}${r.hint?`<span class="lt-hint small muted">${esc(r.hint)}</span>`:""}</span><svg viewBox="0 0 100 32" preserveAspectRatio="none" role="img" aria-label="${esc(r.label)}, average ${r.fmt(avg)} over ${v.length} day${v.length===1?"":"s"}">${sparkSVG(r.vals,r.min,r.max,"var(--logc)")}</svg><b style="text-align:right">${r.fmt(avg)}</b></div>`; }).join("")}</div>`).join("")
    :`<div class="muted small">Nothing logged in the last 30 days.</div>`;
  return `<div class="section-title"><h2>Daily log trends</h2><span class="small muted">last 30 days · 0–5</span></div><div class="card log-trends">${body}</div>`;
}
/* ---------- Day view: the day's highlights and notes ---------- */
const NOTE_BONUS=1.5; // a section with a written note outranks the same score without one
function sectionsWithAnswers(e){
  return FORMS[e.kind].sections.map(sec=>{
    const rating=sec.scale?+e.answers[sec.scale.id]||0:0;
    const notes=sec.prompts.map(p=>({q:p.q,a:(e.answers[p.id]||"").trim()})).filter(x=>x.a && !/^n\/?a$/i.test(x.a));
    return {sec,rating,notes};
  });
}
function highlightOf(e){
  let best=null;
  for(const x of sectionsWithAnswers(e)){
    if(!x.rating && !x.notes.length) continue;
    const score=(x.sec.scale ? x.rating : (x.notes.length?3.5:0)) + (x.notes.length?NOTE_BONUS:0);
    const len=x.notes.reduce((n,y)=>n+y.a.length,0);
    if(!best || score>best.score || (score===best.score && len>best.len)) best={...x,score,len};
  }
  return best;
}
function dots(r){ return `<span class="rdots" aria-label="${r} of 5">${[1,2,3,4,5].map(i=>`<i class="${i<=r?"on":""}"></i>`).join("")}</span>`; }
function highlightHTML(kind,h){
  if(!h) return "";
  const D=DIMENSIONS[h.sec.dim], F=FORMS[kind];
  const anchor=h.sec.scale&&h.rating ? (h.rating>=4?h.sec.scale.high:h.rating<=2?h.sec.scale.low:"") : "";
  return `<div class="hl ${kind}" style="--dc:${D.color}">
      <div class="hl-top"><span class="hl-kind">${F.icon} ${kind==="morning"?"Morning highlight":"Evening highlight"}</span>
        ${h.rating?dots(h.rating):""}</div>
      <div class="hl-area">${D.icon} ${h.sec.dim==="closing"?"Proud of":D.label}${anchor?` <span class="muted">· ${esc(anchor)}</span>`:""}</div>
      ${h.notes.map(n=>`<blockquote>${esc(n.a)}</blockquote>`).join("")}
    </div>`;
}
/* Badges earned on one day, with names and descriptions, for History's day view */
function dayBadgesListHTML(d){
  const earned=earnedBadges(S.entries), got=badgeList().filter(b=>earned[b.id]===d);
  if(!got.length) return "";
  return `<div class="dd-block badges-day"><div class="dd-head"><h3>🏅 Badges earned</h3></div><ul class="badge-day-list">${got.map(b=>
    `<li><button class="bd-row" data-badge="${esc(b.id)}"><span class="bd-em" aria-hidden="true">${b.em}</span><span class="bd-text"><b>${esc(b.name)}</b><span class="small muted">${esc(b.desc)}</span></span></button></li>`).join("")}</ul></div>`;
}
function dayBadgesHTML(d){
  const earned=earnedBadges(S.entries), got=badgeList().filter(b=>earned[b.id]===d);
  if(!got.length) return "";
  return `<div class="day-badges"><h4>🏅 Badges earned this day</h4><div class="mini-badges">${got.map(b=>
    `<button class="mini-badge" data-b="${esc(b.id)}" data-name="${esc(b.name)}" data-desc="${esc(b.desc)}" aria-label="${esc(b.name)}: ${esc(b.desc)}. Open badges.">
       <span class="mb-em">${b.em}</span></button>`).join("")}</div></div>`;
}
/* Small floating tooltip, positioned against the viewport so scroll areas never clip it */
let tipEl=null;
function showTip(target,title,text){
  if(!tipEl){ tipEl=document.createElement("div"); tipEl.className="float-tip"; tipEl.setAttribute("role","tooltip"); document.body.appendChild(tipEl); }
  tipEl.innerHTML=`<b>${esc(title)}</b>${esc(text)}`; tipEl.classList.add("show");
  const r=target.getBoundingClientRect(), t=tipEl.getBoundingClientRect(), pad=8;
  let left=r.left+r.width/2-t.width/2; left=Math.max(pad,Math.min(innerWidth-t.width-pad,left));
  let top=r.top-t.height-10, below=false; if(top<pad){ top=r.bottom+10; below=true; }
  tipEl.style.left=left+"px"; tipEl.style.top=top+"px";
  tipEl.style.setProperty("--ax",(r.left+r.width/2-left)+"px"); tipEl.classList.toggle("below",below);
}
function hideTip(){ if(tipEl) tipEl.classList.remove("show"); }
let dayBg=null;
function closeDaySheet(){ hideTip(); if(!dayBg) return; const bg=dayBg; dayBg=null; if(!S.form&&!affBg) document.body.classList.remove("noscroll"); bg.classList.add("closing"); setTimeout(()=>bg.remove(),180); }
document.addEventListener("keydown",e=>{ if(e.key==="Escape" && dayBg && !modalEl){ e.preventDefault(); closeDaySheet(); } });
function dayPicker(d){ openDaySheet(d); }
function openDaySheet(d){
  if(dayBg){ dayBg.remove(); dayBg=null; }
  const isToday=d===today(), ents=["morning","night"].map(k=>getEntry(d,k));
  const [m,n]=ents, any=m||n;
  let body="";
  if(any){
    const hm=m&&highlightOf(m), hn=n&&highlightOf(n);
    const proud=n&&(n.answers.proud_text||"").trim();
    body+=`<div class="hls">${highlightHTML("morning",hm)}${highlightHTML("night",hn)}</div>`;
    if(proud && !(hn && hn.sec.dim==="closing")) body+=`<div class="proud">⭐ <b>Proud of:</b> ${esc(proud)}</div>`;
    if(!hm && !hn && !proud) body=`<p class="muted">Checked in, no notes this time. Showing up counts.</p>`;
    body+=skillsDayHTML(d);
    body+=dayBadgesHTML(d);
    body+=`<button class="linkbtn full-link" id="dayFull">See the full day in History →</button>`;
  } else {
    body= (isToday ? `<p class="muted">Nothing logged yet today.</p>` : `<p class="muted">No check-ins this day. That's okay. There's always tomorrow.</p>`)+skillsDayHTML(d);
  }
  const btns=["morning","night"].map(k=>{
    const e=getEntry(d,k), F=FORMS[k];
    if(e) return `<button class="btn ghost" data-open-k="${k}">${F.icon} View ${k==="morning"?"intention":"reflection"}</button>`;
    if(isToday && isOpen(k)) return `<button class="btn" data-open-k="${k}">${F.icon} Start ${k==="morning"?"intention":"reflection"}</button>`;
    return "";
  }).join("");
  dayBg=document.createElement("div"); dayBg.className="sheet-bg day-bg";
  dayBg.innerHTML=`<div class="sheet day-sheet" role="dialog" aria-modal="true" aria-labelledby="day-title">
      <div class="sheet-head"><div class="sheet-title"><span class="sheet-ico">📖</span><div><h2 id="day-title">${isToday?"Today":fmtDate(d)}</h2>
        <span class="sheet-date">${isToday?fmtDate(d):(m&&n?"Morning and night":m?"Morning intention":n?"Nightly reflection":"No check-ins")}</span></div></div>
        <button class="xbtn" id="dayClose" aria-label="Close">✕</button></div>
      <div class="sheet-body">${body}</div>
      <div class="sheet-foot">${btns}<button class="btn ${btns?"ghost":""}" id="dayDone">Close</button></div></div>`;
  dayBg.addEventListener("mousedown",e=>{ if(e.target===dayBg) closeDaySheet(); });
  document.body.appendChild(dayBg); document.body.classList.add("noscroll");
  dayBg.querySelector("#dayClose").onclick=dayBg.querySelector("#dayDone").onclick=closeDaySheet;
  dayBg.querySelectorAll("[data-open-k]").forEach(bt=>bt.onclick=()=>{ const k=bt.dataset.openK; dayBg.remove(); dayBg=null; openForm(k,d); });
  const full=dayBg.querySelector("#dayFull"); if(full) full.onclick=()=>{ closeDaySheet(); showDayInHistory(d); };
  dayBg.querySelectorAll(".mini-badge[data-b]").forEach(bt=>{
    bt.onclick=()=>{ hideTip(); closeDaySheet(); showBadges(bt.dataset.b); };
    bt.onmouseenter=bt.onfocus=()=>showTip(bt, bt.dataset.name, bt.dataset.desc);
    bt.onmouseleave=bt.onblur=hideTip;
  });
}

/* ---------- Badges ---------- */
/* Badges live in History. showBadges() opens History at the Badges section (optionally on one badge). */
const BADGES_SHOWN=6;
function showBadges(id){
  S.view="history"; S.form=null; S.scrollBadges=true; if(id){ S.focusBadge=id; }
  document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.v==="history"));
  render();
}
function focusBadgeAfterRender(){
  if(!S.focusBadge && !S.scrollBadges) return;
  const el=(S.focusBadge&&document.getElementById("badge-"+S.focusBadge))||document.getElementById("badges");
  const center=!!S.focusBadge; S.focusBadge=null; S.scrollBadges=false;
  if(el) setTimeout(()=>el.scrollIntoView({behavior:"smooth",block:center?"center":"start"}),40);
}
function badgesSectionHTML(){
  // Only earned badges are shown, newest first: no totals or locked slots to "complete".
  const earned=earnedBadges(S.entries), n=Object.keys(earned).length;
  const got=badgeList().filter(x=>earned[x.id]).sort((x,y)=>earned[y.id].localeCompare(earned[x.id]));
  if(S.focusBadge && got.findIndex(b=>b.id===S.focusBadge)>=BADGES_SHOWN) S.badgesAll=true;
  const shown=S.badgesAll?got:got.slice(0,BADGES_SHOWN);
  return `<section id="badges" aria-labelledby="badges-h">
    <div class="section-title"><h2 id="badges-h">Badges</h2><span class="small muted">${n} earned</span></div>
    <div class="card" style="display:flex;gap:16px;align-items:center">
      <div style="font-size:2.4rem">🏅</div>
      <div><h2 style="font-size:1.2rem">${n?`You've earned ${n} ${n===1?"badge":"badges"}`:"Your badges will show up here"}</h2>
      <div class="small muted">${n?"Every one of these is a time you showed up for yourself. ":""}Badges reward showing up, never your ratings. A hard day logged honestly counts just as much.</div></div>
    </div>
    ${n?`<div class="grid badges" style="margin-top:14px">${shown.map(b=>`<div class="card badge ${S.focusBadge===b.id?"focus":""}" id="badge-${esc(b.id)}"><div class="em">${b.em}</div><h3>${b.name}</h3><p>${b.desc}</p><p class="when">Earned ${fmtDate(earned[b.id])}</p></div>`).join("")}</div>
      ${got.length>BADGES_SHOWN?`<p style="text-align:center;margin-top:12px"><button class="linkbtn" id="badgesAll" aria-expanded="${!!S.badgesAll}">${S.badgesAll?"Show fewer":`Show all ${got.length} badges`}</button></p>`:""}
      <p class="small muted" style="text-align:center;margin-top:14px">More badges appear as you keep checking in. There's no list to finish.</p>`
    :`<div class="card muted" style="margin-top:14px;text-align:center">Your first badge is one check-in or affirmation away.</div>`}
  </section>`;
}

/* ---------- Data (export / import) ---------- */
/* ---------- About ---------- */
const ABOUT_SECTIONS=[["about-note","A quick note"],["about-why","Why I made this"],["about-name","Why \"Bookends\"?"],["about-how","How it works"],["about-privacy","Your privacy"],["about-free","Free, on purpose"],["about-providers","For providers"],["about-sharing","Sharing with your provider"],["about-homescreen","Add to Home Screen"],["about-support","Leave a tip"],["about-source","Open source"]];
function renderAbout(){
  const privacy = "Your check-ins never leave this device. There's no account and no server storing them, so nobody else can read them, including me. "+(IS_NATIVE
    ? "They're saved in a private file on this device, encrypted whenever it's locked, and included in your iCloud backup if that's on. Saving a backup from the <b>Settings</b> tab now and then is still a good idea."
    : "That also means if you clear your browser data, they're gone, so use the <b>Settings</b> tab to download a backup now and then.");
  const visitsNote=" Bookends also keeps a private record of when you open it, so History can show how often you came back. It's stored alongside your check-ins, included in your backups, and erased by Delete all.";
  $app.innerHTML = `
    <article class="about">
      <nav class="card about-toc" aria-label="On this page"><span class="small muted">On this page</span>
        <div class="toc-links">${ABOUT_SECTIONS.filter(([id])=>IS_NATIVE?id!=="about-homescreen":id!=="about-support").map(([id,t])=>`<a href="#${id}">${t}</a>`).join("")}</div></nav>
      <section class="card about-care" id="about-note">
        <h2 class="sec">A quick note<a class="anchor" href="#about-note" aria-label="Link to this section">#</a></h2>
        <p>Bookends is a self-care tool. It's not therapy or medical care. If you're having a hard time, please reach out to a professional or someone you trust. In the US, you can call or text <b>988</b> any time to reach the Suicide &amp; Crisis Lifeline.</p>
      </section>
      <section class="card about-hero" id="about-why">
        <svg class="mark" viewBox="60 50 120 120" aria-hidden="true">
          <path d="M90 62H70V158H90" fill="none" stroke="var(--morning)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M150 62H170V158H150" fill="none" stroke="var(--night)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M120 80A30 30 0 0 0 120 140Z" fill="var(--morning)"/><path d="M120 80A30 30 0 0 1 120 140Z" fill="var(--night)"/>
        </svg>
        <h2>Why I made this<a class="anchor" href="#about-why" aria-label="Link to this section">#</a></h2>
        <p>A while back I started doing two short check-ins every day. One in the morning to set an intention, and one at night to look back on how the day actually went. A few quick questions for each part of my life: how I'm feeling, how my body's doing, the people around me, my work, my space, my money, and what gives me purpose.</p>
        <p>It sounds simple. It helped a lot.</p>
        <p>I was doing it on paper, and I kept losing track of the sheets. So I built Bookends: the same check-ins, a place to keep them, and a few badges to make showing up feel good. If it helps you even a little, that's a win.</p>
      </section>

      <section class="card about-name" id="about-name">
        <h2 class="sec">Why "Bookends"?<a class="anchor" href="#about-name" aria-label="Link to this section">#</a></h2>
        <p>A morning intention and a nightly reflection hold the day between them, like bookends on a shelf. Whatever happens in the middle, you start with purpose and end with honesty.</p>
      </section>

      <section class="card about-how" id="about-how">
        <h2 class="sec">How it works<a class="anchor" href="#about-how" aria-label="Link to this section">#</a></h2>
        <ul>
          <li><b>🌅 Morning intention</b> is open from ${hourLabel(win("morning")[0])} to ${hourLabel(win("morning")[1])}. <b>🌙 Nightly reflection</b> is open from ${hourLabel(win("night")[0])} to ${hourLabel(win("night")[1])}. You can change both windows in <b>Settings</b>.</li>
          <li><b>🧰 Skills</b> has short coping skills, like STOP, DEAR MAN, "catch it, check it, change it," a self-compassion break and the 5-4-3-2-1 grounding exercise, for when feelings start to run high. They draw on DBT, CBT, ACT, mindfulness and self-compassion. They're reminders, not therapy.</li>
          <li><b>📓 Daily log</b> is an optional daily diary card, like the ones many therapists use, for sleep, mood, thoughts, urges and the behaviors you're working on. You choose what it tracks. The 🔒 sensitive parts (safety, self-harm urges, appetite, medication and substance use) never leave your device unless you choose to include them in a download.</li>
          <li>Each check-in walks through the eight areas of wellness, one at a time. Rate each one from 1 to 5 and write as much or as little as you want. Skipping is fine.</li>
          <li><b>Check-ins are for today.</b> You can look back on past days, but you can't fill them in afterward. If you miss a day, that's okay. There's always tomorrow. No guilt, no shame.</li>
          <li><b>Badges reward showing up, never your ratings.</b> A hard day logged honestly counts just as much as a great one. There's no list to finish.</li>
          <li><b>Daily affirmations:</b> you get three a day, then a nudge to put the phone down. That's on purpose. The goal is to live your day, not stare at this page. Choose how they show up, or turn them off, in <b>Settings</b>.</li>
        </ul>
        <p class="small muted">The eight areas come from <a href="https://www.samhsa.gov/wellness-initiative/eight-dimensions-wellness" target="_blank" rel="noopener noreferrer">SAMHSA's Eight Dimensions of Wellness</a>. The affirmations are inspired by guidance from public health and mental health organizations, and each one links to its source.</p>
      </section>

      <section class="card about-privacy" id="about-privacy">
        <h2 class="sec">Your privacy<a class="anchor" href="#about-privacy" aria-label="Link to this section">#</a></h2>
        <p>${privacy}${visitsNote}</p>
      </section>

      <section class="card about-free" id="about-free">
        <h2 class="sec">Free, on purpose<a class="anchor" href="#about-free" aria-label="Link to this section">#</a></h2>
        <p>Bookends is free. No ads, no premium tier, and nothing to sell you.</p>
        <p>The check-ins that helped me were simple: a sheet of paper and a few good questions that someone took the time to share. That kind of help shouldn't come with a price tag. Hard stretches often come with tight budgets, and reaching for support is already hard enough without a paywall in the way.</p>
        <p>So it's free, and it's going to stay that way. If it helps you, pass it on to someone who might need it too. That's the only payment I'm looking for.</p>
      </section>

      <section class="card about-pro" id="about-providers">
        <h2 class="sec">For mental health providers<a class="anchor" href="#about-providers" aria-label="Link to this section">#</a></h2>
        <p>If you work with clients and think Bookends could help, please share it. It's free, and there's nothing to sign up for.</p>
        <ul>
          <li><b>Sharing it is easy:</b> send your clients to <b>bookends.day</b>. It works in any browser on a phone or computer.${IS_NATIVE?"":` On a phone, they can <a href="#about-homescreen">add it to their Home Screen</a> so it opens like an app.`}</li>
          <li><b>It fits their routine:</b> clients can set their own morning and evening check-in windows, and choose how affirmations show up (or turn them off), in <b>Settings</b>.</li>
          <li><b>It's private by design:</b> Bookends doesn't collect or store anyone's check-ins. Entries stay on the client's own device, so there's no account for you to manage and nothing on my end to access.</li>
          <li><b>Clients choose what to share:</b> they can make a printable summary for you anytime (see below).</li>
          <li><b>It's a self-care tool, not a clinical one.</b> Bookends doesn't monitor entries or send alerts to anyone, so it's not a substitute for your own check-ins or a safety plan.</li>
        </ul>
      </section>

      <section class="card about-share" id="about-sharing">
        <h2 class="sec">Sharing your check-ins with your provider<a class="anchor" href="#about-sharing" aria-label="Link to this section">#</a></h2>
        <p>Your check-ins are private. Nothing is shared unless you decide to share it.</p>
        <ol>
          <li>Go to <b>Settings</b> and find <b>Share or explore your data</b>.</li>
          <li>Pick a time period (7, 14, 30, or 90 days) and choose whether to include your written notes or just your ratings.</li>
          <li>Tap <b>Report for my provider</b> for a PDF with charts you can print, save, or share. If your provider would rather have the raw data, tap <b>Data for AI or my provider</b> instead. The same file can be uploaded to an AI assistant to help you spot patterns, though AI is never a substitute for your provider.</li>
          <li>Share it the way you and your provider prefer: show it during a session, bring a printed copy, or upload it through your provider's secure patient portal.</li>
        </ol>
        <p class="small muted">Tip: regular email and text messages aren't very private. If your provider has a secure portal, use that instead. You can also just open <b>History</b> together and walk through a day.</p>
      </section>

      <section class="card about-home" id="about-homescreen">
        <h2 class="sec">Add Bookends to your Home Screen<a class="anchor" href="#about-homescreen" aria-label="Link to this section">#</a></h2>
        <p>Bookends works great as a Home Screen icon. It opens like an app, without the browser bar, and it's one tap away when it's time to check in.</p>
        <div class="howto">
          <div class="howto-col">
            <h3>📱 iPhone or iPad (Safari)</h3>
            <ol>
              <li>Open <b>bookends.day</b> in Safari.</li>
              <li>Tap the <b>Share</b> button. On iOS 26, tap the <b>•••</b> next to the address bar first, then <b>Share</b>. On older versions, it's the square with an arrow in the toolbar.</li>
              <li>Scroll down and tap <b>Add to Home Screen</b> (you may need to tap <b>View More</b>).</li>
              <li>Leave <b>Open as Web App</b> on, then tap <b>Add</b>.</li>
            </ol>
          </div>
          <div class="howto-col">
            <h3>🤖 Android (Chrome)</h3>
            <ol>
              <li>Open <b>bookends.day</b> in Chrome.</li>
              <li>Tap the <b>⋮</b> menu in the top-right corner.</li>
              <li>Tap <b>Add to Home screen</b> or <b>Install app</b>.</li>
              <li>Tap <b>Install</b> (or <b>Add</b>) to confirm.</li>
            </ol>
          </div>
        </div>
        <p class="small muted"><b>Heads up for iPhone:</b> the Home Screen app keeps its own storage, separate from Safari. If you've already been checking in from Safari, download a backup in <b>Settings</b> first, then restore it in the Home Screen app. Adding Bookends to your Home Screen also keeps Safari from clearing your entries if you haven't visited in a while.</p>
        <p class="small muted">Opening Bookends from your Home Screen for the first time earns a little badge, too. 📱</p>
      </section>

      ${IS_NATIVE?`<section class="card about-support" id="about-support">
        <h2 class="sec">Leave a tip<a class="anchor" href="#about-support" aria-label="Link to this section">#</a></h2>
        <p>Bookends will always be free, with nothing locked. If it's made a difference for you and you'd like to say thanks, you can leave a tip. It helps cover the cost of keeping Bookends going.</p>
        <div class="tip-row" id="tipRow"><span class="small muted">Loading tips…</span></div>
        <p class="small muted">Tips are one-time, unlock nothing, and are handled by Apple. Bookends never sees your payment details or keeps a record of who tipped.</p>
      </section>`:""}
      <section class="card about-source" id="about-source">
        <h2 class="sec">Open source<a class="anchor" href="#about-source" aria-label="Link to this section">#</a></h2>
        <p>Bookends is open source. You can read every line of code, see exactly how your entries are stored, or suggest an idea or report a bug.</p>
        <p><a class="btn ghost src-link" href="https://github.com/mercereau/bookends" target="_blank" rel="noopener">View Bookends on GitHub ↗</a></p>
      </section>
      <p class="about-version" id="aboutVer">${esc(versionText())}</p>
      <p class="small muted about-legal"><a href="${IS_NATIVE?"https://bookends.day":""}/privacy"${IS_NATIVE?' target="_blank" rel="noopener"':""}>Privacy</a> · <a href="${IS_NATIVE?"https://bookends.day":""}/support"${IS_NATIVE?' target="_blank" rel="noopener"':""}>Support</a></p>
    </article>`;
  if(IS_NATIVE) loadTips();
  loadVersion();
}
/* Version and build at the bottom of About: the release number plus the commit it was built from.
   scripts/stamp-build.sh fills in BUILD_HASH when the app is built (and on the website, if Cloudflare runs it). */
const WEB_VERSION="1.0.1";
const BUILD_HASH="";
let APP_VER=null;
function versionText(){
  const v=IS_NATIVE?APP_VER?.version:WEB_VERSION;
  return v?`v${v}${BUILD_HASH?"-"+BUILD_HASH:""}`:"";
}
async function loadVersion(){
  if(!IS_NATIVE||APP_VER) return;
  try{ const r=await window.Capacitor.nativePromise("BookendsInfo","info",{}); if(r&&r.version){ APP_VER={version:r.version}; const el=document.getElementById("aboutVer"); if(el) el.textContent=versionText(); } }catch(e){}
}

/* ---------- Backup export ---------- */
const BACKUP_KEY="ir_last_backup";
const hasData=()=>S.entries.length>0 || Object.keys(S.affLog).length>0 || Object.keys(S.skillLog).length>0 || Object.keys(S.logs).length>0;
function backupJSON(){
  const all=[...S.entries].sort((a,b)=>a.key.localeCompare(b.key));
  if(Object.keys(S.affLog).length) all.push({key:AFF_META_KEY,kind:"meta",days:S.affLog,times:S.affTimes||{},v:1});
  if(Object.keys(S.skillLog).length) all.push({key:SKILLS_META_KEY,kind:"meta",date:S.skillDate,log:S.skillLog,v:2});
  if(Object.keys(S.visits).length) all.push({key:VISITS_META_KEY,kind:"meta",visits:S.visits,v:1});
  if(Object.keys(S.nudges).length) all.push({key:NUDGES_META_KEY,kind:"meta",log:S.nudges,v:1});
  Object.keys(S.logs).sort().forEach(d=>all.push(S.logs[d]));
  if(S.logCfg) all.push({key:LOG_CFG_KEY,kind:"meta",...S.logCfg,v:1});
  return JSON.stringify(all,null,2);
}
function lastBackup(){ try{ return localStorage.getItem(BACKUP_KEY); }catch(e){ return null; } }
function lastBackupText(){
  const d=lastBackup(); if(!d) return "No backup downloaded yet on this device.";
  const days=Math.round((parse(today())-parse(d.slice(0,10)))/864e5);
  return `Last backup: ${days===0?"today":days===1?"yesterday":days+" days ago"}.`;
}
/* Save a file with a normal browser download. */
async function saveFile(filename,data,mime){
  if(IS_NATIVE){ // the iPhone app can't download: hand the file to the share sheet (Save to Files, iCloud Drive, AirDrop…)
    try{ const r=await window.Capacitor.nativePromise("BookendsShare","shareFile",{filename,data:String(data),mime}); return !!(r&&r.completed); }
    catch(e){ toast("Couldn't open the share sheet. Try again."); return false; }
  }
  try{
    const url=URL.createObjectURL(new Blob([data],{type:mime}));
    const a=Object.assign(document.createElement("a"),{href:url,download:filename}); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000); return true;
  }catch(e){ toast("Download isn't available here."); return false; }
}

/* ---------- Provider summary: a readable, printable page the client chooses to share ---------- */
/* Every timestamp in exports is ISO 8601 in UTC ("...Z"), whatever format it was saved in */
const utc=t=>{ const d=t?new Date(t):null; return d&&!isNaN(d)?d.toISOString():null; };
/* Shared by the report and the data file. days=0 means everything since the first entry. */
function exportRange(days){
  const end=today();
  if(!days){ const first=[...S.entries.map(e=>e.date),...Object.keys(S.skillLog),...Object.keys(S.visits)].filter(d=>d<=end).sort()[0]||end;
    days=Math.round((parse(end)-parse(first))/86400000)+1; }
  return {start:addDays(end,-(days-1)), end, days};
}
const HELPED_WORD={yes:"yes",little:"a little",no:"no"};
let affIndex=null;
const affById=id=>{ if(!AFF.data) return null; if(!affIndex){ affIndex={}; AFF.data.affirmations.forEach(a=>affIndex[a.id]=a); } return affIndex[id]||null; };
function skillsInRange(start,end){
  return Object.keys(S.skillLog).filter(d=>d>=start&&d<=end).sort().flatMap(d=>skillUsesOn(d).map(r=>({...r,d})));
}
function skillSummary(uses){
  const m={}; for(const u of uses){ const k=skillById(u.id); const x=m[u.id] ||= {id:u.id,name:k?k.name:u.id,group:groupOfSkill(u.id)?.title||"",used:0,completed:0,helped:0,helpedALittle:0,didNotHelp:0,noAnswer:0};
    x.used++; if(u.completed||u.helped) x.completed++; if(u.helped==="yes") x.helped++; else if(u.helped==="little") x.helpedALittle++; else if(u.helped==="no") x.didNotHelp++; else x.noAnswer++; }
  return Object.values(m).sort((a,b)=>b.used-a.used||a.name.localeCompare(b.name));
}
function providerSummaryHTML(days, withNotes){
  const R=exportRange(days), end=R.end, start=R.start; days=R.days;
  const ents=S.entries.filter(e=>e.date>=start && e.date<=end).sort((a,b)=>(a.date+a.kind).localeCompare(b.date+b.kind));
  const uses=skillsInRange(start,end), visitDays=Object.keys(S.visits).filter(d=>d>=start&&d<=end);
  const totalVisits=visitDays.reduce((n,d)=>n+S.visits[d].length,0);
  const dates=[...new Set(ents.map(e=>e.date).concat(uses.map(u=>u.d),Object.keys(S.logs).filter(d=>d>=start&&d<=end)))].sort();
  const range=[...Array(days)].map((_,i)=>addDays(start,i));
  const dims=Object.keys(DIMENSIONS).filter(k=>FORMS.morning.sections.concat(FORMS.night.sections).some(x=>x.dim===k&&x.scale));
  const AM="#d98b3a", PM="#4a5b9b", GRID="#e6ddd0", INK="#23302a", MUTED="#6b7570";
  const e2=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const val=(d,kind,dim)=>{ const e=getEntry(d,kind); return e?(+e.answers[dim+"_scale"]||null):null; };
  const avgOf=(kind,dim)=>{ const v=ents.filter(e=>e.kind===kind).map(e=>+e.answers[dim+"_scale"]).filter(Boolean); return v.length?v.reduce((a,b)=>a+b,0)/v.length:null; };
  const short=d=>parse(d).toLocaleDateString(undefined,{month:"short",day:"numeric"});

  // 1) Check-in calendar strip: top half = morning, bottom half = night
  const W=700, cw=Math.min(36,(W-10)/days), gap=cw>8?2:1, ch=34;
  const strip=`<svg viewBox="0 0 ${W} ${ch+22}" width="100%" role="img" aria-label="Check-ins per day: top half morning, bottom half night">
    ${range.map((d,i)=>{ const x=i*cw, m=!!getEntry(d,"morning"), n=!!getEntry(d,"night");
      return `<g><title>${e2(short(d))}: ${m&&n?"morning and night":m?"morning":n?"night":"no check-in"}</title>
        <rect x="${x}" y="0" width="${cw-gap}" height="${ch/2-1}" rx="2" fill="${m?AM:"none"}" stroke="${m?AM:GRID}"/>
        <rect x="${x}" y="${ch/2}" width="${cw-gap}" height="${ch/2-1}" rx="2" fill="${n?PM:"none"}" stroke="${n?PM:GRID}"/></g>`; }).join("")}
    <text x="0" y="${ch+16}" font-size="11" fill="${MUTED}">${e2(short(start))}</text>
    <text x="${W}" y="${ch+16}" font-size="11" fill="${MUTED}" text-anchor="end">${e2(short(end))}</text></svg>`;

  // 2) Average per area: paired horizontal bars on a 1–5 scale
  const rowH=34, LW=120, BW=W-LW-40, sx=v=>LW+((v-1)/4)*BW;   // bars start at 1, the bottom of the scale
  const bars=`<svg viewBox="0 0 ${W} ${dims.length*rowH+26}" width="100%" role="img" aria-label="Average rating per wellness area, morning and night">
    ${[1,2,3,4,5].map(t=>`<line x1="${sx(t)}" x2="${sx(t)}" y1="0" y2="${dims.length*rowH}" stroke="${GRID}"/><text x="${sx(t)}" y="${dims.length*rowH+16}" font-size="11" fill="${MUTED}" text-anchor="middle">${t}</text>`).join("")}
    ${dims.map((k,i)=>{ const y=i*rowH, m=avgOf("morning",k), n=avgOf("night",k);
      const bar=(v,yy,col,lab)=> v==null?`<text x="${LW+4}" y="${yy+9}" font-size="10" fill="${MUTED}">no ${lab} ratings</text>`
        :`<rect x="${LW}" y="${yy}" width="${Math.max(2,sx(v)-LW)}" height="11" rx="3" fill="${col}"><title>${lab}: ${v.toFixed(1)}</title></rect><text x="${sx(v)+5}" y="${yy+9.5}" font-size="10" fill="${MUTED}">${v.toFixed(1)}</text>`;
      return `<text x="0" y="${y+17}" font-size="13" font-weight="600" fill="${INK}">${e2(DIMENSIONS[k].label)}</text>${bar(m,y+5,AM,"morning")}${bar(n,y+18,PM,"night")}`; }).join("")}</svg>`;

  // 3) Trend per area: small line charts, morning and night
  const TW=330, TH=92, px=26, py=10, tx=i=>px+(days===1?0:i/(days-1))*(TW-px-8), ty=v=>py+(5-v)/4*(TH-py-18);
  const line=(k,kind,col)=>{ const pts=range.map((d,i)=>{ const v=val(d,kind,k); return v?[tx(i),ty(v)]:null; }).filter(Boolean);
    if(!pts.length) return ""; return `<polyline fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${pts.map(p=>p.join(",")).join(" ")}"/>`+pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="${col}"/>`).join(""); };
  const trends=dims.map(k=>`<figure class="trend"><figcaption>${e2(DIMENSIONS[k].label)}</figcaption>
    <svg viewBox="0 0 ${TW} ${TH}" width="100%" role="img" aria-label="${e2(DIMENSIONS[k].label)} ratings over time">
      ${[1,3,5].map(t=>`<line x1="${px}" x2="${TW-8}" y1="${ty(t)}" y2="${ty(t)}" stroke="${GRID}" ${t===3?'stroke-dasharray="3 3"':""}/><text x="${px-6}" y="${ty(t)+4}" font-size="10" fill="${MUTED}" text-anchor="end">${t}</text>`).join("")}
      ${line(k,"morning",AM)}${line(k,"night",PM)}
      <text x="${px}" y="${TH-2}" font-size="9.5" fill="${MUTED}">${e2(short(start))}</text><text x="${TW-8}" y="${TH-2}" font-size="9.5" fill="${MUTED}" text-anchor="end">${e2(short(end))}</text>
    </svg></figure>`).join("");

  // 3b) Daily log trends: one small chart per measurement. Sensitive parts only when the person chose to include them.
  const LC="#6a5acd";
  const logGroups=Object.keys(S.logs).some(d=>d>=start&&d<=end)?logTrendRows(range).filter(g=>EXPORT_SENS||!g.sec.sensitive)
    .map(g=>({...g,rows:g.rows.filter(r=>EXPORT_SENS||!r.lock)})).filter(g=>g.rows.length):[];
  const logChart=r=>{ const lty=v=>py+(r.max-Math.min(r.max,Math.max(r.min,v)))/(r.max-r.min)*(TH-py-18), mid=(r.min+r.max)/2;
    const pts=r.vals.map((v,i)=>v==null?null:[tx(i),lty(v)]).filter(Boolean), have=r.vals.filter(v=>v!=null), avg=have.reduce((a,b)=>a+b,0)/have.length;
    return `<figure class="trend"><figcaption>${e2(r.label)}${r.hint?` <span class="meta">(${e2(r.hint)})</span>`:""} <span class="meta">· avg ${e2(r.fmt(avg))} · ${have.length} day${have.length===1?"":"s"}</span></figcaption>
    <svg viewBox="0 0 ${TW} ${TH}" width="100%" role="img" aria-label="${e2(r.label)} over time">
      ${[r.min,mid,r.max].map(t=>`<line x1="${px}" x2="${TW-8}" y1="${lty(t)}" y2="${lty(t)}" stroke="${GRID}" ${t===mid?'stroke-dasharray="3 3"':""}/><text x="${px-6}" y="${lty(t)+4}" font-size="10" fill="${MUTED}" text-anchor="end">${t}${r.max===12&&t===12?"+":""}</text>`).join("")}
      ${pts.length?`<polyline fill="none" stroke="${LC}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${pts.map(p=>p.join(",")).join(" ")}"/>`+pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="${LC}"/>`).join(""):""}
      <text x="${px}" y="${TH-2}" font-size="9.5" fill="${MUTED}">${e2(short(start))}</text><text x="${TW-8}" y="${TH-2}" font-size="9.5" fill="${MUTED}" text-anchor="end">${e2(short(end))}</text>
    </svg></figure>`; };
  const logTrends=logGroups.length?`<h2>Daily log trends</h2>
    <p class="meta" style="margin:0 0 6px">Daily log ratings run from 0 (none) to 5 (most intense), except where marked "higher is better". Sleep is in hours.${EXPORT_SENS?"":" Sensitive sections were left out by choice."}</p>
    ${logGroups.map(g=>`<h3>${e2(g.sec.title)}</h3><div class="trends">${g.rows.map(logChart).join("")}</div>`).join("")}`:"";

  // 4) Day by day with a five-block meter for each rating
  const meter=(r,col)=>`<span class="meter" title="${r} of 5">${[1,2,3,4,5].map(i=>`<i style="background:${i<=r?col:"#eee"}"></i>`).join("")}</span>`;
  const dayBlocks=[...dates].reverse().map(d=>{
    const parts=["morning","night"].map(k=>{
      const e=getEntry(d,k); if(!e) return "";
      const col=k==="morning"?AM:PM;
      const rows=sectionsWithAnswers(e).filter(x=>x.rating||(withNotes&&x.notes.length)).map(x=>{
        const D=DIMENSIONS[x.sec.dim], label=x.sec.dim==="closing"?"Proud of":D.label;
        return `<tr><td class="a">${label}</td><td class="r">${x.rating?meter(x.rating,col):""}</td><td>${withNotes?x.notes.map(n=>e2(n.a)).join("<br>"):""}</td></tr>`;
      }).join("");
      return rows?`<h4><span class="dot" style="background:${col}"></span>${k==="morning"?"Morning intention":"Nightly reflection"}</h4><table>${rows}</table>`:"";
    }).join("");
    const su=uses.filter(u=>u.d===d), vc=(S.visits[d]||[]).length;
    const sk=su.length?`<h4><span class="dot" style="background:#2f6b52"></span>Coping skills</h4><table>${su.map(u=>`<tr><td class="a">${e2(skillById(u.id)?.name||u.id)}</td><td class="r">${e2(u.helped==="yes"?"Helped":u.helped==="little"?"Helped a little":u.helped==="no"?"Didn't help":"No answer")}</td><td>${withNotes&&u.note?e2(u.note):""}</td></tr>`).join("")}</table>`:"";
    const lgx=getLog(d), lr=lgx?logSummaryRows(lgx,{sensitive:EXPORT_SENS}).filter(r=>withNotes||true):[];
    const lgh=lgx?`<h4><span class="dot" style="background:#6a5acd"></span>Daily log</h4>${lr.length?`<table>${lr.map(([k,v])=>`<tr><td class="a">${e2(k)}</td><td>${e2(withNotes?v:v.replace(/\s*\([^)]*\)/g,""))}</td></tr>`).join("")}</table>`:`<p class="meta">Logged, nothing notable.</p>`}`:"";
    return `<section><h3>${e2(fmtDate(d))}</h3>${parts}${sk}${lgh}${vc?`<p class="meta">Opened Bookends ${vc===1?"once":vc+" times"}</p>`:""}</section>`;
  }).join("");

  const nM=ents.filter(e=>e.kind==="morning").length, nN=ents.filter(e=>e.kind==="night").length;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bookends check-in summary · ${e2(fmtDate(start))} to ${e2(fmtDate(end))}</title>
<style>body{font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:${INK};max-width:760px;margin:24px auto;padding:0 16px}
h1{font-size:1.4rem;margin:0}h2{font-size:1.1rem;margin:28px 0 10px;border-bottom:1px solid #ddd;padding-bottom:4px}h3{font-size:1rem;margin:18px 0 4px}
h4{font-size:.85rem;margin:8px 0 4px;color:${MUTED};text-transform:uppercase;letter-spacing:.03em;display:flex;align-items:center;gap:6px}
.meta{color:${MUTED};font-size:.85rem}.note{background:#f6f1e9;border-radius:8px;padding:10px 12px;font-size:.85rem;margin:14px 0}
.legend{display:flex;gap:16px;font-size:.85rem;color:${MUTED};margin:4px 0 10px}.legend i,.dot{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:5px;vertical-align:-1px}
.trends{display:grid;grid-template-columns:1fr 1fr;gap:6px 18px}.trend{margin:0}.trend figcaption{font-size:.85rem;font-weight:600;margin-bottom:-2px}
table{border-collapse:collapse;width:100%;margin-bottom:6px}td{border-top:1px solid #eee;padding:5px 6px;vertical-align:top}td.a{width:120px;font-weight:600}td.r{width:96px}
.meter{display:inline-flex;gap:2px;vertical-align:middle}.meter i{width:14px;height:10px;border-radius:2px;display:inline-block}
@media(max-width:560px){.trends{grid-template-columns:1fr}}
@page{margin:0.5in}
@media print{body{max-width:none;margin:0;padding:0;font-size:13px}.note{border:1px solid #ccc}section,figure,table tr{break-inside:avoid}h2,h3,h4{break-after:avoid}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>
<h1>Bookends check-in summary</h1>
<div class="meta">${e2(fmtDate(start))} to ${e2(fmtDate(end))} (${days} days) · created ${e2(new Date().toLocaleString())}</div>
<div class="note">Shared by the person who wrote it. Bookends doesn't send or store this summary anywhere. Ratings are on a 1 to 5 scale, where 5 is the most positive end of each scale.${withNotes?"":" Written notes were left out by choice."}</div>
<div class="legend"><span><i style="background:${AM}"></i>Morning intention</span><span><i style="background:${PM}"></i>Nightly reflection</span></div>
<h2>Check-ins</h2>
<p style="margin:0 0 6px">Checked in on <b>${dates.length}</b> of ${days} days · ${nM} morning intention${nM===1?"":"s"} · ${nN} nightly reflection${nN===1?"":"s"}</p>
${strip}
${totalVisits?`<p class="meta" style="margin:6px 0 0">Opened Bookends on ${visitDays.length} of ${days} days (${totalVisits} visit${totalVisits===1?"":"s"} in total)</p>`:""}
<h2>Average by wellness area</h2>${bars}
<h2>Trends over time</h2><div class="trends">${trends}</div>
${logTrends}
${uses.length?`<h2>Coping skills</h2><p style="margin:0 0 6px">Used ${uses.length} time${uses.length===1?"":"s"} in this period. After each one, the person was asked whether it helped.</p>
<table><tr><td class="a"><b>Skill</b></td><td><b>Group</b></td><td><b>Used</b></td><td><b>Helped</b></td><td><b>A little</b></td><td><b>Didn't help</b></td></tr>${skillSummary(uses).map(x=>`<tr><td class="a">${e2(x.name)}</td><td>${e2(x.group)}</td><td>${x.used}</td><td>${x.helped}</td><td>${x.helpedALittle}</td><td>${x.didNotHelp}</td></tr>`).join("")}</table>`:""}
<h2>Day by day</h2>${dayBlocks||"<p>No check-ins in this range.</p>"}
</body></html>`;
}
/* Same period and notes choice as the report, as structured data a provider's tools can read. */
function providerSummaryData(days, withNotes){
  const R=exportRange(days), end=R.end, start=R.start; days=R.days;
  const ents=S.entries.filter(e=>e.date>=start && e.date<=end);
  const uses=skillsInRange(start,end), inR=d=>d>=start&&d<=end;
  const visitDays=Object.keys(S.visits).filter(inR);
  const earned=earnedBadges(S.entries), bl=badgeList();
  const affDays=Object.keys(S.affLog).filter(d=>inR(d)&&S.affLog[d].length);
  const nudgeDays=Object.keys(S.nudges).filter(inR), logDays=Object.keys(S.logs).filter(inR);
  const dates=[...new Set(ents.map(e=>e.date).concat(uses.map(u=>u.d),visitDays,affDays,nudgeDays,logDays))].sort();
  const areaLabel=dim=>dim==="closing"?"Proud of":(DIMENSIONS[dim]?.label||dim);
  const questions={};
  for(const k of ["morning","night"]){
    questions[k]={};
    for(const sec of FORMS[k].sections){
      if(sec.scale) questions[k][sec.scale.id]={area:areaLabel(sec.dim),type:"rating",question:sec.scale.q,low:sec.scale.low,high:sec.scale.high};
      if(withNotes) for(const pr of sec.prompts||[]) questions[k][pr.id]={area:areaLabel(sec.dim),type:"note",question:pr.q};
      if(sec.dim==="emotional") questions[k][FEEL_KEY]={area:areaLabel(sec.dim),type:"feelings",question:"Feelings picked from the feelings wheel (up to 3). Optional, so many check-ins won't have any. Appears as `feelings` on a check-in."};
    }
  }
  const averages={};
  for(const k of ["morning","night"]) for(const sec of FORMS[k].sections){ if(!sec.scale) continue;
    const v=ents.filter(e=>e.kind===k).map(e=>+e.answers[sec.scale.id]).filter(Boolean);
    (averages[sec.dim] ||= {area:areaLabel(sec.dim)})[k]=v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length*100)/100:null; }
  // the same "updated" time on check-ins from different days means a backup import, not edits
  const stampDays={}; S.entries.forEach(e=>{ const u=utc(e.updatedAt); if(u && u!==utc(e.createdAt)) (stampDays[u] ||= new Set()).add(e.date); });
  const bulkStamps=new Set(Object.keys(stampDays).filter(u=>stampDays[u].size>=2));
  // the same "submitted" time on check-ins from different days means older imports filled in the import time
  const subDays={}; S.entries.forEach(e=>{ const c=utc(e.createdAt); if(c) (subDays[c] ||= new Set()).add(e.date); });
  const bulkSubmitted=new Set(Object.keys(subDays).filter(c=>subDays[c].size>=2));
  const dayList=dates.map(d=>{
    const out={date:d};
    for(const k of ["morning","night"]){
      const e=getEntry(d,k); if(!e) continue;
      const ratings={}, notes={};
      for(const sec of FORMS[k].sections){
        if(sec.scale){ const r=+e.answers[sec.scale.id]; if(r) ratings[sec.scale.id]=r; }
        if(withNotes) for(const pr of sec.prompts||[]){ const t=String(e.answers[pr.id]||"").trim(); if(t) notes[pr.id]=t; }
      }
      out[k]=withNotes?{ratings,notes}:{ratings};
      if(Array.isArray(e.answers[FEEL_KEY]) && e.answers[FEEL_KEY].length) out[k].feelings=[...e.answers[FEEL_KEY]];   // tapped, not written, so included either way
      if(utc(e.startedAt)) out[k].startedAt=utc(e.startedAt);
      out[k].submittedAt=utc(e.createdAt);
      const up=utc(e.updatedAt), bulk=up&&bulkStamps.has(up);
      if(e.importedAt||bulk) out[k].importedAt=utc(e.importedAt)||up;          // older imports stamped every entry's "updated" time with the import time
      if(up && up!==utc(e.createdAt) && !bulk && up!==utc(e.importedAt)) out[k].updatedAt=up;
      if(e.noOriginalTime||(e.importedAt&&e.importedAt===e.createdAt)||bulkSubmitted.has(utc(e.createdAt))) out[k].timeIsImportTime=true;
    }
    const su=uses.filter(u=>u.d===d);
    if(su.length) out.skills=su.map(u=>({id:u.id, name:skillById(u.id)?.name||u.id, at:utc(u.at), completed:!!(u.completed||u.helped), ...(u.fromNudge?{fromSuggestion:true}:{}), helped:HELPED_WORD[u.helped]||"no answer", ...(withNotes&&u.note?{note:u.note}:{})}));
    if(S.visits[d]?.length) out.visits=S.visits[d].map(utc).filter(Boolean);
    const dl=logExport(d,withNotes,EXPORT_SENS); if(dl) out.dailyLog=dl;
    const nu=nudgeOutcomes(d); if(nu.length) out.skillSuggestions=nu.map(n=>({shownAt:utc(n.at), skill:skillById(n.skill)?.name||n.skill, forArea:areaName(n.area), lowAreas:n.lowAreas.map(l=>({area:areaName(l.area),rating:l.rating})), outcome:n.outcome, ...(n.outcomeAt?{outcomeAt:utc(n.outcomeAt)}:{}), ...(n.browsedAllSkills?{browsedAllSkills:true}:{})}));
    const af=(S.affLog[d]||[]).map(id=>{ const a=affById(id); const at=utc(S.affTimes?.[d]?.[id]);
      return a?{text:a.text, type:a.type, area:a.area, ...(at?{at}:{})}:null; }).filter(Boolean);
    if(af.length) out.affirmations=af;
    const bd=bl.filter(b=>earned[b.id]===d); if(bd.length) out.badges=bd.map(b=>({name:b.name,description:b.desc}));
    return out;
  });
  const catalog={}; (SKILLS.data?.skills||[]).forEach(k=>{ catalog[k.id]={name:k.name, group:groupOfSkill(k.id)?.title||"", origin:k.origin||"Adapted from DBT."}; });
  const entryDays=new Set(ents.map(e=>e.date));
  return {
    source:"Bookends (bookends.day)", format:"bookends-summary", version:3,
    timestamps:"ISO 8601, all in UTC",
    created:new Date().toISOString(),
    timeZone:(()=>{ try{ return Intl.DateTimeFormat().resolvedOptions().timeZone||null; }catch(e){ return null; } })(),
    period:{start,end,days}, includesNotes:withNotes,
    checkInWindows:{note:"Hours on a 24-hour clock",morning:{opens:S.prefs.morningStart,closes:S.prefs.morningEnd},night:{opens:S.prefs.nightStart,closes:S.prefs.nightEnd}},
    scale:{min:1,max:5,description:"5 is the most positive end of each scale"},
    summary:{daysCheckedIn:entryDays.size, morningIntentions:ents.filter(e=>e.kind==="morning").length, nightlyReflections:ents.filter(e=>e.kind==="night").length, averages,
      skillUses:uses.length, distinctSkillsUsed:new Set(uses.map(u=>u.id)).size, skills:skillSummary(uses).map(({id,...x})=>x),
      visitTrackingSince:Object.keys(S.visits).sort()[0]||null,
      affirmationsRead:affDays.reduce((n,d)=>n+S.affLog[d].length,0), daysWithAffirmations:affDays.length,
      affirmationTimesSince:Object.keys(S.affTimes||{}).sort()[0]||null,
      skillSuggestions:(()=>{ const all=nudgeDays.flatMap(d=>nudgeOutcomes(d)); return {shown:all.length, opened:all.filter(n=>n.outcome==="opened").length, dismissed:all.filter(n=>n.outcome==="dismissed").length, noResponse:all.filter(n=>n.outcome==="no response").length}; })(),
      daysWithDailyLog:logDays.length,
      checkInsWithFeelings:ents.filter(e=>Array.isArray(e.answers[FEEL_KEY])&&e.answers[FEEL_KEY].length).length,
      daysOpened:visitDays.length, totalVisits:visitDays.reduce((n,d)=>n+S.visits[d].length,0),
      badgesEarned:bl.filter(b=>earned[b.id]&&inR(earned[b.id])).length},
    questions, skillsCatalog:catalog,
    ...(logDays.length&&LOG.data?{dailyLogGuide:{includesPrivateSections:EXPORT_SENS, note:"Daily log ratings run from 0 (none) up to the scale's top (most intense). 'focus' is reversed: higher is better. Private sections (safety, urges to hurt yourself, substance use, eating) are only present if the person chose to include them.",
      sections:Object.fromEntries(LOG.data.sections.filter(sec=>EXPORT_SENS||!sec.sensitive).map(sec=>[sec.id,{title:sec.title, ...(sec.items?{items:Object.fromEntries(sec.items.filter(it=>EXPORT_SENS||!it.sensitive).map(it=>[it.id,{label:it.label,outOf:it.scale,...(it.reversed?{higherIsBetter:true}:{})}]))}:{})}]))}}:{}),
    days:dayList
  };
}
const providerSummaryJSON=(days,withNotes)=>JSON.stringify(providerSummaryData(days,withNotes),null,2);

/* One file for AI assistants and providers: plain-language instructions (data/insights-guide.md) plus the data as JSON */
let insightsGuide=null;
async function loadInsightsGuide(){
  if(insightsGuide) return insightsGuide;
  try{ const r=await fetch("data/insights-guide.md",{cache:"no-cache"}); if(!r.ok) throw 0; insightsGuide=(await r.text()).trim(); }
  catch(e){ insightsGuide="# Instructions for the AI assistant\n\nMost important: you are not a substitute for a trained mental health clinician. Say so at the start, don't diagnose or act as a therapist, and encourage the person to bring anything important to a therapist, counselor, or doctor.\n\nThis is data from Bookends, a private journaling app with morning intentions and nightly reflections rated 1 to 5 (5 is most positive) across eight areas of wellness, plus coping skills and app visits. Help the person find patterns kindly: no guilt or shame, lead with what's working, keep suggestions small, don't diagnose, and if anything sounds like a crisis, gently share the 988 Suicide & Crisis Lifeline (US) or local emergency services."; }
  return insightsGuide;
}
async function insightsMarkdown(days,withNotes){
  const data=providerSummaryData(days,withNotes), guide=await loadInsightsGuide();
  return `# My Bookends data

Created ${new Date().toLocaleString()} · ${fmtDate(data.period.start)} to ${fmtDate(data.period.end)} (${data.period.days} days)${withNotes?"":" · Written notes left out"}

> **Important:** an AI assistant is not a substitute for a trained mental health clinician. Use it to notice patterns, and bring anything important to a therapist, counselor, or doctor. If you're in crisis, call or text 988 in the US, or contact local emergency services.
>
> **How to use this file:** Upload it to an AI assistant (like Claude, ChatGPT, or Gemini) and ask something like *"What patterns do you see in my check-ins?"* or *"Which coping skills seem to help me most, and when?"* You can also share it with your therapist or counselor. The instructions below tell an AI how to read your data and how to talk with you about it.
>
> **Before you share:** this file includes everything from this period${withNotes?", including your written notes":""}. Once you upload it somewhere, that service's privacy terms apply, not Bookends'. You might want to remove other people's names first.

---

${guide}

---

## My data

\`\`\`json
${JSON.stringify(data)}
\`\`\`
`;
}
async function downloadInsights(days,withNotes){
  if(!S.entries.length && !Object.keys(S.skillLog).length && !Object.keys(S.logs).length) return toast("No check-ins to share yet.");
  const ok=await saveFile(`bookends-data-${today()}.md`, await insightsMarkdown(days,withNotes), "text/markdown");
  if(ok && !noteInsights()) toast("Saved. You decide who sees it.");
}
/* The provider report as a PDF. The app makes the PDF itself and opens the share sheet.
   On the website, the browser's print window opens with the report, where "Save as PDF" is one of the choices. */
async function downloadProviderSummary(days,withNotes){
  if(!S.entries.length && !Object.keys(S.logs).length) return toast("No check-ins to share yet.");
  const html=providerSummaryHTML(days,withNotes), name=`bookends-summary-${today()}`;
  if(IS_NATIVE){
    let r; try{ r=await window.Capacitor.nativePromise("BookendsShare","sharePDF",{filename:name+".pdf",html,title:"Bookends check-in summary"}); }
    catch(e){ return toast("Couldn't make the PDF. Try again."); }
    if(r&&r.completed && !noteShare()) toast("Summary saved. You decide who sees it.");
    return;
  }
  if(printReport(html)){ if(!noteShare()) toast("Choose Save as PDF to keep a copy. You decide who sees it."); return; }
  // No print window here (rare): save the page instead, which can be opened and printed later
  if(await saveFile(name+".html",html,"text/html") && !noteShare()) toast("Summary saved. You decide who sees it.");
}
function printReport(html){
  try{
    document.getElementById("printFrame")?.remove();
    const f=document.createElement("iframe");
    f.id="printFrame"; f.title="Report for printing"; f.setAttribute("aria-hidden","true"); f.tabIndex=-1;
    f.style.cssText="position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none";
    f.onload=()=>{ try{ f.contentWindow.focus(); f.contentWindow.print(); }catch(e){ toast("Printing isn't available here."); } setTimeout(()=>f.remove(),60000); };
    f.srcdoc=html; document.body.appendChild(f);
    return "srcdoc" in f;
  }catch(e){ return false; }
}

async function downloadBackup(){
  if(!hasData()) return toast("Nothing to back up yet.");
  const filename=`bookends-backup-${today()}.json`, json=backupJSON();
  if(await saveFile(filename,json,"application/json")){
    try{ localStorage.setItem(BACKUP_KEY,new Date().toISOString()); }catch(e){}
    const before=earnedBadges(S.entries);
    if(!(S.backups||[]).includes(today())){ S.backups=[...(S.backups||[]),today()].sort(); saveBackupLog(); }
    const after=earnedBadges(S.entries), fresh=badgeList().filter(b=>after[b.id]&&!before[b.id]);
    if(!S.form) render();
    if(fresh.length) celebrate(fresh,computeStats(S.entries)); else toast(`Saved ${filename}`);
  }
}
const hourOptions=(lo,hi,sel)=>{ let o=""; for(let h=lo;h<=hi;h++) o+=`<option value="${h}" ${h===sel?"selected":""}>${h===24?"Midnight":h===12?"Noon":hourLabel(h)}</option>`; return o; };
function renderSettings(){
  const P=S.prefs;
  $app.innerHTML = `
    <div class="card">
      <h2 style="font-size:1.15rem">Preferences</h2>
      <div class="pref-label"><b>Check-in windows</b><span class="small muted">When each check-in is open. Each window can be 1 to 8 hours.</span></div>
      <div class="times">
        <div class="time-row"><span>🌅 Morning intention</span>
          <span class="range"><select id="pMS" aria-label="Morning opens">${hourOptions(0,22,P.morningStart)}</select><span class="muted">to</span>
          <select id="pME" aria-label="Morning closes">${hourOptions(P.morningStart+1,Math.min(P.morningStart+8,23),P.morningEnd)}</select></span></div>
        <div class="time-row"><span>🌙 Nightly reflection</span>
          <span class="range"><select id="pNS" aria-label="Night opens">${hourOptions(P.morningEnd,23,P.nightStart)}</select><span class="muted">to</span>
          <select id="pNE" aria-label="Night closes">${hourOptions(P.nightStart+1,Math.min(P.nightStart+8,24),P.nightEnd)}</select></span></div>
      </div>
      ${IS_NATIVE?`<div class="pref-label" style="margin-top:18px"><b>Privacy</b></div>
      <label class="pref" style="border-top:0;padding:4px 2px"><span><b>Lock with ${esc(LOCK.kind)}</b><span class="small muted">${LOCK.available?`Asks for ${esc(LOCK.kind)} when you open Bookends and when you come back after a minute away. If it doesn't work, you can use your passcode.`:"Set up a passcode in your iPhone's Settings to use this."}</span></span><input type="checkbox" class="switch" id="pLock" ${P.appLock?"checked":""} ${LOCK.available||P.appLock?"":"disabled"}></label>`:""}
      <div class="pref-label" style="margin-top:18px"><b>Daily affirmations</b><span class="small muted">Choose how they show up.</span></div>
      <div class="choices" role="radiogroup" aria-label="Daily affirmations">
        ${[["off","🚫","Off","No affirmations."],["embedded","📌","On the Today screen","Shown right on the main page."],["popup","🌤️","Pop-up","Opens once a day on your first visit. A small row on the Today screen reopens it."]]
          .map(([v,ic,t,d])=>`<label class="choice ${P.affMode===v?"on":""}"><input type="radio" name="affMode" value="${v}" ${P.affMode===v?"checked":""}><span class="c-ic">${ic}</span><span class="c-t"><b>${t}</b><span class="small muted">${d}</span></span></label>`).join("")}
      </div>
      <div class="pref-label" style="margin-top:18px"><b>Check-ins</b></div>
      <label class="pref" style="border-top:0;padding:4px 2px"><span><b>Always show writing questions</b><span class="small muted">Off: check-ins are just quick ratings, and you can tap "Add a note" to write. On: the questions and ideas are always open.</span></span><input type="checkbox" class="switch" id="pWrite" ${P.showWriting?"checked":""}></label>
      <div class="pref-label" style="margin-top:18px"><b>Daily log</b></div>
      <label class="pref" style="border-top:0;padding:4px 2px"><span><b>Show the daily log on Today</b><span class="small muted">A daily diary card for sleep, mood, thoughts and urges. Off hides it from Today; anything you've logged stays in History.</span></span><input type="checkbox" class="switch" id="pLog" ${P.dailyLog!==false?"checked":""}></label>
      ${LOG.data?`<p style="margin:2px 2px 0"><button class="linkbtn" id="pLogSetup">${logCfg().setup?"Change what my daily log tracks":"Set up my daily log"}</button></p>`:""}
      <div class="pref-label" style="margin-top:18px"><b>Skills</b></div>
      <label class="pref" style="border-top:0;padding:4px 2px"><span><b>Suggest skills on rough days</b><span class="small muted">When a check-in has a rating of 1 or 2, suggest a skill or two that fits, starting with ones that have helped you before.</span></span><input type="checkbox" class="switch" id="pSkill" ${P.skillNudge?"checked":""}></label>
      <div class="pref-label" style="margin-top:18px"><b>Display</b></div>
      <label class="pref" style="border-top:0;padding:4px 2px"><span><b>Color-blind friendly colors</b><span class="small muted">Uses colors that are easier to tell apart with color vision differences, and adds patterns and check marks where color shows meaning.</span></span><input type="checkbox" class="switch" id="pCvd" ${P.colorMode==="cvd"?"checked":""}></label>
    </div>`+`
    ${IS_NATIVE?nativeReminderCardHTML():`    <div class="card" style="margin-top:14px" id="reminderCard">
      <h2 style="font-size:1.15rem">Reminders</h2>
      <p class="small muted">Add a daily reminder to your calendar app. It goes off when each check-in window opens. Nothing is sent anywhere: you download a calendar file and your phone handles the rest.</p>
      <div class="rem-list">
        ${["morning","night"].map(k=>`<div class="rem-row"><button class="btn ${S.reminders?.[k]&&S.reminders[k].hour===win(k)[0]?"ghost":""}" id="rem-${k}">${k==="morning"?"🌅 Set Morning reminder":"🌙 Set Nightly reminder"}</button>
          <span class="small muted">${reminderStatus(k)}</span></div>`).join("")}
      </div>
      <p class="small muted" style="margin-top:10px">On iPhone, open the downloaded file and tap <b>Add to Calendar</b>. If you change your check-in windows later, set the reminder again.</p>
    </div>`}
    <div class="card" style="margin-top:14px" id="shareCard">
      <h2 style="font-size:1.15rem">Share or explore your data</h2>
      <p class="small muted">Download your check-ins, skills and visits to share with a therapist or counselor, or to explore with an AI assistant. Nothing is sent anywhere. You download it and decide who sees it.</p>
      <div class="share-opts">
        <label class="time-row"><span>Time period</span><select id="shDays">${[[7,"Last 7 days"],[14,"Last 14 days"],[30,"Last 30 days"],[90,"Last 90 days"],[0,"Everything"]].map(([n,t])=>`<option value="${n}" ${n===90?"selected":""}>${t}</option>`).join("")}</select></label>
        <label class="pref" style="border-top:0;padding:4px 2px"><span><b>Include my written notes</b><span class="small muted">Turn off to share ratings, skills and visits only.</span></span><input type="checkbox" class="switch" id="shNotes" checked></label>
        ${Object.keys(S.logs).length||logCfg().setup?`<label class="pref" style="border-top:0;padding:4px 2px"><span><b>Include sensitive information</b><span class="small muted">The 🔒 sensitive parts of your daily log: safety, urges to hurt yourself, appetite, medication and substance use. Off unless you turn it on. The rest of your daily log is shared either way.</span></span><input type="checkbox" class="switch" id="shSens"></label>`:""}
      </div>
      <div class="share-note"><b>Before you share</b>
        <span>These files include everything from the time period, including your notes if that's on. Once you upload a file to an AI service or a patient portal, that service's privacy terms apply, not Bookends'. You might want to remove other people's names first.</span>
        <span><b>AI is not a substitute for a trained mental health clinician.</b> Use it to notice patterns, and bring anything important to a therapist, counselor, or doctor.</span></div>
      <div class="actions" style="justify-content:flex-start"><button class="btn" id="shGo" ${S.entries.length?"":"disabled"}>⬇ Report for my provider (PDF)</button><button class="btn ghost" id="shAI" ${S.entries.length||Object.keys(S.skillLog).length?"":"disabled"}>🤖 Data for AI or my provider</button></div>
      <p class="small muted" style="margin-top:8px">The <b>report</b> is a PDF with charts that's easy to read, print, or upload to a patient portal.${IS_NATIVE?"":" Your browser's print window opens; choose <b>Save as PDF</b>."} The <b>data file</b> has the same information as structured data, plus instructions that tell an AI assistant how to read it and how to talk with you about it. Providers' tools can read it too.</p>
    </div>
    <div class="card" style="margin-top:14px">
      <h2 style="font-size:1.15rem">Where your entries live</h2>
      <p class="small muted">${IS_NATIVE?"Saved in a private file on this iPhone, encrypted whenever your phone is locked. If iCloud Backup is on, your entries are included in it, so they come along when you set up a new iPhone. Downloading a backup now and then is still a good idea.":"Saved in this browser only. Clearing site data or switching devices will lose them, so export a backup now and then."}</p>
    </div>
    <div class="card" style="margin-top:14px">
      <h2 style="font-size:1.15rem">Back up</h2>
      <p class="small muted">Save all ${S.entries.length} check-ins${Object.keys(S.affLog).length?` and ${Object.keys(S.affLog).length} days of affirmation history`:""} as a file you can keep somewhere safe and restore below. ${lastBackupText()}</p>
      <div class="actions" style="justify-content:flex-start"><button class="btn" id="export" ${hasData()?"":"disabled"}>${IS_NATIVE?"Save backup…":"⬇ Download backup"}</button><button class="btn ghost" id="copy" ${hasData()?"":"disabled"}>Copy JSON</button></div>
    </div>
    <div class="card" style="margin-top:14px">
      <h2 style="font-size:1.15rem">Restore / import</h2>
      ${IS_NATIVE?`<p class="small"><b>Moving to an iPad or a new iPhone?</b> On this device, tap <b>Save backup…</b> above and choose <b>Save to Files</b>, then <b>iCloud Drive</b>. On the other device, open Bookends, come back here, tap <b>Choose file…</b> and pick the backup from iCloud Drive.</p>`:""}
      <p class="small muted">Paste a JSON backup. Entries with the same date and type are replaced.</p>
      <textarea id="imp" placeholder='[{"key":"2026-11-20_morning", ...}]' style="min-height:110px;font-family:ui-monospace,monospace;font-size:.8rem"></textarea>
      <div class="actions" style="justify-content:flex-start"><label class="btn ghost" style="cursor:pointer">Choose file…<input type="file" id="impfile" accept=".json,application/json" hidden></label><button class="btn" id="doimp">Import</button></div>
    </div>
    <div class="card" style="margin-top:14px">
      <h2 style="font-size:1.15rem">Start over</h2>
      <p class="small muted">Permanently delete all ${S.entries.length} entries and badges. Back up first if you want to keep them.</p>
      <div class="actions" style="justify-content:flex-start"><button class="btn danger" id="wipe" ${hasData()?"":"disabled"}>Delete all entries</button></div>
    </div>`;
  document.getElementById("impfile").onchange=async e=>{ const f=e.target.files[0]; if(!f) return; document.getElementById("imp").value=await f.text(); document.getElementById("doimp").click(); };
  document.getElementById("wipe").onclick=()=>confirmBox("Delete everything?",`All ${S.entries.length} check-ins and your badges will be gone. This can't be undone.`,"Delete all",async()=>{
    let n=0; for(const e of [...S.entries]){ try{ await S.store.remove(e.key); S.entries=S.entries.filter(x=>x.key!==e.key); n++; }catch(err){ break; } }
    try{ await affSaving; await S.store.remove(AFF_META_KEY); S.affLog={}; }catch(err){}
    try{ await S.store.remove(BACKUPS_META_KEY); S.backups=[]; }catch(err){}
    try{ await S.store.remove(HOME_META_KEY); S.homeDate=null; }catch(err){}
    try{ await S.store.remove(START_META_KEY); S.startDate=null; }catch(err){}
    try{ await S.store.remove(VISITS_META_KEY); S.visits={}; }catch(err){}
    try{ await S.store.remove(NUDGES_META_KEY); S.nudges={}; }catch(err){}
    try{ for(const d of Object.keys(S.logs)) await S.store.remove(logKey(d)); S.logs={}; await S.store.remove(LOG_CFG_KEY); S.logCfg=null; }catch(err){}
    try{ await S.store.remove(INSIGHTS_META_KEY); S.insights=[]; }catch(err){}
    try{ await S.store.remove(SKILLS_META_KEY); S.skillDate=null; S.skillLog={}; }catch(err){}
    try{ await S.store.remove(SHARES_META_KEY); S.shares=[]; }catch(err){}
    try{ await S.store.remove(REMINDERS_META_KEY); S.reminders={}; }catch(err){}
    toast(S.entries.length?`Deleted ${n}; some couldn't be removed — try again.`:"All entries deleted"); render();
  });
  const setWin=(key,kind)=>e=>{ S.prefs[key]=+e.target.value; fixWindows(S.prefs); savePrefs(); render();
    const [a,b]=win(kind); toast(`${kind==="morning"?"Morning intention":"Nightly reflection"}: ${hourLabel(a)} to ${hourLabel(b)}`); };
  document.getElementById("pMS").onchange=setWin("morningStart","morning");
  document.getElementById("pME").onchange=setWin("morningEnd","morning");
  document.getElementById("pNS").onchange=setWin("nightStart","night");
  document.getElementById("pNE").onchange=setWin("nightEnd","night");
  if(IS_NATIVE) bindNativeReminders();
  else ["morning","night"].forEach(k=>document.getElementById(`rem-${k}`).onclick=()=>setReminder(k));
  document.getElementById("pWrite").onchange=e=>{ S.prefs.showWriting=e.target.checked; savePrefs(); };
  document.getElementById("pLog").onchange=e=>{ S.prefs.dailyLog=e.target.checked; savePrefs(); };
  const pLock=document.getElementById("pLock");
  if(pLock) pLock.onchange=async()=>{ // turning the lock on or off asks first, so someone else can't switch it off
    const want=pLock.checked; pLock.checked=!want; pLock.disabled=true;
    const ok=await lockAuth(want?`Turn on the lock for Bookends`:`Turn off the lock for Bookends`);
    pLock.disabled=false;
    if(!ok) return toast(want?"The lock wasn't turned on.":"The lock is still on.");
    S.prefs.appLock=want; savePrefs(); pLock.checked=want;
    toast(want?`Bookends will ask for ${LOCK.kind}.`:"Lock turned off.");
  };
  const pls=document.getElementById("pLogSetup"); if(pls) pls.onclick=()=>openLogSetup();
  document.getElementById("pSkill").onchange=e=>{ S.prefs.skillNudge=e.target.checked; savePrefs(); };
  document.getElementById("pCvd").onchange=e=>{
    S.prefs.colorMode=e.target.checked?"cvd":"standard"; applyColorMode(S.prefs.colorMode); savePrefs(); render();
    toast(e.target.checked?"Color-blind friendly colors on":"Standard colors on");
  };
  document.querySelectorAll('input[name="affMode"]').forEach(r=>r.onchange=()=>{
    S.prefs.affMode=r.value; savePrefs(); render();
    toast({off:"Daily affirmations turned off",embedded:"Affirmations will show on the Today screen",popup:"Affirmations will pop up once a day"}[r.value]);
  });
  document.getElementById("export").onclick=downloadBackup;
  document.getElementById("shGo").onclick=()=>(EXPORT_SENS=!!document.getElementById("shSens")?.checked, downloadProviderSummary(+document.getElementById("shDays").value, document.getElementById("shNotes").checked));
  document.getElementById("shAI").onclick=()=>(EXPORT_SENS=!!document.getElementById("shSens")?.checked, downloadInsights(+document.getElementById("shDays").value, document.getElementById("shNotes").checked));
  document.getElementById("copy").onclick=async()=>{
    const json=backupJSON();
    try{ await navigator.clipboard.writeText(json); toast("Copied to clipboard"); }
    catch(e){ const t=document.getElementById("imp"); t.value=json; t.select(); toast("Couldn't copy automatically — it's selected below, copy it manually"); }
  };
  document.getElementById("doimp").onclick=async()=>{
    let arr; try{ arr=JSON.parse(document.getElementById("imp").value); if(!Array.isArray(arr)) throw 0; }catch(e){ return toast("That doesn't look like a valid backup."); }
    const ok=arr.filter(e=>e&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&FORMS[e.kind]&&e.answers&&typeof e.answers==="object")
      .map(e=>{ const c=utc(e.createdAt)||new Date().toISOString(), st=utc(e.startedAt);
        const now=new Date().toISOString(), c2=utc(e.createdAt);
        return {key:`${e.date}_${e.kind}`,date:e.date,kind:e.kind,answers:e.answers,...(st?{startedAt:st}:{}),createdAt:c2||now,updatedAt:utc(e.updatedAt)||c2||now,importedAt:now,...(c2?{}:{noOriginalTime:true}),v:1}; });
    let n=0; for(const e of ok){ try{ await S.store.save(e); S.entries=S.entries.filter(x=>x.key!==e.key).concat(e); n++; }catch(err){ break; } }
    const meta=arr.find(e=>e&&e.key===AFF_META_KEY&&e.days&&typeof e.days==="object");
    if(meta){ for(const [d,ids] of Object.entries(meta.days)) if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&Array.isArray(ids)) S.affLog[d]=[...new Set([...(S.affLog[d]||[]),...ids.map(String)])];
      if(meta.times&&typeof meta.times==="object") for(const [d,m] of Object.entries(meta.times)) if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&m&&typeof m==="object") for(const [id,t] of Object.entries(m)){ const u=utc(t); if(u) ((S.affTimes||(S.affTimes={}))[d] ||= {})[id] ||= u; }
      saveAffLog(); await affSaving; }
    const skm=arr.find(e=>e&&e.key===SKILLS_META_KEY&&e.log&&typeof e.log==="object");
    if(skm){ const inc=cleanSkillLog(skm.log);
      for(const [d,list] of Object.entries(inc)){ const have=new Set((S.skillLog[d]||[]).map(r=>r.id+r.at)); S.skillLog[d]=(S.skillLog[d]||[]).concat(list.filter(r=>!have.has(r.id+r.at))); }
      if(!S.skillDate||(/^\d{4}-\d{2}-\d{2}$/.test(skm.date||"")&&skm.date<S.skillDate)) S.skillDate=/^\d{4}-\d{2}-\d{2}$/.test(skm.date||"")?skm.date:(Object.keys(inc).sort()[0]||S.skillDate);
      saveSkillLog(); await affSaving; }
    let nLogs=0;
    for(const e of arr) if(e&&e.kind==="log"&&/^\d{4}-\d{2}-\d{2}$/.test(e.date||"")&&e.answers&&typeof e.answers==="object"&&!S.logs[e.date]){
      const doc={key:logKey(e.date),kind:"log",date:e.date,answers:e.answers,createdAt:utc(e.createdAt)||new Date().toISOString(),updatedAt:utc(e.updatedAt)||utc(e.createdAt)||new Date().toISOString(),importedAt:new Date().toISOString(),v:1};
      await S.store.save(doc); S.logs[e.date]=doc; nLogs++; }
    const lcm=arr.find(e=>e&&e.key===LOG_CFG_KEY); if(lcm && !S.logCfg?.setup){ S.logCfg=cleanLogCfg(lcm); saveLogCfg(); }
    const nim=arr.find(e=>e&&e.key===NUDGES_META_KEY&&e.log&&typeof e.log==="object");
    if(nim){ const inc=cleanNudges(nim.log); for(const [d,list] of Object.entries(inc)){ const have=new Set((S.nudges[d]||[]).map(x=>x.at+x.action)); S.nudges[d]=(S.nudges[d]||[]).concat(list.filter(x=>!have.has(x.at+x.action))).sort((a,b)=>a.at.localeCompare(b.at)); } saveNudges(); }
    const vim=arr.find(e=>e&&e.key===VISITS_META_KEY&&e.visits&&typeof e.visits==="object");
    if(vim){ const inc=cleanVisits(vim.visits); for(const [d,list] of Object.entries(inc)) S.visits[d]=cleanVisits({[d]:(S.visits[d]||[]).concat(list)})[d]; saveVisits(); await affSaving; }
    toast(`Imported ${n} check-ins${meta?" + affirmation history":""}${skm?" + skills log":""}${vim?" + visits":""}${nLogs?` + ${nLogs} daily log${nLogs===1?"":"s"}`:""}`); render();
  };
}

/* ---------- Dialog focus: move focus into any pop-up that opens, keep Tab inside it, Esc closes it, and focus returns afterwards ---------- */
(function(){
  let returnTo=null, returnSel=null;
  const selFor=el=>!el||el===document.body?null:el.id?"#"+CSS.escape(el.id):el.dataset?.open?`[data-open="${el.dataset.open}"]`:el.dataset?.v?`#tabs [data-v="${el.dataset.v}"]`:null;
  const isDlgBg=n=>n.nodeType===1 && (n.classList.contains("modal-bg")||n.classList.contains("sheet-bg"));
  const topDialog=()=>{ const ds=[...document.querySelectorAll(".sheet-bg:not(.closing) .sheet, .modal-bg .modal")]; return ds[ds.length-1]||null; };
  new MutationObserver(muts=>{
    for(const m of muts){
      m.addedNodes.forEach(n=>{ if(!isDlgBg(n)) return;
        if(document.querySelectorAll(".sheet-bg,.modal-bg").length===1){ returnTo=document.activeElement; returnSel=selFor(returnTo); }
        const d=n.querySelector(".sheet,.modal"); if(!d) return;
        d.setAttribute("tabindex","-1"); if(!d.getAttribute("role")) d.setAttribute("role","dialog"); d.setAttribute("aria-modal","true");
        setTimeout(()=>{ if(!d.contains(document.activeElement)) d.focus({preventScroll:true}); },30);
      });
      m.removedNodes.forEach(n=>{ if(!isDlgBg(n)) return;
        const t=topDialog();
        if(t) t.focus({preventScroll:true});
        else { const el=returnTo && document.body.contains(returnTo) ? returnTo : returnSel && document.querySelector(returnSel); if(el) el.focus({preventScroll:true}); }
        if(!t){ returnTo=null; returnSel=null; }
      });
    }
  }).observe(document.body,{childList:true});
  document.addEventListener("keydown",e=>{
    const d=topDialog(); if(!d) return;
    if(e.key==="Escape"){
      if(modalEl && d.closest(".modal-bg")){ e.preventDefault(); closeModal(); }
      else if(affBg && d.closest(".aff-bg")){ e.preventDefault(); closeAffSheet(); }
      else if(dayBg && d.closest(".sheet-bg")===dayBg){ e.preventDefault(); closeDaySheet(); }
      else if(logBg && d.closest(".sheet-bg")===logBg){ e.preventDefault(); logRequestClose(); }
      else if(skillBg && d.closest(".sheet-bg")===skillBg){ e.preventDefault(); closeSkill(); }
      return; // the check-in form handles its own Esc
    }
    if(e.key!=="Tab") return;
    const f=[...d.querySelectorAll('button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea,[tabindex]:not([tabindex="-1"])')].filter(x=>x.offsetParent!==null);
    if(!f.length){ e.preventDefault(); return; }
    const first=f[0], last=f[f.length-1];
    if(e.shiftKey && (document.activeElement===first||document.activeElement===d)){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
  });
})();

/* ---------- UI helpers ---------- */
let modalEl=null;
function modal(html,bind){ closeModal(); modalEl=document.createElement("div"); modalEl.className="modal-bg"; modalEl.innerHTML=`<div class="card modal" role="dialog" aria-modal="true">${html}</div>`;
  const mh=modalEl.querySelector("h2"); if(mh){ mh.id="modal-title"; modalEl.firstElementChild.setAttribute("aria-labelledby","modal-title"); }
  modalEl.onclick=e=>{ if(e.target===modalEl||e.target.closest("[data-close]")) closeModal(); }; document.body.appendChild(modalEl); bind&&bind(modalEl); }
function closeModal(){ modalEl?.remove(); modalEl=null; }
function confirmBox(title,body,label,fn){ modal(`<h2>${title}</h2><p class="muted">${body}</p><div class="actions" style="justify-content:center"><button class="btn ghost" data-close>Cancel</button><button class="btn" id="ok" style="background:var(--danger)">${label}</button></div>`,el=>{el.querySelector("#ok").onclick=()=>{closeModal();fn();};}); }
/* Encouragement shown after every new check-in. Add lines freely. */
const AFFIRMATIONS = {
  morning: ["You showed up for yourself this morning. That matters.","Intention set. You're already ahead of the day.",
            "Checking in is a skill, and you just practiced it.","A grounded start. Nicely done.","You gave yourself a few honest minutes. Well done."],
  night:   ["You closed the day with care. That's a win.","Reflection done. Rest well tonight.",
            "Looking back honestly takes courage. Good work.","Another day, bookended. Proud of you.","You made space to notice your day. That counts."],
};
function winCard(kind,s){
  const earned=earnedBadges(S.entries);
  const next=nextUp(s,earned);
  const lines=AFFIRMATIONS[kind]; const msg=lines[(s.total+new Date().getDate())%lines.length];
  const full=s.byDate[today()]?.morning && s.byDate[today()]?.night;
  document.querySelectorAll(".win").forEach(w=>w.remove());
  const w=document.createElement("div"); w.className="win card"; w.setAttribute("role","status");
  w.innerHTML=`<div class="win-em">${kind==="morning"?"🌅":"🌙"}</div><div><b>${msg}</b>
    <div class="small muted">🔥 ${s.current}-day streak${full?" · both check-ins today ⭕":""}${next?` · next: ${next.b.em} ${next.b.name} (${Math.min(next.c,next.g)}/${next.g})`:""}</div></div>`;
  w.onclick=()=>w.remove(); document.body.appendChild(w); setTimeout(()=>w.remove(),6000);
}
function toast(msg){ document.querySelectorAll(".toast").forEach(t=>t.remove()); const t=document.createElement("div"); t.className="toast"; t.textContent=msg; document.body.appendChild(t); setTimeout(()=>t.remove(),3200); }
/* First visit: a short welcome about privacy, plus a nudge to add Bookends to the Home Screen */
const WELCOME_KEY="ir_welcomed";
function welcomeSeen(){ try{ return !!localStorage.getItem(WELCOME_KEY); }catch(e){ return true; } }
function markWelcomed(){ try{ localStorage.setItem(WELCOME_KEY,today()); }catch(e){} }
function showWelcome(){
  markWelcomed();
  const ua=navigator.userAgent||"", ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1), android=/Android/.test(ua);
  const where="stays on this device";
  const how=ios?"In Safari, tap <b>Share</b>, then <b>Add to Home Screen</b>."
    :android?"In Chrome, tap the <b>⋮</b> menu, then <b>Add to Home screen</b>."
    :"On your phone, open bookends.day and add it to your Home Screen from the browser's menu.";
  const mark=document.querySelector("svg.mark")?.cloneNode(true); if(mark){ mark.removeAttribute("role"); mark.removeAttribute("aria-label"); mark.setAttribute("aria-hidden","true"); mark.setAttribute("class","mark welcome-mark"); }
  modal(`${mark?mark.outerHTML:""}<h2>Welcome to Bookends</h2>
    <p>Bookends is a free, private place to start each day with an intention and end it with a reflection. Everything you enter ${where} with no account needed, so nobody else can read it, not even me.</p>
    ${IS_NATIVE||isHomeScreenApp()?"":`<div class="welcome-home"><b>📱 For the best experience, add Bookends to your Home Screen.</b>
      <span>It opens like an app, one tap away when it's time to check in. ${how}</span></div>`}
    <div class="actions" style="justify-content:center">${IS_NATIVE||isHomeScreenApp()?"":`<button class="btn ghost" id="wHow">Show me how</button>`}<button class="btn" id="wGo">Get started</button></div>`,
    el=>{ const start=()=>{ const got=noteStarted(); closeModal(); if(S.view==="today"){ const y=scrollY; render(); scrollTo(0,y); } if(got.length) setTimeout(()=>celebrate(got,computeStats(S.entries)),200); };
      el.querySelector("#wGo").onclick=start;
      const h=el.querySelector("#wHow"); if(h) h.onclick=()=>{ noteStarted(); closeModal(); location.hash="about-homescreen"; setView("about"); setTimeout(scrollToHash,60); };
      setTimeout(()=>el.querySelector("#wGo")?.focus(),30); });
}
function celebrate(badges,s){
  const gentle=badges.some(b=>b.id==="nudge-tried");   // after a hard moment: less confetti, warmer words
  confetti(gentle?35:160);
  modal(`<div class="big">${(gentle?badges.find(b=>b.id==="nudge-tried"):badges[0]).em}</div><h2>${badges.length>1?"New badges!":"Badge unlocked!"}</h2>
    <p class="muted">${gentle?"Taking care of yourself on a hard day counts, and it isn't always easy. ":s.current>0?`You're on a ${s.current}-day check-in streak. `:""}Keep showing up for yourself.</p>
    <div class="list">${badges.map(b=>`<div><span class="em">${b.em}</span><span><b>${b.name}</b><br><span class="small muted">${b.desc}</span></span></div>`).join("")}</div>
    ${badges.some(b=>b.id==="first-steps")?`<div class="badge-intro"><b>About badges</b><span>We want you to feel rewarded every time you take care of yourself. You'll earn badges for showing up, like checking in, trying a skill, or coming back after a break, never for how your day went. You can find them all in <b>History</b>.</span></div>`:""}
    <button class="btn" data-close>Thanks!</button>`);
}
function confetti(count){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c=document.getElementById("confetti"), x=c.getContext("2d"); c.width=innerWidth; c.height=innerHeight;
  const cols=["#d98b3a","#4a5b9b","#2f6b52","#c99a2e","#c0604d","#8a6bb8"];
  const ps=[...Array(count)].map(()=>({x:c.width/2+(Math.random()-.5)*120,y:c.height*.35,vx:(Math.random()-.5)*12,vy:-Math.random()*12-4,r:Math.random()*6+3,c:cols[Math.random()*cols.length|0],a:Math.random()*6,va:(Math.random()-.5)*.3}));
  let f=0; (function step(){ x.clearRect(0,0,c.width,c.height); ps.forEach(p=>{p.vy+=.35;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=p.va; x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/2,p.r,p.r*.6);x.restore();});
    if(++f<140) requestAnimationFrame(step); else x.clearRect(0,0,c.width,c.height); })();
}

/* ---------- Boot ---------- */
(async function boot(){
  if(IS_NATIVE){ showLock(); lockStatus(); }
  countVisit();
  const affReady = Promise.all([loadAffirmations(), loadSuggestions(), loadSkills(), loadDailyLog()]);
  S.store = IS_NATIVE ? NativeStore : LocalStore;
  await affReady;
  try{ const all = await S.store.list(); const meta=all.find(e=>e.key===AFF_META_KEY);
    S.affLog = (meta&&meta.days&&typeof meta.days==="object")?{...meta.days}:{};
    S.affTimes = (meta&&meta.times&&typeof meta.times==="object")?{...meta.times}:{}; S.entries = all.filter(e=>FORMS[e.kind]);
    const sk=all.find(e=>e.key===SKILLS_META_KEY); S.skillDate=/^\d{4}-\d{2}-\d{2}$/.test(sk?.date||"")?sk.date:null; S.skillLog=cleanSkillLog(sk?.log);
    const hm=all.find(e=>e.key===HOME_META_KEY); S.homeDate=/^\d{4}-\d{2}-\d{2}$/.test(hm?.date||"")?hm.date:null;
    const vm=all.find(e=>e.key===VISITS_META_KEY); S.visits=cleanVisits(vm?.visits);
    const nm=all.find(e=>e.key===NUDGES_META_KEY); S.nudges=cleanNudges(nm?.log);
    S.logs={}; all.filter(e=>e&&e.kind==="log"&&/^\d{4}-\d{2}-\d{2}$/.test(e.date||"")&&e.answers&&typeof e.answers==="object").forEach(e=>S.logs[e.date]=e);
    S.logCfg=cleanLogCfg(all.find(e=>e.key===LOG_CFG_KEY));
    const im=all.find(e=>e.key===INSIGHTS_META_KEY); S.insights=Array.isArray(im?.days)?im.days.filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)):[];
    const sm=all.find(e=>e.key===START_META_KEY); S.startDate=/^\d{4}-\d{2}-\d{2}$/.test(sm?.date||"")?sm.date:null; S.startAt=sm?.firstVisit&&sm.at?String(sm.at):null;
    const rm=all.find(e=>e.key===REMINDERS_META_KEY); S.reminders=(rm?.reminders&&typeof rm.reminders==="object")?rm.reminders:{};
    const sh=all.find(e=>e.key===SHARES_META_KEY); S.shares=Array.isArray(sh?.days)?sh.days.filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)):[];
    const bk=all.find(e=>e.key===BACKUPS_META_KEY); S.backups=Array.isArray(bk?.days)?bk.days.filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)):[];
    const p=all.find(e=>e.key===PREFS_KEY); let lp=null; try{ lp=JSON.parse(localStorage.getItem("ir_prefs")||"null"); }catch(e){}
    S.prefs=normalizePrefs({...(lp||{}), ...((p&&p.prefs)||{})}); applyColorMode(S.prefs.colorMode); showLock(); scheduleReminders(); }
  catch(e){ S.entries=[]; toast("Couldn't load your entries — check your connection."); }
  if(/^#about-/.test(location.hash)){ S.view="about"; document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.v==="about")); }
  recordVisit();
  document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible" && recordVisit() && S.view==="history" && !S.form){ const y=scrollY; render(); scrollTo(0,y); } });
  render();
  const homeFresh=noteHomeScreen();
  if(homeFresh.length){ render(); setTimeout(()=>celebrate(homeFresh,computeStats(S.entries)),400); } // affirmation pop-up waits until next visit
  else if(S.view==="about") setTimeout(scrollToHash,60);
  else if(!welcomeSeen()){ if(S.entries.length||Object.keys(S.affLog).length){ markWelcomed(); noteStarted(S.entries.map(e=>e.date).concat(Object.keys(S.affLog)).sort()[0]); } else showWelcome(); }   // brand-new visitors only
  else maybeAutoAffirm();
  if(welcomeSeen() && !S.startDate && S.entries.length) noteStarted(S.entries.map(e=>e.date).sort()[0]);   // people who arrived before the welcome existed
})();
