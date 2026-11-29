'use strict';
// ======================= CORE UTILITIES & GAME RULES =======================
const U = {
  clamp:(v,a,b)=>v<a?a:v>b?b:v,
  lerp:(a,b,t)=>a+(b-a)*t,
  rand:Math.random,
  rint:(a,b)=>a+Math.floor(Math.random()*(b-a+1)),
  pick:a=>a[Math.floor(Math.random()*a.length)],
  chance:p=>Math.random()<p,
  hash:s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;},
  seeded:seed=>{let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296;};},
  fmt:(n,d=1)=>{if(n===undefined||n===null||isNaN(n))return '—';const a=Math.abs(n);if(a>=1e12)return(n/1e12).toFixed(d)+'T';if(a>=1e9)return(n/1e9).toFixed(d)+'B';if(a>=1e6)return(n/1e6).toFixed(d)+'M';if(a>=1e3)return(n/1e3).toFixed(d)+'K';return(+n).toFixed(a<10&&d?d:0);},
  money:n=>(n<0?'-':'')+'$'+U.fmt(Math.abs(n)*1e9,1), // n in $B
  pct:(n,d=0)=>(n*100).toFixed(d)+'%',
  hexToRgb:h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[(n>>16)&255,(n>>8)&255,n&255];},
  rgbToHex:(r,g,b)=>'#'+[r,g,b].map(v=>Math.round(U.clamp(v,0,255)).toString(16).padStart(2,'0')).join(''),
  hsl:(h,s,l)=>{s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return U.rgbToHex(255*f(0),255*f(8),255*f(4));},
  dist:(a,b)=>{const dx=(a.lon-b.lon)*Math.cos((a.lat+b.lat)/2*Math.PI/180),dy=a.lat-b.lat;return Math.sqrt(dx*dx+dy*dy)*111;}, // km
  esc:s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
  weighted:(items,wf)=>{let t=0;for(const i of items)t+=wf(i);let r=Math.random()*t;for(const i of items){r-=wf(i);if(r<=0)return i;}return items[items.length-1];},
};
window.U=U;

// --------------------- calendar (supports BC years) ---------------------
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MDAYS=[31,28,31,30,31,30,31,31,30,31,30,31];
function fmtDate(d){const y=d.y<0?(-d.y)+' BC':d.y+(d.y<1000?' AD':'');return `${d.d} ${MONTHS[d.m]} ${y}`;}
function fmtDateShort(d){return `${MONTHS[d.m]} ${d.y<0?(-d.y)+' BC':d.y}`;}
window.MONTHS=MONTHS;window.MDAYS=MDAYS;window.fmtDate=fmtDate;window.fmtDateShort=fmtDateShort;

// --------------------- government types ---------------------
window.GOVS={
 PRES:{name:'Presidential Republic',dem:true,elect:4,mods:{stability:0,legitimacy:10,corruption:0}},
 SEMI:{name:'Semi-Presidential Republic',dem:true,elect:5,mods:{legitimacy:8}},
 PARL:{name:'Parliamentary Republic',dem:true,elect:4,mods:{legitimacy:10,stability:-2}},
 FED:{name:'Federal Republic',dem:true,elect:4,mods:{legitimacy:10,growth:0.002}},
 CMON:{name:'Constitutional Monarchy',dem:true,elect:5,mods:{legitimacy:15,stability:5}},
 AMON:{name:'Absolute Monarchy',dem:false,mods:{legitimacy:5,corruption:5,stability:3}},
 THEO:{name:'Theocracy',dem:false,mods:{legitimacy:5,research:-0.1,warSupport:10}},
 ONEP:{name:'One-Party State',dem:false,mods:{stability:8,corruption:6,research:0.05}},
 JUNT:{name:'Military Junta',dem:false,mods:{stability:-5,warSupport:15,legitimacy:-15,manpower:0.2}},
 DICT:{name:'Authoritarian Regime',dem:false,mods:{stability:2,corruption:10,legitimacy:-5}},
 TRAN:{name:'Transitional Government',dem:false,mods:{stability:-10,legitimacy:-10}},
 TERR:{name:'Dependent Territory',dem:false,mods:{}},
 NSA:{name:'Non-State Armed Group',dem:false,mods:{legitimacy:-30,warSupport:30}},
 TRIB:{name:'Tribal Confederation',dem:false,mods:{research:-0.3,manpower:0.3}},
 FASC:{name:'Fascist Dictatorship',dem:false,mods:{warSupport:25,manpower:0.15,stability:5,legitimacy:-10}},
 COMM:{name:'Communist State',dem:false,mods:{stability:5,growth:-0.002,manpower:0.1}},
 ANAR:{name:'Anarchy',dem:false,mods:{stability:-40,legitimacy:-50}},
};

