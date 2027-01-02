/* The wall: every place that takes your year, sliding past in rows that run against each other.
   Pointing slows it down, dragging throws it, and the pause button stops it. */
{
const {$,$$,esc,S,Y,closed}=App,X=App.x,calm=matchMedia('(prefers-reduced-motion:reduce)'),SPEED=[-34,26,-44,30];
let off=null,paused=false;
const rnd=s=>()=>(s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),((s^s>>>14)>>>0)/4294967296),mod=(a,n)=>((a%n)+n)%n,nm=o=>esc(o.name.replace(/ \(.*/,''));
App.wall=()=>{
  off?.();const w=$('#wall');if(!w)return;
  const seen=new Set(),all=App.OPPS.filter(o=>!o.feed&&!closed(o)&&!(S.ky&&o.anyYear)&&X.fits(o,S.mf,S.my)).sort((a,b)=>S.kf?b.fields.includes(S.f)-a.fields.includes(S.f):0).filter(o=>!seen.has(X.same(o.id))&&seen.add(X.same(o.id))).slice(0,34);
  if(!all.length){w.hidden=true;return}w.hidden=false;
  const yr=S.ky?X.yrs():'college students',cash=all.filter(X.amt).slice(0,6);
  w.innerHTML=`<div class="w-tx"><h2>They take ${yr}${S.kf?` in ${esc(App.fld(S.f).name.toLowerCase())}`:''}.</h2><p>Tap one to see what it needs.</p><button class="stopgo glass" ${calm.matches?'hidden':''}></button><ol class="w-ix" aria-hidden="true">${all.slice(0,11).map(o=>`<li><a tabindex="-1" href="#org-${o.id}" data-x="${o.id}">${nm(o)}</a></li>`).join('')}</ol></div><div class="plane">${all.map(o=>`<a href="#org-${o.id}" draggable="false" data-w="${o.id}"><img ${X.lg(o)} draggable="false" loading="lazy"><span>${nm(o)}</span></a>`).join('')}${cash.map((o,i)=>`<a class="cash c${i%3}" href="#org-${o.id}" draggable="false"><b>${esc(X.amt(o))}</b><span>${nm(o)}</span></a>`).join('')}</div><div class="pane" aria-hidden="true"></div>`;
  const pl=$('.plane',w),btn=$('.stopgo',w),it=[...pl.children],order=it.slice(0,all.length);it.slice(all.length).forEach((c,i)=>order.splice(3+i*6,0,c));
  let W,H,L,U,CW,rows,RW,pos=[],raf=0,then=0,on=false,drag=null,moved=0,v=0,hot=null,held=false,pace=calm.matches?0:1,fly=null;
  function lay(){
    W=w.clientWidth;H=w.clientHeight;const ph=W<760,tx=$('.w-tx',w),r=rnd(41);L=ph?0:tx.offsetWidth;U=ph?tx.offsetHeight:76;CW=ph?164:258;const ch=ph?190:268;
    rows=Math.max(2,Math.round((H-U)/ch));const RH=(H-U)/rows,n=Math.ceil(order.length/rows);RW=Math.max(n*CW,W-L+CW*2.4);
    order.forEach((e,i)=>{const s=Math.min(RH*.6,(ph?112:164)*(.86+r()*.34));e.r=i%rows;e.x=Math.floor(i/rows)*(RW/n)+r()*(CW-s)*.7;e.s=s;e.y=U+e.r*RH+(RH-s*1.12-54)*(.25+r()*.5);e.p=r()*6.3;e.a=(r()*7-3.5).toFixed(1);e.style.width=s+'px';e.b=-1});
    if(pos.length!==rows)pos=Array.from({length:rows},(_,i)=>CW*(1+i*.45));
    const pw=(W-L)*(ph?.62:.6),pn=$('.pane',w);pn.style.cssText=`left:${(L+W-pw)/2}px;width:${pw}px;top:${U+(ph?0:8)}px;bottom:${ph?20:28}px`;draw(0)}
  const at=e=>L-CW*1.15+mod(e.x+pos[e.r],RW);
  function draw(t){const cx=(L+W)/2,k=(W-L)*(W<760?.27:.28);
    for(const e of order){const x=at(e),d=Math.abs(x+e.s/2-cx),b=hot?(e===hot?0:2):d<k?0:d<k*1.5?1:2;e.style.transform=`translate3d(${x.toFixed(1)}px,${(e.y+Math.sin(t/1400+e.p)*5).toFixed(1)}px,0) rotate(${e.a}deg)`;if(b!==e.b)e.dataset.b=e.b=b}}
  function step(t){raf=0;const dt=Math.min(50,t-then||16)/1000;then=t;
    pace+=((paused||held||hot||drag||calm.matches?0:1)-pace)*Math.min(1,dt*5);
    if(fly){const q=Math.min(1,(t-(fly.t??=t))/650);pos[fly.r]=fly.a+fly.d*(1-(1-q)**3);if(q===1)fly=null}
    for(let i=0;i<rows;i++)pos[i]+=SPEED[i%4]*(W<760?.65:1)*pace*dt+(drag?0:v*(1-i*.12));
    v*=.94;if(Math.abs(v)<.05)v=0;draw(calm.matches||paused?0:t);
    if(on&&(!calm.matches&&!paused||pace>.01||v||fly||drag))raf=requestAnimationFrame(step)}
  const wake=()=>{if(on&&!raf){then=0;raf=requestAnimationFrame(step)}};
  const focus=e=>{if(hot===e)return;hot=e;$$('.w-ix a',w).forEach(a=>a.classList.toggle('on',!!e&&a.dataset.x===e.dataset.w));wake();if(!raf)draw(0)};
  const bring=e=>{const d=(L+W)/2-e.s/2-at(e);if(calm.matches){pos[e.r]+=d;draw(0)}else{fly={r:e.r,a:pos[e.r],d};wake()}};
  const label=()=>{btn.textContent=paused?'Start the wall':'Pause the wall'};label();
  btn.onclick=()=>{paused=!paused;label();wake()};
  w.onpointerdown=e=>{if(e.button||e.target.closest('.w-tx'))return;drag=[e.clientX,...pos];moved=0;v=0;fly=null;wake()};
  w.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag[0];if(!moved&&Math.abs(dx)<6)return;if(!moved){moved=1;w.classList.add('drag');try{w.setPointerCapture(e.pointerId)}catch{}focus(null)}
    v=dx+drag[1]-pos[0];for(let i=0;i<rows;i++)pos[i]=drag[i+1]+dx*(1-i*.12)};
  w.onpointerup=w.onpointercancel=()=>{if(!drag)return;drag=null;w.classList.remove('drag');if(calm.matches)v=0;v=Math.max(-42,Math.min(42,v));wake();setTimeout(()=>moved=0,0)};
  w.onclick=e=>{if(moved){e.preventDefault();e.stopPropagation()}};
  w.onpointerover=e=>{if(e.pointerType==='touch'||drag)return;held=!!e.target.closest('.w-ix');const a=e.target.closest('.plane a'),x=e.target.closest('[data-x]');focus(a||(x&&order.find(o=>o.dataset.w===x.dataset.x))||null);if(x&&hot)bring(hot)};
  w.onpointerleave=()=>{held=false;focus(null)};
  w.onfocusin=e=>{const a=e.target.closest('.plane a');if(a?.matches(':focus-visible')){pl.scrollLeft=w.scrollLeft=0;focus(a);bring(a)}};
  w.onfocusout=e=>{if(!w.contains(e.relatedTarget))focus(null)};
  w.onwheel=e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();for(let i=0;i<rows;i++)pos[i]-=e.deltaX*(1-i*.12);wake();if(!raf)draw(0)}};
  const ro=new ResizeObserver(lay),io=new IntersectionObserver(x=>{on=x.at(-1).isIntersecting;wake()});ro.observe(w);io.observe(w);lay();App.glass?.();
  off=()=>{ro.disconnect();io.disconnect();on=false;cancelAnimationFrame(raf);off=null};
};
const home=App.after.home;App.after.home=()=>{home?.();App.wall()};
addEventListener('hashchange',()=>setTimeout(()=>App.cur!=='home'&&off?.(),0));
}
