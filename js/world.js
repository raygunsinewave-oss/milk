'use strict';
// ======================= WORLD SETUP (scenarios, countries, units) =======================
const ERA_POP=[0.006,0.013,0.025,0.04,0.055,0.13,0.22,0.28,0.4,0.76,1];
const ERA_PC=[0.45,0.55,0.65,0.6,0.8,1.3,3.2,4.5,7,9,1];
const REAL_TRAITS={
 'Donald Trump':['businessman','mediasavvy','populist','celebrity','ambitious'],'Xi Jinping':['patient','nationalist','diligent','ironfist'],'Vladimir Putin':['spymaster','nationalist','patient','ironfist'],
 'Narendra Modi':['nationalist','mediasavvy','diligent','charismatic'],'Andy Burnham':['reformer','charismatic','globalist'],'Emmanuel Macron':['globalist','reformer','ambitious','economist'],
 'Friedrich Merz':['businessman','lawyer','diligent'],'Sanae Takaichi':['nationalist','diligent','militarist'],'Giorgia Meloni':['nationalist','charismatic','mediasavvy'],'Mark Carney':['economist','technocrat','globalist'],
 'Luiz Inácio Lula da Silva':['charismatic','populist','elderly','reformer'],'Lee Jae-myung':['lawyer','populist','reformer'],'Benjamin Netanyahu':['veteran','mediasavvy','patient','elderly'],
 'Mojtaba Khamenei':['zealous','dynast','nationalist'],'Recep Tayyip Erdoğan':['populist','nationalist','charismatic','ambitious'],'Mohammed bin Salman':['ambitious','reformer','dynast'],
 'Volodymyr Zelenskyy':['celebrity','mediasavvy','brave','charismatic'],'Kim Jong Un':['dynast','militarist','nukeHawk','ironfist'],'Javier Milei':['economist','populist','mediasavvy'],
 'Claudia Sheinbaum':['scholar','technocrat','diligent'],'Keir Starmer':['lawyer'],'Anthony Albanese':['reformer','patient'],'Prabowo Subianto':['veteran','nationalist','militarist'],
 'Delcy Rodríguez':['lawyer','patient'],'Abelardo de la Espriella':['lawyer','populist','nationalist'],'Keiko Fujimori':['dynast','ambitious'],'Nayib Bukele':['mediasavvy','populist','ironfist'],
 'Ahmed al-Sharaa':['revolutionary','veteran','ambitious'],'Péter Magyar':['reformer','charismatic','populist'],'Magdalena Andersson':['economist','technocrat'],'Mette Frederiksen':['patient','nationalist'],
 'Donald Tusk':['globalist','patient','elderly'],'Pedro Sánchez':['economist','charismatic'],'Shehbaz Sharif':['diligent','dynast'],'Asim Munir':['veteran','militarist'],'Lai Ching-te':['scholar','patient'],
 'Alexander Lukashenko':['ironfist','nationalist','elderly'],'Abdel Fattah el-Sisi':['veteran','ironfist','nationalist'],'Hibatullah Akhundzada':['zealous','ironfist'],'Min Aung Hlaing':['veteran','militarist','ironfist'],
 'Tarique Rahman':['dynast','populist'],'Balendra Shah':['celebrity','reformer','mediasavvy'],'Cyril Ramaphosa':['businessman','patient'],'Bola Tinubu':['patient','elderly'],'William Ruto':['populist','businessman'],
 'Abdul-Malik al-Houthi':['zealous','revolutionary','militarist'],'Mohamed Hamdan Dagalo':['veteran','militarist','ambitious'],'Paul Kagame':['veteran','technocrat','ironfist'],'Paul Biya':['elderly','patient','dynast'],
 'John F. Kennedy':['charismatic','mediasavvy','veteran'],'Nikita Khrushchev':['impatient','militarist','reformer'],'Joseph Stalin':['ironfist','paranoid','cruel','strategist'],'Adolf Hitler':['warmonger','paranoid','charismatic','nationalist'],
 'Franklin D. Roosevelt':['charismatic','reformer','dynast'],'Benito Mussolini':['warmonger','populist','nationalist'],'Winston Churchill':['brave','strategist','charismatic'],'Mao Zedong':['revolutionary','strategist','ironfist'],
 'Napoleon':['genius','strategist','ambitious'],'Trajan':['strategist','ambitious','brave'],'Darius I':['ambitious','strategist','diligent'],'Narmer':['ambitious','brave'],'Sejong the Great':['genius','scholar','compassionate'],
};
const REAL_AGES={'Donald Trump':80,'Xi Jinping':73,'Vladimir Putin':74,'Narendra Modi':76,'Andy Burnham':56,'Emmanuel Macron':48,'Friedrich Merz':71,'Sanae Takaichi':65,'Giorgia Meloni':49,'Mark Carney':61,'Luiz Inácio Lula da Silva':81,'Lee Jae-myung':62,'Benjamin Netanyahu':77,'Mojtaba Khamenei':57,'Masoud Pezeshkian':72,'Recep Tayyip Erdoğan':72,'Mohammed bin Salman':41,'King Salman':90,'Volodymyr Zelenskyy':48,'Kim Jong Un':42,'Javier Milei':56,'Claudia Sheinbaum':64,'Anthony Albanese':63,'Prabowo Subianto':75,'Delcy Rodríguez':57,'Abelardo de la Espriella':48,'Keiko Fujimori':51,'Nayib Bukele':45,'Ahmed al-Sharaa':44,'Péter Magyar':45,'Magdalena Andersson':59,'Mette Frederiksen':49,'Donald Tusk':69,'Pedro Sánchez':54,'Shehbaz Sharif':75,'Lai Ching-te':67,'Alexander Lukashenko':72,'Abdel Fattah el-Sisi':72,'Min Aung Hlaing':70,'Tarique Rahman':61,'Balendra Shah':36,'Cyril Ramaphosa':74,'Bola Tinubu':74,'William Ruto':60,'Paul Kagame':69,'Paul Biya':93,'Yoweri Museveni':82,'Abiy Ahmed':50,'José Antonio Kast':60,'Karol Nawrocki':43,'Anwar Ibrahim':79,'Hun Manet':49,'Tô Lâm':69,'Charles III':78,'Naruhito':66,'Felipe VI':58,'Mohamed bin Zayed':65,'Tamim bin Hamad Al Thani':46,'Kassym-Jomart Tokayev':73,'Ilham Aliyev':65,'Serdar Berdimuhamedow':45,'Emomali Rahmon':74,'Daniel Ortega':81,'Miguel Díaz-Canel':66,'Abdul-Malik al-Houthi':47,'Naim Qassem':73,'Mohamed Hamdan Dagalo':51,'Iyad Ag Ghaly':72,'Mark Rutte':59};

