'use strict';
// ======================= AI (4 difficulty levels) =======================
// 0 Peaceful (easiest): AI never attacks the player, rarely wars, slow production.
// 1 Normal: occasional opportunistic wars, standard production.
// 2 Hard: aggressive, production bonuses, targets the player.
// 3 Realistic: follows real alliances & doctrines, deterrence, coalitions vs aggressors, MAD retaliation.
const AI={};window.AI=AI;
window.DIFFICULTIES=[
 {n:'Peaceful',d:'AI nations are passive and will never declare war on you. Great for building and sandbox play.',warP:0.0004,prod:0.7,targetsPlayer:false},
 {n:'Normal',d:'Balanced challenge. AI pursues its interests and occasionally wages opportunistic wars.',warP:0.002,prod:1,targetsPlayer:true},
 {n:'Hard',d:'Aggressive AI with production and combat bonuses. Rivals will actively target you.',warP:0.006,prod:1.35,targetsPlayer:true},
 {n:'Realistic',d:'AI behaves like real states: honours alliances (NATO Article 5), deters with nukes, sanctions aggressors, forms coalitions and retaliates in kind. Wars are rarer but far deadlier.',warP:0.0012,prod:1.1,targetsPlayer:true},
];

AI.daily=function(G){
 // unit control for countries at war: process a slice each day
 const tags=Object.keys(G.countries).filter(t=>t!==G.player&&G.countries[t].alive);
 const atWarTags=tags.filter(t=>warsOf(G,t).length);
 const n=Math.max(1,Math.ceil(atWarTags.length/3));const start=(G.aiCursor||0)%Math.max(1,atWarTags.length);G.aiCursor=start+n;
 for(let i=0;i<n&&i<atWarTags.length;i++){warOrders(G,G.countries[atWarTags[(start+i)%atWarTags.length]]);}
 // player auto-control cheat / AI for player units when "automate" enabled
 if(G.automatePlayer)warOrders(G,G.countries[G.player]);
};

function warOrders(G,c){
 const enemies=enemiesOf(G,c.tag);if(!enemies.size)return;
 const units=G.units.filter(u=>u.owner===c.tag&&!UNIT_TYPES[u.type].naval);
 const bp=new Map();for(const u of G.units){let l=bp.get(u.prov);if(!l){l=[];bp.set(u.prov,l);}l.push(u);}
 const pow=(pid,fn)=>{let s=0;for(const v of bp.get(pid)||[])if(fn(v)&&!UNIT_TYPES[v.type].air&&!UNIT_TYPES[v.type].naval)s+=v.str*SIM.unitPower(G,v);return s;};
 const targets=[];const threatened=[];
 for(const p of G.provinces){if(!p)continue;const hostile=p.ctrl&&atWar(G,c.tag,p.ctrl);
  if(hostile){if(p.neigh.some(n=>{const q=G.provinces[n];return q&&isFriendly(G,c.tag,q.ctrl);}))targets.push(p);}
  else if(p.owner===c.tag&&p.ctrl===c.tag&&p.neigh.some(n=>{const q=G.provinces[n];return q&&q.ctrl&&atWar(G,c.tag,q.ctrl);}))threatened.push(p);}
 if(!targets.length){const any=G.provinces.filter(p=>p&&enemies.has(p.ctrl)&&p.coastal);if(any.length&&G.units.some(u=>u.owner===c.tag&&u.type==='nav')){for(const u of units.slice(0,Math.ceil(units.length/4))){if(u.path.length)continue;orderMove(G,u,U.pick(any).id);}}return;}
 const idle=[];
 for(const u of units){
  if(u.type==='air'){if(!u.mission&&targets.length)u.mission={type:'bomb',prov:U.pick(targets).id};continue;}
  if(u.type==='mis'){if(Math.random()<0.05){const t=U.pick(targets);for(const v of bp.get(t.id)||[]){if(atWar(G,c.tag,v.owner)){v.str*=0.92;v.org*=0.85;}}if(window.R&&R.fxMissile&&G.player)R.fxMissile(G.provinces[u.prov],t);}continue;}
  if(u.path.length||u.attacking!=null||u.org<0.35)continue;idle.push(u);}
 // 1) hold threatened border provinces (one defender each, more if enemy massing)
 const held=new Set();for(const u of units)if(!u.path.length&&threatened.some(t=>t.id===u.prov))held.add(u.prov);
 const free=[];
 for(const u of idle){const here=G.provinces[u.prov];
  if(threatened.some(t=>t.id===u.prov)){const enemyNear=here.neigh.reduce((s,n)=>s+pow(n,v=>atWar(G,c.tag,v.owner)),0);const mine=pow(u.prov,v=>v.owner===c.tag);if(mine<enemyNear*0.9||(bp.get(u.prov)||[]).filter(v=>v.owner===c.tag).length<=1){continue;}}
  free.push(u);}
 for(const t of threatened){if(held.has(t.id))continue;let best=null,bd=1e9;for(const u of free){const d=U.dist(G.provinces[u.prov],t);if(d<bd){bd=d;best=u;}}if(best&&bd<1500){orderMove(G,best,t.id);free.splice(free.indexOf(best),1);held.add(t.id);}}
 // 2) attack weak points
 for(const u of free){const here=G.provinces[u.prov];let best=null,bs=-1e9;
  for(const t of targets){const d=U.dist(here,t);if(d>2500)continue;const def=pow(t.id,v=>atWar(G,c.tag,v.owner));const myP=u.str*SIM.unitPower(G,u)+pow(t.id,v=>v.owner===c.tag);const ratio=myP/(def+1);const sc=-d/300+Math.min(ratio,3)*2+(t.isCapital?2:0)+(def===0?3:0);if(ratio<0.6)continue;if(sc>bs){bs=sc;best=t;}}
  if(best)orderMove(G,u,best.id);}
}
AI.warOrders=warOrders;

