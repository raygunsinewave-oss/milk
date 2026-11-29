'use strict';
// ======================= LEFT-SIDE PANELS =======================
const PANELS={};window.PANELS=PANELS;
const ME=()=>G.countries[G.player];
const tgtC=()=>{const t=UI.panelTarget&&G.countries[UI.panelTarget];return t&&t.alive?t:ME();};
const kv=(k,v,cls)=>`<div class="kv"><span>${k}</span><b class="${cls||''}">${v}</b></div>`;
const bar=(v,cls)=>`<div class="bar ${cls||''}"><div style="width:${U.clamp(v,0,100)}%"></div></div>`;
const btn=(act,label,tip,cls,extra)=>`<button class="btn sm ${cls||''}" data-act="${act}" ${extra||''} ${tip?`data-tip="${U.esc(tip)}"`:''}>${label}</button>`;
const sel=(id,opts,cur)=>`<select id="${id}">${opts.map(o=>`<option value="${o[0]}" ${o[0]===cur?'selected':''}>${U.esc(o[1])}</option>`).join('')}</select>`;
const countryOpts=(excl)=>Object.values(G.countries).filter(c=>c.alive&&c.tag!==excl).sort((a,b)=>a.name.localeCompare(b.name)).map(c=>[c.tag,c.name]);

// ---------------- Government ----------------
PANELS.gov=()=>{const c=tgtC();const mine=c.tag===G.player;const g=GOVS[c.gov];
 let h=UI.ph(mine?'Government':'Government · '+U.esc(c.name));
 h+=`<div class="sec"><div class="row">${flagImg(c,'flagbig')}<div><div style="font-family:var(--serif);font-size:18px;color:var(--gold2)">${U.esc(c.name)}</div><div>${g.name}</div><div class="dim">${c.isNSA?U.esc(c.nsaType||'')+' · '+U.esc(c.ideologyName||''):c.blocs.map(b=>`<span class="tag">${b}</span>`).join('')}</div>${c.puppetOf?`<div class="warn">Puppet of ${U.esc(G.countries[c.puppetOf].name)}</div>`:''}</div></div></div>`;
 h+=`<div class="sec"><h3>Head of State</h3><div class="row">${portraitOf(c,null,80)}<div><div class="dim">${U.esc(c.leader.title)}</div><b style="font-size:15px">${U.esc(c.leader.name)}</b>${c.leader.real?'':' <span class="gen" data-tip="Generated / custom character">†</span>'}<div class="dim">Age ${c.leader.age} · Health ${Math.round(c.leader.health)}</div><div>${c.leader.traits.map(t=>TRAITS[t]?`<span class="trait" data-tip="<b>${TRAITS[t].n}</b><br>${TRAITS[t].d}">${TRAITS[t].i} ${TRAITS[t].n}</span>`:'').join('')}</div></div></div>
  ${c.headOfGov?`<div class="row" style="margin-top:8px">${portraitOf(c,c.headOfGov,54)}<div><div class="dim">${U.esc(c.headOfGov.title)}</div><b>${U.esc(c.headOfGov.name)}</b></div></div>`:''}</div>`;
 h+=`<div class="sec"><h3>Cabinet & Officials</h3>${c.officials.map((o,i)=>`<div class="official"><div class="portrait">${renderPortrait(o.portrait,flagColors(c),38)}</div><div class="sp"><small>${U.esc(o.title)}</small><b>${U.esc(o.name)}</b>${o.real?'':' <span class="gen" data-tip="Generated official — real office-holder not in database">†</span>'}<small>Skill ${o.skill} · Loyalty ${o.loyalty}%</small></div>${mine?btn('fireOfficial','Replace','Dismiss and appoint a new official','',`data-i="${i}"`):''}</div>`).join('')}</div>`;
 h+=`<div class="sec"><h3>State of the Nation</h3><div class="grid2">${kv('Stability',Math.round(c.stability)+'%')}${kv('Approval',Math.round(c.approval)+'%')}${kv('Legitimacy',Math.round(c.legitimacy)+'%')}${kv('Corruption',Math.round(c.corruption)+'%')}${kv('War support',Math.round(c.warSupport)+'%')}${kv('Protest level',Math.round(c.protest||0)+'%',c.protest>40?'neg':'')}</div></div>`;
 if(c.parties&&c.parties.length)h+=`<div class="sec"><h3>Political Parties</h3>${c.parties.map(p=>`<div class="hbar"><span>${p.ruling?'★ ':''}${U.esc(p.n)}</span>${bar(p.s*100,'b')}<b>${Math.round(p.s*100)}%</b></div>`).join('')}${c.nextElection?`<p class="dim">Next election: ${MONTHS[c.nextElection.m]} ${c.nextElection.y}</p>`:'<p class="dim">No scheduled elections.</p>'}</div>`;
 if(mine){h+=`<div class="sec"><h3>Reform the State</h3><div class="row wrap">${Object.entries(GOVS).filter(([k])=>!['TERR','NSA','ANAR'].includes(k)&&k!==c.gov).map(([k,v])=>btn('reform',v.name,`Change government. Stability −20, legitimacy −25. Laws are reset to fit the new system.`,'',`data-g="${k}"`)).join('')}</div>
  <div class="row wrap" style="margin-top:8px">${btn('earlyElection','Call early election')}${btn('renameCountry','Rename nation')}${btn('recolor','Change map colour')}${btn('moveCapital','Move capital')}${c.puppetOf?btn('independence','Declare independence','War with overlord','red'):''}${btn('purge','Purge disloyal officials','+loyalty, −legitimacy')}</div></div>`;}
 return h;};

// ---------------- Leader ----------------
PANELS.leader=()=>{const c=ME();const L=c.leader;let h=UI.ph('Leader');
 h+=`<div class="sec" style="text-align:center"><div style="display:inline-block">${portraitOf(c,null,170)}</div><div style="font-family:var(--serif);font-size:20px;color:var(--gold2);margin-top:6px">${U.esc(L.title)} ${U.esc(L.name)}</div><div class="dim">${L.age} years · ${L.female?'Female':'Male'}${L.religion?' · '+U.esc(L.religion):''}${L.background?' · '+U.esc(L.background):''}</div>${L.motto?`<div style="font-style:italic;margin-top:4px">“${U.esc(L.motto)}”</div>`:''}<div style="margin-top:8px">${btn('editLeader','✎ Edit / redesign leader','','gold')} ${btn('newLeader','Replace leader','Install a brand new leader of your design')}</div></div>`;
 h+=`<div class="sec"><h3>Traits</h3>${L.traits.map(t=>TRAITS[t]?`<span class="trait" data-tip="${TRAITS[t].d}<br>${Object.entries(TRAITS[t].m).map(([a,b])=>a+' '+(b>0?'+':'')+b).join(', ')}">${TRAITS[t].i} ${TRAITS[t].n}</span>`:'').join('')}</div>`;
 h+=`<div class="sec"><h3>Skills</h3>${Object.entries(L.skills).map(([k,v])=>`<div class="hbar"><span style="text-transform:capitalize">${k}</span>${bar(v*5)}<b>${v}</b></div>`).join('')}</div>`;
 h+=`<div class="sec"><h3>Attributes</h3><div class="grid2">${kv('Health',Math.round(L.health))}${kv('Charisma',Math.round(L.charisma))}${kv('Economic view',L.ideology.econ<-20?'Left':L.ideology.econ>20?'Right':'Centre')}${kv('Social view',L.ideology.soc<-20?'Liberal':L.ideology.soc>20?'Authoritarian':'Moderate')}${kv('Education',L.education||'—')}${kv('Ethnicity',L.ethnicity||'—')}</div></div>`;
 const m=c.mods||{};h+=`<div class="sec"><h3>National effects of leader & system</h3><div class="grid2">${['stability','approval','growth','research','combat','manpower','corruption','legitimacy'].map(k=>kv(k,(m[k]>0?'+':'')+(Math.abs(m[k])<1?(m[k]*100).toFixed(1)+'%':Math.round(m[k])),m[k]>=0?'pos':'neg')).join('')}</div></div>`;
 return h;};

