/* Tap instead of type. Short answers on the resume get buttons and date menus, so the typing goes to the lines that matter.
   Everything can still be typed. Buttons fill the real box, so saving works the same way. */
(function(root){
const M='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const PT=`(?:(?:${M.join('|')})[a-z]*\\.? \\d{4})`,RE=new RegExp(`^(${PT})(?:\\s*(?:[-–—]|to)\\s*(${PT}|Present|Current|Now))?$`,'i');
const tidy=s=>/^(present|current|now)$/i.test(s)?'Present':s.replace(/^([a-z]{3})[a-z]*\.?/i,(_,a)=>a[0].toUpperCase()+a.slice(1).toLowerCase());
/* "Aug 2026 – Present" into its two halves. Anything else, like "Summer 2026", is left exactly as typed */
const read=v=>{const m=String(v||'').trim().match(RE);return m?[tidy(m[1]),m[2]?tidy(m[2]):'']:null};
const write=(a,b)=>!a?'':!b||a===b?a:`${a} – ${b}`;
const months=(val,now=new Date())=>{const y=now.getFullYear();let out='',hit=!val||val==='Present';
  for(let k=y;k>y-7;k--){out+=`<optgroup label="${k}">`;for(let i=k===y?now.getMonth():11;i>=0;i--){const t=`${M[i]} ${k}`;if(t===val)hit=true;out+=`<option ${t===val?'selected':''}>${t}</option>`}out+='</optgroup>'}
  return(hit?'':`<option selected>${esc(val)}</option>`)+out};
const dates=(id,v,input)=>{const p=read(v),[a,b]=p||['',''];return `<div class="when" data-when="${id}"><div class="g2"><label>Started<select data-w="a"><option value="">Pick a month</option>${months(a)}</select></label><label>Ended<select data-w="b"><option value="">Pick a month</option><option value="Present" ${b==='Present'?'selected':''}>I still do this</option>${months(b)}</select></label></div><details ${v&&!p?'open':''}><summary>Type the dates instead</summary>${input}</details></div>`};
/* a row of answers. add = put it after what is there (skills); otherwise it takes the place of it */
const tap=(id,a,say='Tap one, or type your own',add)=>a.length?`<div class="taps" role="group" aria-label="${esc(say)}"><p class="hint">${esc(say)}</p>${a.map(t=>`<button type="button" data-tap="${esc(id)}" data-v="${esc(t)}" ${add?'data-add1="1"':''}>${esc(t)}</button>`).join('')}</div>`:'';
/* graduation: the likely dates for their class, or the next few springs */
const grads=(y,now=new Date())=>{const end=now.getFullYear()+(now.getMonth()>=5?1:0),i=['sr','jr','so','fr'].indexOf(y);return i<0?[0,1,2,3].map(n=>`Expected May ${end+n}`):[`Expected May ${end+i}`,`Expected Dec ${end+i}`,`Expected May ${end+i+1}`]};
const ROLE={exp:['Cashier','Server','Camp counselor','Tutor','Student assistant','Sales associate','Intern'],lead:['Member','Captain','President','Vice president','Treasurer','Volunteer','Mentor'],proj:[]};
const HOW=['for __ people','__ hours a week','raising $__','every week'];
root.Quick={read,write,dates,tap,grads,ROLE,HOW};
if(typeof document==='undefined')return;
const $=(s,r=document)=>r.querySelector(s),fire=e=>{e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))};
document.addEventListener('change',e=>{const w=e.target.closest?.('[data-w]')?.closest('[data-when]');if(!w)return;const i=document.getElementById(w.dataset.when),a=$('[data-w=a]',w).value,b=$('[data-w=b]',w).value;if(!i)return;
  i.value=a?write(a,b):b==='Present'?'Present':b;fire(i)});
document.addEventListener('input',e=>{const w=e.target.closest?.('[data-when]');if(!w||e.target.id!==w.dataset.when)return;const p=read(e.target.value);if(!p)return;for(const[k,v]of[['a',p[0]],['b',p[1]]]){const s=$(`[data-w=${k}]`,w);if(s!==document.activeElement&&[...s.options].some(o=>(o.value||o.text)===v))s.value=v}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-tap]');if(!b)return;const i=document.getElementById(b.dataset.tap),v=b.dataset.v;if(!i)return;
  if(b.dataset.add1){const have=i.value.split(',').map(x=>x.trim()).filter(Boolean);if(!have.some(x=>x.toLowerCase()===v.toLowerCase()))have.push(v);i.value=have.join(', ')}else i.value=v;
  fire(i);const at=i.value.indexOf('__');if(at>=0){i.focus();i.setSelectionRange(at,at+2)}});
/* school: matches show as you type. Picking one also sets "My school" if it is empty */
document.addEventListener('input',e=>{if(e.target.id!=='r-school')return;const h=$('#r-school-h'),C=root.App?.campus;if(!h||!C)return;const q=e.target.value.trim(),l=q.length>1?C.search(q).filter(s=>s[1]!==q).slice(0,4):[];
  h.innerHTML=l.length?`<ul class="hits">${l.map(s=>`<li><button type="button" data-rs="${s[0]}"><b>${esc(s[1])}</b><span>${esc(s[2])}, ${s[3]}</span></button></li>`).join('')}</ul>`:''});
document.addEventListener('click',e=>{const b=e.target.closest('[data-rs]');if(!b)return;const A=root.App,s=A.campus.byId(b.dataset.rs),i=$('#r-school');if(!s||!i)return;i.value=s.name;fire(i);$('#r-school-h').innerHTML='';if(!A.inDemo()&&!A.campus.mine())A.store.set('pref','me',{school:s.id})});
})(typeof window==='undefined'?globalThis:window);
