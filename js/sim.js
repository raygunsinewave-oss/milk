'use strict';
// ======================= SIMULATION ENGINE =======================
const SIM={};window.SIM=SIM;

// ---------- modifiers ----------
function computeMods(G,c){
 const m={stability:0,approval:0,warSupport:0,legitimacy:0,corruption:0,growth:0,research:0,manpower:0,milProd:0,treasury:0,relations:0,unrest:0,crime:0,intel:0,coupResist:0,nukeWill:0,healthEff:0,popGrowth:0,unemployment:0,combat:0,diplomacy:0,martial:0,stewardship:0,intrigue:0,learning:0,prowess:0,health:0};
 const add=o=>{if(!o)return;for(const k in o)m[k]=(m[k]||0)+o[k];};
 add(GOVS[c.gov]&&GOVS[c.gov].mods);
 for(const k in c.laws){const L=LAWS[k];if(!L)continue;const o=L.opts.find(x=>x.k===c.laws[k]);if(o)add(o.m);}
 if(c.leader)for(const t of c.leader.traits)add(TRAITS[t]&&TRAITS[t].m);
 const sk=c.leader?c.leader.skills:{};
 m.growth+=((sk.stewardship||8)+(m.stewardship||0)-8)*0.0006;m.research+=((sk.learning||8)+(m.learning||0)-8)*0.01;
 m.combat+=((sk.martial||8)+(m.martial||0)-8)*0.012;m.intel+=((sk.intrigue||8)+(m.intrigue||0)-8)*0.02;
 if(G.cheats&&c.tag===G.player){const ch=G.cheats;if(ch.maxStability)m.stability+=100;if(ch.godCombat)m.combat+=5;if(ch.research10)m.research+=9;if(ch.growthBoost)m.growth+=0.08;}
 c.mods=m;return m;
}
SIM.computeMods=computeMods;

// ---------- aggregates ----------
function recomputeAll(G){
 for(const t in G.countries){const c=G.countries[t];c._prov=[];c._ctrl=0;c._pop=0;c._gdp=0;c._area=0;c._cores=0;c._coresCtrl=0;}
 for(const p of G.provinces){if(!p)continue;if(p.gdp===undefined){const o=G.countries[p.owner];p.gdp=o?o.gdp*(p.gdpShare||0):0;}
  const o=G.countries[p.owner];if(o){o._prov.push(p.id);o._pop+=p.pop;o._gdp+=p.gdp;o._area+=p.area;if(p.ctrl===p.owner)o._coresCtrl++;o._cores++;}
  const cc=G.countries[p.ctrl];if(cc)cc._ctrl++;}
 for(const t in G.countries){const c=G.countries[t];if(!c.alive)continue;c.pop=Math.max(0.0001,c._pop);c.gdp=Math.max(0.0001,c._gdp);
  if(!c._prov.length&&!c._ctrl){killCountry(G,c);continue;}
  if(c.capital===null||!G.provinces[c.capital]||G.provinces[c.capital].owner!==t){const own=c._prov.map(i=>G.provinces[i]).sort((a,b)=>b.pop-a.pop);if(own.length){c.capital=own[0].id;own[0].isCapital=true;}}
  computeMods(G,c);
  c.manpowerMax=c.pop*1000*0.02*Math.max(0.05,1+c.mods.manpower)*(c.isNSA?3:1);
  if(!c.manpowerInit){c.manpower=c.manpowerMax*0.6;c.manpowerInit=true;}
  c.unitsN=0;c.str=0;}
 for(const u of G.units){const c=G.countries[u.owner];if(c){c.unitsN++;c.str+=u.str*unitPower(G,u);}}
}
window.recomputeAll=recomputeAll;SIM.recomputeAll=recomputeAll;

function techMul(c,type){const k={inf:'infantry',mec:'armor',arm:'armor',art:'artillery',spc:'infantry',air:'air',nav:'naval',mis:'missiles'}[type]||'infantry';return Math.pow(1.38,(c.tech[k]||0));}
function unitPower(G,u){const c=G.countries[u.owner];const ut=UNIT_TYPES[u.type];return(ut.atk+ut.def)*0.5*techMul(c,u.type)*(1+u.exp*0.3);}
SIM.unitPower=unitPower;SIM.techMul=techMul;

// ---------- wars ----------
function atWar(G,a,b){if(a===b)return false;for(const w of G.wars){if((w.att.includes(a)&&w.def.includes(b))||(w.def.includes(a)&&w.att.includes(b)))return true;}return false;}
function warsOf(G,a){return G.wars.filter(w=>w.att.includes(a)||w.def.includes(a));}
function enemiesOf(G,a){const s=new Set();for(const w of G.wars){if(w.att.includes(a))w.def.forEach(t=>s.add(t));if(w.def.includes(a))w.att.forEach(t=>s.add(t));}return s;}
function alliedInWar(G,a,b){if(a===b)return true;for(const w of G.wars){if((w.att.includes(a)&&w.att.includes(b))||(w.def.includes(a)&&w.def.includes(b)))return true;}return false;}
window.atWar=atWar;window.warsOf=warsOf;window.enemiesOf=enemiesOf;
SIM.atWar=atWar;

function startWar(G,att,def,name,silent){
 const A=G.countries[att],D=G.countries[def];if(!A||!D||atWar(G,att,def))return null;
 const war={id:G.nextWarId++,name:name||`${A.name}–${D.name} War`,att:[att],def:[def],start:Object.assign({},G.date),cas:{},battles:0,score:0};
 G.wars.push(war);rel(G,att,def,Math.min(getRel(G,att,def),-150));
 A.allies=A.allies.filter(x=>x!==def);D.allies=D.allies.filter(x=>x!==att);
 if(!silent){
  // diplomatic consequences
  const justified=getRel(G,att,def)<-100||A.isNSA||D.isNSA;
  A.stability-=justified?3:10;A.ae=(A.ae||0)+(justified?10:30);
  for(const t in G.countries){if(t===att||t===def)continue;const o=G.countries[t];if(GOVS[o.gov].dem&&!justified)o.relations[att]=(o.relations[att]||0)-25;}
  D.warSupport=Math.min(100,D.warSupport+25);
  // calls to arms
  const diff=G.difficulty;
  for(const al of D.allies.slice()){const o=G.countries[al];if(!o||!o.alive||atWar(G,al,def))continue;if(al===att)continue;
   let p=diff===3?0.85:0.65;if(o.relations[def]>150)p+=0.1;if(o.tag===G.player){G.pendingCalls=(G.pendingCalls||[]);G.pendingCalls.push({war:war.id,ally:def,side:'def'});continue;}
   if(Math.random()<p)joinWar(G,war,al,'def');}
  for(const al of A.allies.slice()){const o=G.countries[al];if(!o||!o.alive||al===def)continue;if(o.tag===G.player){G.pendingCalls=(G.pendingCalls||[]);G.pendingCalls.push({war:war.id,ally:att,side:'att'});continue;}
   if(Math.random()<0.25+(o.aiPersonality.aggr*0.4))joinWar(G,war,al,'att');}
  news(G,`⚔ WAR! ${A.name} declares war on ${D.name}`,'war',D.capital);
  if(window.AUDIO)AUDIO.sfx('war');
  if(window.UI&&(att===G.player||def===G.player))UI.toast(`${war.name} has begun!`,'war');
 }
 return war;
}
function joinWar(G,war,tag,side,silent){if(war.att.includes(tag)||war.def.includes(tag))return;(side==='att'?war.att:war.def).push(tag);
 const other=side==='att'?war.def:war.att;for(const o of other)rel(G,tag,o,Math.min(getRel(G,tag,o),-120));
 if(!silent)news(G,`${G.countries[tag].name} joins the ${war.name} on the side of ${G.countries[side==='att'?war.att[0]:war.def[0]].name}`,'war');}
