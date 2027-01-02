/* Connects the game plan to the tools. A plan task listed here opens its tool, counts real progress and ticks itself off.
   Keys are part.taskNumber from PARTS in app.js, counting from 0. at = where to land. n = [have, need]. Tasks without n are ticked by hand. */
(function(root){
const T=root.Tools,str=x=>String(x||'').trim(),bul=r=>['exp','proj','lead'].flatMap(k=>(Array.isArray(r?.[k])?r[k]:[]).flatMap(x=>str(x?.bul).split('\n').map(b=>b.replace(/^[\s•\-–*]+/,'').trim()).filter(Boolean)));
const parts=r=>[[str(r?.name)&&/\S+@\S+\.\S+/.test(r.email)&&str(r.phone),'your name, email and phone'],[str(r?.school)&&str(r.degree)&&str(r.grad),'your school, degree and graduation date'],[bul(r).length>0,'one job, project or club with a bullet'],[str(r?.skills),'your skills']];
const best=(c,f)=>c.resumes.length?c.resumes.reduce((a,b)=>f(b)>f(a)?b:a):{};
const filled=r=>parts(r).filter(p=>p[0]).length,strong=r=>{const b=bul(r);return b.filter(x=>!T.coach(x,b).length).length};
const kws=c=>{const t=(str(c.li.head)+' '+str(c.li.about)).toLowerCase();return c.f.kw.filter(k=>T.found(t,k)).length};
const liOk=c=>T.linkedin(c.li.head,c.li.about,{kw:c.f.kw}),many=(n,a,b)=>n===1?a:b;
const LINKS={
 'lane.1':{tool:'skills',t:'Add skills from job posts',cta:'Open the skill tracker',at:'#sk-n',n:c=>[c.skills.filter(s=>s.own).length,3],say:'skills added',hint:()=>'Type in a skill you saw more than once.'},
 'resume.0':{tool:'resume',t:'Build your resume',cta:'Build my resume',at:'#r-name',n:c=>[filled(best(c,filled)),4],say:'parts filled in',hint:c=>`Next, add ${parts(best(c,filled)).find(p=>!p[0])?.[1]}.`},
 'resume.1':{tool:'resume',t:'Write three strong bullets',cta:'Write my bullets',at:'#h-v',n:c=>[strong(best(c,strong)),3],say:'strong bullets',hint:()=>'Use the bullet helper, or fix what the bullet coach points out.'},
 'resume.2':{tool:'resume',t:'Get your resume read',cta:'Download it to share',at:'[data-dl=pdf]'},
 'linkedin.0':{tool:'linkedin',t:'Set up your LinkedIn',cta:'Write my LinkedIn',at:'#l-major',n:c=>[c.li.head||c.li.about?liOk(c).filter(x=>x[0]).length:0,8],say:'checks passed',hint:c=>!c.li.head&&!c.li.about?'Answer the questions, then press “Use this” on a draft you like.':`Still to fix: ${liOk(c).find(x=>!x[0])?.[1]}.`},
 'linkedin.1':{tool:'linkedin',t:'Add keywords to your LinkedIn',cta:'Add my keywords',at:'#l-about',n:c=>[kws(c),3],say:'keywords used',hint:c=>`Work in the ones that are true for you: ${c.f.kw.join(', ')}.`},
 'linkedin.2':{tool:'linkedin',t:'Connect with 20 people',cta:'Get a connection note',at:'#ln'},
 'proof.0':{tool:'skills',t:'Do one thing you can show',cta:'Add it to my skills',at:'select[data-lv]'},'proof.1':{tool:'skills',t:'Do one thing you can show',cta:'Add it to my skills',at:'select[data-lv]'},'proof.2':{tool:'skills',t:'Do one thing you can show',cta:'Add it to my skills',at:'select[data-lv]'},
 'apply.0':{tool:'board',t:'Save five you like',cta:'Find internships',n:c=>[c.apps.length,5],say:'saved',hint:()=>'Press Save on anything you would really apply to.'},
 'apply.1':{tool:'tracker',t:'Ask for letters early',cta:'Check my deadlines'},
 'apply.2':{tool:'resume',t:'Match your resume to a job post',cta:'Match a job post',at:'#jm',n:c=>[c.matched?1:0,1],say:'job posts checked',hint:()=>'Paste a full job post, then press “Check the match”.'},
 'apply.3':{tool:'tracker',t:'Send your first application',cta:'Open my tracker',n:c=>[c.apps.filter(a=>['Applied','Interview','Offer','Not this time'].includes(a.status)).length,1],say:'sent',hint:()=>'When you apply, change its status to Applied.'},
 'people.1':{tool:'plan',t:'Talk to people who do this job',cta:'Show me how'},
 'win.0':{tool:'interview',t:'Write five stories',cta:'Write my stories',at:'#s-new',n:c=>[c.stories.filter(s=>T.story(s).done).length,5],say:'stories finished',hint:()=>'Press “Write a story” and fill in all four parts.'},
 'win.1':{tool:'interview',t:'Practice your field’s questions out loud',cta:'Practice out loud',at:'#q',n:c=>[c.f.qs.filter(q=>c.drills.has(q)).length,c.f.qs.length],say:'questions practiced',hint:()=>'Start the clock, answer out loud, then rate how it went.'}
};
/* progress for one task: null when only the student can say it is done */
function live(key,c){const l=LINKS[key];if(!l?.n)return null;const[h,n]=l.n(c),have=Math.min(h,n);return{have,need:n,done:have>=n,say:`${have} of ${n} ${l.say}`,hint:have>=n?'':l.hint(c)}}
root.Guide={LINKS,live};
if(!root.App)return;

/* ---------- on the page ---------- */
const {$,esc,F,S,ui,save,store,fld,toast}=root.App,A=root.App,KEYS=Object.keys(LINKS);
const id=k=>`${S.f}.${S.y}.${k}`,rec=k=>store.get('done',id(k)),done=k=>!!rec(k)?.on,step=k=>A.STEPS.findIndex(s=>s.key.includes(k)||s.more?.includes(k));
/* the five steps first, then the extras a tool can count */
const MAIN={includes:k=>A.STEPS.some(s=>s.key[0]===k)},order=()=>{const m=A.STEPS.map(s=>s.key[0]);return[...m,...KEYS.filter(k=>LINKS[k].n&&!m.includes(k))]},name=k=>A.STEPS.find(s=>s.key[0]===k)?.t||LINKS[k].t,
 /* bullets the coach would still change, weakest first */
 weak=()=>{const b=bul(best(ctx(),filled));return b.map(x=>[x,T.coach(x,b).length]).filter(x=>x[1]).sort((a,c)=>c[1]-a[1]).map(x=>x[0])},over=k=>{const s=A.STEPS.find(s=>s.key.includes(k));return s?A.did(s):done(k)};
const ctx=()=>({f:fld(S.f),resumes:store.all('resumes').map(r=>r.body||{}),li:store.get('li','me')||{},skills:store.all('skills'),apps:store.all('apps'),stories:store.all('stories'),
 drills:{has:q=>!!store.get('drills',A.qid(q))},matched:!!store.get('done','used.match')});
const low=t=>t.toLowerCase().replace('linkedin','LinkedIn');
let mis=null,last='',jump=false;
const open=(from='')=>{const O=order(),o=O.filter(k=>!over(k)),m=o.filter(k=>MAIN.includes(k)),l=m.length?m:o;return l.find(k=>O.indexOf(k)>O.indexOf(from))||l[0]};
/* tick what the tools show is finished. A box the student unticked by hand (on:0) stays unticked. */
function sync(){const c=ctx(),hit=[];for(const k of KEYS)if(!rec(k)&&live(k,c)?.done){store.set('done',id(k),{on:1});hit.push(k)}return hit}
function go(k){const l=LINKS[k];ui.m=k;ui.open=step(k);save();jump=true;if(location.hash==='#'+l.tool)A.show(true);else location.hash=l.tool}
function land(k){const l=LINKS[k];if(l.tool==='resume'&&l.at)App.steps?.reveal(l.at);let el=l.at&&$(l.at);
 if(k==='win.1'){const i=fld(S.f).qs.findIndex(q=>!store.get('drills',A.qid(q)));if(i>0){$(`[data-q="${i}"]`)?.click();return}}
 if(k==='resume.0'||!el)return;el.scrollIntoView({block:'center'});if(/^(INPUT|TEXTAREA|BUTTON)$/.test(el.tagName))el.focus({preventScroll:true})}
function bar(){const b=$('#mission');if(!b||!mis)return;const l=LINKS[mis],p=live(mis,ctx()),ok=done(mis),nx=ok&&!(App.next&&MAIN.includes(mis))&&open(mis),fix=ok&&mis==='resume.0'?weak():[],away=ok&&mis==='resume.0'&&!p.done,h=away?`<div><b>Good, step ${step(mis)+1} is ticked off.</b><span>Your resume isn’t on this site yet, so some internships are still locked. Upload it here to open them all.</span></div><div class="row"><button class="btn sm" data-upres>Upload my resume</button><a href="#plan">Back to my plan</a></div>`:fix.length?`<div><b>Your resume is in. Fix ${fix.length===1?'this line':`these ${Math.min(3,fix.length)} lines`} next.</b>${fix.slice(0,3).map(x=>`<span>“${esc(x.length>90?x.slice(0,88)+'…':x)}”</span>`).join('')}</div><div class="row"><button class="btn sm" data-guide="resume.1">Fix my lines</button><a href="#plan">Back to my plan</a></div>`:ok?`<div><b>Done: ${esc(name(mis))}</b><span>${mis==='resume.0'?'You unlocked every internship.':'It is ticked off in your plan.'}${nx?` Next up: ${esc(low(LINKS[nx].t))}.`:MAIN.includes(mis)?'':' That’s everything. Keep applying.'}</span></div><div class="row">${nx?`<button class="btn sm" data-guide="${nx}">${esc(LINKS[nx].cta)}</button>`:''}<a class="${nx?'':'btn sm'}" href="#plan">Back to my plan</a></div>`
  :`<div><b>${step(mis)<0||!MAIN.includes(mis)?'Extra':`Step ${step(mis)+1} of ${A.STEPS.length}`}: ${esc(name(mis))}</b><span>${p.say}. ${esc(p.hint)}</span><div class="bar"><i style="width:${p.have/p.need*100}%"></i></div></div><div class="row"><button class="link" data-gdone="${mis}">I did this somewhere else</button><a href="#plan">Back to my plan</a></div>`;
 if(b.dataset.h!==h){const f=b.contains(document.activeElement);b.dataset.h=h;b.innerHTML=h;b.classList.toggle('ok',ok);if(f)$('a,button',b)?.focus({preventScroll:true})}}
function tick(){const hit=sync();bar();if(A.cur==='plan'&&hit.length)A.keep();if(!hit.length)return;const k=hit.includes(mis)?mis:hit[0],b=$('#mission')?.getBoundingClientRect(),seen=k===mis&&b&&b.bottom>60&&b.top<innerHeight,nx=open(k);
 if(!seen&&!(App.next&&MAIN.includes(k)))toast(k==='resume.0'&&weak().length?'Your resume is in. A few lines still need work':'Done: '+low(name(k))+'. Ticked in your plan',nx?['Next',()=>go(nx)]:undefined)}
function mount(v){sync();if(v!==last||jump){const m=ui.m;mis=jump||(m&&LINKS[m]?.tool===v&&LINKS[m].n&&!done(m))?m:v==='board'||v==='tracker'?null:KEYS.find(k=>LINKS[k].tool===v&&LINKS[k].n&&!done(k))||null;if(mis&&!LINKS[mis].n)mis=null}
 last=v;if(mis){const b=document.createElement('aside');b.id='mission';b.className='mission';b.setAttribute('aria-label','Your plan task');b.innerHTML='';$('#main').prepend(b);bar();b.setAttribute('aria-live','polite')}
 if(jump){jump=false;const m=ui.m;setTimeout(()=>land(m),0)}
 if(v==='plan'){const e=$('#pdo');if(e)e.innerHTML=doNow()}}
function doNow(){const nx=open(),main=MAIN.includes(nx),i=step(nx),s=A.STEPS[i];
 if(!nx)return '<h2>Your plan</h2><h3>You finished everything</h3><p>Keep applying. New listings come in all the time.</p><div class="row"><a class="btn" href="#board">Find internships</a><button class="btn alt" data-send="">Tell a friend</button></div>';
 const l=LINKS[nx],p=live(nx,ctx());if(main&&s.hand)return `<h2>Do this next: step ${i+1} of ${A.STEPS.length}</h2><h3>${esc(s.t)}</h3>${nx==='proof.0'?`<p>Pick one:</p><ul>${fld(S.f).proof.map(x=>`<li>${esc(x[0])} (${esc(x[2])})</li>`).join('')}</ul>`:`<p>${esc(s.s)}</p>`}<div class="row" id="pnext"><button class="btn" data-gdone="${nx}">${nx==='proof.0'?'I did one':'I sent them'}</button><button class="btn alt" data-gostep="${i}">${nx==='proof.0'?'How to do them':'See the message'}</button></div>`;
 return `<h2>${main?`Do this next: step ${i+1} of ${A.STEPS.length}`:'All five done. Want one more?'}</h2><h3>${esc(main?s.t:l.t)}</h3><p>${main?esc(s.s):A.taskText(nx,fld(S.f),S.y)}</p>${p?.have?`<p class="prog">${p.say}</p>`:''}<div class="row" id="pnext"><button class="btn" data-guide="${nx}">${esc(l.cta)}</button></div>`}
/* one task in the plan */
function row(f,y,sid,j,text){const k=`${sid}.${j}`,l=LINKS[k],i=`${f.id}.${y}.${k}`,on=done(k),box=`<label class="task"><input type="checkbox" id="t-${i}" data-task="${i}" ${on?'checked':''}><span>${text}</span></label>`;
 if(!l||l.tool==='plan')return box;const p=live(k,ctx());
 if(on||!p||p.done)return `<div class="linked">${box}<button class="btn alt sm" data-guide="${k}">${on&&p?'Open it again':esc(l.cta)}</button></div>`;
 return `<div class="linked todo"><button class="task" data-guide="${k}"><i aria-hidden="true"></i><span>${text}<span class="prog">${p.say}</span></span></button><button class="btn sm" data-guide="${k}">${esc(l.cta)}</button></div>`}
document.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset||{};if(d.guide)go(d.guide);else if('upres' in d)$('#drop-g,#drop-f')?.click();else if(d.gdone){store.set('done',id(d.gdone),{on:1});if(A.cur==='plan')A.keep();else bar()}});
for(const n of ['input','change','click','submit'])document.addEventListener(n,()=>setTimeout(tick,60));
A.guide={weak,resume:()=>live('resume.0',ctx()),row,mount,sync,go,get mission(){return mis}};
})(typeof window==='undefined'?globalThis:window);
