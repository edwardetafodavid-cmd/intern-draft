/* Sponsored spots, sold directly. OFF unless js/config.js has  sponsors: { on: true, items: [...] }.
   A spot sits in its own labeled box, outside the list. It never touches the order, the matches or who can apply. No ad network, no tracking. */
(root=>{
const BAD=/\b(bet|betting|casino|gambl\w*|sportsbook|wager\w*|parlay|loans?|lender|application fee|pay to apply)\b/i,KIND=['job','service'];
const https=u=>{try{return new URL(u).protocol==='https:'}catch{return false}};
/* why a spot can't run, or '' if it can. "checked" is the day a person looked it over; it needs a fresh look after 60 days */
function problem(s,today){if(!s?.id||!s.org||!s.title||!s.text||!s.button)return 'Something is missing';if(!KIND.includes(s.kind))return 'Say if it is a job or a service';if(!https(s.url))return 'Needs an https link';if(s.kind==='job'&&!s.pay)return 'A job has to say what it pays';
 if(!s.checked||s.checked>today||new Date(today)-new Date(s.checked)>60*864e5)return 'Needs a fresh check';if(!s.until||s.until<today)return 'Ended';if(BAD.test([s.org,s.title,s.text,s.pay].join(' ')))return 'Not allowed here';return ''}
const pick=(items,where,field,today)=>(items||[]).find(s=>!problem(s,today)&&(s.where||[]).includes(where)&&(!s.fields?.length||!field||s.fields.includes(field)))||null;
root.Sponsors={problem,pick};
if(typeof document==='undefined'||!root.App)return;
const A=root.App,{$,esc,store,S}=A,C=root.DRAFT_CONFIG?.sponsors,on=C?.on===true;A.sponsors={on};if(!on)return;
const today=()=>A.T.iso(new Date());let P=null,who=null;
const box=s=>`<aside class="spon" aria-label="Sponsored by ${esc(s.org)}"><p class="sl">Sponsored</p><div><h3>${esc(s.title)}</h3><p class="so">${esc(s.org)}${s.pay?`. ${esc(s.pay)}`:''}</p><p>${esc(s.text)}</p></div><a class="btn alt sm" href="${esc(s.url)}" target="_blank" rel="sponsored noopener noreferrer">${esc(s.button)}</a><p class="sw">${esc(s.org)} paid for this spot. It isn’t one of your matches and doesn’t change your list. <a href="#premium">Go without them</a></p></aside>`;
/* nothing shows until we know the student isn't on Premium */
async function ready(){const u=store.user?.id||'';if(who===u)return;if(!u){P=false;who=u;return}try{P=!!(await store.rpc('get_premium')).premium}catch{P=true}who=u}
const spot=async(where,field,put)=>{const v=A.cur;await ready();if(A.cur!==v)return;document.querySelectorAll('.spon').forEach(e=>e.remove());if(P)return;const s=pick(C.items,where,field(),today());if(s)put(box(s))};
const board=()=>spot('board',()=>$('#b-f')?.value,h=>$('#b-list')?.insertAdjacentHTML('beforebegin',h));
const drop=()=>spot('drop',()=>S.f,h=>{const l=$('.d-list');if(!l||l.getAttribute('aria-busy')==='true'||!$('.opps',l))return;const k=$('.locked',l);k?k.insertAdjacentHTML('beforebegin',h):l.insertAdjacentHTML('beforeend',h)});
for(const [k,f] of [['board',board],['drop',drop]]){const was=A.after[k];A.after[k]=(...a)=>{was?.(...a);f()};if(A.cur===k)f()}
document.addEventListener('change',e=>{if(e.target.id==='b-f')board()});store.on(()=>{if((store.user?.id||'')!==who)({board,drop})[A.cur]?.()});
})(globalThis);
