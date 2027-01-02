/* A small QR code maker, so an invite can be scanned without any outside service. One size only (version 4, level L): up to 78 letters. */
(function(root){
const E=[],L=[];for(let i=0,x=1;i<255;i++){E[i]=x;L[x]=i;x=x*2^(x>127?285:0)}const mul=(a,b)=>a&&b?E[(L[a]+L[b])%255]:0;
const MASK=[(r,c)=>(r+c)%2,(r)=>r%2,(r,c)=>c%3,(r,c)=>(r+c)%3,(r,c)=>((r>>1)+Math.floor(c/3))%2,(r,c)=>r*c%2+r*c%3,(r,c)=>(r*c%2+r*c%3)%2,(r,c)=>((r+c)%2+r*c%3)%2];
function qr(text){const N=33,b=[...new TextEncoder().encode(text)];if(b.length>78)throw new Error('Too long for this code');
  let bits='0100'+b.length.toString(2).padStart(8,'0')+b.map(x=>x.toString(2).padStart(8,'0')).join('')+'0000';bits=bits.slice(0,640);while(bits.length%8)bits+='0';
  const d=bits.match(/.{8}/g).map(x=>parseInt(x,2));for(let i=0;d.length<80;i++)d.push(i%2?17:236);
  let g=[1];for(let i=0;i<20;i++){const n=Array(g.length+1).fill(0);g.forEach((v,j)=>{n[j]^=v;n[j+1]^=mul(v,E[i])});g=n}
  const r=[...d,...Array(20).fill(0)];for(let i=0;i<80;i++){const f=r[i];if(f)g.forEach((v,j)=>r[i+j]^=mul(v,f))}
  const all=[...d,...r.slice(80)].map(x=>x.toString(2).padStart(8,'0')).join('');
  const base=Array.from({length:N},()=>Array(N).fill(null)),set=(y,x,v)=>{if(y>=0&&x>=0&&y<N&&x<N)base[y][x]=v?1:0};
  for(const [y,x] of [[3,3],[3,N-4],[N-4,3]])for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const k=Math.max(Math.abs(i),Math.abs(j));set(y+i,x+j,k!==2&&k!==4)}
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)set(26+i,26+j,Math.max(Math.abs(i),Math.abs(j))!==1);
  for(let i=8;i<N-8;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  const fmt=(m,k)=>{let v=(1<<3|k),e=v;for(let i=0;i<10;i++)e=e<<1^(e>>9)*0x537;const f=(v<<10|e)^0x5412,t=i=>f>>i&1,s=(x,y,v)=>m[y][x]=v;
    for(let i=0;i<6;i++)s(8,i,t(i));s(8,7,t(6));s(8,8,t(7));s(7,8,t(8));for(let i=9;i<15;i++)s(14-i,8,t(i));for(let i=0;i<8;i++)s(N-1-i,8,t(i));for(let i=8;i<15;i++)s(8,N-15+i,t(i));s(8,N-8,1)};
  fmt(base,0);
  const make=k=>{const m=base.map(a=>a.slice());let i=0;for(let c=N-1;c>0;c-=2){if(c===6)c--;for(let n=0;n<N;n++){const up=((c+1)&2)===0,y=up?N-1-n:n;for(const x of [c,c-1])if(base[y][x]===null){const v=+(all[i++]||0);m[y][x]=v^(MASK[k](y,x)===0?1:0)}}}fmt(m,k);return m};
  const cost=m=>{let s=0,dk=0;for(let y=0;y<N;y++){for(const at of [x=>m[y][x],x=>m[x][y]]){let run=1;for(let x=1;x<=N;x++)if(x<N&&at(x)===at(x-1))run++;else{if(run>4)s+=run-2;run=1}}for(let x=0;x<N;x++){dk+=m[y][x];if(y&&x&&m[y][x]===m[y-1][x]&&m[y][x]===m[y][x-1]&&m[y][x]===m[y-1][x-1])s+=3}}return s+Math.floor(Math.abs(dk/N/N*100-50)/5)*10};
  return MASK.map((_,k)=>make(k)).sort((a,b)=>cost(a)-cost(b))[0]}
const svg=(text,label)=>{const m=qr(text),n=m.length+8;return `<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="${label}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#150A33" d="${m.map((r,y)=>r.map((v,x)=>v?`M${x+4} ${y+4}h1v1h-1z`:'').join('')).join('')}"/></svg>`};
root.QR={qr,svg};
})(typeof window==='undefined'?globalThis:window);