function stripTitle(s){return s.replace(/^(Acting |Caretaker |Co-)?(President|PM|Prime Minister|King|Queen|Emperor|Empress|Chancellor|Premier|Supreme Leader|Sultan|Emir|Grand Duke|Federal President|Crown Prince & PM|Crown Prince|VP & PM|Chief Executive|Governor|Head of Govt|Pharaoh|Tsar|Kaiser|Shah|Shogun|Caliph|Khan|General Secretary|First Secretary|Chairman|Generalissimo|Führer|Duce|Caudillo|Regent|Prince Regent|Grand Prince|Duke|Count|Mansa|Sapa Inca|Huey Tlatoani|Maharaja|Emir|Wali|Protector|Dictator|Asantehene|Mwenemutapa|Manikongo|Ras|Lij|Gen\.|Field Marshal|Capt\.|Col\.|Lt\. Gen\.|Adm\.|Generalissimo|Mullah|Interim President|Transitional|Sovereignty Council Chair|Presidential Council Chair|Presidential Leadership Council Chair|President of Council|President & General Secretary|Chief of Defence Forces|Satrap of|Consuls of|Archon of|Suffetes of|Lord of|Lords of|Ruler of|En of|Builders of|Council of|Elders of|Chiefs of|Chieftains of|Mukarrib of|Horse Lord|Chief of|Sultan)\s*/,'').replace(/\s*\(.*\)$/,'').trim();}
function titleOf(s){const m=s.match(/^((Acting |Caretaker |Co-)?[A-Z][\w\-&\. ]*?)\s(?=[A-Z][a-zà-ž]+|al-|bin|de |Tô|Lê)/);return m?m[1]:'Leader';}
window.stripTitle=stripTitle;

function makeLeader(full,iso,era,gov){
 const name=stripTitle(full)||full;const title=(full.replace(name,'').replace(/\(.*\)/,'').trim())||'Leader';
 const h=U.hash(name);const r=U.seeded(h);
 let traits=(REAL_TRAITS[name]||[]).slice();
 if(!traits.length){const pool=GOVS[gov]&&GOVS[gov].dem?['reformer','globalist','lawyer','economist','patient','diligent','charismatic','technocrat','scholar','businessman']:['nationalist','patient','militarist','ironfist','dynast','veteran','ambitious','zealous'];
  while(traits.length<3){const t=pool[Math.floor(r()*pool.length)];if(!traits.includes(t))traits.push(t);}}
 const age=REAL_AGES[name]||Math.round(48+r()*24);
 if(age>=75&&!traits.includes('elderly'))traits.push('elderly');
 const sk={diplomacy:6+Math.floor(r()*10),martial:5+Math.floor(r()*10),stewardship:6+Math.floor(r()*10),intrigue:5+Math.floor(r()*10),learning:6+Math.floor(r()*10),prowess:3+Math.floor(r()*10)};
 const female=/\b(Claudia|Giorgia|Sanae|Droupadi|Magdalena|Mette|Keiko|Delcy|Laura|Samia|Maia|Netumbo|Judith|Harini|Kristrún|Halla|Nataša|Vjosa|Evika|Inga|Iliana|Myriam|Gordana|Jennifer|Christine|Kamla|Sara|Fatima|Robinah|Maria|Manuela|Isabella|Maria II|Wilhelmina|Ranavalona|Hsiao|Han Seong-sook|Rosario|Elizabeth|Nefertari|Catherine|Ursula|Anita|Penny|Margarita|Ana|Sophie|Olga|Elvira|Kim Yo Jong|Choe Son Hui|Susie|Tulsi|Pam|Nirmala|Droupadi|Tulsi)\b/.test(full);
 return{name,title,full,age,female,traits,skills:sk,health:Math.round(70+r()*25-(age>70?(age-70)*1.5:0)),charisma:Math.round(40+r()*50),popularity:50,ideology:REAL_TRAITS[name]||REAL_AGES[name]?{econ:0,soc:0}:{econ:Math.round((r()-0.5)*100),soc:Math.round((r()-0.5)*100)},portrait:randomPortrait(h,iso,female,age,gov,era),real:true,religion:'',background:''};
}
window.makeLeader=makeLeader;