window.startWar=startWar;window.joinWar=joinWar;SIM.startWar=startWar;SIM.joinWar=joinWar;

function warScore(G,war,side){// from side's perspective 0..100
 const mine=side==='att'?war.att:war.def,theirs=side==='att'?war.def:war.att;
 let occTheirs=0,totTheirs=0,occMine=0,totMine=0;
 for(const p of G.provinces){if(!p)continue;if(theirs.includes(p.owner)){totTheirs+=p.pop+0.01;if(mine.includes(p.ctrl))occTheirs+=p.pop+0.01;}if(mine.includes(p.owner)){totMine+=p.pop+0.01;if(theirs.includes(p.ctrl))occMine+=p.pop+0.01;}}
 let casM=0,casT=0;for(const t of mine)casM+=war.cas[t]||0;for(const t of theirs)casT+=war.cas[t]||0;
 const occ=(totTheirs?occTheirs/totTheirs:0)-(totMine?occMine/totMine:0);
 const cas=(casT-casM)/Math.max(1,casT+casM);
 return U.clamp(Math.round(occ*80+cas*20),-100,100);
}
SIM.warScore=warScore;

function makePeace(G,war,winnerSide,terms){
 terms=terms||{};const winners=winnerSide==='att'?war.att:war.def;const losers=winnerSide==='att'?war.def:war.att;const leadW=winners[0];
 const annex=new Set(terms.annex||[]);
 const parts=new Set([...war.att,...war.def]);
 for(const p of G.provinces){if(!p)continue;
  if(annex.has(p.id)){const prev=p.owner;let newOwner=winners.includes(p.ctrl)?p.ctrl:leadW;p.owner=newOwner;p.ctrl=newOwner;p.core=p.core||prev;continue;}
  if(parts.has(p.owner)&&!atWarOther(G,p.owner,p.ctrl,war))p.ctrl=p.owner;}
 if(terms.puppet){for(const l of losers){const c=G.countries[l];if(c&&c.alive&&c._prov&&c._prov.length){c.puppetOf=leadW;rel(G,l,leadW,120);}}}
 if(terms.regime){for(const l of losers){const c=G.countries[l];if(!c||!c.alive)continue;const W=G.countries[leadW];c.gov=W.gov==='NSA'?'DICT':W.gov;c.leader=makeLeader('President '+genName(l,G.era),l,G.era,c.gov);c.leader.real=false;c.laws=Object.assign({},GOVS[c.gov].dem?DEFAULT_LAWS_DEM:DEFAULT_LAWS_AUT);c.parties=genParties(c);rel(G,l,leadW,100);c.allies=[leadW];}}
 if(terms.reparations){for(const l of losers){const c=G.countries[l];if(!c)continue;const amt=c.gdp*0.1;c.debt+=amt;G.countries[leadW].treasury+=amt;}}
 G.wars=G.wars.filter(w=>w!==war);
 // remove units in now-foreign land: teleport home
 for(const u of G.units){const p=G.provinces[u.prov];if(!p)continue;if(!parts.has(u.owner))continue;if(p.owner!==u.owner&&!isFriendly(G,u.owner,p.owner)){const c=G.countries[u.owner];if(c&&c.capital)u.prov=c.capital;u.path=[];u.prog=0;}}
 recomputeAll(G);
 const nm=terms.white?'white peace':annex.size?`${annex.size} provinces ceded`:'peace';
 news(G,`🕊 Peace: ${war.name} ends (${nm}).`,'peace');
 if(window.UI&&parts.has(G.player))UI.toast(`Peace signed: ${war.name}`,'peace');
}
function atWarOther(G,a,b,except){for(const w of G.wars){if(w===except)continue;if((w.att.includes(a)&&w.def.includes(b))||(w.def.includes(a)&&w.att.includes(b)))return true;}return false;}
window.makePeace=makePeace;SIM.makePeace=makePeace;

function killCountry(G,c){if(!c.alive)return;c.alive=false;if(c.isNSA&&c.host){G.factions=G.factions||[];G.factions.push({id:c.tag,name:c.name,leader:c.leader.name,host:c.host,color:c.color,type:'Underground',strength:5});}G.units=G.units.filter(u=>u.owner!==c.tag);
 for(const w of G.wars){w.att=w.att.filter(t=>t!==c.tag);w.def=w.def.filter(t=>t!==c.tag);}G.wars=G.wars.filter(w=>w.att.length&&w.def.length);
 for(const p of G.provinces){if(p&&p.ctrl===c.tag&&p.owner!==c.tag)p.ctrl=p.owner;}
 for(const t in G.countries){const o=G.countries[t];o.allies=o.allies.filter(x=>x!==c.tag);if(o.puppetOf===c.tag)o.puppetOf=null;}
 news(G,`☠ ${c.name} has ceased to exist.`,'dead');
 if(c.tag===G.player&&window.UI)UI.gameOver(`${c.name} has been destroyed.`);
}
SIM.killCountry=killCountry;

function isFriendly(G,a,b){if(!b||a===b)return true;const A=G.countries[a];if(!A)return false;if(A.allies.includes(b)||A.access.includes(b))return true;if(A.puppetOf===b||(G.countries[b]&&G.countries[b].puppetOf===a))return true;return alliedInWar(G,a,b);}
window.isFriendly=isFriendly;

// ---------- movement ----------
function canEnter(G,tag,p){if(!p)return false;if(!p.ctrl&&!p.owner)return true;if(isFriendly(G,tag,p.ctrl))return true;if(atWar(G,tag,p.ctrl))return true;if(p.owner===tag)return true;return false;}
function edgeKm(a,b){return Math.max(30,U.dist({lon:a.lon,lat:a.lat},{lon:b.lon,lat:b.lat}));}
function findPath(G,tag,from,to,opts){
 opts=opts||{};if(from===to)return[];const P=G.provinces;const N=P.length;const dist=new Float64Array(N).fill(1e18),prev=new Int32Array(N).fill(-1);dist[from]=0;
 const open=[from];const naval=opts.naval;const seaOK=opts.sea!==false;
 const c=G.countries[tag];const hasFleet=G.units.some(u=>u.owner===tag&&u.type==='nav');
 let iter=0;
 while(open.length&&iter<20000){iter++;let bi=0;for(let i=1;i<open.length;i++)if(dist[open[i]]<dist[open[bi]])bi=i;const cur=open.splice(bi,1)[0];if(cur===to)break;const cp=P[cur];
  const step=(n,mult)=>{const q=P[n];if(!q)return;if(!naval&&!canEnter(G,tag,q)&&n!==to)return;if(naval&&!q.coastal)return;
   const t=TERRAIN_INFO[q.terrain]||{mov:1};const d=dist[cur]+edgeKm(cp,q)/(naval?1:t.mov)*mult;if(d<dist[n]){dist[n]=d;prev[n]=cur;if(!open.includes(n))open.push(n);}};
  for(const n of cp.neigh)step(n,1);
  if((naval||(seaOK&&hasFleet))&&cp.coastal){const near=G.coastIdx;for(const n of near[cur]||[])step(n,naval?1:3);}
 }
 if(prev[to]<0)return null;const path=[];let x=to;while(x!==from&&x>=0){path.unshift(x);x=prev[x];}return path;
}
window.findPath=findPath;SIM.findPath=findPath;

