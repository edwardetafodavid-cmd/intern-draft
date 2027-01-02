/* "Did you finish applying?" When someone opens an application from here and comes back a minute or more later, we ask once.
   A yes marks it applied and keeps two times, when it was opened (op) and when they said yes (ok). The leaderboard counts only those.
   No employer tells us who applied, so this is the closest honest check. */
{
const {$,esc,store,closed,toast}=App,X=App.x,KEY='intern-draft-opened',MIN=6e4,SENT=['Applied','Interview','Offer','Not this time'];
const rd=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}},wr=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch{}},me=()=>store.user?.id||'';
const trips=()=>{const u=me(),t=Date.now();return Object.fromEntries(Object.entries(rd()).filter(([,x])=>x&&t-x.at<12096e5&&(!x.u||x.u===u)))};
const find=id=>App.OPPS.find(o=>o.id===id),ready=x=>!!x&&Date.now()-x.at>=MIN,checked=a=>!!(a?.op&&a?.ok),sent=id=>SENT.includes(store.get('apps',id)?.status);
const box=document.createElement('section');box.id='did';box.hidden=true;box.setAttribute('role','status');document.body.append(box);
let id=null,timer;
const shut=()=>{clearTimeout(timer);if(box.hidden)return;box.hidden=true;document.body.classList.remove('nexting')};
/* which listing a link belongs to: the card it sits in, else the page it is on, else the address */
function which(a){const url=a.getAttribute('href'),same=App.OPPS.filter(o=>o.url===url);if(!same.length)return null;
  for(let e=a.parentElement;e&&e.id!=='main'&&same.length>1;e=e.parentElement){const o=same.find(o=>e.id==='app-'+o.id||e.querySelector(`[data-for="${CSS.escape(o.id)}"],[data-save="${CSS.escape(o.id)}"],[data-status="${CSS.escape(o.id)}"]`));if(o)return o}
  return same.find(o=>location.hash==='#org-'+o.id)||same[0]}
function opened(e){const a=e.target.closest?.('a[target="_blank"]');if(!a||e.type==='auxclick'&&e.button!==1)return;const o=which(a);if(!o||closed(o)||['Event','Course'].includes(o.type)||checked(store.get('apps',o.id)))return;
  const t=trips(),was=t[o.id];t[o.id]={at:was&&!was.no?was.at:Date.now(),u:me()};wr(t)}
function check(){if(document.hidden||!box.hidden||!App.OPPS.length)return;const t=trips(),n=Object.keys(t).filter(i=>ready(t[i])&&!t[i].no&&find(i)&&!checked(store.get('apps',i))).sort((a,b)=>t[b].at-t[a].at)[0];if(!n)return;
  clearTimeout(timer);if(document.querySelector('dialog[open]')||document.body.classList.contains('asking')||/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName))return void(timer=setTimeout(check,1500));
  id=n;App.next?.shut();box.innerHTML=`<p><small>Welcome back</small><b>Did you finish applying to ${esc(find(n).name.replace(/ \([^)]*\)$/,''))}?</b></p><div><button class="btn" data-did="y">Yes, I applied</button><button class="btn alt" data-did="n">Not yet</button></div>`;box.hidden=false;document.body.classList.add('nexting')}
const stamp=(i,x)=>store.set('apps',i,{op:x.at,ok:Date.now()});
box.addEventListener('click',e=>{const k=e.target.closest('[data-did]')?.dataset.did;if(!k)return;const t=trips(),x=t[id],i=id;shut();if(!x)return;
  if(k==='n'){t[i]={...x,no:1};wr(t);return X.statusOf(i)?toast('No problem. It’s in your tracker for later'):toast('Want us to remember it for you?',['Save it',()=>{if(App.gate&&!App.gate.save(i))return;App.setStatus(i,'Saved');App.keep();toast('Saved')}])}
  if(!X.statusOf(i)&&App.gate&&!App.gate.save(i))return;   // signed out: sign in first, then we ask again
  if(!sent(i))App.setStatus(i,'Applied');stamp(i,x);delete t[i];wr(t);App.keep();toast('Nice work. Follow-up set for two weeks out');App.groups?.load(true)});
/* marked applied by hand, after opening it from here: that counts too */
let had={};const snap=()=>Object.fromEntries(store.all('apps').map(a=>[a.id,a.status]));had=snap();let who=me();
const look=()=>{const n=snap(),u=me(),t=trips();if(u===who)for(const i in n)if(n[i]!==had[i]&&n[i]==='Applied'&&!checked(store.get('apps',i))&&ready(t[i])){stamp(i,t[i]);delete t[i];wr(t);if(i===id)shut()}had=snap();who=u};
for(const n of ['click','auxclick'])document.addEventListener(n,opened,true);
for(const n of ['click','change'])document.addEventListener(n,()=>setTimeout(look,110));
document.addEventListener('visibilitychange',()=>setTimeout(check,700));addEventListener('focus',()=>setTimeout(check,700));addEventListener('hashchange',shut);
store.on(()=>{if(me()!==who&&!me())shut()});
const first=()=>App.cur&&App.OPPS.length?setTimeout(check,1500):setTimeout(first,300);first();
App.proof={check,checked,get busy(){return !box.hidden}};
}
