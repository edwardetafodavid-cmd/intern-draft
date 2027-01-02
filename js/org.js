/* One page per organization, dressed in its own colours and material. Facts come from the listing. */
{
const {$,esc,F,Y,YK,S,V,T,fld,ext,store,fmt,days,nextDate,closed}=App,X=App.x;
/* id: [main colour, second colour, type style, headline, who they are] */
const O={
ncaapg:['#00538B','#6CC5F0','sport','Your game goes to grad school.','The NCAA runs college sports championships. This award is for athletes who want to keep studying after their last season.'],
fox:['#0B1F5C','#FFC72C','sport','See your work on game day.','FOX Sports puts live games and studio shows on air. Interns sit with the crews that make them.'],
nbahbcu:['#17408B','#F2B9A0','sport','From an HBCU to the league.','The NBA Foundation and the league open team and league offices to HBCU students.'],
ciaa:['#0A3A6B','#F58A3C','sport','A whole week of HBCU basketball.','The CIAA is one of the oldest Black athletic conferences. Tournament week also brings employers to town.'],
legacy:['#2A2118','#D9A35B','sport','Shake hands where football lives.','The HBCU Legacy Bowl showcases HBCU football. Its career fair meets at the College Football Hall of Fame.'],
teamwork:['#16233D','#7ED957','sport','Every team, one front door.','TeamWork Online is where many pro teams and leagues post their openings.'],
fitz:['#2B2A2E','#EDBE7C','news','Tell the story behind the score.','NABJ is the National Association of Black Journalists. This award backs students who cover sports.'],
met:['#A3122A','#F3DFC9','museum','Work among 5,000 years of art.','The Met is on Fifth Avenue in New York. Interns join the people who care for it and explain it.'],
sfmoma:['#1D1D20','#F2A08F','museum','Make modern art make sense.','SFMOMA is San Francisco’s museum of modern and contemporary art.'],
ncma:['#2F3A33','#E3C38E','museum','Bring people to the art.','The North Carolina Museum of Art is in Raleigh, with galleries inside and a large park outside.'],
princeton:['#1B1B1D','#F58025','museum','A summer inside a teaching museum.','The Princeton University Art Museum looks after a collection used in classes every week.'],
airspace:['#0B2A4A','#F6C944','museum','Spend the summer with real spacecraft.','The National Air and Space Museum is part of the Smithsonian and tells the story of flight.'],
scbi:['#1F4A2C','#F2CE4E','campus','Help a species hang on.','The Smithsonian’s conservation campus in Virginia studies and breeds animals that are at risk.'],
serc:['#0F4C5C','#F1D27A','campus','Do science knee-deep in the Bay.','The Smithsonian Environmental Research Center works on the Chesapeake Bay in Maryland.'],
nasa:['#0B2F7A','#F7634F','tech','Work on something that leaves Earth.','NASA interns join real project teams, each with a mentor.'],
suli:['#12355B','#A8D08D','gov','Ten weeks in a national lab.','The Department of Energy’s Office of Science places students with working scientists.'],
nih:['#17566F','#F3C5A6','gov','Do research that reaches patients.','The National Institutes of Health is the US government’s medical research agency.'],
usda1890:['#14472F','#F1D79A','gov','A full ride with a job in it.','The USDA backs students in food and farming at the 1890 land-grant HBCUs.'],
usajobs:['#112E51','#F2A6A0','gov','The whole government is hiring.','USAJOBS is the official job site of the US government.'],
nursecorps:['#1B3F78','#F6E08C','gov','School paid. Then go where you’re needed.','Nurse Corps is run by HRSA, part of the Department of Health and Human Services.'],
teachgrant:['#1D4A38','#F3D77C','gov','Teach where it matters most.','The TEACH Grant comes from the US Department of Education.'],
truman:['#2C2A3A','#D8C08A','gov','For people who plan to serve.','The Truman Foundation honors a president by funding future public servants.'],
rangelsep:['#16284F','#E7B8B0','gov','Try on a life in diplomacy.','The Rangel Program opens doors to careers in international affairs.'],
stj:['#7A1220','#F4D4C4','gov','Learn how the Hill really works.','Named for Congresswoman Stephanie Tubbs Jones, and run by the Delta Research and Educational Foundation.'],
cbcf:['#8C1B2B','#F0CFA6','gov','Your summer on Capitol Hill.','The Congressional Black Caucus Foundation prepares the next generation of leaders in policy.'],
berkeley:['#0B2C55','#FDB515','campus','Ten weeks in a Berkeley lab.','UC Berkeley hosts students from other schools for summer research in biology.'],
umn:['#7A0019','#FFCC33','campus','Chemistry, all summer.','The University of Minnesota brings undergraduates into its chemistry labs.'],
purdue:['#1C1A17','#CFB991','campus','Find out what proteins do.','Purdue’s biochemistry labs take in summer researchers.'],
'msu-reu':['#5D1725','#D9D6D0','campus','Food, energy, water. One lab.','Mississippi State runs a summer chemistry program on three things everyone needs.'],
uark:['#8D1B34','#F3D7C2','campus','Get out into the field.','The University of Arkansas System’s Division of Agriculture trains students in farming, food and the environment.'],
aspire:['#A60F14','#F0E3D2','campus','Learn the farm from the soil up.','NC State mixes research, extension and farm tours across the state.'],
cabbi:['#234A2B','#D7DF6B','campus','Grow the next fuel.','CABBI is a bioenergy research center that turns plants into fuels and products.'],
manrrs:['#1E3B2A','#D8B24A','campus','Meet the people who feed people.','MANRRS connects students in agriculture and natural resources with employers.'],
explore:['#1F3A5F','#8BD3F7','tech','Build something people will open.','Explore Microsoft is made for students early in college who are curious about software.'],
codepath:['#10201C','#4FE3A5','tech','The class your degree skipped.','CodePath teaches practical coding courses for college students at no cost.'],
'seo-fy':['#8E0B25','#F7CDB8','tech','Start coding from zero.','SEO has prepared students for competitive careers for decades.'],
'seo-so':['#5E0A1C','#F6B79B','tech','Your second year, your first build.','SEO’s sophomore residency pairs you with a coach for the summer.'],
kpmg:['#00266E','#8FC1FF','tech','Get in before junior year.','KPMG is one of the Big Four in audit, tax and advisory.'],
deloitte:['#1B2B16','#A5DB45','tech','Test drive consulting.','Deloitte is one of the Big Four. Discovery is its early look for younger students.'],
gs:['#24486F','#CFE0F2','news','Wall Street, explained to you first.','Goldman Sachs is an investment bank. This series is for students at the very start.'],
fidelity:['#14502C','#CDE8A8','news','Money for school, and people behind it.','Fidelity Investments funds this program with UNCF.'],
aicpa:['#35235C','#E3CBF2','news','Your road to CPA, funded.','The AICPA is the professional body for certified public accountants.'],
mlt:['#17324F','#A6D96A','tech','A coach for twenty months.','Management Leadership for Tomorrow coaches students into strong first jobs.'],
inroads:['#0E2F55','#F3C77B','tech','They match you. You show up ready.','INROADS has placed students in company internships for more than 50 years.'],
ebf:['#232326','#F59A7A','news','Media needs you in the room.','The Emma Bowen Foundation places students in media, entertainment and tech companies.'],
maip:['#9C1826','#FFD7A8','news','Make the ads everyone talks about.','MAIP is the 4A’s Foundation’s way into advertising agencies.'],
lagrant:['#172E5C','#F3C69B','news','For the next great campaign.','The LAGRANT Foundation supports students in advertising, marketing and PR.'],
dcp:['#17457E','#FFD98A','news','A semester behind the magic.','Disney College Program participants work at Walt Disney World and live nearby.'],
ahla:['#173F70','#F2C98C','news','Run the hotel one day.','The AHLA Foundation is the charity of the American hotel industry.'],
nraef:['#22262E','#F28E6B','news','Your kitchen, your rules.','The National Restaurant Association’s foundation backs students in food service.'],
nwm:['#3E1F6E','#E0D2F5','campus','Your first shifts in Chicago.','Northwestern Medicine is a hospital system in the Chicago area.'],
hunterdon:['#0F4B6E','#A9E0C4','campus','Learn nursing by doing it.','Hunterdon Health serves patients in central New Jersey.'],
'nurse-list':['#1D4F63','#F6D0BD','campus','81 hospitals. Pick yours.','A list of summer nurse externships, sorted by date.'],
lsacplus:['#123F66','#E9C08F','news','Law school, with a guide.','LSAC runs the LSAT and the law school application.'],
cleo:['#5C1A20','#E9CFA2','news','Practice being a law student.','CLEO has opened doors to law school for more than 50 years.'],
breakthrough:['#14304F','#F6B27C','news','Lead a classroom this summer.','Breakthrough Collaborative trains college students to teach middle schoolers.'],
ignite:['#1E2A33','#7FD3E3','news','Change one kid’s year.','Teach For America’s Ignite fellows tutor small groups online.'],
nsbe:['#1D1D1F','#F1C75B','tech','Thousands of engineers. Five days.','The National Society of Black Engineers brings students and employers together every year.'],
'nsbe-s':['#26231C','#F1C75B','tech','One application, many awards.','The National Society of Black Engineers handles sponsored scholarships in one place.'],
'uncf-gen':['#12304C','#F6B24A','news','One profile. Many chances.','UNCF raises money for college and gives scholarships through one general application.'],
'tmcf-mcd':['#A30E17','#FFC72C','news','Help with tuition, from McDonald’s.','McDonald’s funds this award through the Thurgood Marshall College Fund.'],
'tmcf-molson':['#1D2E4F','#F6B941','news','Help with the bill, any major.','Molson Coors funds this award through the Thurgood Marshall College Fund.'],
'pga-tour':['#0B2A4F','#E9C46A','sport','Spend summer at golf’s home base.','The PGA TOUR runs men’s professional golf tournaments. Its headquarters is in Ponte Vedra Beach, Florida.'],
'sports-ref':['#7A2A17','#F6C177','sport','Love stats? Get paid for it.','Sports Reference runs Baseball Reference and its sister stats sites.'],
'iowa-golf':['#1B4D2E','#F3D36B','sport','Help run the big golf days.','The Iowa Golf Association runs golf championships and membership in Iowa. The internship is named for P.J. Boatwright, through the USGA.'],
'ne-sports':['#14304F','#F58A6B','sport','One day. A room full of teams.','The New England Sports Summit brings students and sports employers together in Worcester.'],
sinc:['#2B1B4F','#7FE0D0','sport','Two days next to the people you want to work for.','SINC is a sports industry conference with panels, networking and interviews.'],
'ncaa-forum':['#003F6E','#8FD0F2','sport','Two hundred athletes. Your next career.','The NCAA runs college sports championships. This forum helps its athletes start careers in sports.'],
fnsna:['#0E4C5A','#F9B9A7','news','Nursing school, with help.','This foundation gives scholarships to nursing students. It is tied to the National Student Nurses’ Association.'],
usu:['#1F3323','#E3C878','gov','Do medical research with the military.','The Uniformed Services University is the military’s health sciences university, near Washington, DC.'],
'ucla-ph':['#1C4E80','#FFD257','campus','Eight weeks of public health in LA.','UCLA runs this program for college students who want to try public health.'],
'pitt-phusp':['#00306B','#FFC23D','campus','Try public health in Pittsburgh.','The University of Pittsburgh’s public health school runs this summer program.'],
imhotep:['#5A1626','#F0C48A','campus','Write and present your own study.','Project IMHOTEP is a public health research program at Morehouse College, an HBCU in Atlanta.'],
'hartford-premed':['#114B5F','#A8E0D1','news','Ten weeks inside a real hospital.','Hartford HealthCare is a health system in Connecticut. You work at Hartford Hospital.'],
'jhu-dsip':['#0A2C5E','#8EC5F5','campus','Your own Johns Hopkins mentor.','The Johns Hopkins public health school matches each student with a research mentor in Baltimore.'],
loc:['#3B2314','#EBC98D','museum','Work inside the nation’s library.','The Library of Congress in Washington, DC, holds books, court records and history collections.'],
burr:['#1E2B38','#D9B77E','news','See a law firm from the inside.','Burr & Forman is a large law firm with offices across the South, Chicago and Washington, DC.'],
'fsu-law':['#5C1F33','#E9CF9B','campus','Try law school before you pay for it.','Florida State’s law school in Tallahassee runs this program for undergraduates.'],
'usc-ascend':['#7C1420','#FFCB45','campus','Three weeks of law school, in LA.','USC’s law school runs this summer institute for students thinking about law.'],
nsmh:['#123C3A','#F7B267','news','Meet the hotels that are hiring.','The National Society of Minorities in Hospitality connects students with hotel, food and travel employers.'],
'houston-first':['#0F3B63','#FF9E6D','news','Help a big city host the world.','Houston First works on hotels, conventions and events in Houston.'],
artbridges:['#27324A','#F4A9A0','museum','Get American art in front of more people.','Art Bridges Foundation is based in Bentonville, Arkansas. It helps museums share American art.'],
'penn-museum':['#4A1F16','#E8B66B','museum','Nine weeks with the ancient world.','The Penn Museum is part of the University of Pennsylvania in Philadelphia.'],
ideal:['#3D1F5C','#FFC36B','museum','Learn to lead in the arts.','United Arts places interns with arts groups in Wake County, North Carolina.'],
'phila-art':['#2A2F45','#F0B7A0','museum','See how a big museum really runs.','The Philadelphia Museum of Art places interns in one department and shows them the rest.'],
whitney:['#18181B','#F2F2F0','museum','A summer of American art in New York.','The Whitney Museum of American Art is in New York City.'],
'cooper-hewitt':['#14213D','#FF9FB2','museum','Ten weeks with the country’s design museum.','Cooper Hewitt is the Smithsonian’s design museum, in New York.'],
'moa-build':['#23423A','#F2C14E','museum','Design it. Then build it outside.','The Museum of Outdoor Arts puts art outdoors in the Denver area.'],
'mfa-boston':['#3A2A4D','#E7C6A0','museum','Your first line on a museum resume.','The Museum of Fine Arts, Boston takes interns in many of its departments.'],
'tmcf-enterprise':['#0E4A38','#F3D37A','news','Help with tuition, from HBCU backers.','The Thurgood Marshall College Fund supports students at public HBCUs and similar schools.'],
'emory-healthprep':['#12305E','#F2C46B','campus','Get ready for medical school early.','Emory University’s medical school in Atlanta runs HealthPREP.'],
swe:['#4A1F6B','#FFC38A','tech','One form. Many engineering awards.','The Society of Women Engineers supports women in engineering and computing.'],
'las-investigator':['#1F2B3A','#F2B36B','news','Find the facts that free someone.','The Legal Aid Society defends New Yorkers who can’t pay for a lawyer.'],
ncrla:['#6B2A14','#FFD59A','news','Money for school, from people who feed people.','NCRLA is North Carolina’s restaurant and lodging association.'],
acec:['#123A5A','#FFB765','tech','Design it. Get help paying for it.','ACEC represents engineering firms. Its Research Institute gives these scholarships.'],
'charles-butt':['#7A1F2B','#FBD8A5','news','Texas needs you in a classroom.','The Charles Butt Foundation backs future public school teachers in Texas.'],
'hoosier-educators':['#1B3A63','#F5CF6A','gov','Teach in Indiana. Get help paying for school.','The State of Indiana runs this award through its Commission for Higher Education.'],
'newh-design':['#3A2350','#F4B7A2','museum','Design the hotel people remember.','NEWH is a hospitality industry network that gives scholarships to students.'],
frist:['#1D3B4C','#F3A683','museum','Make art happen in Nashville.','The Frist Art Museum is in Nashville. Interns work in education, design or communications.']};
const lum=h=>{const c=[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const theme=o=>O[o.id]||['#1F2A44','#FFB082','news',esc(o.feed?o.name.split(': ').slice(1).join(': ')||o.name:o.name),''];
const and=a=>a.length<3?a.join(' and '):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const site=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch{return 'the official page'}};
X.theme=theme;X.go=o=>`Apply at ${site(o.url)}`;
/* each kind of place gets its own lettering, loaded the first time you need it */
const FONT={sport:'Big+Shoulders+Display:wght@800',museum:'Bodoni+Moda:opsz,wght@6..96,500',tech:'Bricolage+Grotesque:opsz,wght@12..96,700',gov:'Public+Sans:wght@800',campus:'Zilla+Slab:wght@700'},got={};
const letter=k=>{if(!FONT[k]||got[k])return;got[k]=1;const l=document.createElement('link');l.rel='stylesheet';l.href=`https://fonts.googleapis.com/css2?family=${FONT[k]}&display=swap`;document.head.append(l)};
V.org=id=>{
  const o=App.OPPS.find(x=>x.id===id);if(!o)return '<section class="band"><div class="wrap"><h1 tabindex="-1">Loading this page</h1></div></section>';
  const [c1,c2,st,hd,about]=theme(o),_=letter(st),f=fld(o.fields.includes(S.f)||o.fields.includes('all')?S.f:o.fields[0]),n=nextDate(o),me=Y[S.y],fit=S.ky&&o.years.includes(S.y),yrs=YK.filter(k=>o.years.includes(k)).map(k=>({fr:'freshmen',so:'sophomores',jr:'juniors',sr:'seniors'}[k])),later=YK.slice(YK.indexOf(S.y)+1).find(k=>o.years.includes(k));
  const left=n?days(n.d):null;
  const talk=closed(o)?`This round is closed. Save it and get ready for the next one.`:o.anyYear?`The posting doesn’t name a class year. Read it before you apply.`:!S.ky?`This takes ${o.years.length===4?'every class year':and(yrs)}. <button class="link" data-ask>Tell us your year</button> and we’ll say if it fits.`:fit?`You’re a ${me.n.toLowerCase()}, and this takes ${o.years.length===4?'every year':and(yrs)}. Check the rules here before you apply.`:later?`This one takes ${and(yrs)}. You have time, so build toward it now.`:`This one takes ${and(yrs)}, so it may not fit your year. Look at the ones below.`;
  const like=App.OPPS.filter(x=>x.id!==id&&!closed(x)&&(o.fields.includes('all')?!S.kf||x.fields.includes(S.f)||x.fields.includes('all'):x.fields.some(k=>k!=='all'&&o.fields.includes(k)))&&!x.anyYear&&(!S.ky||x.years.includes(S.y))).sort((a,b)=>X.sortKey(a)-X.sortKey(b)).slice(0,10);
  return `<article class="org ${st}" style="--c1:${c1};--c2:${c2};--on2:${lum(c2)>.22?'#1C1216':'#fff'}">
  <section class="o-hero"><div class="o-tx"><p class="o-by"><a href="#board">Find internships</a><span>${esc(o.name)}</span></p><h1 tabindex="-1" class="${o.feed?'long':''}">${hd}</h1><p class="o-what">${esc(o.what)}</p><div class="act" id="opp-act">${X.acts(o,'btn','btn alt',X.go(o))}</div><button class="o-send" data-send="${o.id}">Send this to a friend</button></div><div class="o-pic"><img ${X.lg(o,'-w')}></div></section>
  ${X.urge(o)?`<p class="o-last u${X.urge(o)}"><b>${esc(X.when(o))}.</b> <span>${X.urge(o)===3?'Miss it and this round is gone. Apply today.':X.urge(o)===2?'Miss it and this round is gone. Block out time this week.':'Start now, so you are not rushing on the last night.'}</span></p>`:''}
  <section class="o-facts"><dl>${T.four(o,T.iso(new Date())).map(([k,v],i)=>`<div><dt>${k}</dt><dd>${esc(v)}</dd>${i===2&&left!==null&&n.k!=='open'?`<dd class="s">${X.rel(left).replace(/^i/,'I').replace(/^t/,'T')}</dd>`:''}</div>`).join('')}${o.gpa?`<div><dt>GPA</dt><dd>${esc(o.gpa)}</dd></div>`:''}</dl>${T.four(o,T.iso(new Date())).some(x=>/^Not listed/.test(x[1]))?'<p class="who">Not listed? Ask the contact on their page, or your career center.</p>':''}</section>
  <section class="o-you"><div><h2>${fit&&!o.anyYear&&!closed(o)?'Your year fits.':'Is it for you?'}</h2><p class="big">${talk}</p>${X.rush(o)}<p>${o.cit==='check'?'Citizenship rules are not listed. Ask the contact on their page, or your career center, before you apply':X.CIT[o.cit]}.</p></div><div>${about?`<h3>Who they are</h3><p>${about}</p>`:''}<h3>The details</h3>${X.facts(o)}</div></section>
  <section class="o-ready"><h2>Walk in ready.</h2><ol><li><b>Gather this first</b><p>${o.need.length?esc(o.need.join('. '))+'.':'The listing doesn’t name documents. Have your resume and an unofficial transcript ready.'}</p><a href="#tracker">Open my tracker</a></li><li><b>Shape your resume to it</b><p>Use these words if they are true for you: ${esc(f.kw.slice(0,4).join(', '))}.</p><a href="#resume">Open the resume builder</a></li><li><b>Practice one answer</b><p>“${f.qs[0]}”</p><a href="#interview">Practice out loud</a></li></ol></section>
  ${X.shelf('More doors like this one','',like)}
  <p class="o-note">This page is a student guide made by The Intern Draft. It is not run by or connected to ${esc(o.feed?o.name.split(': ')[0]:o.name.replace(/ \(.*/,''))}. Names and logos belong to their owners. Always confirm details on the ${ext(o.url,'official page')}.</p></article>`};
}
