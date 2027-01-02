/* Career words you can tap. The first time one shows up in a listing or section, it gets a dotted line and a plain explanation. */
{
const W=[
 ['CPT',/\bCPT\b/,'Curricular Practical Training. It lets a student on an F-1 visa do off-campus work that is part of their program. Your school has to approve it before you start. Ask your international office first.'],
 ['Work authorization',/\bwork authorization\b/i,'Legal permission to work in the US. Citizens and permanent residents have it. On an F-1 visa, you usually need your school’s approval first.'],
 ['Stipend',/\bstipends?\b/i,'A set amount of money for the whole program instead of hourly pay. It may still count as income on your taxes.'],
 ['REU',/\bREU\b/,'Research Experiences for Undergraduates. Paid summer research at a college, funded by the National Science Foundation. You usually do not need to attend that college.'],
 ['Bullet',/\bbullets?\b/i,'One line on your resume under a job or project. It says what you did and what came of it.'],
 ['FAFSA',/\bFAFSA\b/,'Free Application for Federal Student Aid. One free form that decides your federal grants and loans. Many schools and scholarships use it too.'],
 ['Rolling',/\brolling\b/i,'They read applications as they come in and can stop once the spots are full. Apply early.'],
 ['Actuary',/\bactuar(?:y|ies|ial)\b/i,'Someone who uses math to work out risk and cost, mostly for insurance companies. You pass a series of exams to become one.'],
 ['Boatwright',/\bBoatwright\b/,'The P.J. Boatwright internship. The United States Golf Association helps pay for interns at state and regional golf groups. You help run events, so you don’t have to be a golfer.'],
 ['LinkedIn headline',/\bheadline\b/i,'The short line under your name on LinkedIn. It tells people what you do or what you’re looking for.'],
 ['Referral',/\breferrals?\b/i,'When someone who works there recommends you for a job.']];
const skip='a,button,summary,label,input,select,textarea,h1,h2,h3,h4,pre,option,.paper,#paper,.preview,#ask,.gl,[contenteditable],svg,.sheet',main=document.getElementById('main'),tip=document.createElement('div');
tip.id='word';tip.hidden=true;tip.setAttribute('role','dialog');tip.setAttribute('aria-live','polite');document.body.append(tip);let from=null;
function mark(){
  for(const box of main.querySelectorAll('.opp,.o-you,.do,.ap,.step,.band,.head,.shelf>.wrap,.bill,.o-facts,.wk-c')){
    if(box.closest('.opp')&&!box.matches('.opp'))continue;
    const got=new Set([...box.querySelectorAll('.gl')].map(b=>b.dataset.w)),t=document.createTreeWalker(box,NodeFilter.SHOW_TEXT),L=[];let n;while(n=t.nextNode())if(n.data.length>2)L.push(n);
    for(let n of L){if(!n.parentElement||n.parentElement.closest(skip))continue;
      for(let i=0;i<W.length;i++){if(got.has(''+i))continue;const m=W[i][1].exec(n.data);if(!m)continue;got.add(''+i);
        const b=document.createElement('button');b.type='button';b.className='gl';b.dataset.w=i;b.setAttribute('aria-expanded','false');b.setAttribute('aria-haspopup','dialog');b.textContent=m[0];const rest=n.splitText(m.index);rest.data=rest.data.slice(m[0].length);rest.before(b);n=rest}}}}
const shut=back=>{if(tip.hidden)return;tip.hidden=true;from?.setAttribute('aria-expanded','false');if(back&&from?.isConnected)from.focus({preventScroll:true});from=null};
function show(b){shut();from=b;const w=W[b.dataset.w];tip.setAttribute('aria-label',w[0]);tip.innerHTML='<b></b><p></p><button type="button" class="link">Got it</button>';tip.firstChild.textContent=w[0];tip.children[1].textContent=w[2];tip.hidden=false;b.setAttribute('aria-expanded','true');
  const r=b.getBoundingClientRect(),h=tip.offsetHeight,wd=tip.offsetWidth;tip.style.left=Math.max(12,Math.min(innerWidth-wd-12,r.left-12))+'px';tip.style.top=(r.bottom+h+16>innerHeight?Math.max(72,r.top-h-10):r.bottom+10)+'px';tip.lastChild.focus({preventScroll:true})}
document.addEventListener('click',e=>{const b=e.target.closest?.('.gl');if(b){e.preventDefault();e.stopPropagation();b===from?shut(true):show(b)}else if(!tip.contains(e.target))shut();else if(e.target.closest('.link'))shut(true)},true);
addEventListener('keydown',e=>{if(e.key==='Escape')shut(true)});addEventListener('scroll',()=>shut(),{passive:true});addEventListener('hashchange',()=>shut());
let due=0;const soon=()=>{if(!due)due=setTimeout(()=>{due=0;mark()},60)};new MutationObserver(soon).observe(main,{childList:true,subtree:true});soon();
}