AI.monthly=function(G){
 const D=DIFFICULTIES[G.difficulty];
 for(const t in G.countries){const c=G.countries[t];if(!c.alive||t===G.player)continue;
  aiBudget(G,c);aiRecruit(G,c,D);aiDiplomacy(G,c,D);
  if(G.difficulty===3)aiRealism(G,c);
  if(Math.random()<0.1)c.research.cur=U.pick(Object.keys(TECHS));
  if(c.puppetOf&&G.countries[c.puppetOf]){for(const w of warsOf(G,c.puppetOf)){if(!w.att.includes(t)&&!w.def.includes(t))joinWar(G,w,t,w.att.includes(c.puppetOf)?'att':'def');}}
 }
 // peace offers to player
 for(const w of G.wars){if(!w.att.includes(G.player)&&!w.def.includes(G.player))continue;const side=w.att.includes(G.player)?'def':'att';const sc=warScore(G,w,side);const lead=G.countries[(side==='att'?w.att:w.def)[0]];
  if(lead&&sc<-35&&Math.random()<0.15&&!w.aiOffered){w.aiOffered=true;if(window.UI)UI.event({title:'Peace Offer',icon:'🕊',text:`${lead.name} seeks to end the ${w.name} and offers white peace.`,options:[{t:'Accept white peace',f:()=>makePeace(G,w,'att',{white:true})},{t:'Refuse — fight on!'}]});}}
};

function aiBudget(G,c){const war=warsOf(G,c.tag).length;const tgt=war?Math.min(0.12,0.05+c.warSupport/1000):(GOVS[c.gov].dem?0.02:0.035);c.budget.mil=U.lerp(c.budget.mil,c.isNSA?0.3:tgt,0.2);
 if(c.treasury<c.gdp*0.01&&c.debt/c.gdp>1){c.budget.welfare=Math.max(0.03,c.budget.welfare*0.95);c.taxRate=Math.min(0.45,c.taxRate+0.005);}
 if(c.stability<35)c.budget.welfare=Math.min(0.15,c.budget.welfare+0.003);}

