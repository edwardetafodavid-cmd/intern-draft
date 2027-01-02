/* Major alerts. Once emails are switched on, a signed-in student is asked one time if they want an email when something in their
   major opens or is about to close. Nothing is sent unless they say yes. The switch is on the account page. */
{
const {$,esc,S,F,V,store,toast}=App,X=App.x,box=document.createElement('dialog');box.id='alq';box.setAttribute('aria-labelledby','alq-h');document.body.append(box);
let who='',acc=null,later='',t;
const f=()=>{const v=store.get('pref','me')?.f;return F.find(x=>x.id===v)};
function open(){const m=f();
  box.innerHTML=`<h2 id="alq-h" tabindex="-1">Want us to email you?</h2><p>We’ll tell you when something new opens in ${m?`<b>${esc(m.name.toLowerCase())}</b>`:'your major'}, and when something is about to close.</p>
  ${m?'':`<label>What’s your major closest to?<select id="alq-f"><option value="">Pick one</option>${F.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label>`}
  <p class="small">One email a day at most, and none on days with nothing for you. Stop any time.${App.isSchool(store.user.email)?' School inboxes often hide emails like ours, so check your junk folder.':''}</p><p id="alq-e" role="alert"></p>
  <div class="row"><button type="button" class="btn" id="alq-y">Yes, email me</button><button type="button" class="link" id="alq-n">No thanks</button></div>`;box.showModal();$('#alq-h').focus({preventScroll:true})}
box.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='alq-n'){store.set('pref','me',{al:1});return box.close()}
  const s=$('#alq-f');if(s&&!s.value){$('#alq-e').textContent='Pick a major first, so we know what to send.';return s.focus()}
  b.disabled=true;try{if(s){store.set('pref','me',{f:s.value});X.setMe()}acc=await store.rpc('set_alerts',{p_on:true});store.set('pref','me',{al:1});App.setAcct?.(acc);box.close();toast('Done. We’ll email you when something fits')}catch{b.disabled=false;$('#alq-e').textContent='That did not save. Check your internet and try again.'}});
box.addEventListener('cancel',()=>{later=store.user?.id||''});   // Escape means later: asked again next visit
const due=()=>acc?.mail&&!acc.alerts&&store.user&&store.st.rev&&!store.get('pref','me')?.al&&later!==store.user.id&&!App.classyear?.due()&&!['admin','privacy','account','join'].includes(App.cur);
const look=()=>{clearTimeout(t);const u=store.user?.id||'';if(u!==who){who=u;acc=null;if(u)store.rpc('get_account').then(a=>{if(who===u){acc=a;look()}},()=>{});return}
  if(!due())return;t=setTimeout(()=>{if(!due()||box.open)return;if(document.querySelector('dialog[open]')||document.activeElement?.matches('input,textarea,select'))return look();open()},1200)};
store.on(look);addEventListener('hashchange',look);document.addEventListener('close',look,true);
App.alerts={name:()=>f()?.name.toLowerCase()||'',set:a=>{acc=a}};look();
}
