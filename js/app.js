{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F=window.FIELDS, Y=window.YEARS, YK=['fr','so','jr','sr'];
const T=window.Tools;
const blank=()=>({name:'',email:'',phone:'',city:'',li:'',port:'',school:'',degree:'',grad:'',gpa:'',course:'',honors:'',skills:'',certs:'',sum:'',more:'',exp:[{}],proj:[{}],lead:[{}]});
const mem={};let disk;try{disk=localStorage;disk.getItem('x')}catch{disk={getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=v},removeItem:k=>{delete mem[k]}}}
const store=window.makeStore({storage:disk,fetch:(...a)=>fetch(...a),config:window.DRAFT_CONFIG||{},locks:navigator.locks});
const UK='intern-draft-ui';let ui={open:matchMedia('(max-width:760px)').matches?-1:0,rid:'',b:{q:'',st:'',type:'',f:'mine',y:'mine',intl:false,saved:false}};
try{const o=JSON.parse(disk.getItem(UK));if(o)ui={...ui,...o,b:{...ui.b,...o.b,q:''}}}catch{}
const save=()=>{try{disk.setItem(UK,JSON.stringify(ui))}catch{}};
/* resumes: several versions, one open at a time. The example is never saved. */
let demoBody=null;
const tidy=b=>{const o={...blank(),...(b&&typeof b==='object'?b:{})};for(const k of ['exp','proj','lead'])o[k]=(Array.isArray(o[k])?o[k]:[]).filter(x=>x&&typeof x==='object');for(const k of ['exp','proj','lead'])if(!o[k].length)o[k]=[{}];return o};
const resumes=()=>store.all('resumes').sort((a,b)=>String(a.title).localeCompare(String(b.title)));
const rid=()=>store.get('resumes',ui.rid)?ui.rid:store.get('resumes','main')?'main':resumes()[0]?.id||'main';
/* A signed-in student's class is locked in once and kept in their account: pref.cls = {y: class when they picked it, ay: the school year they picked it in, g: graduation year, n: times changed in school year c}.
   It moves up by itself each June 1. While it is set, the year menus are replaced by plain text. */
const schoolYear=(d=new Date())=>d.getFullYear()+(d.getMonth()>=5?1:0),cls=()=>{const c=store.get('pref','cls');return c&&YK.includes(c.y)&&Number.isInteger(c.ay)&&Number.isInteger(c.g)?{...c,now:YK[Math.min(3,Math.max(0,YK.indexOf(c.y)+schoolYear()-c.ay))]}:null};
const S={get y(){const k=cls();if(k)return k.now;const y=store.get('pref','me')?.y;return YK.includes(y)?y:'fr'},set y(v){if(!cls())store.set('pref','me',{y:v})},
 get f(){const f=store.get('pref','me')?.f;return F.some(x=>x.id===f)?f:'sport'},set f(v){store.set('pref','me',{f:v})},
 /* false until the person tells us. Until then nothing on the site should say or act like it knows. */
 get ky(){return !!cls()||YK.includes(store.get('pref','me')?.y)},get kf(){const f=store.get('pref','me')?.f;return F.some(x=>x.id===f)},
 get my(){return S.ky?S.y:''},get mf(){return S.kf?S.f:''},
 get r(){return demoBody||tidy(store.get('resumes',rid())?.body)},get l(){return store.get('li','me')||{}},get b(){return ui.b}};
const editR=fn=>{const b=structuredClone(S.r);fn(b);if(demoBody)demoBody=b;else{const id=rid(),o=store.get('resumes',id);store.set('resumes',id,{title:o?.title||'My resume',body:b})}};
const isDone=k=>!!store.get('done',k)?.on,setDone=(k,on)=>store.set('done',k,{on:on?1:0});
const statusOf=id=>store.get('apps',id)?.status||'';
const STATUS=['Saved','Getting ready','Applied','Interview','Offer','Not this time'];
const addDays=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return T.iso(d)};
/* the closing date a listing is known by: the next one, or the last one if it has passed */
const closeOf=o=>{const c=o.dates.filter(d=>d.k==='close').map(d=>d.d).sort(),t=T.iso(new Date());return c.find(d=>d>=t)||c.at(-1)||''};
function setStatus(id,s){const o=store.get('apps',id)||{},p={status:s},t=T.iso(new Date()),f=OPPS.find(x=>x.id===id);
  if(s==='Applied'&&!o.applied){p.applied=t;if(!o.follow)p.follow=addDays(t,14)}
  if(f){p.name=f.name;p.url=f.url;if(!o.due&&closeOf(f))p.due=closeOf(f)}   // listings come down, so keep the name and date with the saved copy
  const due=T.round(o.due||p.due,f&&closeOf(f));if(due&&due<t)p.askOn=addDays(t,14);else if(o.askOn)p.askOn='';store.set('apps',id,p)}
let OPPS=[],loadErr=false;
const fld=id=>F.find(f=>f.id===id)||F[0];
const ext=(u,t,c='')=>`<a href="${esc(u)}" target="_blank" rel="noopener" class="${c}">${t}<span class="hint" style="position:absolute;left:-9999px"> (opens in a new tab)</span></a>`;

/* ---------- icons ---------- */
const P={sport:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.5 5.8c4 3.4 4 9 0 12.4M18.500 5.800c-4 3.400-4 9 0 12.400"/>',
business:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 13h18M12 12v3"/>',
tech:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M9 8l-2.500 2.500L9 13M15 8l2.500 2.500L15 13M8 21h8"/>',
engineering:'<circle cx="12" cy="12" r="3.500"/><path d="M12 2.500v4M12 17.500v4M2.500 12h4M17.500 12h4M5.300 5.300l2.800 2.800M15.900 15.900l2.800 2.800M18.700 5.300l-2.800 2.800M8.100 15.900l-2.800 2.800"/>',
health:'<path d="M12 20.500C5 16 3 12.500 3 9a4.500 4.500 0 0 1 9-1.500A4.500 4.500 0 0 1 21 9c0 3.500-2 7-9 11.500z"/><path d="M7 11.500h3l1.500-2.500 2 5 1.300-2.500H17"/>',
science:'<path d="M9 3h6M10 3v6L4.500 18.500A1.700 1.700 0 0 0 6 21h12a1.700 1.700 0 0 0 1.500-2.500L14 9V3M7.500 15h9"/>',
education:'<path d="M12 6.500C10 4.700 7 4 3 4v14c4 0 7 .7 9 2.500 2-1.800 5-2.500 9-2.500V4c-4 0-7 .7-9 2.500zM12 6.500v14"/>',
media:'<rect x="9" y="2.500" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.500M8.500 21.500h7"/>',
law:'<path d="M3 9l9-5.500L21 9zM5 9v9M10 9v9M14 9v9M19 9v9M3 20.500h18"/>',
ag:'<path d="M12 21.500V11M12 13c0-5-3.500-8-9-8 0 5.500 3.500 8 9 8zM12 11c0-4.500 3-7.500 9-7.500C21 9 17.500 11 12 11z"/>',
hospitality:'<path d="M3 17.500h18M4.500 17.500a7.500 7.500 0 0 1 15 0M12 10V7M10 7h4M5 20.500h14"/>',
arts:'<path d="M20.500 3.500c-5 1.500-9 5.500-11 9.500l2.500 2.500c4-2 7-7 8.500-12zM9.500 13c-3 0-4 2-4 4.500 0 1.500-1 2.500-2.500 3 5 1.500 9-.5 9-5"/>'};
const icon=(id,w=1.8)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[id]||''}</svg>`;

/* ---------- dates ---------- */
const today=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const days=s=>Math.round((pd(s)-today())/864e5);
const fmt=s=>pd(s).toLocaleDateString('en-US',{month:'short',day:'numeric'});
const nextDate=o=>{const up=o.dates.filter(d=>days(d.d)>=0);return up.find(d=>d.k!=='open'&&days(d.d)<=0)||up[0]||null};
const closes=o=>o.dates.find(d=>d.k!=='open'&&days(d.d)>=0)||null;
const closed=o=>!nextDate(o)&&!o.roll&&o.src!=='est';
const passedEst=o=>!nextDate(o)&&!o.roll&&o.src==='est';
const sortKey=o=>{const n=nextDate(o);return n?days(n.d):o.roll?500:passedEst(o)?600:900};
const rel=n=>n===0?'today':n===1?'tomorrow':n<60?`in ${n} days`:`in ${Math.round(n/30)} months`;
const fits=(o,f,y)=>(!f||o.fields.includes(f)||o.fields.includes('all'))&&(!y||o.years.includes(y));
const CIT={us:'US citizens and permanent residents',usc:'US citizens only. Permanent residents cannot apply',auth:'Needs US work authorization. On an F-1 visa, ask your international office about CPT first',open:'Open to international students',check:'Not listed. Ask the contact on their page, or your career center, before you apply'};
const SRC={official:'Date checked on the official page',listed:'Date from a school or third-party listing. Confirm on the official page',est:'Estimate from last cycle. The new date is not posted'};
/* soonest first, but no pile of one kind: two others sit between golf jobs, or between jobs at one employer. Three days or less never moves down */
const kindOf=o=>/\bgolf|turfgrass/i.test(o.name)?'golf':o.feed||o.id,mix=(a,top=60)=>{const left=a.slice(),out=[];while(left.length&&out.length<top){const last=out.slice(-2).map(kindOf),n=closes(left[0]),now=n&&left[0].src!=='est'&&days(n.d)<=3,i=now?0:left.findIndex(o=>!last.includes(kindOf(o)));out.push(left.splice(i<0?0:i,1)[0])}return out.concat(left)};
const matches=(f,y,types)=>OPPS.filter(o=>!o.feed&&!closed(o)&&!(y&&o.anyYear)&&fits(o,f,y)&&(!types||types.includes(o.type))).sort((a,b)=>(a.fields.includes('all')-b.fields.includes('all'))*8+sortKey(a)-sortKey(b));

/* how close a real closing date is: 3 = three days or less, 2 = a week, 1 = two weeks. Estimates never count. */
const heat=d=>d<0||d>14?0:d<=3?3:d<=7?2:1,rushed=(d,s,t='')=>{t=(t.match(/\d[\d:]* ?[AP]M.*/i)||[''])[0];t=t&&', '+t;return d===0?`Last day. Closes today${t}`:d===1?`Last call. Closes tomorrow${t}`:`${d<=3?'Only ':''}${d} days left. Closes ${fmt(s)}`},
  urge=o=>{const n=nextDate(o);return n?.k==='close'&&o.src!=='est'?heat(days(n.d)):0};
const when=o=>{if(urge(o)){const n=nextDate(o);return rushed(days(n.d),n.d,n.t)}const n=nextDate(o),est=o.src==='est'?'about ':'';return n?`${{close:'Closes',open:'Opens',event:'Starts'}[n.k]} ${est}${fmt(n.d)}, ${rel(days(n.d))}`:closed(o)?'Closed. Plan for next cycle':passedEst(o)?'Check if it has opened':o.roll||'Open now'};
const hot=o=>urge(o)?'hot u'+urge(o):'';
const pay=o=>/^See /.test(o.pay)?'Amount is on the page':o.pay;
/* each listing shows the organization's own logo, cut into a material that suits it (dev/logos) */
/* no plate yet, or a job straight from an employer: a card with their name, never someone else's logo */
const brand=o=>o.feed?o.name.split(': ')[0]:o.name.replace(/ \(.*/,''),HUE=[['#3A1A78','#7B2D90'],['#1C0C45','#B0449A'],['#7B2D90','#E2507F'],['#12305E','#3A1A78'],['#5A1D5E','#C23B72'],['#241056','#5B2FA8']];
const nameCard=(o,w='')=>{const W=w?1200:560,H=w?531:627,t=brand(o).split(' ').reduce((a,x)=>{const l=a.length-1;a[l]&&(a[l]+' '+x).length>11?a.push(x):a[l]=(a[l]+' '+x).trim();return a},['']).slice(0,4),z=Math.min(w?120:92,(w?400:470)/(Math.max(...t.map(x=>x.length))*.6)),n=[...brand(o)].reduce((a,c)=>a+c.charCodeAt(0),0),[a,b]=HUE[n%HUE.length],cx=W/2;
  return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/><g fill="#FFF1E4" font-family="Helvetica Neue,Arial,sans-serif" font-weight="700" font-size="${z.toFixed(0)}" text-anchor="middle">${t.map((x,i)=>`<text x="${cx}" y="${(H*(w?.48:.43)+(i-(t.length-1)/2)*z*1.08+z*.35).toFixed(0)}">${esc(x)}</text>`).join('')}</g></svg>`)};
