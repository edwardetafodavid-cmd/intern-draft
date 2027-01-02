/* Drop in a finished resume. It is read on this device and never uploaded.
   The first half has no page code, so it can be tested: text in, builder fields out. Anything it is unsure of goes on a check list, never a guess. */
(function(root){
const BUL=/^\s*(?:[•●▪■◦‣∙·❖➢➤►✓*]|[-–—](?=\s)|o(?=\s{1,4}[A-Z])|\uf0b7|\uf0a7)\s*/;
const MON='(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?|Spring|Summer|Fall|Autumn|Winter)\\.?';
const PT=`(?:${MON}\\s*,?\\s*(?:\\d{4}|[’']\\d{2})|\\d{1,2}/\\d{4}|(?:19|20)\\d{2})`,NOW='(?:Present|Current|Now|Ongoing)';
const DATE=new RegExp(`\\(?((?:Expected\\s+)?(?:${PT}|${MON}(?=\\s*[-–—]))(?:\\s*(?:[-–—]|to)\\s*(?:${PT}|${NOW}))?)\\)?`,'i'),RANGE=new RegExp(`${PT}|${NOW}`,'i');
const HEAD=[['edu',/^(education|academic background|education (and|&) (honors|training))$/],['cert',/^(certifications?|licen[sc]es?|certifications? (and|&) licen[sc]es?|licen[sc]es? (and|&) certifications?|clinical certifications)$/],
 ['skills',/^((technical|core|key|professional|relevant|additional|computer|language)? ?skills?( (and|&) (interests|abilities|tools|languages|certifications))?|core competencies|competencies|languages|technologies)$/],
 ['honors',/^(honou?rs?|awards?|(honou?rs?|awards?|achievements?|scholarships?) (and|&) (honou?rs?|awards?|achievements?|scholarships?)|achievements?|scholarships?)$/],
 ['course',/^(relevant )?course ?work|courses$/],
 ['lead',/^(leadership.*|activities.*|extracurriculars?.*|campus involvement|involvement|volunteer.*|community.*|student (organizations|involvement|leadership)|service|athletics|athletic experience|organizations?|memberships?|affiliations?|professional affiliations)$/],
 ['proj',/^((academic|personal|selected|relevant|class|technical|key)? ?projects?|research( experience| projects?)?|portfolio|publications?)$/],
 ['exp',/^(((professional|work|relevant|related|clinical|teaching|industry|additional|other|internship|field|student teaching|sports?|career)( and \w+)? )?(experience|history)|employment( history)?|work|internships?|experiences?|clinical rotations?)$/],
 ['sum',/^(summary|objective|profile|professional (summary|profile)|career (objective|summary)|about( me)?|career objective)$/],['skip',/^(references?( available.*)?|interests?|hobbies)$/]];
const heading=s=>{const t=s.replace(/[:_|.\s]+$/,'').replace(/^[\s_|]+/,'').replace(/\s+/g,' ').trim();if(!t||t.length>48||BUL.test(s)||/\d{3}|@/.test(t))return null;const spaced=/^(\S ){3,}\S$/.test(t)?t.replace(/ /g,''):t;const l=spaced.toLowerCase();return HEAD.find(h=>h[1].test(l))?.[0]||null};
const clean=s=>s.replace(/[\u00a0\u2002-\u200a]/g,' ').replace(/[\u200b\ufeff]/g,''),trim=s=>s.replace(/^[\s,|–—·•-]+|[\s,|–—·•-]+$/g,'').replace(/ {2,}/g,' ');
const ST='Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming|Ontario|Quebec|Alberta|British Columbia|Nova Scotia|New Brunswick|Manitoba|Saskatchewan|Canada|United Kingdom|Jamaica|Nigeria|Bahamas';
const place=new RegExp(`^(?:[A-Z][A-Za-z.'’ -]+,\\s*(?:[A-Z]{2}|D\\.C\\.|${ST})(?:,? (?:USA?|Canada))?|Remote|Hybrid|Virtual)$`);
const ORG=/\b(university|college|school|inc|llc|company|corp|department|center|centre|hospital|club|association|society|council|agency|bank|store|restaurant|athletics|foundation|institute|office|team|church|museum|library|lab|group|services|media|market)\b/i,ROLE=/\b(intern|assistant|manager|associate|coordinator|president|captain|member|volunteer|director|analyst|engineer|developer|tutor|mentor|coach|cashier|server|representative|ambassador|lead|leader|secretary|treasurer|chair|specialist|technician|researcher|editor|writer|aide|officer|instructor|counselor|athlete|founder|designer|creator|convener|organizer|clerk|teacher|nurse|worker|supervisor|consultant|host|staff|fellow|advisor|producer)\b/i;
/* one job: its title lines plus bullets */
function entry(heads,bul,check,k){let dates='',where='',parts=[];
  for(let h of heads){const m=h.match(DATE);if(m&&RANGE.test(m[1])&&!dates){dates=m[1].replace(/\s*(?:-|—|–|\bto\b)\s*/i,' – ');h=h.replace(m[0],'\t')}
    for(let p of h.split(/\t| {3,}|\s*[|•·]\s*|\s+[–—]\s+|\s+-\s+/)){p=trim(p);if(!p)continue;if(!where&&place.test(p)){where=p;continue}
      const m=p.match(/^(.*?),\s*([A-Z][A-Za-z.' ]+,\s*[A-Z]{2})$/);if(m&&!where){where=m[2];p=trim(m[1])}
      const c=p.split(/,\s+/);if(c.length===2&&ROLE.test(c[0])!==ROLE.test(c[1])&&c.every(x=>x.length>2))parts.push(...c);else parts.push(p)}}
  let [role='',org='',...more]=parts;if(org&&((ROLE.test(org)&&!ROLE.test(role))||(ORG.test(role)&&!ORG.test(org)&&!ROLE.test(role))))[role,org]=[org,role];
  if(more.length)org=[org,...more].join(', ');if(role&&!dates)check.push(`Dates for ${role}`);if(role&&!org&&k!=='proj')check.push(`Company or group for ${role}`);
  return{role,org,place:where,dates,bul:bul.join('\n')}}
function entries(ls,check,k){const out=[];let heads=[],bul=[],x0=null;const flush=()=>{if(heads.length||bul.length)out.push(entry(heads,bul,check,k));heads=[];bul=[];x0=null};
  for(const l of ls){const t=l.t;if(!t.trim()){if(bul.length)l.gap=1;continue}
    if(BUL.test(t)){bul.push(trim(t.replace(BUL,'')));x0=l.x;continue}
    const dated=DATE.test(t),low=/^[a-z(&$\d]/.test(t.trim());
    if(bul.length){const last=bul[bul.length-1],indent=x0!=null&&l.x!=null&&l.x>x0+2;if(!dated&&(indent||(low&&l.x==null)||(l.x==null&&/[,;]$|\b(and|the|of|to|for|with|a|in|by|on)$/i.test(last)))){bul[bul.length-1]=last+' '+t.trim();continue}flush()}
    else if(heads.length&&dated&&heads.some(h=>DATE.test(h)))flush();
    else if(heads.length>=1&&heads.some(h=>DATE.test(h))&&t.trim().length>70&&!/\t/.test(t)){bul.push(t.trim());continue}
    heads.push(t)}
  flush();
  for(const e of out)if(e.bul)e.bul=e.bul.split('\n').map(s=>s.trim()).filter(Boolean).join('\n');return out}
/* Many PDFs draw their bullet dots as shapes, so the text has none. Then the indent shows where bullets are, and a full line shows where one wraps. */
function dots(L){const P=L.filter(l=>l.x!=null&&l.end!=null);if(P.length<12)return L;const right=Math.max(...P.map(l=>l.end)),wraps=(p,l)=>p?.end!=null&&p.end+(p.end-p.x)/Math.max(p.t.length,1)*(l.t.trim().split(/\s/)[0].length+1)>right-2,low=l=>/^[a-z(&]/.test(l.t.trim());
  const left=Math.min(...P.map(l=>l.x)),seen=x=>P.filter(l=>Math.abs(l.x-x)<1.5).length,drawn=!L.some(l=>BUL.test(l.t)),out=[];
  const inb=l=>drawn&&l.x!=null&&l.x>left+5&&l.x<left+60&&seen(l.x)>2&&!heading(l.t)&&!/\t/.test(l.t);let p=null,pin=false;
  for(const l of L){const b=inb(l);if(p&&wraps(p,l)&&(b?pin&&(low(l)||!/[.!?]$/.test(p.t.trim())):!pin&&drawn&&low(l)&&!/\t/.test(l.t)&&l.x!=null&&Math.abs(l.x-p.x)<1.5))out[out.length-1].t+=' '+l.t.trim();else out.push({...l,t:b?'• '+l.t.trim():l.t});p=l;pin=b}
  return out}
function parse(lines){const L=dots(lines.map(l=>typeof l==='string'?{t:clean(l)}:{...l,t:clean(l.t)})),check=[],sec={top:[]};let cur='top';
  for(const l of L){const h=heading(l.t);if(h){cur=h;sec[h]=sec[h]||[];continue}const m=l.t.match(/^\s*([A-Za-z &]{4,40}):\s+(\S.*)$/),k=m&&heading(m[1]);if(k&&['skills','cert','honors','course'].includes(k)&&!['exp','proj','lead'].includes(cur)){(sec[k]=sec[k]||[]).push({...l,t:m[2]});continue}sec[cur].push(l)}
  const all=L.map(l=>l.t).join('\n'),top=sec.top.map(l=>l.t).filter(t=>t.trim()),r={name:'',email:'',phone:'',city:'',li:'',port:'',school:'',degree:'',grad:'',gpa:'',course:'',honors:'',skills:'',certs:'',sum:'',more:'',exp:[],proj:[],lead:[]};
  r.email=(all.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/)||[''])[0];r.phone=(top.join('\n').match(/(?:\+?\d{1,2}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/)||[''])[0].trim();
  r.li=(all.match(/(?:www\.)?linkedin\.com\/in\/[\w%-]+/i)||[''])[0].replace(/^www\./i,'');r.port=(top.join(' ').replace(r.email,'').match(/\b(?:https?:\/\/)?(?:www\.)?(?!linkedin)[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|io|dev|me|net|org|co|app|site|ca)(?:\/[\w./-]*)?/ig)||[]).find(u=>!/linkedin/i.test(u))||'';
  const nm=top.find(t=>!/@|\d{3}|linkedin|http/i.test(t)&&trim(t).split(/\s+/).length<=5&&/^[\p{L}]/u.test(trim(t)));if(nm){const n=trim(nm.split(/\t|\|/)[0]);r.name=n===n.toUpperCase()?n.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()):n}
  const ct=top.flatMap(t=>t.split(/\t|\||•|·| {3,}/)).map(trim).find(p=>/^[A-Z][A-Za-z.'’ ]+,\s*[A-Z][A-Za-z.]+(?:\s+\d{5})?$/.test(p)&&p!==r.name);if(ct)r.city=ct.replace(/\s+\d{5}$/,'');
  const edu=(sec.edu||[]).map(l=>l.t).filter(t=>t.trim()),ej=edu.join('\n');
  r.gpa=(ej.match(/GPA[:\s]*([0-4]\.\d{1,2}(?:\s*\/\s*4(?:\.0+)?)?)/i)||ej.match(/([0-4]\.\d{1,2}(?:\s*\/\s*4(?:\.0+)?)?)\s*(?:cumulative\s*)?GPA/i)||['',''])[1].replace(/\s/g,'');
  const pe=edu.flatMap(t=>t.replace(BUL,'').split(/\t| {3,}|\s*\|\s*/)).map(trim).filter(Boolean),noDate=s=>trim(s.replace(DATE,'').replace(/\b(expected|graduation|anticipated|class of)\b:?/ig,'').replace(/\(\s*\)/,''));
  const sc=pe.find(p=>/\b(university|college|institute|school|academy)\b/i.test(p)&&!/^(bachelor|b\.|school of)/i.test(p))||'';r.school=noDate(sc).replace(/\s+[–—-]\s+.*$/,'').replace(/,\s*[A-Z][A-Za-z. ]+,\s*[A-Z]{2}$/,'');
  const dg=pe.find(p=>/\b(bachelor|master|associate|B\.?\s?[AS]\.?\b|B\.?B\.?A|B\.?F\.?A|B\.?S\.?N|M\.?B\.?A|M\.?[AS]\.\b|major|degree)/i.test(p)&&!/^(relevant|gpa|minor)/i.test(p));r.degree=dg?noDate(dg.replace(/[,;(]?\s*(cumulative )?GPA.*$/i,'')):'';
  const gd=ej.match(new RegExp(`(?:Expected|Anticipated|Graduat\\w*|Class of)[^\\n]{0,25}?(${PT})`,'i'));const ds=[...ej.matchAll(new RegExp(PT,'ig'))].map(m=>m[0]);r.grad=gd?`Expected ${gd[1]}`:ds[ds.length-1]||'';if(gd&&!/expected|anticipated/i.test(gd[0]))r.grad=gd[1];
  const val=(re,a)=>{const l=a.find(t=>re.test(t.replace(BUL,'')));return l?trim(l.replace(BUL,'').replace(re,'')):''};
  const flat=k=>(sec[k]||[]).map(l=>trim(l.t.replace(BUL,''))).filter(Boolean);
  r.course=val(/^(relevant )?course ?work\s*:?\s*/i,edu)||flat('course').join(', ');r.honors=[val(/^(honou?rs?|awards?)( (and|&) \w+)?\s*:\s*/i,edu),...flat('honors')].filter(Boolean).join(', ')||(ej.match(/Dean[’']s List[^\n]*/i)||[''])[0].trim();
  r.skills=flat('skills').map(t=>t.replace(/^[A-Z][A-Za-z &/]{2,28}:\s*/,'')).join(', ').replace(/\s*[;•|]\s*/g,', ').replace(/,\s*,/g,',').replace(/\.?,\s*$/,'');r.certs=flat('cert').join('\n');
  r.sum=flat('sum').join(' ');
  const eb=[];let ex=null;for(const l of sec.edu||[]){if(BUL.test(l.t)){eb.push(trim(l.t.replace(BUL,'')));ex=l.x??null}else if(ex!=null&&l.x>ex+2)eb[eb.length-1]+=' '+l.t.trim();else ex=null}
  r.more=eb.filter(t=>t&&!/^(relevant )?course ?work|^(honou?rs?|awards?)\b.{0,12}:|^GPA/i.test(t)&&![r.honors,r.degree,r.school].includes(t)&&t!==r.course).join('\n');
  for(const k of ['exp','proj','lead'])r[k]=entries(sec[k]||[],check,k);
  const L2=[['name','Your name'],['email','Email'],['phone','Phone number'],['school','School'],['degree','Degree and major'],['grad','Graduation date']];for(const [k,n] of L2.reverse())if(!r[k])check.unshift(n);
  if(!r.exp.length)check.push('Experience section');
  const found=['email','phone','school','degree','skills'].filter(k=>r[k]).length+r.exp.length;
  for(const k of ['exp','proj','lead'])if(!r[k].length)r[k]=[{}];return{r,check:[...new Set(check)].slice(0,8),found}}
/* Word files are zips. Read one file out of it with the browser's own unzip. */
async function unzip(buf,name){const v=new DataView(buf),u=new Uint8Array(buf);let e=buf.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw 0;let p=v.getUint32(e+16,true);const n=v.getUint16(e+10,true);
  for(let i=0;i<n;i++){const m=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),us=v.getUint32(p+24,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),at=v.getUint32(p+42,true);
    if(new TextDecoder().decode(u.subarray(p+46,p+46+nl))===name){if(us>2e7)throw 0;const s=at+30+v.getUint16(at+26,true)+v.getUint16(at+28,true),d=u.subarray(s,s+cs);return m?new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():new TextDecoder().decode(d)}p+=46+nl+xl+cl}throw 0}
const xt=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(n)).replace(/&amp;/g,'&');
const docx=async b=>{const x=await unzip(b,'word/document.xml');return[...x.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].flatMap(m=>{const p=m[0],t=[...p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:(?:br|cr)\/>/g)].map(a=>a[1]!=null?xt(a[1]):a[0].includes('tab')?'\t':'\n').join('');return(/<w:numPr>|ListBullet|ListParagraph/.test(p)&&t.trim()&&!BUL.test(t)?'• '+t:t).split('\n')})};
/* rebuild lines from where the words sit on the page */
function pdfLines(items){const rows=[];for(const it of items){if(!it.str)continue;const x=it.transform[4],y=it.transform[5],h=Math.abs(it.transform[3])||10;let r=rows.find(r=>Math.abs(r.y-y)<h*.35);if(!r)rows.push(r={y,h,a:[]});r.a.push({x,w:it.width,s:it.str})}
  rows.sort((a,b)=>b.y-a.y);const out=rows.map(r=>{r.a.sort((a,b)=>a.x-b.x);let s='',end=null;for(const i of r.a){if(!i.s.trim()&&i.w>r.h*2.5){s+='\t';end=i.x+i.w;continue}const g=end==null?0:i.x-end;s+=(g>r.h*1.8?'\t':g>r.h*.18&&!/\s$/.test(s)&&!/^\s/.test(i.s)?' ':'')+i.s;end=i.x+i.w}return{t:s,x:r.a.find(i=>i.s.trim())?.x??0,end}}).filter(l=>l.t.trim());
  const split=out.filter(l=>/\t/.test(l.t)&&!DATE.test(l.t)&&l.t.split('\t').every(p=>p.trim().length>18)).length;return{lines:out,columns:out.length>12&&split/out.length>.3}}
root.Dropin={parse,docx,pdfLines,heading,entries};
if(typeof document==='undefined')return;
/* ---------- on the resume page ---------- */
const A=root.App,{$,esc,store,ui,save,toast,lib}=A;let msg='',busy=false,note=null;
async function readFile(f){if(f.size>8e6)throw new Error('That file is over 8 MB. Save a smaller copy and try again.');const n=f.name.toLowerCase(),b=await f.arrayBuffer(),sig=new TextDecoder('latin1').decode(new Uint8Array(b,0,Math.min(5,b.byteLength)));
  if(sig==='%PDF-'){await lib('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js','sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e');await lib('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js','sha384-SnzOobpRMLXZ52iJvZm/C0fYw0OQemTXzTjIsdsfMcrCtCEe9qgzxTd3RSklO5x2');
    let d;try{d=await root.pdfjsLib.getDocument({data:b,isEvalSupported:false,useSystemFonts:true}).promise}catch(e){throw new Error(e?.name==='PasswordException'?'That PDF has a password. Save a copy without one and try again.':'That PDF would not open. Try the Word version, or paste the text.')}
    const ls=[];let col=false;for(let i=1;i<=Math.min(d.numPages,5);i++){const x=pdfLines((await(await d.getPage(i)).getTextContent()).items);ls.push(...x.lines);col=col||x.columns}if(ls.map(l=>l.t).join('').replace(/\s/g,'').length<80)throw new Error('That PDF is a picture, so there are no words to read. Try the Word version, or paste the text.');return{ls,col}}
  if(sig.startsWith('PK')){try{return{ls:await docx(b)}}catch{throw new Error('That Word file would not open. Save it as a PDF and try again.')}}
  if(/\.(txt|md)$/.test(n)||f.type==='text/plain')return{ls:new TextDecoder().decode(b).split(/\r?\n/)};throw new Error(/\.(doc|pages)$/.test(n)?'Save that file as a PDF or .docx first, then drop it here.':'Use a PDF, a Word file (.docx) or plain text.')}
function put({ls,col},title){const {r,check,found}=parse(ls);if(found<2)throw new Error('We could not tell the sections apart. Paste the text below, with headings like Education and Experience.');if(col)check.unshift('Your resume has two columns, so some lines may be mixed up');
  const id='d'+Date.now().toString(36);store.set('resumes',id,{title:title.replace(/\.[a-z]+$/i,'').replace(/[_-]+/g,' ').slice(0,60)||'My old resume',body:r,fit:1});ui.rid=id;save();note={id,check,n:r.exp.filter(e=>e.role).length+r.proj.filter(e=>e.role).length+r.lead.filter(e=>e.role).length};msg='';A.keep();A.steps?.reveal('#drop-done');$('#drop-done')?.focus();$('#drop-done')?.scrollIntoView({block:'center'})}
const go=async(fn,title)=>{if(busy)return;busy=true;msg='';say('Reading your resume…');try{put(await fn(),title)}catch(e){msg=e?.message||'That file did not open. Try pasting the text.';say(msg,1)}busy=false},say=(t,bad)=>{for(const m of [$('#drop-m'),$('#drop-t2')])if(m){m.textContent=t;m.className=bad?'bad':''}};
const box=()=>note&&note.id===ui.rid?`<section class="tip" id="drop-done" tabindex="-1"><h2 style="font-size:28px">Your resume is in.</h2><p>We found ${note.n} ${note.n===1?'job or activity':'jobs and activities'}. Your original file is unchanged, and this is saved as its own version.</p>${note.check.length?`<p style="margin-top:12px"><b>Check these by hand:</b></p><ul>${note.check.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:''}<div class="bet-sum"></div><p style="margin-top:12px">Next, pick a design, then work through the tips under the preview.</p><div class="row" style="margin-top:14px"><button class="btn sm" id="drop-look">Pick a design</button><button class="btn alt sm" id="drop-tips">See the tips</button></div></section>`
 :`<section class="drop" id="dropbox" aria-labelledby="drop-h"><h2 id="drop-h">Upload your old resume</h2><p>Choose the file or drop it here. We fill in the builder, then you pick the design and fix what the tips point out.</p><div class="row" style="margin-top:14px"><label class="btn sm">Choose a file<input type="file" id="drop-f" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"></label><span class="small mute">PDF, Word or text</span></div><p id="drop-m" role="status" class="${msg?'bad':''}">${esc(msg)}</p><details><summary>Paste the text instead</summary><label>Resume text<textarea id="drop-t" rows="6"></textarea></label><button class="btn sm" id="drop-p" style="margin-top:10px">Fill in the builder</button></details><p class="small mute">Your file is read on this device. We never receive it.</p></section>`;
const mount=()=>{if(A.inDemo())return;if(!$('#up-top'))$('.head .lead')?.insertAdjacentHTML('afterend','<p style="margin-top:20px"><label class="btn" id="up-top">Upload your old resume<input type="file" id="drop-g" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"></label></p><p id="drop-t2" role="status" style="margin-top:10px"></p>');$('#drop-done')?.remove();$('#dropbox')?.remove();$('.build>.form')?.insertAdjacentHTML('afterbegin',box())};
const was=A.after.resume;A.after.resume=(...a)=>{was?.(...a);mount()};
if(A.cur==='resume')mount();   // opened or refreshed straight on this page
document.addEventListener('change',e=>{const f=['drop-f','drop-g'].includes(e.target.id)&&e.target.files[0];if(f)go(()=>readFile(f),f.name);if(e.target.id==='drop-g')e.target.value=''});
document.addEventListener('click',e=>{const id=e.target.closest('button')?.id;if(id==='drop-p'){const t=$('#drop-t').value;if(t.trim().length<80)say('Paste the whole resume first.',1);else go(async()=>({ls:t.split(/\r?\n/)}),'My old resume')}
  else if(id==='drop-look')$('#looks')?.scrollIntoView({block:'start',behavior:'smooth'});else if(id==='drop-tips')$('#coach')?.scrollIntoView({block:'center',behavior:'smooth'})});
for(const ev of ['dragover','dragleave','drop'])document.addEventListener(ev,e=>{if(A.cur!=='resume'||!e.dataTransfer?.types?.includes('Files'))return;e.preventDefault();$('#dropbox')?.classList.toggle('over',ev==='dragover');const f=ev==='drop'&&e.dataTransfer.files[0];if(f&&!A.inDemo())go(()=>readFile(f),f.name)});
})(typeof window==='undefined'?globalThis:window);
