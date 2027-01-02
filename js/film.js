/* The home page film: a work badge opens, shows what is inside, then prints your year and field.
   Frames are rendered in Blender (dev/badge/badge.py). Scrolling moves through them. */
{
const {$,after}=App;
const calm=matchMedia('(prefers-reduced-motion:reduce)'),tall=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)');
/* face: where the finished badge sits in the last frame, in frame pixels */
const SETS={l:{n:160,w:1440,h:900,face:[508,196,424,673],see:[[640,440],[740,410],[850,380]]},p:{n:160,w:720,h:1280,face:[204,317,311,495],see:[[290,520],[350,500],[405,480]]}},bank={};
/* when each picture was taken (thousandths). There are more where the badge moves fast, so every step is the same size (dev/badge/badge.py) */
const AT=[0,67,113,142,162,175,184,192,199,205,210,216,220,225,230,234,238,242,246,250,254,258,262,266,269,273,277,281,285,289,293,298,302,306,311,316,322,327,334,341,350,361,382,448,521,580,594,602,610,616,622,627,632,636,640,644,647,650,654,657,660,662,665,668,670,672,675,677,679,681,684,686,688,690,692,694,695,697,699,701,703,704,706,708,710,712,713,715,717,718,720,722,724,725,727,728,730,732,734,735,737,738,740,742,744,745,747,748,750,752,754,755,757,759,760,762,764,766,768,770,772,774,776,777,779,781,784,786,788,790,792,794,796,799,802,804,806,809,812,815,818,821,824,828,831,835,839,843,847,851,856,860,866,871,877,884,892,902,928,1000].map(v=>v/1000);
const spot=t=>{let a=0,b=AT.length-1;while(b-a>1){const m=a+b>>1;AT[m]<=t?a=m:b=m}return a+Math.min(1,Math.max(0,(t-AT[a])/(AT[b]-AT[a])))};
const HOLD=.86;   /* the last part of the scroll keeps the finished badge still */
/* the sky is one flat colour at a time, from night to morning */
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const SKY=[[0,'#110630'],[0.32,'#1C0C45'],[0.52,'#3A1A78'],[0.68,'#7B2D90'],[0.77,'#E2507F'],[0.86,'#FF8468'],[0.94,'#FFB295'],[1,'#FFDACC']].map(a=>[a[0],hx(a[1])]);
const CITY=[['#28125A','#F79AA0'],['#1C0C45','#B0449A'],['#0D0428','#3A1A78']].map(a=>a.map(hx)),SUN=[hx('#F0442A'),hx('#FF7443')];
const SCENES=[[-1,.13],[.235,.35],[.375,.475],[.5,.595],[.79,2]];
/* every year prints its own card: a colour from the day's sky and one foil ring for each year in school */
const CARD={fr:['#EFE6FB','#7A2FC4',1],so:['#F8D488','#8A4708',2],jr:['#0F4F5C','#F2C27E',3],sr:['#1C0C45','#FFC4D9',4]},LINEAR=v=>v*v*(3-2*v);
function finish(im,s,y){
  const c=document.createElement('canvas');c.width=s.w;c.height=s.h;const g=c.getContext('2d',{willReadFrequently:true}),[X,Y,A,B]=s.face,[col,foil,n]=CARD[y]||CARD.fr,k=hx(col),m=10;g.drawImage(im,0,0,s.w,s.h);
  let d;try{d=g.getImageData(X-m,Y-m,A+m*2,B+m*2)}catch{return im}
  /* dye only the bright card, so the leather, the metal and the strap keep their own colours */
  const p=d.data;for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const e=i/4,u=e%(A+m*2)-m,w=(e/(A+m*2)|0)-m;if(w<B*.072&&u>A*.405&&u<A*.6)continue;const l=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)/255,q=LINEAR(Math.max(0,Math.min(1,(Math.min(p[i],p[i+1],p[i+2])/255-.55)/.25))),v=Math.min(1.080,l*1.030);for(let j=0;j<3;j++)p[i+j]=p[i+j]*(1-q)+Math.min(255,k[j]*v)*q}
  g.putImageData(d,X-m,Y-m);
  g.save();g.beginPath();g.roundRect(X,Y,A,B,A*.07);g.clip();g.globalCompositeOperation='source-atop';g.strokeStyle=foil;g.lineWidth=A*.0085;
  for(let i=0;i<n;i++){g.beginPath();g.arc(X+A*.99,Y+B*.995,A*(.1+i*.062),0,7);g.stroke()}
  if(n===4){g.lineWidth=A*.007;g.beginPath();g.roundRect(X+A*.028,Y+A*.028,A*.944,B-A*.056,A*.05);g.globalAlpha=.9;g.save();g.beginPath();g.rect(X,Y+B*.105,A,B);g.clip();g.beginPath();g.roundRect(X+A*.028,Y+A*.028,A*.944,B-A*.056,A*.05);g.stroke();g.restore()}
  g.restore();return c}
