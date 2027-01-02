/* The guide that stays with them. A small bar says which step they are on and what comes after it,
   and while they are saving, a hand points at the next Save button on the screen. Both go away when the step is done or they close it. */
{
const {$,$$,S,store}=App,NEED=5,OK=['board','org','saved','calendar','school','certs','field','fields'],KEY='draft-follow';
const bar=document.createElement('aside'),hand=document.createElement('i');bar.id='follow';bar.hidden=true;bar.setAttribute('aria-label','Your next step');hand.id='hand';hand.hidden=true;hand.setAttribute('aria-hidden','true');
hand.innerHTML='<svg viewBox="0 0 32 36"><path d="M11 16V5.500a3 3 0 0 1 6 0V14l1.500-.4a2.600 2.600 0 0 1 3.200 1.600l.3.100a2.600 2.600 0 0 1 3.600 1.700A2.600 2.600 0 0 1 29 19.500V25a9 9 0 0 1-9 9h-2.500a9 9 0 0 1-7.200-3.600L4.400 23a2.700 2.700 0 0 1 4.200-3.300L11 22z"/></svg>';document.body.append(bar,hand);
const rd=()=>{try{return sessionStorage.getItem(KEY)}catch{return null}},shut=k=>{try{sessionStorage.setItem(KEY,k)}catch{}};
const saved=()=>store.all('apps').filter(a=>a.status).length,low=t=>(t[0].toLowerCase()+t.slice(1)).replace('linkedIn','LinkedIn');
const at=()=>App.STEPS.findIndex(s=>!App.did(s)),busy=()=>document.body.classList.contains('nexting')||document.body.classList.contains('asking')||!!document.querySelector('dialog[open]');
/* open the next thing: pick a major if they have not, else the step itself */
const go=()=>{if(!S.kf)return App.ask.open(true);const i=at();i<0?location.hash='board':App.next.open(i)};
const label=()=>{if(!S.kf)return'Pick your major';const i=at();return i<0?'Find your internship':App.STEPS[i].t};
function draw(){
  const i=at(),s=App.STEPS[i],save=i>=0&&s.key[0]==='apply.0',n=Math.min(NEED,saved()),k=String(i),off=i<0||!OK.includes(App.cur)||busy()||rd()===k||!App.OPPS.length;
  if(off){if(!bar.hidden){bar.hidden=true;document.body.classList.remove('following')}hand.hidden=true;return}
  const nx=App.STEPS[i+1],h=save?`<div><b>Step 1 of ${App.STEPS.length}: save ${NEED} you like</b><span>${n?`${n} saved, ${NEED-n} to go.`:App.cur==='board'||App.cur==='org'?'Press Save on one. You’re not applying yet.':'Open Find internships and press Save.'}${nx?` Next: ${low(nx.t)}.`:''}</span><em class="fo-d" role="img" aria-label="${n} of ${NEED} saved">${Array.from({length:NEED},(_,j)=>`<i class="${j<n?'on':''}"></i>`).join('')}</em></div>${App.cur==='board'||App.cur==='org'?'':'<a class="btn sm" href="#board">Go</a>'}`
   :`<div><b>Step ${i+1} of ${App.STEPS.length}: ${low(s.t)}</b><span>${s.key[0]==='resume.0'?'No resume yet? We build it with you.':s.s}</span></div><button class="btn sm" data-fo>Go</button>`;
  if(bar._h!==h){bar._h=h;bar.innerHTML=h+'<button class="fo-x" data-fox aria-label="Hide this"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'}
  bar.hidden=false;document.body.classList.add('following');save?point():hand.hidden=true}
/* the hand sits on the first Save button they can see, and moves on when that one is saved or scrolls away */
function point(){if(App.cur!=='board'||bar.hidden||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)){hand.hidden=true;return}
  const lo=innerHeight-bar.offsetHeight-16,b=$$('#main [data-save]').find(e=>{const r=e.getBoundingClientRect();return r.width&&r.top>90&&r.bottom<lo});if(!b){hand.hidden=true;return}
  const r=b.getBoundingClientRect(),was=hand.hidden;if(was)hand.style.transition='none';hand.style.transform=`translate(${Math.round(Math.min(innerWidth-40,r.left+r.width*.62))}px,${Math.round(r.top+r.height*.55)}px)`;hand.hidden=false;if(was){void hand.offsetWidth;hand.style.transition=''}}
let q=0;const soon=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;if(!hand.hidden||!bar.hidden)point0()})},point0=()=>{const i=at();if(i>=0&&App.STEPS[i].key[0]==='apply.0')point()};
addEventListener('scroll',soon,{passive:true});addEventListener('resize',soon);
bar.addEventListener('click',e=>{if(e.target.closest('[data-fox]')){shut(String(at()));draw()}else if(e.target.closest('[data-fo]'))go()});
document.addEventListener('click',e=>{if(e.target.closest('[data-fnext]'))go()});
for(const n of ['click','change','submit','focusin','focusout'])document.addEventListener(n,()=>setTimeout(draw,160));
addEventListener('hashchange',()=>setTimeout(draw,250));store.on(()=>setTimeout(draw,200));
new MutationObserver(()=>setTimeout(draw,60)).observe(document.body,{attributes:true,attributeFilter:['class']});
const first=()=>App.cur&&App.OPPS.length?setTimeout(draw,600):setTimeout(first,200);first();
App.follow={draw,go,label};
}
