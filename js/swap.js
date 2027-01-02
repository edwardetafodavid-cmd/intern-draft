/* Inside a community: who applied to the most this week, and the resume swap.
   A resume only goes up when its owner presses the button, and contact details stay out of it (the server checks again). */
{
const ON=!/swap=off/.test(location.search);
const {$,$$,esc,store,toast,after}=App,C=App.char,INK=['#FFB9CF','#F7D58B','#8FE0D2','#CDBBF5'],SEEN='intern-draft-notes-seen';
let L=null,of='',at=0,had=0,open='',busy=false,said={};
const s=(v,n=600)=>typeof v==='string'?v.slice(0,n):'',arr=v=>Array.isArray(v)?v:[],rd=()=>{try{return JSON.parse(localStorage.getItem(SEEN))||{}}catch{return{}}};
const face=(p,i=0)=>`<span class="fc" style="background:${INK[i%4]}" aria-hidden="true">${p.me&&C.photo()?C.img(C.photo()):C.img(p.photo)||(p.me&&C.mine()?C.draw(C.mine(),'face'):p.look?C.draw(p.look,'face'):`<b>${esc([...p.name][0]?.toUpperCase()||'?')}</b>`)}</span>`;
const who=(g,id)=>g.people.find(p=>p.id===id),G=()=>App.groups?.now();

/* ---------- leaderboard ---------- */
const board=g=>{if(!ON)return'';if(g.people.length<2)return `<section class="band g-soon"><div class="wrap"><h2>When a friend joins, you unlock:</h2><ul><li><b>The weekly leaderboard.</b> See who applies to the most.</li><li><b>The resume swap.</b> Read each other’s resumes and leave notes.</li></ul></div></section>`;
  const on=g.people.map((p,i)=>({...p,i})).filter(p=>typeof p.week==='number').sort((a,b)=>b.week-a.week||b.last-a.last||a.i-b.i),max=Math.max(1,...on.map(p=>p.week)),sum=on.reduce((n,p)=>n+(p.me&&!g.share?0:p.week),0),hid=g.people.filter(p=>typeof p.week!=='number').length,me=on.find(p=>p.me),
    old=on.filter(p=>p.last>0&&!(p.me&&!g.share)).sort((a,b)=>b.last-a.last),tie=old.filter(p=>p.last===old[0]?.last),show=on.slice(0,8);if(me&&!show.includes(me))show.push(me);
  const mon=(d=>(d.setDate(d.getDate()-(d.getDay()+6)%7),App.T.iso(d)))(new Date()),loose=store.all('apps').filter(a=>a.status==='Applied'&&a.applied>=mon&&!App.proof.checked(a)&&App.OPPS.some(o=>o.id===a.id&&!App.closed(o))).length;
  let rank=0,prev=-1;const pos=new Map(on.map((p,i)=>{if(p.week!==prev){rank=i+1;prev=p.week}return[p.id,rank]}));
  return `<section class="band g-lb" aria-labelledby="lb-h"><div class="wrap"><h2 id="lb-h">Who applied this week?</h2><p class="lead">${sum?`${sum} ${sum===1?'application':'applications'} together so far. It starts over every Monday.`:'Nobody yet. The first one takes the top spot. It starts over every Monday.'}</p>
  <ol class="lb">${show.map(p=>`<li${p.me?' class="me"':''}>${face(p,p.i)}<div><p><b>${esc(p.me?'You':p.name)}</b>${p.week&&pos.get(p.id)===1?'<span class="chip">Top this week</span>':''}</p><i style="width:${p.week?Math.max(6,p.week/max*100):0}%"></i>${p.me&&!g.share?'<span class="small">Only you see yours. Turn on sharing below to join in.</span>':''}</div><strong>${p.week}<span class="vh"> applied</span></strong></li>`).join('')}</ol>
  <p class="small">${tie.length?`Last week: ${tie.slice(0,3).map(p=>esc(p.me?'you':p.name)).join(' and ')} on top with ${tie[0].last}. `:''}${hid?`${hid} ${hid===1?'person keeps theirs':'people keep theirs'} private. `:''}To count, open an application from here, then tell us you finished.${loose?` You marked ${loose} by hand, so ${loose===1?'it doesn’t':'they don’t'} count yet. Open ${loose===1?'it':'them'} from <a href="#tracker">your tracker</a> to fix that.`:''}</p>
  <div class="row"><a class="btn" href="#${store.all('apps').some(a=>a.status==='Saved')?'saved':'board'}">Apply to one now</a><button class="btn alt" data-sw="dare">Dare the group chat</button></div></div></section>`};

/* ---------- resume swap ---------- */
const real=()=>{const r=App.S.r||{};return !App.inDemo()&&!!(r.school||r.degree||['exp','proj','lead'].some(k=>arr(r[k]).some(x=>x.role||x.bul)))};
/* what friends would see: the sections only. The name line and the contact line are never copied */
const mine=()=>({out:App.model().out.map(x=>({h:s(x.h,60),it:arr(x.it).map(i=>({a:s(i.a,200),b:s(i.b,120),c:s(i.c,200),p:s(i.p,1500),l:arr(i.l).map(l=>s(String(l),500))}))}))});
const paper=b=>arr(b?.out).map(x=>`<h4>${esc(s(x?.h,60))}</h4>${arr(x?.it).map(i=>`<div class="ri">${s(i?.a)?`<p class="ra"><b>${esc(s(i.a))}</b>${s(i.b)?`<span>${esc(s(i.b))}</span>`:''}</p>`:''}${s(i?.c)?`<p>${esc(s(i.c))}</p>`:''}${s(i?.p,1500)?`<p>${esc(s(i.p,1500))}</p>`:''}${arr(i?.l).length?`<ul>${arr(i.l).map(l=>`<li>${esc(s(l))}</li>`).join('')}</ul>`:''}</div>`).join('')}`).join('');
const ago=t=>{const d=Math.floor((Date.now()-t)/864e5);return d<1?'today':d===1?'yesterday':`${d} days ago`},cnt=n=>n===1?'1 note':`${n} notes`;
const desk=g=>{if(!ON||g.people.length<2)return'';const l=of===g.id&&L,my=l&&l.find(x=>x.me),o=l?l.filter(x=>!x.me):[];
  return `<section class="band tint g-sr" aria-labelledby="sr-h" id="swap"><div class="wrap"><h2 id="sr-h">Swap resumes.</h2><p class="lead">Put yours up, read a friend’s, and leave one note that helps.</p>${!l?'<p>Loading…</p>':`<ul class="srs">
  <li class="mine">${my?`<h3>Yours is up</h3><p>${my.notes.length?`${cnt(my.notes.length)} from your friends.`:'No notes yet. Leave a friend one, and ask for one back.'}</p><div class="row"><button class="btn" data-sw="read" data-id="${my.id}">${my.notes.length?'Read my notes':'See mine'}</button><button class="btn alt sm" data-sw="up">Put up my newest</button></div>`:`<h3>Get notes on yours</h3><p>${real()?'Only this group sees it. We leave off your last name, email, phone, home city and links.':'Build your resume first. Upload your old one and it takes a few minutes.'}</p><div class="row">${real()?'<button class="btn" data-sw="up">Put my resume up</button>':'<a class="btn" href="#resume">Build my resume</a>'}</div>`}</li>
  ${o.map(x=>{const p=who(g,x.m);if(!p)return'';const did=x.notes.some(n=>n.me);return `<li>${face(p,g.people.indexOf(p))}<h3>${esc(p.name)}’s resume</h3><p>${x.ask?`“${esc(x.ask)}”`:`Up since ${ago(x.at)}.`}</p><div class="row"><button class="btn${did?' alt':''}" data-sw="read" data-id="${x.id}">${did?'Read it again':x.notes.length?'Read it':'Be the first to help'}</button></div></li>`}).join('')}</ul>${o.length?'':`<p class="small" style="margin-top:18px">No friend has put theirs up yet. <button class="link" data-sw="ask">Ask the group chat</button></p>`}`}</div></section>`};

const box=document.createElement('dialog');box.id='sw';box.setAttribute('aria-labelledby','sw-h');document.body.append(box);
const TIPS=['Add a number here: ','Say what you did first: ','Fix the spelling: ','Too long, try cutting: ','This part is strong: '];
function read(id){const g=G(),x=L?.find(r=>r.id===id);if(!g||!x)return box.close();const p=who(g,x.m);open=id;if(x.me){const o=rd();o[g.id]=Date.now();try{localStorage.setItem(SEEN,JSON.stringify(o))}catch{}}
  box.innerHTML=`<div class="sw-in"><div class="sw-t"><h2 id="sw-h" tabindex="-1">${x.me?'Your resume':esc(p?.name||'A friend')+'’s resume'}</h2><button class="btn alt sm" data-sw="x">Close</button></div>${x.ask?`<p class="tip">${x.me?'You asked':'They asked'}: “${esc(x.ask)}”</p>`:''}<div class="rp">${paper(x.body)}</div>
  <h3>${x.notes.length?cnt(x.notes.length):x.me?'No notes yet':'Leave the first note'}</h3>${x.notes.length?`<ul class="nt">${x.notes.map(n=>{const w=who(g,n.m);return `<li>${w?face(w,g.people.indexOf(w)):''}<div><p><b>${n.me?'You':esc(w?.name||'A friend')}</b>${n.ok?'<span class="chip">Helped</span>':''}</p><p>${esc(n.note)}</p><div class="row">${x.me?`<button class="link" data-sw="ok" data-id="${n.id}" aria-pressed="${n.ok}">${n.ok?'Undo':'This helped'}</button>`:''}${x.me||n.me?`<button class="link" data-sw="cut" data-id="${n.id}">Delete</button>`:''}</div></div></li>`}).join('')}</ul>`:''}
  ${x.me?`<div class="row"><a class="btn" href="#resume" data-sw="fix">Fix my resume</a><button class="btn alt" data-sw="off">Take mine down</button></div>`:`<form id="sw-n" class="form"><div class="tp" role="group" aria-label="Start with">${TIPS.map((t,i)=>`<button type="button" data-tip="${i}">${t.replace(/: $/,'')}</button>`).join('')}</div><label>Your note<textarea id="sw-v" required minlength="2" maxlength="400" rows="3" placeholder="One thing they should change, or one thing that works"></textarea></label><div><button class="btn">Send the note</button></div></form>`}</div>`;
  if(!box.open)box.showModal();$('#sw-h').focus({preventScroll:true})}
function put(){if(!real())return void(location.hash='resume');const was=L?.find(x=>x.me);
  box.innerHTML=`<form id="sw-p" class="sw-in form"><div class="sw-t"><h2 id="sw-h" tabindex="-1">This is what they’ll see.</h2></div><p>Only people in ${esc(G().name)} can read it. Your last name, email, phone, home city and links are not in it.</p><div class="rp">${paper(mine())}</div><label>What do you want help with? (optional)<input id="sw-a" maxlength="120" autocomplete="off" value="${esc(was?.ask||'')}" placeholder="Are my bullets strong enough?"></label><div class="row mk-f"><button class="btn">Put it up</button><button type="button" class="btn alt" data-sw="x">Not now</button></div></form>`;
  if(!box.open)box.showModal();$('#sw-h').focus({preventScroll:true})}
const redo=()=>{if(App.cur==='friends'&&!/^(INPUT|TEXTAREA)$/.test($('#main').contains(document.activeElement)&&document.activeElement.tagName))App.keep()};
async function go(fn,a,msg){const g=G();if(busy||!g)return null;busy=true;try{L=await store.rpc(fn,a);of=g.id;at=Date.now();if(msg)toast(msg);redo();return L}catch(e){toast(e instanceof TypeError?'No connection. Check your internet and try again.':e.message);return null}finally{busy=false}}
async function load(){const g=G();if(!ON||!store.user||!g||g.people.length<2||of===g.id&&Date.now()-at<6e4&&(g.noted||0)===had)return;const id=g.id,nt=g.noted||0;try{const r=await store.rpc('swap_list',{p_group:id});if(G()?.id!==id)return;const same=of===id&&JSON.stringify(r)===JSON.stringify(L);L=r;of=id;at=Date.now();had=nt;if(!same)redo()}catch{const p=$('#swap .wrap>p:last-child');if(p&&of!==id)p.textContent='We could not load the resumes. Try again in a minute.'}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-tip]');if(t){const v=$('#sw-v');v.value=TIPS[t.dataset.tip];v.focus();return}
  const b=e.target.closest('[data-sw]');if(!b)return;const d=b.dataset,g=G(),k=d.sw;
  if(k==='x'||k==='fix')box.close();else if(k==='read')read(d.id);else if(k==='up')put();
  else if(k==='dare'){const n=g.people.find(p=>p.me)?.week||0;App.share.out(g.name,n?`I’ve applied to ${n} ${n===1?'internship':'internships'} this week. Beat that.`:'Whoever applies to the most internships this week wins. I’m in.',App.groups.link(g))}
  else if(k==='ask')App.share.out(g.name,`Put your resume up in ${g.name}. I’ll leave you notes if you leave me some.`,App.share.HOME+'#friends');
  else if(k==='ok')go('swap_ok',{p_note:d.id}).then(r=>r&&read(open));else if(k==='cut')go('swap_note_off',{p_note:d.id},'Note deleted').then(r=>r&&read(open));
  else if(k==='off')go('swap_off',{p_group:g.id},'Your resume is down').then(r=>r&&box.close())});