// ---------------- Economy ----------------
PANELS.economy=()=>{const c=ME();const b=c.budget;let h=UI.ph('Economy & Budget');
 h+=`<div class="sec grid2">${kv('GDP',U.money(c.gdp))}${kv('Growth',(c.gdpGrowth*100).toFixed(2)+'%',c.gdpGrowth>=0?'pos':'neg')}${kv('GDP / capita','$'+U.fmt(c.gdp/c.pop*1000,1))}${kv('Treasury',U.money(c.treasury))}${kv('National debt',U.money(c.debt)+' ('+Math.round(c.debt/c.gdp*100)+'%)',c.debt/c.gdp>1?'neg':'')}${kv('Inflation',(c.inflation*100).toFixed(1)+'%',c.inflation>0.08?'neg':'')}${kv('Unemployment',(c.unemployment*100).toFixed(1)+'%',c.unemployment>0.1?'neg':'')}${kv('Credit rating',c.debt/c.gdp<0.6?'AAA':c.debt/c.gdp<1?'AA':c.debt/c.gdp<1.5?'BBB':c.debt/c.gdp<2.2?'B':'CCC (junk)')}</div>`;
 h+=`<div class="sec"><h3>Monthly Budget</h3>${kv('Revenue',U.money(c.lastRevenue||0),'pos')}${kv('Spending',U.money(c.lastSpend||0),'neg')}${kv('Military upkeep',U.money(c.lastUpkeep||0))}${kv('Balance',U.money((c.lastRevenue||0)-(c.lastSpend||0)),(c.lastRevenue||0)>=(c.lastSpend||0)?'pos':'neg')}</div>`;
 h+=`<div class="sec"><h3>Taxation</h3><div class="hbar" style="grid-template-columns:120px 1fr 50px"><span>Tax rate</span><input type="range" min="2" max="75" value="${Math.round(c.taxRate*100)}" data-slider="tax"><b>${Math.round(c.taxRate*100)}%</b></div><p class="hint">Higher taxes raise revenue but lower growth and middle-class approval.</p></div>`;
 h+=`<div class="sec"><h3>Spending (% of GDP)</h3>${[['mil','🎖 Military','Funds upkeep, readiness and military factory output'],['welfare','🤝 Welfare & pensions','Raises stability, worker & pensioner approval'],['health','⚕ Healthcare','Population growth, pensioner approval'],['edu','🎓 Education','Long-term growth and research'],['infra','🛣 Infrastructure','Economic growth'],['research','🔬 Research & Development','Tech speed'],['intel','🕵 Intelligence','Spy operations, counter-intelligence, lower corruption']].map(([k,n,t])=>`<div class="hbar" style="grid-template-columns:150px 1fr 50px" data-tip="${t}"><span>${n}</span><input type="range" min="0" max="${k==='mil'?300:200}" value="${Math.round(b[k]*1000)}" data-slider="b_${k}"><b>${(b[k]*100).toFixed(1)}%</b></div>`).join('')}<p class="hint">Total spending: ${(Object.values(b).reduce((a,x)=>a+x,0)*100).toFixed(1)}% of GDP vs revenue ≈ ${(c.taxRate*100*(1-c.corruption/250)).toFixed(1)}%</p></div>`;
 h+=`<div class="sec"><h3>Fiscal Actions</h3><div class="row wrap">${btn('loan','🏦 IMF loan (+5% GDP)','Adds 5% of GDP to treasury and debt. −legitimacy')}${btn('payDebt','Pay down debt','Use 50% of treasury to repay debt')}${btn('print','🖨 Print money','+3% GDP cash, +inflation')}${btn('stimulus','Stimulus package','−2% GDP, +growth, +approval')}${btn('austerity','Austerity','Cut welfare, +treasury, −approval')}${btn('bonds','Issue war bonds','+treasury, +war support (at war only)')}</div></div>`;
 return h;};

// ---------------- Industry & Corporations ----------------
PANELS.industry=()=>{const c=ME();const pc=c.gdp/c.pop;let h=UI.ph('Industry & Corporations');
 const ag=U.clamp(0.5-Math.log10(1+pc)*0.18,0.01,0.55),ind=U.clamp(0.22+(c.tech.industry||0)*0.01,0.15,0.4),svc=1-ag-ind;
 const corps=G.corps.filter(x=>x.owner===c.tag).sort((a,b)=>b.rev-a.rev);const sect={};corps.forEach(x=>sect[x.sector]=(sect[x.sector]||0)+x.rev);
 h+=`<div class="sec"><h3>Economic Structure</h3>${[['🌾 Agriculture',ag],['🏭 Industry & Manufacturing',ind*0.6],['⛽ Energy & Mining',ind*0.4],['🏦 Services & Finance',svc*0.7],['💻 Technology',svc*0.3]].map(([n,v])=>`<div class="hbar"><span>${n}</span>${bar(v*100)}<b>${Math.round(v*100)}%</b></div>`).join('')}</div>`;
 h+=`<div class="sec grid2">${kv('Civilian factories',c.civFactories)}${kv('Military factories',c.milFactories)}${kv('Industry tech',(c.tech.industry||0).toFixed(1))}${kv('Production bonus','+'+Math.round(((c.mods&&c.mods.milProd)||0)*100)+'%')}</div><div class="sec row wrap">${btn('buildFactories','Build 5 civ. factories (capital)','Spread across provinces')}${btn('buildMil','Build 5 mil. factories')}${btn('industrialize','National industrialization drive','Big investment: +industry tech')}</div>`;
 h+=`<div class="sec"><h3>National Corporations (${corps.length})</h3>${corps.length?`<table class="tb"><tr><th>Company</th><th>Sector</th><th>Revenue</th><th></th></tr>${corps.map(x=>`<tr><td><b>${U.esc(x.name)}</b>${x.state?' <span class="tag">STATE</span>':''}${x.contract?' <span class="tag ally">CONTRACT</span>':''}${x.subsidy?' <span class="tag">SUBSIDIZED</span>':''}</td><td>${x.sector}</td><td>${U.money(x.rev)}</td><td style="white-space:nowrap">${btn('corp',x.subsidy?'Unsub.':'Subsidize','',' ',`data-c="${x.id}" data-op="sub"`)}${btn('corp',x.state?'Privatize':'Nationalize','',' ',`data-c="${x.id}" data-op="nat"`)}${x.sector==='defense'||x.sector==='aero'||x.sector==='shipping'?btn('corp',x.contract?'End contract':'Defense contract','Faster unit production, costs money monthly',' ',`data-c="${x.id}" data-op="con"`):''}${btn('corp','Break up','Antitrust: one-time revenue drop, +approval',' ',`data-c="${x.id}" data-op="break"`)}</td></tr>`).join('')}</table>`:'<p class="dim">No major corporations headquartered in your territory.</p>'}</div>`;
 const glob=G.corps.slice().sort((a,b)=>b.rev-a.rev).slice(0,20);h+=`<div class="sec"><h3>World's Largest Corporations</h3><table class="tb">${glob.map((x,i)=>`<tr><td>${i+1}</td><td>${U.esc(x.name)}</td><td>${flagImg(G.countries[x.owner])}</td><td>${U.money(x.rev)}</td></tr>`).join('')}</table></div>`;
 return h;};

// ---------------- Laws ----------------
PANELS.laws=()=>{const c=ME();let h=UI.ph('Laws & Policies');const cats={};for(const k in LAWS)(cats[LAWS[k].cat]=cats[LAWS[k].cat]||[]).push(k);
 for(const cat in cats){h+=`<div class="sec lawCat"><h3>${cat}</h3>${cats[cat].map(k=>{const L=LAWS[k];return`<div class="lawRow"><div class="lbl">${L.n}</div><div class="opts">${L.opts.map(o=>`<span class="opt ${c.laws[k]===o.k?'on':''}" data-act="law" data-l="${k}" data-o="${o.k}" data-tip="<b>${o.n}</b><br>${Object.entries(o.m).map(([a,b])=>a+' '+(b>0?'+':'')+(Math.abs(b)<1?(b*100).toFixed(1)+'%':b)).join('<br>')||'No modifiers'}">${o.n}</span>`).join('')}</div></div>`;}).join('')}</div>`;}
 h+=`<div class="sec"><p class="hint">Changing a law costs a little stability (−2) and takes effect next month. Authoritarian governments face less resistance.</p></div>`;
 return h;};

// ---------------- Military ----------------
PANELS.military=()=>{const c=ME();const units=G.units.filter(u=>u.owner===G.player);const by={};units.forEach(u=>{by[u.type]=(by[u.type]||0)+1;});let h=UI.ph('Military');
 h+=`<div class="sec grid2">${kv('Divisions / fleets / wings',units.length)}${kv('Total troops',U.fmt(units.reduce((a,u)=>a+u.str,0)*1000,1))}${kv('Manpower pool',U.fmt(c.manpower*1000,1))}${kv('Military strength',U.fmt(c.str||0,1))}${kv('Military budget',(c.budget.mil*100).toFixed(1)+'% GDP')}${kv('Era',ERA_INFO[Math.min(9,Math.floor(avgTech(c)))].name)}${kv('Casualties (total)',U.fmt((c.casualties||0)*1000,1))}${kv('War exhaustion',Math.round(c.warExhaustion||0)+'%')}</div>`;
 h+=`<div class="sec"><h3>Order of Battle</h3>${Object.keys(UNIT_TYPES).map(t=>`<span class="pill">${{inf:'🪖',mec:'🚙',arm:'🛡',art:'💥',spc:'🎯',air:'✈',nav:'⚓',mis:'🚀'}[t]} ${eraUnitName(c,t)}: <b>${by[t]||0}</b></span>`).join('')}</div>`;
 h+=`<div class="sec"><h3>Recruit at Capital</h3><div class="row wrap">${c.capital?recruitButtons(c.capital):''}</div><p class="hint">Or select any of your provinces to recruit there. Right-click to move selected units. Shift+drag to box-select.</p></div>`;
 h+=`<div class="sec"><h3>Production Queue</h3>${c.recruitQueue.length?c.recruitQueue.map((q,i)=>`<div class="row">${eraUnitName(c,q.type)} <span class="dim">in ${U.esc(G.provinces[q.prov].name)}</span><span class="sp"></span>${Math.ceil(q.left)} days ${btn('cancelQ','✕','','',`data-i="${i}"`)}</div>`).join(''):'<span class="dim">Empty</span>'}</div>`;
 h+=`<div class="sec"><h3>Command</h3><div class="row wrap">${btn('autoArmy',G.automatePlayer?'✔ AI controls my armies':'Let AI command my armies','Frontline automation',G.automatePlayer?'on':'')}${btn('mobilize','General mobilization','Conscription & war economy, +war support')}${btn('demobilize','Demobilize','Peace-time laws')}${btn('selectAll','Select all land units')}${btn('reinforce','Emergency reinforcements','Refill all units to full strength (costs manpower & money)')}</div></div>`;
 h+=`<div class="sec"><h3>Units</h3><table class="tb"><tr><th>Unit</th><th>Location</th><th>Str</th><th>Org</th></tr>${units.slice(0,120).map(u=>`<tr data-act="gotoUnit" data-u="${u.id}" style="cursor:pointer"><td>${U.esc(u.name)}</td><td>${U.esc(G.provinces[u.prov].name)}</td><td>${u.str.toFixed(1)}k</td><td>${Math.round(u.org*100)}%</td></tr>`).join('')}</table></div>`;
 return h;};

