/* Send it to a friend. Phones open their own share sheet; computers copy the link.
   Links end in ?from=friend, which the visit counter already knows. The "3 friends" count lives only in this browser. */
{
const {$,toast}=App,KEY='intern-draft-shared',HOME='https://theinterndraft.com/?from=friend',GOAL=3;
const sent=()=>{try{return Math.min(GOAL,+localStorage.getItem(KEY)||0)}catch{return 0}};
const card=()=>{const n=sent(),pg=App.cur==='friends',H=pg?'h1':'h2',out=App.gate?.out();return `<section class="crew" id="crew" aria-labelledby="crew-h"><div class="wrap"><div><${H} id="crew-h" tabindex="-1">${n?'Who else is coming?':'Don’t apply alone.'}</${H}><p>${n?'You sent an invite. Add someone from your major, your team or down the hall.':'Bring your friends. See what each other saves and applies to, and go for it together.'}</p><div class="row">${out?'<button class="btn" data-signin="#friends">Start my group</button>':pg?'<button class="btn" data-inv>Invite a friend</button>':'<a class="btn" href="#friends">Bring my friends</a>'}<button class="link" data-mycard>Make my story card</button></div></div>${App.crewArt.scene()}</div></section>`};
App.V.friends=()=>card()+(App.gate?.out()?WHY.replace(/<a class="btn".*?<\/a>/g,''):WHY+CHAT);
const WHY=`<section class="band"><div class="wrap"><h2>What your group is for.</h2><div class="goal" style="margin-top:36px"><div><h3>Share what you find</h3><p>Put the internships you’re going for in an album. Send it, so your friends can save them too.</p><a class="btn" href="#saved">Share an album</a></div><div><h3>Get ready together</h3><p>Do the five steps at the same time. Read each other’s resumes and practice interviews.</p><a class="btn" href="#plan">See the five steps</a></div><div><h3>Keep each other going</h3><p>Pick one day a week. Everyone says what they applied to and what’s next.</p><a class="btn" href="#tracker">Track my applications</a></div></div></div></section>`,CHAT=`
 <section class="band tint"><div class="wrap"><h2>Start the group chat.</h2><p class="lead">Paste this in a text or GroupMe.</p><div class="out" style="margin-top:24px"><pre id="crew-msg">Let’s get internships together. Everyone save five you like this week, then we’ll check each other’s resumes. Start here: ${HOME}</pre><div><button class="btn sm" data-copy="crew-msg">Copy message</button></div></div></div></section>`;
async function out(title,text,url){let how='';
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({title,text,url});how='share'}catch(e){if(e.name==='AbortError')return}
  if(!how)try{await navigator.clipboard.writeText(text+' '+url);how='copy'}catch{toast('Copy was blocked. The link is '+url);return}
  toast(how==='copy'?'Copied. Paste it in a text or your group chat':'Thanks for sharing');return how}
async function send(id){
  const o=id?App.OPPS.find(x=>x.id===id):null,nm=o?.name.replace(/ \(.*/,''),url=HOME+(o?'#org-'+o.id:''),n=o&&App.nextDate(o),
    text=o?`${nm}${n?.k==='close'&&o.src!=='est'?`, closes ${App.fmt(n.d)}`:''}. Thought of you.`:'Let’s get internships together. This helps us find them and get ready to apply.';
  if(!await out(o?nm:'The Intern Draft',text,url))return;
  try{localStorage.setItem(KEY,sent()+1)}catch{}
  const c=$('#crew');if(c){const f=c.contains(document.activeElement);c.outerHTML=card();if(f)$('#crew .btn')?.focus({preventScroll:true})}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-send]');if(b){e.preventDefault();$('#menu')?.close?.();send(b.dataset.send)}});
App.share={KEY,HOME,out,card,send,sent};
}
