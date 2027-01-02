/* The badge is the menu. Pull it and every page hangs in front of you. */
{
const {$,$$,store,closes,closed,days,S,fld}=App,X=App.x,m=$('#menu'),tag=$('#tag');
const LACE='<span class="lace"></span>';
function draw(){
  const p=X.planState(),saved=store.all('apps').filter(a=>a.status).length,soon=App.OPPS.filter(o=>{const c=closes(o);return c&&X.fits(o,App.S.mf,App.S.my)&&!closed(o)&&o.src!=='est'&&days(c.d)<=14}).length;
  $('.m-cards',m).innerHTML=[['home','Home','Start here'],['board','Find internships',soon?`${soon} close in the next two weeks`:'Scholarships too'],['plan','My plan',p.all?'All five steps done':p.d?`${p.d} of ${p.n} steps done`:'Five simple steps'],...(store.live?[['drop','Weekly drop','New picks for you every week']]:[]),['calendar','Calendar','Deadlines and events, month by month'],['school','My school',App.campus?.mine()?.name||'Jobs, research and events on your campus'],['resume','Resume','Upload your old one or start fresh'],['tracker','Tracker',App.heard?.n()?(n=>n===1?'1 question for you':`${n} questions for you`)(App.heard.n()):'What’s due and what you sent'],['saved','Saved',saved?`${saved} saved. Albums and pay`:'Albums, and compare pay'],['friends','Friends',App.groups?.news().length?`${App.groups.news().length} new from your friends`:'Go for it together'],['fields','Fields',S.kf?`You picked ${fld(S.f).name.toLowerCase()}`:'Not sure yet? Look around']].map(([h,t,s],i)=>`<a class="mc k${i}" href="#${h}" style="--i:${i}">${LACE}<span class="face"><b>${t}</b><span>${s}</span></span></a>`).join('');
  const v=App.cur;$$('.mc',m).forEach(a=>{const h=a.hash.slice(1);if(h===v||(v==='org'&&h==='board')||(v==='field'&&h==='fields'))a.setAttribute('aria-current','page')});
}
const shut=()=>{if(m.open)m.close()};
tag.addEventListener('click',()=>{draw();m.showModal();App.snd.play('drop',.4);$('.mc[aria-current]',m)?.focus({preventScroll:true})});
$('#m-shut').addEventListener('click',shut);
m.addEventListener('click',e=>{const a=e.target.closest('a');if(a){App.snd.play('click2',.5);if(a.hash===location.hash||(a.hash==='#home'&&!location.hash)){shut();scrollTo(0,0)}}else if(e.target===m)shut()});
m.addEventListener('close',()=>tag.focus({preventScroll:true}));
}