// ---------------- Nuclear ----------------
PANELS.nuclear=()=>{const c=ME();const powers=Object.values(G.countries).filter(x=>x.alive&&x.nukes>0).sort((a,b)=>b.nukes-a.nukes);let h=UI.ph('☢ Nuclear Command');
 const nt=c.tech.nuclear||0;
 h+=`<div class="sec grid2">${kv('Warheads',G.cheats&&G.cheats.infiniteNukes?'∞':U.fmt(c.nukes,0),'neg')}${kv('Nuclear tech',nt.toFixed(1)+(nt<3?' (no weapons)':''))}${kv('Missile tech',(c.tech.missiles||0).toFixed(1))}${kv('Missile defense',Math.round((c.missileDefense||0)*100)+'%')}${kv('Program',c.nukeProgram>=100?'Operational':c.nukeProgram>0?Math.round(c.nukeProgram)+'%':'None')}${kv('Doctrine',LAWS.nuclear.opts.find(o=>o.k===c.laws.nuclear).n)}</div>`;
 h+=`<div class="sec"><h3>DEFCON</h3><div class="row">${[5,4,3,2,1].map(d=>`<button class="btn ${c.defcon===d?'on':''} ${d<=2?'red':''}" data-act="defcon" data-d="${d}" style="flex:1">${d}</button>`).join('')}</div><p class="hint">Lower DEFCON raises war support and readiness but alarms rivals.</p></div>`;
 h+=`<div class="sec"><h3>Arsenal</h3><div class="row wrap">${c.nukeProgram>=100||c.nukes>0?btn('buildNukes','Build 10 warheads',`Cost ${U.money(buildNukeCost(c)*10)}`):btn('startProgram','Start nuclear program','Takes years; rivals will sanction you','red')}${btn('nukeTarget','☢ Target a province','Click a province to strike','red')}${btn('nukeCountry','☢ Full strike on a country','Hit its 6 largest cities','red')}</div>
  <div class="row" style="margin-top:6px">${sel('nukeTgt',countryOpts(G.player),UI.nukeTgt)}</div></div>`;
 h+=`<div class="sec"><h3>Global Nuclear Situation</h3>${kv('Detonations this game',G.nukesDetonated||0,(G.nukesDetonated||0)>0?'neg':'')}${kv('Estimated deaths',U.fmt((G.nukeDeaths||0)*1e6,1),'neg')}<div class="hbar"><span>Nuclear winter</span>${bar((G.nuclearWinter||0)*100,'r')}<b>${Math.round((G.nuclearWinter||0)*100)}%</b></div><p class="hint">More than ~60 detonations begin to cool the planet: crop failures and global recession.</p></div>`;
 h+=`<div class="sec"><h3>Nuclear Powers</h3><table class="tb">${powers.map(p=>`<tr><td>${flagImg(p)}</td><td>${U.esc(p.name)}</td><td>${U.fmt(p.nukes,0)}</td><td class="dim">DEFCON ${p.defcon}</td></tr>`).join('')}</table></div>`;
 return h;};
function buildNukeCost(c){return 0.8*ERA_MULT[Math.min(9,Math.floor(avgTech(c)))];}

// ---------------- Diplomacy ----------------
PANELS.diplomacy=()=>{const me=ME();const t=UI.panelTarget&&UI.panelTarget!==G.player&&G.countries[UI.panelTarget]?G.countries[UI.panelTarget]:null;let h=UI.ph('Diplomacy');
 h+=`<div class="sec"><div class="row">${sel('dipTgt',[['','— Select a nation —'],...countryOpts(G.player)],t?t.tag:'')}</div></div>`;
 if(t){const r=Math.round(me.relations[t.tag]||0);const w=atWar(G,G.player,t.tag);const op=Math.round(t.relations[G.player]||0);
  h+=`<div class="sec"><div class="row">${flagImg(t,'flagbig')}${portraitOf(t,null,56)}<div><b style="font-size:15px">${U.esc(t.name)}</b><div class="dim">${U.esc(t.leader.title)} ${U.esc(t.leader.name)}</div><div>${GOVS[t.gov].name}</div></div></div>
  <div class="grid2" style="margin-top:8px">${kv('Our relations',r,r>=0?'pos':'neg')}${kv('Their opinion of us',op,op>=0?'pos':'neg')}${kv('Strength ratio',((me.str+1)/(t.str+1)).toFixed(2))}${kv('Nukes',t.nukes||0)}${kv('Allies',t.allies.length)}${kv('Status',w?'AT WAR':me.allies.includes(t.tag)?'Allied':t.puppetOf===G.player?'Our puppet':'Neutral',w?'neg':'')}</div><div>${t.allies.map(a=>G.countries[a]?`<span class="tag ally">${U.esc(G.countries[a].name)}</span>`:'').join('')}</div></div>`;
  const A=[['improve','🤝 Improve relations','+15 relations, costs money'],['insult','😠 Insult','−40 relations'],['aid','💵 Send aid (1% GDP)','+25 relations'],['trade','📦 Trade agreement','+growth for both (needs relations > 25)'],['alliance',me.allies.includes(t.tag)?'💔 Break alliance':'🛡 Propose alliance','Needs relations > 100'],['nap','📜 Non-aggression pact',''],['access','🚪 Request military access',''],['guarantee','🔰 Guarantee independence','Join if they are attacked'],['sanction',me.sanctions.includes(t.tag)?'Lift sanctions':'🚫 Impose sanctions','Hurts their growth, relations −50'],['embargo','⛔ Total embargo',''],['demand','🗺 Demand territory','Weak nations may cede border provinces'],['buyProv','💰 Offer to buy a border province',''],['puppet','🎭 Demand vassalization','Very weak nations only'],['union','👑 Propose political union','Annex peacefully — requires very high relations & much larger size'],['callAlly','📯 Call to arms','Ask ally to join your wars'],['proxy','🔫 Fund insurgency','Spawn rebels against them, −relations'],['peaceTalk','🕊 Negotiate peace','(if at war)']];
  h+=`<div class="sec"><h3>Actions</h3><div class="grid2">${A.map(a=>btn('dip',a[1],a[2],a[0]==='insult'||a[0]==='sanction'||a[0]==='proxy'?'red':'',`data-a="${a[0]}"`)).join('')}${w?'':btn('declare','⚔ DECLARE WAR','','red')}${(me.nukes>0||(G.cheats&&G.cheats.infiniteNukes))?btn('nukeCountryT','☢ Nuclear strike','','red'):''}</div></div>`;}
 h+=`<div class="sec"><h3>Our Alliances</h3>${me.allies.length?me.allies.map(a=>G.countries[a]?`<div class="row" style="margin:2px">${flagImg(G.countries[a])} ${U.esc(G.countries[a].name)}</div>`:'').join(''):'<span class="dim">None</span>'}</div>`;
 h+=`<div class="sec"><h3>Sanctions we impose</h3>${me.sanctions.length?me.sanctions.map(a=>G.countries[a]?`<span class="tag war">${U.esc(G.countries[a].name)}</span>`:'').join(''):'<span class="dim">None</span>'}<h3 style="margin-top:8px">Sanctioning us</h3>${Object.values(G.countries).filter(x=>x.alive&&x.sanctions.includes(G.player)).map(x=>`<span class="tag war">${U.esc(x.name)}</span>`).join('')||'<span class="dim">Nobody</span>'}</div>`;
 const rels=Object.entries(me.relations).filter(([k])=>G.countries[k]&&G.countries[k].alive).sort((a,b)=>b[1]-a[1]);
 h+=`<div class="sec"><h3>Relations</h3><table class="tb">${[...rels.slice(0,12),...rels.slice(-12)].map(([k,v])=>`<tr data-act="dipPick" data-t="${k}" style="cursor:pointer"><td>${flagImg(G.countries[k])}</td><td>${U.esc(G.countries[k].name)}</td><td class="${v>=0?'pos':'neg'}">${Math.round(v)}</td></tr>`).join('')}</table></div>`;
 return h;};

