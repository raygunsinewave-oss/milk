'use strict';
// ======================= DYNAMIC EVENTS (CK3 / HOI style) =======================
const EVENTS={};window.EVENTS=EVENTS;
const E=(id,title,icon,cond,text,options,w)=>({id,title,icon,cond,text,options,w:w||1});
const P=()=>G.countries[G.player];
EVENTS.list=[
 E('protest','Mass Protests','📢',c=>c.protest>35,c=>`Hundreds of thousands march in ${provName(c.capital)} demanding change. Police are on alert.`,[
  {t:'Make concessions (+approval, −$)',f:c=>{c.approval+=8;c.treasury-=c.gdp*0.004;c.protest*=0.5;}},
  {t:'Disperse them by force (+stability, −legitimacy)',f:c=>{c.stability+=5;c.legitimacy-=10;c.approval-=6;c.protest*=0.6;}},
  {t:'Ignore them',f:c=>{c.stability-=4;}}]),
 E('scandal','Government Scandal','📰',c=>Math.random()<0.5,c=>`Leaked documents implicate ${U.pick(c.officials).name} in a bribery scheme. The press is in a frenzy.`,[
  {t:'Fire the official',f:c=>{c.approval+=3;c.officials=c.officials.filter((o,i)=>i!==Math.floor(Math.random()*c.officials.length));fillOfficials(c);}},
  {t:'Defend them publicly',f:c=>{c.approval-=8;c.legitimacy-=5;}},
  {t:'Suppress the story',f:c=>{c.corruption+=6;c.stability+=2;if(c.laws.press==='free')c.legitimacy-=10;}}]),
 E('quake','Earthquake!','🌋',c=>true,c=>`A powerful earthquake strikes ${provName(randomProv(c))}. Thousands are feared dead.`,[
  {t:'Massive relief effort (−$)',f:c=>{c.treasury-=c.gdp*0.01;c.approval+=6;}},
  {t:'Request international aid',f:c=>{c.treasury+=c.gdp*0.003;c.legitimacy-=2;}},
  {t:'Minimal response',f:c=>{c.approval-=10;c.stability-=4;}}],0.6),
 E('pandemic','New Pandemic','🦠',c=>c.era>=5,c=>`A novel virus is spreading rapidly. Hospitals are filling up.`,[
  {t:'Lockdowns & testing (−growth, +health)',f:c=>{c.gdpGrowth-=0.02;Object.values(G.provinces).forEach(p=>{if(p&&p.owner===c.tag)p.gdp*=0.98;});c.approval-=3;}},
  {t:'Keep the economy open',f:c=>{Object.values(G.provinces).forEach(p=>{if(p&&p.owner===c.tag)p.pop*=0.995;});c.stability-=5;}},
  {t:'Fund a vaccine crash program (−$, +research)',f:c=>{c.treasury-=c.gdp*0.006;c.tech.medicine+=0.4;}}],0.4),
 E('techboom','Tech Breakthrough','💡',c=>c.era>=7,c=>`Researchers at a national lab announce a stunning breakthrough in ${U.pick(['quantum computing','fusion energy','battery chemistry','AI reasoning','hypersonics','gene therapy'])}.`,[
  {t:'Classify it for the military',f:c=>{c.tech.missiles+=0.3;c.tech.ai+=0.2;}},
  {t:'Commercialize it',f:c=>{c.tech.industry+=0.3;c.gdpGrowth+=0.01;Object.values(G.provinces).forEach(p=>{if(p&&p.owner===c.tag)p.gdp*=1.01;});}}]),
 E('oil','Oil Price Shock','🛢',c=>c.era>=6,c=>`Global oil prices spike 60% amid turmoil in the Gulf and the Strait of Hormuz.`,[
  {t:'Release strategic reserves',f:c=>{c.inflation-=0.01;c.treasury-=c.gdp*0.002;}},
  {t:'Subsidize fuel',f:c=>{c.approval+=4;c.treasury-=c.gdp*0.006;}},
  {t:'Let the market adjust',f:c=>{c.inflation+=0.02;c.approval-=5;}}]),
 E('cyber','Cyberattack','💻',c=>c.era>=8,c=>`A sophisticated cyberattack has crippled ${U.pick(['the power grid','the banking system','hospital networks','the stock exchange'])}. Intelligence suspects a foreign state.`,[
  {t:'Retaliate in cyberspace',f:c=>{const foes=Object.keys(c.relations).filter(t=>c.relations[t]<-80);if(foes.length){const t=U.pick(foes);rel(G,c.tag,t,getRel(G,c.tag,t)-30);UI.toast(`Cyber retaliation launched against ${G.countries[t].name}`,'info');}}},
  {t:'Invest in cyber defence (−$)',f:c=>{c.treasury-=c.gdp*0.002;c.tech.cyber+=0.3;}}]),
 E('refugees','Refugee Crisis','⛺',c=>c.era>=6,c=>`Hundreds of thousands of refugees fleeing conflict arrive at the border.`,[
  {t:'Open the borders',f:c=>{c.legitimacy+=4;c.stability-=4;Object.values(G.provinces).forEach(p=>{if(p&&p.owner===c.tag)p.pop*=1.003;});}},
  {t:'Close the borders',f:c=>{c.stability+=2;c.approval+=1;for(const t in G.countries)if(GOVS[G.countries[t].gov].dem)G.countries[t].relations[c.tag]-=5;}},
  {t:'Pay a neighbour to host them (−$)',f:c=>{c.treasury-=c.gdp*0.003;}}]),
 E('assassination','Assassination Attempt','🎯',c=>true,c=>`Shots were fired at ${c.leader.name} during a public rally! The leader survived with minor injuries.`,[
  {t:'Rally the nation (+approval)',f:c=>{c.approval+=10;c.warSupport+=5;}},
  {t:'Purge the security services',f:c=>{c.stability+=4;c.legitimacy-=3;c.officials.forEach(o=>o.loyalty=Math.min(100,o.loyalty+10));}}],0.4),
 E('generalCoup','Ambitious General','🎖',c=>c.stability<45&&!GOVS[c.gov].dem,c=>`General ${genName(c.tag,G.era)} is gathering loyal officers. Rumours of a coup swirl in the capital.`,[
  {t:'Arrest him immediately',f:c=>{c.stability+=3;c.warSupport-=3;}},
  {t:'Promote him to buy loyalty (−$)',f:c=>{c.treasury-=c.gdp*0.001;}},
  {t:'Do nothing',f:c=>{if(Math.random()<0.4)SIM.coup(G,c);}}],0.5),
 E('boom','Economic Boom','📈',c=>c.gdpGrowth>0.03,c=>`Markets are soaring and unemployment is at record lows.`,[
  {t:'Bank the surplus',f:c=>{c.treasury+=c.gdp*0.01;}},
  {t:'Cut taxes',f:c=>{c.taxRate=Math.max(0.05,c.taxRate-0.02);c.approval+=6;}},
  {t:'Invest in infrastructure',f:c=>{c.tech.industry+=0.2;}}]),
 E('recession','Recession Looms','📉',c=>c.gdpGrowth<0.0,c=>`Economists warn of a deep recession. Consumer confidence has collapsed.`,[
  {t:'Stimulus package (+debt)',f:c=>{c.debt+=c.gdp*0.04;c.approval+=5;Object.values(G.provinces).forEach(p=>{if(p&&p.owner===c.tag)p.gdp*=1.01;});}},
  {t:'Austerity',f:c=>{c.debt-=c.gdp*0.01;c.approval-=8;c.stability-=3;}},
  {t:'Wait it out',f:c=>{}}]),
 E('election_interf','Foreign Election Meddling','🕵',c=>GOVS[c.gov].dem&&c.era>=8,c=>`Intelligence reports a foreign disinformation campaign targeting your next election.`,[
  {t:'Expose it publicly',f:c=>{c.legitimacy+=3;}},
  {t:'Expel diplomats',f:c=>{const foes=Object.keys(c.relations).filter(t=>c.relations[t]<-60);if(foes.length){const t=U.pick(foes);rel(G,c.tag,t,getRel(G,c.tag,t)-40);}}}]),
 E('famine','Crop Failure','🌾',c=>c.era<7||G.nuclearWinter>0,c=>G.nuclearWinter>0?`Nuclear winter has darkened the skies. Harvests are failing across the nation.`:`Drought has destroyed the harvest. Famine threatens the countryside.`,[
  {t:'Import grain (−$)',f:c=>{c.treasury-=c.gdp*0.01;}},
  {t:'Ration food',f:c=>{c.approval-=8;c.stability-=3;Object.values(G.provinces).forEach(p=>{if(p&&p.owner===c.tag)p.pop*=0.995;});}}]),
 E('discovery','Resource Discovery','⛏',c=>true,c=>`Geologists have discovered vast ${U.pick(['oil','natural gas','lithium','rare-earth','gold','uranium','copper'])} deposits in ${provName(randomProv(c))}.`,[
  {t:'Nationalize extraction',f:c=>{c.treasury+=c.gdp*0.01;c.gdpGrowth+=0.005;}},
  {t:'Sell licences to foreign firms',f:c=>{c.treasury+=c.gdp*0.02;}}]),
 E('defector','High-Level Defector','🧳',c=>c.era>=7,c=>`A senior official from a rival state has defected, bringing secret files.`,[
  {t:'Exploit the intelligence',f:c=>{c.tech.cyber+=0.2;c.tech.missiles+=0.15;}},
  {t:'Return them as goodwill',f:c=>{const foes=Object.keys(c.relations).filter(t=>c.relations[t]<0);if(foes.length){const t=U.pick(foes);rel(G,c.tag,t,getRel(G,c.tag,t)+40);}}}],0.5),
 E('heir','Royal Heir Born','👶',c=>['AMON','CMON'].includes(c.gov),c=>`The royal family celebrates the birth of a healthy heir!`,[{t:'Declare a national holiday',f:c=>{c.legitimacy+=6;c.approval+=3;}}],0.5),
 E('strike','General Strike','🪧',c=>c.groups&&c.groups.find(g=>g.k==='workers'&&g.ap<40),c=>`Trade unions have called a general strike. Factories, ports and transport grind to a halt.`,[
  {t:'Negotiate wage increases',f:c=>{c.budget.welfare+=0.005;c.approval+=4;}},
  {t:'Break the strike',f:c=>{c.stability-=3;c.legitimacy-=4;}},
  {t:'Ban the unions',f:c=>{c.laws.labor='none';c.approval-=6;}}]),
 E('nukeDebate','Nuclear Ambitions','☢',c=>!c.nukes&&c.nukeProgram===0&&c.era>=7&&c.gdp>50,c=>`Your scientists claim they can build a nuclear weapon within years. The world would not approve.`,[
  {t:'Start a secret nuclear program',f:c=>{c.nukeProgram=1;UI.toast('Nuclear program started','nuke');}},
  {t:'Sign the Non-Proliferation Treaty',f:c=>{c.laws.nuclear='nonprolif';c.legitimacy+=5;}}],0.6),
 E('aiDisrupt','AI Disrupts Labour Market','🤖',c=>c.era>=9,c=>`Advanced AI systems are automating millions of white-collar jobs.`,[
  {t:'Embrace it (+growth, −approval)',f:c=>{Object.values(G.provinces).forEach(p=>{if(p&&p.owner===c.tag)p.gdp*=1.02;});c.approval-=5;c.unemployment+=0.01;}},
  {t:'Introduce Universal Basic Income',f:c=>{c.laws.labor='ubi';c.approval+=8;}},
  {t:'Regulate AI strictly',f:c=>{c.tech.ai-=0.2;c.approval+=3;}}]),
 E('barbarians','Barbarian Raids','🏹',c=>c.era<=3,c=>`Raiders from the wilderness have plundered border villages.`,[
  {t:'Punitive expedition',f:c=>{c.warSupport+=5;c.treasury-=c.gdp*0.01;}},
  {t:'Pay tribute',f:c=>{c.treasury-=c.gdp*0.02;c.legitimacy-=3;}},
  {t:'Build walls',f:c=>{const p=G.provinces[randomProv(c)];if(p)p.fort=(p.fort||0)+1;}}]),
 E('plague','The Plague','💀',c=>c.era<=4,c=>`A terrible pestilence sweeps through the cities. The dead are piling up.`,[
  {t:'Quarantine the cities',f:c=>{c.approval-=5;}},
  {t:'Pray for deliverance',f:c=>{Object.values(G.provinces).forEach(p=>{if(p&&p.owner===c.tag)p.pop*=0.93;});c.legitimacy+=3;}}],0.5),
 E('philosopher','A Great Thinker','📜',c=>c.era<=4,c=>`A brilliant philosopher has gathered students in your capital and is spreading radical new ideas.`,[
  {t:'Become their patron',f:c=>{c.tech.medicine+=0.2;c.tech.industry+=0.2;c.legitimacy+=2;}},
  {t:'Exile them',f:c=>{c.stability+=2;}}]),
 E('hormuz','Strait of Hormuz Crisis','🚢',c=>G.scenario==='modern'&&['USA','IRN','SAU','ARE','QAT','CHN','IND','JPN','GBR'].includes(c.tag),c=>`Iranian fast boats are harassing tankers in the Strait of Hormuz. A fifth of the world's oil is at risk.`,[
  {t:'Send naval escorts',f:c=>{rel(G,c.tag,'IRN',getRel(G,c.tag,'IRN')-30);c.warSupport+=5;}},
  {t:'Seek a diplomatic solution',f:c=>{rel(G,c.tag,'IRN',getRel(G,c.tag,'IRN')+20);}}],0.8),
 E('taiwan','Cross-Strait Tensions','🌊',c=>G.scenario==='modern'&&['USA','CHN','TWN','JPN'].includes(c.tag),c=>`The PLA has launched its largest-ever military drills encircling Taiwan.`,[
  {t:'Raise readiness (DEFCON 3)',f:c=>{c.defcon=3;c.warSupport+=8;}},
  {t:'Call for calm',f:c=>{c.stability+=2;}}],0.8),
 E('ukrPeace','Ukraine Peace Talks','🕊',c=>G.scenario==='modern'&&['UKR','RUS','USA'].includes(c.tag)&&atWar(G,'RUS','UKR'),c=>`US-brokered negotiations offer a ceasefire along current front lines.`,[
  {t:'Accept the ceasefire',f:c=>{const w=G.wars.find(w=>(w.att.includes('RUS')&&w.def.includes('UKR')));if(w){const annex=G.provinces.filter(p=>p&&p.owner==='UKR'&&p.ctrl==='RUS').map(p=>p.id);makePeace(G,w,'att',{annex});}}},
  {t:'Reject — fight on',f:c=>{c.warSupport+=4;}}],0.7),
 E('midterms','Midterm Shock','🗳',c=>G.scenario==='modern'&&c.tag==='USA'&&G.date.y===2026,c=>`After sweeping Democratic gains in the November midterms, Congress threatens to block your agenda and launch investigations.`,[
  {t:'Work across the aisle',f:c=>{c.stability+=3;c.approval+=2;}},
  {t:'Govern by executive order',f:c=>{c.legitimacy-=4;c.approval+=1;}}],3),
];
function provName(id){const p=G.provinces[id];return p?p.name:'the capital';}
function randomProv(c){const l=c._prov||[];return l.length?U.pick(l):c.capital;}
EVENTS.monthly=function(G){
 const c=G.countries[G.player];if(!c||!c.alive)return;
 if(G.cheats&&G.cheats.noEvents)return;
 G.evCooldown=(G.evCooldown||0)-1;if(G.evCooldown>0)return;
 if(Math.random()>0.45)return;
 const pool=EVENTS.list.filter(e=>{try{return e.cond(c);}catch(x){return false;}});if(!pool.length)return;
 const e=U.weighted(pool,x=>x.w);G.evCooldown=2+Math.floor(Math.random()*3);
 UI.event({title:e.title,icon:e.icon,text:e.text(c),options:e.options.map(o=>({t:o.t,f:()=>{o.f(c);recomputeAll(G);UI.refreshAll();}}))});
};
EVENTS.fire=function(id){const e=EVENTS.list.find(x=>x.id===id);const c=P();if(!e||!c)return;UI.event({title:e.title,icon:e.icon,text:e.text(c),options:e.options.map(o=>({t:o.t,f:()=>{o.f(c);recomputeAll(G);UI.refreshAll();}}))});};

