/* Which state a listing is in, read from its own words. No page code, so it can be tested.
   Nothing is guessed: a listing that names no place has no state, and the board says so. */
(function(root){
const N={AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',DC:'Washington, DC',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming'};
/* big cities that postings name without a state */
const CITY={'San Francisco':'CA','Los Angeles':'CA','San Diego':'CA','Chicago':'IL','Boston':'MA','Austin':'TX','Houston':'TX','Dallas':'TX','Atlanta':'GA','Baltimore':'MD','Bethesda':'MD','Philadelphia':'PA','Pittsburgh':'PA','Seattle':'WA','Denver':'CO','Detroit':'MI','Nashville':'TN','Memphis':'TN','Indianapolis':'IN','Des Moines':'IA','Cleveland':'OH','Miami':'FL','Salt Lake City':'UT','Milwaukee':'WI','New Orleans':'LA','Minneapolis':'MN','Las Vegas':'NV'};
/* listings whose words name no state: where the program itself says it happens */
const OWN={ciaa:['MD'],nih:['MD'],usu:['MD'],stj:['DC'],cbcf:['DC'],airspace:['DC','VA'],legacy:['GA'],nsbe:['MA']};
/* next door. Only places a student could reach without moving far */
const NEAR={MD:['DC','VA','DE','PA'],DC:['MD','VA'],VA:['DC','MD','NC'],DE:['MD','PA','NJ'],PA:['NJ','MD','DE','NY'],NJ:['NY','PA'],NY:['NJ','CT'],CT:['NY','MA','RI'],MA:['RI','CT','NH'],RI:['MA','CT'],NH:['MA','VT','ME'],VT:['NH','MA'],ME:['NH'],NC:['VA','SC'],SC:['NC','GA'],GA:['SC','AL','FL'],AL:['GA','MS','TN'],MS:['AL','LA','TN'],LA:['MS','TX'],TN:['KY','AL','GA'],KY:['OH','IN','TN'],OH:['KY','IN','MI'],IN:['IL','OH','KY'],IL:['IN','WI','MO'],WI:['IL','MN'],MN:['WI','IA'],IA:['IL','NE','MN'],MO:['IL','KS'],KS:['MO'],NE:['IA'],AR:['TN','MO','OK'],OK:['TX','KS','AR'],WA:['OR'],OR:['WA'],NV:['CA','UT'],UT:['NV','CO'],WV:['VA','PA','OH'],FL:['GA'],MI:['OH','IN']};
const NAMED=Object.entries(N).filter(([k])=>k!=='DC'&&k!=='WA').map(([k,n])=>[k,new RegExp((k==='VA'?'(?<!West )':'')+`\\b${n}\\b`+(k==='NY'||k==='GA'?'(?! (Life|Tech))':''))]),memo=new WeakMap();
function states(o){if(memo.has(o))return memo.get(o);
  /* only the part after the employer's name, so "Virginia Tech" in Texas is not a Virginia job */
  let w=String(o.what||'');const emp=o.feed&&String(o.name).split(':')[0];if(emp&&w.includes(emp))w=w.replace(emp,' ');
  const s=new Set(OWN[o.id]||[]);
  if(/Washington,? D\.?C\b/.test(w))s.add('DC');
  const r=w.replace(/Washington,? D\.?C\b\.?/g,' ');
  for(const m of r.matchAll(/(?:,|\bin) ([A-Z]{2})\b/g))if(N[m[1]])s.add(m[1]);
  for(const [k,re] of NAMED)if(re.test(r))s.add(k);
  if(/, Washington\b|\bin Washington\b(?! (University|Square))/.test(r))s.add('WA');
  if(!s.size)for(const c in CITY)if(new RegExp(`\\b${c}\\b`).test(r))s.add(CITY[c]);
  const a=[...s];memo.set(o,a);return a}
const remote=o=>/\b(remote|virtual|online)\b/i.test(String(o.what||''));
const near=k=>NEAR[k]||[],say=a=>a.map(k=>N[k]).join(' and ').replace(/ and (?=.* and )/g,', ');
/* what the search box can find a listing by: "maryland" and "md" both work */
const words=o=>states(o).map(k=>N[k]+' '+k).join(' ')+(remote(o)?' remote online':'');
root.Place={N,states,remote,near,say,words};
})(typeof window==='undefined'?globalThis:window);