// ---------------- Research ----------------
PANELS.research=()=>{const c=ME();let h=UI.ph('Research & Technology');
 h+=`<div class="sec grid2">${kv('Research rate',U.fmt(c.researchRate||0,1)+' /month')}${kv('Current focus',TECHS[c.research.cur].n)}${kv('Era',ERA_INFO[Math.min(9,Math.floor(avgTech(c)))].name)}${kv('R&D budget',(c.budget.research*100).toFixed(2)+'% GDP')}</div><div class="sec"><p class="hint">45% of research goes to your focus; the rest is spread across all fields. Click a field to focus it.</p>`;
 for(const k in TECHS){const lv=c.tech[k]||0;const fl=Math.floor(lv);const nxt=Object.keys(TECH_UNLOCKS[k]||{}).map(Number).find(x=>x>lv);
  h+=`<div class="hbar" style="grid-template-columns:170px 1fr 50px;cursor:pointer" data-act="focus" data-k="${k}"><span>${c.research.cur===k?'⭐ ':''}${TECHS[k].i} ${TECHS[k].n}</span><div><div class="bar ${c.research.cur===k?'':'b'}"><div style="width:${(lv-fl)*100}%"></div></div><small class="dim">Level ${fl}${nxt?` → next: ${TECH_UNLOCKS[k][nxt]} @${nxt}`:''}</small></div><b>${lv.toFixed(2)}</b></div>`;}
 h+=`</div><div class="sec row wrap">${btn('rdBoost','Research crash program','−3% GDP, +0.5 level in focus')}${btn('stealTech','Steal technology (spies)','Pick target in Intelligence')}</div>`;
 return h;};

// ---------------- Intelligence ----------------
PANELS.intel=()=>{const c=ME();const t=UI.intelTgt&&G.countries[UI.intelTgt];let h=UI.ph('Intelligence Agency');
 const power=(c.budget.intel*1000+(c.leader.skills.intrigue||8))*(1+((c.mods&&c.mods.intel)||0));
 h+=`<div class="sec grid2">${kv('Agency strength',Math.round(power))}${kv('Intel budget',(c.budget.intel*100).toFixed(2)+'% GDP')}${kv('Counter-intelligence',Math.round(power*0.8))}${kv('Spymaster',(c.officials.find(o=>/intel|cia|spy/i.test(o.title))||{name:'—'}).name)}</div>`;
 h+=`<div class="sec"><div class="row">${sel('intelTgt',[['','— Select target —'],...countryOpts(G.player)],UI.intelTgt||'')}</div></div>`;
 if(t){const def=(t.budget.intel*1000+(t.leader.skills.intrigue||8))*0.8;const p=U.clamp(power/(power+def),0.05,0.95);
  const ops=[['steal','🔬 Steal technology','Gain progress in a tech they lead'],['sabotage','💣 Sabotage industry','Destroy factories'],['destab','📢 Fund opposition','−stability, +protests'],['election','🗳 Interfere in election','Shift their next election'],['coup','🪖 Sponsor a coup','Topple their government'],['propaganda','📺 Propaganda campaign','Improve their public opinion of you'],['cyber','💻 Cyberattack','−GDP'],['rebels','🔫 Arm separatists','Start a civil war if unstable'],['expose','🧾 Leak their secrets','−legitimacy & relations with others']];
  h+=`<div class="sec"><h3>Operations against ${U.esc(t.name)} — base success ${Math.round(p*100)}%</h3><div class="grid2">${ops.map(o=>btn('spy',o[1],o[2]+` · cost ${U.money(c.gdp*0.0006)}`,'',`data-o="${o[0]}"`)).join('')}</div><p class="hint">Failed operations may be exposed, damaging relations and legitimacy.</p></div>`;}
 h+=`<div class="sec"><h3>Armed Groups & Insurgencies (world)</h3>${[...(G.factions||[]).map(f=>`<div class="row" style="margin:3px 0"><span class="ccell" style="background:${f.color}"></span><b>${U.esc(f.name)}</b><span class="sp"></span><span class="dim">${U.esc(f.leader)} · ${U.esc(G.countries[f.host]?G.countries[f.host].name:'')}</span></div>`),...Object.values(G.countries).filter(x=>x.isNSA&&x.alive).map(x=>`<div class="row" style="margin:3px 0"><span class="ccell" style="background:${x.color}"></span><b>${U.esc(x.name)}</b><span class="sp"></span><span class="dim">${U.esc(x.leader.name)} · controls ${x._prov.length} prov.</span></div>`)].join('')||'<span class="dim">None</span>'}</div>`;
 return h;};

// ---------------- Citizens ----------------
PANELS.citizens=()=>{const c=ME();const grp=c.groups||citizenGroups(c);let h=UI.ph('Citizens & Society');
 const ages=[['0–14',c.era>=8?0.18:0.35],['15–29',0.24],['30–49',0.27],['50–64',c.era>=8?0.17:0.1],['65+',c.era>=8?0.14:0.04]];
 h+=`<div class="sec grid2">${kv('Population',U.fmt(c.pop*1e6,2))}${kv('Approval',Math.round(c.approval)+'%')}${kv('Protest level',Math.round(c.protest||0)+'%',c.protest>40?'neg':'')}${kv('Unemployment',(c.unemployment*100).toFixed(1)+'%')}${kv('Life expectancy',Math.round(30+(c.tech.medicine||0)*5+c.budget.health*100)+' yrs')}${kv('Literacy',Math.round(U.clamp(5+(c.tech.industry||0)*9+c.budget.edu*300,1,99))+'%')}</div>`;
 h+=`<div class="sec"><h3>Age Structure</h3><div class="chart">${ages.map(a=>`<div style="height:${a[1]*240}%" data-tip="${a[0]}: ${Math.round(a[1]*100)}%"></div>`).join('')}</div><div class="row" style="justify-content:space-around;font-size:10px" class="dim">${ages.map(a=>`<span>${a[0]}</span>`).join('')}</div></div>`;
 h+=`<div class="sec"><h3>Social Groups — approval of your government</h3>${grp.map(g=>`<div class="hbar" style="grid-template-columns:150px 1fr 40px" data-tip="${g.n}: ${Math.round(g.s*100)}% of population<br>Radicalism ${g.rad}%"><span>${g.n}</span>${bar(g.ap,g.ap<35?'r':g.ap>60?'g':'')}<b>${g.ap}%</b></div>`).join('')}</div>`;
 h+=`<div class="sec"><h3>Govern the People</h3><div class="grid2">${[['propaganda','📺 Propaganda campaign','+approval, costs money'],['rally','🎌 Patriotic rally','+war support'],['checks','💵 Stimulus checks','+approval, −1% GDP'],['holiday','🎉 National holiday','+approval, −growth briefly'],['crackdown','🚔 Crackdown on dissent','−protest, −legitimacy'],['curfew','🌙 Impose curfew','−protest, −approval'],['amnesty','🕊 Political amnesty','+legitimacy, −stability'],['census','📋 National census','Reveal exact statistics'],['healthDrive','💉 Vaccination drive','+health'],['eduDrive','📚 Literacy campaign','+education']].map(a=>btn('cit',a[1],a[2],'',`data-a="${a[0]}"`)).join('')}</div></div>`;
 h+=`<div class="sec"><h3>Citizen Mode</h3><p class="hint">Step down into the life of an ordinary citizen of ${U.esc(c.name)}. Vote, protest, start a business, join the army — or run for office and rise to lead the nation.</p>${btn('citizenMode','👤 Live as a citizen','','gold')}</div>`;
 return h;};

