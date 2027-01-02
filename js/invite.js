/* Two things worth sharing.
   1. Invite someone by name: their badge fills in as you type, and the text is already written. Names stay on this device; only the message you send has one.
   2. My story card: a picture for Instagram or a text, with your badge and what you're going for. Made on this device, never uploaded. */
{
const {$,$$,esc,store,toast}=App,K='intern-draft-invited',box=document.createElement('dialog');box.id='inv';box.setAttribute('aria-labelledby','iv-h');document.body.append(box);
const list=()=>{try{const l=JSON.parse(localStorage.getItem(K));return Array.isArray(l)?l.filter(x=>typeof x==='string'&&x):[]}catch{return[]}};
const add=n=>{try{localStorage.setItem(K,JSON.stringify([...list().filter(x=>x!==n),n].slice(-8)))}catch{}};
App.invited={list,card:()=>card()};
const tidy=s=>s.replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,20),ini=n=>[...n][0]?.toUpperCase()||'';
const strap=(c,pic,name)=>`<span class="cb ${c}"><i class="cl"></i><span class="cc"><i class="ch"></i><span class="cp">${pic}</span><b>${name}</b></span></span>`;
const grp=()=>store.user?App.groups?.now():null;
const msg=n=>{const g=grp();return `${n?n+', ':''}I saved you a spot${g?` in ${g.name}`:''}. Let’s find internships together.`};
const url=()=>{const g=grp();return g?App.groups.link(g):App.share.HOME};
function invite(){box.innerHTML=`<div class="iv-a" aria-hidden="true">${strap('',App.crewArt.mePic(),'You')}<span id="iv-p"></span></div><form class="iv-b" id="iv-f"><h2 id="iv-h" tabindex="-1">Who’s coming with you?</h2><label>Your friend’s first name<input id="iv-n" maxlength="20" autocomplete="off" placeholder="Maya"></label><p class="iv-m" id="iv-m"></p><div class="row"><button class="btn">Send it</button><button type="button" class="btn alt" data-ivx>Close</button></div></form>`;
  const see=()=>{const n=tidy($('#iv-n').value);$('#iv-p').innerHTML=n?strap('',`<span class="cy ci" style="background:#8FE0D2">${esc(ini(n))}</span>`,esc(n)):strap('ce','<span class="cx"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span>','Your friend?');$('#iv-m').textContent=msg(n)};
  see();$('#iv-n').oninput=see;box.showModal();$('#iv-n').focus();
  $('#iv-f').onsubmit=async e=>{e.preventDefault();const n=tidy($('#iv-n').value);if(!await App.share.out('The Intern Draft',msg(n),url()))return;if(n)add(n);try{localStorage.setItem(App.share.KEY,App.share.sent()+1)}catch{}box.close();if(['home','friends'].includes(App.cur))App.keep()}}