// --------------------- leader traits (CK3 style) ---------------------
window.TRAITS={
 ambitious:{n:'Ambitious',i:'🔥',d:'Seeks greatness and expansion.',m:{growth:0.003,warSupport:5,stress:1},c:2},
 content:{n:'Content',i:'😌',d:'Happy with what they have.',m:{stability:5,warSupport:-5},c:1},
 brave:{n:'Brave',i:'🦁',d:'Fearless in war.',m:{martial:2,warSupport:8},c:2},
 craven:{n:'Craven',i:'🐔',d:'Avoids danger.',m:{martial:-2,intrigue:1},c:-1},
 cruel:{n:'Cruel',i:'🗡',d:'Rules through fear.',m:{stability:4,approval:-8,intrigue:2},c:0},
 compassionate:{n:'Compassionate',i:'💗',d:'Cares for the people.',m:{approval:8,diplomacy:2},c:2},
 diligent:{n:'Diligent',i:'📚',d:'Works tirelessly.',m:{stewardship:2,learning:2,growth:0.002},c:3},
 lazy:{n:'Lazy',i:'🛌',d:'Delegates everything.',m:{stewardship:-2,corruption:4},c:-2},
 honest:{n:'Honest',i:'🤝',d:'Never lies.',m:{diplomacy:2,legitimacy:6,intrigue:-3},c:2},
 deceitful:{n:'Deceitful',i:'🎭',d:'Master of lies.',m:{intrigue:4,legitimacy:-4},c:1},
 paranoid:{n:'Paranoid',i:'👁',d:'Sees plots everywhere.',m:{coupResist:30,intrigue:2,approval:-3},c:0},
 trusting:{n:'Trusting',i:'🕊',d:'Believes in others.',m:{diplomacy:2,coupResist:-20},c:0},
 charismatic:{n:'Charismatic',i:'✨',d:'Captivates crowds.',m:{approval:10,diplomacy:3},c:3},
 awkward:{n:'Socially Awkward',i:'😶',d:'Struggles in public.',m:{approval:-6},c:-1},
 genius:{n:'Genius',i:'🧠',d:'Brilliant mind.',m:{learning:5,research:0.2,stewardship:2},c:5},
 slow:{n:'Slow-Witted',i:'🐢',d:'Not the sharpest.',m:{learning:-4,research:-0.1},c:-3},
 strategist:{n:'Grand Strategist',i:'♟',d:'Brilliant commander.',m:{martial:4,combat:0.1},c:4},
 tactician:{n:'Battlefield Tactician',i:'⚔',d:'Wins battles.',m:{martial:2,combat:0.07},c:3},
 economist:{n:'Economist',i:'📈',d:'Expert in markets.',m:{stewardship:4,growth:0.005},c:4},
 populist:{n:'Populist',i:'📣',d:'Speaks for "the people".',m:{approval:12,legitimacy:-5,stability:-3},c:2},
 technocrat:{n:'Technocrat',i:'🛠',d:'Rule by experts.',m:{research:0.12,corruption:-4,approval:-3},c:3},
 warmonger:{n:'Warmonger',i:'💣',d:'Loves war.',m:{warSupport:15,martial:2,diplomacy:-3},c:1},
 pacifist:{n:'Pacifist',i:'☮',d:'Abhors war.',m:{warSupport:-15,diplomacy:3,stability:3},c:1},
 corrupt:{n:'Corrupt',i:'💰',d:'Fills own pockets.',m:{corruption:12,treasury:0.5,legitimacy:-5},c:-1},
 incorruptible:{n:'Incorruptible',i:'⚖',d:'Cannot be bought.',m:{corruption:-10,legitimacy:5},c:3},
 zealous:{n:'Zealous',i:'🙏',d:'Deeply religious.',m:{warSupport:5,legitimacy:5,research:-0.03},c:1},
 cynical:{n:'Cynical',i:'🙄',d:'Believes in nothing.',m:{intrigue:2,learning:1},c:1},
 patient:{n:'Patient',i:'⏳',d:'Plays the long game.',m:{stability:3,diplomacy:1},c:2},
 impatient:{n:'Impatient',i:'⚡',d:'Wants it now.',m:{growth:0.001,stability:-2},c:0},
 greedy:{n:'Greedy',i:'🤑',d:'Hoards wealth.',m:{treasury:0.3,approval:-4},c:0},
 generous:{n:'Generous',i:'🎁',d:'Gives freely.',m:{approval:5,diplomacy:2,treasury:-0.2},c:1},
 ironfist:{n:'Iron Fist',i:'✊',d:'Crushes dissent.',m:{stability:8,approval:-6,unrest:-0.3},c:2},
 reformer:{n:'Reformer',i:'🔧',d:'Modernizes the state.',m:{growth:0.003,stability:-2,research:0.05},c:2},
 isolationist:{n:'Isolationist',i:'🧱',d:'Stay out of foreign affairs.',m:{diplomacy:-3,stability:3},c:0},
 globalist:{n:'Globalist',i:'🌐',d:'Champions cooperation.',m:{diplomacy:4,growth:0.002},c:2},
 nationalist:{n:'Nationalist',i:'🏳',d:'Nation above all.',m:{warSupport:8,legitimacy:5,diplomacy:-2},c:1},
 militarist:{n:'Militarist',i:'🎖',d:'The army is the nation.',m:{martial:3,manpower:0.1},c:2},
 environmentalist:{n:'Environmentalist',i:'🌿',d:'Protects nature.',m:{approval:3,growth:-0.001},c:0},
 mediasavvy:{n:'Media Savvy',i:'📺',d:'Owns the news cycle.',m:{approval:7,legitimacy:3},c:2},
 gaffe:{n:'Gaffe-Prone',i:'🤦',d:'Says the wrong thing.',m:{approval:-5,diplomacy:-2},c:-2},
 robust:{n:'Robust Health',i:'💪',d:'Strong constitution.',m:{health:20,prowess:3},c:2},
 frail:{n:'Frail',i:'🩼',d:'Poor health.',m:{health:-25},c:-2},
 elderly:{n:'Elderly',i:'👴',d:'Advanced age.',m:{health:-10,learning:2},c:0},
 scholar:{n:'Scholar',i:'🎓',d:'Highly educated.',m:{learning:3,research:0.08},c:2},
 veteran:{n:'War Veteran',i:'🎖',d:'Served in combat.',m:{martial:3,warSupport:4,prowess:2},c:2},
 spymaster:{n:'Former Spymaster',i:'🕵',d:'Intelligence background.',m:{intrigue:5,coupResist:20},c:3},
 businessman:{n:'Business Mogul',i:'🏢',d:'Built an empire.',m:{stewardship:3,growth:0.002,corruption:2},c:2},
 lawyer:{n:'Lawyer',i:'⚖',d:'Legal mind.',m:{diplomacy:1,legitimacy:3},c:1},
 celebrity:{n:'Celebrity',i:'⭐',d:'Famous before politics.',m:{approval:8,stewardship:-1},c:2},
 dynast:{n:'Dynast',i:'👑',d:'From a ruling family.',m:{legitimacy:10},c:2},
 revolutionary:{n:'Revolutionary',i:'🚩',d:'Seized power by revolt.',m:{warSupport:10,legitimacy:-5,stability:-3},c:1},
 nukeHawk:{n:'Nuclear Hawk',i:'☢',d:'Believes nukes are usable.',m:{nukeWill:40},c:1},
 nukeDove:{n:'Nuclear Dove',i:'🕊',d:'Never first use.',m:{nukeWill:-40,diplomacy:2},c:1},
 stressed:{n:'Stressed',i:'😰',d:'Under enormous pressure.',m:{health:-8,stewardship:-1},c:-1},
 immortal:{n:'Immortal (cheat)',i:'♾',d:'Will never die.',m:{health:100},c:0,hidden:true},
};