let stop=null;
/* the phone's own bars and the page behind the film take the film's colour, then go back to the page's */
let skin='';const tint=c=>{if(c===skin)return;skin=c;document.body.style.backgroundColor=c;document.querySelector('meta[name=theme-color]')?.setAttribute('content',c||'#EFE6FB')};
const pad=i=>String(i).padStart(3,'0');
function load(k){
  if(bank[k])return bank[k];const s=SETS[k],im=[],b=bank[k]={im,on:null};
  const get=i=>new Promise(r=>{if(im[i])return r();const x=new Image();x.onload=()=>{im[i]=x;b.on?.();r()};x.onerror=r;x.src=`img/${k}/${pad(i)}.webp`});
  (async()=>{await get(0);await get(s.n-1);
    /* every eighth frame first, then fill the gaps, so scrolling works right away */
    const q=[];for(const g of [8,4,2,1])for(let i=0;i<s.n;i+=g)if(!q.includes(i))q.push(i);
    /* a phone gets the first 20 now and the rest when the first scroll or touch comes, so opening the page costs little data */
    if(k==='p'&&scrollY<8){const rest=q.splice(20);await Promise.all(Array.from({length:4},async()=>{while(q.length)await get(q.shift())}));await new Promise(r=>{for(const e of ['scroll','touchstart','pointerdown'])addEventListener(e,r,{once:true,passive:true})});q.push(...rest)}
    await Promise.all(Array.from({length:6},async()=>{while(q.length)await get(q.shift())}))})();
  return b;
}
const near=(im,i)=>{for(let d=0;d<im.length+99;d++){if(im[i-d])return im[i-d];if(im[i+d])return im[i+d]}};
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t)),rgb=a=>`rgb(${a.join(',')})`;
function sky(t){let i=1;while(i<SKY.length-1&&t>SKY[i][0])i++;const a=SKY[i-1],b=SKY[i];return mix(a[1],b[1],Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))))}
const seg=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
/* the city: three rows of buildings with windows, tanks, cranes and masts, drawn once per screen size */
function city(W,H,base,tallest,left){
  let q=7919;const R=()=>(q=(q*16807)%2147483647)/2147483647,out=[];
  [[1,.72],[.78,1],[.5,1.35]].forEach(([hk,wk],n)=>{
    const p=new Path2D(),lit=new Path2D(),dim=new Path2D(),tip=[];let x=-60;
    while(x<W+80){
      const w=(26+R()*46)*wk*(W<760?.8:1.15),low=left&&x<W*.5?.42+.3*Math.max(0,x/W):1,h=tallest*hk*low*(.42+R()*.58),y=base-h,k=R();
      p.rect(x,y,w,H-y+90);
      if(k<.16){p.rect(x+w*.2,y-h*.09,w*.6,h*.1);p.rect(x+w*.36,y-h*.17,w*.28,h*.1);p.rect(x+w*.48,y-h*.34,2,h*.2);tip.push([x+w*.48+1,y-h*.34])}
      else if(k<.28){p.moveTo(x,y);p.lineTo(x+w/2,y-w*.55);p.lineTo(x+w,y)}
      else if(k<.38){const a=x+w*.3,b=w*.34;p.rect(a+2,y-15,2,16);p.rect(a+b-4,y-15,2,16);p.rect(a,y-27,b,13);p.moveTo(a-2,y-27);p.lineTo(a+b/2,y-35);p.lineTo(a+b+2,y-27)}
      else if(k<.45&&n<2){const a=x+w*.4;p.rect(a,y-46,3,48);p.rect(a-14,y-44,58,2.500);p.rect(a+34,y-44,1,16);tip.push([a+1,y-46])}
      else if(k<.56){p.moveTo(x+w*.15,y+1);p.arc(x+w/2,y+1,w*.35,Math.PI,0)}
      const s=n===2?8:6,g=n===2?3.200:2.400;for(let a=x+4;a<x+w-4;a+=s)for(let b=y+7;b<Math.min(H,y+h+20);b+=s*1.5){const v=R();if(v<.24)lit.rect(a,b,g,g*1.5);else if(v<.72)dim.rect(a,b,g,g*1.5)}
      x+=w+(R()<.18?6+R()*12:-1);
    }out.push({p,lit,dim,tip})});
  const stars=Array.from({length:W<760?70:170},()=>[R()*W,R()*base*.92,R()<.12?1.800:.6+R()*.7]);return{out,stars}}