function buildCoastIndex(G){// sea links between coastal provinces within ~900km
 const coast=G.provinces.filter(p=>p&&p.coastal);const idx={};
 for(const a of coast){idx[a.id]=[];for(const b of coast){if(a===b)continue;if(Math.abs(a.lat-b.lat)>12)continue;const d=U.dist(a,b);if(d<900&&!a.neigh.includes(b.id))idx[a.id].push(b.id);}}
 G.coastIdx=idx;
}
SIM.buildCoastIndex=buildCoastIndex;

function orderMove(G,u,target){
 const ut=UNIT_TYPES[u.type];
 if(ut.air){const c=G.countries[u.owner];const p=G.provinces[target];if(p&&isFriendly(G,u.owner,p.ctrl)){u.path=[target];u.prog=0;return true;}u.mission={type:'bomb',prov:target};return true;}
 const path=findPath(G,u.owner,u.prov,target,{naval:ut.naval});if(!path)return false;u.path=path;u.prog=0;return true;}
window.orderMove=orderMove;SIM.orderMove=orderMove;

function hostileUnitsIn(G,tag,prov){const l=G._byProv?G._byProv.get(prov):G.units.filter(v=>v.prov===prov);if(!l)return[];return l.filter(v=>!UNIT_TYPES[v.type].air&&!UNIT_TYPES[v.type].naval&&atWar(G,tag,v.owner));}

function moveUnits(G,hours){
 const bp=new Map();for(const u of G.units){let l=bp.get(u.prov);if(!l){l=[];bp.set(u.prov,l);}l.push(u);}G._byProv=bp;
 for(const u of G.units){
  const ut=UNIT_TYPES[u.type];
  if(u.org<1&&!u.inBattle)u.org=Math.min(1,u.org+0.004*hours);
  if(!u.path.length&&u.attacking==null)u.dug=Math.min(1,(u.dug||0)+0.01*hours);else u.dug=0;
  if(u.str<u.maxStr&&!u.inBattle){const c=G.countries[u.owner];const need=Math.min(u.maxStr-u.str,0.02*hours);if(c.manpower>need){c.manpower-=need;u.str+=need;}}
  const here=G.provinces[u.prov];
  if(here&&!ut.naval&&!ut.air){
   const hostileCtrl=here.ctrl&&here.ctrl!==u.owner&&atWar(G,u.owner,here.ctrl);const unowned=!here.ctrl&&!here.owner;
   if((hostileCtrl||unowned)&&!hostileUnitsIn(G,u.owner,here.id).length){
    u.occ=(u.occ||0)+hours*(0.5+0.5*u.str/u.maxStr)*(G.cheats&&G.cheats.fastMove&&u.owner===G.player?8:1);
    const need=unowned?(G.era<5?72:120):30*(1+(here.fort||0)*1.5+(here.buildings?here.buildings.bunker:0))*(here.isCapital?2:1)*(here.core===here.ctrl?1.3:1)*(G.countries[here.ctrl]&&G.countries[here.ctrl].isNSA?3:1);
    if(u.occ>=need){u.occ=0;arrive(G,u,here);}else continue;
   }else u.occ=0;
  }
  if(!u.path.length)continue;
  const next=G.provinces[u.path[0]],cur=G.provinces[u.prov];if(!next||!cur){u.path=[];continue;}
  if(!ut.naval&&!canEnter(G,u.owner,next)){u.path=[];continue;}
  // blocked by enemy -> battle
  if(!ut.naval&&!ut.air&&hostileUnitsIn(G,u.owner,next.id).length){u.attacking=next.id;continue;}
  u.attacking=null;
  const terr=TERRAIN_INFO[next.terrain]||{mov:1};const c=G.countries[u.owner];
  const spd=ut.spd*(ut.naval?1:terr.mov)*(1+(c.tech.armor||0)*0.03)*(G.cheats&&G.cheats.fastMove&&u.owner===G.player?8:1);
  u.prog+=spd*hours/24;const need=edgeKm(cur,next)*(cur.neigh.includes(next.id)||ut.naval?1:2.5);
  if(u.prog>=need){u.prog=0;const ol=bp.get(u.prov);if(ol){const i=ol.indexOf(u);if(i>=0)ol.splice(i,1);}u.prov=next.id;u.path.shift();let nl=bp.get(u.prov);if(!nl){nl=[];bp.set(u.prov,nl);}nl.push(u);if(next.ctrl===u.owner||isFriendly(G,u.owner,next.ctrl))arrive(G,u,next);}
 }
}
function arrive(G,u,p){
 const ut=UNIT_TYPES[u.type];if(ut.naval||ut.air)return;
 if(!p.owner&&!p.ctrl){p.owner=u.owner;p.ctrl=u.owner;p.core=u.owner;G.dirtyMap=true;if(u.owner===G.player&&window.UI)UI.toast(`Settled ${p.name}`,'info');recomputeAll(G);return;}
 if(p.ctrl!==u.owner&&atWar(G,u.owner,p.ctrl)){
  // liberate own/ally provinces, else occupy
  let newCtrl=u.owner;if(isFriendly(G,u.owner,p.owner)&&p.owner!==u.owner)newCtrl=p.owner;
  p.ctrl=newCtrl;G.dirtyMap=true;
  if(p.isCapital&&G.countries[p.owner])news(G,`${G.countries[u.owner].name} captures ${p.name}, capital of ${G.countries[p.owner].name}!`,'war',p.id);
 }
}

