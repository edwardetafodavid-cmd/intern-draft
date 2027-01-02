/* Weekly email signup, a visitor count with no names in it, and both numbers on the admin page. */
{
const {$,esc,F,Y,YK,V,store,toast,keep}=App,KEY='intern-draft-visit',LOCAL=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname),dev=window.DRAFT_CONFIG?.key==='dev-key';
const rd=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return null}},wr=o=>{try{localStorage.setItem(KEY,JSON.stringify(o));return true}catch{return false}};
const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York'}).format(new Date()),gap=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const from=(new URLSearchParams(location.search).get('from')||'').toLowerCase().slice(0,30);

/* ---------- visitor count: this browser remembers its own dates, we only receive "one more" ---------- */
async function count(){
  if(!store.live||(LOCAL&&!dev)||navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return;
  const o=rd(),t=day();if(!o||o.last===t)return;   // storage blocked: we can't tell a new visit from an old one, so don't count
  const kinds=['visit'];if(!o.first)kinds.push('new');else if(!o.back&&gap(o.first,t)>=7)kinds.push('back');
  const next={...o,first:o.first||t,last:t,from:o.from||from};if(kinds.includes('back'))next.back=1;if(!wr(next))return;
  try{await store.rpc('count_visit',{p_kinds:kinds,p_source:next.from})}catch{}
}
/* ---------- signup: one band above the footer ---------- */
const box=document.createElement('section');box.id='join';box.className='dark';box.setAttribute('aria-labelledby','join-h');
const PITCH='One free email a week with internships and scholarships for your field.';
function draw(){
  const me=store.get('pref','me')||{};
  box.innerHTML=`<div class="wrap"><div><h2 id="join-h">Don’t miss the next one.</h2><p>${PITCH}</p></div>
  <form id="join-f" novalidate><label class="em">Email<input id="join-e" type="email" autocomplete="email" inputmode="email" placeholder="you@gmail.com" aria-describedby="join-m join-t"></label><p class="etip" id="join-t" role="status" data-for="join-e"></p>
  <button class="btn">Send me internships</button>
  <details class="em"><summary>Add your field, year and school (optional)</summary><div><label>Field<select id="join-d"><option value="">Not sure yet</option>${F.map(f=>`<option value="${f.id}" ${f.id===me.f?'selected':''}>${esc(f.name)}</option>`).join('')}</select></label>
  <label>Year<select id="join-y"><option value="">Pick one</option>${YK.map(k=>`<option value="${k}" ${k===App.S.my?'selected':''}>${esc(Y[k].n)}</option>`).join('')}</select></label>
  <label class="em">School<input id="join-s" list="join-sl" autocomplete="off" placeholder="Start typing your school" value="${esc(App.campus?.mine()?.name||'')}"></label><datalist id="join-sl"></datalist></div></details>
  <p id="join-m" class="small" role="status">We only use your email for this list. <a href="#privacy">Privacy</a></p></form></div>`}
/* the same signup, one line long, for the middle of a page */
const strip=()=>!store.live||rd()?.joined?'':`<section class="mail" id="mail" aria-labelledby="mail-h"><div class="wrap"><div><h2 id="mail-h">New internships, every week.</h2><p>${PITCH}</p></div><form id="mail-f" novalidate><label class="sr" for="mail-e">Email</label><input id="mail-e" type="email" autocomplete="email" inputmode="email" placeholder="you@gmail.com" aria-describedby="mail-m mail-t"><button class="btn">Send me internships</button><p class="etip" id="mail-t" role="status" data-for="mail-e"></p><p id="mail-m" class="small" role="status"></p></form></div></section>`;
const place=()=>{box.hidden=!store.live||!!rd()?.joined||['account','admin','privacy'].includes(App.cur)};
const sid=()=>{const v=$('#join-s')?.value.trim();return v?App.campus?.search(v).find(s=>s[1]===v)?.[0]||null:null};
box.addEventListener('input',e=>{if(e.target.id==='join-s'&&App.campus)$('#join-sl').innerHTML=App.campus.search(e.target.value).map(s=>`<option value="${esc(s[1])}">${esc(s[2])}, ${s[3]}</option>`).join('')});
document.addEventListener('submit',async e=>{const w={'join-f':'join','mail-f':'mail'}[e.target.id];if(!w)return;e.preventDefault();const i=$(`#${w}-e`),b=e.target.querySelector('button'),m=$(`#${w}-m`),me=store.get('pref','me')||{},full=w==='join',bad=t=>{m.textContent=t;m.classList.add('bad');i.setAttribute('aria-invalid','true');i.focus()};
  if(!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(i.value.trim()))return bad(i.value.trim()?'Check the email address. It should look like you@gmail.com.':'Add your email first.');
  b.disabled=true;b.textContent='Saving…';const sc=full?sid():App.campus?.mine()?.id;
  try{await store.rpc('subscribe',{p_email:i.value,p_year:full?$('#join-y').value:App.S.my,p_field:full?$('#join-d').value:me.f||'',p_source:rd()?.from||from,...(sc?{p_school:sc}:{})});wr({...rd(),joined:1});
    e.target.closest('.wrap').innerHTML=`<div><h2 id="${w}-h" tabindex="-1">You’re on the list. Now let’s get you started.</h2><p>You don’t have to wait for the email. It usually comes the next morning. Press “Yes, send it” in it to start your weekly list.${App.isSchool(i.value)?' School inboxes often hide emails like ours, so check your junk folder and mark us “not junk”.':''}</p></div><div class="row"><button class="btn go" data-fnext>Next: ${esc(App.follow.label()[0].toLowerCase()+App.follow.label().slice(1))}</button></div>`;$(`#${w}-h`).focus();if(full)$('#mail')?.remove();else box.hidden=true}
  catch(x){b.disabled=false;b.textContent='Send me internships';bad(x instanceof TypeError?'No connection. Check your internet and try again.':x.status<500?x.message:'That did not save. Try again in a minute.')}});
document.querySelector('footer.foot').before(box);draw();place();addEventListener('hashchange',()=>setTimeout(place));store.on(w=>{if(w==='data'&&!box.contains(document.activeElement)&&$('#join-f')&&!$('#join-e').value)draw()});

/* ---------- privacy ---------- */
const priv=V.privacy;V.privacy=()=>{const h=priv();if(!store.live)return h;const i=h.lastIndexOf('</div></section>');
  return h.slice(0,i)+`<div><h3>The weekly email</h3><p>If you join, we store your email address, your year and field if you pick them, and which link brought you here. We do not sell the list. Every email will have a link that removes you.</p></div><div><h3>Emails about your major</h3><p>Only if you turn them on. We use the major, class and saved list in your account to pick what fits, and we keep a list of what we already told you about for four months so you don’t get it twice. Turn them off on your account page or with the link in any email.</p></div><div><h3>Counting visits</h3><p>We count how many browsers visit each day and which link brought them, such as a class or Instagram. Your browser remembers its own visit dates. We receive only “one more visit”, with no name or ID. If your browser asks sites not to track you, we skip the count.</p></div><div><h3>Contact us</h3><p>Questions, a mistake on the site, or want your email taken off the list? Write to <a href="mailto:theinterndraft@gmail.com">theinterndraft@gmail.com</a>.</p></div>`+h.slice(i)};

/* ---------- admin ---------- */
let G=null,busy=false;const NAME={direct:'Typed or saved link',class:'Class visit',groupme:'GroupMe',team:'Team chat',dorm:'Residence hall',career:'Career center',event:'Event',instagram:'Instagram',tiktok:'TikTok',youtube:'YouTube',linkedin:'LinkedIn',email:'Email',friend:'Friend',other:'Other link'};
const adm=V.admin;V.admin=()=>{const h=adm();if(!G)return h;const top=Math.max(1,...G.days.map(d=>d.visits)),dd=s=>new Date(s+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}),i=h.indexOf('</section>')+10;
  return h.slice(0,i)+`<section class="wrap growth"><h2>Growth</h2><dl>${[[G.signups,'signed up'],[G.signups_week,'signed up in 7 days'],[G.new,'browsers so far'],[G.back,'came back after a week']].map(x=>`<div><dt>${x[1]}</dt><dd>${x[0]}</dd></div>`).join('')}</dl>
  <h3>Visits, last 14 days</h3><ol class="bars">${G.days.map((d,n)=>`<li title="${dd(d.day)}: ${d.visits}"><b>${d.visits}</b><i style="height:${Math.round(d.visits/top*100)}px"></i><span${n%3!==1?' class="odd"':''}>${dd(d.day)}</span></li>`).join('')}</ol>
  <h3>Where people come from</h3>${G.sources.length?`<table><thead><tr><th>Link</th><th>Browsers</th><th>Signups</th></tr></thead><tbody>${G.sources.map(s=>`<tr><td>${NAME[s.source]||esc(s.source)}</td><td>${s.visitors}</td><td>${s.signups}</td></tr>`).join('')}</tbody></table>`:'<p>No visits counted yet.</p>'}
  <div class="row" style="margin-top:20px"><button class="btn sm" id="gr-csv">Download the email list</button></div></section>`+h.slice(i)};
const load=async()=>{if(busy||!store.user)return;busy=true;try{G=await store.rpc('admin_growth');if(App.cur==='admin')keep()}catch{}busy=false};
const aft=App.after.admin;App.after.admin=(...a)=>{aft?.(...a);if(!G)load()};
const cell=v=>{v=String(v??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return`"${v.replace(/"/g,'""')}"`};   // a spreadsheet must not run an address as a formula
document.addEventListener('click',async e=>{if(e.target.id!=='gr-csv')return;try{const L=await store.rpc('admin_subscribers'),k=['email','year','field','source','joined'],a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([[k.join(','),...L.map(r=>k.map(x=>cell(r[x])).join(','))].join('\r\n')],{type:'text/csv'}));a.download=`intern-draft-emails-${day()}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}catch(x){toast(x.message)}});
count();App.growth={count,place,strip,joined:()=>!!rd()?.joined};
}