function aiRecruit(G,c,D){
 const mine=G.units.filter(u=>u.owner===c.tag).length;const war=warsOf(G,c.tag).length;
 const target=Math.max(2,Math.round((c.gdp*c.budget.mil)/(ERA_MULT[Math.min(9,Math.floor(avgTech(c)))]*1.2)*D.prod))+(war?6:0);
 if(mine+c.recruitQueue.length>=Math.min(target,90))return;
 const types=['inf','inf','mec','arm','art'];if(c.era>=5&&!c.isNSA)types.push('air');if(c.isNSA)types.splice(2,3,'inf','spc');
 const type=U.pick(types);const cost=UNIT_TYPES[type].cost*ERA_MULT[Math.min(9,Math.floor(avgTech(c)))]*(c.isNSA?0.15:1);
 if(c.treasury<cost||c.manpower<UNIT_TYPES[type].mp)return;
 const own=c._prov||[];if(!own.length)return;
 let prov=c.capital;if(war){const front=own.map(i=>G.provinces[i]).filter(p=>p.neigh.some(n=>{const q=G.provinces[n];return q&&atWar(G,c.tag,q.ctrl);}));if(front.length)prov=U.pick(front).id;}
 c.treasury-=cost;c.manpower-=UNIT_TYPES[type].mp;c.recruitQueue.push({type,prov,left:UNIT_TYPES[type].build});
}

function aiDiplomacy(G,c,D){
 if(c.isNSA)return;
 // wars of opportunity
 if(warsOf(G,c.tag).length>=2)return;
 const p=D.warP*(0.5+c.aiPersonality.aggr*2)*(c.leader.traits.includes('warmonger')?2:1)*(c.stability<30?0.3:1);
 if(Math.random()>p)return;
 const neigh=new Set();for(const id of c._prov||[]){for(const n of G.provinces[id].neigh){const q=G.provinces[n];if(q&&q.owner&&q.owner!==c.tag)neigh.add(q.owner);}}
 const cands=[...neigh].map(t=>G.countries[t]).filter(o=>o&&o.alive&&!atWar(G,c.tag,o.tag)&&!c.allies.includes(o.tag)&&o.puppetOf!==c.tag&&c.puppetOf!==o.tag);
 let best=null,bs=0;for(const o of cands){if(o.tag===G.player&&!D.targetsPlayer)continue;
  const rel=c.relations[o.tag]||0;const ratio=(c.str+1)/(o.str+1+o.allies.reduce((s,a)=>s+((G.countries[a]&&G.countries[a].str)||0)*0.5,0));
  let s=(ratio-1.4)*30-rel*0.3+(o.tag===G.player&&G.difficulty===2?40:0)-(o.nukes>0&&G.difficulty>=1?120:0);
  if(G.difficulty===3&&rel>-120)s-=80;
  if(s>bs){bs=s;best=o;}}
 if(best&&bs>20&&Math.random()<0.5){startWar(G,c.tag,best.tag);}
 // alliances / sanctions
 if(Math.random()<0.05){const fr=Object.keys(c.relations).filter(t=>c.relations[t]>150&&G.countries[t]&&G.countries[t].alive&&!c.allies.includes(t)&&t!==G.player);if(fr.length){const t=U.pick(fr);c.allies.push(t);G.countries[t].allies.push(c.tag);news(G,`🤝 ${c.name} and ${G.countries[t].name} sign a defensive alliance.`,'diplo');}}
}

function aiRealism(G,c){
 // coalition against aggressive expansion
 for(const t in G.countries){const o=G.countries[t];if(!o.alive||t===c.tag)continue;if((o.ae||0)>40&&GOVS[c.gov].dem&&!c.sanctions.includes(t)&&!c.allies.includes(t)){c.sanctions.push(t);c.relations[t]=(c.relations[t]||0)-30;if(t===G.player&&window.UI)UI.toast(`${c.name} imposes sanctions on you`,'bad');}}
 // nuclear use when facing annihilation
 for(const w of warsOf(G,c.tag)){const side=w.att.includes(c.tag)?'att':'def';const sc=warScore(G,w,side);
  if(sc<-60&&c.nukes>0&&(c.mods.nukeWill||0)>-40&&Math.random()<0.08){const foes=side==='att'?w.def:w.att;const f=G.countries[foes[0]];if(f&&f._prov&&f._prov.length){const front=G.provinces.filter(p=>p&&p.owner===c.tag&&foes.includes(p.ctrl));const tgt=front.length?U.pick(front):G.provinces[f._prov[0]];launchNuke(G,c.tag,tgt.id,1);}}}
}