// --------------------- laws ---------------------
window.LAWS={
 conscription:{n:'Conscription',cat:'Military',opts:[
   {k:'disarmed',n:'Disarmed Nation',m:{manpower:-0.7,stability:3,growth:0.002}},
   {k:'volunteer',n:'Volunteer Only',m:{manpower:-0.4,approval:2}},
   {k:'limited',n:'Limited Conscription',m:{manpower:0,approval:0}},
   {k:'extensive',n:'Extensive Conscription',m:{manpower:0.5,approval:-5,growth:-0.002}},
   {k:'service',n:'Service by Requirement',m:{manpower:1.2,approval:-12,growth:-0.006}},
   {k:'all',n:'All Adults Serve',m:{manpower:2.2,approval:-25,growth:-0.012,stability:-8}}]},
 economy:{n:'Economic System',cat:'Economy',opts:[
   {k:'freemarket',n:'Free Market',m:{growth:0.006,corruption:-2,stability:-2,unemployment:0.01}},
   {k:'mixed',n:'Mixed Economy',m:{growth:0.002}},
   {k:'statecap',n:'State Capitalism',m:{growth:0.003,corruption:4,milProd:0.1}},
   {k:'planned',n:'Planned Economy',m:{growth:-0.004,milProd:0.2,unemployment:-0.02,corruption:5}},
   {k:'warEconomy',n:'War Economy',m:{growth:-0.006,milProd:0.5,approval:-8,warSupport:5}},
   {k:'total',n:'Total Mobilization',m:{growth:-0.015,milProd:0.9,approval:-18,manpower:0.3}}]},
 trade:{n:'Trade Policy',cat:'Economy',opts:[
   {k:'free',n:'Free Trade',m:{growth:0.004,relations:5}},
   {k:'export',n:'Export Focus',m:{growth:0.003}},
   {k:'tariffs',n:'Protective Tariffs',m:{growth:-0.002,treasury:0.2,relations:-5,approval:2}},
   {k:'closed',n:'Closed Economy (Autarky)',m:{growth:-0.008,stability:3,relations:-10}}]},
 tax:{n:'Taxation Model',cat:'Economy',opts:[
   {k:'flat',n:'Flat Tax',m:{growth:0.002,approval:-2}},
   {k:'progressive',n:'Progressive Tax',m:{approval:3,growth:-0.001}},
   {k:'wealth',n:'Wealth Tax',m:{treasury:0.3,growth:-0.003,approval:4}},
   {k:'none',n:'Tax Haven',m:{treasury:-0.5,growth:0.008}}]},
 press:{n:'Press Freedom',cat:'Civil Rights',opts:[
   {k:'free',n:'Free Press',m:{corruption:-5,legitimacy:5,stability:-2}},
   {k:'limited',n:'Limited Press',m:{stability:1}},
   {k:'state',n:'State Media',m:{stability:4,approval:5,corruption:4,research:-0.03}},
   {k:'total',n:'Total Censorship',m:{stability:8,approval:8,legitimacy:-10,research:-0.08}}]},
 speech:{n:'Free Speech',cat:'Civil Rights',opts:[
   {k:'absolute',n:'Absolute Free Speech',m:{legitimacy:4,stability:-3,research:0.03}},
   {k:'protected',n:'Protected with Limits',m:{}},
   {k:'restricted',n:'Restricted Speech',m:{stability:3,approval:-3}},
   {k:'banned',n:'Dissent Criminalized',m:{stability:6,approval:-8,legitimacy:-8}}]},
 guns:{n:'Firearms',cat:'Civil Rights',opts:[
   {k:'open',n:'Open Carry for All',m:{approval:2,unrest:0.2,crime:0.1}},
   {k:'licensed',n:'Licensed Ownership',m:{}},
   {k:'strict',n:'Strict Control',m:{crime:-0.05,approval:-1}},
   {k:'banned',n:'Civilian Ban',m:{unrest:-0.2,approval:-3}}]},
 immigration:{n:'Immigration',cat:'Society',opts:[
   {k:'open',n:'Open Borders',m:{growth:0.004,stability:-4,popGrowth:0.004}},
   {k:'skilled',n:'Skilled Immigration',m:{growth:0.002,research:0.03}},
   {k:'limited',n:'Limited Immigration',m:{}},
   {k:'closed',n:'Closed Borders',m:{growth:-0.002,stability:2,approval:2}}]},
 healthcare:{n:'Healthcare',cat:'Society',opts:[
   {k:'private',n:'Private Healthcare',m:{growth:0.002,approval:-3,healthEff:-0.2}},
   {k:'mixed',n:'Mixed System',m:{}},
   {k:'universal',n:'Universal Healthcare',m:{approval:5,healthEff:0.25,treasury:-0.2}}]},
 education:{n:'Education',cat:'Society',opts:[
   {k:'minimal',n:'Minimal Schooling',m:{research:-0.2,growth:-0.003}},
   {k:'public',n:'Public Schooling',m:{}},
   {k:'free',n:'Free University',m:{research:0.15,approval:3,treasury:-0.15}},
   {k:'elite',n:'Elite Academies',m:{research:0.1,approval:-2}}]},
 religion:{n:'Religion & State',cat:'Society',opts:[
   {k:'secular',n:'Strict Secularism',m:{research:0.05,legitimacy:-2}},
   {k:'tolerant',n:'Religious Freedom',m:{stability:1}},
   {k:'state',n:'State Religion',m:{legitimacy:5,stability:2}},
   {k:'theocratic',n:'Religious Law',m:{legitimacy:8,research:-0.1,warSupport:5,relations:-5}}]},
 justice:{n:'Justice System',cat:'Civil Rights',opts:[
   {k:'rehab',n:'Rehabilitation',m:{approval:1,crime:-0.02}},
   {k:'standard',n:'Standard Courts',m:{}},
   {k:'harsh',n:'Harsh Sentencing',m:{crime:-0.06,approval:-1}},
   {k:'death',n:'Death Penalty',m:{crime:-0.08,relations:-3,legitimacy:-2}},
   {k:'martial',n:'Military Tribunals',m:{stability:5,approval:-10,legitimacy:-10}}]},
 drugs:{n:'Drug Policy',cat:'Society',opts:[
   {k:'legal',n:'Legalized',m:{treasury:0.1,approval:2,crime:-0.04}},
   {k:'decrim',n:'Decriminalized',m:{crime:-0.02}},
   {k:'banned',n:'Prohibited',m:{}},
   {k:'war',n:'War on Drugs',m:{crime:-0.03,approval:-2,treasury:-0.1}}]},
 surveillance:{n:'Surveillance',cat:'Security',opts:[
   {k:'privacy',n:'Strong Privacy',m:{legitimacy:3,intel:-0.2}},
   {k:'targeted',n:'Targeted Surveillance',m:{}},
   {k:'mass',n:'Mass Surveillance',m:{intel:0.3,coupResist:20,approval:-3}},
   {k:'total',n:'Social Credit State',m:{intel:0.6,coupResist:40,stability:6,approval:-8,legitimacy:-8}}]},
 elections:{n:'Elections',cat:'Government',opts:[
   {k:'free',n:'Free & Fair',m:{legitimacy:12}},
   {k:'managed',n:'Managed Democracy',m:{legitimacy:-2,stability:3}},
   {k:'sham',n:'Sham Elections',m:{legitimacy:-10,stability:4}},
   {k:'none',n:'No Elections',m:{legitimacy:-6}}]},
 labor:{n:'Labor Rights',cat:'Economy',opts:[
   {k:'none',n:'No Protections',m:{growth:0.004,approval:-5}},
   {k:'minwage',n:'Minimum Wage',m:{approval:2}},
   {k:'unions',n:'Strong Unions',m:{approval:5,growth:-0.002}},
   {k:'ubi',n:'Universal Basic Income',m:{approval:12,treasury:-0.6,unemployment:0.01}}]},
 environment:{n:'Environment',cat:'Economy',opts:[
   {k:'deregulated',n:'Deregulated',m:{growth:0.004,approval:-2}},
   {k:'balanced',n:'Balanced',m:{}},
   {k:'green',n:'Green Deal',m:{growth:-0.002,approval:3,research:0.03}}]},
 lgbt:{n:'Equal Rights',cat:'Civil Rights',opts:[
   {k:'full',n:'Full Equality',m:{relations:3,legitimacy:2}},
   {k:'partial',n:'Partial Recognition',m:{}},
   {k:'none',n:'No Recognition',m:{relations:-2}}]},
 nuclear:{n:'Nuclear Doctrine',cat:'Military',opts:[
   {k:'nonprolif',n:'Non-Proliferation',m:{relations:5,nukeWill:-100}},
   {k:'nofirst',n:'No First Use',m:{nukeWill:-30}},
   {k:'flexible',n:'Flexible Response',m:{nukeWill:0}},
   {k:'firststrike',n:'First Strike Doctrine',m:{nukeWill:50,relations:-10,stability:-2}}]},
 emergency:{n:'State of Emergency',cat:'Government',opts:[
   {k:'normal',n:'Normal Rule',m:{}},
   {k:'curfew',n:'National Curfew',m:{unrest:-0.3,approval:-6,growth:-0.003}},
   {k:'martial',n:'Martial Law',m:{unrest:-0.6,stability:8,approval:-15,legitimacy:-12,growth:-0.006}}]},
};
window.DEFAULT_LAWS_DEM={conscription:'volunteer',economy:'mixed',trade:'free',tax:'progressive',press:'free',speech:'protected',guns:'licensed',immigration:'limited',healthcare:'mixed',education:'public',religion:'tolerant',justice:'standard',drugs:'banned',surveillance:'targeted',elections:'free',labor:'minwage',environment:'balanced',lgbt:'partial',nuclear:'flexible',emergency:'normal'};
window.DEFAULT_LAWS_AUT={conscription:'extensive',economy:'statecap',trade:'tariffs',tax:'flat',press:'state',speech:'restricted',guns:'strict',immigration:'closed',healthcare:'mixed',education:'public',religion:'state',justice:'harsh',drugs:'war',surveillance:'mass',elections:'sham',labor:'none',environment:'deregulated',lgbt:'none',nuclear:'flexible',emergency:'normal'};