// ---------------- Culture ----------------
PANELS.culture=()=>{const c=tgtC();const reg=regionOfLonLat(G.provinces[c.capital]?G.provinces[c.capital].lon:0,G.provinces[c.capital]?G.provinces[c.capital].lat:0);const C=(CULTURE[c.tag]&&CULTURE[c.tag].trends)?CULTURE[c.tag]:Object.assign({},CULTURE_REGION[reg],{generic:true});
 let h=UI.ph('Culture & Perceptions');
 h+=`<div class="sec"><div class="row">${sel('cultTgt',countryOpts(),c.tag)}</div></div><div class="sec"><div class="row">${flagImg(c,'flagbig')}<div><b style="font-size:16px;font-family:var(--serif);color:var(--gold2)">${U.esc(c.name)}</b>${C.generic?'<div class="hint">Regional profile (detailed profile not yet written for this nation)</div>':''}</div></div></div>`;
 const list=(t,a,ic)=>`<div class="sec"><h3>${t}</h3>${(a||[]).map(x=>`<span class="pill">${ic} ${U.esc(x)}</span>`).join('')}</div>`;
 h+=list('Current Trends',C.trends,'📈')+list('Likes',C.likes,'❤')+list('Dislikes',C.dislikes,'👎');
 h+=`<div class="sec"><h3>Common Stereotypes <span class="dim" style="text-transform:none;letter-spacing:0">(outsiders' clichés — often inaccurate)</span></h3>${(C.cliches||[]).map(x=>`<span class="pill">💬 ${U.esc(x)}</span>`).join('')}</div>`;
 h+=`<div class="sec"><h3>How They Actually Behave</h3><p>${U.esc(C.behavior||'')}</p><p class="dim">In-game AI personality: aggression ${Math.round(c.aiPersonality.aggr*100)}%, government ${GOVS[c.gov].name}.</p></div>`;
 const pride=C.pride!==undefined?C.pride:Math.round(55+c.stability*0.3),rt=C.rightTrack!==undefined?C.rightTrack:Math.round(c.approval);
 h+=`<div class="sec"><h3>Citizens' View of Their Own Country</h3><div class="hbar"><span>National pride</span>${bar(pride,'g')}<b>${pride}%</b></div><div class="hbar"><span>"Right direction"</span>${bar(rt,'b')}<b>${rt}%</b></div><div class="hbar"><span>Gov. approval (live)</span>${bar(c.approval)}<b>${Math.round(c.approval)}%</b></div>${C.self?`<p>${U.esc(C.self)}</p>`:''}</div>`;
 // opinion of other countries: from data else from relations
 const views=Object.assign({},C.views||{});const rels=Object.entries(c.relations).filter(([k])=>G.countries[k]&&G.countries[k].alive&&!G.countries[k].isNSA).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,10);for(const [k,v] of rels)if(views[k]===undefined)views[k]=Math.round(U.clamp(50+v/4,2,98));
 h+=`<div class="sec"><h3>Citizens' Opinion of Other Countries</h3>${Object.entries(views).filter(([k])=>G.countries[k]).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="hbar" style="grid-template-columns:150px 1fr 40px"><span>${flagImg(G.countries[k])} ${U.esc(G.countries[k].name)}</span>${bar(v,v<35?'r':v>60?'g':'')}<b>${v}%</b></div>`).join('')}<p class="hint">Favourability estimates, survey-style; shift dynamically with in-game relations.</p></div>`;
 if(c.tag!==G.player){const v=Math.round(U.clamp(((C.views||{})[G.player]!==undefined?C.views[G.player]:50)+(c.relations[G.player]||0)/5,1,99));h+=`<div class="sec"><h3>What ${U.esc(c.name)} thinks of YOU</h3><div class="hbar"><span>Favourability</span>${bar(v,v<35?'r':'g')}<b>${v}%</b></div></div>`;}
 return h;};

// ---------------- Ledger ----------------
PANELS.ledger=()=>{const k=UI.ledgerSort||'gdp';const rows=Object.values(G.countries).filter(c=>c.alive&&!c.isNSA);const f={gdp:c=>c.gdp,pop:c=>c.pop,mil:c=>c.str||0,nukes:c=>c.nukes||0,stab:c=>c.stability,tech:c=>avgTech(c),area:c=>c._area||0,pc:c=>c.gdp/c.pop}[k];rows.sort((a,b)=>f(b)-f(a));
 let h=UI.ph('Ledger')+`<div class="sec"><table class="tb"><tr><th>#</th><th></th><th>Nation</th>${[['gdp','GDP'],['pc','Per cap.'],['pop','Pop.'],['mil','Military'],['nukes','☢'],['tech','Tech'],['stab','Stab.']].map(([kk,n])=>`<th data-act="ledger" data-k="${kk}" style="${k===kk?'color:#fff':''}">${n}</th>`).join('')}</tr>${rows.slice(0,80).map((c,i)=>`<tr data-act="dipPick" data-t="${c.tag}" style="cursor:pointer;${c.tag===G.player?'background:#2a2312':''}"><td>${i+1}</td><td>${flagImg(c)}</td><td>${U.esc(c.name)}</td><td>${U.money(c.gdp)}</td><td>$${U.fmt(c.gdp/c.pop*1000,0)}</td><td>${U.fmt(c.pop*1e6,0)}</td><td>${U.fmt(c.str||0,0)}</td><td>${c.nukes?U.fmt(c.nukes,0):''}</td><td>${avgTech(c).toFixed(1)}</td><td>${Math.round(c.stability)}</td></tr>`).join('')}</table></div>`;return h;};

// ---------------- News ----------------
PANELS.news=()=>{let h=UI.ph('News & Events');h+=`<div class="sec">${(G.news||[]).slice(0,120).map(n=>`<div style="padding:5px 0;border-bottom:1px solid #18202d;cursor:${n.prov?'pointer':'default'}" ${n.prov?`data-act="gotoProv" data-p="${n.prov}"`:''}><span class="dim" style="font-size:11px">${n.date}</span><br>${U.esc(n.text)}</div>`).join('')||'<span class="dim">Nothing yet.</span>'}</div>`;return h;};

// ---------------- Cheats ----------------
PANELS.cheats=()=>CHEATS.panel();

// ---------------- Settings ----------------
PANELS.settings=()=>{let h=UI.ph('Settings');
 h+=`<div class="sec"><h3>Graphics</h3><div class="grid2">${[['show3D','3D soldiers, tanks, jets & ships'],['showCities','City skylines & traffic'],['showLabels','Country & city names'],['dayNight','Day / night cycle']].map(([k,n])=>`<label><input type="checkbox" data-act="gfx" data-k="${k}" ${R[k]?'checked':''}> ${n}</label>`).join('')}</div></div>`;
 h+=`<div class="sec"><h3>Music</h3><div class="row">${['classical','custom','off'].map(m=>`<button class="btn sm ${AUDIO.mode===m?'on':''}" data-act="musMode" data-m="${m}">${{classical:'🎻 Classical score',custom:'🎧 My music',off:'🔇 Off'}[m]}</button>`).join('')}</div>
  <div class="hbar" style="grid-template-columns:90px 1fr 40px;margin-top:8px"><span>Music</span><input type="range" min="0" max="100" value="${Math.round(AUDIO.vol*100)}" data-slider="vol"><b>${Math.round(AUDIO.vol*100)}</b></div><div class="hbar" style="grid-template-columns:90px 1fr 40px"><span>Effects</span><input type="range" min="0" max="100" value="${Math.round(AUDIO.sfxVol*100)}" data-slider="sfx"><b>${Math.round(AUDIO.sfxVol*100)}</b></div>
  <div style="margin-top:6px">${btn('loadMusic','📁 Load my own music files…','Pick MP3/OGG/WAV/M4A files from your computer — any tracks you own, played locally')}</div>
  <h3 style="margin-top:10px">Classical repertoire</h3>${AUDIO.PIECES.map((p,i)=>`<div class="oItem" data-act="playPiece" data-i="${i}">▶ ${U.esc(p.title)} <span class="sp"></span><span class="tag">${p.mood}</span></div>`).join('')}${AUDIO.custom.length?`<h3 style="margin-top:10px">My music</h3>${AUDIO.custom.map((t,i)=>`<div class="oItem" data-act="playCustom" data-i="${i}">▶ ${U.esc(t.name)}</div>`).join('')}`:''}</div>`;
 h+=`<div class="sec"><h3>Save & Load</h3>${[1,2,3].map(s=>{const m=MAIN.slotMeta(s);return`<div class="row" style="margin:4px 0"><b>Slot ${s}</b><span class="dim sp">${m?U.esc(m):'empty'}</span>${btn('save','Save','','',`data-s="${s}"`)}${m?btn('load','Load','','',`data-s="${s}"`):''}</div>`;}).join('')}<div class="row" style="margin-top:6px">${btn('export','⬇ Export save file')}${btn('import','⬆ Import save file')}</div><label style="display:block;margin-top:6px"><input type="checkbox" data-act="autosave" ${MAIN.autosave?'checked':''}> Autosave every year</label></div>`;
 h+=`<div class="sec"><h3>Game</h3>${kv('Difficulty',DIFFICULTIES[G.difficulty].n)}${kv('Scenario',SCENARIOS.find(s=>s.id===G.scenario).name)}<div class="row wrap" style="margin-top:6px">${btn('difficulty','Change difficulty')}${btn('help','How to play')}${btn('toMenu','Exit to main menu','','red')}</div></div>`;
 return h;};

