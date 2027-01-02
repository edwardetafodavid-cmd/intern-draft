/* Small reasons to share, right after someone does something. One a day at most, always easy to close,
   and it stops for good after they close it twice. Nothing is ever locked behind sharing. */
{
const {store,days,closes,esc}=App,KEY='intern-draft-share-nudge',ON=['Saved','Getting ready'],SENT=['Applied','Interview','Offer'];
const rd=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{no:9}}},wr=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch{}};
const snap=()=>Object.fromEntries(store.all('apps').filter(a=>a.status).map(a=>[a.id,a.status]));
let had=snap(),who=store.user?.id||'';
function look(){
  const n=snap(),new1=Object.keys(n).filter(i=>n[i]!==had[i]),before=had,u=store.user?.id||'',same=u===who;had=n;who=u;
  if(!same||new1.length!==1)return;
  const id=new1[0],o=App.OPPS.find(x=>x.id===id),c=rd(),today=new Date().toDateString();if(!o||c.day===today||(c.no||0)>1)return;
  const nm=esc(o.name.replace(/ \(.*/,'')),e=closes(o),d=e&&o.src!=='est'?days(e.d):-1;let say=null;
  if(SENT.includes(n[id])&&!SENT.includes(before[id]))say=['You applied','Who should apply with you?',`Send ${nm} to a friend and get ready together.`];
  else if(n[id]==='Saved'&&!before[id]&&Object.values(n).filter(s=>ON.includes(s)).length===2)say=['Saved',`Know someone who’d want this?`,`Send ${nm} to a friend.${d>=0&&d<=30?` It closes ${d<1?'today':d===1?'tomorrow':`in ${d} days`}.`:''}`];
  if(!say)return;
  setTimeout(()=>{if(App.next.busy||App.proof?.busy||document.body.classList.contains('asking'))return;wr({...c,day:today});App.next.pop(say[0],0,[say[1],say[2],()=>App.share.send(id),true,()=>wr({...rd(),no:(rd().no||0)+1})])},1500);
}
for(const n of ['click','change'])document.addEventListener(n,()=>setTimeout(look,130));
}
