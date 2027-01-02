/* The friends picture: ID badges on lanyards, a bit of group chat, and one empty badge waiting for a friend.
   In a real community everyone shows their own character, or their initial until they make one. */
{
const LOOK={maya:'4.2.0.1.2.0',jordan:'1.0.1.0.1.1',amina:'3.8.7.2.0.3'},C=App.char,face=k=>C.draw(LOOK[k],'face');
const mePic=()=>C.photo()?`<span>${C.img(C.photo())}</span>`:C.mine()?`<span style="background:#8FE0D2">${C.draw(C.mine(),'face')}</span>`:`<span class="cy">${C.shadow()}</span>`;
const BG={maya:'#FF9CC0',jordan:'#FFC933',amina:'#CDB6F5'},INK=['#FF9CC0','#FFC933','#CDB6F5','#8FE0D2'];
const badge=(c,inner,label,sub='')=>`<span class="cb ${c}"><i class="cl"></i><span class="cc"><i class="ch"></i><span class="cp">${inner}</span><b>${label}</b>${sub?`<small>${sub}</small>`:''}</span></span>`;
const pal=(k,n,c)=>badge(c,`<span style="background:${BG[k]}">${face(k)}</span>`,n);
/* the promise, as a picture */
const plus='<span class="cx"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span>';
const scene=()=>{const n=App.invited?.list().at(-1);return `<div class="cart">
 <div class="cr back" aria-hidden="true">${pal('maya','Maya','b1')}${pal('jordan','Jordan','b2')}${pal('amina','Amina','b3')}</div>
 <div class="cr front"><button class="cbtn" data-make aria-label="${C.any()?'Change your badge picture':'Add your badge picture'}">${badge('b4',mePic(),C.any()?'You':'Make yours')}</button><button class="cbtn" data-inv aria-label="${n?'Invite another friend':'Invite a friend'}">${n?badge('b5 cn',`<span class="cy ci" style="background:#8FE0D2">${App.esc([...n][0].toUpperCase())}</span>`,App.esc(n)):badge('b5 ce',plus,'Your friend?')}</button></div>
 <span class="cm m1" aria-hidden="true">I just saved FOX Sports</span><span class="cm m2" aria-hidden="true">wait send me that</span><span class="cm m3" aria-hidden="true">ok we’re both applying 🔥</span></div>`};
/* a real community: everyone is in the picture, and the empty badge sends the invite. Very big groups end with a "+12" badge that goes to the full list. */
const FULL=24;
const crew=(g,esc)=>{const all=[...g.people.filter(p=>p.me),...g.people.filter(p=>!p.me)],have=all.map(p=>p.name.toLowerCase()),W=(App.invited?.list()||[]).filter(n=>!have.includes(n.toLowerCase()));
  const k=Math.min(8,Math.max(0,FULL-1-all.length)),w=k?W.slice(-k):[],room=FULL-1-w.length,l=all.length>room?all.slice(0,room-1):all,more=all.length-l.length,own=C.any()||all.length>6?'You':'Make yours';
  const him=(p,i)=>p.me?`<button class="cbtn" data-make aria-label="${C.any()?'Change your badge picture':'Add your badge picture'}">${badge('',mePic(),own)}</button>`:badge('',C.img(p.photo)?`<span>${C.img(p.photo)}</span>`:p.look?`<span style="background:${INK[i%4]}">${C.draw(p.look,'face')}</span>`:`<span style="background:${INK[i%4]}" class="cy ci">${esc([...p.name][0]?.toUpperCase()||'?')}</span>`,esc(p.name));
  return `<div class="cart real"><div class="cr">${[...l.map(him),...w.map(n=>badge('cw',`<span class="cy ci">${esc([...n][0].toUpperCase())}</span>`,esc(n),'Invited')),...(more?[`<button class="cbtn" data-cmore aria-label="See all ${all.length} people">${badge('co',`<span class="cy ci">+${more}</span>`,'See all')}</button>`]:[]),`<button class="cbtn" data-inv aria-label="Invite a friend">${badge('ce',plus,'Add one')}</button>`].map(h=>`<span class="cq">${h}</span>`).join('')}</div></div>`};
/* zoom out: pick the biggest badge that lets everyone fit in the frame with nobody covered. Only when badges reach the smallest readable size does the picture grow taller instead. */
const plan=(n,W,H,big,min=60)=>{let best=null,last=null;for(let c=1;c<=n;c++){const w=Math.min(big,W/(c+.1*(c-1))),r=Math.ceil(n/c),h=w*.5+r*(w*1.11+9+Math.max(13,w*.145)*1.1)+(r-1)*w*.2;if(w<min&&last)break;last={c,w,r};if(h<=H&&(!best||w>best.w+.5))best=last}return best||last};
const fit=k=>{const q=[...k.querySelectorAll('.cq')],W=k.clientWidth;if(!q.length||!W)return;const ph=innerWidth<=760,p=plan(q.length,W-2,ph?430:560,ph?112:136),w=Math.floor(p.w*10)/10;k.style.setProperty('--w',w+'px');k.classList.toggle('many',p.r>1);
  k.firstElementChild.style.maxWidth=Math.ceil(p.c*w+(p.c-1)*w*.1)+1+'px';q.forEach((e,i)=>{const r=Math.floor(i/p.c);e.style.zIndex=p.r-r;e.classList.toggle('up',!r)})};
const sized='ResizeObserver'in window?new ResizeObserver(l=>l.forEach(e=>fit(e.target))):null;
document.addEventListener('click',e=>{if(e.target.closest('[data-cmore]'))document.querySelector('.g-p')?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
const mini=()=>`<span class="cz" aria-hidden="true">${['maya','jordan','amina'].map(k=>`<i style="background:${BG[k]}">${face(k)}</i>`).join('')}</span>`;
App.crewArt={scene,crew,mini,mePic,plan};
const p=document.getElementById('pals');if(p)p.innerHTML=mini()+'Friends';
/* badges drop in once, when the picture is on screen */
const io='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.25}):null;
const seen=()=>document.querySelectorAll('.cart:not(.in):not([data-w])').forEach(c=>{c.dataset.w=1;if(c.classList.contains('real')){fit(c);sized?.observe(c)}io?io.observe(c):c.classList.add('in')});
new MutationObserver(seen).observe(document.getElementById('main'),{childList:true,subtree:true});seen();
}