// ---------------- bindings ----------------
PANELS.bind=function(name,el){
 el.onclick=e=>{const a=e.target.closest('[data-act]');if(!a||a.tagName==='INPUT')return;ACT[a.dataset.act]&&ACT[a.dataset.act](a.dataset,a);};
 el.querySelectorAll('[data-slider]').forEach(s=>{s.onchange=()=>{SLIDE(s.dataset.slider,+s.value);UI.renderPanel();UI.updateTop();};s.oninput=()=>{const b=s.parentNode.querySelector('b');if(b)b.textContent=s.dataset.slider.startsWith('b_')?(s.value/10).toFixed(1)+'%':s.value+(s.dataset.slider==='tax'?'%':'');};});
 el.querySelectorAll('input[type=checkbox][data-act]').forEach(cb=>cb.onchange=()=>ACT[cb.dataset.act](cb.dataset,cb));
 const ds=$('dipTgt');if(ds)ds.onchange=()=>{UI.panelTarget=ds.value;UI.renderPanel();};
 const it=$('intelTgt');if(it)it.onchange=()=>{UI.intelTgt=it.value;UI.renderPanel();};
 const ct=$('cultTgt');if(ct)ct.onchange=()=>{UI.panelTarget=ct.value;UI.renderPanel();};
 const nt=$('nukeTgt');if(nt)nt.onchange=()=>{UI.nukeTgt=nt.value;};
 if(name==='cheats')CHEATS.bind(el);
};
function SLIDE(k,v){const c=ME();if(k==='tax')c.taxRate=v/100;else if(k.startsWith('b_'))c.budget[k.slice(2)]=v/1000;else if(k==='vol')AUDIO.setVol(v/100);else if(k==='sfx')AUDIO.setSfx(v/100);}
const cost=(c,f)=>{const x=c.gdp*f;if(G.cheats&&G.cheats.infiniteMoney)return true;if(c.treasury<x){UI.toast(`Not enough money (need ${U.money(x)})`,'bad');return false;}c.treasury-=x;return true;};
const ACT={
 fireOfficial:d=>{const c=ME();const o=c.officials[+d.i];const cands=[0,1,2].map(()=>({title:o.title,name:genName(c.tag,G.era),real:false}));cands.forEach(x=>{const r=U.seeded(U.hash(x.name));x.skill=Math.round(4+r()*16);x.loyalty=Math.round(40+r()*60);x.portrait=randomPortrait(U.hash(x.name),c.tag,r()<0.35,50,c.gov,G.era);});UI.event({title:`Appoint new ${o.title}`,icon:'📋',html:`<p>Dismiss <b>${U.esc(o.name)}</b>? Choose a replacement:</p>`,options:[...cands.map(x=>({t:`${x.name} — skill ${x.skill}, loyalty ${x.loyalty}%`,f:()=>{c.officials[+d.i]=x;c.stability-=1;}})),{t:'Keep current official'}]});},
 reform:d=>UI.confirm('Reform the government?',`Transform ${ME().name} into a ${GOVS[d.g].name}? This causes upheaval.`,()=>{const c=ME();c.gov=d.g;c.stability-=20;c.legitimacy-=25;c.laws=Object.assign({},GOVS[d.g].dem?DEFAULT_LAWS_DEM:DEFAULT_LAWS_AUT,{conscription:c.laws.conscription});c.parties=genParties(c);c.nextElection=GOVS[d.g].dem?{y:G.date.y+GOVS[d.g].elect,m:G.date.m}:null;recomputeAll(G);UI.refreshAll();}),
 earlyElection:()=>{const c=ME();if(!GOVS[c.gov].dem){UI.toast('No elections in this system','bad');return;}c.nextElection={y:G.date.y,m:G.date.m};SIM.election(G,c);},
 renameCountry:()=>{const n=prompt('New name for your nation:',ME().name);if(n){ME().name=n.slice(0,40);R.labelsDirty=true;UI.refreshAll();}},
 recolor:()=>{const c=ME();c.color=U.hsl(Math.floor(Math.random()*360),55,48);R.updateLookup();UI.refreshAll();},
 moveCapital:()=>UI.targetMode('Choose new capital',id=>{const p=G.provinces[id];const c=ME();if(p.owner!==c.tag){UI.toast('Must be your province','bad');return;}G.provinces[c.capital].isCapital=false;c.capital=id;p.isCapital=true;c.stability-=5;UI.toast(`Capital moved to ${p.name}`,'good');}),
 independence:()=>{const c=ME();const o=c.puppetOf;c.puppetOf=null;startWar(G,c.tag,o,'War of Independence');UI.refreshAll();},
 purge:()=>{const c=ME();c.officials.forEach(o=>o.loyalty=Math.min(100,o.loyalty+20));c.legitimacy-=8;c.stability+=3;UI.renderPanel();},
 editLeader:()=>UI.openLeaderCreator(true),
 newLeader:()=>{const c=ME();c.leader=makeLeader('President '+genName(c.tag,G.era),c.tag,G.era,c.gov);c.leader.real=false;UI.openLeaderCreator(true);},
 loan:()=>{const c=ME();c.treasury+=c.gdp*0.05;c.debt+=c.gdp*0.055;c.legitimacy-=3;UI.refreshAll();},
 payDebt:()=>{const c=ME();const x=Math.min(c.debt,c.treasury*0.5);c.debt-=x;c.treasury-=x;UI.refreshAll();},
 print:()=>{const c=ME();c.treasury+=c.gdp*0.03;c.inflation+=0.04;UI.refreshAll();},
 stimulus:()=>{const c=ME();if(!cost(c,0.02))return;c.approvalBoost=(c.approvalBoost||0)+4;for(const id of c._prov)G.provinces[id].gdp*=1.012;UI.refreshAll();},
 austerity:()=>{const c=ME();c.budget.welfare=Math.max(0,c.budget.welfare-0.02);c.treasury+=c.gdp*0.01;c.approval-=6;UI.refreshAll();},
 bonds:()=>{const c=ME();if(!warsOf(G,c.tag).length){UI.toast('Only during war','bad');return;}c.treasury+=c.gdp*0.03;c.debt+=c.gdp*0.03;c.warSupport+=8;UI.refreshAll();},
 corp:d=>{const c=ME();const x=G.corps.find(y=>y.id===+d.c);if(!x)return;if(d.op==='sub'){if(!x.subsidy&&!cost(c,0.001))return;x.subsidy=!x.subsidy;}if(d.op==='nat'){if(!x.state){x.state=true;c.legitimacy-=2;UI.toast(`${x.name} nationalized`,'good');}else{x.state=false;c.treasury+=x.rev*0.5;UI.toast(`${x.name} privatized: +${U.money(x.rev*0.5)}`,'good');}}if(d.op==='con'){x.contract=!x.contract;c.mods&&(c.milFactories+=x.contract?3:-3);}if(d.op==='break'){x.rev*=0.6;c.approvalBoost=(c.approvalBoost||0)+2;UI.toast(`${x.name} broken up by antitrust regulators`,'info');}UI.renderPanel();},
 buildFactories:()=>{const c=ME();if(!cost(c,0.004))return;const own=c._prov.map(i=>G.provinces[i]).sort((a,b)=>b.pop-a.pop).slice(0,5);own.forEach(p=>{if(!p.build)p.build={k:'civ',left:45};});UI.toast('Factory construction started','good');},
 buildMil:()=>{const c=ME();if(!cost(c,0.005))return;const own=c._prov.map(i=>G.provinces[i]).sort((a,b)=>b.pop-a.pop).slice(0,5);own.forEach(p=>{if(!p.build)p.build={k:'mil',left:55};});UI.toast('Arms factories under construction','good');},
 industrialize:()=>{const c=ME();if(!cost(c,0.03))return;c.tech.industry+=0.4;c.approval-=3;UI.renderPanel();},
 law:d=>{const c=ME();if(c.laws[d.l]===d.o)return;c.laws[d.l]=d.o;c.stability-=GOVS[c.gov].dem?2:1;computeMods(G,c);if(d.l==='elections'&&d.o!=='none'&&!c.nextElection)c.nextElection={y:G.date.y+1,m:G.date.m};if(d.l==='elections'&&d.o==='none')c.nextElection=null;UI.renderPanel();UI.updateTop();},
 cancelQ:d=>{const c=ME();const q=c.recruitQueue.splice(+d.i,1)[0];if(q){c.manpower+=UNIT_TYPES[q.type].mp;c.treasury+=UNIT_TYPES[q.type].cost*ERA_MULT[Math.min(9,Math.floor(avgTech(c)))]*0.5;}UI.renderPanel();},
 autoArmy:()=>{G.automatePlayer=!G.automatePlayer;UI.renderPanel();},
 mobilize:()=>{const c=ME();c.laws.conscription='service';c.laws.economy='warEconomy';c.warSupport+=10;c.budget.mil=Math.max(c.budget.mil,0.08);recomputeAll(G);UI.refreshAll();},
 demobilize:()=>{const c=ME();c.laws.conscription='volunteer';c.laws.economy='mixed';c.budget.mil=0.02;recomputeAll(G);UI.refreshAll();},
 selectAll:()=>{UI.sel.units=G.units.filter(u=>u.owner===G.player&&!UNIT_TYPES[u.type].naval&&!UNIT_TYPES[u.type].air);UI.updateUnitBar();},
 reinforce:()=>{const c=ME();let need=0;for(const u of G.units)if(u.owner===c.tag)need+=u.maxStr-u.str;if(!cost(c,0.002))return;for(const u of G.units)if(u.owner===c.tag){const x=Math.min(u.maxStr-u.str,c.manpower);c.manpower-=x;u.str+=x;u.org=Math.max(u.org,0.7);}UI.toast('Units reinforced','good');},
 gotoUnit:d=>{const u=G.units.find(x=>x.id===+d.u);if(!u)return;const p=G.provinces[u.prov];R.lookAt(p.lon,p.lat,10);UI.sel.units=[u];UI.updateUnitBar();},
 defcon:d=>{const c=ME();c.defcon=+d.d;c.warSupport+= (5-c.defcon)*2;for(const t in G.countries){const o=G.countries[t];if((o.relations[c.tag]||0)<-50)o.defcon=Math.min(o.defcon,Math.min(5,c.defcon+1));}UI.renderPanel();UI.updateTop();},
 buildNukes:()=>{const c=ME();const x=buildNukeCost(c)*10;if(c.treasury<x&&!(G.cheats&&G.cheats.infiniteMoney)){UI.toast('Not enough money','bad');return;}c.treasury-=x;c.nukes+=10;for(const t in G.countries)if(t!==c.tag)G.countries[t].relations[c.tag]-=2;UI.renderPanel();UI.updateTop();},
 startProgram:()=>{const c=ME();if((c.tech.nuclear||0)<2.5&&!G.cheatsEnabled){UI.toast('Requires Nuclear Physics level 2.5+','bad');return;}c.nukeProgram=1;for(const t in G.countries){const o=G.countries[t];if(o.nukes>0&&(o.relations[c.tag]||0)<50&&!o.sanctions.includes(c.tag)){o.sanctions.push(c.tag);o.relations[c.tag]-=40;}}UI.toast('Nuclear program launched. The world is watching.','nuke');UI.renderPanel();},
 nukeTarget:()=>{const c=ME();if(c.nukes<=0&&!(G.cheats&&G.cheats.infiniteNukes)){UI.toast('No warheads','bad');return;}UI.targetMode('☢ SELECT NUCLEAR TARGET',id=>UI.nukeConfirm(id));},
 nukeCountry:()=>{const t=$('nukeTgt')?$('nukeTgt').value:UI.nukeTgt;fullStrike(t);},
 nukeCountryT:()=>fullStrike(UI.panelTarget),
 dipPick:d=>{UI.panelTarget=d.t;UI.openPanel('diplomacy',d.t);const c=G.countries[d.t];const p=G.provinces[c.capital];if(p)R.lookAt(p.lon,p.lat);},
 declare:()=>UI.declareWar(UI.panelTarget),
 dip:d=>DIPLO(d.a,UI.panelTarget),
 focus:d=>{ME().research.cur=d.k;UI.renderPanel();},
 rdBoost:()=>{const c=ME();if(!cost(c,0.03))return;c.tech[c.research.cur]+=0.5;UI.renderPanel();},
 stealTech:()=>UI.openPanel('intel'),
 spy:d=>SPY(d.o,UI.intelTgt),
 cit:d=>CITIZEN_ACT(d.a),
 citizenMode:()=>CITIZEN_MODE(),
 ledger:d=>{UI.ledgerSort=d.k;UI.renderPanel();},
 gotoProv:d=>{const p=G.provinces[+d.p];if(p){R.lookAt(p.lon,p.lat,14);UI.selectProvince(p.id);}},
 gfx:(d,cb)=>{R[d.k]=cb.checked;if(d.k==='show3D'&&!cb.checked)for(const k in R.inst)R.inst[k].count=0;},
 musMode:d=>{AUDIO.init();AUDIO.setMode(d.m);UI.renderPanel();},
 loadMusic:()=>$('musicFiles').click(),
 playPiece:d=>{AUDIO.mode='classical';AUDIO.play(AUDIO.PIECES[+d.i]);UI.renderPanel();},
 playCustom:d=>{AUDIO.mode='custom';AUDIO.playCustom(+d.i);},
 save:d=>MAIN.save(+d.s),load:d=>MAIN.load(+d.s),export:()=>MAIN.exportSave(),import:()=>$('loadFile').click(),autosave:(d,cb)=>{MAIN.autosave=cb.checked;},
 difficulty:()=>UI.event({title:'Difficulty',icon:'⚙',text:'Choose AI difficulty:',options:DIFFICULTIES.map((x,i)=>({t:x.n+' — '+x.d,f:()=>{G.difficulty=i;}}))}),
 help:()=>MAIN.help(),toMenu:()=>UI.confirm('Exit to menu?','Unsaved progress will be lost.',()=>MAIN.toMenu()),
};
window.ACT=ACT;
function fullStrike(tag){const t=G.countries[tag];const c=ME();if(!t){UI.toast('Select a target nation','bad');return;}if(c.nukes<=0&&!(G.cheats&&G.cheats.infiniteNukes)){UI.toast('No warheads','bad');return;}
 const tg=t._prov.map(i=>G.provinces[i]).sort((a,b)=>b.pop-a.pop).slice(0,6);
 UI.event({title:'FULL NUCLEAR STRIKE',icon:'☢',html:`<p class="neg">Launch on ${tg.length} cities of <b>${U.esc(t.name)}</b>: ${tg.map(p=>U.esc(p.name)).join(', ')}.</p><p>Estimated casualties: <b class="neg">${U.fmt(tg.reduce((s,p)=>s+p.pop*0.6,0)*1e6,1)}</b></p>`,options:[{t:'☢ EXECUTE',f:()=>{tg.forEach((p,i)=>setTimeout(()=>launchNuke(G,G.player,p.id,1),i*900));}},{t:'Abort'}]});}

