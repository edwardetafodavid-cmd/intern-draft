/* The tracker asks how it went: "Did you apply?" after a deadline, "Did you hear back?" after you applied.
   One question at a time, at the top of the tracker and on the home page. It sits in the page, so it never blocks anything.
   The rules for when a question comes due are T.questions in tools.js. Answers live in the normal tracker record. */
{
const {$,$$,esc,T,S,store,fmt,keep,days}=App,X=App.x,today=()=>T.iso(new Date()),later=()=>X.addDays(today(),14);
let at=null;   // the card being answered: {id,k,step,undo,next}. Empty shows the first question waiting
const list=()=>T.questions(App.apps(),today()),app=id=>App.apps().find(a=>a.id===id);
const short=a=>esc((a.name==='Listing no longer on the board'?'the listing that left the board':a.name).replace(/ \([^)]*\)$/,''));
const b=(act,t,c='')=>`<button type="button" class="btn ${c}" data-hqa="${act}">${t}</button>`,lk=(act,t)=>`<button type="button" class="link" data-hqa="${act}">${t}</button>`;
const fit=type=>X.matches(S.mf,S.my,type==='Scholarship'?['Scholarship']:['Internship','Program','Research','Job']).find(o=>!X.statusOf(o.id)&&App.closes(o)&&days(App.closes(o).d)>=2&&App.nextDate(o)?.k!=='open')||X.applyTo();
function body(){
  const L=list();if(!at){if(!L.length)return'';at={id:L[0].id,k:L[0].k,step:'ask'}}
  const a=app(at.id),n=a&&short(a),rest=L.filter(q=>q.id!==at.id).length,when=a&&(a.closed?`It closed ${fmt(a.closed)}.`:a.follow?`Your follow-up date was ${fmt(a.follow)}.`:'');
  const done=(h,p,x='')=>`<h2 tabindex="-1">${h}</h2><p>${p}</p>${x}<div class="hq-x">${lk('undo','Undo')}${rest?lk('next',`Next question (${rest} left)`):lk('next','Done')}</div>`;
  const wait=rest?`<span class="small">${rest} more after this</span>`:'';
  if(!a&&at.step!=='gone'){at=null;return body()}
  switch(at.step){
  case'ask':return at.k==='apply'
    ?`<h2 tabindex="-1">Did you apply to ${n}?</h2><p>${when}</p><div class="hq-b">${b('applied','Yes')}${b('no','No','alt')}</div><div class="hq-x">${lk('stop','Stop asking')}${wait}</div>`
    :`<h2 tabindex="-1">Did you hear back from ${n}?</h2><p>${when}${a.applied?` You applied ${fmt(a.applied)}.`:''}</p><div class="hq-b">${b('heard','Yes')}${b('nothing','Not yet','alt')}</div><div class="hq-x">${lk('stop','Stop asking')}${wait}</div>`;
  case'no':return`<h2 tabindex="-1">Keep it or let it go?</h2><p>Keep it if you still plan to apply, or want it ready for the next round.</p><div class="hq-b">${b('keep','Keep it')}${b('drop','Let it go','alt')}</div><div class="hq-x">${lk('back','Back')}</div>`;
  case'heard':return`<h2 tabindex="-1">What did they say?</h2><p>${n}</p><div class="hq-b three">${b('Interview','Interview','alt')}${b('Offer','Offer','alt')}${b('Not this time','Not this time','alt')}</div><div class="hq-x">${lk('back','Back')}</div>`;
  case'applied':return done('Marked as applied.','We’ll ask if you heard back in two weeks.',`<label class="hq-d">What day did you apply? Leave it blank if you’re not sure.<input type="date" id="hq-when" max="${today()}" value="${esc(a.applied)}"></label>`);
  case'keep':return done('Kept in your tracker.','We’ll check again in two weeks.');
  case'gone':return done('Removed from your tracker.','It wasn’t counted as a no.');
  case'nothing':return done('That’s normal.','Plenty of places take weeks. We’ll ask again in two weeks. A short, polite follow-up is fine in the meantime.');
  case'stop':return done('We won’t ask about this one again.','It stays in your tracker. You can turn questions back on in its details.');
  case'Interview':return done('Nice work. They want to meet you.','Say your answers out loud before the day.','<div class="hq-b"><a class="btn" href="#interview">Practice an interview</a></div>');
  case'Offer':return done('You got it. Congratulations.','Check the date they need an answer by, and get the pay and start date in writing.');
  default:{const o=at.next&&App.OPPS.find(x=>x.id===at.next);return done('Thanks for telling us.','A no is hard to read. It’s about one spot, not about you, and your application is already better practice for the next one.',o?`<div class="hq-n"><p class="small">Still open, and it fits what you picked</p><h3><a href="#org-${o.id}">${esc(o.name)}</a></h3><p>${esc(X.when(o))}. ${esc(X.pay(o))}</p><div class="hq-b"><a class="btn" href="#org-${o.id}">See what it needs</a></div></div>`:'<div class="hq-b"><a class="btn" href="#board">See what’s open</a></div>')}
  }}
