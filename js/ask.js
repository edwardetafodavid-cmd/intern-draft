/* First visit: two questions, so nothing on the site has to guess. It sits at the bottom and never blocks the page.
   "Not sure yet" is a real answer. Closing it counts as an answer too, and it won't come back unless you press a "Pick your year and field" link. */
{
const {$,$$,S,Y,YK,store,toast}=App,X=App.x,box=document.createElement('section');box.id='ask';box.hidden=true;box.setAttribute('aria-labelledby','ask-h');document.body.append(box);
let y=null,was=null;
const seen=()=>{const p=store.get('pref','me')||{};return !!(p.asked||S.ky)},off=()=>['account','admin','privacy','friends','saved','album','join'].includes(App.cur);
/* on the front page, wait until they have scrolled past the film, which says what this is and asks the same two questions */
const early=()=>{const h=App.cur==='home'&&$('#hero');return !!h&&h.getBoundingClientRect().bottom>innerHeight*.5};
function draw(){y=S.ky?S.y:null;
  box.innerHTML=`<div class="wrap"><button class="x" id="ask-x" aria-label="Close, not sure yet"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><p class="ask-n" aria-hidden="true"></p><h2 id="ask-h" tabindex="-1"><span class="wide">What should we show you?</span><span class="slim">What’s your major?</span></h2><p>Two quick answers, and you only see what fits you.</p>
  <form><fieldset><legend>What year are you?</legend><div class="ys">${[...YK.map(k=>[k,Y[k].n]),['','Not sure yet']].map(([k,n])=>`<button type="button" data-asky="${k}" aria-pressed="${y===k}">${n}</button>`).join('')}</div></fieldset>
  <label>What’s your major, or the closest field?<select id="ask-f">${X.fieldOpts('long')}</select></label><div class="fs" role="group" aria-label="Your major">${App.F.map(f=>`<button type="button" data-askf="${f.id}" aria-pressed="${S.kf&&S.f===f.id}"><b>${f.name}</b><span>${f.majors.split(', ').slice(0,2).join(', ')}</span></button>`).join('')}<button type="button" data-askf=""><b>Not sure yet</b><span>Show me everything</span></button></div><button type="button" class="link" id="ask-b">Back to year</button><button class="btn">Show me mine</button></form></div>`}
/* phones answer one question at a time: tap a year, then tap a major */
const slim=matchMedia('(max-width:860px)');
function open(focus){was=focus?document.activeElement:null;box.classList.toggle('two',S.ky);box.classList.toggle('yl',!!X.cls());draw();box.hidden=false;document.body.classList.add('asking');if(focus)$('#ask-h').focus({preventScroll:true})}
function shut(){box.hidden=true;document.body.classList.remove('asking');if(was?.isConnected)was.focus({preventScroll:true});was=null}
const sync=()=>{if(!box.hidden&&(off()||was===null&&seen()))shut();else if(box.hidden&&!seen()&&!off()&&!early())open()};
addEventListener('scroll',()=>{if(box.hidden&&App.cur==='home'&&!seen()&&!early())sync()},{passive:true});
box.addEventListener('click',e=>{const b=e.target.closest('[data-asky]');if(b){y=b.dataset.asky;$$('[data-asky]',box).forEach(q=>q.setAttribute('aria-pressed',q===b));box.classList.add('two');if(slim.matches){box.scrollTop=0;$('#ask-h').focus({preventScroll:true})}}
  else if(e.target.closest('#ask-b')){box.classList.remove('two');$('[data-asky]',box).focus()}
  else if(e.target.closest('[data-askf]')){$('#ask-f').value=e.target.closest('[data-askf]').dataset.askf;$('form',box).requestSubmit()}
  else if(e.target.closest('#ask-x')){store.set('pref','me',{asked:1});shut()}});
box.addEventListener('submit',e=>{e.preventDefault();const f=$('#ask-f').value,k=y||'';store.set('pref','me',X.cls()?{asked:1,f}:{asked:1,y:k,f});shut();X.setMe();
  toast(k&&f?`Showing ${X.yrs()} in ${App.fld(f).name.toLowerCase()}`:k?`Showing ${X.yrs()}, every field`:f?`Showing ${App.fld(f).name.toLowerCase()}, every year`:'Showing everything. You can pick later');if(!slim.matches)App.tour?.once();App.next?.start()});
box.addEventListener('keydown',e=>{if(e.key==='Escape'){store.set('pref','me',{asked:1});shut()}});
document.addEventListener('click',e=>{if(e.target.closest('[data-ask]'))open(true)});
document.addEventListener('change',e=>{if(e.target.matches('[data-field],[data-yearsel],[data-fieldsel]'))setTimeout(sync)});
document.addEventListener('click',e=>{if(e.target.closest('[data-year],[data-useplan],[data-use]'))setTimeout(sync)});
addEventListener('hashchange',()=>setTimeout(sync));
store.on(()=>setTimeout(sync));
const q=new URLSearchParams(location.search),mj=q.get('major');if(mj&&App.F.some(f=>f.id===mj)){if(!S.kf)store.set('pref','me',{f:mj});q.delete('major');history.replaceState(null,'',location.pathname+(q.size?'?'+q:'')+location.hash);if(App.cur)X.setMe()}
const first=()=>App.cur?sync():setTimeout(first,80);first();
App.ask={open,sync};
}