function newCountry(o){
 const dem=GOVS[o.gov]&&GOVS[o.gov].dem;
 const c=Object.assign({
  tag:o.tag,name:o.name,iso2:o.iso2||null,gov:o.gov,color:o.color||U.hsl(U.hash(o.tag)%360,45,48),
  hos:o.hos||'',hog:o.hog||'',officials:[],blocs:o.blocs||[],
  pop:o.pop||1,gdp:o.gdp||1,gdpGrowth:0.02,treasury:(o.gdp||1)*0.05,debt:(o.gdp||1)*0.5,taxRate:0.25,
  budget:{mil:0.02,welfare:0.08,edu:0.04,health:0.05,infra:0.03,research:0.015,intel:0.003},
  stability:60,approval:50,warSupport:40,legitimacy:60,corruption:30,unemployment:0.06,inflation:0.03,
  manpower:0,manpowerMax:0,nukes:o.nukes||0,nukeProgram:o.nukes?100:0,missileDefense:0,defcon:5,
  relations:{},opinionOf:{},laws:Object.assign({},dem?DEFAULT_LAWS_DEM:DEFAULT_LAWS_AUT),
  tech:{},research:{cur:'industry',pts:0},capital:null,
  resources:{oil:0,steel:0,food:0,rare:0,uranium:0},
  isNSA:!!o.isNSA,host:o.host||null,backer:o.backer||null,
  puppetOf:null,guarantees:[],allies:[],sanctions:[],nonAggression:[],access:[],
  alive:true,aiPersonality:{aggr:0.3,trust:0.5},recruitQueue:[],spy:{},nukesUsed:0,warExhaustion:0,
  milFactories:0,civFactories:0,nextElection:null,parties:[],protest:0,events:[],ae:0,
  era:o.era||9,
 },o);
 return c;
}
window.newCountry=newCountry;

function parseTable(){
 const rows=[];for(const line of COUNTRY_TABLE.trim().split('\n')){const f=line.split(';');if(f.length<12)continue;
  rows.push({tag:f[0],iso2:f[1],name:f[2],gov:f[3],hos:f[4],hog:f[5],pop:+f[6],gdp:+f[7],mil:+f[8],nukes:+f[9],blocs:f[10]?f[10].split(','):[],color:f[11],officials:(f[12]||'').split('|').filter(Boolean).map(s=>{const i=s.indexOf(':');return{title:s.slice(0,i),name:s.slice(i+1),real:true};})});}
 return rows;
}
window.parseTable=parseTable;

const STD_ROLES=['Foreign Minister','Defence Minister','Finance Minister','Interior Minister','Intelligence Chief','Chief of the Armed Forces'];
function fillOfficials(c){
 const have=c.officials.map(o=>o.title.toLowerCase());
 const synonyms={'foreign minister':['foreign','state','external'],'defence minister':['defen','war','armed forces minister'],'finance minister':['finance','treasury','economy'],'interior minister':['interior','home','security'],'intelligence chief':['intelligence','cia','spy'],'chief of the armed forces':['chief of','commander','idf','joint chiefs','general staff','field marshal']};
 for(const role of STD_ROLES){const syn=synonyms[role.toLowerCase()];if(have.some(h=>syn.some(s=>h.includes(s))))continue;c.officials.push({title:role,name:genName(c.tag,c.era),real:false});}
 for(const o of c.officials){const r=U.seeded(U.hash(o.name));o.skill=Math.round(4+r()*14);o.loyalty=Math.round(50+r()*45);o.portrait=randomPortrait(U.hash(o.name),c.tag,/\b(Anita|Penny|Margarita|Catherine|Elvira|Tulsi|Susie|Nirmala|Choe|Kim Yo|Dilan|Alison|Jenny|Ana|Hsiao|Sara|Fatima)\b/.test(o.name),55,c.gov,c.era);}
}
window.fillOfficials=fillOfficials;