document.addEventListener('submit',async e=>{const id=e.target.id;if(id!=='sw-n'&&id!=='sw-p')return;e.preventDefault();const b=$('.btn',e.target);
  if(id==='sw-n'){const v=$('#sw-v').value.trim();if(v.length<2)return;b.disabled=true;if(await go('swap_note',{p_resume:open,p_note:v},'Sent. That’s a good friend'))read(open);else b.disabled=false}
  else{b.disabled=true;if(await go('swap_put',{p_group:G().id,p_body:mine(),p_ask:$('#sw-a').value},'It’s up. Now help a friend with theirs'))box.close();else b.disabled=false}});
box.addEventListener('click',e=>{if(e.target===box&&!$('#sw-v')?.value)box.close()});
/* one short heads-up when a friend leaves a note */
function tell(){for(const g of App.groups?.list||[]){if(!g.noted||g.noted<=(rd()[g.id]||0)||said[g.id]===g.noted||App.cur==='friends')continue;said[g.id]=g.noted;toast('A friend left a note on your resume',['Read it',()=>{App.groups.pick(g.id);location.hash='friends'}]);return}}
store.on(()=>{if(!store.user){L=null;of='';at=0;said={};if(box.open)box.close()}});
App.swap={on:ON,board,desk,load,tell};
}