// --------------------- technology ---------------------
window.TECHS={
 infantry:{n:'Infantry & Small Arms',i:'🪖'}, armor:{n:'Armor & Vehicles',i:'🛡'}, artillery:{n:'Artillery & Rockets',i:'💥'},
 air:{n:'Aviation',i:'✈'}, naval:{n:'Naval Engineering',i:'⚓'}, nuclear:{n:'Nuclear Physics',i:'☢'}, missiles:{n:'Missiles & Space',i:'🚀'},
 cyber:{n:'Computing & Cyber',i:'💻'}, industry:{n:'Industry',i:'🏭'}, medicine:{n:'Medicine',i:'⚕'}, ai:{n:'Artificial Intelligence',i:'🤖'}, energy:{n:'Energy',i:'⚡'},
};
// milestone unlocks by tech level
window.TECH_UNLOCKS={
 nuclear:{3:'Atomic Bomb',5:'Thermonuclear Warheads',7:'Tactical Nukes',9:'Miniaturized MIRV'},
 missiles:{3:'V-2 Rockets',4:'ICBMs',6:'Missile Defense',8:'Hypersonic Missiles',10:'Orbital Strike Platforms'},
 air:{2:'Biplanes',4:'Jet Fighters',7:'Stealth Aircraft',9:'Drone Swarms'},
 cyber:{3:'Computers',6:'Internet',8:'Cyber Warfare',10:'Quantum Computing'},
 ai:{7:'Machine Learning',9:'AI Command Systems',11:'Artificial General Intelligence'},
};
// default tech level per era scenario index
window.ERA_TECH=[0,1,2,3,4,5,6,7,8,9.2];

