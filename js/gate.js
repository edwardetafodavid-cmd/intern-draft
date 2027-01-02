/* Gentle locks. Looking around and any link a friend sends are always open.
   The first 25 internships show, plus any closing within two weeks; a finished resume opens the rest. Scholarships and events are never locked. Signing in opens the Friends page, the tracker, the weekly picks and a sixth save.
   These locks are a nudge on the page, not security: the listings themselves are public. */
{
const {$,esc,store,V,toast}=App,OPEN=25,SOON=14,SAVES=5,KEY='draft-pending';
const ready=()=>!!App.guide.resume().done,saved=()=>store.all('apps').filter(a=>a.status).length,out=()=>store.cloud&&!store.user;
/* a real closing date in the next two weeks: never hidden, there is no time to finish a resume first */
const soon=o=>o.src!=='est'&&o.dates.some(d=>d.k==='close'&&App.days(d.d)>=0&&App.days(d.d)<=SOON);
/* keeps the first 25, every scholarship and event, anything already saved and anything closing soon */
const cut=(a,n=OPEN)=>{if(ready())return a;let k=0;return a.filter(o=>/Scholarship|Event/.test(o.type)||App.x.statusOf(o.id)||k++<n||soon(o))};
const card=n=>{const r=App.guide.resume();return `<section class="unlock" id="unlock" aria-labelledby="un-h"><div><h2 id="un-h">Unlock ${n} more internships.</h2><p>Finish your resume first. You don’t need one to start. We ask short questions and build it with you.</p>${r.have?`<p class="prog">${r.say}. ${esc(r.hint)}</p>`:''}<div class="row"><button class="btn" data-guide="resume.0">${r.have?'Finish my resume':'Build my resume'}</button>${r.have?'':'<a href="#resume">Upload one I have</a>'}</div></div><div class="bar" role="img" aria-label="${r.have} of ${r.need} parts done"><i style="width:${r.have/r.need*100}%"></i></div></section>`};
const box=document.createElement('dialog');box.id='signask';box.setAttribute('aria-labelledby','sg-h');document.body.append(box);
const rd=()=>{try{return JSON.parse(sessionStorage.getItem(KEY))}catch{return null}},wr=v=>{try{v?sessionStorage.setItem(KEY,JSON.stringify(v)):sessionStorage.removeItem(KEY)}catch{}};
/* true = go ahead and save */
function save(id,more=1){if(!out()||saved()+more<=SAVES)return true;const k=saved();
  box.innerHTML=`<h2 id="sg-h">${k?'You’re on a roll.':'Keep this album.'}</h2><p>${k?`You saved ${k}. `:''}Sign in to save more and keep them on every device. It’s free, and there’s no password.</p><div class="row"><button class="btn" id="sg-y">Sign in</button><button class="btn alt" id="sg-n">Not now</button></div>`;
  box.showModal();$('#sg-y').onclick=()=>{wr({id,back:location.hash});box.close();location.hash='account'};$('#sg-n').onclick=()=>box.close();return false}
/* after signing in, finish what they were doing */
store.on(()=>{const p=rd();if(!p||!store.user)return;wr(null);setTimeout(()=>{if(p.id){App.setStatus(p.id,'Saved');toast('You are signed in, and we saved that one')}location.hash=p.back||'board'},700)});
const lock=(h,p,b,back)=>`<section class="d-top"><div class="wrap"><div><h1 tabindex="-1">${h}</h1><p class="lead">${p}</p><div class="row" style="margin-top:26px"><button class="btn go" data-signin="${back}">${b}</button></div><p class="small" style="margin-top:16px">It’s free. No password, we email you a code.</p></div></div></section>`;
const drop=V.drop;V.drop=()=>out()?lock('Your weekly picks.','We choose a few internships and scholarships for your year and field.','Sign in to see mine','#drop')+(App.growth?.strip()||''):drop();
const tracker=V.tracker;V.tracker=()=>{if(!out())return tracker();const n=saved();return lock('Keep track of it all.',`See everything you saved, what’s due and who to follow up with.${n?` You have ${n} saved and waiting.`:''}`,'Sign in to open my tracker','#tracker')};
/* signing in and starting a community go together */
const acc=V.account;V.account=()=>{const h=acc();if(!store.user)return h;const i=h.indexOf('</section>')+10;return h.slice(0,i)+'<section class="wrap"><div class="unlock"><h2>You’re in. Now bring your friends.</h2><p>Start a small community and grow together.</p><div class="row"><a class="btn" href="#friends">Start my community</a></div></div></section>'+h.slice(i)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-signin]');if(b){wr({back:b.dataset.signin});location.hash='account'}});
App.gate={out,lock,cut,card,save,ready};
}