function DIPLO(a,tag){const me=ME(),t=G.countries[tag];if(!t)return;const r=me.relations[tag]||0;const dm=(me.leader.skills.diplomacy||8)/10;const say=(m,ty)=>UI.toast(m,ty||'info');
 const adj=v=>{rel(G,G.player,tag,U.clamp(r+v,-200,200));};
 switch(a){
  case'improve':if(!cost(me,0.0005))return;adj(15*dm);say(`Relations with ${t.name} improved`,'good');break;
  case'insult':adj(-40);t.relations[G.player]=(t.relations[G.player]||0)-40;me.warSupport+=2;say(`You insulted ${t.name}`,'bad');break;
  case'aid':if(!cost(me,0.01))return;adj(25);t.treasury+=me.gdp*0.01;t.stability+=2;say(`Aid sent to ${t.name}`,'good');break;
  case'trade':if(r<25){say('They refuse: relations too low','bad');break;}me.tradeWith=me.tradeWith||[];if(!me.tradeWith.includes(tag)){me.tradeWith.push(tag);for(const id of me._prov)G.provinces[id].gdp*=1.004;for(const id of t._prov)G.provinces[id].gdp*=1.004;adj(10);say('Trade agreement signed','good');}break;
  case'alliance':if(me.allies.includes(tag)){me.allies=me.allies.filter(x=>x!==tag);t.allies=t.allies.filter(x=>x!==G.player);adj(-40);say('Alliance dissolved','bad');break;}if(r>100*(1.2-dm*0.2)&&!atWar(G,G.player,tag)){me.allies.push(tag);t.allies.push(G.player);say(`${t.name} is now your ally!`,'good');news(G,`🤝 ${me.name} and ${t.name} form an alliance.`,'diplo');}else say(`${t.name} declines the alliance`,'bad');break;
  case'nap':if(r>-20){me.nonAggression.push(tag);t.nonAggression.push(G.player);adj(10);say('Non-aggression pact signed','good');}else say('Refused','bad');break;
  case'access':if(r>40){me.access.push(tag);say('Military access granted','good');}else say('Refused','bad');break;
  case'guarantee':t.guarantor=G.player;if(!t.allies.includes(G.player))t.allies.push(G.player);adj(20);say(`You guarantee ${t.name}'s independence`,'good');break;
  case'sanction':if(me.sanctions.includes(tag)){me.sanctions=me.sanctions.filter(x=>x!==tag);adj(25);say('Sanctions lifted','good');}else{me.sanctions.push(tag);adj(-50);say(`Sanctions imposed on ${t.name}`,'bad');}break;
  case'embargo':if(!me.sanctions.includes(tag))me.sanctions.push(tag);for(const id of t._prov)G.provinces[id].gdp*=0.985;for(const id of me._prov)G.provinces[id].gdp*=0.997;adj(-80);say('Total embargo declared','bad');break;
  case'demand':{const border=t._prov.map(i=>G.provinces[i]).filter(p=>p.neigh.some(n=>G.provinces[n].owner===G.player));const ratio=(me.str+1)/(t.str+1);if(!border.length){say('No shared border','bad');break;}if(ratio>4&&r>-150&&!t.allies.length||G.cheats&&G.cheats.forcePeace){const p=border.sort((a,b)=>a.pop-b.pop)[0];p.owner=G.player;p.ctrl=G.player;G.dirtyMap=true;recomputeAll(G);adj(-60);say(`${t.name} cedes ${p.name}!`,'good');}else{adj(-30);say(`${t.name} rejects your demand`,'bad');}break;}
  case'buyProv':{const border=t._prov.map(i=>G.provinces[i]).filter(p=>p.neigh.some(n=>G.provinces[n].owner===G.player)&&!p.isCapital);if(!border.length){say('No purchasable border province','bad');break;}const p=border.sort((a,b)=>a.gdp-b.gdp)[0];const price=Math.max(p.gdp*25,0.5);UI.confirm(`Buy ${p.name}?`,`${t.name} would sell ${p.name} for ${U.money(price)}.`,()=>{if(r<0&&!(G.cheats&&G.cheats.forcePeace)){say('They refuse to sell to a rival','bad');return;}if(!cost(me,price/me.gdp))return;t.treasury+=price;p.owner=G.player;p.ctrl=G.player;G.dirtyMap=true;recomputeAll(G);say(`Purchased ${p.name}!`,'good');UI.refreshAll();});return;}
  case'puppet':if((me.str+1)/(t.str+1)>8&&r>-50||G.cheats&&G.cheats.forcePeace){t.puppetOf=G.player;adj(20);say(`${t.name} becomes your puppet`,'good');R.updateLookup();}else say('They refuse to submit','bad');break;
  case'union':if((r>170&&me.gdp>t.gdp*3)||(t.puppetOf===G.player&&r>120)||G.cheats&&G.cheats.forcePeace){for(const id of t._prov){const p=G.provinces[id];p.owner=G.player;p.ctrl=G.player;}for(const u of G.units)if(u.owner===tag)u.owner=G.player;G.dirtyMap=true;recomputeAll(G);say(`${t.name} has joined your nation!`,'good');news(G,`👑 ${t.name} unites with ${me.name}.`,'diplo');}else say('They are not interested in union','bad');break;
  case'callAlly':for(const w of warsOf(G,G.player)){if(!w.att.includes(tag)&&!w.def.includes(tag)&&(me.allies.includes(tag)||t.puppetOf===G.player)){if(r>80||t.puppetOf===G.player){joinWar(G,w,tag,w.att.includes(G.player)?'att':'def');say(`${t.name} joins your war!`,'good');}else say('They refuse','bad');}}break;
  case'proxy':if(!cost(me,0.002))return;adj(-30);if(t.stability<45&&Math.random()<0.5){SIM.civilWar(G,t);say(`Insurgency erupts in ${t.name}!`,'good');}else{t.stability-=8;t.protest=(t.protest||0)+20;say('Insurgents funded. Unrest spreads.','info');}break;
  case'peaceTalk':{const w=G.wars.find(w=>(w.att.includes(G.player)&&w.def.includes(tag))||(w.def.includes(G.player)&&w.att.includes(tag)));if(w)UI.openPeace(w);else say('Not at war','bad');return;}
 }
 UI.renderPanel();R.updateLookup();}

