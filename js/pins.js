/* Pins a group earns together: for the people they bring, and for what they save and apply to.
   Counted from what the group already shares, so a private person's list never leaks into it. Earned pins stay earned on this device. */
{
const {$,esc,store,toast,after}=App,KEY='intern-draft-pins';
const ic={p:'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-3.600 2.600-6 6-6s6 2.400 6 6M16 4.500a3.500 3.500 0 0 1 0 6.500M17.500 14.300c2.200.8 3.500 2.900 3.500 5.700',s:'M7 4h10v16l-5-4-5 4z',a:'M4 12l16-8-6 16-3-6z'};
const PINS=[['two','First friend in',2,'p','#FF9CC0'],['three','Crew of 3',3,'p','#FFC933'],['five','Crew of 5',5,'p','#8FE0D2'],['ten','Crew of 10',10,'p','#CDB6F5'],['save','First save',1,'s','#FFC933'],['saves','25 saves',25,'s','#FF9CC0'],['app','First application',1,'a','#8FE0D2'],['apps','10 applications',10,'a','#FFC933']];
const rd=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}},wr=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch{}};
const count=g=>{const a=g.acts.filter(x=>x.k==='applied').length,w=g.people.reduce((n,p)=>n+(typeof p.week==='number'&&!(p.me&&!g.share)?p.week+(p.last||0):0),0);return{p:g.people.length,s:g.acts.length,a:Math.max(a,w)}};
const mine=g=>{const c=count(g),old=rd()[g.id]||[];return PINS.filter(p=>c[p[3]]>=p[2]||old.includes(p[0])).map(p=>p[0])};
const todo=(p,c)=>{const n=p[2]-c[p[3]];return p[3]==='p'?`Add ${n} more ${n===1?'person':'people'}`:p[3]==='s'?`Save ${n} more together`:n===1&&p[2]===1?'Be the first to apply':`Apply to ${n} more together`};
const pin=(p,on,c)=>`<li class="${on?'on':''}"><span class="pin" style="--pc:${p[4]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ic[p[3]]}"/></svg></span><b>${p[1]}</b><small>${on?'Earned':todo(p,c)}</small></li>`;
const board=g=>{const c=count(g),have=mine(g),nx=PINS.find(p=>p[3]==='p'&&!have.includes(p[0]))||PINS.find(p=>!have.includes(p[0]));
  return `<section class="band g-pins" aria-labelledby="pn-h"><div class="wrap"><h2 id="pn-h">Earn pins together.</h2><p class="lead">${have.length?`Your group has ${have.length} of ${PINS.length}. `:''}${nx?`Next: ${nx[1]}. ${todo(nx,c)}.`:'You earned every one.'}</p><ul class="pins">${PINS.map(p=>pin(p,have.includes(p[0]),c)).join('')}</ul><div class="row"><button class="btn" data-inv>Add people</button></div></div></section>`};
/* say it once when a new one lands */
const was=after.friends;after.friends=(...a)=>{was?.(...a);const g=App.groups?.now();if(!store.user||!g||!$('.g-pins'))return;const o=rd(),old=o[g.id]||[],now=mine(g),fresh=now.filter(k=>!old.includes(k));if(!fresh.length)return;o[g.id]=now;wr(o);
  const n=PINS.find(p=>p[0]===fresh.at(-1))[1];toast(fresh.length>1?`Your group earned ${fresh.length} pins`:`Pin earned: ${n}`,['Tell the group',()=>App.share.out(g.name,`We just earned “${n}” in ${g.name}. Come help us get the next one.`,App.groups.link(g))])};
App.pins={board,mine,count,PINS};
}
