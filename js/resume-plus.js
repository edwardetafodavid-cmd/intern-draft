/* Premium resume extras: five more designs, and a version for each job.
   The first half has no page code, so it can be tested. One spec drives the preview, the PDF and the Word file, so all three match.
   Every design is one column with real text, because hiring systems often misread columns, icons and pictures. */
(function(root){
const T=root.Tools,low=s=>String(s||'').toLowerCase().replace(/’/g,"'"),lines=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
/* sizes are in points */
const LOOKS=[
 {id:'classic',name:'Classic',say:'Centered and simple. Safe everywhere.',free:1,font:'sans',size:10,lead:13.05,mx:45,top:42,nm:20,bold:1,center:1,h:11,rule:.75,gap:10},
 {id:'modern',name:'Modern',say:'Name on the left, section titles in color.',font:'sans',size:10,lead:13.05,mx:45,top:42,nm:25,bold:1,up:1,h:9.5,rule:.6,ruleTint:1,gap:11},
 {id:'serif',name:'Serif',say:'Traditional lettering. Good for law, education and finance.',font:'serif',size:10.75,lead:13.4,mx:48,top:42,nm:25,center:1,up:1,h:10.5,rule:.6,gap:10},
 {id:'compact',name:'Compact',say:'Tighter spacing, so more fits on one page.',font:'sans',size:9.25,lead:11.5,mx:36,top:32,nm:19,bold:1,h:10,rule:.6,gap:7},
 {id:'banner',name:'Banner',say:'Your name on a band of color. In Word, the band becomes a thick line.',font:'sans',size:10,lead:13.05,mx:45,top:42,nm:26,bold:1,h:11.5,gap:12,band:1},
 {id:'headline',name:'Headline',say:'A large serif name over a thick line.',font:'sans',nmFont:'serif',size:10,lead:13.05,mx:45,top:38,nm:35,h:11,gap:11,bar:3}
];
const INKS=[['navy','Navy','#17375E'],['maroon','Maroon','#7A1F2B'],['forest','Forest','#1F4D36'],['plum','Plum','#4B2A6B'],['black','Black','#111111']];
const look=id=>LOOKS.find(l=>l.id===id)||LOOKS[0],ink=id=>(INKS.find(i=>i[0]===id)||INKS[0])[2];
const FF={sans:'Arial,Helvetica,sans-serif',serif:'"Times New Roman",Times,serif'};
/* Fit to one page: spacing gives way first, then the letters, and never below 9 points. Words are never cut. */
const mix=(a,b,t)=>Math.round((a+(Math.min(a,b)-a)*t)*100)/100;
function squeeze(l,t){const a=Math.min(1,t*2),b=Math.max(0,t*2-1),size=mix(l.size,9,b);return{...l,size,lead:Math.round(size*mix(l.lead/l.size,1.17,a)*100)/100,mx:mix(l.mx,34,a),top:mix(l.top,26,a),nm:mix(l.nm,l.bar?24:17,a),h:mix(l.h,9.5,b),gap:mix(l.gap,4.5,a)}}
const css=()=>LOOKS.filter(l=>!l.free).map(l=>rules(l,`.sheet.k-${l.id}`)).join('\n');
function rules(l,s){const al=l.center?'center':'left';
 return `${s}{padding:${l.top}pt ${l.mx}pt;font:${l.size}pt/${l.lead}pt ${FF[l.font]}}
${s} .nm{font:${l.bold?700:400} ${l.nm}pt/${l.nm*1.2}pt ${FF[l.nmFont||l.font]};text-align:${al};color:var(--rk);letter-spacing:0;${l.band?`margin:-${l.top}pt -${l.mx}pt 0;padding:24pt ${l.mx}pt 0;background:var(--rk);color:#fff`:''}}
${s} .ct{text-align:${al};margin:0;padding-top:3pt;${l.band?`margin:0 -${l.mx}pt;padding:3pt ${l.mx}pt 20pt;background:var(--rk);color:#fff;box-shadow:0 -2px 0 var(--rk)`:l.bar?`padding-bottom:8pt;border-bottom:${l.bar}pt solid var(--rk)`:''}}
${s} h4{font:700 ${l.h}pt/${l.h*1.25}pt ${FF[l.font]};letter-spacing:0;color:var(--rk);margin:${l.gap}pt 0 2pt;padding:0 0 ${l.rule?2:0}pt;border:0;${l.rule?`border-bottom:${l.rule}pt solid ${l.ruleTint?'#BBBBBB':'var(--rk)'};`:''}${l.up?'text-transform:uppercase':''}}
${s} .l{margin:0;padding-top:3pt;gap:12pt}${s} ul{margin:0;padding-left:13.5pt}${s} li,${s} p:not(.ct){margin:0;line-height:${l.lead}pt}`}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
/* characters the built-in PDF fonts can print */
const safe=s=>String(s||'').normalize('NFC').replace(/[\u2010-\u2012]/g,'-').replace(/[^\x00-\xFF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u20AC\u2026]/g,x=>x.normalize('NFD').replace(/[^\x00-\x7F]/g,'')||'?');
function pdf(JsPDF,m,l,color){
 const d=new JsPDF({unit:'pt',format:'letter'}),L=l.mx,W=612-l.mx*2,R=612-l.mx,end=792-l.top+3.5,K=rgb(color),fam={sans:'helvetica',serif:'times'},asc=f=>f==='serif'?[.891,1.107]:[.905,1.117];let y=l.top;
 const base=(top,lh,sz,f)=>top+(lh-asc(f)[1]*sz)/2+asc(f)[0]*sz,use=(f,b,sz,c)=>{d.setFont(fam[f],b?'bold':'normal');d.setFontSize(sz);d.setTextColor(...c)};
 const need=h=>{if(y+h>end){d.addPage();y=l.top}},INK=[17,17,17];
 const put=(s,x,w,o={})=>{const f=o.f||l.font,sz=o.sz||l.size,lh=o.lh||l.lead;use(f,o.b,sz,o.c||INK);for(const t of d.splitTextToSize(safe(s),w)){if(!o.head)need(lh);use(f,o.b,sz,o.c||INK);d.text(t,o.center?306:x,base(y,lh,sz,f),o.center?{align:'center'}:undefined);y+=lh}};
 d.setProperties({title:safe(m.name)+' Resume'});
 const nf=l.nmFont||l.font,hc=l.band?[255,255,255]:K;
 if(l.band){use(nf,l.bold,l.nm,hc);const a=d.splitTextToSize(safe(m.name),W).length;use(l.font,0,l.size,hc);const b=d.splitTextToSize(safe(m.ct),W).length;d.setFillColor(...K);d.rect(0,0,612,24+a*l.nm*1.2+3+b*l.lead+20,'F');y=24}
 put(m.name,L,W,{f:nf,b:l.bold,sz:l.nm,lh:l.nm*1.2,c:hc,center:l.center,head:1});y+=3;put(m.ct,L,W,{c:l.band?hc:INK,center:l.center,head:1});
 if(l.band)y+=20;if(l.bar){y+=8;d.setFillColor(...K);d.rect(L,y,W,l.bar,'F');y+=l.bar}
 for(const s of m.out){const hh=l.h*1.25;y+=l.gap;need(hh+l.lead*2+6);put(l.up?s.h.toUpperCase():s.h,L,W,{b:1,sz:l.h,lh:hh,c:K});
  if(l.rule){y+=2;d.setDrawColor(...(l.ruleTint?[187,187,187]:K));d.setLineWidth(l.rule);d.line(L,y+l.rule/2,R,y+l.rule/2);y+=l.rule}y+=2;
  for(const x of s.it){if(x.p){put(x.p,L,W);continue}
   need(l.lead*2+3);y+=3;let bw=0;if(x.b){use(l.font,0,l.size,INK);bw=d.getTextWidth(safe(x.b))+12;d.text(safe(x.b),R,base(y,l.lead,l.size,l.font),{align:'right'})}
   put(x.a,L,W-bw,{b:1});if(x.c)put(x.c,L,W);
   for(const b of x.l){need(l.lead);use(l.font,0,l.size,INK);d.text('\u2022',L+4,base(y,l.lead,l.size,l.font));put(b,L+13.5,W-13.5)}}}
 return d}
function word(D,m,l,color){
 const hex=color.slice(1),font=l.font==='serif'?'Times New Roman':'Arial',nf=(l.nmFont||l.font)==='serif'?'Times New Roman':'Arial',hp=n=>Math.round(n*2),tw=n=>Math.round(n*20),K=[],line={line:tw(l.lead),lineRule:'exact'};
 const R=(t,o={})=>new D.TextRun({text:t||'',font,size:hp(l.size),...o}),P=(c,o={})=>K.push(new D.Paragraph({children:c,...o,spacing:{...line,before:0,after:0,...o.spacing}}));
 const al=l.center?{alignment:'center'}:{},band=l.band?{border:{top:{style:'single',size:96,color:hex,space:10}}}:{};   // some apps skip background color, which would hide a white name
 P([R(m.name,{font:nf,bold:!!l.bold,size:hp(l.nm),color:hex})],{...al,...band,spacing:{line:tw(l.nm*1.2),before:0}});
 P([R(m.ct)],{...al,...(l.bar?{border:{bottom:{style:'single',size:l.bar*8,color:hex,space:6}}}:{}),spacing:{after:60}});
 for(const s of m.out){P([R(l.up?s.h.toUpperCase():s.h,{bold:true,size:hp(l.h),color:hex})],{heading:'Heading2',keepNext:true,spacing:{line:tw(l.h*1.25),before:tw(l.gap),after:40},...(l.rule?{border:{bottom:{style:'single',size:5,color:l.ruleTint?'BBBBBB':hex,space:1}}}:{})});
  for(const x of s.it){if(x.p){P([R(x.p)]);continue}P([R(x.a,{bold:true}),R('\t'+(x.b||''))],{tabStops:[{type:'right',position:12240-tw(l.mx)*2}],keepNext:x.l.length>0,spacing:{before:60}});if(x.c)P([R(x.c)]);for(const b of x.l)P([R(b)],{bullet:{level:0},indent:{left:270,hanging:200}})}}
 return new D.Document({title:m.name+' Resume',creator:m.name,sections:[{properties:{page:{size:{width:12240,height:15840},margin:{top:tw(l.top),bottom:tw(l.top)-60,left:tw(l.mx),right:tw(l.mx)}}},children:K}]})}

/* ---------- fitting a version to a job ---------- */
const hits=(t,want)=>want.filter(k=>T.found(low(t),k)).length;
/* moves the bullets and skills that use the job's own words to the front. Never writes, changes or removes a word. */
function reorder(body,want){const b=structuredClone(body);let moved=0;const sort=a=>{const s=a.map((t,i)=>[t,hits(t,want),i]).sort((x,y)=>y[1]-x[1]||x[2]-y[2]).map(x=>x[0]);s.forEach((t,i)=>{if(t!==a[i])moved++});return s};
 for(const k of ['exp','proj','lead'])for(const x of b[k]||[]){const a=lines(x.bul),s=sort(a);if(s.some((t,i)=>t!==a[i]))x.bul=s.join('\n')}
 const sk=String(b.skills||'').split(/[,;\n]/).map(x=>x.trim()).filter(Boolean),ss=sort(sk);if(ss.some((t,i)=>t!==sk[i]))b.skills=ss.join(', ');
 return{body:b,moved}}
const BASICS=['name','email','phone','city','li','port','school','degree','grad','gpa','honors','course','certs','sum','more'];
const stale=(v,base)=>base?BASICS.filter(k=>String(base[k]||'').trim()&&String(base[k])!==String(v[k]||'')):[];
root.Plus={LOOKS,INKS,look,ink,css,squeeze,pdf,word,reorder,stale,BASICS,hits};
if(!root.App)return;

/* ---------- on the page ---------- */
const {$,$$,esc,S,store,fld,toast,keep,ui,save,fmt,nextDate,closed,days,plain,after}=root.App,A=root.App;
const st=document.createElement('style');st.textContent=css();document.head.append(st);
const LOCK='<svg class="lkd" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Premium"><rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3"/></svg>';
let P=null,who=null,bad='',ask=0,peek=null;   // peek: a design being tried on, never saved
const styles=()=>true;   // every design is free since December 31, 2026 (David). Job versions still come with premium
const me=()=>store.user?.id||'',on=()=>who===me()&&!!P?.premium;
async function load(){const u=me(),n=++ask;try{const p=await store.rpc('get_premium');if(n!==ask)return;P=p;bad=''}catch(e){if(n!==ask)return;P=null;bad=e.status?'':'net'}who=u;if(['resume','tracker','org'].includes(A.cur))paint()}
const check=()=>{if(store.live&&who!==me())load()};
const rec=()=>store.get('resumes',A.rid())||{},cur=()=>peek||{look:rec().look||'classic',ink:rec().ink||'navy'};
const sale=()=>bad==='net'?'We could not check your premium pass. Check your connection.':P?.sales_open?`Premium is $${P.price_cents/100} a semester.`:'Premium isn’t on sale yet.';
const mini=l=>{const c=l.free?'#111':'var(--rk)',a=l.center||l.free,g=l.id==='compact'?7:9,w=(x,y,n,h,f,o=1)=>`<rect x="${x}" y="${y}" width="${n}" height="${h}" rx="${h>3?0:.6}" fill="${f}" opacity="${o}"/>`;let s='',y=l.band?26:l.bar?24:l.id==='compact'?17:20;
 if(l.band)s+=w(0,0,64,19,c)+w(7,6,28,4,'#fff')+w(7,12.5,38,1.6,'#fff',.8);else s+=w(a?18:7,l.id==='compact'?5:7,l.bar?40:28,l.bar?6:4,c)+w(a?13:7,l.id==='compact'?11:l.bar?15:13.5,38,1.6,'#888');
 if(l.bar)s+=w(7,19,50,2,c);for(;y<76;y+=g*2.4){s+=w(7,y,l.up?20:16,2.2,c);if(l.rule||l.free)s+=w(7,y+3.6,50,.7,l.ruleTint?'#bbb':c);for(let i=0;i<3&&y+7+i*g/2.4<80;i++)s+=w(i?10:7,y+6.5+i*g/2.4,[44,46,34][i],1.4,'#999')}
 return `<svg viewBox="0 0 64 83" aria-hidden="true"><rect width="64" height="83" fill="#fff"/>${s}</svg>`};
function picker(){const c=cur(),l=look(c.look),lock=!l.free&&!styles();
 return `<div class="looks" id="looks" style="--rk:${ink(c.ink)}"><h3 id="looks-h">Design</h3><div class="lks" role="group" aria-labelledby="looks-h">${LOOKS.map(x=>`<button type="button" data-look="${x.id}" aria-pressed="${x.id===l.id}"><span class="mi">${mini(x)}${x.free||styles()?'':LOCK}</span>${x.name}</button>`).join('')}</div>
 <div id="fitbox" class="fitb" hidden><button type="button" class="btn alt sm" id="fit" aria-pressed="false">Fit to one page</button><p class="small" id="fit-say" role="status"></p></div>
 <p class="small">${l.say}</p>${l.free?'':`<div class="inks" role="group" aria-label="Color">${INKS.map(i=>`<button type="button" data-ink="${i[0]}" aria-pressed="${i[0]===c.ink}" aria-label="${i[1]}" title="${i[1]}" style="--sw:${i[2]}"><i></i></button>`).join('')}</div>`}
 ${lock?`<div class="tip" id="look-lock"><p><b>You’re trying on ${l.name}.</b> Downloading it comes with premium. ${sale()} Classic is always free.</p><button class="btn alt sm" type="button" data-look="classic">Go back to Classic</button></div>`:''}</div>`}
const opp=id=>A.OPPS.find(o=>o.id===id),jobName=id=>opp(id)?.name||store.get('apps',id)?.name||'';
/* the smallest squeeze that fits, measured on the preview itself */
const fitSt=document.createElement('style');document.head.append(fitSt);let sq=null;
const fitOn=()=>!A.inDemo()&&!!rec().fit,colorOf=(l,c)=>l.free?'#111111':ink(c.ink);
A.fit=put=>{const sh=$('#sheet'),c=cur(),l=look(c.look),say=t=>{const p=$('#fit-say');if(p)p.textContent=t},b=$('#fitbox');sq=null;A.tight=false;sh.className='sheet k-'+l.id;sh.style.setProperty('--rk',ink(c.ink));put();
 const over=sh.offsetHeight>1060,on=fitOn();if(b){b.hidden=A.inDemo()||(!over&&!on);$('#fit').setAttribute('aria-pressed',on)}
 if(!on){say('Your resume runs past one page. This tightens the spacing and never cuts your words.');return}
 if(!over){say('It already fits, so nothing was changed.');return}
 A.tight=true;put();sh.className='sheet k-fit';sh.style.setProperty('--rk',colorOf(l,c));
 for(let i=0;i<=20;i++){sq=squeeze(l,i/20);sq.step=i;fitSt.textContent=rules(sq,'.sheet.k-fit');if(sh.offsetHeight<=1057)break}
 const extra=Math.ceil((sh.offsetHeight-1056)/(sq.lead*4/3));sq.ok=extra<=0;
 say(sq.ok?`It fits. Letters are ${sq.size.toFixed(1).replace('.0','')} point, and no words were cut.`:`Still about ${extra} ${extra===1?'line':'lines'} too long at the smallest size that is easy to read. Cut or shorten a bullet.`)};
const vid=id=>'job.'+id,has=id=>!!store.get('resumes',vid(id));
/* words to work with: the student's pasted post if there was one, otherwise the listing and the field */
function wants(r){if(r.want?.length)return{w:r.want,from:'From the job post you checked'};const o=opp(r.job),f=fld(!o||o.fields.includes('all')||o.fields.includes(S.f)?S.f:o.fields[0]),a=o?T.match([o.name,o.what,o.note,...o.need].join('. '),'',null).want:[];return{w:[...new Set([...a,...f.kw])].slice(0,10),from:`Common in ${f.name.toLowerCase()}. Check the job post below to use its own words`}}
function jobBox(){if(A.inDemo())return'';const r=rec();
 if(r.job){const o=opp(r.job),n=o&&nextDate(o),{w,from}=wants(r),t=plain(),yes=w.filter(k=>T.found(low(t),k)),no=w.filter(k=>!yes.includes(k)),b=store.get('resumes',r.base),old=stale(S.r,b?.body);
  return `<section class="jobv" aria-labelledby="jv-h"><p class="small">Version for a job</p><h2 id="jv-h">${esc(jobName(r.job)||r.title)}</h2>${n?`<p>${{close:'Closes',open:'Opens',event:'Starts'}[n.k]} ${fmt(n.d)}. <a href="#org-${esc(o.id)}">See the listing</a></p>`:''}
  ${on()?`<p><b>${yes.length} of ${w.length} words to show.</b> ${esc(from)}.</p><ul class="chips">${yes.map(k=>`<li class="y">${esc(k)}<span class="vh"> on your resume</span></li>`).join('')}${no.map(k=>`<li>${esc(k)}<span class="vh"> not on your resume yet</span></li>`).join('')}</ul><p class="small">Add only what is true, and back it up with a bullet.</p>
  <div class="row"><button class="btn sm" type="button" id="jv-sort">Put the best matches first</button><button class="btn alt sm" type="button" id="jv-post">Check the job post</button></div>${old.length?`<div class="tip"><p><b>“${esc(b.title)}” has newer contact or school details.</b></p><button class="btn alt sm" type="button" id="jv-sync">Copy them here</button></div>`:''}`:`<p>This version is still yours to edit and download. The matching tools come with premium. ${sale()}</p>`}</section>`}
 const list=store.all('apps').filter(a=>jobName(a.id)&&!['Offer','Not this time'].includes(a.status)&&!(opp(a.id)?.type==='Event')).sort((a,b)=>jobName(a.id).localeCompare(jobName(b.id)));
 return `<section class="jobv" aria-labelledby="jv-h"><h2 id="jv-h">One for each job${on()?'':LOCK}</h2>${!on()?`<p>Pick a job you saved and get its own version, with the words it looks for and your best matching bullets on top. This comes with premium. ${sale()}</p><p class="small">Free for everyone: make a copy by hand, and check it against a job post.</p>`:list.length?`<p>We copy this resume and set it up for the job. Your original stays the same.</p><label>Job from your tracker<select id="jv-pick">${list.map(a=>`<option value="${esc(a.id)}">${esc(jobName(a.id))}${has(a.id)?' (made)':''}</option>`).join('')}</select></label><button class="btn sm" type="button" id="jv-make">Make or open this version</button>`:'<p>Save a listing first, then come back to make its version.</p><a class="btn sm" href="#board">Find internships</a>'}</section>`}
function make(id){if(!jobName(id))return;if(!on()&&!has(id)){toast('Versions for each job come with premium. '+sale());return}
 if(!has(id)){const c=rec(),base=c.job?(store.get('resumes',c.base)?c.base:A.rid()):A.rid(),src=store.get('resumes',base);
  if(!store.get('apps',id))A.setStatus(id,'Getting ready');
  store.set('resumes',vid(id),{title:jobName(id).slice(0,60),body:structuredClone(src?.body||S.r),job:id,base,...(src?.look?{look:src.look,ink:src.ink}:{}),...(src?.fit?{fit:1}:{})});toast('Version made. Now fit it to the job')}
 ui.rid=vid(id);save();peek=null;if(A.cur==='resume'){keep();$('#jv-h')?.scrollIntoView({block:'center'})}else location.hash='resume'}
function paint(){
 if(A.cur==='resume'){const side=$('#r-side'),form=$('.build .form');if(!side||!form)return;const f=document.activeElement,k=f?.dataset?.look?`[data-look="${f.dataset.look}"]`:f?.dataset?.ink?`[data-ink="${f.dataset.ink}"]`:'';
  $('#looks')?.remove();$('.jobv')?.remove();$('#page').insertAdjacentHTML('beforebegin',picker());const row=$('#r-demo').closest('.row').nextElementSibling;row.insertAdjacentHTML('afterend',jobBox());if(k)$(k)?.focus({preventScroll:true});dress()}
 if(A.cur==='tracker')$$('.app[id^="app-"]').forEach(li=>{const id=li.id.slice(4),row=$('details .row',li);if(!row||opp(id)?.type==='Event')return;$('[data-jobv]',li)?.remove();row.insertAdjacentHTML('beforeend',`<button class="btn alt sm" type="button" data-jobv="${esc(id)}">${has(id)?'Open its resume':`Make its resume${on()?'':LOCK}`}</button>`)});
 if(A.cur==='org'){const id=location.hash.slice(5),o=opp(id),a=$('.o-ready a[href="#resume"]');if(!o||!a||o.type==='Event'||closed(o))return;$('[data-jobv]')?.remove();a.insertAdjacentHTML('afterend',`<button class="link jl" type="button" data-jobv="${esc(id)}">${has(id)?'Open your version for this':`Make a version for this${on()?'':LOCK}`}</button>`)}}
function dress(){if($('#sheet'))dispatchEvent(new Event('resize'))}   // redraws, which calls A.fit
for(const v of ['resume','tracker','org']){const was=after[v];after[v]=(...a)=>{was?.(...a);paint();check()}}
const wear=(p)=>{const c={...cur(),...p},l=look(c.look);if(A.inDemo()||(!l.free&&!styles()))peek=c;else{peek=null;store.set('resumes',A.rid(),{title:rec().title||'My resume',body:S.r,look:c.look,ink:c.ink})}paint()};
async function get(kind){const c=cur(),l=look(c.look),m=A.model(),n=A.fileName();
 if(kind==='pdf'){await A.lib('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js','sha384-JcnsjUPPylna1s1fvi1u12X5qjY5OL56iySh75FdtrwhO/SWXgMjoVqcKyIIWOLk');let d=pdf(root.jspdf.jsPDF,m,sq||l,colorOf(l,c));for(let i=(sq?.step??20)+1;sq?.ok&&i<=22&&d.getNumberOfPages()>1;i++)d=pdf(root.jspdf.jsPDF,m,squeeze(l,Math.min(1,i/20)),colorOf(l,c));await A.give(n+'.pdf',d.output('blob'))}
 else{await A.lib('https://unpkg.com/docx@8.5.0/build/index.umd.js','sha384-4xaIisuLEy2lo2HkB2C4rEf7v8jbTb2kuogX6TkuEt9feTWKBSFSOzsqNNbV+sKh');await A.give(n+'.docx',await root.docx.Packer.toBlob(word(root.docx,m,sq?squeeze(l,Math.min(1,(sq.step+1)/20)):l,colorOf(l,c))))}}
/* runs before the page's own click handler, which only knows Classic */
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(A.cur==='resume'&&(d.dl==='pdf'||d.dl==='docx')){const l=look(cur().look);if(l.free&&!sq)return;e.stopPropagation();
  if(!l.free&&!styles()){toast(`${l.name} comes with premium. Classic is free`,['Use Classic',()=>{wear({look:'classic'});$(`[data-dl=${d.dl}]`)?.click()}]);return}
  b.disabled=true;try{await get(d.dl)}catch(er){console.error(er);toast('The download did not finish. Try again, or use Copy text')}b.disabled=false;return}
 if(b.id==='r-demo'){peek=null;return}
 if(b.id==='fit'){store.set('resumes',A.rid(),{title:rec().title||'My resume',body:S.r,fit:rec().fit?0:1});dress();return}
 if(b.id==='r-copy'){const r=rec();setTimeout(()=>{const n=A.rid();if((r.look||r.fit)&&n!==vid(r.job||'')){store.set('resumes',n,{...(r.look?{look:r.look,ink:r.ink}:{}),...(r.fit?{fit:1}:{})});paint()}});return}
 if(d.look)wear({look:d.look});else if(d.ink)wear({ink:d.ink});else if(d.jobv)make(d.jobv);
 else if(b.id==='jv-make')make($('#jv-pick').value);
 else if(b.id==='jv-post'){$('#jm').scrollIntoView({block:'center'});$('#jm').focus({preventScroll:true})}
 else if(b.id==='jv-sort'){const id=A.rid(),old=S.r,r=reorder(old,wants(rec()).w);if(!r.moved){toast('Your best matches are already first');return}store.set('resumes',id,{body:r.body});keep('jv-sort');toast('Best matches are on top',['Undo',()=>{store.set('resumes',id,{body:old});if(A.cur==='resume')keep('jv-sort')}])}
 else if(b.id==='jv-sync'){const id=A.rid(),old=S.r,src=store.get('resumes',rec().base)?.body||{},n=structuredClone(old);for(const k of stale(old,src))n[k]=src[k];store.set('resumes',id,{body:n});keep();$('#jv-sort')?.focus({preventScroll:true});toast('Contact and school details copied',['Undo',()=>{store.set('resumes',id,{body:old});if(A.cur==='resume')keep()}])}
},true);
/* after the match check runs on a job version, keep the skill words it found (never the post) */
document.addEventListener('click',e=>{if(e.target.closest('#jm-go')&&rec().job&&on()&&!A.inDemo()){const t=$('#jm').value;if(t.trim().length<80)return;const w=T.match(t,plain(),fld(S.f)).want;if(w.length){store.set('resumes',A.rid(),{want:w});box()}}if(e.target.closest('[data-have]'))setTimeout(box)});
const box=()=>{if(A.cur!=='resume')return;const o=$('.jobv');if(o)o.outerHTML=jobBox()};
let tm;document.addEventListener('input',e=>{if(A.cur==='resume'&&rec().job&&(e.target.dataset?.r||e.target.dataset?.i)){clearTimeout(tm);tm=setTimeout(box,400)}});
document.addEventListener('change',e=>{if(e.target.id==='r-ver')peek=null},true);
store.on(()=>{if(who!==null&&who!==me())load()});
const pv=A.V.privacy;A.V.privacy=()=>pv().replace('The post is not saved or sent.','The post is not saved or sent. On a premium job version, we keep the skill words found in it with that version.');
if(['resume','tracker','org'].includes(A.cur)){paint();check()}
})(typeof window==='undefined'?globalThis:window);
