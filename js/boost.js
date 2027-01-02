/* Two things students walk past: what their own school has, and certificates. One card each on the home page and under the plan.
   Also the way back to the resume: a button that shows the finished page, mostly for phones. */
{
const {$,$$,esc,S,V,after,store}=App,mine=()=>App.campus?.mine(),norm=s=>String(s||'').trim().toLowerCase();
/* if the resume names a school we know, offer that one by name */
const typed=()=>{const t=S.r?.school;if(!t||App.inDemo()||!App.campus)return null;try{const s=App.campus.search(t)[0];return s&&norm(s[1])===norm(t)?s:null}catch{return null}};
const school=()=>{const m=mine(),t=!m&&typed();return m?`<h2>See what ${esc(m.name)} has.</h2><p>Campus jobs, paid research and money for school.</p><a class="btn" href="#school">Open my school</a>`
  :`<h2>${t?`You go to ${esc(t[1])}?`:'What does your school have for you?'}</h2><p>Campus jobs, paid research and money for school. Close to home, and all in one place.</p>${t?`<button class="btn" data-school="${t[0]}" data-toschool>Show me what it has</button>`:'<a class="btn" href="#school">Find my school</a>'}`};
const cert=()=>{const c=App.certs?.pick?.();return c?`<h2>Certificates boost your resume.</h2><p>They show you can do something before you have much experience. One to start:</p><p class="bo-n"><b>${esc(c.n)}</b><span>${esc(c.cost)}</span></p><div class="row">${c.on?'<span class="got">On your list</span>':`<button class="btn" data-cert="${c.id}|1">Work toward it</button>`}<a href="#certs">See all of them</a></div>`:''};
const cards=()=>`<section class="boost" aria-label="Your school and certificates"><div class="wrap"><div class="bo bo-s">${school()}</div><div class="bo bo-c">${cert()}</div></div></section>`;
/* signed in or resume done, and no school yet: it moves up, above the listings */
const up=()=>!mine()&&(!!store.user||App.gate.ready());
const home=V.home;V.home=()=>{const h=home(),i=up()?h.indexOf('<div id="rows">'):h.indexOf('<section class="path">');return i<0?h:h.slice(0,i)+cards()+h.slice(i)};
const plan=V.plan;V.plan=()=>plan()+cards();
const fill=()=>{for(const[q,f]of[['.bo-s',school],['.bo-c',cert]]){const e=$(q),h=e&&f();if(e&&e._h!==h){e._h=h;e.innerHTML=h;e.hidden=!h}}const n=$('#bo-free'),c=n&&App.certs?.pick?.(1);if(n)n.innerHTML=c?`<p><b>None yet? That’s fine.</b> This one is free: ${esc(c.n)}.</p><div class="row">${c.on?'<span class="got">On your list</span>':`<button type="button" class="btn alt sm" data-cert="${c.id}|1">Work toward it</button>`}<a href="#certs">See all certificates</a></div>`:''};
for(const v of ['home','plan','resume']){const w=after[v];after[v]=(...a)=>{w?.(...a);fill();peek()}}
App.certs?.ready.then(()=>setTimeout(fill));App.campus?.ready().then(()=>setTimeout(fill));
document.addEventListener('click',e=>{if(e.target.closest('[data-toschool]'))setTimeout(()=>location.hash='school',0);
  if(e.target.closest('[data-see]')){const p=$('#page');p?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});$('#r-side')?.focus({preventScroll:true})}});
/* ---------- the way to the resume ---------- */
const PAGE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/></svg>',pk=document.createElement('button');pk.id='peek';pk.hidden=true;pk.type='button';pk.dataset.see='1';pk.innerHTML=`${PAGE}<span>See my resume</span>`;document.body.append(pk);
const has=()=>!!(S.r?.name||S.r?.school||(S.r?.exp||[]).some(x=>x.role));
function peek(){const p=App.cur==='resume'&&$('#page');if(!p||innerWidth>980||!has()){pk.hidden=true;return}const r=p.getBoundingClientRect();pk.hidden=r.top<innerHeight*.7||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)}
let q=0;const soon=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;peek()})};addEventListener('scroll',soon,{passive:true});addEventListener('resize',soon);for(const n of ['hashchange','input','focusin','focusout'])addEventListener(n,()=>setTimeout(peek,120));
const arrow='<i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 4v15M6 13l6 6 6-6"/></svg></i>';
const see=()=>has()?`<button type="button" class="see" data-see><span><b>${App.gate.ready()?'Your resume is ready.':'Here’s your resume so far.'}</b><span>See it, then download it.</span></span>${arrow}</button>`:'';
const next=()=>mine()?'':`<div class="tip bo-d">${school().replace(/h2>/g,'h3>').replace('class="btn"','class="btn sm"')}</div>`;
/* how many lines we could word better, shown where a resume has just come in */
const sum=n=>n?`<p><b>We can make ${n} ${n===1?'line':'lines'} sound stronger.</b> Same facts, better words.</p><div class="row"><button type="button" class="btn sm" data-bet="*">Use ${n===1?'it':`all ${n}`}</button><button type="button" class="btn alt sm" data-betsee>Show me first</button></div>`:'';
let n=0;document.addEventListener('bets',e=>{n=e.detail;$$('.bet-sum').forEach(d=>{if(d._n!==n){d._n=n;d.innerHTML=sum(n)}})});
document.addEventListener('click',e=>{if(!e.target.closest('[data-betsee]'))return;const d=$$('[data-bets]').find(x=>x.innerHTML);if(d){App.steps.go(d.dataset.bets.split('.')[0]);setTimeout(()=>d.scrollIntoView({block:'center'}),80)}});
App.boost={see,next,sum:()=>sum(n)};
if(['home','plan','resume'].includes(App.cur))App.keep();
}