// ---------- combat ----------
function resolveCombat(G,hours){
 const byProv=new Map();for(const u of G.units){u.inBattle=false;const ut=UNIT_TYPES[u.type];if(ut.air||ut.naval)continue;if(!byProv.has(u.prov))byProv.set(u.prov,[]);byProv.get(u.prov).push(u);}
 const attackers=new Map();for(const u of G.units){if(u.attacking!=null){if(!attackers.has(u.attacking))attackers.set(u.attacking,[]);attackers.get(u.attacking).push(u);}}
 G.battles=[];
 for(const [pid,atk] of attackers){
  const p=G.provinces[pid];const def=(byProv.get(pid)||[]).filter(d=>atk.some(a=>atWar(G,a.owner,d.owner)));if(!def.length)continue;
  const att=atk.filter(a=>def.some(d=>atWar(G,a.owner,d.owner)));if(!att.length)continue;
  battle(G,p,att,def,hours);
 }
 // nuclear-era: damage from air superiority & bombing missions
 for(const u of G.units){if(u.type!=='air'||!u.mission)continue;const tp=G.provinces[u.mission.prov];if(!tp){u.mission=null;continue;}const tgt=G.units.filter(v=>v.prov===tp.id&&atWar(G,u.owner,v.owner));
  const pw=Math.min(0.05,unitPower(G,u)*0.0005)*hours;const aa=1/airMul(G,tp.ctrl||u.owner,u.owner);for(const v of tgt){v.str=Math.max(0,v.str-pw*v.maxStr*0.03*aa);v.org=Math.max(0,v.org-pw*0.1*aa);}if(atWar(G,u.owner,tp.ctrl)){tp.infra=Math.max(0,tp.infra-0.002*hours);tp.dmg=Math.min(1,(tp.dmg||0)+0.002*hours);}
  if(!atWar(G,u.owner,tp.ctrl)&&!tgt.length)u.mission=null;}
 G.units=G.units.filter(u=>{if(u.str<=u.maxStr*0.06){const c=G.countries[u.owner];if(u.owner===G.player&&window.UI)UI.toast(`${u.name} was destroyed!`,'bad');return false;}return true;});
}
function airMul(G,tagA,tagB){const a=G.countries[tagA],b=G.countries[tagB];let aa=0,bb=0;for(const u of G.units){if(u.type!=='air')continue;if(u.owner===tagA||alliedInWar(G,u.owner,tagA))aa+=unitPower(G,u);else if(u.owner===tagB||alliedInWar(G,u.owner,tagB))bb+=unitPower(G,u);}return 1+0.35*U.clamp((aa-bb)/(aa+bb+1),-1,1);}
function battle(G,p,att,def,hours){
 const W=p.terrain==='mountain'||p.terrain==='snow'||p.terrain==='jungle'?3:5;if(att.length>W)att=att.slice().sort((a,b)=>b.str*b.org-a.str*a.org).slice(0,W);if(def.length>W+1)def=def.slice().sort((a,b)=>b.str*b.org-a.str*a.org).slice(0,W+1);
 const terr=TERRAIN_INFO[p.terrain]||{def:1};const diff=G.difficulty;
 const side=(list,attacking)=>{let s=0;for(const u of list){const c=G.countries[u.owner];const ut=UNIT_TYPES[u.type];let v=(attacking?ut.atk:ut.def)*(u.str/u.maxStr)*u.str*(0.3+0.7*u.org)*techMul(c,u.type)*(1+u.exp*0.4)*(1+(c.mods?c.mods.combat:0));
   if(attacking&&c.isNSA)v*=0.45;if(attacking&&G.era>=8)v*=0.8;if(!attacking){v*=1+(G.era===5?1.6:1.0)*(u.dug||0);if(c.isNSA&&p.owner===u.owner)v*=2.2;if(p.owner===u.owner&&p.core===u.owner)v*=1.15;}
   if(u.owner!==G.player&&!c.isNSA)v*=[0.75,1,1.2,1.05][diff];if(u.owner===G.player&&G.cheats&&G.cheats.godCombat)v*=20;s+=v;u.inBattle=true;}return s;};
 const A=side(att,true)*airMul(G,att[0].owner,def[0].owner),D=side(def,false)*terr.def*(1+(p.fort||0)*0.2+(p.buildings?p.buildings.bunker*0.25:0))*airMul(G,def[0].owner,att[0].owner);
 const k=0.0055*hours;
 const dmgD=A*k*(0.7+Math.random()*0.6),dmgA=D*k*(0.7+Math.random()*0.6);
 const apply=(list,dmg,total)=>{dmg=Math.max(0,dmg||0);for(const u of list){const share=(Math.max(0,u.str)/Math.max(0.01,total));let loss=Math.min(Math.max(0,u.str),dmg*share*0.013);if(u.owner===G.player&&G.cheats&&G.cheats.noLosses)loss=0;u.str-=loss;u.org=Math.max(0,u.org-dmg*share*0.0075/Math.max(1,u.maxStr*0.3));u.exp=Math.min(1,u.exp+0.0005*hours);
   const war=G.wars.find(w=>w.att.includes(u.owner)||w.def.includes(u.owner));if(war){war.cas[u.owner]=(war.cas[u.owner]||0)+loss;war.battles++;}
   const c=G.countries[u.owner];c.casualties=(c.casualties||0)+loss;c.warSupport-=loss*0.002;}};
 const tA=att.reduce((s,u)=>s+Math.max(0,u.str),0),tD=def.reduce((s,u)=>s+Math.max(0,u.str),0);
 apply(def,dmgD,tD);apply(att,dmgA,tA);
 G.battles.push({prov:p.id,att:att[0].owner,def:def[0].owner,ratio:A/(A+D)});
 // retreats
 for(const u of def){if(u.org<0.12){const r=p.neigh.map(n=>G.provinces[n]).find(q=>q&&isFriendly(G,u.owner,q.ctrl)&&!hostileUnitsIn(G,u.owner,q.id).length);if(r){u.prov=r.id;u.path=[];u.org=0.05;}else{u.str*=0.4;}}}
 for(const u of att){if(u.org<0.1){u.path=[];u.attacking=null;}}
 if(Math.random()<0.02*hours&&window.R)R.fxBattle&&R.fxBattle(p);
}

// ---------- monthly economy & politics ----------
function monthly(G){
 const nw=G.nukesDetonated||0;G.nuclearWinter=nw>=60?Math.min(1,(nw-60)/200):0;
 for(const t in G.countries){const c=G.countries[t];if(!c.alive)continue;economyMonth(G,c);politicsMonth(G,c);researchMonth(G,c);}
 for(const p of G.provinces){if(!p)continue;if(p.fallout>0)p.fallout=Math.max(0,p.fallout-0.004);if(p.dmg>0)p.dmg=Math.max(0,p.dmg-0.01);}
 recomputeAll(G);
 // war exhaustion / capitulation
 for(const w of G.wars.slice()){checkCapitulation(G,w);}
 if(G.date.m===0)yearly(G);
}
SIM.monthly=monthly;