const hasPic=o=>o.feed?!!logoOf(o):!window.PICS||PICS.has(o.id);   // no picture made yet means a name card. The list is js/pics.js
const phone=matchMedia('(max-width:760px)'),logoOf=o=>o.feed?window.LOGOS?.[o.feed==='nsf:reu'?brand(o):o.feed]:'';
/* w: '' normal, '-w' wide, '-m' wide for phones, '-s' small for lists. Phones never load '-w', the heavy one */
const lg=(o,w='')=>{if(w==='-w'&&phone.matches)w='';const c=w==='-w'||w==='-m'?w:'',l=logoOf(o);if(l&&w==='-m')w='-w';return !hasPic(o)?`src="${nameCard(o,c)}" alt=""`:`src="img/${l?'c/'+l:'o/'+esc(o.id)}${w}.webp" data-alt="${nameCard(o,c)}" alt=""`};
document.addEventListener('error',e=>{const t=e.target;if(t.dataset?.alt){t.src=t.dataset.alt;delete t.dataset.alt}},true);
/* dream boards: a field's real organizations and real amounts, pinned together */
const FC={sport:['var(--deep)','var(--foil)'],business:['#0E4A46','#F7D58B'],tech:['#22306B','#A9D3F5'],health:['#0F5B78','#FBD3C4'],engineering:['#A33A12','#FFE2B8'],science:['#3B1B57','#D9C2F5'],education:['#1D4B8F','#CFE0FF'],media:['#1F1B2E','#FF9A6E'],law:['#1B3A2E','#F0D9A6'],ag:['#2F5A1E','#E9E28A'],hospitality:['#7A2B10','#FFD9A0'],arts:['#4A1240','#FFB3D1']};
const same=id=>({'nsbe-s':'nsbe','seo-so':'seo-fy',serc:'scbi',airspace:'scbi'}[id]||id);
const amt=o=>/full tuition/i.test(o.pay)?'Full tuition':(o.pay.match(/(up to |about )?\$[\d,.]+\d( to \$[\d,.]+\d)?( an hour| a week| a month| a year| a term)?/i)||[''])[0].replace(/^./,x=>x.toUpperCase());
const picks=(f,n)=>{const seen=new Set();return OPPS.filter(o=>!o.feed&&!closed(o)&&(o.fields.includes(f)||o.fields.includes('all'))).sort((a,b)=>(a.fields.includes(f)?a.fields.indexOf(f):9)-(b.fields.includes(f)?b.fields.indexOf(f):9)).filter(o=>!seen.has(same(o.id))&&seen.add(same(o.id))).slice(0,n)};
/* live = every picture opens its own listing. Leave it off where the board already sits inside a link. */
const dream=(f,c='',live)=>{const a=picks(f,99),m=a.find(amt),l=a.filter(o=>o!==m).sort((x,y)=>hasPic(y)-hasPic(x)).slice(0,4),[k,t]=FC[f]||FC.sport,nm=o=>esc(o.name.replace(/ \(.*/,'')),pic=(o,i)=>`<img ${lg(o,i?'':phone.matches?'-m':'-w')} loading="lazy">`,cash=m&&`<b>${esc(amt(m))}</b><span>${nm(m)}</span>`;
  return `<div class="dream ${c}${live?' live':''}" style="--k:${k};--t:${t}" ${live?'':'aria-hidden="true"'}>${l.map((o,i)=>live?`<a href="#org-${o.id}" aria-label="${nm(o)}" title="${nm(o)}">${pic(o,i)}</a>`:pic(o,i)).join('')}${m?live?`<a class="cash" href="#org-${m.id}">${cash}</a>`:`<p class="cash">${cash}</p>`:''}</div>`};
const four=(o,c='')=>`<dl class="four ${c}">${T.four(o,T.iso(new Date())).map(([k,v],i)=>`<div><dt>${k}</dt><dd class="${i===2?hot(o)&&'hot':''}${/^Not listed/.test(v)?' ask':''}">${esc(v)}</dd></div>`).join('')}</dl>`;
const letters=o=>/letter|recommend/i.test(o.need.join(' ').replace(/cover letters?/gi,''));
const facts=o=>{const n=nextDate(o),others=o.dates.filter(d=>d!==n&&days(d.d)>=0).map(d=>`${{close:'Closes',open:'Opens',event:'Starts'}[d.k]} ${fmt(d.d)}${d.t?` (${esc(d.t)})`:''}`);
  return `<ul class="facts">${n?.t?`<li><b>${fmt(n.d)}:</b> ${esc(n.t)}</li>`:''}${others.length?`<li><b>Also:</b> ${others.join('. ')}</li>`:''}
  ${o.need.length?`<li><b>Have ready:</b> ${esc(o.need.join('; '))}</li>`:''}${o.gpa?`<li><b>GPA:</b> ${esc(o.gpa)}</li>`:''}<li><b>Citizenship:</b> ${CIT[o.cit]}</li><li><b>Class years:</b> ${o.anyYear?'the posting does not name one':o.years.length===4?'all years':o.years.slice().sort((a,b)=>YK.indexOf(a)-YK.indexOf(b)).map(y=>Y[y].n.toLowerCase()+'s').join(', ').replace('freshmans','freshmen')}</li>
  ${o.note?`<li>${esc(o.note)}</li>`:''}<li class="src">${o.feed==='nsf:reu'?'Read from the National Science Foundation’s award list':o.feed?'Read from the employer’s own job page':SRC[o.src]}, ${fmt(o.checked)}${store.cloud&&!o.feed?` <button class="link" data-report="${o.id}" aria-label="Report a problem with ${esc(o.name)}">Report a problem</button>`:''}</li></ul>`};
const rush=o=>{const c=closes(o);return c&&letters(o)&&days(c.d)<=21&&!closed(o)?`<p><span class="warn">Needs letters soon. Ask today, and pick people who answer quickly.</span></p>`:''};
const acts=(o,go='btn sm',alt='btn alt sm',lab='Go to page')=>{const sv=statusOf(o.id);return ext(o.url,closed(o)?'View page':lab,go)+(sv?`<select data-status="${o.id}" aria-label="Status for ${esc(o.name)}">${STATUS.map(s=>`<option ${s===sv?'selected':''}>${s}</option>`).join('')}</select><button class="${alt}" data-unsave="${o.id}">Remove</button>`:`<button class="${alt}" data-save="${o.id}" aria-label="Save ${esc(o.name)}">Save</button>`)};
function oppRow(o){
  return `<li class="opp" id="opp-${o.id}"><a class="pic" href="#org-${o.id}" tabindex="-1" aria-hidden="true"><img ${lg(o,'-s')} loading="lazy" width="264" height="296"></a><div class="bd"><p class="when ${hot(o)}">${esc(when(o))}</p><h3><a href="#org-${o.id}">${esc(o.name)}</a></h3><p class="meta">${esc(o.type)}</p><p>${esc(o.what)}</p>${four(o)}${window.Quality?.badge(o)||''}${rush(o)}<details><summary>What to have ready</summary>${facts(o)}</details></div><div class="act"><a class="btn sm" href="#org-${o.id}" aria-label="Open ${esc(o.name)}">Open</a>${acts(o).replace(/^<a[\s\S]*?<\/a>/,"")}</div></li>`;
}
/* browse rows: scroll sideways, open one without losing your place */
const plus='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="p" d="M12 5v14M5 12h14"/><path class="k" d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
const tile=o=>`<li class="tile"><a class="open" href="#org-${o.id}"><img ${lg(o)} loading="lazy" width="560" height="627"><span class="tx"><b>${esc(o.name)}</b>${urge(o)?`<span class="${hot(o)}">${esc(when(o))}</span>`:''}${four(o,'sm')}</span></a><button class="keep" ${statusOf(o.id)?'data-unsave':'data-save'}="${o.id}" data-for="${o.id}" aria-label="${statusOf(o.id)?'Remove':'Save'} ${esc(o.name)}">${plus}</button></li>`;
const shelf=(t,sub,a)=>{if(!a.length)return'';return `<section class="shelf"><div class="wrap"><div><h2>${t}</h2>${sub?`<p>${sub}</p>`:''}</div>${a.length>3?`<div class="slide"><button data-slide="-1" aria-label="Scroll back: ${t}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button data-slide="1" aria-label="Scroll forward: ${t}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>`:''}</div><ul class="rail">${a.map(tile).join('')}</ul></section>`};
const bill=(pic,t,l,x='')=>`<section class="bill ${pic.id?'cut':''}">${pic.id?`<a class="bp" href="#org-${pic.id}" tabindex="-1" aria-hidden="true"><img ${lg(pic,'-w')}></a>`:dream(pic,'bp',1)}<div class="wrap"><h1 tabindex="-1">${t}</h1><p class="lead">${l}</p>${x}</div></section>`;
const list=a=>loadErr?'<p class="tip">The opportunity list did not load. Refresh the page to try again.</p>':`<ul class="opps">${a.map(oppRow).join('')}</ul>`;

/* ---------- shared pickers ---------- */
const yearSeg=()=>`<div class="seg" role="group" aria-label="Your year">${YK.map(k=>`<button type="button" data-year="${k}" aria-pressed="${S.my===k}">${Y[k].n}</button>`).join('')}</div>`;
/* "Not sure yet" is a real answer. It stays in every list so a guess never gets locked in. */
const fieldOpts=(n='name')=>`<option value="" ${S.kf?'':'selected'}>Not sure yet</option>${F.map(f=>`<option value="${f.id}" ${f.id===S.mf?'selected':''}>${esc(f[n])}</option>`).join('')}`,yearOpts=()=>`<option value="" ${S.ky?'':'selected'}>Not sure yet</option>${YK.map(k=>`<option value="${k}" ${k===S.my?'selected':''}>${Y[k].n}</option>`).join('')}`;
const yrs=()=>S.y==='fr'?'freshmen':Y[S.y].n.toLowerCase()+'s';
const fieldSel=id=>`<select id="${id}" data-field>${fieldOpts('long')}</select>`;
function draftCard(){
  const f=fld(S.f),y=Y[S.y],n=(store.get('resumes',rid())?.body?.name||'').trim();
  return `<div class="print y-${S.y}">${dream(f.id)}<p class="pn">${esc(n||(S.kf?f.name:'Your name'))}</p>${n||!S.kf?`<p class="pf">${S.kf?esc(f.name):'Your field'}</p>`:''}<p class="pf">${S.ky?y.n:'Your year'}</p></div>`;
}
const yearSel=(id,none=1)=>{const k=cls();return k?`<p class="yl" id="${id}"><span>Year</span><b>${Y[k.now].n}</b><a href="#account">Class of ${k.g}</a></p>`:`<label>Year<select data-yearsel id="${id}">${none?yearOpts():YK.map(k=>`<option value="${k}" ${k===S.y?'selected':''}>${Y[k].n}</option>`).join('')}</select></label>`};
const meLine=()=>{const f=fld(S.f);return !S.ky||!S.kf?'Pick both and you get a target for this summer. Not sure yet is fine too.':`<b>Your target this summer:</b> ${esc(f.summer[S.y])}`};
const did=(s,f=fld(S.f).id,y=S.y)=>s.key.some(k=>isDone(`${f}.${y}.${k}`));
function planState(){const d=steps().filter(s=>did(s)).length,next=steps().findIndex(s=>!did(s));return{d,n:steps().length,next:next<0?steps().length-1:next,all:next<0}}

/* ---------- views ---------- */
const V={};
const hasResume=()=>{const b=store.get('resumes',rid())?.body;return !!(b&&(b.name||b.school||(b.exp||[]).some(x=>x.role||x.bul)))};
const rows=()=>{const f=fld(S.f),y=Y[S.y].n==='Freshman'?'a freshman':`a ${Y[S.y].n.toLowerCase()}`,mf=S.mf,my=S.my,jobs=OPPS.filter(o=>o.feed&&!closed(o)&&fits(o,mf,my)).sort((a,b)=>b.added<a.added?-1:b.added>a.added?1:sortKey(a)-sortKey(b)),live=OPPS.filter(o=>!o.feed&&!closed(o)).sort((a,b)=>sortKey(a)-sortKey(b)),yours=live.filter(o=>fits(o,mf,my)).sort((a,b)=>mf?b.fields.includes(mf)-a.fields.includes(mf):0),mineY=yours.filter(o=>!(my&&o.anyYear));   // yours = their major first, then what is open to every major. Never another major
  const one=a=>a.filter((o,i)=>!o.feed||a.findIndex(x=>x.feed===o.feed)===i).slice(0,14),named=jobs.filter(o=>!o.anyYear);
  if(loadErr)return `<div class="wrap" style="padding-block:60px">${list([])}</div>`;const p=planState(),few=n=>!App.gate||App.gate.ready()?n:6;
  return `${p.d?`<section class="wrap"><div class="resume-plan">${dream(f.id,'',1)}<div><h2>${p.all?'You finished your plan.':'Pick up where you left off.'}</h2><p>${p.all?'All five steps are done. Keep applying.':`Next is step ${p.next+1} of ${p.n}: ${steps()[p.next].t.toLowerCase().replace('linkedin','LinkedIn')}.`}</p><span class="bar"><i style="width:${p.d/p.n*100}%"></i></span>${goBtn()}</div></div></section>`:''}
  ${hasResume()?'':`<section class="wrap"><p class="have"><b>Already have a resume?</b> <span>Upload it and see what to fix.</span> <a class="btn" href="#resume">Upload my resume</a></p></section>`}
  ${shelf(mf?`Closing next in ${f.name.toLowerCase()}`:'Closing soon','',mix(yours.filter(o=>nextDate(o)?.k==='close'&&o.src!=='est')).slice(0,few(12)))}
  ${shelf(mf&&my?`Matched to ${y} in ${f.name.toLowerCase()}`:mf?`Open now in ${f.name.toLowerCase()}`:my?`Open to ${yrs()}`:'Good places to start',mf&&my?'':'<button class="link" data-ask>Pick your year and field</button> to see yours.',mix(matches(mf,my,['Internship','Program','Research','Job','Course','Scholarship'])).slice(0,few(12)))}
  ${shelf('Companies hiring now','From employers’ own job pages.',one(my?named:jobs).slice(0,few(14)))}
  <section class="wrap also"><h2>Looking for something else?</h2><p class="chips"><button data-only="type">Scholarships</button><button data-only="intl">Open to international students</button></p></section>`};
/* new here: point at the one thing to do first. Tapping it slides the two questions up from the bottom */
/* the main button always names the very next step and opens it. Never "build my plan": nobody knew what that meant */
const goBtn=(c='')=>{const p=planState(),s=steps()[p.next],t=`<span>${p.d?'Next':'Start here'}: ${s.b||s.t[0].toLowerCase()+s.t.slice(1)}</span>${c?'<i class="rt"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M6 13l6 6 6-6"/></svg></i>':''}`;
  return p.all?`<a class="btn ${c}" href="#board">Find your internship</a>`:s.hand?`<a class="btn ${c}" href="#plan" data-gostep="${p.next}">${t}</a>`:`<button class="btn ${c}" data-guide="${s.key[0]}">${t}</button>`};
/* signed out: one button, sign up. Signed in: pick a major, then the next step, with the internships under it */
const out=()=>store.cloud&&!store.user;
const heroGo=()=>`<div class="row cues">${out()?'<button class="btn cue" data-signin="#home">Sign up</button>':S.kf?goBtn('cue'):`<button class="btn cue" data-ask><span>Start here: pick your major</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M6 13l6 6 6-6"/></svg></button>`}${out()?'':S.kf&&planState().all?'<a class="btn alt" href="#plan">See all five steps</a>':'<a class="btn alt" href="#board">Find your internship</a>'}</div>`;
const runs=()=>steps().map((s,i)=>`<li><a href="#plan" data-gostep="${i}"><span class="n">${i+1}</span><span><b>${s.t}</b><span>${s.s}</span></span></a></li>`).join(''),runH=()=>S.ky?`Five steps for ${yrs()}.`:'Five steps. That’s the plan.';
V.home=()=>{
  return `<section class="film" id="hero"><div class="stage dark" id="stage"><canvas id="film" aria-hidden="true"></canvas><div id="cardslot">${draftCard()}</div>
  <div class="scene s0"><h1 tabindex="-1">We help you get the internship.</h1><p>Find internships and scholarships for college students. Then get ready to apply, one step at a time.</p><div id="hero-go">${heroGo()}</div></div>
  <div class="scene"><h2>Fix your resume.</h2><p>No resume yet? We build it with you. Have one? We show you what to change.</p><a class="more" href="#resume">Start my resume</a></div>
  <div class="scene"><h2>Fix your LinkedIn.</h2><p>Answer five questions. We write the first draft.</p><a class="more" href="#linkedin">Write my LinkedIn</a></div>
  <div class="scene"><h2>Practice the interview.</h2><p>Real questions, out loud, before it counts.</p><a class="more" href="#interview">Practice now</a></div>
  <div class="scene s4"><h2>Now make it yours.</h2><div class="pick">${cls()?yearSel('home-year'):`<div><label>What year are you?</label>${yearSeg()}</div>`}<label>What’s your field?${fieldSel('home-field')}</label></div><p id="me-line">${meLine()}</p><div class="row" id="s4-go">${goBtn()}</div></div>
  </div></section>
  <section class="wall" id="wall" aria-label="Places you could go"></section>
  <div data-hq="home"></div>
  <div id="rows">${rows()}</div>
  ${App.share?.card()||''}
  <section class="path"><div class="wrap"><div class="stick"><h2 id="run-h">${runH()}</h2><p class="lead">Start with the first one. It takes a few minutes.</p><button class="btn alt sm" data-tour style="margin-top:18px">How the site works</button><div id="path-pic">${dream(S.f,'',1)}</div></div><ol class="run">${runs()}</ol></div></section>
  ${App.growth?.strip()||''}
  <section class="band"><div class="wrap"><h2>Find your field.</h2><p class="chips">${F.map(f=>`<a href="#field-${f.id}">${f.name}</a>`).join('')}</p></div></section>
  <section class="band story"><div class="wrap"><h2>Nobody should miss out because they heard too late.</h2><p>That’s why we built this. One UMES student’s checklist became a place for every student to find the opportunity and be ready for it.</p><p><a href="#about">What we’re about</a></p></div></section>`;
};
const posters=()=>`<div class="posters">${F.map(f=>`<a href="#field-${f.id}">${dream(f.id)}<span style="--k:${FC[f.id][0]};--t:${FC[f.id][1]}">${f.name}<small><b>${openIn(f.id)} open now</b>${f.roles.slice(0,3).join(', ')}</small></span></a>`).join('')}</div>`;
const openIn=id=>OPPS.filter(o=>!closed(o)&&o.type!=='Event'&&o.fields.includes(id)).length;

/* Everything a student can do, by part. PLAN below picks the five that count; the rest are optional extras.
   Saved work is keyed part.taskNumber, so add new tasks at the end of a list and never reorder. */
const PARTS=[
 {id:'lane',t:'Pick a lane',s:'Choose two roles to try, not one job for life.',w:'You can write a better resume when you know who will read it.',
  tasks:f=>[`<b>Choose two roles</b> from this list to try first: ${f.roles.join(', ')}.`,`<b>Read five job posts</b> for those roles. Add every skill that shows up twice to your skill tracker.`,`<b>Ask one person</b> who does it what a normal Tuesday looks like.`]},
 {id:'resume',t:'Build the resume',s:'One page, in the order your field expects.',w:'Most of your applications will start here.',go:['#resume','Upload my resume or start one'],
  tasks:(f)=>[`<b>Fill in the builder.</b> It is already set to the ${f.name.toLowerCase()} section order.`,`<b>Rewrite three bullets</b> as action, what you did, and a number.`,`<b>Get it read</b> by your career center and one person in the field.`],tip:f=>f.resume[0]},
 {id:'linkedin',t:'Fix your LinkedIn',s:'A headline that says where you are going.',w:'People look you up after they read your resume. The two should match.',go:['#linkedin','Open the LinkedIn writer'],
  tasks:f=>[`<b>Paste in a new headline and About section.</b> The writer drafts both.`,`<b>Add these keywords</b> where they are true for you: ${f.kw.join(', ')}.`,`<b>Connect with 20 people you already know:</b> classmates, professors, bosses, coaches.`]},
 {id:'proof',t:'Make some proof',s:'One finished thing beats ten claims.',w:'This is how you beat “needs experience” without having had an internship.',go:['#skills','Track my skills'],
  tasks:f=>f.proof.map(p=>`<b>${p[0]}</b> (${p[2]}). ${p[1]}`),extra:f=>`<div><h3>Learn it</h3><ul>${f.learn.map(l=>`<li>${ext(l[1],esc(l[0]))}</li>`).join('')}</ul></div>`},
 {id:'people',t:'Meet people',s:'Three short conversations a month.',w:'Advice comes first. Referrals come from people who already know you.',
  tasks:f=>[`<b>List ten people.</b> Start with ${f.people}.`,`<b>Send three messages this week</b> using the note below.`,`<b>Say thank you the same day,</b> then send one update a month later.`],
  extra:(f,y)=>`<div class="out"><h3>Message to someone in the field</h3><pre id="note-1">Hi [Name], I'm a ${Y[y].n.toLowerCase()} studying [major] at [school]. I saw you work in [their role], and I'm exploring ${f.long.toLowerCase()}. Would you have 15 minutes in the next two weeks to tell me how you got started? I'm happy to work around your schedule.</pre><div><button class="btn sm" data-copy="note-1">Copy message</button></div></div>`},
 {id:'apply',t:'Apply on purpose',s:'Matches for your year, with what each one needs.',w:'Aim for a steady few each week, matched to the post.',go:['#tracker','Open my tracker'],
  tasks:f=>[`<b>Save five from your matches</b> and note what each one needs.`,`<b>Ask for letters three to four weeks early.</b> Send your resume and the deadline with the request.`,`<b>Match your top bullets</b> to the words in each post, then apply.`,`<b>Apply to one</b> of the five you saved, then mark it Applied in your tracker.`],
  tip:f=>f.when,extra:(f,y)=>`<div><h3>Your matches</h3>${(m=>(m.length<3?`<p>Few national programs in this field take ${Y[y].n==='Freshman'?'freshmen':Y[y].n.toLowerCase()+'s'}, so go local too. A good target: ${f.summer[y].charAt(0).toLowerCase()+f.summer[y].slice(1)}</p>`:'')+(m.length?list(m):''))(matches(f.id,y,['Internship','Program','Research','Job','Course']).slice(0,4))}<p style="margin-top:16px"><a class="btn sm" href="#board">See all of them</a></p></div>`},
 {id:'money',t:'Find the money',s:'Scholarships get their own step.',w:'A funded semester can be worth as much as a summer job.',
  tasks:()=>[`<b>File your FAFSA</b> if you are eligible. Many awards check it.`,`<b>Write one strong essay</b> about where you come from and what you are building. Reuse it with edits.`,`<b>Ask two offices:</b> financial aid and your department. Small local awards often get few applicants.`,`<b>Never pay to apply for a scholarship.</b> If one asks for a fee or your bank login, walk away.`],
  extra:(f,y)=>`<div><h3>Scholarships you match</h3>${list(matches(f.id,y,['Scholarship']).slice(0,4))}</div>`},
 {id:'win',t:'Interview and win',s:'Five stories, practiced out loud.',w:'Interviewers want examples. Prepare them before you get the call.',go:['#interview','Practice interviews'],
  tasks:f=>[`<b>Write five stories:</b> a team, a conflict, a failure, a time you led, a win. For each: situation, task, action, result.`,`<b>Answer these out loud:</b> ${f.qs.map(q=>`“${q}”`).join(' ')}`,`<b>Bring three questions,</b> such as “What did your best intern do differently?”`,`<b>When you get there,</b> meet one new person a week and write down your wins every Friday.`]}
];
const part=id=>PARTS.find(p=>p.id===id),taskText=(k,f,y)=>{const[p,j]=k.split('.');return part(p).tasks(f,y)[+j]};
/* The plan. key = the task that finishes the step (any one of them). more = extras tucked under it. */
const ST={
 save:{t:'Save five you like',b:'save five internships',s:'Just look around. No applying yet.',key:['apply.0'],more:['lane.0','lane.1','lane.2'],show:'apply'},
 resume:{t:'Build your resume',s:'No resume yet? Answer short questions and we build it. It unlocks every internship.',key:['resume.0'],more:['resume.1','resume.2'],tip:'resume'},
 linkedin:{t:'Set up your LinkedIn',s:'Answer five questions. We write the first draft.',key:['linkedin.0'],more:['linkedin.1','linkedin.2']},
 proof:{t:'Do one thing you can show',s:'A small project or a few shifts. Pick one of three.',key:['proof.0','proof.1','proof.2'],show:'proof',hand:1},
 people:{t:'Talk to people who do this job',s:'Send three short messages. We wrote one for you.',key:['people.1'],more:['people.0','people.2'],show:'people',hand:1},
 win:{t:'Practice your interview',s:'Say your answers out loud before they call.',key:['win.1'],more:['win.0','win.2']},
 apply:{t:'Send your first application',s:'Pick one you saved and go for it.',key:['apply.3'],more:['apply.2','apply.1'],tip:'apply'}};
/* Each class gets its own five. Freshmen try things and meet people, sophomores go for a first role, juniors apply early, seniors go for the job */
const PLAN={
 fr:[ST.save,{...ST.resume,t:'Build your first resume',s:'Classes, clubs and any job count. It unlocks every internship.'},ST.people,ST.proof,{...ST.apply,t:'Apply to one that takes freshmen',s:'Pick one you saved, or a job on campus.'}],
 so:[ST.save,ST.resume,ST.linkedin,ST.proof,ST.apply],
 jr:[{...ST.save,s:'Start with the ones closing soon.'},ST.resume,{...ST.apply,s:'Do it now. This is the summer that can turn into a job.'},{...ST.linkedin,s:'Employers look you up after you apply. We write the first draft.'},ST.win],
 sr:[{...ST.save,t:'Save five you’d say yes to',b:'save five you’d say yes to',s:'Internships that take seniors, plus full-time jobs. Add those in your tracker.'},{...ST.resume,t:'Get your resume job-ready',s:'Upload it and see what to fix. It unlocks every internship.'},ST.linkedin,{...ST.people,t:'Message people where you want to work',s:'Three short messages. We wrote one for you.'},{...ST.apply,t:'Apply for your first full-time job',s:'Pick one you saved and send it.'}]};
const steps=()=>PLAN[S.ky?S.y:'so'];
const EXTRAS=[['people','Meet people in your field'],['linkedin','Set up your LinkedIn'],['proof','Make something you can show'],['money','Find money for school'],['win','Practice for interviews']],extras=()=>EXTRAS.filter(([id])=>!steps().some(s=>s.key[0].startsWith(id+'.')));
const tid=(f,y,s,i)=>`${f}.${y}.${s}.${i}`;
/* the nearest one that fits, still open for at least two more days, that they have not saved already */
const applyTo=()=>{const a=matches(S.mf,S.my,['Internship','Program','Research','Job']).filter(o=>!statusOf(o.id)&&(!closes(o)||days(closes(o).d)>=2)&&nextDate(o)?.k!=='open');return a.find(o=>closes(o)&&o.src!=='est'&&!o.fields.includes('all'))||a.find(o=>closes(o))||a[0]};
V.plan=()=>{
  const f=fld(S.f),y=S.y,row=k=>{const[p,j]=k.split('.');return App.guide.row(f,y,p,j,taskText(k,f,y))};
  App.guide.sync();return `${bill(f.id,S.kf?`Your ${esc(f.name.toLowerCase())} plan`:'Your plan',S.ky&&S.kf?`<b>${Y[y].n} goal:</b> ${Y[y].line}`:'Five steps to your next internship. Pick your year and field to make it yours.',`<div class="swap">${yearSel('plan-year')}<label>Field${fieldSel('plan-field')}</label></div><div class="pgs"><div id="ptext"></div><div class="bar"><i id="pbar"></i></div></div>`)}
  <section class="wrap now"><div class="do" id="pdo"></div>${(o=>o?`<div class="ap"><h2>A good match for you</h2><a href="#org-${o.id}" tabindex="-1" aria-hidden="true"><img class="mini big" ${lg(o,'-s')} width="84" height="94"></a><h3><a href="#org-${o.id}">${esc(o.name)}</a></h3>${four(o)}<div class="row"><a class="btn" href="#org-${o.id}">See what it needs</a><button class="btn alt" data-save="${o.id}">Save it</button></div></div>`:`<div class="ap"><h2>A good match for you</h2><p>Nothing new matches today. Try every field.</p><div class="row"><a class="btn" href="#board">Find internships</a></div></div>`)(applyTo())}</section>
  <section class="wrap steps"><h2>Your five steps</h2>${steps().map((s,i)=>`<details class="step" data-step="${i}" ${ui.open===i?'open':''}><summary><span class="n">${i+1}</span><span class="t">${s.t}<span class="w">${s.s}</span></span><span class="c"></span></summary><div class="in"><div>${s.key.map(row).join('')}</div>${s.show?part(s.show).extra(f,y):''}${s.more?`<details class="xt"><summary>Want to do more?</summary><div>${s.more.map(row).join('')}</div>${s.tip?`<p class="tip">${esc(part(s.tip).tip(f))}</p>`:''}</details>`:''}</div></details>`).join('')}
  <h2 class="xh">Extras, when you have time</h2>${extras().map(([id,n])=>{const p=part(id);return `<details class="xt"><summary>${n}</summary><div>${p.tasks(f,y).map((x,j)=>App.guide.row(f,y,id,j,x)).join('')}</div>${p.extra?p.extra(f,y):''}</details>`}).join('')}
  <p style="margin-top:28px"><a href="#field-${f.id}">Read more about ${esc(f.name.toLowerCase())}</a></p></section>`;
};
function progress(){
  const nx=planState();  $$('.step').forEach(el=>{const on=did(steps()[el.dataset.step]);el.classList.toggle('done',on);el.classList.toggle('cur',!nx.all&&+el.dataset.step===nx.next);$('.c',el).textContent=!on?'':steps()[el.dataset.step].key[0]==='resume.0'&&App.guide.weak().length?'To fix':'Done'});
  if($('#pbar')){const p=planState();$('#pbar').style.width=(p.d/p.n*100)+'%';$('#ptext').textContent=p.all?'All five steps done':p.d?`${p.d} of ${p.n} steps done`:'Start with step 1'}
}
V.fields=()=>`<section class="band"><div class="wrap"><h1 tabindex="-1">Find your field.</h1><p class="lead">What employers look for, how to write it on a resume, what to build, and when to apply. Not sure of your major yet? Read two and compare.</p>${posters()}</div></section><section class="band tint"><div class="wrap"><h2>Which one covers my major?</h2><div class="majors">${F.map(f=>`<div><h3><a href="#field-${f.id}">${f.long}</a></h3><p>${f.majors}</p></div>`).join('')}</div></div></section>`;
V.field=id=>{const f=fld(id);
  const m=OPPS.filter(o=>!closed(o)&&o.fields.includes(f.id)).sort((a,b)=>sortKey(a)-sortKey(b)).slice(0,5);
  return `${bill(f.id,f.long,f.wants,`<p class="small"><b>Majors:</b> ${f.majors}</p><div class="row"><button class="btn" data-useplan="${f.id}">Make this my plan</button><button class="btn alt" data-fopen="${f.id}">See all ${openIn(f.id)} open now</button></div>`)}
  <section class="band"><div class="wrap two"><div><h3>Where you could start</h3><ul>${f.roles.map(r=>`<li>${r}</li>`).join('')}</ul></div><div><h3>When hiring happens</h3><p>${f.when}</p></div></div><div class="wrap"><div class="sum">${YK.map(k=>`<div><b>${Y[k].n} summer</b>${f.summer[k]}</div>`).join('')}</div></div></section>
  <section class="band tint"><div class="wrap two"><div><h2>On your resume</h2><ul style="margin-top:18px">${f.resume.map(r=>`<li>${r}</li>`).join('')}</ul><p style="margin-top:16px"><b>Skills to include if they are true:</b> ${f.skills.join(', ')}.</p></div><div><h3>Rewrite it like this</h3><div class="swapb"><p class="bad">${f.weak}</p><p class="good">${f.strong}</p></div><p class="small mute" style="margin-top:8px">Sample numbers. Use your own real ones.</p><div style="margin-top:18px"><button class="btn sm" data-use="${f.id}" data-to="#resume">Build a ${f.name.toLowerCase()} resume</button></div></div></div></section>
  <section class="band"><div class="wrap two"><div><h2>On LinkedIn</h2><p style="margin-top:18px"><b>Words recruiters may search:</b> ${f.kw.join(', ')}.</p><p style="margin-top:12px"><b>A first post to try:</b> ${f.post}</p><div style="margin-top:18px"><button class="btn sm" data-use="${f.id}" data-to="#linkedin">Write my LinkedIn</button></div></div><div><h2>Grow outside class</h2><ul style="margin-top:18px">${f.proof.map(p=>`<li><b>${p[0]}</b> (${p[2]}). ${p[1]}</li>`).join('')}</ul><p style="margin-top:14px"><b>Useful links:</b> ${f.learn.map(l=>ext(l[1],esc(l[0]))).join('; ')}.</p></div></div></section>
  <section class="band tint"><div class="wrap"><h2>Practice these questions</h2><ul style="margin-top:18px;font-size:19px">${f.qs.map(q=>`<li>${q}</li>`).join('')}</ul></div></section>
  <section class="band"><div class="wrap"><h2>Next dates in ${f.name.toLowerCase()}</h2>${list(m)}</div></section>`};
document.addEventListener('click',e=>{const k=e.target.closest('[data-fopen]')?.dataset.fopen;if(!k)return;Object.assign(ui.b,{q:'',st:'',type:'',f:k,y:'',intl:false,saved:false,paid:false});save();location.hash='board'});
document.addEventListener('click',e=>{const k=e.target.closest('[data-only]')?.dataset.only;if(!k)return;Object.assign(ui.b,{q:'',st:'',type:k==='type'?'Scholarship':'',intl:k==='intl',saved:false,paid:false});save();location.hash='board'});
/* where: their school's state first, then every state with something open */
const homeSt=()=>App.campus?.mine()?.st||'';
const whereOpts=()=>{const n={};for(const o of OPPS)if(!closed(o))for(const k of Place.states(o))n[k]=(n[k]||0)+1;const h=homeSt(),op=k=>`<option value="${k}" ${S.b.st===k?'selected':''}>${Place.N[k]}${n[k]?` (${n[k]})`:''}</option>`;
  return `<option value="">Anywhere</option>${h?`<optgroup label="Near my school">${op(h)}</optgroup>`:''}<option value="remote" ${S.b.st==='remote'?'selected':''}>Remote</option><optgroup label="States">${Object.keys(Place.N).filter(k=>k!==h&&(n[k]||S.b.st===k)).sort((a,b)=>Place.N[a].localeCompare(Place.N[b])).map(op).join('')}</optgroup>`};
V.board=()=>`${(o=>{return bill(o||S.f,'Find your next opportunity.','Internships, programs and scholarships. The ones closing soon come first.',o?`<div class="next"><p class="when ${hot(o)}">${esc(when(o))}</p><h2>${esc(o.name)}</h2><div class="row"><a class="btn" href="#org-${o.id}">See what it needs</a></div></div>`:'')})(matches(S.mf,S.my).find(o=>nextDate(o)?.k==='close'&&o.src!=='est'))}<section class="find"><div class="wrap">
 <div class="filters"><label>Search<input id="b-q" type="search" placeholder="NASA, nursing, ${esc(Place.N[homeSt()]||'Maryland')}" value="${esc(S.b.q)}"></label><label>Where<select id="b-st">${whereOpts()}</select></label><label>Type<select id="b-type"><option value="">Everything</option>${['Internship','Research','Program','Scholarship','Course','Job','Event'].map(t=>`<option ${S.b.type===t?'selected':''}>${t}</option>`).join('')}</select></label><label>Field<select id="b-f"><option value="mine" ${S.b.f==='mine'?'selected':''}>${S.kf?`My field: ${fld(S.f).name}`:'My field: not sure yet'}</option><option value="" ${S.b.f===''?'selected':''}>All fields</option>${F.map(f=>`<option value="${f.id}" ${S.b.f===f.id?'selected':''}>${f.name}</option>`).join('')}</select></label><label>Year<select id="b-y"><option value="mine" ${S.b.y==='mine'?'selected':''}>${S.ky?`My year: ${Y[S.y].n}`:'My year: not sure yet'}</option><option value="" ${S.b.y===''?'selected':''}>All years</option>${YK.map(k=>`<option value="${k}" ${S.b.y===k?'selected':''}>${Y[k].n}</option>`).join('')}</select></label></div>
 <div class="checks"><label><input type="checkbox" id="b-intl" ${S.b.intl?'checked':''}>I’m an international student</label><label><input type="checkbox" id="b-saved" ${S.b.saved?'checked':''}>Only my saved list</label><label><input type="checkbox" id="b-paid" ${S.b.paid?'checked':''}>Only listings that show pay</label></div></div></section>
 <section class="wrap" style="padding-block:28px 90px"><div class="row" style="justify-content:space-between"><p id="b-count" aria-live="polite" style="font-weight:700"></p><a class="btn alt sm" href="#school">Jobs at my school</a><a class="btn alt sm" href="#saved">See my saved</a><button class="btn alt sm" id="b-ics">Add saved dates to my calendar</button></div><div id="b-list"></div></section>`;
/* few or none in that state: say so, and open it up one tap at a time */
const thin=(st,n,f)=>`<div class="tip" style="margin-top:20px"><p><b>${n?`Only ${n}`:'Nothing'} in ${esc(Place.N[st])} with these filters.</b> Scholarships and many national programs aren’t tied to one place.</p><div class="row" style="margin-top:12px">${f?`<button class="btn sm" data-wide="f">Every field in ${esc(Place.N[st])}</button>`:''}<button class="btn alt sm" data-wide="st">Look anywhere</button>${App.campus?.mine()?'':'<a class="btn alt sm" href="#school">Jobs at my school</a>'}</div></div>`;
document.addEventListener('click',e=>{const w=e.target.closest('[data-wide]')?.dataset.wide;if(!w)return;S.b[w]='';const i=$('#b-'+w);if(i)i.value='';save();drawBoard()});
function drawBoard(){
  const b=S.b,q=b.q.trim().toLowerCase(),f=b.f==='mine'?S.mf:b.f,y=b.y==='mine'?S.my:b.y;
  const a=OPPS.filter(o=>b.saved?statusOf(o.id):fits(o,f,y)).filter(o=>(!b.type||o.type===b.type)&&(!b.intl||!/^usc?$/.test(o.cit))&&(!q||[o.name,o.type,o.what,o.pay,o.note,Place.words(o),...o.fields.map(x=>x==='all'?'':fld(x).long)].join(' ').toLowerCase().includes(q))).filter(o=>!b.paid||Quality.paid(o)).filter(o=>!b.st||(b.st==='remote'?Place.remote(o):(s=>s.includes(b.st)||s.some(k=>Place.near(b.st).includes(k)))(Place.states(o)))).sort((x,z)=>sortKey(x)-sortKey(z)||Quality.score(z)-Quality.score(x));
  const st=b.st&&b.st!=='remote'?b.st:'',here=o=>!st||Place.states(o).includes(st),aOpen=a.filter(o=>!closed(o)),all=aOpen.filter(here),by=aOpen.filter(o=>!here(o)),old=a.filter(o=>closed(o)&&here(o)),split=y&&!b.saved,live0=mix(split?all.filter(o=>!o.anyYear):all),blank0=mix(split?all.filter(o=>o.anyYear):[]),cut=(l,n)=>App.gate&&!b.saved?App.gate.cut(l,n):l,live=cut(live0),blank=cut(blank0,0),shut=live0.length+blank0.length-live.length-blank.length,yn=y&&(y==='fr'?'freshmen':Y[y].n.toLowerCase()+'s');
  $('#b-count').textContent=`${live0.length} ${split?`for ${yn}`:'to act on'}${blank0.length?`, ${blank0.length} with no year listed`:''}${old.length?`, ${old.length} to plan for next cycle`:''}${b.intl?'. Citizens-only listings are hidden. On an F-1 visa, ask your international office about CPT first':''}`;
  const bye=by.length?cut(by,Math.max(0,25-live.length)).slice(0,12):[],inSt=st?` in ${Place.N[st]}`:'';if(st)$('#b-count').textContent=$('#b-count').textContent.replace(/^(\d+)( for \w+)?( to act on)?/,`$1$2${inSt}`);
  const key=[b.st,b.q,b.type,b.f,b.y,S.f,S.y,b.intl,b.saved,b.paid].join('|');if(drawBoard.key!==key){drawBoard.key=key;drawBoard.max=phone.matches?15:40;drawBoard.un=phone.matches?5:10}const max=drawBoard.max,un=drawBoard.un;
  const ny=b.y==='mine'&&!S.my,nf=b.f==='mine'&&!S.mf,pick=!b.saved&&!loadErr&&(ny||nf)?`<p class="pickbar"><span><b>Pick your ${ny&&nf?'year and major':ny?'year':'major'}</b> to see what fits you.</span><button class="btn sm" data-ask>Pick now</button></p>`:'';
  $('#b-list').innerHTML=pick+(loadErr?list([]):a.length?'<p class="who">Something says “Not listed”? Ask the contact on their page, or your career center.</p>'+(st&&live0.length+blank0.length<3?thin(st,live0.length+blank0.length,f):'')+list(live.slice(0,max))+(live.length>max?`<p style="margin-top:28px"><button class="btn" data-more="${max}">Show more (${live.length-max} left)</button></p>`:'')+(shut?App.gate.card(shut):'')+(blank.length?`<section id="b-blank"><h2 style="margin-top:56px">Year not listed, check first</h2><p>These postings don’t say which class years they take, so we don’t count them as matches. Read the posting before you apply.</p>${list(blank.slice(0,un))}${blank.length>un?`<p style="margin-top:28px"><button class="btn alt" data-moreun="${un}">Show more (${blank.length-un} left)</button></p>`:''}</section>`:'')+(bye.length?`<section id="b-by"><h2 style="margin-top:56px">Close by</h2><p>In ${esc(Place.say([...new Set(by.flatMap(o=>Place.states(o)))].filter(k=>Place.near(st).includes(k))))}.</p>${list(bye)}</section>`:'')+(old.length?`<h2 style="margin-top:56px">Closed for now</h2><p>Set a reminder. These come back every year or close to it.</p>${list(old)}`:''):`<div class="tip" style="margin-top:20px">${b.saved?'Nothing saved yet. Untick “Only my saved list”, then press Save on anything you like.':'No matches with these filters. Try “All years” or “All fields”.'}</div>`);
}

const where=()=>!store.cloud?'What you type stays in this browser. Download a backup from the Account page before you clear your browser data.':store.user?'Your work is saved to your account and on this device.':'Your work is saved on this device. Sign in to keep it on your other devices too.';
/* ---------- resume ---------- */
const lines=s=>String(s||'').split('\n').map(x=>x.replace(/^[\s•\-–*]+/,'').trim()).filter(Boolean);
const SECN=f=>({edu:'Education',cert:'Certifications and licenses',exp:f.labels.exp,proj:f.labels.proj,lead:'Leadership and activities',skill:'Skills'});
function model(){ /* one structure feeds preview, PDF, Word and copy */
  const r=S.r,f=fld(S.f),n=SECN(f),out=[],pl=x=>App.tight?{b:[x.place,x.dates].filter(Boolean).join('  |  '),c:''}:{b:x.dates,c:x.place};   // tight: the city shares a line with the dates
  const join=(...a)=>a.filter(Boolean).join(', ');
  if(String(r.sum||'').trim())out.push({h:'Summary',it:[{p:r.sum.trim().replace(/\s+/g,' ')}]});
  for(const k of f.sec){let it=[];
    if(k==='edu'&&(r.school||r.degree))it=[{a:r.school||r.degree,b:r.grad,c:join(r.school?r.degree:'',r.gpa&&`GPA ${r.gpa}`),l:[r.honors&&`Honors: ${r.honors}`,r.course&&`Relevant coursework: ${r.course}`,...lines(r.more)].filter(Boolean)}];
    if(k==='exp'||k==='lead')it=(r[k]||[]).filter(x=>x.role||x.org||x.bul).map(x=>({a:join(x.role,x.org),...pl(x),l:lines(x.bul)}));
    if(k==='proj')it=(r.proj||[]).filter(x=>x.role||x.bul).map(x=>({a:join(x.role,x.org),...pl(x),l:lines(x.bul)}));
    if(k==='skill'&&r.skills)it=[{p:r.skills}];
    if(k==='cert'&&r.certs)it=[{p:r.certs}];
    if(it.length)out.push({h:n[k],it});}
  if(r.certs&&!f.sec.includes('cert'))out.push({h:n.cert,it:[{p:r.certs}]});
  return {name:r.name||'Your Name',ct:[r.city,r.phone,r.email,r.li,r.port].filter(Boolean).join('  |  '),out};
}
const inp=(k,l,ph='',o='')=>`<label>${l}<input id="r-${k}" data-r="${k}" value="${esc(S.r[k])}" placeholder="${esc(ph)}" ${o}></label>`;
const KIND={exp:['Job or role','Company or organization','City, state','Summer 2026 – Present'],proj:['Project or event','Tools, course or team','Link','Fall 2026'],lead:['Role','Club, team or cause','City, state','2025 – Present']};
const items=k=>(S.r[k]||[]).map((x,i)=>`<div class="item"><div class="g2">${['role','org','place'].map((p,j)=>`<label>${KIND[k][j]}<input id="r-${k}-${i}-${p}" data-i="${k}.${i}.${p}" value="${esc(x[p])}"></label>`).join('')}</div>${x.role?'':Quick.tap(`r-${k}-${i}-role`,Quick.ROLE[k],'Tap one, or type your own')}${Quick.dates(`r-${k}-${i}-dates`,x.dates,`<label>Dates<input id="r-${k}-${i}-dates" data-i="${k}.${i}.dates" value="${esc(x.dates)}" placeholder="${KIND[k][3]}"></label>`)}<label>What did you do? One thing per line<textarea id="r-${k}-${i}-bul" data-i="${k}.${i}.bul" placeholder="Just say it your way. We help with the wording.">${esc(x.bul)}</textarea></label><div class="bets" data-bets="${k}.${i}" aria-live="polite"></div><div><button class="btn alt sm" data-del="${k}.${i}">Remove this one</button></div></div>`).join('');
V.resume=()=>{const f=fld(S.f),n=SECN(f);const seg={
  edu:`<fieldset><legend>Education</legend>${inp('school','School','Start typing your school','autocomplete="off"')}<div id="r-school-h" aria-live="polite"></div>${inp('degree','Degree and major','B.S. in Sport Management')}<div class="g2">${inp('grad','Graduation','Expected May 2029')}${inp('gpa','GPA, if 3.0 or higher','3.4/4.0')}</div>${Quick.tap('r-grad',Quick.grads(S.my),'When do you graduate? Tap one, or type it above')}${inp('honors','Achievements (optional)','Dean’s List, a scholarship, team captain, an award')}<p class="hint">Anything you were picked for or won. On the resume it prints as “Honors”.</p>${inp('course','Three to five classes that fit the job (optional)')}<label>Anything else, one per line<textarea id="r-more" data-r="more" style="min-height:70px" placeholder="Division I athlete, balancing training with a full course load">${esc(S.r.more)}</textarea></label></fieldset>`,
  skill:`<fieldset><legend>Skills</legend><label>Skills, separated by commas<textarea id="r-skills" data-r="skills">${esc(S.r.skills)}</textarea></label>${Quick.tap('r-skills',f.skills,'Common in this field. Tap the ones you really have',1)}<p class="hint">Only list what you can talk about in an interview.</p></fieldset>`,
  cert:`<fieldset><legend>Certifications</legend><label>Certificates, with issuer and date<textarea id="r-certs" data-r="certs" style="min-height:70px">${esc(S.r.certs)}</textarea></label><div id="bo-free"></div></fieldset>`};
  const rep=k=>`<fieldset><legend>${n[k]}</legend><div class="form" id="items-${k}">${items(k)}</div><div><button class="btn alt sm" data-add="${k}">Add another</button></div></fieldset>`;
  const order=f.sec.includes('cert')?f.sec:[...f.sec,'cert'];
  return `<section class="head"><div class="wrap plan-top"><div><h1 tabindex="-1">Resume builder</h1><p class="lead">No resume yet? That’s fine. Answer short questions and we build it with you. Have an old one? Upload it and we fill this in.</p></div><label>Field${fieldSel('resume-field')}</label></div></section>
  <section class="wrap build" style="padding-block:36px 70px"><div class="form">${demoBody?'<p class="tip">This is a made-up example. Try things out: changes here are not saved, and your own resume is untouched.</p>':`<div class="g2"><label>Version<select id="r-ver">${(a=>a.length?a:[{id:'main',title:'My resume'}])(resumes()).map(x=>`<option value="${esc(x.id)}" ${x.id===rid()?'selected':''}>${esc(x.title)}</option>`).join('')}</select></label><label>Version name<input id="r-title" maxlength="60" value="${esc(store.get('resumes',rid())?.title||'My resume')}"></label></div>`}
  <div class="row"><button class="btn alt sm" id="r-demo">${demoBody?'Back to my resume':'Show me a finished example'}</button>${demoBody?'':'<button class="btn alt sm" id="r-copy">Make a copy</button><button class="btn alt sm" id="r-clear">Clear this version</button>'+(resumes().length>1?'<button class="btn alt sm" id="r-drop">Delete this version</button>':'')}</div><p class="hint">${where()}</p>
  <fieldset><legend>Contact</legend>${inp('name','Full name','','autocomplete="name"')}<div class="g2">${inp('email','Email','first.last@gmail.com','type="email" autocomplete="email"')}${inp('phone','Phone','','type="tel" autocomplete="tel"')}${inp('city','City, state')}${inp('li','LinkedIn link','linkedin.com/in/yourname')}</div>${inp('port','Portfolio, GitHub or website')}</fieldset>
  <fieldset><legend>Summary</legend><label>Two or three lines about you (optional)<textarea id="r-sum" data-r="sum" style="min-height:80px">${esc(S.r.sum)}</textarea></label></fieldset>
  <fieldset><legend>Help me write a line</legend><p>Answer three short questions. We turn them into one resume line.</p><div class="g2"><label>Action word<input id="h-v" list="verbs" placeholder="Organized"></label><datalist id="verbs">${T.VERBS.map(v=>`<option value="${v[0].toUpperCase()+v.slice(1)}">`).join('')}</datalist><label>How big was it? Add a number<input id="h-n" placeholder="with 120 guests"></label></div>${Quick.tap('h-n',Quick.HOW,'Not sure? Tap one and fill in the blank')}<label>What did you do?<input id="h-w" placeholder="4 club events"></label><p class="tip" id="h-out" aria-live="polite">Organized 4 club events with 120 guests.</p><div class="row"><button class="btn sm" id="h-add">Add to my first ${n.exp.toLowerCase()} entry</button></div><p class="hint">Example for this field: ${f.strong}</p></fieldset>
  ${order.map(k=>seg[k]||rep(k)).join('')}</div>
  <div class="side" id="r-side" tabindex="0" role="region" aria-label="Preview and feedback"><div class="row" style="margin-bottom:20px"><button class="btn" data-dl="pdf">Download PDF</button><button class="btn alt" data-dl="docx">Download Word</button><button class="btn alt" data-dl="copy">Copy text</button><button class="btn alt" id="jm-jump">Match a job post</button></div><div class="page" id="page"><div class="sheet" id="sheet"></div></div><h3 style="margin-top:24px">Resume check</h3><ul class="score" id="score"></ul><h3 style="margin-top:28px">Bullet coach</h3><div id="coach"></div><h3 style="margin-top:28px">Match it to a job post</h3><p class="small mute">Paste the whole post. It is read here in your browser and not saved.</p><textarea id="jm" aria-label="Job post" placeholder="Paste a job post"></textarea><div class="row" style="margin-top:10px"><button class="btn sm" id="jm-go">Check the match</button></div><div id="jm-out" aria-live="polite"></div></div></section>`};
/* a job whose end month has not passed yet is still current */
const ahead=s=>{const e=String(s).split(/\s*[–—-]\s*/).pop(),y=+(e.match(/20\d{2}/)||[0])[0],m='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(e.trim().slice(0,3).toLowerCase());if(!y)return false;const n=new Date();return y>n.getFullYear()||(y===n.getFullYear()&&(m<0||m>=n.getMonth()))};
function drawResume(){
  const sh=$('#sheet');if(!sh)return;
  const put=()=>{const m=model();sh.innerHTML=`<div class="nm">${esc(m.name)}</div><p class="ct">${esc(m.ct)||'City  |  Phone  |  Email  |  LinkedIn'}</p>${m.out.map(s=>`<h4>${esc(s.h)}</h4>${s.it.map(x=>x.p?`<p>${esc(x.p)}</p>`:`<div class="l"><b>${esc(x.a)}</b><span>${esc(x.b)}</span></div>${x.c?`<p>${esc(x.c)}</p>`:''}${x.l.length?`<ul>${x.l.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:''}`).join('')}`).join('')||'<p style="margin-top:40px;text-align:center;color:#666">Your resume appears here as you type.</p>'}`};
  App.fit?App.fit(put):put();
  const pg=$('#page'),k=pg.clientWidth/816,h=sh.offsetHeight;sh.style.transform=`scale(${k})`;pg.style.height=h*k+'px';
  const r=S.r,at=['exp','proj','lead'].flatMap(s=>(r[s]||[]).flatMap((x,i)=>lines(x.bul).map((b,j)=>({b,k:`${s}.${i}.${j}`,now:/\d/.test(x.dates||'')?/present|current|now|ongoing/i.test(x.dates)||ahead(x.dates):undefined})))),all=at.map(x=>x.b);
  const num=all.filter(b=>/\d/.test(b)).length,verb=all.filter(b=>T.isVerb(b.split(/\s/)[0].toLowerCase().replace(/\W/g,''))).length;
  const weak=all.find(b=>/^(was |were |responsible|helped|worked|did |i |my |assisted with)/i.test(b)),first=all.find(b=>/\b(i|my|me)\b/i.test(b));
  const ck=[[r.name&&/\S+@\S+\.\S+/.test(r.email)&&r.phone,'Name, email and phone are filled in'],[!!r.li,'LinkedIn link added'],[r.school&&r.degree&&r.grad,'School, degree and graduation date'],[all.length>=6,`At least 6 bullets (you have ${all.length})`],[all.length&&num/all.length>=.5,`Half your bullets have a number (${num} of ${all.length})`],[all.length&&verb/all.length>=.8,'Bullets start with a strong verb'],[all.length&&!weak&&!first,weak||first?`Rewrite this one: “${(weak||first).slice(0,70)}”`:'No weak openings, “I” or “my”'],[all.length>0&&h<=1060,h<=1060?'Fits on one page':'Runs past one page. Press “Fit to one page” under Design, or cut your weakest bullet']];
  const co=at.map(x=>[x.b,T.coach(x.b,all,x.now),x.k]).filter(x=>x[1].length);$('#coach').innerHTML=!all.length?'<p>Add a bullet and tips appear here.</p>':co.length?`<ul class="coach">${co.slice(0,6).map(x=>`<li><b>${esc(x[0])}</b>${x[1].map(t=>`<span>${esc(t)}</span>`).join('')}<button class="link" data-fix="${x[2]}" aria-label="Edit: ${esc(x[0].slice(0,50))}">Edit this one</button></li>`).join('')}</ul>${co.length>6?`<p>${co.length-6} more after these.</p>`:''}`:'<p class="tip">Every bullet starts strong and has a number. Good work.</p>';
  bets(at);
  $('#score').innerHTML=ck.map(c=>`<li class="${c[0]?'ok':''}"><span>${esc(c[1])}<span style="position:absolute;left:-9999px">${c[0]?' done':' to do'}</span></span></li>`).join('');
}
/* the same line in resume words, right under where they typed it. Nothing changes until they tap */
const betList=at=>at.map(x=>({...x,to:T.better(x.b,x.now)})).filter(x=>x.to);let betN=[];
function bets(at){betN=demoBody?[]:betList(at);$$('[data-bets]').forEach(d=>{const k=d.dataset.bets+'.',l=betN.filter(x=>x.k.startsWith(k)),h=l.length?`<p class="bt-h"><b>Want it to sound stronger?</b> Same facts, resume words.</p>${l.slice(0,4).map(x=>`<div class="bt"><p>${esc(x.to)}</p><button type="button" class="btn sm" data-bet="${x.k}" aria-label="Use this: ${esc(x.to)}">Use this</button></div>`).join('')}${l.length>1?`<button type="button" class="link" data-bet="${d.dataset.bets}.*">Use all ${l.length}</button>`:''}`:'';if(d._h!==h){d._h=h;d.innerHTML=h}});
  document.dispatchEvent(new CustomEvent('bets',{detail:betN.length}))}
document.addEventListener('click',e=>{const k=e.target.closest('[data-bet]')?.dataset.bet;if(!k)return;const use=betN.filter(x=>k==='*'||(k.endsWith('.*')?x.k.startsWith(k.slice(0,-1)):x.k===k));if(!use.length)return;
  editR(r=>{for(const x of use){const[s,i]=x.k.split('.'),it=r[s][i],l=String(it.bul).split('\n'),n=l.findIndex(t=>lines(t)[0]===x.b);if(n>=0)l[n]=x.to;it.bul=l.join('\n')}});
  for(const x of use){const[s,i]=x.k.split('.'),t=$(`#r-${s}-${i}-bul`);if(t)t.value=S.r[s][i].bul}drawResume();toast(use.length>1?`${use.length} lines updated`:'Line updated')});
const demo=()=>{const f=fld(S.f);const base={sport:['B.S. in Sport Management','Game Day Assistant','University Athletics'],business:['B.S. in Accounting','Student Office Assistant','Bursar’s Office'],tech:['B.S. in Computer Science','IT Help Desk Assistant','Campus Technology Services'],engineering:['B.S. in Mechanical Engineering','Lab Assistant','Engineering Makerspace'],health:['B.S. in Nursing','Medical-Surgical Rotation','Shore Regional Hospital'],science:['B.S. in Biology','Undergraduate Research Assistant','Water Quality Lab'],education:['B.S. in Elementary Education','Field Experience, Grade 3','Lakeside Elementary'],media:['B.A. in Communications','Social Media Lead','Student Radio'],law:['B.S. in Criminal Justice','Office Intern','City Council District 4'],ag:['B.S. in Agribusiness','Farm Assistant','University Research Farm'],hospitality:['B.S. in Hospitality Management','Server and Trainer','Harbor Grill'],arts:['B.A. in Graphic Design','Student Designer','Campus Events Office']}[f.id];
 return {name:'Jordan Ellis',email:'jordan.ellis@example.com',phone:'(555) 010-0148',city:'Salisbury, MD',li:'linkedin.com/in/jordanellis',port:'',school:'Example State University',degree:base[0],grad:'Expected May 2029',gpa:'3.4/4.0',honors:'Dean’s List, Fall 2026',course:'',skills:f.skills.join(', '),certs:f.id==='health'?'Basic Life Support (BLS), American Heart Association, expires June 2028':'',
 exp:[{role:base[1],org:base[2],place:'Salisbury, MD',dates:'Aug 2026 – Present',bul:f.strong+'\nTrained 2 new team members on daily procedures and safety rules.'},{role:'Sales Associate',org:'Main Street Market',place:'Salisbury, MD',dates:'Jun 2025 – Aug 2026',bul:'Served 50 customers a shift and balanced a register with no shortages for 3 months.\nReorganized the stockroom, cutting restock time by about 20 minutes a day.'}],
 proj:[{role:'Campus Showcase Project',org:'Class team of 4',place:'',dates:'Fall 2026',bul:'Planned and finished the project in 3 weeks and presented it to a class of 25.\nCollected feedback from 12 people and made 4 changes before the final version.'}],
 lead:[{role:'Vice President',org:'First-Year Student Council',place:'',dates:'2026 – Present',bul:'Led 6 members in planning 3 campus events with 150 total guests.'}]}};
const lib=(u,sri)=>new Promise((ok,no)=>{if($(`script[src="${u}"]`)?.dataset.ok)return ok();const s=document.createElement('script');s.src=u;s.integrity=sri;s.crossOrigin='anonymous';s.onload=()=>{s.dataset.ok=1;ok()};s.onerror=()=>{s.remove();no(new Error('Could not load '+u))};document.head.append(s)});
const dlCap=self.claude?.use?self.claude.use('downloads').catch(()=>null):null;
async function give(filename,data){
  if(dlCap){const d=await dlCap;if(!d){toast('Downloads are not available in this view. Use Copy text instead.');return}await d.save({filename,data});return}
  const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
const fileName=()=>(S.r.name||'My').trim().replace(/[^\p{L}\p{N}]+/gu,'_')+'_Resume';
async function pdf(){
  await lib('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js','sha384-JcnsjUPPylna1s1fvi1u12X5qjY5OL56iySh75FdtrwhO/SWXgMjoVqcKyIIWOLk');
  const d=new jspdf.jsPDF({unit:'pt',format:'letter'}),L=45,R=567,W=R-L,H=13.05,m=model();let y=60;
  const c=s=>String(s||'').normalize('NFC').replace(/[\u2010-\u2012]/g,'-').normalize('NFC').replace(/[^\x00-\xFF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u20AC\u2026]/g,x=>x.normalize('NFD').replace(/[^\x00-\x7F]/g,'')||'?');
  const need=h=>{if(y+h>752){d.addPage();y=52}};
  const txt=(s,x,w,b)=>{d.setFont('helvetica',b?'bold':'normal');for(const t of d.splitTextToSize(c(s),w)){need(H);d.text(t,x,y);y+=H}};
  d.setProperties({title:c(m.name)+' Resume'});
  d.setFont('helvetica','bold');d.setFontSize(20);d.text(c(m.name),306,y,{align:'center'});y+=17;d.setFontSize(10);d.setFont('helvetica','normal');
  for(const t of d.splitTextToSize(c(m.ct),W)){d.text(t,306,y,{align:'center'});y+=H}
  for(const s of m.out){need(44);y+=9;d.setFontSize(11);d.setFont('helvetica','bold');d.text(c(s.h),L,y);d.setLineWidth(.7);d.line(L,y+3.500,R,y+3.500);y+=18;d.setFontSize(10);
    for(const x of s.it){if(x.p){txt(x.p,L,W);continue}need(H*2);d.setFont('helvetica','normal');const bw=x.b?d.getTextWidth(c(x.b))+14:0;if(x.b)d.text(c(x.b),R,y,{align:'right'});txt(x.a,L,W-bw,true);if(x.c)txt(x.c,L,W);for(const b of x.l){need(H);d.setFont('helvetica','normal');d.text('•',L+5,y);txt(b,L+15,W-15)}y+=3.500}}
  await give(fileName()+'.pdf',d.output('blob'));
}
async function word(){
  await lib('https://unpkg.com/docx@8.5.0/build/index.umd.js','sha384-4xaIisuLEy2lo2HkB2C4rEf7v8jbTb2kuogX6TkuEt9feTWKBSFSOzsqNNbV+sKh');const D=window.docx,m=model(),K=[];
  const T=(t,o={})=>new D.TextRun({text:t||'',font:'Arial',size:20,...o}),A=(c,o={})=>K.push(new D.Paragraph({children:c,spacing:{after:20},...o}));
  A([T(m.name,{bold:true,size:40})],{alignment:'center'});A([T(m.ct)],{alignment:'center'});
  for(const s of m.out){K.push(new D.Paragraph({heading:'Heading2',children:[T(s.h,{bold:true,size:22,color:'111111'})],spacing:{before:160,after:60},border:{bottom:{style:'single',size:6,color:'111111',space:1}}}));
    for(const x of s.it){if(x.p){A([T(x.p)]);continue}A([T(x.a,{bold:true}),T('\t'+(x.b||''))],{tabStops:[{type:'right',position:10440}],spacing:{before:60,after:0}});if(x.c)A([T(x.c)]);for(const b of x.l)A([T(b)],{bullet:{level:0}})}}
  await give(fileName()+'.docx',await D.Packer.toBlob(new D.Document({title:m.name+' Resume',creator:m.name,sections:[{properties:{page:{size:{width:12240,height:15840},margin:{top:900,bottom:800,left:900,right:900}}},children:K}]})));
}
const plain=()=>{const m=model();return [m.name,m.ct,'',...m.out.flatMap(s=>[s.h.toUpperCase(),...s.it.flatMap(x=>x.p?[x.p]:[[x.a,x.b].filter(Boolean).join(' | '),x.c,...x.l.map(b=>'• '+b)].filter(Boolean)),''])].join('\n').trim()};

/* ---------- linkedin ---------- */
const lget=()=>{const f=fld(S.f),r=S.r,l=S.l,j=(r.exp||[])[0]||{};const seek=S.y==='sr'?'full-time roles':'internships';
  return {major:l.major||(r.degree||'').replace(/^(B\.?[AS]\.?|Bachelor.*?)\s*(in|of)?\s*/i,'')||'[your major]',school:l.school||r.school||'[your school]',role:l.role||f.roles[0].toLowerCase(),proof:(l.proof||lines(j.bul)[0]||'[one thing you did, with a number]').replace(/\.$/,''),why:(l.why||'[the moment or person that got you interested]').replace(/\.$/,''),seek,f,has:!!(l.role)}};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),yn=()=>Y[S.y].n.toLowerCase();
function lOut(){const g=lget(),f=g.f,k=f.kw.slice(0,3);return {
 heads:[`${cap(g.major)} student at ${g.school} | Seeking ${g.role} ${g.seek}`,`Aspiring ${f.name.toLowerCase()} professional | ${k.join(', ')} | ${g.school}`,`${g.school} ${yn()} | ${cap(g.major)} | ${k[0]} and ${k[1]}`],
 about:`${cap(g.why)}. That is what got me into ${f.long.toLowerCase()}.\n\nI'm a ${yn()} studying ${g.major} at ${g.school}. Recently, I ${/^(ran|led|built|won|wrote|grew|taught|cut|sold)\b/i.test(g.proof)||/^\w+ed\b/i.test(g.proof)?g.proof.charAt(0).toLowerCase()+g.proof.slice(1):g.proof}.\n\nWhat I'm working on now:\n• ${f.proof[0][0]}\n• Getting better at ${f.skills.slice(0,2).join(' and ')}\n• Learning from people who work in ${g.role}\n\nI'm looking for ${g.role} ${g.seek}. If you work in this area, I would love to hear how you started. Message me here.`,
 note:`Hi [Name], I'm a ${yn()} at ${g.school} exploring ${g.role}. Your path from [school or job] stood out to me. I'd like to connect and learn from what you share.`,
 exp:`${(S.r.exp||[])[0]?.role||'[Role]'}, ${(S.r.exp||[])[0]?.org||'[Organization]'}\n${(lines((S.r.exp||[])[0]?.bul).length?lines(S.r.exp[0].bul):[f.strong+' (sample: replace with yours)']).map(b=>'• '+b).join('\n')}`}}
const LCHK=['Clear head-and-shoulders photo with a plain background','Banner image from your campus, team or work','Custom link, like linkedin.com/in/firstlast','Headline says more than your major','About section written in your own words','Every role from your resume, with the same dates','At least 5 skills that match real job posts','Featured section shows one project, post or portfolio','One recommendation from a professor, coach or boss','“Open to work” set for recruiters if you are looking'];
V.linkedin=()=>{const f=fld(S.f),l=S.l,g=(k,t,ph)=>`<label>${t}<input id="l-${k}" data-l="${k}" value="${esc(l[k])}" placeholder="${esc(ph)}"></label>`;
 return `<section class="head"><div class="wrap plan-top"><div><h1 tabindex="-1">LinkedIn writer</h1><p class="lead">Five answers give you a headline, an About section and a message. Edit them until they sound like you.</p></div><div class="swap">${yearSel('li-year',0)}<label>Field${fieldSel('li-field')}</label></div></div></section>
 <section class="wrap build" style="padding-block:36px 70px"><div class="form"><p class="hint">Anything you left blank is filled from your resume, or marked in brackets.</p>${g('major','Your major',(S.r.degree||f.majors.split(',')[0]))}${g('school','Your school',S.r.school||'Your university')}${g('role','What work do you want to try?',f.roles[0])}${g('proof','One thing you have done, with a number',f.strong)}${g('why','What got you interested? Start mid-story','I stayed late to watch the crew take down the court')}
 <fieldset><legend>Your final version</legend><p>Start from a draft, then make it yours. The check updates as you type.</p><label>Headline<input id="l-head" data-l="head" value="${esc(l.head)}"></label><label>About<textarea id="l-about" data-l="about" style="min-height:220px">${esc(l.about)}</textarea></label><ul class="score" id="l-score"></ul></fieldset><fieldset><legend>Profile checklist</legend><div>${LCHK.map((t,i)=>`<label class="task"><input type="checkbox" id="t-li-${i}" data-task="li.${i}" ${isDone('li.'+i)?'checked':''}><span>${t}</span></label>`).join('')}</div></fieldset>
 <fieldset><legend>Your first three posts</legend><ol><li>${f.post}</li><li>One thing I finished this month, what went wrong and what I learned.</li><li>A thank-you to someone who helped me, with the exact advice they gave.</li></ol></fieldset></div>
 <div class="side" style="position:static" id="l-out"></div></section>`};
function drawLi(){const o=lOut(),f=fld(S.f);$('#l-score').innerHTML=T.linkedin(S.l.head,S.l.about,{kw:f.kw}).map(c=>`<li class="${c[0]?'ok':''}"><span>${esc(c[1])}<span class="vh">${c[0]?' done':' to do'}</span></span></li>`).join('');const box=(id,t,txt,max,h='')=>`<div class="out"><h3>${t}</h3><pre id="${id}">${esc(txt)}</pre><div class="row"><button class="btn sm" data-copy="${id}">Copy</button>${id==='la'||/^lh/.test(id)?`<button class="btn alt sm" data-final="${id}">Use this</button>`:''}<span class="small mute">${max?`${txt.length} of ${max} characters${txt.length>max?'. Too long, trim it':''}`:''}${h}</span></div></div>`;
 $('#l-out').innerHTML=o.heads.map((h,i)=>box('lh'+i,['Headline: the direct one','Headline: the keyword one','Headline: the short one'][i],h,220)).join('')+box('la','About section',o.about,2600)+box('le','First experience entry',o.exp)+box('ln','Connection note',o.note,200)+`<div class="out"><h3>Skills to add if they are true</h3><pre id="ls">${esc([...f.kw,...f.skills].join(', '))}</pre></div>`}

V.about=()=>{const c=k=>OPPS.filter(o=>o.src===k&&!o.feed).length;return `<section class="head"><div class="wrap"><h1 tabindex="-1">Our goal: get you the internship.</h1><p class="lead">Too many students find out after it closes, or never feel ready to apply. We’re here to change both.</p></div></section>
 <section class="band"><div class="wrap goal"><div><h2>Find it.</h2><p>Internships, programs and scholarships in one place, with the real deadlines.</p><a class="btn" href="#board">Find your internship</a></div><div><h2>Get ready.</h2><p>Five steps, plus help with your resume, LinkedIn and interviews.</p><a class="btn" href="#plan">See all five steps</a></div><div><h2>Go for it.</h2><p>Apply, keep track of it, and hear about new ones before they close.</p><a class="btn" href="#tracker">Track my applications</a></div></div></section>
 <section class="band tint"><div class="wrap two"><div><h3>Who started it</h3><p>Hi, I’m David. I’m a student athlete at UMES, and I built this so more students hear about internships in time.</p><p style="margin-top:12px">It started as a checklist for my club. Now it covers 12 fields.</p></div><div><h3>How we check listings</h3><p>There are ${OPPS.length} listings. ${OPPS.filter(o=>o.feed).length} are open roles read straight from employers’ own job systems. That list refreshes through the day, and a role drops off when the employer closes it. For the rest, ${c('official')} have dates we read on the program’s own page. ${c('listed')} come from a school or third-party listing because the official page did not show the date or could not be read. ${c('est')} are estimates from last cycle, marked with a ~ or “Check”. Every row says which kind it is.</p></div><div><h3>What we leave out</h3><p>Programs that have ended, even popular ones. For example, the Summer Health Professions Education Program is still on many lists, but its own site says it closed after 2026.</p></div><div><h3>Your information</h3><p>${where()} <a href="#privacy">Read the privacy page</a></p></div></div></section>
 <section class="band"><div class="wrap"><h2>Where the advice comes from</h2><p style="margin-top:14px">Employers surveyed for the National Association of Colleges and Employers’ Job Outlook 2027 look for problem-solving, teamwork, work ethic and communication on resumes. The advice for some fields leans on these career guides. Sample bullets, hiring seasons and project ideas are our own editing, so check them with your career center.</p><ul style="margin-top:18px">${[['NACE: what employers want to see on student resumes','https://www.naceweb.org/talent-acquisition/trends-and-predictions/the-entry-level-edge-what-employers-want-to-see-on-student-resumes'],['University of Florida: technical resume guide','https://careerhub.ufl.edu/resources/technical-resume-guide/'],['Tufts: engineering and technology resumes','https://careers.tufts.edu/resources/resume-guide-for-engineering-technology/'],['Emory: STEM resume guide','https://cpd.emory.edu/resources/stem-resume-guide/'],['Pepperdine: nursing resumes','https://healthscience.pepperdine.edu/career-services/resumes/nursing.htm'],['Colorado: writing a strong teaching resume','https://www.colorado.edu/career/education/resume'],['Dartmouth: resumes for the media industry','https://careerdesign.dartmouth.edu/resources/resume-tips-for-the-media-industry/'],['Georgetown: communications employer survey','https://static.scs.georgetown.edu/upload/kb_file/comms_industry_leader_survey_analysis_march2015.pdf'],['Saint Louis University: accounting resume','https://slu.edu/business/-pdf/acct-resume.pdf'],['USAJOBS: writing a federal resume','https://usajobshelp.opm.gov/hc/en-us/articles/52839989720851-How-do-I-write-a-resume-for-a-federal-job'],['University of Cincinnati: student LinkedIn profiles','https://www.uc.edu/blog/linkedin-profile-examples-for-students.html']].map(l=>`<li>${ext(l[1],l[0])}</li>`).join('')}</ul></div></section>`};

/* ---------- router and events ---------- */
let tt;function toast(m,btn){const t=$('#toast');t.textContent=m;if(btn){const b=document.createElement('button');b.textContent=btn[0];b.onclick=()=>{btn[1]();t.classList.remove('on')};t.append(b)}t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),btn?8000:2600)}
const route=()=>{const h=location.hash.slice(1)||'home';if(h.startsWith('field-')&&F.some(f=>f.id===h.slice(6)))return['field',h.slice(6)];if(h.startsWith('org-')&&OPPS.some(o=>o.id===h.slice(4)))return['org',h.slice(4)];const al=/^(saved|album|join)-(.+)$/.exec(h);if(al&&V[al[1]])return[al[1],al[2]];return[V[h]&&!['field','org','album','join'].includes(h)?h:'home']};
function after(v){if(v==='plan')progress();if(v==='board')drawBoard();if(v==='resume')drawResume();if(v==='linkedin')drawLi();App.after[v]?.();App.guide.mount(v)}
let cur='';
function show(focus){const[v,a]=route();if(cur==='resume'&&v!=='resume')demoBody=null;cur=v;document.body.dataset.v=v;document.body.dataset.y=S.y;const o=v==='org'&&App.x.theme({id:a});document.body.style.setProperty('--top',o?o[0]:'');$('#main').innerHTML=V[v](a);after(v);
  $$('.top nav a,#menu a,#pals').forEach(x=>{const h=x.getAttribute('href').slice(1);h===v||(v==='join'&&h==='friends')||(v==='field'&&h==='fields')||(v==='org'&&h==='board')||(h==='tools'&&['resume','linkedin','skills','interview'].includes(v))?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current')});
  if(focus){$('#menu').open&&$('#menu').close();scrollTo(0,0);$('#main h1')?.focus({preventScroll:true})}}
const keep=id=>{const y=scrollY;show();scrollTo(0,y);id&&document.getElementById(id)?.focus({preventScroll:true})};
function setMe(id){save();document.body.dataset.y=S.y;if(cur==='home'){App.reprint?.();$('#hero-go').innerHTML=heroGo();$('#s4-go').innerHTML=goBtn();$$('[data-year]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.year===S.my));$('#cardslot').innerHTML=draftCard();$('#me-line').innerHTML=meLine();$('#path-pic').innerHTML=dream(S.f,'',1);$('.run').innerHTML=runs();$('#run-h').textContent=runH();App.wall?.();$('#rows').innerHTML=rows()}else keep(id)}
/* Back puts you where you were, on the page and in every sideways row */
const spots={};let at=location.hash,went=false;
const mark=()=>{spots[at]=[scrollY,$$('.rail').map(x=>x.scrollLeft)]};
addEventListener('scroll',()=>{if(at===location.hash)mark()},{passive:true});
document.addEventListener('click',e=>{if(e.target.closest('a[href^="#"],[data-useplan],[data-use]')){went=true;mark();setTimeout(()=>went=false,400)}},true);
addEventListener('hashchange',()=>{if(location.hash==='#main-content')return;const p=!went&&spots[location.hash];at=location.hash;went=false;show(true);if(p){scrollTo(0,p[0]);$$('.rail').forEach((x,i)=>x.scrollLeft=p[1][i]||0)}});
$('#skip').addEventListener('click',e=>{e.preventDefault();$('#main').focus()});
document.addEventListener('click',async e=>{
  const gs=e.target.closest('[data-gostep]');if(gs){ui.open=+gs.dataset.gostep;save();if(cur==='plan'){const st=$(`[data-step="${ui.open}"]`);st.open=true;st.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});$('summary',st).focus({preventScroll:true})}return}
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.slide){const u=b.closest('.shelf').querySelector('.rail');u.scrollBy({left:d.slide*u.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
  else if(d.year){S.y=d.year;setMe()}
  else if(d.moreun){drawBoard.un=+d.moreun+40;drawBoard();const n=$$('#b-blank .opp')[+d.moreun];n?.setAttribute('tabindex','-1');n?.focus({preventScroll:true})}
  else if(d.more){drawBoard.max=+d.more+40;drawBoard();const n=$$('#b-list .opp')[+d.more];n?.setAttribute('tabindex','-1');n?.focus({preventScroll:true})}
  else if(d.save){if(App.gate&&!App.gate.save(d.save))return;setStatus(d.save,'Saved');redraw(d.save);toast('Saved',App.albums?['Add to an album',()=>App.albums.pick(d.save)]:undefined)}
  else if(d.unsave){const o=store.remove('apps',d.unsave);redraw(d.unsave);toast('Removed',['Undo',()=>{store.restore('apps',d.unsave,o);redraw(d.unsave)}])}
  else if(d.copy){try{await navigator.clipboard.writeText($('#'+d.copy).textContent);toast('Copied')}catch{const s=getSelection();s.selectAllChildren($('#'+d.copy));toast('Selected. Press Ctrl or Command C to copy')}}
  else if(d.useplan){S.f=d.useplan;location.hash='plan'}
  else if(d.use){S.f=d.use;location.hash=d.to.slice(1)}
  else if(d.add){editR(r=>r[d.add].push({}));$('#items-'+d.add).innerHTML=items(d.add);$(`#r-${d.add}-${S.r[d.add].length-1}-role`).focus();drawResume()}
  else if(d.fix){const[k,i,j]=d.fix.split('.'),f=$(`#r-${k}-${i}-bul`);if(f){const raw=f.value.split('\n');let n=-1,at=0;for(const l of raw){if(lines(l).length&&++n===+j)break;at+=l.length+1}f.scrollIntoView({block:'center',behavior:'smooth'});f.focus({preventScroll:true});f.setSelectionRange(at,at+(raw.find((l,q)=>raw.slice(0,q+1).filter(z=>lines(z).length).length===+j+1&&lines(l).length)||'').length)}}
  else if(d.del){const[k,i]=d.del.split('.'),was=S.r,id=rid(),dm=!!demoBody;editR(r=>{r[k].splice(+i,1);if(!r[k].length)r[k].push({})});$('#items-'+k).innerHTML=items(k);drawResume();toast('Entry removed',['Undo',()=>{if(dm)demoBody=was;else store.set('resumes',id,{body:was});if(cur==='resume')keep()}])}
  else if(b.id==='r-clear'){const id=rid(),old=store.get('resumes',id);store.set('resumes',id,{title:old?.title||'My resume',body:blank()});keep();toast('Resume cleared',old&&['Undo',()=>{store.set('resumes',id,{body:old.body});if(cur==='resume')keep()}])}
  else if(b.id==='r-demo'){demoBody=demoBody?null:demo();keep('r-demo')}
  else if(b.id==='r-copy'){const id='r'+Date.now().toString(36);store.set('resumes',id,{title:(store.get('resumes',rid())?.title||'My resume')+' (copy)',body:structuredClone(S.r)});ui.rid=id;save();keep('r-title');$('#r-title').select();toast('Copy made. Name it after the job')}
  else if(b.id==='r-drop'){const id=rid(),o=store.remove('resumes',id);ui.rid='';save();keep('r-ver');toast('Version deleted',['Undo',()=>{store.restore('resumes',id,o);ui.rid=id;save();if(cur==='resume')keep()}])}
  else if(b.id==='h-add'){const t=$('#h-out').textContent;if(!$('#h-w').value.trim()){toast('Fill in what you did first');$('#h-w').focus();return}if(t.includes('__')){toast('Put your number in the blank first');$('#h-n').focus();return}editR(r=>{const x=r.exp[0];x.bul=(x.bul?x.bul.trimEnd()+'\n':'')+t});$('#items-exp').innerHTML=items('exp');drawResume();['#h-v','#h-n','#h-w'].forEach(q=>$(q).value='');toast('Bullet added')}
  else if(d.final){const k=d.final==='la'?'about':'head',v=$('#'+d.final).textContent,o=S.l[k]||'';store.set('li','me',{[k]:v});$('#l-'+k).value=v;drawLi();toast('Added to your final version',o&&['Undo',()=>{store.set('li','me',{[k]:o});if(cur==='linkedin')keep()}])}
  else if(d.dl){if(d.dl==='copy'){try{await navigator.clipboard.writeText(plain());toast('Resume text copied')}catch{toast('Copy was blocked by your browser')}return}
    b.disabled=true;try{await(d.dl==='pdf'?pdf():word())}catch(er){console.error(er);toast('The download did not finish. Try again, or use Copy text')}b.disabled=false}
  else if(b.id==='jm-jump')$('#jm').focus();
  else if(b.id==='b-ics')ics();
});
function redraw(id){const o0=OPPS.find(x=>x.id===id),on=!!statusOf(id);$$(`[data-for="${CSS.escape(id)}"]`).forEach(b=>{b.removeAttribute(on?'data-save':'data-unsave');b.setAttribute(on?'data-unsave':'data-save',id);b.setAttribute('aria-label',(on?'Remove ':'Save ')+(o0?.name||''))});if(cur==='home')return;if(cur==='org'){const o=route()[1]===id&&o0;if(o){$('#opp-act').innerHTML=acts(o,'btn','btn alt',App.x.go(o));$('#opp-act button')?.focus({preventScroll:true})}return}if(cur==='board')drawBoard();else if(cur==='tracker')keep();else{const el=$('#opp-'+id),o=OPPS.find(x=>x.id===id);if(el&&o)el.outerHTML=oppRow(o)}const g=$('#opp-'+id+' .act button');g?.focus({preventScroll:true})}
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;
  if('field' in d){S.f=t.value;setMe(t.id)}
  else if('yearsel' in d){S.y=t.value;setMe(t.id)}
  else if(d.task){setDone(d.task,t.checked);progress()}
  else if(d.status){setStatus(d.status,t.value);toast(t.value==='Applied'?'Marked applied. Follow-up set for two weeks out':'Status updated');if(cur==='tracker')keep()}
  else if(t.id==='r-ver'){ui.rid=t.value;save();keep('r-ver')}
  else if(t.id==='r-title'){const id=rid();store.set('resumes',id,{title:t.value.trim()||'My resume',body:S.r});keep()}
  else if(/^b-(type|f|y|st)$/.test(t.id)){S.b[t.id.slice(2)]=t.value;save();drawBoard()}
  else if(t.id==='b-intl'||t.id==='b-saved'||t.id==='b-paid'){S.b[t.id.slice(2)]=t.checked;save();drawBoard()}
});
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;
  if(d.r){editR(r=>r[d.r]=t.value);drawResume()}
  else if(d.i){const[k,i,p]=d.i.split('.');editR(r=>{(r[k][i]||(r[k][i]={}))[p]=t.value});drawResume()}
  else if(d.l){store.set('li','me',{[d.l]:t.value});drawLi()}
  else if(t.id==='b-q'){S.b.q=t.value;drawBoard()}
  else if(/^h-[vwn]$/.test(t.id)){const v=$('#h-v').value.trim()||'Organized',w=$('#h-w').value.trim()||'[what you did]',n=$('#h-n').value.trim();$('#h-out').textContent=`${cap(v)} ${w}${n?(/^(with|for|to|in|by|at|over|and|across)\b/i.test(n)?' ':', ')+n:''}.`.replace(/\.\.$/,'.')}
});
document.addEventListener('toggle',e=>{const t=e.target;if(t.classList?.contains('step')&&t.open){ui.open=+t.dataset.step;save()}},true);
addEventListener('resize',()=>cur==='resume'&&drawResume());
async function ics(){
  const a=OPPS.filter(o=>statusOf(o.id)&&!closed(o)).flatMap(o=>o.dates.filter(d=>days(d.d)>=0).map(d=>({o,d})));
  if(!a.length){toast('Save something with a date first');return}
  const z=s=>s.replace(/([,;\\])/g,'\\$1').replace(/\n/g,'\\n'),dd=s=>s.replace(/-/g,''),nx=s=>{const d=pd(s);d.setDate(d.getDate()+1);return`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`};
  const st=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
  const t=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//The Intern Draft//EN',...a.flatMap(({o,d})=>['BEGIN:VEVENT',`UID:${o.id}-${d.d}@intern-draft`,`DTSTAMP:${st}`,`DTSTART;VALUE=DATE:${dd(d.d)}`,`DTEND;VALUE=DATE:${nx(d.d)}`,`SUMMARY:${z(o.name)} ${{close:'closes',open:'opens',event:'starts'}[d.k]}${o.src==='est'?' (estimate)':''}`,`URL:${o.url}`,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Reminder','TRIGGER:-P7D','END:VALARM','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Reminder','TRIGGER:-P1D','END:VALARM','END:VEVENT']),'END:VCALENDAR'].join('\r\n');
  try{await give('intern-draft-dates.ics',new Blob([t],{type:'text/calendar'}))}catch{toast('The calendar file was not saved')}
}
const file=()=>fetch('data/opportunities.json').then(r=>{if(!r.ok)throw 0;return r.json()});
/* Two lists make the board: the checked one (database) and open roles from employers' own feeds (data/openings.json, refreshed by feed/openings.py).
   If the second one fails to load, the board still works. */
const feed=()=>fetch('data/openings.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).catch(()=>[]);
async function load(){
  try{const [a,b]=await Promise.all([store.live?store.rpc('list_opportunities').catch(()=>file()):file(),feed()]),have=new Set(a.map(o=>o.url)),ids=new Set(a.map(o=>o.id));
    OPPS=[...a,...(Array.isArray(b)?b:[]).filter(o=>/^job-[a-z0-9-]+$/.test(o.id)&&/^https:/.test(o.url)&&!have.has(o.url)&&!ids.has(o.id))]}catch{loadErr=true}
  OPPS.forEach(o=>{o.need=o.need||[];if(!o.years?.length){o.anyYear=true;o.years=[...YK]}});   // no years in the database means the posting names none
}
async function start(){
  /* every page has to be defined before the first one is picked, or a link to #friends or #join-… opens the home page */
  const ready=document.readyState==='loading'?new Promise(r=>addEventListener('DOMContentLoaded',r,{once:true})):0;
  await Promise.all([load(),ready]);
  /* new work from another device: wait until the person stops typing before redrawing */
  let late=false;const busy=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)&&$('#main').contains(document.activeElement);
  store.on(()=>{const h=$('#hero-go'),n=h&&heroGo();if(h&&h.dataset.k!==n){h.dataset.k=n;h.innerHTML=n}});store.on(w=>{if(w==='data'){if(busy())late=true;else keep()}else App.status()});
  document.addEventListener('focusout',()=>setTimeout(()=>{if(late&&!busy()){late=false;keep()}},0));
  addEventListener('storage',e=>{if(!e.key||/^intern-draft-(v2|session)$/.test(e.key))store.other()});
  addEventListener('online',()=>store.sync(true)?.catch(()=>{}));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)store.sync(true)?.catch(()=>{})});
  /* back from the emailed sign-in link: take the sign-in out of the address before anything else */
  const h=location.hash;if(store.cloud&&/^#(access_token|error)=|&access_token=/.test(h)){history.replaceState(null,'',location.pathname+'#account');try{const l=await store.openLink(h);if(l.asked){await l.accept();show();toast('You are signed in')}else{App.link=l;show()}}catch(e){show();toast(e.message)}}else show();
  App.status();store.sync(true)?.catch(()=>{});
}
window.App={ics,get STEPS(){return steps()},did,taskText,$,$$,esc,F,Y,YK,S,V,T,ui,save,store,fld,ext,STATUS,setStatus,fmt,days,nextDate,closes,closed,toast,keep,show,give,lib,model,fileName,plain,list,lines,where,cap,editR,rid,resumes,inDemo:()=>!!demoBody,x:{theme:()=>['#3A1A78'],go:()=>'Go to page',acts,lg,when,hot,urge,heat,rushed,pay,rel,facts,four,rush,CIT,fieldOpts,yearOpts,yearSel,cls,schoolYear,yrs,setMe,shelf,sortKey,amt,picks,same,FC,planState,statusOf,closeOf,addDays,applyTo,matches,fits},after:{},status(){},start,load,get OPPS(){return OPPS},set OPPS(v){OPPS=v},get cur(){return cur}};
}

/* on a phone the menu badge tucks into the bar once you scroll, so it never sits on top of a heading */
{const f=()=>document.body.classList.toggle('sc',scrollY>90);addEventListener('scroll',f,{passive:true});f()}
