/* The coaching rules. No page code in here, so every rule can be tested. */
(function(root){
const VERBS='achieved acted administered advised analyzed answered arranged assembled assisted audited authored balanced built calculated captained cared charted cleaned coached collaborated collected communicated competed completed composed conducted cooked coordinated counseled created cut debugged delivered demonstrated designed developed directed documented drafted drove earned edited educated engineered entered established evaluated examined explained facilitated filmed fixed founded fundraised gathered generated greeted grew guided handled hosted identified implemented improved increased inspected installed interviewed introduced investigated launched led logged maintained managed mapped marketed measured mentored modeled monitored negotiated observed operated ordered organized oversaw painted performed photographed planned planted prepared presented processed produced programmed promoted proposed published raised ran recorded recruited redesigned reduced referred repaired reorganized reported represented researched resolved restocked reviewed revised sampled saved scheduled secured served shot simplified sold solved sorted sourced spoke started streamlined studied supervised supported surveyed taught tested tracked trained translated tutored updated volunteered won wrote selected scripted hired welcomed called pitched distributed responded scored timed marked refereed officiated juggled oriented protected set owned contributed provided ensured'.split(' ').filter((v,i,a)=>a.indexOf(v)===i);
/* Present tense is right for a job you still have: "run" and "ran" are both strong. */
const IRR={built:'build',cut:'cut',set:'set',drove:'drive',grew:'grow',led:'lead',oversaw:'oversee',ran:'run',sold:'sell',shot:'shoot',spoke:'speak',taught:'teach',won:'win',wrote:'write'};
const NOWV=new Map(VERBS.flatMap(v=>{if(IRR[v])return[[IRR[v],v]];const s=v.replace(/ed$/,''),o=[s,s+'e'];if(/i$/.test(s))o.push(s.slice(0,-1)+'y');if(/([a-z])\1$/.test(s))o.push(s.slice(0,-1));return o.map(x=>[x,v])}));
const words=s=>String(s||'').trim().split(/\s+/).filter(Boolean), low=s=>String(s||'').toLowerCase();
/* one bullet in, a list of plain fixes out */
function coach(b,all=[],now){
  const out=[],w=words(b),first=low(w[0]).replace(/[^a-z]/g,'');
  if(!w.length)return out;
  if(/\[[^\]]*\]/.test(b))out.push('Fill in the part in brackets with your own details.');
  if(/^(responsible for|duties|helped|worked on|worked with|was|were|did|tasked|assisted with|in charge of)\b/i.test(b))out.push('Start with what you did. Swap the opening for a verb like led, built, served or organized.');
  else if(!VERBS.includes(first)&&!/\[/.test(w[0])){const past=NOWV.get(first);if(!past)out.push('Start with an action verb, like led, built or organized.');else if(now===false)out.push(`This one has ended, so use the past tense: “${past[0].toUpperCase()+past.slice(1)}”.`)}
  if(/\b(i|my|me|we|our)\b/i.test(b))out.push('Drop “I”, “my” and “we”. Resumes leave them out.');
  if(!/\d/.test(b)&&!/\[/.test(b))out.push('Add a number: how many, how often, how much or how long.');
  if(w.length>32)out.push(`Trim it. This is ${w.length} words, and under 30 is easier to scan.`);
  else if(w.length<6)out.push('Say a little more: what was it for, and what changed?');
  const v=low(b).match(/\b(various|many|several|stuff|things|a lot|etc|tasks|hard-?working|team player|successfully)\b/);
  if(v)out.push(`“${v[0]}” is vague. Name the actual thing.`);
  if(all.filter(x=>low(words(x)[0]).replace(/[^a-z]/g,'')===first).length>2)out.push(`“${w[0]}” starts more than two bullets. Vary it.`);
  return out;
}
/* Same facts, resume words. "I was responsible for managing the front desk" becomes "Managed the front desk".
   It only swaps the wording. It never adds a number, a result or a job the student did not write. '' = leave it alone. */
/* verbs that only add a d: manage, managed */
const ADDE=new Set('achieved advised analyzed arranged balanced cared coached collaborated communicated competed completed composed coordinated created demonstrated determined educated evaluated examined facilitated generated guided handled hired improved increased introduced investigated juggled managed measured negotiated observed operated organized photographe produced promoted proposed raised reduced reorganized resolved revised sampled saved scheduled scored secured served simplifie solved sourced streamlined supervised timed translated updated contributed provided officiated refereed invoiced graded welcomed processed assembled calculated fundraised prepared distributed ensured'.split(' ').filter(v=>!'coached photographe simplifie refereed graded processed'.split(' ').includes(v))),TWIN=/^(debugged|mapped|planned|programmed|logged|referred)$/;
const BASE=v=>IRR[v]||(!/ed$/.test(v)?v:/ied$/.test(v)?v.slice(0,-3)+'y':TWIN.test(v)?v.slice(0,-3):ADDE.has(v)?v.slice(0,-1):v==='refereed'?'referee':v.slice(0,-2));
const ING=new Map(VERBS.flatMap(v=>{const b=BASE(v);return[[(/[^e]e$/.test(b)?b.slice(0,-1):/^(debug|map|plan|program|log|refer|run|cut|set|win)$/.test(b)?b+b.slice(-1):b)+'ing',v]]}));
const FOLK='customers|guests|students|kids|children|patients|clients|fans|teammates|visitors|members|families|residents|campers|people';
const SWAP=[[/^worked as (a|an|the) /i,['Served as $1 ','Serve as $1 ']],[/^(?:was|am) (a|an|the) /i,['Served as $1 ','Serve as $1 ']],[/^(?:worked|working|work) with /i,['Collaborated with ','Collaborate with ']],[/^(?:worked|working|work) on /i,['Contributed to ','Contribute to ']],
 [/^(?:helped|help|helping)(?: out)? with /i,['Supported ','Support ']],[/^(?:assisted|assist) with /i,['Supported ','Support ']],[new RegExp(`^(?:helped|help) (${FOLK})(?= (?:with|in|at|on|during)\\b|[.,]|$)`,'i'),['Assisted $1','Assist $1']],
 [/^(?:took|take) care of /i,['Cared for ','Care for ']],[/^(?:looked|look) after /i,['Cared for ','Care for ']],[/^(?:dealt|deal) with /i,['Handled ','Handle ']],[/^(?:kept|keep) track of /i,['Tracked ','Track ']],[/^(?:came|come) up with /i,['Developed ','Develop ']],[/^put together /i,['Assembled ','Assemble ']],[/^(?:talked|talk) (?:to|with) /i,['Spoke with ','Speak with ']],[/^(?:made|make) sure /i,['Ensured ','Ensure ']],[/^(?:made|make) /i,['Created ','Create ']],[/^(?:gave|give) /i,['Provided ','Provide ']],[/^did /i,['Completed ','Complete ']]];
function better(b,now){
  const was=String(b||'').trim().replace(/\s+/g,' ');if(words(was).length<3||/\[|__/.test(was))return'';const t=now===true?1:0,big=x=>x[0].toUpperCase()+x.slice(1),say=v=>big(t?BASE(v):v);
  let s=was.replace(/^(?:so |basically |also )+/i,'').replace(/^(?:my (?:duties|job|role|tasks?) (?:was|were|included?|is|are)(?: to)? )/i,'~').replace(/^(?:I|we)(?:['’](?:m|ve)| was able to| had to| got to| have| am)? /i,'').replace(/\b(?:really|basically|very) /gi,'').replace(/^~/,'duty ');
  const open=/^(?:(?:was |were |am )?(?:responsible for|in charge of|tasked with)|duty|was|were|am|helped|help) /i,m=s.match(open);
  if(m){const rest=s.slice(m[0].length),w=words(rest)[0]||'',g=ING.get(low(w)),helped=/^help/i.test(m[0]),duty=/responsible|charge|tasked|duty/i.test(m[0]);
    if(g&&!helped)s=say(g)+rest.slice(w.length);
    else if(duty&&NOWV.has(low(w)))s=say(NOWV.get(low(w)))+rest.slice(w.length);
    else if(duty&&/ing$/i.test(w))s=(t?'Handle ':'Handled ')+rest;
    else if(duty&&/^(the|a|an|all|our|my|\d)/i.test(rest))s=(t?'Handle ':'Handled ')+rest;
    else if(helped&&NOWV.has(low(w))&&!/^(people|staff)$/i.test(w))s=(t?'Collaborate to ':'Collaborated to ')+low(w)+rest.slice(w.length)}
  for(const [re,to] of SWAP)if(re.test(s)){s=s.replace(re,to[t]);break}
  const f=words(s)[0]||'',p=NOWV.get(low(f));if(now===false&&p&&!/^of$/i.test(words(s)[1])&&!VERBS.includes(low(f)))s=big(p)+s.slice(f.length);
  s=s.replace(/\b(?:my|our)\b/gi,'the').replace(/ i /g,' ').trim();if(!s)return'';s=big(s);
  return low(s)===low(was)?'':s}
/* job post match: which known skills the post names, and whether the resume says them too */
const EXTRA='Excel|PowerPoint|Word|Google Sheets|Google Workspace|Tableau|Power BI|Salesforce|CRM|SQL|Python|Java|JavaScript|TypeScript|React|C++|C#|HTML|CSS|Git|Linux|AWS|Azure|Docker|REST APIs|Machine learning|Data entry|Data analysis|Data visualization|Statistics|SPSS|MATLAB|SolidWorks|AutoCAD|Revit|GIS|Adobe Photoshop|Adobe Illustrator|Adobe Premiere Pro|Adobe InDesign|Final Cut Pro|Figma|Canva|CapCut|Photography|Videography|Copywriting|Copyediting|SEO|Google Analytics|Social media|Email marketing|Content creation|Market research|Event planning|Event operations|Project management|Budgeting|Forecasting|Financial modeling|Accounting|Auditing|QuickBooks|Bookkeeping|Customer service|Sales|Cold calling|Fundraising|Grant writing|Public speaking|Presentations|Written communication|Verbal communication|Teamwork|Leadership|Problem solving|Time management|Attention to detail|Organization|Research|Legal research|Policy analysis|Lesson planning|Classroom management|Tutoring|CPR|BLS|Patient care|Vital signs|EMR|HIPAA|Lab safety|Pipetting|PCR|Microscopy|Quality control|Lean|Six Sigma|Food safety|ServSafe|Point-of-sale|Scheduling|Inventory|Spanish|French|Bilingual|Driver’s license'.split('|');
const SAME={'Excel':['ms excel','microsoft excel','spreadsheets','spreadsheet'],'Problem solving':['problem-solving','problem solver','solve problems'],'Teamwork':['team player','team-oriented','work in a team','collaborative','collaboration','collaborate'],'Written communication':['writing skills','written and verbal','written communication skills'],'Verbal communication':['verbal and written','written and verbal','oral communication','communication skills'],'Attention to detail':['detail-oriented','detail oriented'],'Time management':['prioritize','multitask','multiple deadlines'],'Organization':['organizational skills','organized','highly organized'],'Social media':['instagram','tiktok','social platforms'],'Presentations':['present findings','presenting','presented','presentation'],'Point-of-sale':['pos system','point of sale','point-of-sale systems'],'EMR':['electronic health records','electronic medical records','epic','cerner','ehr'],'REST APIs':['rest api','restful'],'Public speaking':['speak in public'],'PowerPoint':['microsoft powerpoint'],'Driver’s license':["driver's license",'driver license'],'BLS':['basic life support'],'Leadership':['led','leading','lead a team'],'Customer service':['guest service','customer experience','customers'],'Tutoring':['tutored','tutor'],'Research':['researched'],'Scheduling':['scheduled'],'Budgeting':['budget','budgets'],'Fundraising':['raised $','fundraised']};
const has=(t,k)=>{const e=low(k).replace(/’/g,"'").replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return new RegExp(`(^|[^a-z0-9])${e}(?=$|[^a-z0-9+#])`,'i').test(t)};
const found=(t,k)=>[k,...(SAME[k]||[])].some(x=>has(t,x));
function match(post,resume,field){
  const p=low(post).replace(/’/g,"'"),r=low(resume).replace(/’/g,"'"),pool=[...new Map([...EXTRA,...(field?.skills||[]).map(s=>s.replace(/\s*\(.*\)/,'')),...(field?.kw||[])].map(k=>[low(k),k])).values()];
  const want=pool.filter(k=>found(p,k)),yes=want.filter(k=>found(r,k)),no=want.filter(k=>!yes.includes(k));
  const rules=String(post).split(/(?<=[.!?;])\s+|\n+/).map(s=>s.replace(/^[\s•\-–*]+/,'').trim()).filter(s=>s.length>8&&s.length<320&&/\b(citizen|citizenship|work authorization|authorized to work|sponsor|visa|gpa|must be|required|enrolled|graduat|sophomore|junior|senior|deadline|apply by|transcript|cover letter|portfolio|references?|driver)\b/i.test(s)).slice(0,8);
  return {want,yes,no,rules,enough:want.length>=4};
}
function linkedin(head,about,ctx){
  const h=String(head||'').trim(),a=String(about||'').trim(),n=words(a).length,kw=ctx.kw||[],hk=kw.filter(k=>found(low(h),k)),ak=kw.filter(k=>found(low(a),k));
  return [
   [h.length>=30&&h.length<=220,h.length>220?'Headline is over 220 characters':'Headline uses the space (30 to 220 characters)'],
   [!!h&&!/^\s*(student|freshman|sophomore|junior|senior)\s*(at|@)\s*[^|,]*$/i.test(h),'Headline says more than “student at” your school'],
   [hk.length>0,hk.length?`Headline has a search word: ${hk[0]}`:`Headline has a word recruiters search, such as ${kw[0]}`],
   [n>=40&&n<=300,`About is 40 to 300 words (yours is ${n})`],
   [/\b(i|i'm|i’m|my)\b/i.test(a),'About sounds like a person: uses “I”'],
   [/\d/.test(a),'About includes a real number or result'],
   [ak.length>=2,`About uses two or more field words (${ak.length} so far)`],
   [/(looking for|seeking|open to|hoping to|excited to|interested in)/i.test(a),'About says what you want next'],
   [/(message|reach|connect|email|contact)/i.test(a),'About invites people to reach out'],
   [!!(h||a)&&!/\[[^\]]*\]/.test(h+a),'No brackets left to fill in']];
}
const PARTS=[['s','Situation','Where were you, and what was going on?'],['t','Task','What needed to happen, and what was your part?'],['a','Action','What did you do, step by step? This is the longest part.'],['r','Result','What changed? Add a number and what you learned.']];
function story(x){
  const out=[],n=k=>words(x[k]).length,total=PARTS.reduce((s,p)=>s+n(p[0]),0);
  for(const [k,l] of PARTS)if(n(k)<5)out.push(`${l} needs a sentence.`);
  if(!out.length){
    if(n('a')<n('s')+n('t'))out.push('Spend more time on what you did than on the background.');
    if(!/\d/.test(x.r))out.push('Add a number to the result.');
    if(/\bwe\b/i.test(x.a)&&!/\bI\b/.test(x.a))out.push('Say “I” in the action, so they know your part.');
    if(total>300)out.push(`About ${Math.round(total/140*10)/10} minutes out loud. Aim for two.`);
  }
  return {fix:out,secs:Math.round(total/140*60),done:!out.length};
}
/* what to do this week, from the tracker */
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const gap=(a,b)=>Math.round((Date.UTC(...a.split('-').map((x,i)=>i===1?x-1:+x))-Date.UTC(...b.split('-').map((x,i)=>i===1?x-1:+x)))/864e5);
function week(apps,today){
  const out=[];
  for(const a of apps){
    if(['Saved','Getting ready'].includes(a.status)&&a.due){const n=gap(a.due,today);if(n>=0&&n<=10)out.push({id:a.id,n,t:`${a.name} closes ${n===0?'today':n===1?'tomorrow':`in ${n} days`}`});else if(n<0)out.push({id:a.id,n:90,t:`${a.name} has closed. Update its status`})}
    if(a.follow){const n=gap(a.follow,today);if(n<=7&&!['Offer','Not this time'].includes(a.status))out.push({id:a.id,n:Math.max(n,0),t:`Follow up on ${a.name}${n<0?' (overdue)':n===0?' today':` in ${n} day${n===1?'':'s'}`}`})}
    else if(a.status==='Applied'&&a.applied&&gap(today,a.applied)>=14)out.push({id:a.id,n:3,t:`No news from ${a.name} in ${gap(today,a.applied)} days. Send one polite note`});
  }
  return out.sort((x,y)=>x.n-y.n);
}
/* "Did you apply?" and "Did you hear back?", from the tracker. A question comes due once the closing date has passed,
   or on the follow-up date if there is no closing date. askOn = don't ask before this day. noAsk = never ask. */
function questions(apps,today){const out=[];
  for(const a of apps){const k=['Saved','Getting ready'].includes(a.status)?'apply':a.status==='Applied'?'hear':'';if(!k||a.noAsk||a.type==='Event')continue;
    const from=a.closed?(a.closed<today?a.closed:''):a.follow&&a.follow<=today?a.follow:'';if(!from||a.askOn&&a.askOn>today)continue;out.push({id:a.id,k,on:a.askOn>from?a.askOn:from})}
  return out.sort((x,y)=>x.on<y.on?-1:x.on>y.on?1:x.id<y.id?-1:1)}
/* which closing date a saved listing is about. was = the date when it was saved, now = the date the board has today.
   A move of six months or more is next year's round, so the student's own round is still the old date. A smaller move is an extension. */
const round=(was,now)=>!was||!now?now||was||'':gap(now,was)>180?was:now;
const csvCell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return /[",\n\r]/.test(s)?`"${s.replace(/"/g,'""')}"`:s};
/* The four facts on every listing card, always in this order. now = today as 2027-01-31 */
const ASK='Not listed',YN={fr:'freshmen',so:'sophomores',jr:'juniors',sr:'seniors'},MON='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const four=(o,now)=>{const d=s=>`${MON[+s.slice(5,7)-1]} ${+s.slice(8)}`,ys=Object.keys(YN).filter(k=>o.years.includes(k)).map(k=>YN[k]),up=(o.dates||[]).filter(x=>x.d>=now),c=up.find(x=>x.k==='close'),e=up.find(x=>x.k==='event'),est=o.src==='est',past=!up.length&&!o.roll&&!est;
 const year=/class year depends on the role/i.test(o.note||'')?'Depends on the role':o.anyYear||!ys.length?ASK:ys.length===4?'All years':(ys.length<3?ys.join(' and '):ys.slice(0,-1).join(', ')+' and '+ys.at(-1)).replace(/^./,x=>x.toUpperCase());
 const cit={us:'Citizens and permanent residents',usc:'US citizens only',auth:'US work authorization needed',open:'International students welcome'}[o.cit]||ASK;
 const more=x=>x.t?(/^to /.test(x.t)?' ':', ')+x.t:'',when=past?'Closed for now':c?(est?'About ':'')+d(c.d)+more(c):e?(est?'About ':'')+d(e.d)+more(e):o.roll&&!(o.feed&&/^open now$/i.test(o.roll))&&!/no (deadline|closing date) (listed|posted)$/i.test(o.roll)?o.roll:up[0]&&est?'About '+d(up[0].d):ASK;
 const kind=o.type==='Event'?'Where':o.type==='Scholarship'?'Award':o.type==='Course'?'Cost':'Pay';
 return[['Class year',year],['Citizenship',cit],[o.type==='Event'&&!c?'Date':'Deadline',when],[kind,!o.pay||/^see /i.test(o.pay)?ASK:o.pay]]};
root.Tools={four,questions,round,VERBS,isVerb:w=>VERBS.includes(w)||NOWV.has(w),coach,better,match,found,linkedin,story,PARTS,week,iso,gap,csvCell,words};
})(typeof window==='undefined'?globalThis:window);