function economyMonth(G,c){
 const m=c.mods;const pc=c.gdp/Math.max(0.01,c.pop);// $k per capita
 const eraBase=[0.0005,0.001,0.0015,0.002,0.003,0.012,0.018,0.025,0.03,0.025][Math.min(9,Math.floor(avgTech(c)))]||0.02;
 let g=eraBase+(pc<5?0.025:pc<15?0.015:0.008)*(c.era>=8?1:0.3);
 g+=m.growth+(c.stability-50)*0.0003+c.budget.edu*0.15+c.budget.infra*0.25+(c.tech.industry||0)*0.0008-(c.budget.mil>0.05?(c.budget.mil-0.05)*0.4:0);
 const wars=warsOf(G,c.tag).length;if(wars)g-=0.012*(1+(c.warExhaustion||0)/50);
 let sanc=0;for(const t in G.countries){const o=G.countries[t];if(o.alive&&o.sanctions.includes(c.tag))sanc+=Math.sqrt(o.gdp)/100;}g-=Math.min(0.05,sanc*0.01);
 if(c.debt/c.gdp>1.2)g-=(c.debt/c.gdp-1.2)*0.01;g-=G.nuclearWinter*0.06;g+=(Math.random()-0.5)*0.01;
 if(c.isNSA)g=0.005+(Math.random()-0.5)*0.02;
 if(G.cheats&&t_is_player(G,c)&&G.cheats.growthBoost)g+=0.08;
 c.gdpGrowth=g;const f=1+g/12;
 for(const id of c._prov){const p=G.provinces[id];p.gdp*=f*(1-(p.fallout||0)*0.02)*(1-(p.dmg||0)*0.01);const pg=(0.012-(c.mods.popGrowth||0)*-1)*(c.era>=8?0.6:1)-(p.fallout||0)*0.05-G.nuclearWinter*0.02+(c.budget.health*0.08);p.pop*=1+pg/12;}
 const rev=c.gdp*c.taxRate*(1-c.corruption/250)*(1+(m.treasury||0)*0.1)/12;
 const upkeep=G.units.filter(u=>u.owner===c.tag).reduce((s,u)=>s+UNIT_TYPES[u.type].cost*ERA_MULT[Math.min(9,Math.floor(avgTech(c)))]*0.015,0);
 const b=c.budget;const spend=c.gdp*(b.mil+b.welfare+b.edu+b.health+b.infra+b.research+b.intel)/12+upkeep;
 const interest=c.debt*(0.02+Math.max(0,c.debt/c.gdp-0.8)*0.03)/12;
 c.lastRevenue=rev;c.lastSpend=spend+interest;c.lastUpkeep=upkeep;
 c.treasury+=rev-spend-interest;
 if(G.cheats&&t_is_player(G,c)&&G.cheats.infiniteMoney)c.treasury=Math.max(c.treasury,c.gdp*2+1000);
 if(c.treasury<0){c.debt+=-c.treasury;c.inflation+=(-c.treasury/c.gdp)*0.5;c.treasury=0;}
 else if(c.treasury>c.gdp*0.3&&c.debt>0&&c.tag!==G.player){const pay=Math.min(c.debt,c.treasury*0.2);c.debt-=pay;c.treasury-=pay;}
 c.inflation=U.clamp(c.inflation*0.97+0.0008+(c.debt/c.gdp>1.5?0.003:0)+(wars?0.002:0)+G.nuclearWinter*0.02,-0.02,3);
 c.unemployment=U.clamp(c.unemployment*0.9+0.1*(0.05-g*0.8+(m.unemployment||0)+(wars?0.01:0)),0.01,0.6);
 c.manpower=Math.min(c.manpowerMax,c.manpower+c.manpowerMax*0.03);
 if(c.isNSA){c.treasury+=0.02+(c.backer&&G.countries[c.backer]?0.06:0);}
 if(c.nukeProgram>=100&&(c.tech.nuclear||0)>=3&&c.tag!==G.player){if(Math.random()<0.15&&c.nukes<(c.gdp>5000?6000:c.gdp>500?300:60))c.nukes+=Math.max(1,Math.round(c.milFactories*0.05));}
 if(c.nukeProgram>0&&c.nukeProgram<100){c.nukeProgram=Math.min(100,c.nukeProgram+0.8+c.budget.research*60);if(c.nukeProgram>=100){c.tech.nuclear=Math.max(c.tech.nuclear,3);news(G,`☢ ${c.name} has successfully tested a nuclear weapon!`,'nuke',c.capital);c.nukes=Math.max(c.nukes,1);for(const t in G.countries){if(t!==c.tag)G.countries[t].relations[c.tag]=(G.countries[t].relations[c.tag]||0)-30;}}}
 c.missileDefense=U.clamp(((c.tech.missiles||0)>=6?0.12+((c.tech.missiles-6)*0.08):0)+(c._abm||0)*0.05,0,0.9);
 c.milFactories=Math.max(0,c.milFactories);
 // corporations
 for(const co of G.corps){if(co.owner!==c.tag)continue;co.rev*=1+(g+(co.subsidy?0.02:0)-(co.state?0.005:0))/12;if(co.state)c.treasury+=co.rev*0.08/12;if(co.contract)c.treasury-=co.rev*0.02/12;}
}
function t_is_player(G,c){return c.tag===G.player;}

function citizenGroups(c){
 const b=c.budget,L=c.laws;const dem=GOVS[c.gov].dem;
 const grp=[
  {k:'workers',n:'Workers',s:0.32,ap:50+(b.welfare-0.08)*300+(L.labor==='unions'?12:L.labor==='ubi'?20:L.labor==='none'?-15:0)-c.unemployment*120-c.inflation*80},
  {k:'middle',n:'Middle Class',s:0.24,ap:52+c.gdpGrowth*400-(c.taxRate-0.25)*120-c.inflation*100+(L.tax==='flat'?5:0)},
  {k:'elites',n:'Business Elites',s:0.03,ap:55-(c.taxRate-0.25)*200+(L.economy==='freemarket'?15:L.economy==='planned'?-25:0)+(L.tax==='wealth'?-20:0)+(L.trade==='free'?6:0)},
  {k:'farmers',n:'Farmers & Rural',s:0.12,ap:50+(L.trade==='tariffs'?10:0)+(L.environment==='green'?-8:0)+(L.religion==='state'?5:0)},
  {k:'youth',n:'Students & Youth',s:0.12,ap:52+(L.press==='free'?8:L.press==='total'?-20:0)+(L.conscription==='volunteer'||L.conscription==='disarmed'?8:L.conscription==='service'||L.conscription==='all'?-25:0)+(L.education==='free'?12:0)+(L.lgbt==='full'?6:-4)-c.unemployment*100},
  {k:'military',n:'Military',s:0.03,ap:45+(b.mil-0.02)*800+(c.gov==='JUNT'?25:0)},
  {k:'religious',n:'Religious Conservatives',s:0.08,ap:50+(L.religion==='theocratic'?25:L.religion==='state'?12:L.religion==='secular'?-18:0)+(L.lgbt==='full'?-12:L.lgbt==='none'?8:0)},
  {k:'pensioners',n:'Pensioners',s:0.06,ap:50+(b.health-0.05)*300+(b.welfare-0.08)*200-c.inflation*150+(L.healthcare==='universal'?10:0)},
 ];
 for(const g of grp){g.ap=U.clamp(Math.round(g.ap+(c.mods.approval||0)*0.6+(c.leader?(c.leader.charisma-50)*0.12:0)+(c.approvalBoost||0)),0,100);g.rad=U.clamp(Math.round((50-g.ap)*1.4),0,100);}
 return grp;
}
window.citizenGroups=citizenGroups;