// ---------------- create world from scenario ----------------
function setupWorld(G,scn){
 const rows=parseTable();const byTag={};rows.forEach(r=>byTag[r.tag]=r);
 G.countries={};G.units=[];G.wars=[];G.nextUnitId=1;G.nextWarId=1;G.era=scn.era;G.scenario=scn.id;
 G.factions=[];
 const provs=G.provinces;
 const geoTag=p=>p.geoId;
 const eraPop=scn.modern?1:ERA_POP[scn.era]||1;
 if(scn.modern){
  for(const r of rows){if(!G.geoIds.has(r.tag))continue;if(TERRITORY_OWNER[r.tag])continue;
   const c=newCountry({tag:r.tag,iso2:r.iso2,name:r.name,gov:r.gov,hos:r.hos,hog:r.hog,pop:r.pop,gdp:r.gdp,nukes:r.nukes,blocs:r.blocs,color:r.color,era:9});
   c.officials=r.officials.slice();c.milK=r.mil;G.countries[r.tag]=c;}
  provs.forEach(p=>{if(!p)return;let t=TERRITORY_OWNER[p.geoId]||p.geoId;if(!G.countries[t])t=null;p.owner=t;p.ctrl=t;p.core=t;});
  // non-state actors
  for(const f of NONSTATE){
   const host=G.countries[f.host];if(!host)continue;
   const c=newCountry({tag:f.id,iso2:null,name:f.name,gov:'NSA',hos:f.leader,hog:f.leader,pop:0.5,gdp:0.5,blocs:[],color:f.color,isNSA:true,host:f.host,backer:f.backer,era:9});
   c.officials=(f.officials||'').split('|').filter(Boolean).map(s=>{const i=s.indexOf(':');return{title:s.slice(0,i),name:s.slice(i+1),real:true};});
   c.nsaType=f.type;c.ideologyName=f.ideology;c.milK=f.mil;
   if(f.region){const [iso,lo0,lo1,la0,la1]=[f.host,...f.region];let got=0;
    const cand=provs.filter(p=>p&&p.owner===iso&&p.clon>=lo0&&p.clon<=lo1&&p.clat>=la0&&p.clat<=la1);
    const hostCount=provs.filter(p=>p&&p.owner===iso).length;
    // keep at least one province for host
    for(const p of cand){if(got>=hostCount-1)break;p.owner=f.id;p.ctrl=f.id;got++;}
    if(!got){// pick nearest host province to region centre
     const cx=(lo0+lo1)/2,cy=(la0+la1)/2;let best=null,bd=1e9;for(const p of provs){if(!p||p.owner!==iso)continue;const d=(p.clon-cx)**2+(p.clat-cy)**2;if(d<bd){bd=d;best=p;}}
     if(best&&hostCount>1){best.owner=f.id;best.ctrl=f.id;got=1;}}
    if(got){G.countries[f.id]=c;}else{G.factions.push({...f,strength:f.mil});}
   }else G.factions.push({...f,strength:f.mil});
  }
 }else{
  // historical
  const rmap={};for(const r of scn.realms){const [tag,name,gov,ruler,color,terr]=r;for(const t of terr)rmap[t]=tag;
   const c=newCountry({tag,name,gov,hos:ruler,hog:ruler,color,era:scn.era,blocs:[]});c.homeIso=terr[0]||null;G.countries[tag]=c;}
  const splits=scn.splits||[];
  provs.forEach(p=>{if(!p)return;let t=rmap[p.geoId]||null;
   for(const s of splits){if(p.geoId===s[0]){t=(s[1]==='lon'?p.clon<s[2]:p.clat>s[2])?s[3]:s[4];}}
   if(!t&&scn.defaultOther==='modernGeneric'&&p.geoId!=='ATA'){const r=byTag[p.geoId];const owner=TERRITORY_OWNER[p.geoId];
    if(r&&!owner){t=p.geoId;if(!G.countries[t]){const gov=scn.era<=4?'AMON':(r.gov==='TERR'?'AMON':(scn.era<7?'AMON':r.gov));G.countries[t]=newCountry({tag:t,iso2:r.iso2,name:r.name,gov,hos:(scn.era<=5?'Ruler ':'Leader ')+genName(t,scn.era),hog:'',color:r.color,era:scn.era});}}}
   p.owner=t;p.ctrl=t;p.core=t;});
  // population/gdp from modern table by territory share
  for(const tag in G.countries){const c=G.countries[tag];c.pop=0;c.gdp=0;}
  const terrAgg={};provs.forEach(p=>{if(!p||!p.owner)return;(terrAgg[p.owner]=terrAgg[p.owner]||{});terrAgg[p.owner][p.geoId]=(terrAgg[p.owner][p.geoId]||0)+p.area;});
  const geoArea={};provs.forEach(p=>{if(!p)return;geoArea[p.geoId]=(geoArea[p.geoId]||0)+p.area;});
  const Y=scn.year;const lerpY=(pts)=>{for(let i=0;i<pts.length-1;i++){if(Y<=pts[i+1][0]){const t=(Y-pts[i][0])/(pts[i+1][0]-pts[i][0]);return U.lerp(pts[i][1],pts[i+1][1],U.clamp(t,0,1));}}return pts[pts.length-1][1];};
  const worldF=lerpY([[-3000,0.006],[-500,0.013],[117,0.026],[1066,0.038],[1444,0.055],[1836,0.14],[1914,0.22],[1936,0.27],[1962,0.38],[2001,0.76],[2026,1]]);
  const pcF=lerpY([[-3000,0.45],[-500,0.55],[117,0.65],[1066,0.6],[1444,0.8],[1836,1.3],[1914,3.2],[1936,4.5],[1962,7],[2001,9],[2026,12]]);
  const regMult={europe:lerpY([[-3000,1.3],[1066,1.8],[1444,2.5],[1836,3.5],[1914,3.3],[1936,2.9],[1962,2.2],[2001,1.15],[2026,1]]),cis:lerpY([[-3000,1],[1444,1.6],[1836,3],[1914,2.9],[1936,2.4],[1962,1.9],[2001,1.25],[2026,1]]),anglo:lerpY([[-3000,0.05],[1444,0.05],[1836,0.3],[1914,1.35],[1936,1.3],[1962,1.3],[2001,1.05],[2026,1]]),japan:lerpY([[-3000,0.8],[1444,1.3],[1836,2],[1914,1.9],[1936,2],[1962,1.7],[2001,1.3],[2026,1]]),africa:lerpY([[-3000,0.6],[1836,0.4],[1914,0.35],[1936,0.4],[1962,0.55],[2001,0.85],[2026,1]]),mena:lerpY([[-3000,2.4],[117,2],[1444,0.8],[1914,0.55],[1962,0.7],[2001,0.9],[2026,1]]),latam:lerpY([[-3000,0.7],[1444,0.8],[1836,0.45],[1914,0.6],[1962,0.8],[2001,0.95],[2026,1]]),asia:1,oceania:lerpY([[-3000,0.3],[1914,0.8],[2026,1]])};
  const regionOfGeo=g=>{if(['USA','CAN','AUS','NZL'].includes(g))return'anglo';if(g==='JPN')return'japan';if(['RUS','UKR','BLR','KAZ','UZB','TKM','TJK','KGZ','GEO','ARM','AZE','MDA'].includes(g))return'cis';if(['TUR','CYP','NCY','IRN','IRQ','SYR','LBN','ISR','PSE','JOR','SAU','YEM','OMN','ARE','QAT','KWT','BHR','EGY','LBY','TUN','DZA','MAR','ESH','AFG'].includes(g))return'mena';const ps=G.provinces.find(q=>q&&q.geoId===g);if(!ps)return'asia';const r=regionOfLonLat(ps.clon,ps.clat);if(r==='americas')return ps.clat<25?'latam':'anglo';return r;};
  const regCache={};
  for(const tag in terrAgg){const c=G.countries[tag];let corePop=0;const homeP=G.provinces.find(q=>q&&q.owner===tag&&q.geoId===(c.homeIso||tag));
   for(const g in terrAgg[tag]){const r=byTag[g];if(!r)continue;const share=terrAgg[tag][g]/geoArea[g];
    const reg=regCache[g]||(regCache[g]=regionOfGeo(g));const pop=r.pop*share*worldF*(regMult[reg]||1);
    const pc=Y<1500?pcF*(reg==='mena'||reg==='asia'?1.3:1):pcF*Math.sqrt(Math.max(0.3,(r.gdp/Math.max(0.1,r.pop))/12))*(reg==='europe'||reg==='anglo'?1.6:1);
    c.pop+=pop;c.gdp+=pop*pc;
    const gp=G.provinces.find(q=>q&&q.geoId===g);const far=homeP&&gp?U.dist(homeP,gp)>2500:false;corePop+=far?pop*0.12:pop;}
   c.corePop=corePop;}
  for(const tag in G.countries){const c=G.countries[tag];c.pop=Math.max(0.02,c.pop);c.gdp=Math.max(0.01,c.gdp);c.treasury=c.gdp*0.1;c.debt=c.gdp*(scn.era<5?0.05:0.4);
   c.milK=Math.round((c.corePop||c.pop)*1000*(scn.era<5?0.012:scn.era<8?0.012:0.006));}
  // historical nukes
  const NK={1962:{USA:27000,SOV:3300,GBR:270,FRA:20},2001:{USA:10500,RUS:11000,CHN:400,FRA:350,GBR:185,ISR:80,IND:60,PAK:40}}[scn.year]||{};
  for(const t in NK)if(G.countries[t]){G.countries[t].nukes=NK[t];G.countries[t].nukeProgram=100;}
 }
 // leaders, officials, tech, laws
 for(const tag in G.countries){const c=G.countries[tag];
  c.leader=makeLeader(c.hos||('Leader '+genName(tag,scn.era)),tag,scn.era,c.gov);
  if(c.hog&&c.hog!==c.hos){const hl=makeLeader(c.hog,tag,scn.era,c.gov);c.headOfGov=hl;}
  fillOfficials(c);
  const tl=ERA_TECH[scn.era];for(const k in TECHS){let lv=tl;if(scn.modern){const adv=['USA','CHN','RUS','GBR','FRA','DEU','JPN','KOR','ISR','TWN','SWE','NLD','CHE','ITA','CAN','AUS','FIN','NOR','DNK','SGP','UKR','POL','TUR'].includes(tag);lv=adv?9+(k==='ai'?0.6:0.3):(c.gdp/c.pop>8?8.6:c.gdp/c.pop>2.5?8:7.2);if(c.isNSA)lv=6.5;}
   if(k==='nuclear'&&scn.era>=7&&!c.nukes)lv=Math.min(lv,scn.era-3.5);
   c.tech[k]=Math.round(lv*100)/100;}
  if(c.nukes>0)c.tech.nuclear=Math.max(c.tech.nuclear,scn.era>=9?7:5);
  c.era=scn.era;
  // budget by gov
  const dem=GOVS[c.gov].dem;c.taxRate=dem?0.3:0.22;c.budget.mil=dem?0.02:0.035;if(c.isNSA){c.budget.mil=0.3;c.taxRate=0.4;}
  if(scn.era<5){c.budget={mil:0.04,welfare:0.01,edu:0.005,health:0.005,infra:0.02,research:0.005,intel:0.002};c.laws.conscription='extensive';c.laws.elections='none';c.laws.press='total';}
  c.stability=dem?62:55;c.approval=dem?45:55;
  if(c.isNSA){c.laws=Object.assign({},DEFAULT_LAWS_AUT,{conscription:'all',economy:'warEconomy',elections:'none'});c.stability=50;}
  c.aiPersonality={aggr:c.isNSA?0.8:(['JUNT','DICT','FASC'].includes(c.gov)?0.5:dem?0.15:0.3)+(c.leader.traits.includes('warmonger')?0.3:0)-(c.leader.traits.includes('pacifist')?0.2:0),trust:0.5};
  if(GOVS[c.gov].dem&&c.laws.elections==='free'){c.nextElection={y:G.date.y+1+Math.floor(Math.random()*3),m:Math.floor(Math.random()*12)};}
  c.parties=genParties(c);
 }
 // capitals & province details
 assignProvinceData(G);
 // relations
 initRelations(G,scn);
 // modern wars
 if(scn.modern){for(const w of MODERN_WARS){const a=w.a.filter(t=>G.countries[t]),b=w.b.filter(t=>G.countries[t]);if(!a.length||!b.length)continue;const war=startWar(G,a[0],b[0],w.name,true);a.slice(1).forEach(t=>joinWar(G,war,t,'att',true));b.slice(1).forEach(t=>joinWar(G,war,t,'def',true));
  for(const t of [...a,...b]){const c=G.countries[t];if(c&&!c.isNSA){if(['disarmed','volunteer','limited'].includes(c.laws.conscription))c.laws.conscription='extensive';}}
  if(G.countries.UKR){G.countries.UKR.laws.conscription='service';G.countries.UKR.laws.economy='warEconomy';G.countries.UKR.laws.emergency='martial';}
  if(w.occupy){for(const occ in w.occupy){for(const [iso,lo0,lo1,la0,la1] of w.occupy[occ]){G.provinces.forEach(p=>{if(p&&p.owner===iso&&p.clon>=lo0&&p.clon<=lo1&&p.clat>=la0&&p.clat<=la1)p.ctrl=occ;});}}}}}
 // armies (after occupations so units spawn on held ground)
 for(const tag in G.countries)spawnInitialArmy(G,G.countries[tag]);
 // 1914/1936/1962 tensions
 if(scn.id==='1914'){rel(G,'AUH','SRB',-150);rel(G,'GER','FRA',-120);rel(G,'GER','GBR',-60);rel(G,'GER','RUS',-80);}
 if(scn.id==='1936'){rel(G,'GER','SOV',-150);rel(G,'GER','FRA',-100);rel(G,'JAP','CHN',-180);rel(G,'ITA','ETH',-200);}
 if(scn.id==='1962'){rel(G,'USA','SOV',-180);rel(G,'USA','CUB',-200);rel(G,'NVN','SVN',-200);}
 if(scn.id==='2001'){rel(G,'USA','AFG',-200);rel(G,'USA','IRQ',-180);}
 recomputeAll(G);
}
window.setupWorld=setupWorld;

