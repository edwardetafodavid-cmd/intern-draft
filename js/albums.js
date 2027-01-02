/* Saved albums, a side-by-side look at pay, and albums a friend can open from a link.
   An album is just a name kept on each saved listing (apps[id].albums), so it syncs like everything else. */
(function(root){
/* a rough weekly figure so different kinds of pay can sit side by side. null when the listing doesn't give enough to work it out */
const weekly=(pay,type='')=>{if(/Scholarship|Event/.test(type))return null;const m=/\$(\d[\d,]*(?:\.\d+)?)(?:\s*(?:to|-|–)\s*\$(\d[\d,]*(?:\.\d+)?))?\s*(an hour|hourly|a week|weekly|a month|monthly|a year|yearly)/i.exec(pay||'');if(!m)return null;
  const n=s=>+s.replace(/,/g,''),v=m[2]?(n(m[1])+n(m[2]))/2:n(m[1]),u=m[3].toLowerCase(),k=/hour/.test(u)?40:/week/.test(u)?1:/month/.test(u)?12/52:1/52;return Math.round(v*k)};
/* what the listing asks for. This is not an acceptance rate: almost nobody publishes one */
const asks=o=>{const n=o.need||[];if(!n.length)return null;const p=n.length+n.filter(x=>/letter|essay|portfolio|writing sample|statement|video/i.test(x)&&!/cover letter/i.test(x)).length+(o.gpa?1:0)+(!o.anyYear&&(o.years||[]).length<=2?1:0);return p<=2?['A little',1]:p<=4?['Some',2]:['A lot',3]};
const clean=s=>String(s||'').replace(/[\u0000-\u001f~]/g,' ').replace(/\s+/g,' ').trim().slice(0,30);
const pack=(name,ids)=>'album-'+encodeURIComponent(clean(name))+'~'+ids.slice(0,20).join('.');
const unpack=h=>{const i=h.lastIndexOf('~');let name='';try{name=clean(decodeURIComponent(h.slice(0,i)))}catch{}return{name:name||'Album',ids:i<0?[]:[...new Set(h.slice(i+1).split('.'))].filter(x=>/^[a-z0-9-]{2,80}$/.test(x)).slice(0,20)}};
root.Albums={weekly,asks,clean,pack,unpack};
if(!root.App)return;
const {$,$$,esc,V,store,toast,keep,fmt}=App,X=App.x,find=id=>App.OPPS.find(o=>o.id===id);let cmp=false;
const items=()=>store.all('apps').filter(a=>a.status),inA=(a,n)=>Array.isArray(a.albums)&&a.albums.includes(n),names=()=>[...new Set(items().flatMap(a=>Array.isArray(a.albums)?a.albums:[]))].sort((a,b)=>a.localeCompare(b));
const pics=l=>`<span class="al-p">${l.map(a=>find(a.id)).filter(Boolean).slice(0,4).map(o=>`<img ${X.lg(o,'-s')} loading="lazy">`).join('')}</span>`,cnt=n=>`${n} ${n===1?'internship':'saved'}`;
const tile=(t,l,h)=>`<a class="al" href="${h}">${pics(l)}<b>${esc(t)}</b><span>${l.length} saved</span></a>`;
const row=(o,btns)=>`<li class="sv"><a href="#org-${o.id}" tabindex="-1" aria-hidden="true"><img class="mini big" ${X.lg(o,'-s')} loading="lazy" width="84" height="94"></a><div><h3><a href="#org-${o.id}">${esc(o.name)}</a></h3><p>${esc(X.when?X.when(o):'')}</p>${btns?`<div class="row">${btns}</div>`:''}</div></li>`;
/* best pay first; the ones that don't give a number go last */
function compare(l){const r=l.map(o=>({o,w:weekly(o.pay,o.type),a:asks(o)})).sort((x,y)=>(y.w??-1)-(x.w??-1)),top=Math.max(1,...r.map(x=>x.w||0)),many=r.filter(x=>x.w).length>1;
  return `<ol class="cmp">${r.map(({o,w,a},i)=>`<li><img class="mini big" ${X.lg(o,'-s')} loading="lazy" width="84" height="94"><div><h3><a href="#org-${o.id}">${esc(o.name)}</a></h3><dl><div><dt>${o.type==='Scholarship'?'Award':'Pay'}${many&&!i?' <em>Highest here</em>':''}</dt><dd class="amt">${/^(See |$)/.test(o.pay||'')?'Not listed':esc(o.pay)}</dd>${w?`<dd class="bar"><i style="width:${w/top*100}%"></i></dd><dd class="small">About $${w.toLocaleString('en-US')} a week${/hour/i.test(o.pay)?' at 40 hours':''}, before tax</dd>`:''}</div><div><dt>What you have to prepare</dt><dd>${a?`<b>${a[0]}</b><span class="dots" aria-hidden="true">${[1,2,3].map(n=>`<i class="${n<=a[1]?'on':''}"></i>`).join('')}</span>`:'Not listed'}</dd>${a?`<dd class="small">${esc(o.need.join('. '))}</dd>`:''}</div></dl></div></li>`).join('')}</ol><p class="small">Companies rarely share how many people get in, so we show how much each one asks for. More to prepare can mean fewer people apply.</p>`}
const head=(t,p,x='')=>`<section class="head"><div class="wrap"><h1 tabindex="-1">${t}</h1>${p?`<p class="lead">${p}</p>`:''}${x}</div></section>`;
const tabs=n=>n>1?`<div class="seg al-t" role="group" aria-label="View"><button type="button" data-cmp="" aria-pressed="${!cmp}">List</button><button type="button" data-cmp="1" aria-pressed="${cmp}">Compare</button></div>`:'';
V.saved=raw=>{const all=items(),N=names();let name='';try{name=clean(decodeURIComponent(raw||''))}catch{}
  if(!all.length)return head('Your saved internships.','Press Save on anything you like. It shows up here.','<div class="row" style="margin-top:24px"><a class="btn" href="#board">Find internships</a></div>');
  if(!name)return head('Your saved internships.','Sort them into albums, compare them, and send them to friends.')+`<section class="wrap al-g">${tile('All saved',all,'#saved-All%20saved')}${N.map(n=>tile(n,all.filter(a=>inA(a,n)),'#saved-'+encodeURIComponent(n))).join('')}<button class="al new" data-alnew><span class="al-p" aria-hidden="true">+</span><b>New album</b></button></section>`;
  const every=name==='All saved',l=every?all:all.filter(a=>inA(a,name)),os=l.map(a=>find(a.id)).filter(Boolean),lost=l.filter(a=>!find(a.id));if(!l.length)return V.saved('');
  return head(esc(name),`${l.length} saved. <a href="#saved">All albums</a>`,`<div class="row" style="margin-top:24px">${os.length?`<button class="btn" data-alsend="${esc(name)}">Send to a friend</button>`:''}${tabs(os.length)}</div>`)+`<section class="wrap sv-w">${cmp&&os.length>1?compare(os):`<ul class="svs">${os.map(o=>row(o,`<button class="btn alt sm" data-alb="${o.id}">Albums</button><button class="btn alt sm" data-unsave="${o.id}">Remove</button>`)).join('')}${lost.map(a=>`<li class="sv"><span></span><div><h3>${esc(a.name||'A listing that came down')}</h3><div class="row"><button class="btn alt sm" data-unsave="${esc(a.id)}">Remove</button></div></div></li>`).join('')}</ul>`}</section>`};
/* a friend opened a shared album */
V.album=raw=>{const{name,ids}=unpack(raw||''),os=ids.map(find).filter(Boolean),nw=os.filter(o=>!X.statusOf(o.id)).length;
  if(!os.length)return head('This album is empty now.','The internships in it have closed or come down.','<div class="row" style="margin-top:24px"><a class="btn" href="#board">Find internships</a></div>');
  return head(esc(name),`A friend shared ${os.length===1?'this internship':`these ${os.length}`} with you.`,`<div class="row" style="margin-top:24px">${nw?'<button class="btn" data-alkeep>Save this album</button>':'<a class="btn" href="#saved">You saved these</a>'}${tabs(os.length)}</div>`)+`<section class="wrap sv-w">${cmp&&os.length>1?compare(os):`<ul class="svs">${os.map(o=>row(o)).join('')}</ul>`}</section>`};
/* one small window for picking albums */
const box=document.createElement('dialog');box.id='albox';box.className='sheet-d';box.setAttribute('aria-labelledby','al-h');document.body.append(box);
const put=(id,f)=>{const a=store.get('apps',id);if(a)store.set('apps',id,{albums:f(Array.isArray(a.albums)?a.albums:[]).slice(0,20)})};
function pick(id){const o=store.get('apps',id);if(!o)return;const N=names();
  box.innerHTML=`<form method="dialog"><h2 id="al-h">Add to an album</h2><p>${esc(find(id)?.name||o.name||'')}</p>${N.map((n,i)=>`<label class="task"><input type="checkbox" value="${i}" ${inA(o,n)?'checked':''}><span>${esc(n)}</span></label>`).join('')}<label>New album<input id="al-n" maxlength="30" autocomplete="off" placeholder="Summer 2027"></label><div class="row"><button class="btn">Done</button></div></form>`;
  box.onclose=()=>{if(box.returnValue==='x')return;const on=$$('input[type=checkbox]:checked',box).map(c=>N[+c.value]),nw=clean($('#al-n',box).value);if(nw&&nw!=='All saved'&&!on.includes(nw))on.push(nw);put(id,()=>on);if(App.cur==='saved')keep();if(on.length)toast(`In ${on.at(-1)}`,['Open it',()=>location.hash='saved-'+encodeURIComponent(on.at(-1))])};box.returnValue='';box.showModal()}
function fresh(){const all=items();
  box.innerHTML=`<form method="dialog"><h2 id="al-h">New album</h2><label>Name<input id="al-n" maxlength="30" autocomplete="off" placeholder="Summer 2027"></label><p><b>What goes in it?</b></p><div class="al-l">${all.map((a,i)=>`<label class="task"><input type="checkbox" value="${i}"><span>${esc(find(a.id)?.name||a.name||'Listing')}</span></label>`).join('')}</div><div class="row"><button class="btn">Make album</button><button class="btn alt" value="x" formnovalidate>Cancel</button></div></form>`;
  $('form',box).onsubmit=e=>{if(e.submitter?.value==='x')return;const n=clean($('#al-n',box).value),on=$$('input:checked',box);if(!n||n==='All saved'||!on.length){e.preventDefault();toast(!on.length&&n?'Pick at least one':'Give it a name');(n?$('.al-l input',box):$('#al-n',box)).focus()}};
  box.onclose=()=>{if(box.returnValue==='x')return;const n=clean($('#al-n',box).value),on=$$('input:checked',box);if(!n||!on.length)return;on.forEach(c=>put(all[+c.value].id,l=>[...new Set([...l,n])]));location.hash='saved-'+encodeURIComponent(n)};box.returnValue='x';box.showModal()}
box.addEventListener('cancel',()=>box.returnValue='x');
document.addEventListener('click',e=>{const b=e.target.closest('[data-alb],[data-alnew],[data-alsend],[data-cmp],[data-alkeep]');if(b){const d=b.dataset;
    if('alb' in d)pick(d.alb);else if('alnew' in d)fresh();
    else if('cmp' in d){cmp=!!d.cmp;keep();$(`[data-cmp="${d.cmp}"]`)?.focus({preventScroll:true})}
    else if('alsend' in d){const n=d.alsend,ids=items().filter(a=>n==='All saved'||inA(a,n)).map(a=>a.id).filter(find);App.share.out(n==='All saved'?'My internships':n,'These are the internships I’m going for. Want to do it together?',App.share.HOME+'#'+pack(n==='All saved'?'My internships':n,ids));if(ids.length>20)toast('The first 20 went in the link')}
    else{const{name,ids}=unpack(location.hash.slice(7)),os=ids.map(find).filter(Boolean),nw=os.filter(o=>!X.statusOf(o.id));if(App.gate&&!App.gate.save(null,nw.length))return;nw.forEach(o=>App.setStatus(o.id,'Saved'));os.forEach(o=>put(o.id,l=>[...new Set([...l,name])]));location.hash='saved-'+encodeURIComponent(name);toast('Saved to your albums')}
    return}
  if(App.cur==='saved'&&e.target.closest('[data-unsave]'))setTimeout(()=>{if(App.cur==='saved')keep()})});
App.albums={pick};
})(typeof window==='undefined'?globalThis:window);
