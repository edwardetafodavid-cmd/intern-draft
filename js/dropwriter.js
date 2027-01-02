/* Admin page: write the weekly drop. The server checks that you are an admin; this is only the screen. */
{
const {esc,F,Y,YK,V,store,fmt,days,nextDate,closes,closed}=App,FREE=3,THIN=8;   // FREE matches premium_settings.free_picks
let L=null,W=null,q='',ff='',msg='',busy=false,loading=false;const root=()=>document.getElementById('dw');
const etDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York'}).format(new Date()),add=(s,n)=>new Date(Date.parse(s+'T00:00Z')+n*864e5).toISOString().slice(0,10),monday=()=>{const t=etDay();return add(t,-((new Date(t+'T00:00Z').getUTCDay()+6)%7))};
const opp=id=>App.OPPS.find(o=>o.id===id),fit=(o,f,y)=>o&&(o.fields.includes(f)||o.fields.includes('all'))&&o.years.includes(y);
const open=week=>{const d=L.find(x=>x.week===week);W={week,title:d?.title||'',note:d?.note||'',items:[...d?.items||[]],status:d?.status||'new',dirty:false};msg=''};
const edit=()=>{W.dirty=true;msg=''};
const when=o=>{const n=nextDate(o);return n?`${{close:'Closes',open:'Opens',event:'Starts'}[n.k]} ${fmt(n.d)}${o.src==='est'?' (estimate)':''}`:closed(o)?'Closed':o.roll||'No date'};
const flags=o=>[closed(o)&&'Closed, take it out',!closed(o)&&days(o.checked)<-30&&`Last checked ${fmt(o.checked)}, check the date again`,L.some(d=>d.week===add(W.week,-7)&&d.items.includes(o.id))&&'Also in the week before'].filter(Boolean);
function weeks(){const m=monday(),s=new Set([m,add(m,7),add(m,14),W.week,...L.map(d=>d.week)]);return[...s].sort().reverse().map(w=>{const d=L.find(x=>x.week===w),st=!d?'empty':d.status==='draft'?'draft':w>etDay()?'scheduled':'published';return`<option value="${w}" ${w===W.week?'selected':''}>${w===m?'This week, ':''}${fmt(w)}${w.slice(0,4)!==etDay().slice(0,4)?` ${w.slice(0,4)}`:''} (${st})</option>`}).join('')}
/* nearest deadlines first, then enough of anything open to fill the fields that would look empty */
function suggest(){const from=W.week>etDay()?W.week:etDay(),live=App.OPPS.filter(o=>!o.feed&&!closed(o)&&o.src!=='est'),due=o=>o.dates.find(d=>d.k==='close'&&d.d>=from)?.d||'9999';
  const a=live.filter(o=>due(o)<=add(from,45)).sort((x,y)=>due(x)<due(y)?-1:due(x)>due(y)?1:x.name.localeCompare(y.name)),rest=live.filter(o=>!a.includes(o)&&(due(o)!=='9999'||o.roll||o.dates.some(d=>d.d>=from))).sort((x,y)=>due(x)<due(y)?-1:1);
  for(const f of F)for(const y of YK)for(const o of rest){if(a.filter(x=>fit(x,f.id,y)).length>=THIN)break;if(fit(o,f.id,y)&&!a.includes(o))a.push(o)}
  W.items=a.map(o=>o.id);edit()}
const cover=()=>{const it=W.items.map(opp).filter(o=>o&&!closed(o));return`<div class="dw-cov"><table><caption>How many picks each student would see</caption><thead><tr><th scope="col">Field</th>${YK.map(k=>`<th scope="col">${Y[k].n}</th>`).join('')}</tr></thead><tbody>${F.map(f=>`<tr><th scope="row">${esc(f.name)}</th>${YK.map(k=>{const n=it.filter(o=>fit(o,f.id,k)).length;return`<td class="${n<THIN?'thin':''}">${n}</td>`}).join('')}</tr>`).join('')}</tbody></table><p class="small">The first ${FREE} that fit a student are free. Red means fewer than ${THIN}, so premium would unlock very little.</p></div>`};
const found=()=>{const s=q.trim().toLowerCase(),a=App.OPPS.filter(o=>!o.feed&&!W.items.includes(o.id)&&!closed(o)&&(!ff||o.fields.includes(ff)||o.fields.includes('all'))&&(!s||(o.name+' '+o.type+' '+o.what).toLowerCase().includes(s))).sort((x,y)=>(closes(x)?.d||'9999')<(closes(y)?.d||'9999')?-1:1);
  return a.length?a.map(o=>`<li><div><b>${esc(o.name)}</b><span>${esc(o.type)}. ${esc(when(o))}</span></div><button type="button" class="btn alt sm" data-dw="add" data-id="${esc(o.id)}" aria-label="Add ${esc(o.name)}">Add</button></li>`).join(''):'<li>Nothing left that matches.</li>'};
const picked=()=>W.items.map((id,i)=>{const o=opp(id),n=esc(o?.name||id);return`<li><span class="n">${i+1}</span><div><b>${n}</b><span>${o?`${esc(o.type)}. ${esc(when(o))}`:'No longer on the board, so students won’t see it'}</span>${o?flags(o).map(x=>`<span class="warn">${esc(x)}</span>`).join(''):''}</div><div class="mv"><button type="button" data-dw="up" data-id="${esc(id)}" aria-label="Move ${n} up" ${i?'':'disabled'}>↑</button><button type="button" data-dw="down" data-id="${esc(id)}" aria-label="Move ${n} down" ${i<W.items.length-1?'':'disabled'}>↓</button><button type="button" data-dw="cut" data-id="${esc(id)}" aria-label="Remove ${n}">×</button></div></li>`}).join('');
const state=()=>{const later=W.week>etDay(),live=W.status==='published';return msg||(W.dirty?'You have unsaved changes.':live?later?`Scheduled. Students see it on ${fmt(W.week)}.`:'Published. Students can see it now.':W.status==='draft'?'Draft. Only you can see it.':'Nothing saved for this week yet.')};
function draw(focus){const r=root();if(!r)return;if(!L){r.innerHTML='';return}
  const later=W.week>etDay(),live=W.status==='published';
  r.innerHTML=`<h2>Weekly drop</h2><div class="dw-g"><form id="dw-f" class="form" novalidate><label>Week of<select id="dw-w">${weeks()}</select></label><label>Title<input id="dw-t" maxlength="120" value="${esc(W.title)}" placeholder="Closing soon"></label><label>One line under the title<textarea id="dw-n" maxlength="600" rows="2">${esc(W.note)}</textarea></label></form>${cover()}</div>
  <div class="dw-g"><div><div class="dw-h"><h3>In this drop (${W.items.length})</h3><button type="button" class="btn alt sm" data-dw="suggest">${W.items.length?'Start over with suggestions':'Suggest picks'}</button></div>${W.items.length?`<ol class="dw-l">${picked()}</ol>`:'<p class="tip">Nothing here yet. Press Suggest picks to start with the nearest deadlines, or add listings yourself.</p>'}</div>
  <div><h3>Add from the board</h3><div class="g2" style="margin-top:12px"><label>Search<input id="dw-q" type="search" value="${esc(q)}"></label><label>Field<select id="dw-ff"><option value="">All fields</option>${F.map(f=>`<option value="${f.id}" ${ff===f.id?'selected':''}>${esc(f.name)}</option>`).join('')}</select></label></div><ul class="dw-l" id="dw-a">${found()}</ul></div></div>
  <div class="dw-s"><p id="dw-m" role="status">${esc(state())}</p><div class="row">${live?`<button type="button" class="btn alt sm" data-dw="draft">${later?'Unschedule':'Take it down'}</button>`:'<button type="button" class="btn alt sm" data-dw="draft">Save draft</button>'}<button type="button" class="btn sm" data-dw="publish">${live?'Save changes':later?`Schedule for ${fmt(W.week)}`:'Publish now'}</button></div></div>`;
  if(focus)(r.querySelector(focus)||r.querySelector('[data-dw=suggest]'))?.focus({preventScroll:true})}
const tell=()=>{const m=document.getElementById('dw-m');if(m)m.textContent=state()};
async function load(){if(loading||!store.user)return;loading=true;try{L=await store.rpc('admin_drops');if(!W?.dirty)open(W?.week||monday());draw()}catch{L=null}loading=false}   // not an admin, or not installed: the section stays empty
async function saveDrop(status){
  if(busy)return;const bad=(t,s)=>{msg=t;tell();root().querySelector(s)?.focus()};
  if(W.title.trim().length<3)return bad('Give the drop a title first.','#dw-t');
  if(status==='published'&&!W.items.some(i=>opp(i)&&!closed(opp(i))))return bad('Add at least one open listing first.','[data-dw=suggest]');
  busy=true;root().querySelectorAll('.dw-s button').forEach(b=>b.disabled=true);const snap={...W,items:[...W.items]};
  try{await store.rpc('admin_save_drop',{p_week:snap.week,p_title:snap.title,p_note:snap.note,p_items:snap.items.filter(opp),p_status:status});L=await store.rpc('admin_drops');open(snap.week);App.drop?.stale()}
  catch(e){W.dirty=true;msg=e instanceof TypeError?'No connection, so nothing was saved. Try again.':`That did not save. ${e.message}`}
  busy=false;draw(`[data-dw=${status==='draft'?'draft':'publish'}]`)}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-dw]');if(!b||!W)return;const a=b.dataset.dw,id=b.dataset.id,i=W.items.indexOf(id),I=W.items,sel=(k,x)=>`[data-dw=${k}][data-id="${CSS.escape(x)}"]:not(:disabled)`;
  if(a==='publish')return saveDrop('published');if(a==='draft')return saveDrop('draft');
  if(a==='suggest'){if(I.length&&W.dirty&&!confirm('Replace the picks you have now?'))return;suggest();return draw('[data-dw=suggest]')}
  if(a==='add'){const n=b.closest('li').nextElementSibling?.querySelector('button')?.dataset.id;I.push(id);edit();return draw(n?sel('add',n):'#dw-q')}
  if(a==='cut'){I.splice(i,1);edit();const n=I[i]||I[i-1];return draw(n?sel('cut',n):'')}
  const j=a==='up'?i-1:i+1;[I[i],I[j]]=[I[j],I[i]];edit();draw(root()&&(j===0?sel('down',id):j===I.length-1?sel('up',id):sel(a,id)))});