function politicsMonth(G,c){
 const m=c.mods;const b=c.budget;
 const grp=citizenGroups(c);c.groups=grp;let ap=0;for(const g of grp)ap+=g.ap*g.s;ap/=grp.reduce((s,g)=>s+g.s,0);
 c.approval=U.clamp(U.lerp(c.approval,ap,0.25),0,100);
 const war=warsOf(G,c.tag).length;c.warExhaustion=U.clamp((c.warExhaustion||0)+(war?1.2:-2),0,100);
 let st=50+m.stability+(b.welfare-0.06)*120+(b.health-0.05)*80-c.unemployment*80-Math.min(c.inflation,1)*60-c.warExhaustion*0.25-c.corruption*0.12+(c.legitimacy-50)*0.2+(c.approval-50)*0.25-(c.protest||0)*0.2-G.nuclearWinter*30;
 if(c.leader&&c.leader.traits.includes('ironfist'))st+=3;
 c.stability=U.clamp(U.lerp(c.stability,st,0.15),0,100);
 c.legitimacy=U.clamp(U.lerp(c.legitimacy,55+(m.legitimacy||0)+(GOVS[c.gov].dem?10:0),0.08),0,100);
 c.corruption=U.clamp(U.lerp(c.corruption,25+(m.corruption||0)-(b.intel*500)-(c.laws.press==='free'?5:0),0.05),0,100);
 c.warSupport=U.clamp(U.lerp(c.warSupport,40+(m.warSupport||0)-(war?c.warExhaustion*0.3:0),0.1),0,100);
 c.protest=U.clamp((c.protest||0)*0.8+Math.max(0,45-c.approval)*0.6+Math.max(0,35-c.stability)*0.8,0,100);
 if(c.tag===G.player&&G.cheats&&G.cheats.maxStability){c.stability=100;c.approval=100;c.protest=0;c.warSupport=100;}
 // AE decay, relations drift
 c.ae=Math.max(0,(c.ae||0)-0.5);
 for(const t in c.relations){if(!G.countries[t]||!G.countries[t].alive)continue;const base=c.baseRel&&c.baseRel[t]!==undefined?c.baseRel[t]:c.relations[t]*0.995;c.relations[t]=U.clamp(c.relations[t]+(base-c.relations[t])*0.02,-200,200);}
 // revolts / coups / civil war
 if(!c.isNSA&&c.stability<12&&Math.random()<0.06&&c._prov.length>=4&&!(G.cheats&&c.tag===G.player&&G.cheats.noRevolts))civilWar(G,c);
 else if(!c.isNSA&&c.stability<22&&Math.random()<0.03-(m.coupResist||0)/3000&&!(G.cheats&&c.tag===G.player&&G.cheats.noRevolts))coup(G,c);
 // elections
 if(c.nextElection&&G.date.y===c.nextElection.y&&G.date.m===c.nextElection.m)election(G,c);
}

function election(G,c){
 const gov=GOVS[c.gov];c.nextElection={y:G.date.y+(gov.elect||4),m:c.nextElection.m};
 if(c.laws.elections==='none')return;
 const ruling=c.parties.find(p=>p.ruling)||c.parties[0];
 let share=0.3+(c.approval-50)/120+(c.stability-50)/300+(c.gdpGrowth*3)+(Math.random()-0.5)*0.15;
 if(c.laws.elections==='managed')share+=0.2;if(c.laws.elections==='sham')share=0.85;
 share=U.clamp(share,0.05,0.95);
 const won=share>=0.42+(c.parties.length>2?-0.05:0.08);
 if(c.tag===G.player){if(window.UI)UI.electionResult(c,won,share);return;}
 if(!won){const opp=c.parties.filter(p=>!p.ruling).sort((a,b)=>b.s-a.s)[0];if(opp){c.parties.forEach(p=>p.ruling=false);opp.ruling=true;}
  const old=c.leader.name;c.leader=makeLeader((c.gov==='PARL'||c.gov==='CMON'?'PM ':'President ')+genName(c.tag,G.era),c.tag,G.era,c.gov);c.leader.real=false;
  news(G,`🗳 ${c.name}: ${old} loses the election to ${c.leader.name} (${opp?opp.n:'opposition'}).`,'politics');}
 else news(G,`🗳 ${c.name}: ${c.leader.name} wins re-election with ${Math.round(share*100)}%.`,'politics');
 c.approval=Math.max(c.approval,45);
}
SIM.election=election;

function coup(G,c){
 const old=c.leader.name;c.gov=c.gov==='JUNT'?'DICT':'JUNT';c.leader=makeLeader('Gen. '+genName(c.tag,G.era),c.tag,G.era,'JUNT');c.leader.real=false;c.leader.traits=['veteran','militarist','ironfist'];
 c.laws.elections='none';c.laws.emergency='martial';c.stability=40;c.legitimacy=20;c.nextElection=null;
 news(G,`🪖 COUP in ${c.name}! ${old} is overthrown by ${c.leader.name}.`,'coup',c.capital);
 if(c.tag===G.player&&window.UI)UI.event({title:'Coup d\'état!',icon:'🪖',text:`The military has seized power. ${old} has been deposed and ${c.leader.name} now leads ${c.name}. You remain in control of the nation.`,options:[{t:'So be it.'}]});
}
SIM.coup=coup;

function civilWar(G,c){
 const own=c._prov.map(i=>G.provinces[i]).filter(p=>p.id!==c.capital);if(own.length<3)return;
 const tag=c.tag+'R'+(G.nextWarId);const dem=GOVS[c.gov].dem;
 const rebel=newCountry({tag,name:(dem?'Junta of ':'Free ')+c.name,gov:dem?'JUNT':'PARL',hos:(dem?'Gen. ':'President ')+genName(c.tag,G.era),color:U.hsl((U.hash(tag)%360),50,38),iso2:c.iso2,era:c.era});
 rebel.leader=makeLeader(rebel.hos,c.tag,G.era,rebel.gov);rebel.leader.real=false;rebel.tech=Object.assign({},c.tech);fillOfficials(rebel);rebel.parties=genParties(rebel);rebel.isRebel=true;
 G.countries[tag]=rebel;
 // pick a contiguous chunk far from capital
 const cap=G.provinces[c.capital];own.sort((a,b)=>U.dist(b,cap)-U.dist(a,cap));const n=Math.max(1,Math.floor(own.length*(0.25+Math.random()*0.2)));
 const chosen=new Set([own[0].id]);const q=[own[0]];while(q.length&&chosen.size<n){const p=q.shift();for(const nb of p.neigh){const x=G.provinces[nb];if(x&&x.owner===c.tag&&x.id!==c.capital&&!chosen.has(nb)&&chosen.size<n){chosen.add(nb);q.push(x);}}}
 for(const id of chosen){const p=G.provinces[id];p.owner=tag;p.ctrl=tag;}
 for(const u of G.units){if(u.owner===c.tag&&chosen.has(u.prov)&&Math.random()<0.7)u.owner=tag;}
 recomputeAll(G);rebel.capital=[...chosen][0];rebel.treasury=c.treasury*0.3;c.treasury*=0.7;
 for(const t in G.countries)rebel.relations[t]=(c.relations[t]||0)*0.5;
 startWar(G,tag,c.tag,`${c.name} Civil War`,true);c.stability=Math.max(c.stability,25);
 news(G,`🔥 CIVIL WAR erupts in ${c.name}! ${rebel.name} rises up.`,'war',rebel.capital);G.dirtyMap=true;
 if(c.tag===G.player&&window.UI)UI.event({title:'Civil War!',icon:'🔥',text:`Unrest has exploded into open rebellion. The ${rebel.name} controls ${chosen.size} provinces and has declared war on the government.`,options:[{t:'Crush the rebellion!'},{t:'Play as the rebels instead',f:()=>{switchTag(G,tag);}}]});
 if(window.R)R.refreshAll&&R.refreshAll();
}
SIM.civilWar=civilWar;

