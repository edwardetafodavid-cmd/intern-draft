/* Lock in your class. Right after signing in, a student picks their class and graduation year once. It is kept in their account, so
   it is the same on every device, and it moves up by itself each June. One change per school year is allowed, for a wrong tap.
   This keeps their matches right. It is not proof of enrollment: nobody checks it. */
{
const {$,$$,esc,S,Y,YK,V,store,toast}=App,X=App.x,box=document.createElement('dialog');box.id='cy';box.setAttribute('aria-labelledby','cy-h');document.body.append(box);
let y='',g=0,skip='',edit=false;
const left=()=>{const k=X.cls();return !!k&&(k.c!==X.schoolYear()||!k.n)},grad=k=>X.schoolYear()+3-YK.indexOf(k);
const press=(sel,on)=>$$(sel,box).forEach(b=>b.setAttribute('aria-pressed',on(b)));
function paint(){press('[data-cyy]',b=>b.dataset.cyy===y);press('[data-cyg]',b=>+b.dataset.cyg===g);$('#cy-ok').disabled=!(y&&g);$('#cy-n').textContent=y&&g?`${Y[y].n}, class of ${g}.${y==='sr'?'':' We move you up a class every June.'}`:'Pick both to finish.'}
function open(change){const k=X.cls(),a=X.schoolYear();edit=!!change;y=S.my;g=k?.g||(y?grad(y):0);
  const ys=[...Array(6)].map((_,i)=>a+i);if(g&&!ys.includes(g))ys.unshift(g);
  box.innerHTML=`<h2 id="cy-h" tabindex="-1">${edit?'Change your class.':'Lock in your class.'}</h2><p>${edit?'You can change this once a school year, so make sure it’s right.':'You do this once. Then we only match you with internships that take your class.'}</p>
  <fieldset><legend>What year are you?</legend><div class="cy-r">${YK.map(k=>`<button type="button" data-cyy="${k}">${Y[k].n}</button>`).join('')}</div></fieldset>
  <fieldset><legend>When do you graduate?</legend><div class="cy-r g">${ys.map(n=>`<button type="button" data-cyg="${n}">${n}</button>`).join('')}</div></fieldset>
  <p id="cy-n" class="cy-n" role="status"></p><div class="row"><button type="button" class="btn" id="cy-ok">Lock it in</button><button type="button" class="${edit?'btn alt':'link'}" id="cy-no">${edit?'Keep it as it is':'I’m not in college right now'}</button></div>`;
  paint();box.showModal();$('#cy-h').focus({preventScroll:true})}
box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.cyy){y=b.dataset.cyy;g=grad(y);paint()}else if(b.dataset.cyg){g=+b.dataset.cyg;paint()}
  else if(b.id==='cy-no'){if(!edit)store.set('pref','me',{nc:1});box.close()}
  else if(b.id==='cy-ok'){const k=X.cls(),a=X.schoolYear();if(k&&!left())return box.close();
    if(!k||k.now!==y||k.g!==g)store.set('pref','cls',{y,g,ay:a,c:a,n:k?1:0});box.close();X.setMe();toast(`Locked in: ${Y[y].n}, class of ${g}`)}});
box.addEventListener('cancel',()=>{if(!edit)skip=store.user?.id||''});      // closed with Escape: this account is asked again next visit
/* ask once they are signed in and their saved work has arrived, and never on top of another window */
const due=()=>store.user&&store.st.rev&&!X.cls()&&!store.get('pref','me')?.nc&&skip!==store.user.id&&!['admin','privacy'].includes(App.cur);
let t;const look=()=>{clearTimeout(t);if(!due())return;t=setTimeout(()=>{if(!due()||box.open)return;if(document.querySelector('dialog[open]')||document.activeElement?.matches('input,textarea,select'))return look();open()},900)};
store.on(look);addEventListener('hashchange',look);
const acc=V.account;V.account=()=>{const h=acc();if(!store.user)return h;const k=X.cls(),i=h.indexOf('</section>')+10;
  return h.slice(0,i)+`<section class="wrap cy-a"><h2>Your class</h2>${k?`<p class="cy-big">${Y[k.now].n}, class of ${k.g}</p><p>Locked in. ${k.now==='sr'?'':'It moves up by itself every June. '}${left()?'Picked the wrong one? You can change it once this school year.':`You already changed it this school year. You can change it again on June 1, ${X.schoolYear()}. If it’s wrong now, email <a href="mailto:theinterndraft@gmail.com">theinterndraft@gmail.com</a>.`}</p>${left()?'<div class="row"><button class="btn alt sm" data-cy="1">Change my class</button></div>':''}`:'<p>Lock it in once and your matches stay right.</p><div class="row"><button class="btn sm" data-cy="">Lock in my class</button></div>'}</section>`+h.slice(i)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-cy]');if(b)open(b.dataset.cy)});
App.classyear={open,left,due};look();
}