// ---------------- scripted historical events ----------------
EVENTS.scripted=[
 {scn:'1914',y:1914,m:6,d:28,f:G=>{const w=startWar(G,'AUH','SRB','The Great War');if(w){['GER','OTT'].forEach(t=>G.countries[t]&&joinWar(G,w,t,'att'));['RUS','FRA','GBR','BEL','JAP','MNE'].forEach(t=>G.countries[t]&&joinWar(G,w,t,'def'));}news(G,'⚔ The July Crisis explodes: Austria-Hungary declares war on Serbia. The Great War has begun!','war');}},
 {scn:'1914',y:1915,m:4,d:23,f:G=>{const w=G.wars.find(w=>w.name==='The Great War');if(w&&G.countries.ITA)joinWar(G,w,'ITA','def');}},
 {scn:'1914',y:1917,m:3,d:6,f:G=>{const w=G.wars.find(w=>w.name==='The Great War');if(w&&G.countries.USA&&G.player!=='USA')joinWar(G,w,'USA','def');}},
 {scn:'1936',y:1936,m:0,d:2,f:G=>{startWar(G,'ITA','ETH','Second Italo-Ethiopian War');}},
 {scn:'1936',y:1936,m:6,d:17,f:G=>{const c=G.countries.SPR;if(c&&c.alive){c.stability=5;SIM.civilWar(G,c);news(G,'🔥 The Spanish Civil War erupts as Nationalist generals revolt.','war');}}},
 {scn:'1936',y:1937,m:6,d:7,f:G=>{startWar(G,'JAP','CHN','Second Sino-Japanese War');}},
 {scn:'1936',y:1939,m:8,d:1,f:G=>{const w=startWar(G,'GER','POL','Second World War');if(w){['GBR','FRA','DOM'].forEach(t=>G.countries[t]&&joinWar(G,w,t,'def'));}}},
 {scn:'1962',y:1962,m:9,d:22,f:G=>{const u=G.countries.USA,s=G.countries.SOV;if(u&&s){u.defcon=2;s.defcon=3;}news(G,'☢ Cuban Missile Crisis: President Kennedy announces a naval quarantine of Cuba. DEFCON 2.','nuke');if(G.player==='USA'||G.player==='SOV'||G.player==='CUB')UI.event({title:'Cuban Missile Crisis',icon:'☢',text:'Soviet nuclear missiles have been photographed in Cuba. The world stands on the brink.',options:[{t:'Seek a negotiated solution',f:()=>{rel(G,'USA','SOV',getRel(G,'USA','SOV')+60);}},{t:'Escalate — invade Cuba',f:()=>{startWar(G,'USA','CUB','Cuban Invasion');}}]});}},
 {scn:'1962',y:1965,m:2,d:8,f:G=>{const w=startWar(G,'NVN','SVN','Vietnam War');if(w&&G.countries.USA&&G.player!=='USA')joinWar(G,w,'USA','def');}},
 {scn:'2001',y:2001,m:9,d:7,f:G=>{const w=startWar(G,'USA','AFG','War in Afghanistan');if(w)['GBR','CAN','AUS','DEU','FRA'].forEach(t=>G.countries[t]&&G.player!==t&&joinWar(G,w,t,'att'));}},
 {scn:'2001',y:2003,m:2,d:20,f:G=>{const w=startWar(G,'USA','IRQ','Iraq War');if(w)['GBR','AUS'].forEach(t=>G.countries[t]&&G.player!==t&&joinWar(G,w,t,'att'));}},
 {scn:'117',y:117,m:0,d:2,f:G=>{startWar(G,'ROM','PAR','Trajan\'s Parthian War');}},
 {scn:'1066',y:1066,m:8,d:20,f:G=>{startWar(G,'NOR','ENG','Norwegian Invasion of England');}},
 {scn:'1066',y:1066,m:8,d:28,f:G=>{startWar(G,'FRA','ENG','Norman Conquest');news(G,'⚔ William of Normandy lands at Pevensey!','war');}},
 {scn:'1444',y:1444,m:10,d:12,f:G=>{const w=startWar(G,'PLT','OTT','Crusade of Varna');if(w&&G.countries.HUN)joinWar(G,w,'HUN','att');}},
 {scn:'500bc',y:-499,m:3,d:1,f:G=>{startWar(G,'PER','GRE','Greco-Persian Wars');news(G,'⚔ The Ionian Revolt draws Athens into war with Persia!','war');}},
 {scn:'1836',y:1836,m:1,d:23,f:G=>{news(G,'⚔ Texas Revolution: the Alamo is besieged.','war');}},
 {scn:'modern',y:2027,m:0,d:20,f:G=>{news(G,'🗳 New year, new crises: the 2027 political calendar begins.','politics');}},
];
EVENTS.scriptedCheck=function(G){G.fired=G.fired||{};for(let i=0;i<EVENTS.scripted.length;i++){const e=EVENTS.scripted[i];if(G.fired[i]||e.scn!==G.scenario)continue;const d=G.date;if(d.y>e.y||(d.y===e.y&&(d.m>e.m||(d.m===e.m&&d.d>=e.d)))){G.fired[i]=1;try{e.f(G);}catch(x){console.warn(x);}if(window.R)G.dirtyMap=true;}}};
