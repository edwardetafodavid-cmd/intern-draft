/* Two small helpers: a four-card walkthrough, and a nudge before something you saved closes. */
{
const {$,esc,store,toast,V}=App,X=App.x,find=id=>App.OPPS.find(o=>o.id===id);
const CARDS=[['Find it.','Look through internships and scholarships. Press Save on the ones you like.',['fox','met','nwm','loc']],['Keep it in albums.','Your saves live in Saved. Sort them, and compare what they pay.',['suli','fox','met','frist']],['Finish your resume.','It opens every internship on the site. You need one to apply anyway.',null],['Bring your friends.','Start a community, text them the link, and go for it together.',null]];
const ART=[null,null,'<div class="t-art t-r"><i></i><i></i><i></i><i></i><i></i></div>','<div class="t-art t-f"><span></span><span></span><span></span></div>'];
const box=document.createElement('dialog');box.id='tour';box.setAttribute('aria-labelledby','t-h');document.body.append(box);let i=0;
const pic=ids=>{const l=ids.map(find).filter(Boolean),m=[...l,...App.OPPS.filter(o=>!o.feed&&!l.includes(o))].slice(0,4);return `<div class="t-art t-p">${m.map(o=>`<img ${X.lg(o,'-s')}>`).join('')}</div>`};
function draw(){const[h,p,ids]=CARDS[i],end=i===CARDS.length-1;box.innerHTML=`${ids?pic(ids):ART[i]}<h2 id="t-h" tabindex="-1">${h}</h2><p>${p}</p><div class="t-d" role="img" aria-label="Card ${i+1} of ${CARDS.length}">${CARDS.map((_,n)=>`<i class="${n===i?'on':''}"></i>`).join('')}</div><div class="row"><button class="btn" data-tn>${end?'Find internships':'Next'}</button><button class="btn alt" data-tx>${end?'Close':'Skip'}</button></div>`;$('h2',box).focus({preventScroll:true})}
const open=()=>{if(document.querySelector('dialog[open]'))return;i=0;box.showModal();draw()};
box.addEventListener('click',e=>{if(e.target.closest('[data-tx]')||e.target===box)box.close();else if(e.target.closest('[data-tn]')){if(++i<CARDS.length)draw();else{box.close();location.hash='board'}}});
box.addEventListener('close',()=>store.set('pref','me',{tour:1}));
document.addEventListener('click',e=>{if(e.target.closest('[data-tour]'))open()});
const once=()=>{if(!store.get('pref','me')?.tour)setTimeout(open,500)};

/* closing soon: only real dates, only things still saved and not sent */
const soon=(n=14)=>store.all('apps').filter(a=>['Saved','Getting ready'].includes(a.status)).map(a=>find(a.id)).filter(o=>o&&o.src!=='est'&&!App.closed(o)).map(o=>({o,c:App.closes(o)})).filter(x=>x.c&&App.days(x.c.d)>=0&&App.days(x.c.d)<=n).sort((a,b)=>a.c.d.localeCompare(b.c.d));
const left=d=>d===0?'closes today':d===1?'closes tomorrow':`closes in ${d} days`;
const strip=()=>{const l=soon();return l.length?`<section class="wrap soon" aria-labelledby="so-h"><h2 id="so-h">Don’t miss ${l.length===1?'this':'these'}.</h2><ul>${l.slice(0,4).map(({o,c})=>`<li><a href="#org-${o.id}"><img class="mini" ${X.lg(o,'-s')} width="44" height="49" loading="lazy"><span><b>${esc(o.name)}</b><br>${left(App.days(c.d)).replace(/^c/,'C')}</span></a></li>`).join('')}</ul><button class="btn alt sm" data-ics>Put the dates on my phone</button></section>`:''};
document.addEventListener('click',e=>{if(e.target.closest('[data-ics]'))App.ics()});
const home=V.home;V.home=()=>home().replace('<div data-hq="home">',()=>strip()+'<div data-hq="home">');
const saved=V.saved;V.saved=x=>x?saved(x):saved(x)+strip();
/* once a day, on the first page they open */
const nudge=()=>{if(!App.cur||!App.OPPS.length)return setTimeout(nudge,200);const l=soon(3),t=X.today?.()||new Date().toDateString(),K='intern-draft-nudge';let was='';try{was=localStorage.getItem(K)}catch{}if(!l.length||was===t)return;try{localStorage.setItem(K,t)}catch{}setTimeout(()=>toast(`${l[0].o.name.replace(/ \(.*/,'')} ${left(App.days(l[0].c.d))}`,['Open it',()=>location.hash='org-'+l[0].o.id]),1500)};nudge();
App.tour={open,once,soon,strip};
}
