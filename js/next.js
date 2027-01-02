/* The "next step" box. When someone finishes a step, it pops up, says what comes next, and the arrow takes them there.
   It waits for them to stop typing and for any open window to close. Closing it is fine: it comes back when the next step is done. */
{
const {$,esc,S,store}=App,box=document.createElement('section');box.id='next';box.hidden=true;box.setAttribute('role','status');document.body.append(box);
/* where the arrow goes for each step. The words come from the plan, which is different for each class */
const TO={'apply.0':'board','resume.0':()=>App.guide.go('resume.0'),'linkedin.0':()=>App.guide.go('linkedin.0'),'proof.0':'plan','people.1':'plan','win.1':()=>App.guide.go('win.1'),'apply.3':'saved'},
 SAY={'Save five you like':'Save 5 internships you like'},GO=i=>{const s=App.STEPS[i];return[SAY[s.t]||s.t,s.s,TO[s.key[0]]]};
const ALL=['Bring your friends','All five steps are done. Go for it together.','friends'];
const did=()=>App.STEPS.map(s=>App.did(s)),who=()=>[S.f,S.y,store.user?.id||''].join(),knows=()=>!!(S.ky&&S.kf);
let had=did(),at=who(),knew=knows(),typed=0,last=0,timer,to=null,no=null;
const shut=()=>{clearTimeout(timer);box.hidden=true;document.body.classList.remove('nexting')};
function show(top,own){
  no=own?.[4]||null;
  if(document.querySelector('dialog[open]')||document.body.classList.contains('asking')||App.proof?.busy||Date.now()-typed<1500)return void(timer=setTimeout(()=>show(top,own),400));
  if(!own&&!did()[0]&&App.cur==='board'&&App.follow)return App.follow.draw();   // already saving: the guide bar says it
  const d=did(),i=d.indexOf(false),[t,s,g]=own||(i<0?ALL:GO(i));to=g;
  box.innerHTML=`<button class="nx-go" data-nx><span><small>${esc(top)}</small><b>${i<0&&!own||own?.[3]?t:'Next step: '+t[0].toLowerCase()+t.slice(1)}</b><span>${s}</span></span><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg></i></button><button class="nx-x" data-nxx aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>${/^(Step|You did it)/.test(top)&&App.share?'<button class="nx-s" data-nxs>Get a friend to do it too</button>':''}`;
  box.hidden=false;document.body.classList.add('nexting')}
const pop=(top,ms=500,own)=>{clearTimeout(timer);timer=setTimeout(()=>show(top,own),ms)};
/* after anything they do: did that finish a step? Changing year, field or account is not finishing a step. */
function look(){const n=did(),w=who(),fresh=n.map((x,i)=>x&&!had[i]?i:-1).filter(i=>i>=0),k=knows(),first=k&&!knew,same=w===at;had=n;at=w;knew=k;
  if(same&&fresh.length===1&&App.STEPS[fresh[0]].key[0]==='resume.0'&&App.guide.weak().length){const w=App.guide.weak().length;last=fresh[0];pop('Your resume is in',500,[w===1?'Fix this line next':`Fix these ${Math.min(3,w)} lines next`,'We show you what to change in each one.',()=>App.guide.go('resume.1'),1])}
  else if(same&&fresh.length===1)last=fresh[0],pop(n.every(Boolean)?'You did it':`Step ${fresh[0]+1} done`);else if(first&&!n[0])pop('You’re all set',900)}
box.addEventListener('click',e=>{if(e.target.closest('[data-nxx]')){no?.();return shut()}if(e.target.closest('[data-nxs]')){const n=did().filter(Boolean).length;shut();return App.share.out('The Intern Draft',n>4?'I finished all five steps to get ready for an internship. Your turn.':`I just finished step ${last+1} of 5: ${App.STEPS[last].t.toLowerCase().replace('linkedin','LinkedIn')}. Do it with me.`,App.share.HOME)}if(!e.target.closest('[data-nx]'))return;const g=to;shut();
  if(typeof g==='function')g();else if(location.hash==='#'+g)(g==='board'&&$('#main .opp')||$('#main h1'))?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});else location.hash=g});
document.addEventListener('input',()=>typed=Date.now());
for(const n of ['input','change','click','submit'])document.addEventListener(n,()=>setTimeout(look,120));
addEventListener('hashchange',()=>{if(!box.hidden)shut()});
/* just signed in: bring friends. Not for someone opening an invite, or someone whose group already has friends in it. */
let user=store.user?.id||null;
store.on(()=>{const u=store.user?.id||null;if(u===user)return;user=u;if(!u)return shut();let n=0;
  const wait=()=>{if(store.user?.id!==u)return;const G=App.groups?.list;if(!G)return void(++n<20&&setTimeout(wait,400));had=did();at=who();
    if(['join','friends'].includes(App.cur)||G.some(g=>g.people.length>1))return;pop('You’re signed in',900,['Invite your friends',G.length?`Send them the link to ${G[0].name}.`:'Start a community, then text them the link.','friends'])};setTimeout(wait,900)});
App.next={open:i=>{const g=GO(i)[2];shut();typeof g==='function'?g():location.hash=g},start:()=>{had=did();at=who();knew=true;if(!had[0])pop('You’re all set',900)},shut,pop,get busy(){return !box.hidden}};
}