after.home=()=>{
  stop?.();const film=$('#hero'),stage=$('#stage'),cv=$('#film'),print=$('#cardslot'),x=cv.getContext('2d'),scenes=[...stage.querySelectorAll('.scene')],top=$('.top');
  if(scrollY<innerHeight/2)top.dataset.tone='dark';   // before the first frame is drawn, so white menu words never sit on a light bar
  const W0=14,both=document.createElement('canvas'),bx=both.getContext('2d');
  let vel=0,soft=0,then=0,W=0,H=0,k='l',b,geo,town,now=-1,want=0,raf=0,dead=false,ink=null,was=null;const dyed=new Map(),card=(im,y)=>{let m=dyed.get(im);if(!m)dyed.set(im,m={});return m[y]??=finish(im,SETS[k],y)};
  const still=()=>calm.matches;
  film.classList.toggle('still',still());
  function size(){
    if(dead||!cv.clientHeight)return;   // the page was left, so there is nothing to draw on
    k=tall.matches?'p':'l';b=load(k);b.on=()=>paint(true);prep(b);const s=SETS[k],d=Math.min(devicePixelRatio||1,2);
    W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;
    /* on a phone the badge stops above the tallest block of words */
    const room=still()?H:Math.max(H*.3,H-Math.max(scenes[0].offsetHeight,scenes[4].offsetHeight)-(parseFloat(getComputedStyle(scenes[4]).bottom)||92)-14);   // never below a third of the screen: a small phone on its side has no room above the words
    const z=k==='l'?Math.min(H/s.h,W/1400):Math.min(W/s.w*1.12,H*.80/s.h,Math.max(150,room)/(s.face[1]+s.face[3])),cx=k==='l'&&!still()?W*.69:W/2;
    geo={z,d,x:cx-s.w*z/2};const f=s.face;
    Object.assign(print.style,{left:geo.x+f[0]*z+'px',top:f[1]*z+'px',width:f[2]*z+'px',height:f[3]*z+'px',fontSize:f[3]*z/36+'px'});
    const ph=k==='p'&&!still(),base=ph?room+34:H*1.02;town={...city(W,H,base,ph?Math.min(H*.3,room*.52):H*.34,!ph&&!still()),ph,sx:cx,sy:(f[1]+f[3]*.52)*z,gy:base+2,sr:ph?Math.min(W*.44,room*.4):Math.min(H*.42,W*.27)};
    now=-1;read();now=want;paint();   // the first picture never waits for an animation frame, which a busy or hidden page may not get
  }
  /* print the finished card early, while nothing is moving, so the end of the scroll never waits for it */
  function prep(q,n=0){if(dead||q!==b||n>40)return;const m=q.im[SETS[k].n-1];if(!m||Math.abs(vel)>.001)return void setTimeout(prep,250,q,n+1);(window.requestIdleCallback||setTimeout)(()=>{if(!dead&&q===b)card(m,App.S.y)})}
  function read(){const r=film.getBoundingClientRect();want=still()?1:Math.max(0,Math.min(1,-r.top/(r.height-stage.offsetHeight)||0));if(!raf&&!dead)raf=requestAnimationFrame(step)}
  /* the badge follows your scroll on a soft spring, at the same speed on every screen. It blends between pictures while it moves and settles on a sharp one when it stops */
  function step(ts){
    raf=0;if(dead||!film.isConnected)return;ts=ts||performance.now();const dt=Math.min(.05,then?(ts-then)/1000:.016);then=ts;
    if(now<0||still()){now=want;vel=0;soft=0}
    else for(let i=0;i<4;i++){const h=dt/4;vel+=((want-now)*W0*W0-2*W0*vel)*h;now+=vel*h}
    const rest=Math.abs(want-now)<.0004&&Math.abs(vel)<.002;if(rest){now=want;vel=0}
    soft=rest?Math.max(0,soft-dt*5):Math.min(1,soft+dt*8);if(still())soft=0;
    paint();if(!raf&&(!rest||soft>0))raf=requestAnimationFrame(step);if(!raf)then=0}
  function scene(t,a){
    const {out,stars,sx,sy,sr,ph}=town,up=seg(.44,.95,t),sun=mix(SUN[0],SUN[1],up),y=H*1.12+sr+(sy-H*1.12-sr)*up,r=sr*(.72+.28*up),dot=(q,c)=>{x.fillStyle=rgb(c);x.beginPath();x.arc(sx,y,q,0,7);x.fill()};
    const st=1-seg(.42,.66,t);if(st>0){x.globalAlpha=st*.85;x.fillStyle='#FFD9C9';x.beginPath();for(const[u,v,w]of stars){const yy=v-t*60;x.rect(u,yy,w,w);if(w>1.700){x.rect(u-3,yy+.5,8,.7);x.rect(u+.5,yy-3,.7,8)}}x.fill();x.globalAlpha=1}
    if(up>0){dot(r*2.050,mix(a,sun,.16));dot(r*1.500,mix(a,sun,.34));dot(r,sun)}
    const by=seg(.74,1,t);if(by>0){x.strokeStyle=rgb(CITY[2][1]);x.lineWidth=1.600;x.globalAlpha=Math.min(1,by*3);x.beginPath();for(let i=0;i<7;i++){const u=W*(.34+.3*by)+i*24+(i%3)*9,v=H*(.27-.09*by)+(i%4)*15+i*3,s=6+(i%3)*2;x.moveTo(u-s,v-s*.45);x.quadraticCurveTo(u-s*.35,v-s*.5,u,v);x.quadraticCurveTo(u+s*.35,v-s*.5,u+s,v-s*.45)}x.stroke();x.globalAlpha=1}
    const on=1-seg(.58,.84,t),day=seg(.5,.95,t);
    out.forEach((l,n)=>{const c=mix(CITY[n][0],CITY[n][1],day);x.save();x.translate(-t*(n+1)*14,(1-t)*(ph?0:(n+1)*12));x.fillStyle=rgb(c);x.fill(l.p);x.fillStyle=rgb(mix(c,n===2?[255,154,110]:a,n===2?.13:.3));x.fill(l.dim);
      if(on>0){x.globalAlpha=on*[.5,.72,.9][n];x.fillStyle='#FFB876';x.fill(l.lit);x.fillStyle='#FF5A3C';for(const[u,v]of l.tip){x.beginPath();x.arc(u,v,2,0,7);x.fill()}x.globalAlpha=1}x.restore()});
    if(ph){x.fillStyle=rgb(mix(CITY[2][0],CITY[2][1],day));x.fillRect(0,town.gy||H*.7,W,H)}
  }
  function paint(){
    if(!geo||now<0)return;const s=SETS[k],t=Math.min(1,now/HOLD),at=spot(t),lo=at|0,part=at-lo,fr=part+(Math.round(part)-part)*(1-soft),im=near(b.im,t>.93?s.n-1:fr<.5?lo:lo+1),low=b.im[lo],high=b.im[lo+1],a=sky(t);App.snd?.film(t);
    x.setTransform(geo.d,0,0,geo.d,0,0);x.fillStyle=rgb(a);
    /* the light at the horizon runs ahead of the sky above it */
    {const g=x.createLinearGradient(0,0,0,town.ph?town.gy:H);for(let i=0;i<=4;i++)g.addColorStop(i/4,rgb(sky(Math.min(1,t+.3*(i/4)**1.7))));x.fillStyle=g}
    x.fillRect(0,0,W,H);scene(t,a);
    /* while it is open, push in and drift from the resume to the LinkedIn to the interview sheet */
    const u=Math.max(0,Math.min(1,(now-.2)/.1,(.64-now)/.09)),ease=u*u*(3-2*u),g=Math.max(0,Math.min(2,(now-.3)/.125)),gi=Math.min(1,g|0),gf=g-gi,fx=s.see[gi][0]+(s.see[gi+1][0]-s.see[gi][0])*gf,fy=s.see[gi][1]+(s.see[gi+1][1]-s.see[gi][1])*gf,zz=geo.z*(1+(k==='l'?.1+.05*g:.34)*ease),fsx=geo.x+fx*geo.z,cx=geo.x+s.w*geo.z/2;
    /* on a wide screen the front layer stays right of the words */
    const rest=geo.x+fx*(geo.z-zz),px=k==='l'?rest+(Math.max(W*.4,Math.max(24,W/2-616)+470)-262*zz-rest)*ease:fsx+(cx-fsx)*ease-fx*zz;
    const put=q=>x.drawImage(q,px,fy*(geo.z-zz),s.w*zz,s.h*zz),on=t>.93,yr=App.S.y;
    if(t<=.93&&low&&high&&fr>.02&&fr<.98){
      /* a true mix of two pictures, so edges never double up */
      if(both.width!==s.w||both.height!==s.h){both.width=s.w;both.height=s.h}else bx.clearRect(0,0,s.w,s.h);
      bx.globalCompositeOperation='source-over';bx.globalAlpha=1-fr;bx.drawImage(low,0,0,s.w,s.h);bx.globalCompositeOperation='lighter';bx.globalAlpha=fr;bx.drawImage(high,0,0,s.w,s.h);put(both)}else if(im)put(im);
    if(!on){ink=was=null}else if(im){
      if(!ink||ink.y!==yr){was=ink?.y||null;ink={y:yr,at:performance.now()}}
      const q=still()?1:Math.min(1,(performance.now()-ink.at)/900);if(was)put(card(im,was));
      if(q<1){const top=s.face[1]*zz-14,h=s.face[3]*zz+28;x.save();x.beginPath();x.rect(0,top,W,h*LINEAR(q));x.clip();put(card(im,yr));x.restore();if(!raf)raf=requestAnimationFrame(step)}else{put(card(im,yr));was=null}}
    stage.style.background=rgb(a);
    const dark=t<.80;stage.classList.toggle('dark',dark||town.ph);
    const past=film.getBoundingClientRect().bottom<H*.36+72;top.dataset.tone=past?'':dark?'dark':'clear';tint(past||still()?'':rgb(sky(Math.round(t*40)/40)));
    scenes.forEach((e,i)=>{const[q,w]=SCENES[i],o=still()?1:Math.max(0,Math.min(1,(now-q)/.03,(w-now)/.03));e.style.opacity=o;e.style.setProperty('--b',(1-o)*12+'px');e.style.visibility=o?'visible':'hidden';e.style.setProperty('--y',(now<q+.03&&i?1-o:o-1)*28+'px')});
    print.classList.toggle('on',on);
  }
  App.reprint=()=>{if(dead||ink?.y===App.S.y)return;paint();if(ink)App.snd?.play('snap',.35)};
  const ro=new ResizeObserver(()=>{dyed.clear();size()});ro.observe(stage);size();addEventListener('scroll',read,{passive:true});calm.addEventListener('change',size);
  stop=()=>{dead=true;ro.disconnect();removeEventListener('scroll',read);calm.removeEventListener('change',size);cancelAnimationFrame(raf);tint('');stop=null};
};
addEventListener('hashchange',()=>setTimeout(()=>{if(App.cur!=='home'){stop?.();delete $('.top').dataset.tone}},0));
}
