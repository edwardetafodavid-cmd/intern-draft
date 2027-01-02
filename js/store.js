/* Everything a student makes lives here. It saves on the device first, then syncs if they are signed in.
   Each record carries the time it last changed, so two devices merge record by record and the newest edit wins. */
(function(root){
const COLS=['pref','done','apps','resumes','li','stories','skills','drills'],KEY='intern-draft-v2',SKEY='intern-draft-session',PKEY='intern-draft-pending',VKEY='intern-draft-verifier';
const empty=()=>Object.fromEntries(COLS.map(c=>[c,{}])),isO=o=>o&&typeof o==='object'&&!Array.isArray(o);
const safe=k=>typeof k==='string'&&k.length<=120&&!['__proto__','constructor','prototype'].includes(k);
/* newest record wins; ties are settled the same way on every device */
function merge(into,from){let ch=false;if(!isO(from))return ch;
  for(const c of COLS){if(!isO(from[c]))continue;for(const k of Object.keys(from[c])){const b=from[c][k],a=into[c][k];if(!safe(k)||!isO(b))continue;const bu=+b.u||0,au=a?+a.u||0:-1;
    if(bu>au||(bu===au&&JSON.stringify(b)>JSON.stringify(a))){into[c][k]=b;ch=true}}}return ch}
function fromV1(o,now=1){const c=empty();if(!isO(o))return c;
  if(o.y||o.f)c.pref.me={y:o.y,f:o.f,u:now};for(const k in o.done||{})c.done[k]={on:1,u:now};for(const k in o.saved||{})c.apps[k]={status:o.saved[k],u:now};
  const r=o.mine||o.r;if(isO(r))c.resumes.main={title:'My resume',body:r,u:now};if(isO(o.l)&&Object.keys(o.l).length)c.li.me={...o.l,u:now};return c}
function make({storage,fetch:go,config={},now=()=>Date.now(),wait=(f,ms)=>setTimeout(f,ms),locks}={}){
  const live=!!(config.url&&config.key),cloud=live&&config.signIn!==false,subs=new Set(),st={C:empty(),rev:0,owner:null,dirty:false,status:cloud?'signed-out':'device',error:''};
  let ses=null,timer=null,running=null,refreshing=null,tries=0;
  const rd=k=>{try{return JSON.parse(storage.getItem(k))}catch{return null}},wr=(k,v)=>{try{v==null?storage.removeItem(k):storage.setItem(k,JSON.stringify(v));return true}catch{return false}};
  const tell=w=>subs.forEach(f=>f(w));
  const persist=()=>{const o=rd(KEY);if(o&&o.owner===st.owner)merge(st.C,o.C);if(!wr(KEY,{C:st.C,rev:st.rev,owner:st.owner,dirty:st.dirty}))st.error='This browser is not letting us save. Download your work before you close it.'};
  const setS=(s,e='')=>{st.status=s;st.error=e;tell('status')};
  function boot(){const o=rd(KEY);if(o){merge(st.C,o.C);st.rev=o.rev||0;st.owner=o.owner||null;st.dirty=!!o.dirty}else{const v1=rd('intern-draft-v1');if(v1){merge(st.C,fromV1(v1));persist()}}
    if(cloud){ses=rd(SKEY);if(ses&&st.owner===ses.user.id)setS('saved');else ses=null}}
  function put(c,k,rec){const old=st.C[c][k];rec.u=Math.max(now(),(old?.u||0)+1);st.C[c][k]=rec;st.dirty=true;persist();later()}
  const set=(c,k,patch)=>{const r={...(st.C[c][k]?.x?{}:st.C[c][k]),...patch};delete r.x;put(c,k,r)};
  const remove=(c,k)=>{const o=st.C[c][k];put(c,k,{x:1});return o};
  const restore=(c,k,o)=>put(c,k,{...o});
  const get=(c,k)=>{const r=st.C[c][k];return r&&!r.x?r:null};
  const all=c=>Object.keys(st.C[c]).filter(k=>!st.C[c][k].x).map(id=>({id,...st.C[c][id]}));
  /* ----- server ----- */
  const raw=async(path,body,token)=>{const r=await go(config.url+path,{method:'POST',headers:{apikey:config.key,'content-type':'application/json',...(token?{authorization:`Bearer ${token}`}:{})},body:JSON.stringify(body||{})});let j=null;try{j=await r.json()}catch{}
    if(!r.ok){const e=new Error(j?.message||j?.msg||j?.error_description||`Server said ${r.status}`);e.status=r.status;throw e}return j};
  const keepSes=s=>{ses={access_token:s.access_token,refresh_token:s.refresh_token,exp:now()+(s.expires_in||3600)*1000,user:{id:s.user.id,email:s.user.email}};wr(SKEY,ses);return ses};
  const refresh=()=>refreshing||(refreshing=(async()=>{const work=async()=>{const d=rd(SKEY);if(d&&d.access_token!==ses.access_token&&d.user.id===ses.user.id){ses=d;return}   // another tab already renewed it
      try{keepSes(await raw('/auth/v1/token?grant_type=refresh_token',{refresh_token:ses.refresh_token}))}catch(e){if(e.status>=400&&e.status<500&&e.status!==429){ses=null;wr(SKEY,null);setS('signed-out','Your sign-in ran out. Sign in again to sync. Your work is safe on this device.')}throw e}};
      return locks?locks.request('intern-draft-refresh',work):work()})().finally(()=>refreshing=null));
  async function rpc(fn,args){if(!live)throw new Error('Accounts are not switched on');if(ses&&ses.exp-now()<60000)await refresh();
    try{return await raw('/rest/v1/rpc/'+fn,args,ses?.access_token)}catch(e){if(e.status===401&&ses){await refresh();return raw('/rest/v1/rpc/'+fn,args,ses?.access_token)}throw e}}
  const later=(ms=1500)=>{if(!ses)return;clearTimeout(timer);timer=wait(()=>sync().catch(()=>{}),ms)};
  function sync(pull){if(!ses)return Promise.resolve();return running||(running=(async()=>{setS('saving');try{
      if(pull||!st.rev){const g=await rpc('get_state');if(g.rev&&merge(st.C,g.state))tell('data');st.rev=g.rev;if(!g.rev)st.dirty=true}
      for(let i=0;st.dirty&&i<5;i++){const snap=JSON.stringify(st.C);const r=await rpc('save_state',{p_state:JSON.parse(snap),p_base:st.rev});
        if(r.ok){st.rev=r.rev;st.dirty=JSON.stringify(st.C)!==snap}else{if(merge(st.C,r.state))tell('data');st.rev=r.rev}}
      tries=0;persist();setS('saved');if(st.dirty)later()
    }catch(e){persist();if(ses){if(e.status&&e.status<500&&e.status!==429)setS('error',e.message);else{setS('offline');later(Math.min(3e5,4000*2**tries++))}}throw e}})().finally(()=>running=null))}
  const sendCode=async email=>{const e=email.trim().toLowerCase();await raw('/auth/v1/otp',{email:e,create_user:true});wr(PKEY,{email:e,at:now()})};
  /* Google, Apple, Microsoft. We keep a secret on this device and send only its fingerprint, so a code stolen from the address bar is useless (PKCE). */
  const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  async function startWith(provider,back){if(!['google','apple','azure','linkedin_oidc'].includes(provider))throw new Error('Unknown sign-in');const v=b64(crypto.getRandomValues(new Uint8Array(48)));wr(VKEY,{v,at:now()});
    const c=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))));
    return `${config.url}/auth/v1/authorize?`+new URLSearchParams({provider,redirect_to:back,code_challenge:c,code_challenge_method:'s256',...(provider==='azure'?{scopes:'email'}:{})})}
  async function finishWith(code){const w=rd(VKEY);wr(VKEY,null);if(!w||now()-w.at>6e5)throw new Error('That sign-in took too long. Try again');return finish(await raw('/auth/v1/token?grant_type=pkce',{auth_code:code,code_verifier:w.v}))}
  const call=async(fn,body)=>{if(!ses)throw new Error('Sign in first');if(ses.exp-now()<60000)await refresh();return raw('/functions/v1/'+fn,body,ses.access_token)};
  const signIn=async(email,code)=>finish(await raw('/auth/v1/verify',{type:'email',email:email.trim().toLowerCase(),token:code.trim()}));
  /* The emailed link lands here with the sign-in in the address. If this browser asked for it, sign in. If not (asked on a
     computer, opened on a phone), the page names the account and asks first, so a stranger's link can't quietly pull work into their account. */
  async function openLink(hash){const p=new URLSearchParams(String(hash).replace(/^#/,''));if(p.get('error_description'))throw new Error('That link is used up or too old. Ask for a new email');
    const t=p.get('access_token'),r=await go(config.url+'/auth/v1/user',{headers:{apikey:config.key,authorization:`Bearer ${t}`}}),user=r.ok?await r.json():null;
    if(!user?.email)throw new Error('That link did not work. Ask for a new email');
    const want=rd(PKEY);return{email:user.email,asked:!!want&&now()-want.at<36e5&&want.email===user.email.toLowerCase(),accept:()=>finish({access_token:t,refresh_token:p.get('refresh_token'),expires_in:+p.get('expires_in')||3600,user})}}
  async function finish(session){const s=keepSes(session);wr(PKEY,null);
    if(st.owner&&st.owner!==s.user.id){st.C=empty();st.rev=0}                    // someone else's work was on this device; it must not leak in
    const first=!st.owner;st.owner=s.user.id;const g=await rpc('get_state');
    if(first&&g.rev){const a=st.C.resumes.main,b=g.state?.resumes?.main;if(a&&!a.x&&a.u>0&&b&&!b.x&&JSON.stringify(a.body)!==JSON.stringify(b.body)){st.C.resumes['r'+now().toString(36)]={...a,title:(a.title||'My resume')+' (from this device)'};delete st.C.resumes.main}}
    merge(st.C,g.state);st.rev=g.rev;st.dirty=true;wr(KEY,{C:st.C,rev:st.rev,owner:st.owner,dirty:true});tell('data');await sync()}
  async function signOut(force){if(st.dirty&&!force)await sync();if(st.dirty&&!force)throw new Error('Some work has not synced yet');const t=ses?.access_token;wipe();if(t)raw('/auth/v1/logout',{},t).catch(()=>{})}
  function wipe(){clearTimeout(timer);ses=null;wr(SKEY,null);st.C=empty();st.rev=0;st.owner=null;st.dirty=false;wr(KEY,null);wr('intern-draft-v1',null);setS(cloud?'signed-out':'device');tell('data')}
  const other=()=>{const o=rd(KEY),d=rd(SKEY);if(cloud&&ses&&!d){ses=null;st.C=empty();st.owner=null;st.rev=0;st.dirty=false;setS('signed-out');tell('data');return}
    const fresh=cloud&&!ses&&d&&o?.owner===d.user.id;if(cloud&&d&&(!ses||d.user.id===ses.user.id)){ses=d;if(st.owner!==d.user.id&&o?.owner===d.user.id){st.C=empty();st.owner=d.user.id}}if(o&&o.owner===st.owner){st.rev=Math.max(st.rev,o.rev||0);const ch=merge(st.C,o.C);if(fresh)setS('saved');if(ch||fresh)tell('data')}};   // fresh: signed in from another tab
  const importAll=o=>{const c=isO(o?.state)?o.state:isO(o?.C)?o.C:null;if(!c||!COLS.some(k=>isO(c[k])))throw new Error('That file is not an Intern Draft backup');for(const k of COLS)if(isO(c[k]))for(const i of Object.keys(c[k]))if(safe(i)&&isO(c[k][i])&&!c[k][i].x)put(k,i,{...c[k][i]});tell('data')};
  boot();
  return {st,get C(){return st.C},get,set,put,remove,restore,all,on:f=>(subs.add(f),()=>subs.delete(f)),live,cloud,rpc,sync,sendCode,signIn,startWith,finishWith,call,providers:config.providers||[],codes:config.emailCodes!==false,openLink,signOut,wipe,other,importAll,get user(){return ses?.user||null},exportAll:()=>({exported_at:new Date(now()).toISOString(),state:st.C})};
}
root.makeStore=make;root.StoreParts={merge,fromV1,empty};
})(typeof window==='undefined'?globalThis:window);