// --------------------- unit types ---------------------
window.UNIT_TYPES={
 inf:{n:'Infantry',atk:1.0,def:1.4,spd:30,cost:0.4,mp:10,fig:'soldier',build:30},
 mec:{n:'Mechanized',atk:1.5,def:1.6,spd:45,cost:1.2,mp:10,fig:'soldier',build:45},
 arm:{n:'Armor',atk:2.6,def:1.5,spd:45,cost:2.4,mp:8,fig:'tank',build:60},
 art:{n:'Artillery',atk:2.0,def:0.7,spd:25,cost:1.0,mp:6,fig:'artillery',build:40},
 spc:{n:'Special Forces',atk:2.0,def:1.8,spd:40,cost:1.8,mp:3,fig:'soldier',build:60},
 air:{n:'Air Wing',atk:2.2,def:0.6,spd:600,cost:4.0,mp:2,fig:'jet',build:90,air:true},
 nav:{n:'Fleet',atk:2.5,def:2.5,spd:60,cost:6.0,mp:5,fig:'ship',build:150,naval:true},
 mis:{n:'Missile Brigade',atk:3.0,def:0.5,spd:30,cost:3.0,mp:2,fig:'launcher',build:80},
};
window.ERA_MULT=[0.02,0.05,0.08,0.12,0.25,0.4,0.55,0.75,0.9,1.0]; // cost scaling by era