function genParties(c){
 const dem=GOVS[c.gov].dem;
 if(c.isNSA)return[{n:c.name+' (ruling)',s:1,ideo:c.ideologyName||'Militant',ruling:true}];
 if(!dem)return[{n:'Ruling Establishment',s:0.75+Math.random()*0.2,ideo:'Regime',ruling:true},{n:'Banned Opposition',s:0,ideo:'Opposition'}].map(p=>{if(p.s===0)p.s=1-0.8;return p;});
 const pool=[['Conservatives','Centre-right'],['Social Democrats','Centre-left'],['Liberals','Liberal'],['Greens','Green'],['Nationalists','Right-wing populist'],['Socialists','Left'],['Agrarians','Agrarian'],['Libertarians','Libertarian']];
 const n=c.tag==='USA'?2:4+Math.floor(Math.random()*2);const ps=[];let tot=0;
 const names=c.tag==='USA'?[['Republican Party','Right'],['Democratic Party','Centre-left']]:c.tag==='GBR'?[['Labour','Centre-left'],['Reform UK','Right-wing populist'],['Conservatives','Centre-right'],['Liberal Democrats','Liberal'],['Greens','Green']]:pool.slice().sort(()=>Math.random()-0.5).slice(0,n);
 for(const [nm,ideo] of names){const s=0.05+Math.random();ps.push({n:nm,ideo,s});tot+=s;}
 ps.forEach(p=>p.s/=tot);ps.sort((a,b)=>b.s-a.s);ps[0].ruling=true;return ps;
}
window.genParties=genParties;

