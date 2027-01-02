/* How the site answers you: things lean toward the pointer and lift off the page, and a few details are liquid glass. */
{
const root=document.documentElement,mouse=matchMedia('(hover:hover) and (pointer:fine)'),calm=matchMedia('(prefers-reduced-motion:reduce)');
/* ---------- lean and lift. [what you point at, what moves, how far it leans, how much it grows] ---------- */
const FX=[['.mc','.face',9,1.06],['.tile .open','img',9,1.05],['.posters a',0,7,1.045],['.bento a',0,3,1.015],['.opp','.pic img',10,1.09],['.plane a:not(.cash)','img',12,1.12],['.plane a.cash','b',10,1.12],['.o-ready li',0,5,1.03],['.resume-plan',0,2.5,1.015],['.week a',0,2.5,1.02],['.majors a',0,4,1.03],['.sum div',0,5,1.03],['.quiz',0,1.5,1.008]];
const SEL=FX.map(f=>f[0]).join(',');let cur=null,now=null;
const drop=()=>{if(!cur)return;cur.classList.remove('up');for(const k of ['--rx','--ry','--gx','--gy'])cur.style.removeProperty(k);cur=now=null};
function lift(e){
  const t=e.target.closest?.(SEL);if(!t){drop();return}
  if(t!==now){drop();now=t;const f=FX.find(f=>t.matches(f[0]));cur=f[1]?t.querySelector(f[1]):t;if(!cur){now=null;return}cur.f=f;cur.style.setProperty('--sc',f[3]);cur.classList.add('fx');cur.offsetWidth;cur.classList.add('up')}
  if(e.clientX===undefined)return;const r=t.getBoundingClientRect(),x=Math.max(-.5,Math.min(.5,(e.clientX-r.left)/r.width-.5)),y=Math.max(-.5,Math.min(.5,(e.clientY-r.top)/r.height-.5)),a=cur.f[2];
  cur.style.setProperty('--ry',(x*a*2).toFixed(2)+'deg');cur.style.setProperty('--rx',(-y*a*2).toFixed(2)+'deg');cur.style.setProperty('--gx',(-x*14).toFixed(1)+'px');cur.style.setProperty('--gy',(12-y*10).toFixed(1)+'px')}
/* buttons pull a few pixels toward the pointer */
let mag=null;
function pull(e){const b=e.target.closest?.('.btn,.snd,.tag,.keep,.slide button,.top nav a,.logo,.more');if(mag&&mag!==b){mag.style.translate='';mag=null}if(!b||b.disabled)return;mag=b;b.classList.add('mag');const r=b.getBoundingClientRect(),m=Math.min(7,r.height*.13);b.style.translate=`${((e.clientX-r.left)/r.width-.5)*2*m}px ${((e.clientY-r.top)/r.height-.5)*2*m*.7}px`}
document.addEventListener('pointermove',e=>{if(!mouse.matches||calm.matches||e.pointerType==='touch'||e.buttons){return}lift(e);pull(e)},{passive:true});
document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')drop()});
root.addEventListener('pointerleave',()=>{drop();if(mag){mag.style.translate='';mag=null}});
document.addEventListener('focusin',e=>{if(!calm.matches&&e.target.matches?.(':focus-visible'))lift({target:e.target});else if(!mouse.matches)drop()});

/* ---------- liquid glass: Chromium bends what is behind it, every other browser frosts it ---------- */
const bends=!!navigator.userAgentData?.brands?.some(b=>b.brand==='Chromium'),NS='http://www.w3.org/2000/svg',made=new Map();let defs;
function lens(w,h,r,clear){
  const key=`${w}-${h}-${r}-${clear}`;if(made.has(key))return made.get(key);
  if(!defs){defs=document.createElementNS(NS,'svg');defs.setAttribute('width',0);defs.setAttribute('height',0);defs.setAttribute('aria-hidden','true');defs.style.position='absolute';document.body.append(defs)}
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),bev=clear?Math.min(40,w*.12):Math.min(18,Math.min(w,h)*.42);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const qx=Math.abs(x+.5-w/2)-w/2+r,qy=Math.abs(y+.5-h/2)-h/2+r,ax=Math.max(qx,0),ay=Math.max(qy,0),l=Math.hypot(ax,ay),d=-(l+Math.min(Math.max(qx,qy),0)-r);
    let nx=0,ny=0;if(l>0){nx=ax/l;ny=ay/l}else if(qx>qy)nx=1;else ny=1;nx*=Math.sign(x+.5-w/2);ny*=Math.sign(y+.5-h/2);
    const k=d<bev?(1-Math.max(0,d)/bev)**2:0,i=(y*w+x)*4;im.data[i]=128-nx*k*127;im.data[i+1]=128-ny*k*127;im.data[i+2]=128;im.data[i+3]=255}
  g.putImageData(im,0,0);const id='lens-'+made.size,f=document.createElementNS(NS,'filter');
  for(const [k,v] of Object.entries({id,x:0,y:0,width:w,height:h,filterUnits:'userSpaceOnUse',primitiveUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'}))f.setAttribute(k,v);
  f.innerHTML=`<feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="${clear?0:1.6}" result="s"/><feDisplacementMap in="s" in2="m" scale="${Math.round(bev*(clear?1.15:2.6))}" xChannelSelector="R" yChannelSelector="G"/>`;
  defs.append(f);made.set(key,id);return id}
const GLASS='.glass,.pane,.keep,.slide button,.scene .btn.alt,#toast,.w-tx .stopgo';
const fit=el=>{const w=el.offsetWidth,h=el.offsetHeight;if(!w||!h||el.gw===w+'x'+h)return;el.gw=w+'x'+h;el.style.setProperty('--lens',`url(#${lens(w,h,Math.min(h/2,parseFloat(getComputedStyle(el).borderTopLeftRadius)||0,w/2),el.className.includes('pane'))})`)};
const ro=bends&&new ResizeObserver(a=>a.forEach(x=>fit(x.target)));
App.glass=()=>document.querySelectorAll(GLASS).forEach(el=>{if(el.g)return;el.g=1;el.classList.add('glass');if(bends){fit(el);ro.observe(el)}});
if(bends)root.classList.add('bends');
let q=0;new MutationObserver(()=>{if(!q)q=requestAnimationFrame(()=>{q=0;App.glass()})}).observe(document.querySelector('#main'),{childList:true,subtree:true});App.glass();
}