/* the card, drawn at Instagram story size */
const W=1080,H=1920,saved=()=>store.all('apps').filter(a=>a.status&&a.status!=='Not this time').map(a=>App.OPPS.find(o=>o.id===a.id)).filter(Boolean),short=o=>o.name.replace(/ \(.*/,'');
const wrap=(c,t,w,max)=>{const out=[];let l='';for(const x of t.split(' ')){const n=l?l+' '+x:x;if(l&&c.measureText(n).width>w){out.push(l);l=x}else l=n}out.push(l);if(out.length>max){out.length=max;while(c.measureText(out[max-1]+'…').width>w)out[max-1]=out[max-1].slice(0,-1);out[max-1]+='…'}return out};
function paint(cv,name,picks,pic){const c=cv.getContext('2d'),big=s=>`400 ${s}px Gloock, Georgia, serif`,sans=(s,w=600)=>`${w} ${s}px "Instrument Sans", Arial, sans-serif`;
  let g=c.createLinearGradient(0,0,W*.4,H);for(const[a,b]of[[0,'#1C0C45'],[.42,'#3A1A78'],[.74,'#8A2F9C'],[1,'#F0567F']])g.addColorStop(a,b);c.fillStyle=g;c.fillRect(0,0,W,H);
  c.fillStyle='#fff';for(let i=0;i<60;i++){c.globalAlpha=.25+(i%5)/8;c.fillRect((i*197)%W,(i*131)%760,i%7?3:5,i%7?3:5)}c.globalAlpha=1;
  c.textAlign='center';c.save();c.translate(W/2,0);c.rotate(-.035);
  g=c.createLinearGradient(-44,0,44,0);g.addColorStop(0,'#E77FA8');g.addColorStop(.5,'#FF9CC0');g.addColorStop(1,'#FFC4D9');c.fillStyle=g;c.fillRect(-44,-60,88,340);
  c.shadowColor='rgba(12,4,32,.5)';c.shadowBlur=70;c.shadowOffsetY=34;c.fillStyle='#FBF7FF';c.beginPath();c.roundRect(-390,260,780,pic?1150:1080,56);c.fill();c.shadowColor='transparent';
  c.fillStyle='#2A1560';c.beginPath();c.roundRect(-80,300,160,34,17);c.fill();
  g=c.createLinearGradient(-330,380,330,800);g.addColorStop(0,'#3A1A78');g.addColorStop(.6,'#8A2F9C');g.addColorStop(1,'#F0567F');c.fillStyle=g;c.beginPath();c.roundRect(-330,376,660,pic?440:350,36);c.fill();if(pic){c.save();c.clip();pic.src.startsWith('data:image/jpeg')?c.drawImage(pic,0,40,240,160,-330,376,660,440):c.drawImage(pic,-210,372,420,458);c.restore();c.translate(0,90)}
  if(pic){c.fillStyle='#1B0C3D';let s=96;c.font=big(s);const h=name?name+' is going for':'I’m going for';while(c.measureText(h).width>670)c.font=big(s-=4);c.fillText(h,0,840-20)}else{c.fillStyle='#fff';let s=190;c.font=big(s);while(c.measureText(name||'Me').width>590)c.font=big(s-=8);c.textBaseline='middle';c.fillText(name||'Me',0,556);c.textBaseline='alphabetic';c.fillStyle='#7A2FC4';c.font=sans(38);c.fillText('I’m going for',0,812)}
  let y=pic?930:890;c.fillStyle='#1B0C3D';
  const s=pic?picks.length>2?44:50:picks.length>2?48:58,rows=picks.map(p=>{c.font=big(s);return wrap(c,p,680,2)}),n=rows.flat().length;y=Math.max(y,(pic?1100:1080)-((n*s*1.14+(rows.length-1)*24)/2)+20);if(pic)y=Math.max(930,Math.min(y,1000));for(const r of rows){c.font=big(s);for(const l of r){c.fillText(l,0,y);y+=s*1.14}y+=24}
  if(!picks.length){c.font=big(64);c.fillText('my first internship',0,930)}
  c.restore();c.fillStyle='#fff';c.font=big(128);c.fillText('Who’s in?',W/2,1590);c.font=sans(46);c.fillText('Find yours at theinterndraft.com',W/2,1676)}
async function card(){const all=saved().slice(0,12),who=tidy(grp()?.people.find(p=>p.me)?.name||'');
  box.innerHTML=`<form class="iv-b" id="iv-f"><h2 id="iv-h" tabindex="-1">Post what you’re going for.</h2><p>Put it on your story and see who wants in.</p><canvas class="iv-c" width="${W}" height="${H}" role="img" aria-label="Your story card"></canvas><label>Your first name<input id="iv-n" maxlength="20" autocomplete="given-name" value="${esc(who)}"></label>${all.length?`<p><b>Pick up to 3</b></p><div class="iv-l">${all.map((o,i)=>`<label class="task"><input type="checkbox" value="${i}" ${i<3?'checked':''}><span>${esc(short(o))}</span></label>`).join('')}</div>`:'<p class="small">Save an internship and it can go on your card.</p>'}${App.char.any()?'':'<p><button type="button" class="link" id="iv-ch">Add your character or photo first</button></p>'}<div class="row mk-f"><button class="btn">${canFile()?'Share it':'Save the picture'}</button><button type="button" class="btn alt" data-ivx>Close</button></div></form>`;
  const cv=$('canvas',box),on=()=>$$('input:checked',box),draw=()=>paint(cv,tidy($('#iv-n').value),on().map(c=>short(all[+c.value])),pic);let pic=null;if(App.char.photo())try{const im=new Image();im.src=App.char.photo();await im.decode();pic=im}catch{}else if(App.char.mine())try{const s=App.char.draw(App.char.mine()).replace('<svg ','<svg width="600" height="654" '),im=new Image();im.src='data:image/svg+xml,'+encodeURIComponent(s);await im.decode();pic=im}catch{}
  box.showModal();$('#iv-h').focus({preventScroll:true});try{await Promise.all([document.fonts.load('400 60px Gloock'),document.fonts.load('600 40px "Instrument Sans"')])}catch{}draw();
  $('#iv-f').oninput=e=>{if(e.target.type==='checkbox'&&on().length>3){e.target.checked=false;toast('Three fits best')}draw()};
  $('#iv-f').onsubmit=async e=>{e.preventDefault();const b=await new Promise(r=>cv.toBlob(r,'image/png')),f=new File([b],'my-intern-draft-card.png',{type:'image/png'});
    if(canFile())try{await navigator.share({files:[f],text:'Who’s in? '+App.share.HOME});toast('Nice. Now see who’s in');box.close();return}catch(x){if(x.name==='AbortError')return}
    await App.give('my-intern-draft-card.png',b);toast('Saved. Post it on your story')}}
const canFile=()=>{try{return matchMedia('(pointer:coarse)').matches&&!!navigator.canShare?.({files:[new File([''],'a.png',{type:'image/png'})]})}catch{return false}};
document.addEventListener('click',e=>{const t=e.target;if(t.closest('[data-ivx]')||t===box)box.close();else if(t.closest('#iv-ch')){box.close();App.char.open()}else if(t.closest('[data-inv]'))invite();else if(t.closest('[data-mycard]'))card()});
}