function assignProvinceData(G){
 const provs=G.provinces;const cities=window.CITIES||[];
 const byOwner={};provs.forEach(p=>{if(!p)return;p.name=null;p.cities=[];p.dev=0;(byOwner[p.owner]=byOwner[p.owner]||[]).push(p);});
 // place cities into provinces via raster
 for(const ci of cities){const x=Math.floor(lonToX(ci[3])),y=Math.floor(latToY(ci[2]));let id=G.provRaster[y*MAP.W+x];
  if(!id){for(let r=1;r<6&&!id;r++)for(let dy=-r;dy<=r&&!id;dy++)for(let dx=-r;dx<=r&&!id;dx++){id=G.provRaster[(y+dy)*MAP.W+(x+dx)]||0;}}
  if(id&&provs[id]){provs[id].cities.push({name:ci[0],lat:ci[2],lon:ci[3],pop:ci[4]});}}
 provs.forEach(p=>{if(!p)return;p.cities.sort((a,b)=>b.pop-a.pop);
  p.terrain=biomeAt(p.lon,p.lat,heightAt(p.lon,p.lat),p.geoId);
  p.fort=0;p.fallout=0;p.unrest=0;p.infra=0.5;p.dmg=0;p.buildings={civ:0,mil:0,ref:0,air:0,port:p.coastal?1:0,bunker:0,silo:0,nuke:0};});
 // names
 const dirName=(p,cx,cy)=>{const dx=p.clon-cx,dy=p.clat-cy;if(Math.abs(dx)<1.2&&Math.abs(dy)<1.2)return'Central';const a=Math.atan2(dy,dx)*180/Math.PI;return['East','North-East','North','North-West','West','South-West','South','South-East'][((Math.round(a/45)%8)+8)%8];};
 const geoName={};G.geo.forEach(f=>geoName[f.id]=f.n.replace('United States of America','United States').replace('Republic of Serbia','Serbia').replace('United Republic of Tanzania','Tanzania').replace('Democratic Republic of the Congo','DR Congo').replace('Republic of the Congo','Congo'));
 const byGeo={};provs.forEach(p=>{if(p)(byGeo[p.geoId]=byGeo[p.geoId]||[]).push(p);});
 for(const g in byGeo){const list=byGeo[g];let cx=0,cy=0,a=0;list.forEach(p=>{cx+=p.clon*p.area;cy+=p.clat*p.area;a+=p.area;});cx/=a||1;cy/=a||1;const used={};
  const cityList=[];list.forEach(p=>p.cities.forEach(ci=>cityList.push(ci)));
  const SUF={plains:'Plains',grassland:'Valley',forest:'Woodlands',jungle:'Jungle',taiga:'Taiga',tundra:'Tundra',desert:'Desert',savanna:'Savanna',steppe:'Steppe',mountain:'Highlands',snow:'Peaks',ice:'Icefield'};
  list.forEach(p=>{if(p.cities.length){p.name=p.cities[0].name;used[p.name]=1;}});
  list.forEach(p=>{if(p.cities.length)return;let n;if(list.length===1){n=geoName[g]||g;}else{let best=null,bd=1e9;for(const ci of cityList){const d=U.dist(p,ci);if(d<bd){bd=d;best=ci;}}
    if(best&&bd<1400){n=best.name+' '+(SUF[p.terrain]||'Region');if(used[n]){const dx=p.clon-best.lon,dy=p.clat-best.lat;const a=Math.atan2(dy,dx)*180/Math.PI;n=['East','North-East','North','North-West','West','South-West','South','South-East'][((Math.round(a/45)%8)+8)%8]+' '+n;}}
    else n=dirName(p,cx,cy)+' '+(geoName[g]||g);}
   if(used[n]){used[n]++;n+=' '+(['','I','II','III','IV','V','VI','VII','VIII','IX','X'][Math.min(10,used[n])]||used[n]);}else used[n]=1;p.name=n;});}
 // capitals: largest city in owner territory (CITIES list is ordered with capital first per country)
 const firstCity={};for(const ci of cities){if(!firstCity[ci[1]])firstCity[ci[1]]=ci[0];}
 for(const tag in G.countries){const c=G.countries[tag];const own=provs.filter(p=>p&&p.owner===tag);if(!own.length){c.capital=null;continue;}
  let cap=null;const nm=firstCity[c.homeIso||tag];if(nm)cap=own.find(p=>p.cities.some(ci=>ci.name===nm));
  if(!cap)cap=own.slice().sort((a,b)=>(b.cities[0]?b.cities[0].pop:0)-(a.cities[0]?a.cities[0].pop:0)||b.area-a.area)[0];
  c.capital=cap.id;cap.isCapital=true;}
 // population & development distribution
 for(const tag in G.countries){const c=G.countries[tag];const own=provs.filter(p=>p&&p.owner===tag);if(!own.length)continue;
  const w=own.map(p=>{const tf={desert:0.25,ice:0.01,tundra:0.1,snow:0.1,mountain:0.5,jungle:0.6,taiga:0.3}[p.terrain]||1;return(Math.sqrt(p.area+1)*tf+p.cities.reduce((s,ci)=>s+ci.pop*120,0))*(p.id===c.capital?1.6:1)+1;});
  const tw=w.reduce((a,b)=>a+b,0);own.forEach((p,i)=>{p.pop=c.pop*w[i]/tw;p.gdpShare=w[i]/tw;p.dev=U.clamp(Math.round(5+(c.gdp/Math.max(0.01,c.pop))*1.2*(0.6+w[i]/tw*own.length*0.4)),1,99);});
  c.civFactories=Math.max(1,Math.round(c.gdp/60));c.milFactories=Math.max(0,Math.round(c.gdp*(c.budget.mil)/2.5));}
 provs.forEach(p=>{if(p&&!p.owner){p.pop=G.era<5?Math.sqrt(p.area)/2000:0;p.dev=1;}});
}
window.assignProvinceData=assignProvinceData;