// --------------------- name generators ---------------------
window.NAMES={
 en:{f:['James','John','Robert','Michael','William','David','Richard','Thomas','Charles','Daniel','Mary','Patricia','Jennifer','Linda','Elizabeth','Sarah','Emily','Olivia','Grace','Claire'],l:['Smith','Johnson','Williams','Brown','Jones','Miller','Davis','Wilson','Anderson','Taylor','Clarke','Hughes','Turner','Walker','Harris']},
 fr:{f:['Jean','Pierre','Louis','Michel','Philippe','Camille','Marie','Sophie','Claire','Antoine'],l:['Martin','Bernard','Dubois','Durand','Lefebvre','Moreau','Laurent','Girard','Fournier','Mercier']},
 de:{f:['Lukas','Jonas','Felix','Hans','Klaus','Anna','Lena','Katrin','Julia','Matthias'],l:['Müller','Schmidt','Schneider','Fischer','Weber','Becker','Hoffmann','Wagner','Koch','Richter']},
 ru:{f:['Ivan','Dmitri','Sergei','Alexei','Mikhail','Andrei','Olga','Natalia','Anna','Yuri'],l:['Ivanov','Petrov','Smirnov','Volkov','Sokolov','Popov','Lebedev','Kozlov','Morozov','Novikov']},
 zh:{f:['Wei','Jun','Ming','Lei','Hao','Li','Fang','Mei','Jing','Yan'],l:['Wang','Li','Zhang','Liu','Chen','Yang','Zhao','Huang','Zhou','Wu']},
 ar:{f:['Mohammed','Ahmed','Ali','Omar','Khalid','Youssef','Fatima','Aisha','Layla','Hassan'],l:['Al-Hassan','Al-Rashid','Haddad','Khalil','Mansour','Nasser','Saleh','Farouk','Aziz','Hamdan']},
 es:{f:['José','Carlos','Luis','Miguel','Javier','María','Lucía','Carmen','Ana','Diego'],l:['García','Rodríguez','Martínez','López','González','Pérez','Sánchez','Ramírez','Torres','Flores']},
 hi:{f:['Raj','Amit','Vikram','Arjun','Rohan','Priya','Anjali','Neha','Sunita','Ravi'],l:['Sharma','Patel','Singh','Kumar','Gupta','Reddy','Iyer','Nair','Das','Mehta']},
 ja:{f:['Hiroshi','Takashi','Kenji','Yuki','Haruto','Sakura','Aiko','Yui','Ren','Sota'],l:['Sato','Suzuki','Takahashi','Tanaka','Watanabe','Ito','Yamamoto','Nakamura','Kobayashi','Kato']},
 af:{f:['Kwame','Chinedu','Abebe','Amara','Kofi','Ngozi','Zainab','Thabo','Amina','Juma'],l:['Okafor','Mensah','Diallo','Kamau','Mbeki','Traoré','Nkosi','Abubakar','Banda','Odhiambo']},
 tr:{f:['Mehmet','Mustafa','Ahmet','Emre','Can','Ayşe','Elif','Zeynep','Murat','Burak'],l:['Yılmaz','Kaya','Demir','Şahin','Çelik','Yıldız','Aydın','Öztürk','Arslan','Doğan']},
 fa:{f:['Reza','Ali','Hossein','Mehdi','Amir','Maryam','Zahra','Sara','Dariush','Kaveh'],l:['Hosseini','Mohammadi','Rezaei','Karimi','Jafari','Ahmadi','Moradi','Sadeghi','Rahimi','Tehrani']},
 ko:{f:['Min-jun','Seo-jun','Ji-ho','Ha-eun','Seo-yeon','Ji-woo','Do-yun','Soo-jin','Hyun-woo','Eun-ji'],l:['Kim','Lee','Park','Choi','Jung','Kang','Cho','Yoon','Jang','Lim']},
 pt:{f:['João','Pedro','Lucas','Gabriel','Rafael','Ana','Beatriz','Mariana','Juliana','Thiago'],l:['Silva','Santos','Oliveira','Souza','Costa','Ferreira','Almeida','Pereira','Lima','Carvalho']},
 sl:{f:['Jan','Piotr','Tomasz','Marek','Pavel','Anna','Katarzyna','Olena','Petr','Andrij'],l:['Nowak','Kowalski','Wiśniewski','Novák','Kovalenko','Shevchenko','Horvat','Kovač','Popescu','Ionescu']},
 anc:{f:['Ur-Nammu','Sargon','Hammurabi','Ramses','Nefertari','Cyrus','Ashoka','Leonidas','Hannibal','Tiglath'],l:['the Great','of Ur','of Thebes','the Elder','the Wise','the Bold','son of Anu','of Akkad','the Conqueror','the Just']},
 med:{f:['William','Henry','Baldwin','Godfrey','Otto','Frederick','Matilda','Eleanor','Roger','Bohemond'],l:['of York','de Bouillon','the Lion','of Anjou','of Swabia','Plantagenet','of Aquitaine','the Fair','Guiscard','of Flanders']},
};
window.REGION_OF=(iso)=>{
 const R={en:'USA GBR CAN AUS NZL IRL JAM BHS BLZ TTO GUY BMU FLK LBR PRI',fr:'FRA BEL LUX CHE HTI GUF NCL ATF',de:'DEU AUT NLD DNK NOR SWE FIN ISL',ru:'RUS BLR KAZ KGZ TJK TKM UZB MNG ARM GEO AZE',zh:'CHN TWN SGP HKG VNM LAO KHM MMR THA',ar:'SAU ARE QAT KWT BHR OMN YEM IRQ SYR JOR LBN PSE EGY LBY TUN DZA MAR MRT SDN SOM SOL DJI ESH HTH ISS HZB HMS',es:'ESP MEX GTM HND SLV NIC CRI PAN CUB DOM COL VEN ECU PER BOL CHL ARG URY PRY GNQ ELN EMC CJN SIN',hi:'IND PAK BGD NPL LKA BTN TTP',ja:'JPN',af:'NGA GHA CIV SEN MLI BFA NER TCD CMR CAF COD COG GAB AGO ZMB ZWE MOZ MWI TZA KEN UGA RWA BDI ETH ERI SSD ZAF NAM BWA LSO SWZ MDG GIN GNB SLE GMB TGO BEN RSF JNM SHB M23',tr:'TUR NCY',fa:'IRN AFG',ko:'KOR PRK',pt:'BRA PRT TLS',sl:'POL CZE SVK UKR SRB HRV SVN BIH MNE MKD BGR ROU MDA LTU LVA EST HUN ALB XKX GRC CYP ITA'};
 for(const k in R)if(R[k].split(' ').includes(iso))return k;return 'en';
};
window.genName=(iso,era)=>{let r=era!==undefined&&era<=1?'anc':era===2||era===3?'med':REGION_OF(iso);const N=NAMES[r]||NAMES.en;return U.pick(N.f)+' '+U.pick(N.l);};

// --------------------- region detection ---------------------
window.regionOfLonLat=(lon,lat)=>{
 if(lat>35&&lon>-25&&lon<45)return'europe';
 if(lat>40&&lon>=45&&lon<90)return'cis';
 if(lon>-20&&lon<60&&lat>12&&lat<=40)return'mena';
 if(lon>-20&&lon<55&&lat<=12)return'africa';
 if(lon<-30)return'americas';
 if(lon>110&&lat<-5)return'oceania';
 return'asia';
};