function paint(focus){const s=$('[data-hq]');if(!s)return;const h=body();s.innerHTML=h?`<section class="wrap hq" aria-label="A question about something you saved"><div class="hq-c">${h}</div></section>`:'';if(focus){const e=$('h2',s)||$('#main h1');e?.focus({preventScroll:true})}}
/* the lists under the card change with each answer, so the tracker redraws around it */
const again=()=>{if(App.cur==='tracker')keep();else if(at)$$(`[data-for="${CSS.escape(at.id)}"]`).forEach(k=>{const on=!!X.statusOf(at.id);k.removeAttribute(on?'data-save':'data-unsave');k.setAttribute(on?'data-unsave':'data-save',at.id)});paint(true);App.snd?.play?.('click2',.4)};
function act(k){
  const id=at?.id,was=id&&store.get('apps',id),a=id&&app(id),put=(p,step)=>{at={...at,step,undo:{...was}};store.set('apps',id,p)};
  if(k==='next'){at=null;return again()}
  if(k==='undo'){store.restore('apps',id,at.undo);at={id,k:at.k,step:'ask'};return again()}
  if(!was)return again();
  if(k==='no'||k==='heard'||k==='back'){at={id,k:at.k,step:k==='back'?'ask':k};return paint(true)}
  const name=a.mine?{}:{name:a.name,url:a.url};
  if(k==='applied')put({...name,status:'Applied',askOn:later(),follow:a.follow&&a.follow>today()?a.follow:later()},k);   // the day they applied is theirs to fill in, we don't guess it
  else if(k==='keep'){const o=App.OPPS.find(x=>x.id===id);put({askOn:later(),...(o&&X.closeOf(o)?{due:X.closeOf(o)}:{})},k)}   // the next round's date, if the board has one
  else if(k==='nothing')put({askOn:later()},k);
  else if(k==='stop')put({noAsk:1},k);
  else if(k==='drop'){at={...at,step:'gone',undo:{...was}};store.remove('apps',id)}
  else{const next=k==='Not this time'&&fit(a.type)?.id;put({status:k,askOn:''},k);at.next=next}
  again()}
document.addEventListener('click',e=>{const q=e.target.closest('[data-hqa]');if(q)return act(q.dataset.hqa);const on=e.target.closest('[data-hqon]');if(on){store.set('apps',on.dataset.hqon,{noAsk:'',askOn:''});at=null;keep();App.toast('We’ll ask about this one again')}});
document.addEventListener('change',e=>{if(e.target.id!=='hq-when'||!at)return;const v=e.target.value;if(v>today()){App.toast('That day hasn’t happened yet');return}store.set('apps',at.id,{applied:v});App.toast(v?'Date saved':'Date cleared');if(App.cur==='tracker'){keep();$('#hq-when')?.focus({preventScroll:true})}});
addEventListener('hashchange',()=>{if(at&&!['no','heard'].includes(at.step)){at=null;paint()}});
for(const v of ['home','tracker']){const was=App.after[v];App.after[v]=(...a)=>{was?.(...a);const L=list();if(at?.step==='ask'&&!L.some(q=>q.id===at.id&&q.k===at.k))at=null;paint()}}
App.heard={n:()=>list().length,paint};if(['home','tracker'].includes(App.cur))paint();
}
