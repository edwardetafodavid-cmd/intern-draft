/* The weekly drop: the week's picks for your field and year. A few are free. The server holds back the rest and sends only how many there are. */
{
const {$,esc,F,Y,YK,S,V,store,list,fmt,keep,show,fld}=App;
const LOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3M12 14.500v2"/></svg>';
let D=null,P=null,key='',err='',ask=0;const now=()=>[S.f,S.y,store.user?.id||''].join('|');
const who=()=>`${S.y==='fr'?'freshmen':Y[S.y].n.toLowerCase()+'s'} in ${fld(S.f).name.toLowerCase()}`;
async function load(){const k=now(),n=++ask;try{const [d,p]=await Promise.all([store.rpc('get_drop',{p_field:S.f,p_year:S.y}),store.rpc('get_premium')]);if(n!==ask)return;D=d;P=p;err=''}
  catch(e){if(n!==ask)return;D=P=null;err=e.status===404?'none':'fail'}key=k;if(App.cur==='drop')keep(['drop-year','drop-field'].includes(document.activeElement?.id)?document.activeElement.id:'')}
const locked=d=>{const n=d.locked,joined=App.growth?.joined(),open=P?.sales_open;
  return `<section class="locked" aria-labelledby="lk-h"><div class="ghosts" aria-hidden="true">${Array.from({length:Math.min(n,3)},()=>`<div class="ghost"><i>${LOCK}</i><span></span><span></span></div>`).join('')}</div><div class="lk"><h2 id="lk-h">${n} more ${n===1?'pick':'picks'} for you this week</h2><p>Premium opens the full drop every week, sorted for your field and year.${open?` It’s $${P.price_cents/100} a semester.`:' It isn’t on sale yet.'}</p><p>Every listing in the drop is also on the free board. Premium saves you the searching. It also adds five resume designs and a version for each job.</p><div class="row"><a class="btn" href="#board">Search the free board</a><a class="btn alt" href="#premium">See Free and Premium</a>${joined?'':'<button class="btn alt" id="lk-join">Get the weekly email</button>'}</div></div></section>`};
V.drop=()=>{const fresh=key===now(),d=fresh?D:null,sel=`<div class="swap">${App.x.yearSel('drop-year')}<label>Field<select id="drop-field" data-field>${App.x.fieldOpts()}</select></label></div>`;
  const total=d?d.picks.length+d.locked:0,tag=d?`Week of ${fmt(d.week)}${d.premium?'. Premium is on':''}`:'';
  const body=!store.live?'<p class="tip">The weekly drop needs the live site. <a href="#board">Find internships</a> still works here.</p>':!S.ky||!S.kf?'<p class="tip">Pick your year and field above, and your picks show up here. Not sure yet? <a href="#board">See every internship</a></p>':!fresh?'<p>Loading this week’s picks…</p>':err==='fail'?'<p class="tip">This week’s drop did not load. Check your connection and refresh the page.</p>':!d?'<p class="tip">The first drop is on its way. <a href="#board">Find internships now</a></p>':!total?`<p class="tip">Nothing new for ${esc(who())} this week. <a href="#board">See every internship</a></p>`:
   `<h2>${d.locked?`${d.picks.length} free ${d.picks.length===1?'pick':'picks'}`:`All ${total} ${total===1?'pick':'picks'}`} for ${esc(who())}</h2>${list(d.picks)}${d.locked?locked(d):''}`;
  return `<section class="d-top"><div class="wrap"><div><p class="when" id="d-week">${esc(tag)}</p><h1 tabindex="-1">${esc(d?.title||'The weekly drop')}</h1><p class="lead">${esc(d?.note||'New picks every week, chosen for your field and year.')}</p></div>${sel}</div></section>${App.growth?.strip()||''}<section class="wrap d-list" aria-busy="${store.live&&S.ky&&S.kf&&!fresh}">${body}</section>`};
App.after.drop=()=>{if(store.live&&S.ky&&S.kf&&key!==now())load()};
document.addEventListener('click',e=>{if(!e.target.closest('#lk-join'))return;$('#join').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});$('#join-e').focus({preventScroll:true})});
store.on(()=>{if(App.cur==='drop'&&key&&key!==now())load()});
if(store.live){const a=(p,ref)=>{const x=document.createElement('a');x.href='#drop';x.textContent='Weekly drop';p.insertBefore(x,ref)};a($('.top nav'),null);const n=$('.foot nav');a(n,n.querySelector('a[href="#tracker"]'))}
App.drop={stale(){key=''}};
if(location.hash==='#drop'&&App.cur)show();   // opened straight on this page
}