function switchTag(G,tag){if(!G.countries[tag])return;G.player=tag;G.dirtyMap=true;if(window.UI){UI.toast(`You now play as ${G.countries[tag].name}`,'info');UI.refreshAll();}}
window.switchTag=switchTag;

function researchMonth(G,c){
 const m=c.mods;const pts=10*Math.pow(Math.max(0.001,c.gdp),0.6)*Math.sqrt(Math.max(0.0005,c.budget.research)/0.015)*(1+(m.research||0))*(1+c.budget.edu*4);
 c.researchRate=pts;
 const focus=c.research.cur;const keys=Object.keys(TECHS);
 for(const k of keys){const share=k===focus?0.45:0.55/(keys.length-1);const lv=c.tech[k]||0;const cost=60*Math.pow(3,lv);c.tech[k]=lv+pts*share/cost;
  for(const ul in (TECH_UNLOCKS[k]||{})){if(lv<+ul&&c.tech[k]>=+ul&&c.tag===G.player&&window.UI)UI.toast(`🔬 Breakthrough: ${TECH_UNLOCKS[k][ul]}`,'good');}}
 const ne=Math.min(9,Math.floor(avgTech(c)));if(ne>c.era){c.era=ne;if(c.tag===G.player&&window.UI)UI.toast(`Your nation enters the ${ERA_INFO[ne].name} era!`,'good');}
}

function yearly(G){
 for(const t in G.countries){const c=G.countries[t];if(!c.alive||!c.leader)continue;const L=c.leader;L.age++;
  const immortal=L.traits.includes('immortal')||(G.cheats&&t===G.player&&G.cheats.immortal);
  const hp=L.health+((c.mods&&c.mods.health)||0);const pDeath=immortal?0:Math.max(0,(L.age-60)*0.004+(L.age>80?0.06:0)-(hp-60)*0.001);
  if(Math.random()<pDeath)leaderDies(G,c);}
}
function leaderDies(G,c){
 const old=c.leader;const mon=['AMON','CMON'].includes(c.gov);
 const nt=mon?(old.title||'King')+' '+genName(c.tag,G.era).split(' ')[0]+' II':(c.gov==='THEO'?'Supreme Leader ':'President ')+genName(c.tag,G.era);
 c.leader=makeLeader(nt,c.tag,G.era,c.gov);c.leader.real=false;c.leader.traits.push(mon?'dynast':'reformer');
 c.stability-=mon?3:8;
 news(G,`⚰ ${old.name} of ${c.name} has died at age ${old.age}. ${c.leader.name} succeeds.`,'politics');
 if(c.tag===G.player&&window.UI)UI.event({title:'The Leader is Dead',icon:'⚰',text:`${old.name} has passed away at the age of ${old.age}. ${c.leader.name} takes power. Do you wish to customize your new leader?`,options:[{t:'Customize successor',f:()=>UI.openLeaderCreator(true)},{t:'Accept successor'}]});
}
SIM.leaderDies=leaderDies;

function checkCapitulation(G,w){
 for(const side of ['att','def']){const list=(side==='att'?w.att:w.def).slice();const foes=side==='att'?w.def:w.att;
  for(const tag of list){const lead=G.countries[tag];if(!lead||!lead.alive)continue;
   let tot=0,occ=0;for(const id of lead._prov||[]){const p=G.provinces[id];tot+=p.pop+0.01;if(p.ctrl!==lead.tag&&!isFriendly(G,lead.tag,p.ctrl))occ+=p.pop+0.01;}
   if(!tot)continue;const capP=G.provinces[lead.capital];const capLost=capP&&capP.ctrl!==lead.tag&&!isFriendly(G,lead.tag,capP.ctrl);
   const thr=U.clamp(0.5+lead.stability/250,0.5,0.85)+(lead.isNSA?0.08:0);
   if(!(occ/tot>thr||(capLost&&occ/tot>thr*0.75)||occ/tot>0.94))continue;
   const win=side==='att'?'def':'att';
   const sideNow=side==='att'?w.att:w.def;
   if(sideNow.length===1){
    if(foes.includes(G.player)&&window.UI){if(!w.offered){w.offered=true;UI.toast(`${lead.name} capitulates! Dictate peace terms.`,'good');UI.openPeace(w,true);}return;}
    if(tag===G.player&&window.UI)UI.toast('Your nation has capitulated!','bad');
    const annex=G.provinces.filter(p=>p&&p.owner===tag&&foes.includes(p.ctrl)).map(p=>p.id);
    const take=G.difficulty===0&&tag===G.player?annex.slice(0,Math.ceil(annex.length*0.3)):annex;
    makePeace(G,w,win,{annex:take});return;}
   // separate peace for one member of a coalition
   const annexed=[];for(const p of G.provinces){if(p&&p.owner===tag&&foes.includes(p.ctrl)){p.owner=p.ctrl;annexed.push(p);}}
   if(side==='att')w.att=w.att.filter(t=>t!==tag);else w.def=w.def.filter(t=>t!==tag);
   for(const p of G.provinces){if(p&&p.owner===tag)p.ctrl=tag;}
   for(const u of G.units){if(u.owner===tag){const p=G.provinces[u.prov];if(p&&p.owner!==tag&&lead.capital)u.prov=lead.capital;u.path=[];}}
   news(G,`🏳 ${lead.name} capitulates and leaves the ${w.name}${annexed.length?`, ceding ${annexed.length} provinces`:''}.`,'peace');
   if(window.UI&&(tag===G.player||foes.includes(G.player)))UI.toast(`${lead.name} capitulates (separate peace)`,tag===G.player?'bad':'good');
   G.dirtyMap=true;recomputeAll(G);
  }
 }
 // AI white peace when stalemated & exhausted
 const a=G.countries[w.att[0]],d=G.countries[w.def[0]];
 if(a&&d&&w.att[0]!==G.player&&w.def[0]!==G.player){const months=(G.date.y-w.start.y)*12+(G.date.m-w.start.m);if(months>24&&a.warExhaustion>70&&d.warExhaustion>70&&Math.random()<0.05){const sc=warScore(G,w,'att');const annex=sc>20?G.provinces.filter(p=>p&&w.def.includes(p.owner)&&w.att.includes(p.ctrl)).map(p=>p.id):[];makePeace(G,w,'att',{annex,white:!annex.length});}}
}