function rel(G,a,b,v){const A=G.countries[a],B=G.countries[b];if(!A||!B)return;A.relations[b]=v;B.relations[a]=v;}
window.rel=rel;
function getRel(G,a,b){const A=G.countries[a];return A&&A.relations[b]!==undefined?A.relations[b]:0;}
window.getRel=getRel;

function initRelations(G,scn){
 const tags=Object.keys(G.countries);
 for(const a of tags){const A=G.countries[a];for(const b of tags){if(a===b)continue;const B=G.countries[b];
  let v=0;const shared=A.blocs.filter(x=>B.blocs.includes(x)&&!['G20'].includes(x)).length;v+=shared*25;
  const aD=GOVS[A.gov].dem,bD=GOVS[B.gov].dem;v+=aD===bD?15:-15;
  if(A.isNSA||B.isNSA){v=-50;if(A.host===b||B.host===a)v=-200;if(A.backer===b||B.backer===a)v=120;}
  if(A.relations[b]===undefined){A.relations[b]=v;B.relations[a]=v;}}}
 if(scn.modern){
  const R=[['USA','CHN',-60],['USA','RUS',-70],['USA','IRN',-190],['USA','PRK',-180],['USA','ISR',170],['USA','GBR',160],['USA','JPN',150],['USA','KOR',130],['USA','TWN',140],['USA','CUB',-120],['USA','VEN',40],['USA','CAN',40],['USA','MEX',30],['USA','DNK',-20],['USA','SAU',110],['USA','UKR',60],['USA','ARG',150],['USA','COL',130],['USA','PER',90],['USA','SLV',140],['USA','IND',70],
   ['CHN','RUS',150],['CHN','PRK',120],['CHN','PAK',170],['CHN','IND',-60],['CHN','TWN',-200],['CHN','JPN',-110],['CHN','PHL',-110],['CHN','VNM',-20],['CHN','IRN',90],
   ['RUS','UKR',-200],['RUS','BLR',190],['RUS','PRK',160],['RUS','IRN',120],['RUS','GBR',-160],['RUS','POL',-170],['RUS','EST',-160],['RUS','LVA',-160],['RUS','LTU',-160],['RUS','FIN',-140],['RUS','DEU',-120],['RUS','FRA',-120],['RUS','IND',110],
   ['ISR','IRN',-200],['ISR','LBN',-120],['ISR','SYR',-60],['ISR','EGY',30],['ISR','JOR',20],['ISR','ARE',60],['ISR','TUR',-110],['ISR','PSE',-150],
   ['IND','PAK',-190],['SAU','IRN',-80],['ARE','IRN',-60],['PRK','KOR',-200],['PRK','JPN',-180],['ARM','AZE',-80],['GRC','TUR',-40],['MAR','DZA',-120],['ETH','EGY',-80],['ETH','ERI',-100],['RWA','COD',-150],['VEN','GUY',-120],['SRB','XKX',-170],['CYP','NCY',-150],['TUR','NCY',190],['SOM','SOL',-120],['AFG','PAK',-120],['KOR','JPN',60],['UKR','POL',140],['UKR','GBR',170],['SDN','ARE',-120]];
  R.forEach(([a,b,v])=>rel(G,a,b,v));
  // alliances = defensive blocs
  for(const t of tags){const c=G.countries[t];c.allies=tags.filter(o=>o!==t&&G.countries[o].blocs.some(b=>['NATO','CSTO','GCC','AES'].includes(b)&&c.blocs.includes(b)));}
  const extra=[['USA','JPN'],['USA','KOR'],['USA','AUS'],['USA','PHL'],['USA','ISR'],['RUS','PRK'],['CHN','PRK'],['RUS','BLR']];
  for(const [a,b] of extra){const A=G.countries[a],B=G.countries[b];if(A&&B){if(!A.allies.includes(b))A.allies.push(b);if(!B.allies.includes(a))B.allies.push(a);}}
  // sanctions
  const S=[['USA','RUS'],['USA','IRN'],['USA','PRK'],['USA','CUB'],['GBR','RUS'],['FRA','RUS'],['DEU','RUS'],['JPN','RUS'],['CAN','RUS'],['AUS','RUS'],['USA','BLR'],['USA','NIC'],['USA','AFG']];
  for(const [a,b] of S){const A=G.countries[a];if(A&&G.countries[b])A.sanctions.push(b);}
 }else{
  const H={1914:[['GBR','FRA'],['FRA','RUS'],['GBR','RUS'],['GER','AUH'],['GER','OTT'],['RUS','SRB'],['GBR','BEL'],['GBR','JAP']],1936:[['GER','ITA'],['GER','JAP'],['FRA','POL'],['FRA','CZE'],['GBR','FRA'],['GBR','DOM'],['SOV','MAN']],1962:[['USA','GBR'],['USA','FRA'],['USA','FRG'],['USA','ITA'],['USA','TUR'],['USA','CAN'],['USA','JAP'],['USA','KOR'],['USA','ROC'],['USA','SVN'],['USA','AUS'],['SOV','GDR'],['SOV','POL'],['SOV','CSK'],['SOV','HUN'],['SOV','ROM'],['SOV','BUL'],['SOV','CUB'],['CHN','NVN'],['CHN','PRK'],['SOV','NVN']],2001:[['USA','GBR'],['USA','FRA'],['USA','DEU'],['USA','ITA'],['USA','CAN'],['USA','TUR'],['USA','JPN'],['USA','KOR'],['USA','AUS'],['USA','ESP'],['USA','DNK']]}[scn.year]||[];
  for(const [a,b] of H){const A=G.countries[a],B=G.countries[b];if(A&&B){A.allies.push(b);B.allies.push(a);rel(G,a,b,150);}}
 }
}

