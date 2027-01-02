/* Scroll sounds, made from real recordings. Browsers stay silent until the first tap or key press. */
{
const {$}=App,KEY='intern-draft-sound',N=['air','turn','click1','click2','click3','drop','snap'];
let c=null,buf={},out,air,whoosh,on=true;try{on=localStorage.getItem(KEY)!=='off'}catch{}
const b=$('#snd'),paint=()=>{b.setAttribute('aria-pressed',on);b.title=on?'Sound is on':'Sound is off'};paint();
async function wake(){
  if(c||!on)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;c=new A();out=c.createGain();out.gain.value=.8;out.connect(c.destination);c.resume?.();
  await Promise.all(N.map(async n=>{try{buf[n]=await c.decodeAudioData(await(await fetch(`snd/${n}.mp3`)).arrayBuffer())}catch{}}));
  const loop=(n,f)=>{if(!buf[n])return null;const s=c.createBufferSource(),g=c.createGain(),q=c.createBiquadFilter();s.buffer=buf[n];s.loop=true;q.type='lowpass';q.frequency.value=f;g.gain.value=0;s.connect(q).connect(g).connect(out);s.start();return{g,q,s}};
  air=loop('air',500);
}
const play=(n,v=.5,rate=1,pan=0)=>{if(!c||!on||!buf[n]||c.state!=='running')return;const s=c.createBufferSource(),g=c.createGain(),p=c.createStereoPanner?.();s.buffer=buf[n];s.playbackRate.value=rate;g.gain.value=v;if(p){p.pan.value=pan;s.connect(g).connect(p).connect(out)}else s.connect(g).connect(out);s.start()};
/* the places in the film where something lands: a layer lets go, a layer returns, the badge closes */
const CUES=[[.19,0],[.225,1],[.26,2],[.295,0],[.335,1],[.69,2],[.715,1],[.74,0],[.765,2],[.80,'snap']];
let last=null,lt=0,quiet=0,spun=0;
App.snd={play,film(t){
  const now=performance.now(),dt=Math.max(8,now-lt),v=last===null?0:Math.abs(t-last)/dt*1000;
  if(c&&on&&last!==null&&dt<400){
    const k=c.currentTime,f=Math.min(1,v/.5);
    if(air){air.g.gain.setTargetAtTime(.5*f,k,.09);air.q.frequency.setTargetAtTime(350+1500*f,k,.12)}
    clearTimeout(quiet);quiet=setTimeout(()=>air?.g.gain.setTargetAtTime(0,c.currentTime,.25),90);
    const lo=Math.min(last,t),hi=Math.max(last,t);let n=0;
    for(const [q,w] of CUES)if(q>lo&&q<=hi&&n++<3){const d=Math.random()*.08;if(w==='snap')play('snap',.42);else play('click'+(w+1),.55,.92+w*.07+d,(w-1)*.25)}
    /* the big spin */
    if(hi>.70&&lo<.88&&v>.04&&now-spun>900){spun=now;play('turn',.35+.35*f,.85+.3*f,t>last?.2:-.2)}
  }
  last=t;lt=now}};
for(const e of ['pointerdown','keydown'])addEventListener(e,wake,{passive:true});
b.addEventListener('click',()=>{on=!on;try{localStorage.setItem(KEY,on?'on':'off')}catch{}paint();if(on){if(c)c.resume();wake().then(()=>play('drop',.4))}else c?.suspend()});
document.addEventListener('visibilitychange',()=>{if(c&&on)document.hidden?c.suspend():c.resume()});
}