function SPY(o,tag){const me=ME(),t=G.countries[tag];if(!t)return;if(!cost(me,0.0006))return;
 const power=(me.budget.intel*1000+(me.leader.skills.intrigue||8))*(1+((me.mods&&me.mods.intel)||0));const def=(t.budget.intel*1000+(t.leader.skills.intrigue||8))*0.8;let p=U.clamp(power/(power+def),0.05,0.95);if(G.cheats&&G.cheats.spyGod)p=1;
 const ok=Math.random()<p*(o==='coup'?0.45:o==='rebels'?0.6:1);
 if(!ok){const caught=Math.random()<0.5;UI.toast(`Operation failed${caught?' — our agents were exposed!':''}`,'bad');if(caught){rel(G,G.player,tag,getRel(G,G.player,tag)-40);me.legitimacy-=4;news(G,`🕵 ${t.name} exposes a ${me.name} spy ring.`,'diplo');}UI.renderPanel();return;}
 switch(o){
  case'steal':{let best=null,bd=0;for(const k in TECHS){const d=(t.tech[k]||0)-(me.tech[k]||0);if(d>bd){bd=d;best=k;}}if(best){me.tech[best]+=Math.min(bd,0.6);UI.toast(`Stole ${TECHS[best].n} research!`,'good');}else UI.toast('They have nothing worth stealing','info');break;}
  case'sabotage':t.milFactories=Math.max(0,t.milFactories-3);t.civFactories=Math.max(0,t.civFactories-3);for(const id of t._prov.slice(0,4))G.provinces[id].gdp*=0.98;UI.toast(`Sabotage successful in ${t.name}`,'good');break;
  case'destab':t.stability-=10;t.protest=(t.protest||0)+20;UI.toast(`Opposition in ${t.name} strengthened`,'good');break;
  case'election':if(t.nextElection){t.approval-=15;UI.toast('Election interference underway','good');}else UI.toast('They hold no elections','info');break;
  case'coup':SIM.coup(G,t);UI.toast(`Coup successful in ${t.name}!`,'good');rel(G,G.player,tag,80);break;
  case'propaganda':t.relations[G.player]=(t.relations[G.player]||0)+25;UI.toast('Public opinion shifting in your favour','good');break;
  case'cyber':for(const id of t._prov)G.provinces[id].gdp*=0.99;UI.toast(`Cyberattack disrupts ${t.name}'s economy`,'good');break;
  case'rebels':if(t.stability<50){SIM.civilWar(G,t);UI.toast('Separatists rise up!','good');}else{t.stability-=12;UI.toast('Arms delivered; unrest grows','good');}break;
  case'expose':t.legitimacy-=12;for(const x in G.countries)G.countries[x].relations[tag]=(G.countries[x].relations[tag]||0)-8;UI.toast(`Secrets of ${t.name} leaked worldwide`,'good');break;
 }
 recomputeAll(G);UI.renderPanel();}

function CITIZEN_ACT(a){const c=ME();switch(a){
 case'propaganda':if(!cost(c,0.001))return;c.approvalBoost=(c.approvalBoost||0)+5;c.legitimacy-=1;break;
 case'rally':c.warSupport+=8;c.approvalBoost=(c.approvalBoost||0)+2;break;
 case'checks':if(!cost(c,0.01))return;c.approvalBoost=(c.approvalBoost||0)+8;c.inflation+=0.005;break;
 case'holiday':c.approvalBoost=(c.approvalBoost||0)+3;for(const id of c._prov)G.provinces[id].gdp*=0.998;break;
 case'crackdown':c.protest*=0.4;c.legitimacy-=8;c.approvalBoost=(c.approvalBoost||0)-4;c.stability+=4;break;
 case'curfew':c.laws.emergency='curfew';c.protest*=0.6;break;
 case'amnesty':c.legitimacy+=6;c.stability-=3;break;
 case'census':UI.toast(`Census: ${U.fmt(c.pop*1e6,3)} people counted.`,'info');break;
 case'healthDrive':if(!cost(c,0.003))return;c.tech.medicine+=0.15;break;
 case'eduDrive':if(!cost(c,0.003))return;c.budget.edu+=0.002;break;}
 recomputeAll(G);UI.toast('Order carried out','good');UI.renderPanel();UI.updateTop();}

function CITIZEN_MODE(){const c=ME();if(!G.citizen){const fem=Math.random()<0.5;const jobs=G.era<5?['Farmer','Blacksmith','Merchant','Soldier','Scribe','Priest','Fisherman','Weaver']:['Factory worker','Teacher','Nurse','Software developer','Truck driver','Shopkeeper','Student','Farmer','Police officer','Journalist','Engineer','Barista'];
 G.citizen={name:genName(c.tag,G.era),female:fem,age:U.rint(18,40),job:U.pick(jobs),city:(G.provinces[c.capital].cities[0]||{name:G.provinces[c.capital].name}).name,wealth:U.rint(5,40),happiness:50,fame:0,ideology:U.pick(['Left','Centre','Right','Green','Nationalist','Libertarian']),portrait:randomPortrait(Math.floor(Math.random()*1e9),c.tag,fem,30,'PRES',G.era),log:[]};}
 const z=G.citizen;const act=(t,f)=>({t,f:()=>{const m=f();if(m)z.log.unshift(m);if(G.citizen)setTimeout(CITIZEN_MODE,50);}});
 UI.event({title:`Citizen: ${z.name}`,icon:'👤',keepPaused:true,html:`<div class="row">${`<div class="portrait" style="width:90px">${renderPortrait(Object.assign({},z.portrait,{female:z.female}),flagColors(c),90)}</div>`}<div><b>${U.esc(z.name)}</b>, ${z.age}<br>${U.esc(z.job)} in ${U.esc(z.city)}<br>Politics: ${z.ideology}<br>Wealth ${z.wealth} · Happiness ${z.happiness} · Fame ${z.fame}</div></div><p class="dim">${z.log.slice(0,4).map(U.esc).join('<br>')}</p>`,options:[
  act('🗳 Vote in the next election',()=>{z.happiness+=2;if(c.parties.length)c.parties[Math.floor(Math.random()*c.parties.length)].s+=0.002;return 'You cast your vote.';}),
  act('📢 Join a protest',()=>{c.protest=(c.protest||0)+2;z.fame+=2;z.happiness+=(c.approval<40?5:-2);return Math.random()<0.2?'Police tear-gassed the crowd. You escaped.':'You marched with thousands.';}),
  act('💼 Start a business',()=>{if(Math.random()<0.5){z.wealth+=20;z.fame+=3;return 'Your business is thriving!';}z.wealth=Math.max(0,z.wealth-10);return 'Your business went bankrupt.';}),
  act('🎖 Enlist in the army',()=>{z.job='Soldier';z.fame+=4;c.manpower+=0.001;return 'You enlisted. Basic training was brutal.';}),
  act('🏛 Join a political party',()=>{z.fame+=5;return `You joined the ${U.pick(c.parties).n}.`;}),
  act('✈ Emigrate abroad',()=>{const dest=U.pick(Object.values(G.countries).filter(x=>x.alive&&x.gdp/x.pop>c.gdp/c.pop&&!x.isNSA)||[c]);z.city=dest?dest.name:z.city;z.happiness+=5;return dest?`You moved to ${dest.name}.`:'You stayed home.';}),
  act('🎤 Run for national leader'+(z.fame<20?' (need fame 20)':''),()=>{if(z.fame<20)return 'Nobody knows who you are yet. Gain fame first.';const win=Math.random()<0.35+z.fame/200;if(win){c.leader=Object.assign(makeLeader('President '+z.name,c.tag,G.era,c.gov),{portrait:Object.assign({},z.portrait,{female:z.female,outfit:0,head:0}),age:z.age,female:z.female,real:false,custom:true,background:'Activist'});c.legitimacy+=10;G.citizen=null;UI.toast(`${z.name} has been elected leader of ${c.name}!`,'good');UI.refreshAll();return null;}z.fame-=10;return 'You lost the election. The fight continues.';}),
  act('⏩ Live a year',()=>{z.age++;z.wealth+=U.rint(-3,6);z.happiness=U.clamp(z.happiness+Math.round((c.approval-50)/10)+U.rint(-4,4),0,100);return `A year passes. The economy grew ${(c.gdpGrowth*100).toFixed(1)}%.`;}),
  {t:'Return to leading the nation'}]});
}
window.CITIZEN_MODE=CITIZEN_MODE;