// ---------- nuclear weapons ----------
function launchNuke(G,from,provId,count,opts){
 opts=opts||{};count=count||1;const A=G.countries[from];const p=G.provinces[provId];if(!A||!p)return false;
 if(A.nukes<count&&!(G.cheats&&from===G.player&&G.cheats.infiniteNukes))return false;
 if(!(G.cheats&&from===G.player&&G.cheats.infiniteNukes))A.nukes-=count;
 const T=G.countries[p.owner];
 let intercepted=0;const md=T?T.missileDefense:0;for(let i=0;i<count;i++)if(Math.random()<md)intercepted++;
 if(T&&G.cheats&&T.tag===G.player&&G.cheats.nukeShield)intercepted=count;
 const hits=count-intercepted;
 G.nukesDetonated=(G.nukesDetonated||0)+hits;A.nukesUsed=(A.nukesUsed||0)+hits;
 const src=G.provinces[A.capital]||p;
 if(window.R)R.fxNuke(src,p,hits,intercepted);
 setTimeout(()=>applyNukeDamage(G,from,provId,hits),window.R?2600:0);
 if(T&&T.tag!==from){if(!atWar(G,from,T.tag)&&T.tag)startWar(G,from,T.tag,`${A.name}–${T.name} Nuclear War`);}
 for(const t in G.countries){const o=G.countries[t];if(t===from)continue;o.relations[from]=(o.relations[from]||0)-(t===p.owner?200:60);o.defcon=Math.min(o.defcon,2);}
 A.stability-=10;A.defcon=1;
 news(G,hits?`☢☢ NUCLEAR STRIKE: ${A.name} detonates ${hits} warhead${hits!==1?'s':''} over ${p.name}${T?', '+T.name:''}!${intercepted?` (${intercepted} intercepted)`:''}`:`🛡 ${A.name} launched ${count} nuclear missile${count!==1?'s':''} at ${p.name}${T?', '+T.name:''} — all intercepted!`,'nuke',p.id);
 if(window.AUDIO)AUDIO.sfx('nuke');
 if(T&&T.tag!==G.player&&!opts.noRetaliate)setTimeout(()=>retaliate(G,T.tag,from),4000);
 return true;
}
window.launchNuke=launchNuke;SIM.launchNuke=launchNuke;
function applyNukeDamage(G,from,provId,hits){if(!hits)return;const p=G.provinces[provId];
 const cp=(p.cities[0]?p.cities[0].pop:0)*0.45+(p.cities[1]?p.cities[1].pop:0)*0.2+p.pop*0.05;const dead=Math.min(p.pop*0.75,cp*(1-Math.pow(0.5,hits))/0.5);const lossF=dead/Math.max(0.0001,p.pop);p.pop-=dead;p.gdp*=U.clamp(1-lossF*1.4-0.15*hits,0.05,1);p.infra=0;p.fallout=Math.min(1,(p.fallout||0)+0.6*hits);p.dmg=1;
 for(const n of p.neigh){const q=G.provinces[n];if(!q)continue;q.pop*=0.985;q.gdp*=0.95;q.fallout=Math.min(1,(q.fallout||0)+0.25*hits);}
 G.units=G.units.filter(u=>{if(u.prov===provId&&!UNIT_TYPES[u.type].air)return false;if(p.neigh.includes(u.prov)){u.str*=0.5;u.org*=0.3;}return true;});
 G.nukeDeaths=(G.nukeDeaths||0)+dead;const T=G.countries[p.owner];if(T){T.warSupport=Math.min(100,T.warSupport+30);T.stability-=15;}
 G.dirtyMap=true;recomputeAll(G);
 if(window.UI)UI.toast(`☢ ${p.name}: ~${U.fmt(dead*1e6,1)} killed`,'nuke');}
function retaliate(G,victim,attacker){
 const V=G.countries[victim];if(!V||!V.alive)return;const diff=G.difficulty;
 const doctrine=(V.mods&&V.mods.nukeWill)||0;
 const willing=V.nukes>0&&(diff>=1||attacker!==G.player)&&doctrine>-80;
 const umbrella=V.allies.map(t=>G.countries[t]).filter(o=>o&&o.alive&&o.nukes>20&&o.tag!==attacker);
 const strike=(shooter,n)=>{const A=G.countries[attacker];if(!A||!A.alive)return;const targets=A._prov.map(i=>G.provinces[i]).sort((a,b)=>b.pop-a.pop).slice(0,Math.max(1,n));for(const t of targets)launchNuke(G,shooter,t.id,1,{noRetaliate:true});};
 if(willing)strike(victim,diff===3?Math.min(V.nukes,4):Math.min(V.nukes,2));
 else for(const u of umbrella){if(Math.random()<(diff===3?0.7:0.35)){strike(u.tag,2);break;}}
}

// ---------- news ----------
function news(G,text,type,prov){G.news=G.news||[];G.news.unshift({text,type,date:fmtDate(G.date),prov});if(G.news.length>200)G.news.pop();if(window.UI)UI.onNews&&UI.onNews(G.news[0]);}
window.news=news;

// ---------- main tick ----------
SIM.advance=function(G,hours){
 for(let h=0;h<hours;h++){
  G.date.h++;
  moveUnits(G,1);
  if(G.date.h%6===0)resolveCombat(G,6);
  if(G.date.h>=24){G.date.h=0;G.date.d++;daily(G);
   if(G.date.d>MDAYS[G.date.m]){G.date.d=1;G.date.m++;if(G.date.m>11){G.date.m=0;G.date.y++;if(G.date.y===0)G.date.y=1;}monthly(G);if(window.AI)AI.monthly(G);if(window.EVENTS)EVENTS.monthly(G);}
   if(window.EVENTS)EVENTS.scriptedCheck(G);
  }
 }
};
function daily(G){
 // production queue
 for(const t in G.countries){const c=G.countries[t];if(!c.alive||!c.recruitQueue.length)continue;const q=c.recruitQueue[0];const speed=(1+c.milFactories*0.02+((c.mods&&c.mods.milProd)||0))*(G.cheats&&t===G.player&&G.cheats.instantBuild?1000:1);q.left-=speed;
  if(q.left<=0){c.recruitQueue.shift();const p=G.provinces[q.prov];if(p&&p.owner===t){const u=createUnit(G,t,q.type,q.prov);if(t===G.player&&window.UI)UI.toast(`${u.name} is ready in ${p.name}`,'good');}}}
 // construction queue
 for(const p of G.provinces){if(!p||!p.build)continue;p.build.left-=(G.cheats&&p.owner===G.player&&G.cheats.instantBuild)?1000:1;if(p.build.left<=0){const k=p.build.k;p.buildings[k]=(p.buildings[k]||0)+1;const c=G.countries[p.owner];
   if(c){if(k==='civ'){p.gdp*=1.04;c.civFactories++;}if(k==='mil')c.milFactories++;if(k==='abm')c._abm=(c._abm||0)+1;if(k==='lab')c.budget.research+=0.0005;if(k==='silo')c.nukeCap=(c.nukeCap||0)+10;if(k==='infra')p.infra=Math.min(1,p.infra+0.15);if(k==='bunker')p.fort=(p.fort||0)+1;}
   if(p.owner===G.player&&window.UI)UI.toast(`Construction complete in ${p.name}`,'good');p.build=null;}}
 if(window.AI)AI.daily(G);
}
SIM.daily=daily;