// ---------------- initial army ----------------
function eraUnitName(c,type){const e=Math.min(9,Math.floor(avgTech(c)));const n=ERA_INFO[e].units[type];return n||UNIT_TYPES[type].n;}
window.eraUnitName=eraUnitName;
function avgTech(c){let s=0,n=0;for(const k of ['infantry','armor','artillery','industry']){s+=c.tech[k]||0;n++;}return s/n;}
window.avgTech=avgTech;

function spawnInitialArmy(G,c){
 const own=G.provinces.filter(p=>p&&p.ctrl===c.tag);if(!own.length)return;
 const milK=c.milK||Math.round(c.pop*5);
 let nDiv=U.clamp(Math.round(milK/(c.isNSA?8:22)),own.length>0?(c.isNSA?1:2):0,c.tag==='RUS'||c.tag==='CHN'||c.tag==='IND'||c.tag==='PRK'?70:55);
 if(G.era<5)nDiv=U.clamp(Math.round(milK/15),1,40);
 const e=G.era;const types=[];
 for(let i=0;i<nDiv;i++){let t='inf';const r=Math.random();
  if(e>=6&&!c.isNSA){if(r<0.18)t='arm';else if(r<0.36)t='mec';else if(r<0.48)t='art';else if(r<0.54&&e>=7)t='spc';else if(r<0.58&&e>=7&&c.gdp>200)t='mis';}
  else if(e>=1){if(r<0.25)t='arm';else if(r<0.4)t='art';else if(r<0.55)t='mec';}
  types.push(t);}
 // air & navy
 if(e>=5&&!c.isNSA){const nAir=U.clamp(Math.round(c.gdp/250),c.gdp>20?1:0,14);for(let i=0;i<nAir;i++)types.push('air');}
 const coastal=own.filter(p=>p.coastal);
 if(coastal.length&&!c.isNSA){const nNav=U.clamp(Math.round(c.gdp/(e>=6?400:e>=4?40:4)),c.gdp>(e>=6?40:0.5)?1:0,c.tag==='USA'?12:9);for(let i=0;i<nNav;i++)types.push('nav');}
 // placement: border provinces with hostile neighbours first, then capital
 const enemies=new Set(Object.keys(c.relations).filter(t=>c.relations[t]<-100||atWar(G,c.tag,t)));
 const border=own.filter(p=>p.neigh.some(n=>{const q=G.provinces[n];return q&&q.ctrl&&q.ctrl!==c.tag&&enemies.has(q.ctrl);}));
 const anyBorder=own.filter(p=>p.neigh.some(n=>{const q=G.provinces[n];return q&&q.owner!==c.tag;}));
 const cap=G.provinces[c.capital];
 types.forEach((t,i)=>{let p;
  if(t==='nav')p=coastal[i%coastal.length];
  else if(t==='air')p=cap||own[0];
  else if(border.length&&Math.random()<0.65)p=U.pick(border);
  else if(anyBorder.length&&Math.random()<0.35)p=U.pick(anyBorder);
  else if(Math.random()<0.4&&cap)p=cap;else p=U.pick(own);
  createUnit(G,c.tag,t,p.id,true);});
}
window.spawnInitialArmy=spawnInitialArmy;

const ORD=n=>n+(['th','st','nd','rd'][(n%100>10&&n%100<14)?0:n%10<4?n%10:0]||'th');
function createUnit(G,tag,type,prov,instant){
 const c=G.countries[tag];c.unitCount=(c.unitCount||0)+1;
 const ut=UNIT_TYPES[type];const size=ut.mp;
 const names={inf:'Infantry',mec:'Mechanized',arm:'Armored',art:'Artillery',spc:'Special Forces',air:'Air Wing',nav:'Fleet',mis:'Missile Brigade'};
 const label=c.isNSA?`${c.name.split(' (')[0]} ${['Brigade','Battalion','Front','Column'][c.unitCount%4]} ${c.unitCount}`:`${ORD(c.unitCount)} ${names[type]}`;
 const u={id:G.nextUnitId++,owner:tag,type,name:label,str:size,maxStr:size,org:1,exp:0,prov,path:[],prog:0,general:null,stance:'normal',mission:null,hidden:false,dug:instant?1:0};
 G.units.push(u);return u;
}
window.createUnit=createUnit;