document.addEventListener('input',e=>{if(!W)return;const t=e.target;if(t.id==='dw-t'){W.title=t.value;edit();tell()}else if(t.id==='dw-n'){W.note=t.value;edit();tell()}else if(t.id==='dw-q'){q=t.value;document.getElementById('dw-a').innerHTML=found()}});
document.addEventListener('change',e=>{if(!W)return;const t=e.target;if(t.id==='dw-ff'){ff=t.value;document.getElementById('dw-a').innerHTML=found()}
  else if(t.id==='dw-w'){if(W.dirty&&!confirm('Leave this week without saving your changes?')){t.value=W.week;return}open(t.value);draw('#dw-w')}});
document.addEventListener('submit',e=>{if(e.target.id==='dw-f')e.preventDefault()});
addEventListener('beforeunload',e=>{if(W?.dirty)e.preventDefault()});
store.on(()=>{if(!store.user&&L){L=W=null;draw()}});   // signed out: forget the draft on this screen
const adm=V.admin;V.admin=()=>{const h=adm(),i=h.indexOf('</section>')+10;return h.slice(0,i)+'<section class="wrap dw" id="dw" aria-label="Weekly drop writer"></section>'+h.slice(i)};
const aft=App.after.admin;App.after.admin=(...a)=>{aft?.(...a);if(L)draw();else load()};
}
