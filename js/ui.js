'use strict';
// ======================= USER INTERFACE =======================
const UI={sel:{prov:null,tag:null,units:[]},panel:null,speed:0};window.UI=UI;
const $=id=>document.getElementById(id);window.$=$;
const flagImg=(c,cls)=>c&&c.iso2?`<img class="${cls||'flag'}" src="data/flags/${c.iso2}.svg">`:`<span class="${cls||'flag'}" style="display:inline-block;background:${c?c.color:'#444'}"></span>`;
window.flagImg=flagImg;
const flagColors=c=>{if(!c)return['#333','#555','#222'];const m={us:['#3c3b6e','#b22234','#fff'],gb:['#012169','#c8102e','#fff'],fr:['#0055a4','#fff','#ef4135'],de:['#000','#dd0000','#ffce00'],ru:['#fff','#0039a6','#d52b1e'],cn:['#de2910','#ffde00','#de2910'],in:['#ff9933','#fff','#138808'],jp:['#fff','#bc002d','#fff'],ua:['#0057b7','#ffd700','#0057b7'],il:['#fff','#0038b8','#fff'],ir:['#239f40','#fff','#da0000']};return m[c.iso2]||[c.color,U.rgbToHex(...U.hexToRgb(c.color).map(v=>v*0.6)),'#222'];};
window.flagColors=flagColors;
const portraitOf=(c,L,sz)=>`<div class="portrait" style="width:${sz||90}px">${renderPortrait((L||c.leader).portrait,flagColors(c),sz||90)}</div>`;
window.portraitOf=portraitOf;

// ---------- toasts / tooltips / modal ----------
UI.toast=function(msg,type){const d=document.createElement('div');d.className='toast '+(type||'');d.textContent=msg;$('toasts').appendChild(d);setTimeout(()=>{d.style.transition='opacity .5s';d.style.opacity=0;setTimeout(()=>d.remove(),500);},type==='nuke'||type==='war'?6000:3800);while($('toasts').children.length>6)$('toasts').firstChild.remove();if(window.AUDIO&&AUDIO.ctx&&type&&['good','bad','war'].includes(type))AUDIO.sfx(type==='war'?'bad':type);};
document.addEventListener('mouseover',e=>{const t=e.target.closest('[data-tip]');const tt=$('tooltip');if(!t){tt.classList.add('hidden');return;}tt.innerHTML=t.getAttribute('data-tip');tt.classList.remove('hidden');});
document.addEventListener('mousemove',e=>{const tt=$('tooltip');if(tt.classList.contains('hidden'))return;tt.style.left=Math.min(window.innerWidth-330,e.clientX+14)+'px';tt.style.top=Math.min(window.innerHeight-tt.offsetHeight-8,e.clientY+16)+'px';});
UI.modal=function(html,wide){const m=$('modal');m.innerHTML=`<div class="mbox ${wide?'wide':''}">${html}</div>`;m.classList.remove('hidden');UI.modalOpen=true;return m.firstChild;};
UI.closeModal=function(){$('modal').classList.add('hidden');$('modal').innerHTML='';UI.modalOpen=false;if(UI.queue&&UI.queue.length){const n=UI.queue.shift();setTimeout(()=>UI.event(n),150);}};
UI.queue=[];
UI.event=function(ev){if(UI.modalOpen){UI.queue.push(ev);return;}UI.prevSpeed=UI.speed;UI.setSpeed(0);if(window.AUDIO)AUDIO.sfx('event');
 const box=UI.modal(`<div class="mhead"><span class="ic">${ev.icon||'📜'}</span><h2>${U.esc(ev.title)}</h2></div><div class="mbody">${ev.html||U.esc(ev.text)}</div><div class="mopts">${ev.options.map((o,i)=>`<button class="btn" data-i="${i}">${U.esc(o.t)}</button>`).join('')}</div>`);
 box.querySelectorAll('.mopts .btn').forEach(b=>b.onclick=()=>{const o=ev.options[+b.dataset.i];UI.closeModal();if(o.f)o.f();if(ev.keepPaused!==true&&UI.prevSpeed)UI.setSpeed(UI.prevSpeed);UI.refreshAll();});};
UI.confirm=function(title,text,ok,icon){UI.event({title,icon:icon||'❓',text,options:[{t:'Confirm',f:ok},{t:'Cancel'}]});};
UI.onNews=function(n){UI.tickerDirty=true;if(n.type==='nuke'||n.type==='war'&&n.text.includes(G.countries[G.player]?.name||'@@'))UI.toast(n.text,n.type);};
UI.nowPlaying=function(t){$('npText').textContent='♫ '+t;};

// ---------- speed ----------
UI.SPEEDS=[0,2,6,16,48,144];
UI.setSpeed=function(s){UI.speed=s;document.querySelectorAll('.spd').forEach(b=>b.classList.toggle('on',+b.dataset.spd===s));$('pauseInd').style.visibility=s===0?'visible':'hidden';};

// ---------- top bar ----------
const chip=(icon,val,tip,sub,cls)=>`<div class="chip" data-tip="${U.esc(tip)}"><i>${icon}</i><span class="${cls||''}">${val}</span>${sub?`<small>${sub}</small>`:''}</div>`;
UI.updateTop=function(){const c=G.countries[G.player];if(!c)return;
 $('tbFlag').src=c.iso2?`data/flags/${c.iso2}.svg`:'';$('tbFlag').style.background=c.color;
 $('tbName').innerHTML=`${U.esc(c.name)}<small>${U.esc(c.leader.title)} ${U.esc(c.leader.name)}</small>`;
 const bal=(c.lastRevenue||0)-(c.lastSpend||0);
 $('tbStats').innerHTML=chip('💰',U.money(c.treasury),`<b>Treasury</b><br>Monthly balance: ${U.money(bal)}<br>Revenue ${U.money(c.lastRevenue||0)} · Spending ${U.money(c.lastSpend||0)}<br>Debt ${U.money(c.debt)} (${Math.round(c.debt/c.gdp*100)}% of GDP)`,`${bal>=0?'+':''}${U.money(bal)}`,bal>=0?'up':'dn')
 +chip('📈',U.money(c.gdp),`<b>GDP</b> (nominal)<br>Growth ${(c.gdpGrowth*100).toFixed(1)}%/yr<br>Per capita $${U.fmt(c.gdp/c.pop*1000,1)}`,(c.gdpGrowth*100).toFixed(1)+'%',c.gdpGrowth>=0?'up':'dn')
 +chip('👥',U.fmt(c.pop*1e6,1),'<b>Population</b>')
 +chip('🪖',U.fmt(c.manpower*1000,1),`<b>Manpower</b><br>Available recruits. Max ${U.fmt(c.manpowerMax*1000,1)}<br>Conscription: ${LAWS.conscription.opts.find(o=>o.k===c.laws.conscription).n}`)
 +chip('⚖',Math.round(c.stability)+'%','<b>Stability</b><br>Below 20% risks coups and civil war.','',c.stability<25?'dn':'')
 +chip('👍',Math.round(c.approval)+'%','<b>Approval</b> of the government by citizens','',c.approval<35?'dn':'')
 +chip('⚔',Math.round(c.warSupport)+'%','<b>War Support</b>')
 +chip('🔬',U.fmt(c.researchRate||0,1),'<b>Research</b> points per month')
 +chip('☢',c.nukes>0?U.fmt(c.nukes,0):(c.nukeProgram>0&&c.nukeProgram<100?Math.round(c.nukeProgram)+'%':'0'),`<b>Nuclear warheads</b><br>DEFCON ${c.defcon}`,'D'+c.defcon,c.defcon<=2?'dn':'');
 $('dateBox').textContent=fmtDate(G.date)+' '+String(G.date.h).padStart(2,'0')+':00';
};

// ---------- nav ----------
UI.NAV=[['gov','🏛','Government (F1)'],['leader','👤','Leader & Cabinet (F2)'],['economy','💰','Economy & Budget (F3)'],['industry','🏭','Industry & Corporations (F4)'],['laws','⚖','Laws (F5)'],['military','🎖','Military (F6)'],['nuclear','☢','Nuclear Command (F7)'],['diplomacy','🌐','Diplomacy (F8)'],['research','🔬','Research (F9)'],['intel','🕵','Intelligence (F10)'],['citizens','👥','Citizens & Society (F11)'],['culture','🎭','Culture & Perceptions'],['ledger','📊','Ledger & Rankings (L)'],['news','📰','News & Events'],['cheats','🎮','Cheat Menu (`)'],['settings','⚙','Settings / Save / Load']];
UI.buildNav=function(){$('leftnav').innerHTML=UI.NAV.map(n=>`<button class="nav" data-p="${n[0]}" data-tip="${n[2]}">${n[1]}</button>`).join('');$('leftnav').querySelectorAll('.nav').forEach(b=>b.onclick=()=>UI.openPanel(b.dataset.p));};
UI.openPanel=function(p,target){if(UI.panel===p&&!target){UI.closePanel();return;}UI.panel=p;if(target)UI.panelTarget=target;$('panel').classList.remove('hidden');document.querySelectorAll('.nav').forEach(b=>b.classList.toggle('on',b.dataset.p===p));UI.renderPanel();if(window.AUDIO)AUDIO.sfx('click');};
UI.closePanel=function(){UI.panel=null;$('panel').classList.add('hidden');document.querySelectorAll('.nav').forEach(b=>b.classList.remove('on'));};
UI.renderPanel=function(){if(!UI.panel)return;const f=PANELS[UI.panel];if(!f)return;const el=$('panel');const st=el.scrollTop;el.innerHTML=f();el.scrollTop=st;const x=el.querySelector('.x');if(x)x.onclick=UI.closePanel;PANELS.bind&&PANELS.bind(UI.panel,el);};
UI.ph=(t)=>`<div class="ph"><h2>${t}</h2><button class="x">✕</button></div>`;

// ---------- map modes ----------
UI.MODES=[['political','🗺','Political'],['terrain','⛰','Terrain'],['diplomatic','🤝','Diplomatic relations'],['alliances','🛡','Alliances & blocs'],['government','🏛','Government types'],['war','⚔','Wars'],['stability','⚖','Stability'],['gdppc','💵','GDP per capita'],['popdens','👥','Population density'],['military','🎖','Military strength'],['nuclear','☢','Nuclear powers'],['unrest','📢','Unrest / protests']];
UI.buildModes=function(){$('mapmodes').innerHTML=UI.MODES.map(m=>`<button class="btn mm ${R.mapMode===m[0]?'on':''}" data-m="${m[0]}" data-tip="${m[2]} map mode">${m[1]}</button>`).join('');$('mapmodes').querySelectorAll('.mm').forEach(b=>b.onclick=()=>{R.mapMode=b.dataset.m;R.updateLookup();UI.buildModes();});};

// ---------- outliner ----------
UI.updateOutliner=function(){const c=G.countries[G.player];if(!c)return;const wars=warsOf(G,G.player);const units=G.units.filter(u=>u.owner===G.player);
 let h=`<h4>⚔ Wars (${wars.length})</h4>`;for(const w of wars){const side=w.att.includes(G.player)?'att':'def';const sc=SIM.warScore(G,w,side);h+=`<div class="oItem" data-war="${w.id}"><span>${U.esc(w.name)}</span><span class="sp"></span><b class="${sc>=0?'pos':'neg'}">${sc>0?'+':''}${sc}</b></div>`;}
 const groups={};for(const u of units){const p=G.provinces[u.prov];const k=u.prov;(groups[k]=groups[k]||{p,us:[]}).us.push(u);}
 h+=`<h4>🎖 Forces (${units.length})</h4>`;Object.values(groups).sort((a,b)=>b.us.length-a.us.length).slice(0,40).forEach(g=>{const s=g.us.reduce((a,u)=>a+u.str,0);const b=g.us.some(u=>u.inBattle);h+=`<div class="oItem" data-prov="${g.p.id}">${b?'💥':g.us.some(u=>u.path.length)?'➡':'■'} ${U.esc(g.p.name)} <span class="sp"></span><span class="dim">${g.us.length}× ${s.toFixed(1)}k</span></div>`;});
 if(c.recruitQueue.length)h+=`<h4>🏗 Production (${c.recruitQueue.length})</h4>`+c.recruitQueue.slice(0,6).map(q=>`<div class="oItem">${UNIT_TYPES[q.type].n}<span class="sp"></span><span class="dim">${Math.max(0,Math.ceil(q.left))}d</span></div>`).join('');
 $('outliner').innerHTML=h;
 $('outliner').querySelectorAll('[data-prov]').forEach(e=>e.onclick=()=>{const p=G.provinces[+e.dataset.prov];R.lookAt(p.lon,p.lat,Math.min(R.cam.th,14));UI.sel.units=G.units.filter(u=>u.owner===G.player&&u.prov===p.id);UI.updateUnitBar();});
 $('outliner').querySelectorAll('[data-war]').forEach(e=>e.onclick=()=>{const w=G.wars.find(x=>x.id===+e.dataset.war);if(w)UI.openWar(w);});
};

// ---------- ticker ----------
UI.updateTicker=function(){if(!UI.tickerDirty)return;UI.tickerDirty=false;const n=(G.news||[]).slice(0,8).map(x=>`<span style="color:var(--gold)">${x.date}</span> — ${U.esc(x.text)}`).join(' &nbsp;&nbsp;◆&nbsp;&nbsp; ');const tk=$('tk');tk.innerHTML=n||'Welcome, leader.';tk.style.animation='none';void tk.offsetWidth;tk.style.animation=`tick ${30+n.length/12}s linear infinite`;};

// ---------- selection & right panel ----------
UI.selectProvince=function(id){UI.sel.prov=id;const p=G.provinces[id];UI.sel.tag=p?p.owner:null;R.mapMat.uniforms.selId.value=id||-1;R.mapMat.uniforms.selOwner.value=p&&p.owner?R.ownerIdx(p.owner):-1;UI.renderRight();};
UI.selectStack=function(s,add){if(!s)return;if(add){for(const u of s.units)if(!UI.sel.units.includes(u))UI.sel.units.push(u);}else UI.sel.units=s.units.slice();UI.updateUnitBar();UI.selectProvince(s.prov);};
UI.renderRight=function(){const id=UI.sel.prov;const rp=$('rightpanel');if(!id||!G.provinces[id]){rp.classList.add('hidden');return;}rp.classList.remove('hidden');const p=G.provinces[id];const c=G.countries[p.owner];const me=G.countries[G.player];const ctrl=G.countries[p.ctrl];
 let h=`<div class="ph"><h2 style="font-size:14px">${U.esc(p.name)}</h2><button class="x" id="rpx">✕</button></div>`;
 h+=`<div class="sec"><div class="row">${c?flagImg(c,'flagbig'):''}<div><b style="font-size:15px;font-family:var(--serif);color:var(--gold2)">${c?U.esc(c.name):(G.era<5?'Unclaimed lands':'Unclaimed')}</b>${c?`<div class="dim">${GOVS[c.gov].name}</div>`:''}${ctrl&&p.ctrl!==p.owner?`<div class="neg">⚠ Occupied by ${U.esc(ctrl.name)}</div>`:''}${p.isCapital?'<div style="color:#ffd54a">★ Capital</div>':''}</div></div></div>`;
 h+=`<div class="sec grid2"><div class="kv"><span>Population</span><b>${U.fmt(p.pop*1e6,1)}</b></div><div class="kv"><span>GDP</span><b>${U.money(p.gdp||0)}</b></div><div class="kv"><span>Terrain</span><b>${(TERRAIN_INFO[p.terrain]||{n:'?'}).n}</b></div><div class="kv"><span>Area</span><b>${U.fmt(p.area,0)} km²</b></div><div class="kv"><span>Development</span><b>${p.dev}</b></div><div class="kv"><span>Infrastructure</span><b>${Math.round(p.infra*100)}%</b></div><div class="kv"><span>Fortification</span><b>${p.fort||0}</b></div><div class="kv"><span>Coastal</span><b>${p.coastal?'Yes':'No'}</b></div>${p.fallout>0.01?`<div class="kv neg"><span>☢ Fallout</span><b>${Math.round(p.fallout*100)}%</b></div>`:''}</div>`;
 if(p.cities.length)h+=`<div class="sec"><h3>Cities</h3>${p.cities.map(ci=>`<span class="pill">🏙 ${U.esc(ci.name)} <span class="dim">${U.fmt(ci.pop*1e6,1)}</span></span>`).join('')}</div>`;
 const b=p.buildings;h+=`<div class="sec"><h3>Infrastructure & Buildings</h3><div class="grid3">${Object.entries({civ:'🏭 Civ. Factory',mil:'🛠 Mil. Factory',infra:'🛣 Roads/Rail',bunker:'🧱 Bunker',air:'✈ Air Base',port:'⚓ Port',lab:'🔬 Research Lab',abm:'🛡 Missile Def.',silo:'☢ Missile Silo'}).map(([k,n])=>`<div class="pill" style="margin:0">${n}: <b>${b[k]||0}</b></div>`).join('')}</div>${p.build?`<div class="warn" style="margin-top:6px">🏗 Building ${p.build.k}: ${Math.ceil(p.build.left)} days</div>`:''}
  ${p.owner===G.player&&!p.build?`<div class="row wrap" style="margin-top:8px">${[['civ','Civ Factory',45],['mil','Mil Factory',55],['infra','Infrastructure',30],['bunker','Bunker',35],['air','Air Base',40],['lab','Research Lab',60],['abm','Missile Defense',90],['silo','Nuclear Silo',120],['port','Port',40]].map(([k,n,d])=>`<button class="btn sm" data-build="${k}" data-tip="${n}: ${d} days, cost ${U.money(buildCost(k))}">+ ${n}</button>`).join('')}</div>`:''}</div>`;
 const here=G.units.filter(u=>u.prov===id);if(here.length)h+=`<div class="sec"><h3>Forces Present</h3>${here.map(u=>{const o=G.countries[u.owner];return`<div class="row" style="margin:2px 0">${flagImg(o)}<span>${U.esc(u.name)}</span><span class="sp"></span><span class="dim">${u.str.toFixed(1)}k · ${Math.round(u.org*100)}%</span></div>`;}).join('')}</div>`;
 if(p.owner===G.player)h+=`<div class="sec"><h3>Recruit Here</h3><div class="row wrap">${recruitButtons(id)}</div></div>`;
 if(c){h+=`<div class="sec"><div class="row">${portraitOf(c,null,64)}<div><div class="dim" style="font-size:11px">${U.esc(c.leader.title)}</div><b>${U.esc(c.leader.name)}</b>${c.leader.real?'':' <span class="gen" data-tip="Generated character">†</span>'}<div class="dim">Age ${c.leader.age}</div><div>${c.leader.traits.slice(0,4).map(t=>TRAITS[t]?`<span class="trait" data-tip="${TRAITS[t].n}: ${TRAITS[t].d}">${TRAITS[t].i}</span>`:'').join('')}</div></div></div>
  <div class="grid2" style="margin-top:8px"><div class="kv"><span>GDP</span><b>${U.money(c.gdp)}</b></div><div class="kv"><span>Pop.</span><b>${U.fmt(c.pop*1e6,1)}</b></div><div class="kv"><span>Stability</span><b>${Math.round(c.stability)}%</b></div><div class="kv"><span>Military</span><b>${c.unitsN||0} div.</b></div><div class="kv"><span>Nukes</span><b>${c.nukes||0}</b></div>${p.owner!==G.player?`<div class="kv"><span>Relations</span><b class="${(me&&me.relations[p.owner]||0)>=0?'pos':'neg'}">${Math.round(me?(me.relations[p.owner]||0):0)}</b></div>`:''}</div>
  <div>${c.blocs.map(b=>`<span class="tag">${b}</span>`).join('')}${atWar(G,G.player,c.tag)?'<span class="tag war">AT WAR</span>':''}${me&&me.allies.includes(c.tag)?'<span class="tag ally">ALLY</span>':''}${c.isNSA?`<span class="tag">${U.esc(c.nsaType||'Non-state')}</span>`:''}</div>
  <div class="row wrap" style="margin-top:8px">${p.owner!==G.player?`<button class="btn sm" id="rpDiplo">🌐 Diplomacy</button>${atWar(G,G.player,c.tag)?'':`<button class="btn sm red" id="rpWar">⚔ Declare War</button>`}`:''}<button class="btn sm" id="rpCulture">🎭 Culture</button><button class="btn sm" id="rpGov">🏛 Government</button>${me&&(me.nukes>0||(G.cheats&&G.cheats.infiniteNukes))&&p.owner!==G.player?`<button class="btn sm red" id="rpNuke">☢ Nuke this province</button>`:''}${(me&&p.owner!==G.player&&G.cheatsEnabled)?`<button class="btn sm" id="rpPlay">🎮 Play as</button>`:''}</div></div>`;}
 rp.innerHTML=h;
 $('rpx').onclick=()=>{UI.selectProvince(null);};
 rp.querySelectorAll('[data-build]').forEach(b=>b.onclick=()=>startBuild(p,b.dataset.build));
 rp.querySelectorAll('[data-recruit]').forEach(b=>b.onclick=()=>recruit(b.dataset.recruit,id));
 if($('rpDiplo'))$('rpDiplo').onclick=()=>UI.openPanel('diplomacy',c.tag);
 if($('rpWar'))$('rpWar').onclick=()=>UI.declareWar(c.tag);
 if($('rpCulture'))$('rpCulture').onclick=()=>UI.openPanel('culture',c.tag);
 if($('rpGov'))$('rpGov').onclick=()=>UI.openPanel('gov',c.tag);
 if($('rpNuke'))$('rpNuke').onclick=()=>UI.nukeConfirm(id);
 if($('rpPlay'))$('rpPlay').onclick=()=>switchTag(G,c.tag);
};
function buildCost(k){const c=G.countries[G.player];const base={civ:3,mil:3.5,infra:1.5,bunker:1.5,air:2.5,lab:4,abm:12,silo:15,port:2}[k]||2;return base*ERA_MULT[Math.min(9,Math.floor(avgTech(c)))]*Math.max(1,Math.sqrt(c.gdp)/20);}
function startBuild(p,k){const c=G.countries[G.player];const cost=buildCost(k);if(c.treasury<cost&&!(G.cheats&&G.cheats.infiniteMoney)){UI.toast('Not enough money','bad');return;}c.treasury-=cost;p.build={k,left:{civ:45,mil:55,infra:30,bunker:35,air:40,lab:60,abm:90,silo:120,port:40}[k]};UI.toast(`Construction started in ${p.name}`,'good');UI.renderRight();}
function recruitButtons(id){const c=G.countries[G.player];const e=Math.min(9,Math.floor(avgTech(c)));return Object.keys(UNIT_TYPES).filter(t=>{if(t==='air'&&(c.tech.air||0)<2)return false;if(t==='mis'&&(c.tech.missiles||0)<3)return false;if(t==='nav'&&!G.provinces[id].coastal)return false;return true;}).map(t=>{const ut=UNIT_TYPES[t];const cost=ut.cost*ERA_MULT[e];return`<button class="btn sm" data-recruit="${t}" data-tip="<b>${eraUnitName(c,t)}</b><br>Cost ${U.money(cost)} · ${ut.mp}k manpower · ${ut.build} days<br>Attack ${ut.atk} · Defense ${ut.def} · Speed ${ut.spd} km/day">${eraUnitName(c,t)}</button>`;}).join('');}
window.recruitButtons=recruitButtons;
function recruit(type,prov){const c=G.countries[G.player];const ut=UNIT_TYPES[type];const cost=ut.cost*ERA_MULT[Math.min(9,Math.floor(avgTech(c)))];const free=G.cheats&&G.cheats.infiniteMoney;
 if(c.treasury<cost&&!free){UI.toast('Not enough money','bad');return;}if(c.manpower<ut.mp&&!(G.cheats&&G.cheats.infiniteManpower)){UI.toast('Not enough manpower','bad');return;}
 if(!free)c.treasury-=cost;if(!(G.cheats&&G.cheats.infiniteManpower))c.manpower-=ut.mp;c.recruitQueue.push({type,prov,left:ut.build});UI.toast(`Training ${eraUnitName(c,type)} (${ut.build} days)`,'good');UI.updateOutliner();UI.renderPanel();}
window.recruit=recruit;

// ---------- unit bar ----------
UI.updateUnitBar=function(){const ub=$('unitBar');UI.sel.units=UI.sel.units.filter(u=>G.units.includes(u));if(!UI.sel.units.length){ub.classList.add('hidden');return;}ub.classList.remove('hidden');const own=UI.sel.units[0].owner===G.player;
 ub.innerHTML=`<div class="row"><b style="color:var(--gold2)">${UI.sel.units.length} unit(s) selected</b><span class="hint">${own?'Right-click a province to move/attack. Air wings: right-click enemy province to bomb.':''}</span><span class="sp"></span>${own?`<button class="btn sm" id="ubHold">Hold</button><button class="btn sm" id="ubHome">Return to capital</button><button class="btn sm red" id="ubDisband">Disband</button>`:''}<button class="btn sm" id="ubClear">✕</button></div><div class="row wrap" style="margin-top:4px">${UI.sel.units.map(u=>`<div class="pill" data-tip="${U.esc(u.name)}<br>Strength ${u.str.toFixed(2)}k / ${u.maxStr}k<br>Organization ${Math.round(u.org*100)}%<br>Experience ${Math.round(u.exp*100)}%${u.path.length?'<br>Moving → '+U.esc(G.provinces[u.path[u.path.length-1]].name):''}">${{inf:'🪖',mec:'🚙',arm:'🛡',art:'💥',spc:'🎯',air:'✈',nav:'⚓',mis:'🚀'}[u.type]} ${U.esc(u.name)} <span class="dim">${u.str.toFixed(1)}k ${Math.round(u.org*100)}%</span></div>`).join('')}</div>`;
 if(own){$('ubHold').onclick=()=>{UI.sel.units.forEach(u=>{u.path=[];u.attacking=null;u.mission=null;});};$('ubHome').onclick=()=>{const c=G.countries[G.player];UI.sel.units.forEach(u=>orderMove(G,u,c.capital));};$('ubDisband').onclick=()=>UI.confirm('Disband units?','The selected units will be demobilized and their manpower returned.',()=>{const c=G.countries[G.player];for(const u of UI.sel.units){c.manpower+=u.str;}G.units=G.units.filter(u=>!UI.sel.units.includes(u));UI.sel.units=[];UI.updateUnitBar();});}
 $('ubClear').onclick=()=>{UI.sel.units=[];UI.updateUnitBar();};};

// ---------- war declaration / peace ----------
UI.declareWar=function(tag){const t=G.countries[tag],me=G.countries[G.player];const rel=me.relations[tag]||0;const allies=t.allies.map(a=>G.countries[a]).filter(Boolean);
 UI.event({title:`Declare war on ${t.name}?`,icon:'⚔',html:`<p>Relations: <b class="${rel>=0?'pos':'neg'}">${Math.round(rel)}</b>. ${rel>-100?'<span class="warn">Without a valid casus belli (relations below −100) you will suffer stability and diplomatic penalties.</span>':'You have a valid casus belli.'}</p>${allies.length?`<p>${t.name}'s allies may join: ${allies.map(a=>`${flagImg(a)} ${U.esc(a.name)}`).join(', ')}</p>`:''}${t.nukes>0?`<p class="neg">☢ ${t.name} possesses ${t.nukes} nuclear warheads.</p>`:''}`,options:[{t:'⚔ Declare war',f:()=>{startWar(G,G.player,tag);R.updateLookup();UI.updateOutliner();}},{t:'Cancel'}]});};
UI.openWar=function(w){const side=w.att.includes(G.player)?'att':'def';const sc=SIM.warScore(G,w,side);const L=l=>l.map(t=>G.countries[t]).filter(Boolean).map(c=>`<div class="row">${flagImg(c)} ${U.esc(c.name)} <span class="sp"></span><span class="dim">${U.fmt((w.cas[c.tag]||0)*1000,1)} casualties</span></div>`).join('');
 UI.event({title:w.name,icon:'⚔',html:`<div class="grid2"><div><h3 style="color:var(--gold)">Attackers</h3>${L(w.att)}</div><div><h3 style="color:var(--gold)">Defenders</h3>${L(w.def)}</div></div><p>War score (your side): <b class="${sc>=0?'pos':'neg'}">${sc}</b> · Battles fought: ${w.battles}</p><p class="hint">Started ${fmtDate(w.start)}</p>`,options:[{t:'Negotiate peace…',f:()=>UI.openPeace(w)},{t:'Close'}]});};
UI.openPeace=function(w,forced){const side=w.att.includes(G.player)?'att':'def';const foes=side==='att'?w.def:w.att;const mine=side==='att'?w.att:w.def;const sc=SIM.warScore(G,w,side);
 const occ=G.provinces.filter(p=>p&&foes.includes(p.owner)&&mine.includes(p.ctrl));const leader=mine[0]===G.player;
 const box=UI.modal(`<div class="mhead"><span class="ic">🕊</span><h2>Peace Conference — ${U.esc(w.name)}</h2></div><div class="mbody"><p>War score: <b class="${sc>=0?'pos':'neg'}">${sc}</b>${forced?' — <b class="pos">the enemy has capitulated</b>':''}. Select demands; the cost must not exceed the war score.</p>
 <div style="max-height:260px;overflow:auto;border:1px solid var(--line);padding:6px">${occ.length?occ.map(p=>`<label class="row" style="padding:2px 0"><input type="checkbox" class="pz" value="${p.id}" checked> ${flagImg(G.countries[p.owner])} ${U.esc(p.name)} <span class="sp"></span><span class="dim">${U.fmt(p.pop*1e6,1)} pop · cost ${provCost(p)}</span></label>`).join(''):'<span class="dim">No enemy provinces occupied.</span>'}</div>
 <div class="row wrap" style="margin-top:10px"><label><input type="checkbox" id="pzPup"> Make puppet (30)</label><label><input type="checkbox" id="pzReg"> Regime change (25)</label><label><input type="checkbox" id="pzRep"> War reparations (15)</label></div>
 <p>Total cost: <b id="pzCost">0</b> / available: <b>${forced?999:Math.max(0,sc)}</b></p></div><div class="mopts"><button class="btn green" id="pzSend">Send peace offer</button><button class="btn" id="pzWhite">Offer white peace</button><button class="btn" id="pzCancel">Continue the war</button></div>`,true);
 const calc=()=>{let s=0;box.querySelectorAll('.pz:checked').forEach(c=>s+=provCost(G.provinces[+c.value]));if($('pzPup').checked)s+=30;if($('pzReg').checked)s+=25;if($('pzRep').checked)s+=15;$('pzCost').textContent=s;return s;};box.querySelectorAll('input').forEach(i=>i.onchange=calc);calc();
 $('pzSend').onclick=()=>{const cost=calc();const avail=forced?999:Math.max(0,sc)+(G.difficulty===0?20:0);const annex=[...box.querySelectorAll('.pz:checked')].map(c=>+c.value);
  if(cost>avail&&!(G.cheats&&G.cheats.forcePeace)){UI.toast('The enemy rejects your demands.','bad');return;}UI.closeModal();makePeace(G,w,side,{annex,puppet:$('pzPup').checked,regime:$('pzReg').checked,reparations:$('pzRep').checked});R.refreshAll();UI.refreshAll();};
 $('pzWhite').onclick=()=>{const theirs=SIM.warScore(G,w,side==='att'?'def':'att');if(theirs>25&&!(G.cheats&&G.cheats.forcePeace)){UI.toast('The enemy believes it is winning and refuses.','bad');return;}UI.closeModal();makePeace(G,w,side,{white:true});UI.refreshAll();};
 $('pzCancel').onclick=()=>UI.closeModal();};
function provCost(p){return Math.max(1,Math.round(3+Math.sqrt(p.pop)*6+(p.isCapital?10:0)));}

UI.nukeConfirm=function(id){const p=G.provinces[id];const me=G.countries[G.player];const t=G.countries[p.owner];
 UI.event({title:'NUCLEAR LAUNCH AUTHORIZATION',icon:'☢',html:`<p>Target: <b>${U.esc(p.name)}</b>${t?`, ${flagImg(t)} ${U.esc(t.name)}`:''}<br>Population at risk: <b class="neg">${U.fmt(p.pop*1e6,1)}</b><br>Warheads available: <b>${G.cheats&&G.cheats.infiniteNukes?'∞':me.nukes}</b>${t&&t.missileDefense?`<br>Enemy missile defense: ${Math.round(t.missileDefense*100)}% intercept chance`:''}</p><p class="neg">This will start a war, devastate the region, spread fallout and may trigger nuclear retaliation${t&&t.nukes?` — ${t.name} has ${t.nukes} warheads`:''}. Global opinion of your nation will collapse.</p><div class="row">Warheads: <input type="number" id="nkN" value="1" min="1" max="20" style="width:60px"></div>`,options:[{t:'☢ LAUNCH',f:()=>{const n=+($('nkN')?$('nkN').value:1)||1;launchNuke(G,G.player,id,Math.max(1,Math.min(20,n)));UI.refreshAll();}},{t:'Abort'}]});};

UI.electionResult=function(c,won,share){if(won){UI.event({title:'Election Victory!',icon:'🗳',text:`${c.leader.name} has won re-election with ${Math.round(share*100)}% of the vote. The mandate is renewed.`,options:[{t:'Excellent.',f:()=>{c.legitimacy+=5;}}]});return;}
 UI.event({title:'Election Defeat',icon:'🗳',text:`The opposition has won the election with ${Math.round((1-share)*100)}% of the vote. ${c.leader.name} is expected to hand over power.`,options:[
  {t:'Respect the result (new leader takes office; you keep playing the nation)',f:()=>{const opp=c.parties.filter(p=>!p.ruling)[0];c.parties.forEach(p=>p.ruling=false);if(opp)opp.ruling=true;c.leader=makeLeader((c.gov==='PARL'||c.gov==='CMON'?'PM ':'President ')+genName(c.tag,G.era),c.tag,G.era,c.gov);c.leader.real=false;c.legitimacy+=8;UI.event({title:'New Leader',icon:'👤',text:`${c.leader.name} takes office. Customize the new leader?`,options:[{t:'Customize',f:()=>UI.openLeaderCreator(true)},{t:'Keep'}]});}},
  {t:'Refuse to leave office (authoritarian turn)',f:()=>{c.gov='DICT';c.laws.elections='none';c.legitimacy-=40;c.stability-=20;c.approval-=15;c.nextElection=null;for(const t in G.countries)if(GOVS[G.countries[t].gov].dem)G.countries[t].relations[c.tag]-=40;UI.toast('You have seized power. The democratic world condemns you.','bad');}},
  {t:'Contest the result in court',f:()=>{if(Math.random()<0.25){UI.toast('The courts overturn the result in your favour!','good');c.legitimacy-=10;}else{UI.toast('The courts uphold the result. You must step down.','bad');c.leader=makeLeader('President '+genName(c.tag,G.era),c.tag,G.era,c.gov);c.leader.real=false;}}}]});};
UI.gameOver=function(msg){UI.event({title:'Your Nation Has Fallen',icon:'☠',text:msg+' You may continue as another nation.',options:[{t:'Choose another nation',f:()=>UI.pickNewTag()},{t:'Return to main menu',f:()=>MAIN.toMenu()}]});};
UI.pickNewTag=function(){const alive=Object.values(G.countries).filter(c=>c.alive).sort((a,b)=>b.gdp-a.gdp).slice(0,40);UI.event({title:'Continue as…',icon:'🌐',text:'Pick a nation:',options:alive.map(c=>({t:c.name,f:()=>switchTag(G,c.tag)}))});};

UI.refreshAll=function(){UI.updateTop();UI.updateOutliner();UI.renderPanel();UI.renderRight();UI.updateUnitBar();R.updateLookup();R.labelsDirty=true;};

// ---------- leader creator ----------
UI.openLeaderCreator=function(fromGame,onDone){const c=G.countries[G.player];const base=JSON.parse(JSON.stringify(c.leader));
 const L=Object.assign({name:base.name,title:base.title||'President',age:base.age||50,female:!!base.female,traits:base.traits.filter(t=>TRAITS[t]&&!TRAITS[t].hidden).slice(0,6),skills:Object.assign({},base.skills),health:base.health||80,charisma:base.charisma||60,popularity:50,ideology:Object.assign({econ:0,soc:0},base.ideology),religion:base.religion||'Secular',background:base.background||'Career politician',education:base.education||'University',ethnicity:base.ethnicity||'Majority',motto:base.motto||'',portrait:Object.assign({},base.portrait)},{});
 let tab='identity';const SKP=60;
 const box=UI.modal(`<div class="mhead"><span class="ic">👤</span><h2>Leader Designer</h2><span class="sp"></span><button class="btn" id="lcRand">🎲 Randomize</button></div><div id="creator"><div class="left"><div id="lcPortrait" class="portrait" style="width:220px;margin:0 auto"></div><h3 id="lcName" style="font-family:var(--serif);color:var(--gold2);margin:10px 0 0"></h3><div class="dim" id="lcSub"></div><div id="lcTraitsMini" style="margin-top:8px"></div><div id="lcSkillsMini" style="margin-top:8px;text-align:left"></div></div><div><div class="tabs">${['identity','appearance','traits','skills','attributes'].map(t=>`<div class="tab" data-t="${t}">${t[0].toUpperCase()+t.slice(1)}</div>`).join('')}</div><div class="tc" id="lcTab"></div></div></div><div class="mopts" style="flex-direction:row;justify-content:flex-end;padding-top:12px"><button class="btn" id="lcCancel">Cancel</button><button class="btn gold" id="lcOk">✔ Confirm Leader</button></div>`,true);
 const skillSum=()=>Object.values(L.skills).reduce((a,b)=>a+b,0);
 const tpts=()=>L.traits.reduce((s,t)=>s+(TRAITS[t].c||0),0);
 const draw=()=>{L.portrait.female=L.female;L.portrait.age=L.age;$('lcPortrait').innerHTML=renderPortrait(L.portrait,flagColors(c),220);$('lcName').textContent=L.name;$('lcSub').textContent=`${L.title} · Age ${L.age} · ${L.female?'Female':'Male'}`;$('lcTraitsMini').innerHTML=L.traits.map(t=>`<span class="trait">${TRAITS[t].i} ${TRAITS[t].n}</span>`).join('');$('lcSkillsMini').innerHTML=Object.entries(L.skills).map(([k,v])=>`<div class="hbar"><span>${k}</span><div class="bar"><div style="width:${v*5}%"></div></div><b>${v}</b></div>`).join('');
  box.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.dataset.t===tab));const tc=$('lcTab');
  if(tab==='identity'){tc.innerHTML=`<div class="grid2"><label>Name<br><input type="text" id="lcN" value="${U.esc(L.name)}" style="width:100%"></label><label>Title<br><select id="lcT" style="width:100%">${['President','Prime Minister','Chancellor','King','Queen','Emperor','Empress','Sultan','Emir','Supreme Leader','General Secretary','Chairman','Premier','Pharaoh','Caesar','Khan','Tsar','Shah','Shogun','Grand Duke','Prince','Chief','Commander','Generalissimo','Consul','Doge','Caliph','Maharaja','Protector','Leader'].map(x=>`<option ${x===L.title?'selected':''}>${x}</option>`).join('')}</select></label>
   <label>Gender<br><select id="lcG" style="width:100%"><option value="m" ${!L.female?'selected':''}>Male</option><option value="f" ${L.female?'selected':''}>Female</option></select></label><label>Age: <b id="lcAv">${L.age}</b><br><input type="range" id="lcA" min="18" max="100" value="${L.age}"></label>
   <label>Religion<br><select id="lcR" style="width:100%">${['Secular','Christian (Catholic)','Christian (Protestant)','Christian (Orthodox)','Muslim (Sunni)','Muslim (Shia)','Jewish','Hindu','Buddhist','Sikh','Shinto','Taoist','Animist','Zoroastrian','Atheist','Pagan (Old Gods)','Spiritual'].map(x=>`<option ${x===L.religion?'selected':''}>${x}</option>`).join('')}</select></label>
   <label>Ethnic background<br><select id="lcE" style="width:100%">${['Majority','Minority','Immigrant family','Indigenous','Mixed heritage','Diaspora returnee','Foreign-born'].map(x=>`<option ${x===L.ethnicity?'selected':''}>${x}</option>`).join('')}</select></label>
   <label>Education<br><select id="lcEd" style="width:100%">${['None','Secondary school','University','Military academy','Law school','PhD','Seminary','Ivy League / Oxbridge','Self-taught'].map(x=>`<option ${x===L.education?'selected':''}>${x}</option>`).join('')}</select></label>
   <label>Career before power<br><select id="lcB" style="width:100%">${['Career politician','Military officer','Business executive','Lawyer','Activist','Journalist','Academic','Celebrity / entertainer','Intelligence officer','Doctor','Engineer','Union leader','Religious cleric','Royal heir','Revolutionary','Farmer'].map(x=>`<option ${x===L.background?'selected':''}>${x}</option>`).join('')}</select></label></div>
   <h3 style="margin-top:12px">Ideology</h3><div class="hbar"><span>Economic: ${L.ideology.econ<-20?'Left':L.ideology.econ>20?'Right':'Centre'}</span><input type="range" id="lcIe" min="-100" max="100" value="${L.ideology.econ}"><b>${L.ideology.econ}</b></div><div class="hbar"><span>Social: ${L.ideology.soc<-20?'Liberal':L.ideology.soc>20?'Authoritarian':'Moderate'}</span><input type="range" id="lcIs" min="-100" max="100" value="${L.ideology.soc}"><b>${L.ideology.soc}</b></div>
   <label>Personal motto<br><input type="text" id="lcM" value="${U.esc(L.motto)}" style="width:100%" placeholder="e.g. Strength through unity"></label>`;
   $('lcN').oninput=e=>{L.name=e.target.value;draw2();};$('lcT').onchange=e=>{L.title=e.target.value;draw2();};$('lcG').onchange=e=>{L.female=e.target.value==='f';draw();};$('lcA').oninput=e=>{L.age=+e.target.value;$('lcAv').textContent=L.age;draw2();};
   $('lcR').onchange=e=>L.religion=e.target.value;$('lcE').onchange=e=>L.ethnicity=e.target.value;$('lcEd').onchange=e=>L.education=e.target.value;$('lcB').onchange=e=>L.background=e.target.value;$('lcIe').onchange=e=>{L.ideology.econ=+e.target.value;draw();};$('lcIs').onchange=e=>{L.ideology.soc=+e.target.value;draw();};$('lcM').oninput=e=>L.motto=e.target.value;}
  if(tab==='appearance'){let h='';for(const k in PORTRAIT_OPTS){const o=PORTRAIT_OPTS[k];const cur=L.portrait[k];const isCol=o.v[0][0]==='#';
    if(isCol){h+=`<div class="app"><span>${o.n}</span><span></span><div class="swatches">${o.v.map((v,i)=>`<div class="sw ${(cur===i||cur===v)?'on':''}" data-k="${k}" data-i="${i}" style="background:${v}"></div>`).join('')}</div><span></span></div>`;}
    else{const idx=typeof cur==='number'?cur:Math.max(0,o.v.indexOf(cur));h+=`<div class="app"><span>${o.n}</span><button class="btn sm" data-k="${k}" data-d="-1">◀</button><div class="val">${o.v[idx]}</div><button class="btn sm" data-k="${k}" data-d="1">▶</button></div>`;}}
   tc.innerHTML=h;tc.querySelectorAll('.sw').forEach(s=>s.onclick=()=>{const k=s.dataset.k;const o=PORTRAIT_OPTS[k];L.portrait[k]=(k==='eyes')?o.v[+s.dataset.i]:+s.dataset.i;draw();});
   tc.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;const o=PORTRAIT_OPTS[k];let cur=L.portrait[k];let idx=typeof cur==='number'?cur:Math.max(0,o.v.indexOf(cur));idx=(idx+(+b.dataset.d)+o.v.length)%o.v.length;L.portrait[k]=(k==='face'||k==='brows'||k==='nose')?o.v[idx]:idx;draw();});}
  if(tab==='traits'){tc.innerHTML=`<p class="hint">Choose up to 6 traits. Trait points used: <b>${tpts()}</b> / 14. Positive traits cost points; negative traits refund them.</p><div class="tgrid">${Object.entries(TRAITS).filter(([k,t])=>!t.hidden).map(([k,t])=>`<div class="tcard ${L.traits.includes(k)?'on':''}" data-t="${k}"><b>${t.i} ${t.n}</b><small>${t.d}</small><br><small>${Object.entries(t.m).map(([a,b])=>`${a} ${b>0?'+':''}${b}`).join(', ')}</small><br><small style="color:var(--gold)">Cost ${t.c}</small></div>`).join('')}</div>`;
   tc.querySelectorAll('.tcard').forEach(e=>e.onclick=()=>{const k=e.dataset.t;if(L.traits.includes(k))L.traits=L.traits.filter(x=>x!==k);else{if(L.traits.length>=6){UI.toast('Max 6 traits','bad');return;}if(tpts()+TRAITS[k].c>14){UI.toast('Not enough trait points','bad');return;}L.traits.push(k);}draw();});}
  if(tab==='skills'){tc.innerHTML=`<p class="hint">Distribute skill points (0–20 each). Points used: <b>${skillSum()}</b> / ${SKP}</p>${Object.keys(L.skills).map(k=>`<div class="hbar" style="grid-template-columns:120px 1fr 40px"><span style="text-transform:capitalize">${k}</span><input type="range" min="0" max="20" value="${L.skills[k]}" data-s="${k}"><b>${L.skills[k]}</b></div>`).join('')}<p class="hint">Diplomacy → relations & treaties · Martial → combat · Stewardship → economy · Intrigue → spies & coups · Learning → research · Prowess → personal safety</p>`;
   tc.querySelectorAll('[data-s]').forEach(r=>r.onchange=()=>{const k=r.dataset.s;const others=skillSum()-L.skills[k];L.skills[k]=Math.max(0,Math.min(+r.value,SKP-others));draw();});}
  if(tab==='attributes'){tc.innerHTML=`${[['health','Health'],['charisma','Charisma'],['popularity','Starting popularity']].map(([k,n])=>`<div class="hbar" style="grid-template-columns:150px 1fr 40px"><span>${n}</span><input type="range" min="10" max="100" value="${L[k]}" data-a="${k}"><b>${L[k]}</b></div>`).join('')}<label style="display:block;margin-top:10px"><input type="checkbox" id="lcImm" ${L.traits.includes('immortal')?'checked':''}> Immortal leader (cheat)</label>`;
   tc.querySelectorAll('[data-a]').forEach(r=>r.onchange=()=>{L[r.dataset.a]=+r.value;draw();});$('lcImm').onchange=e=>{if(e.target.checked)L.traits.push('immortal');else L.traits=L.traits.filter(t=>t!=='immortal');};}
 };
 const draw2=()=>{$('lcName').textContent=L.name;$('lcSub').textContent=`${L.title} · Age ${L.age} · ${L.female?'Female':'Male'}`;};
 box.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{tab=t.dataset.t;draw();});
 $('lcRand').onclick=()=>{L.female=Math.random()<0.45;L.portrait=randomPortrait(Math.floor(Math.random()*1e9),c.tag,L.female,L.age,c.gov,G.era);L.name=genName(c.tag,G.era);const pool=Object.keys(TRAITS).filter(k=>!TRAITS[k].hidden);L.traits=[];while(L.traits.length<4){const t=U.pick(pool);if(!L.traits.includes(t)&&tpts()+TRAITS[t].c<=14)L.traits.push(t);}const ks=Object.keys(L.skills);ks.forEach(k=>L.skills[k]=0);for(let i=0;i<SKP;i++){const k=U.pick(ks);if(L.skills[k]<20)L.skills[k]++;}draw();};
 $('lcCancel').onclick=()=>{UI.closeModal();if(onDone)onDone();};
 $('lcOk').onclick=()=>{const nl=Object.assign({},c.leader,{name:L.name||'Leader',title:L.title,full:L.title+' '+L.name,age:L.age,female:L.female,traits:L.traits,skills:L.skills,health:L.health,charisma:L.charisma,popularity:L.popularity,ideology:L.ideology,religion:L.religion,background:L.background,education:L.education,ethnicity:L.ethnicity,motto:L.motto,portrait:L.portrait,real:false,custom:true});c.leader=nl;c.approval=U.lerp(c.approval,L.popularity,0.5);recomputeAll(G);UI.closeModal();UI.toast(`${nl.title} ${nl.name} takes power!`,'good');if(onDone)onDone();UI.refreshAll();};
 draw();};

// ---------- map input ----------
UI.bindInput=function(){
 const cv=R.canvas;let down=null,moved=false,box=null;
 cv.addEventListener('mousedown',e=>{if(e.button===0){down={x:e.clientX,y:e.clientY,shift:e.shiftKey};moved=false;}if(e.button===1){down={x:e.clientX,y:e.clientY,pan:true};}});
 window.addEventListener('mousemove',e=>{if(down){const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.abs(dx)+Math.abs(dy)>4)moved=true;if(moved&&down.shift){box=box||document.createElement('div');if(!box.parentNode){box.style.cssText='position:fixed;border:1px solid #ffd54a;background:rgba(255,213,74,.1);z-index:15;pointer-events:none';document.body.appendChild(box);}box.style.left=Math.min(down.x,e.clientX)+'px';box.style.top=Math.min(down.y,e.clientY)+'px';box.style.width=Math.abs(dx)+'px';box.style.height=Math.abs(dy)+'px';return;}if(moved){R.pan(e.clientX-(down.lx||down.x),e.clientY-(down.ly||down.y));down.lx=e.clientX;down.ly=e.clientY;}}
  if(e.target===cv&&MAIN.state==='game'||MAIN.state==='pick'){const id=R.pickProvince(e.clientX,e.clientY);if(R.mapMat)R.mapMat.uniforms.hoverId.value=id||-1;UI.hover=id;}});
 window.addEventListener('mouseup',e=>{if(!down)return;const d=down;down=null;
  if(box&&box.parentNode){const r=box.getBoundingClientRect();box.remove();box=null;if(R.stacks){UI.sel.units=[];for(const s of R.stacks.values()){if(s.owner!==G.player)continue;const pr=R.project(s.wp.lon,s.wp.lat);if(pr.x>=r.left&&pr.x<=r.right&&pr.y>=r.top&&pr.y<=r.bottom)UI.sel.units.push(...s.units);}UI.updateUnitBar();}return;}
  if(!moved&&e.button===0&&e.target===cv){const id=R.pickProvince(e.clientX,e.clientY);UI.onMapClick(id,e);}});
 cv.addEventListener('contextmenu',e=>{e.preventDefault();if(MAIN.state!=='game')return;const id=R.pickProvince(e.clientX,e.clientY);if(!id)return;if(UI.target){UI.target=null;$('targetBanner')&&$('targetBanner').remove();document.body.classList.remove('targetMode');return;}
  const own=UI.sel.units.filter(u=>u.owner===G.player);let ok=0;for(const u of own){if(orderMove(G,u,id))ok++;}if(own.length){if(!ok)UI.toast('No path to that province','bad');else if(window.AUDIO)AUDIO.sfx('click');}});
 cv.addEventListener('wheel',e=>{e.preventDefault();R.zoomBy(e.deltaY>0?1.15:0.87,e.clientX,e.clientY);},{passive:false});
 const keys={};window.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'||e.target.tagName==='TEXTAREA'){if(e.key==='Escape')e.target.blur();return;}keys[e.key.toLowerCase()]=true;
  if(MAIN.state!=='game')return;
  if(e.key===' '){e.preventDefault();UI.setSpeed(UI.speed?0:(UI.lastSpeed||2));if(UI.speed)UI.lastSpeed=UI.speed;}
  if(e.key>='1'&&e.key<='5'){UI.setSpeed(+e.key);UI.lastSpeed=+e.key;}
  if(e.key==='+'||e.key==='='){UI.setSpeed(Math.min(5,UI.speed+1));}if(e.key==='-'){UI.setSpeed(Math.max(0,UI.speed-1));}
  if(e.key==='`'||e.key==='~'){e.preventDefault();CHEATS.toggleConsole();}
  if(e.key==='Escape'){if(UI.modalOpen)return;if(UI.target){UI.target=null;$('targetBanner')&&$('targetBanner').remove();return;}if(UI.sel.units.length){UI.sel.units=[];UI.updateUnitBar();return;}if(UI.panel){UI.closePanel();return;}MAIN.pauseMenu();}
  if(e.key==='h'||e.key==='H'){const c=G.countries[G.player];const p=G.provinces[c.capital];if(p)R.lookAt(p.lon,p.lat,18);}
  if(e.key==='m'||e.key==='M'){const i=UI.MODES.findIndex(m=>m[0]===R.mapMode);R.mapMode=UI.MODES[(i+1)%UI.MODES.length][0];R.updateLookup();UI.buildModes();}
  if(e.key==='l'||e.key==='L')UI.openPanel('ledger');
  const fk={F1:'gov',F2:'leader',F3:'economy',F4:'industry',F5:'laws',F6:'military',F7:'nuclear',F8:'diplomacy',F9:'research',F10:'intel',F11:'citizens'}[e.key];if(fk){e.preventDefault();UI.openPanel(fk);}
  if(e.key==='Delete'&&UI.sel.units.length)$('ubDisband')&&$('ubDisband').click();});
 window.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
 UI.keys=keys;
 $('minimap').addEventListener('mousedown',e=>{const r=e.target.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*360-180,y=90-(e.clientY-r.top)/r.height*180;R.lookAt(x,y);});
 document.querySelectorAll('.spd').forEach(b=>b.onclick=()=>{UI.setSpeed(+b.dataset.spd);if(UI.speed)UI.lastSpeed=UI.speed;});
 $('tbFlag').onclick=()=>UI.openPanel('gov');$('btnMenu').onclick=()=>MAIN.pauseMenu();
 $('musNext').onclick=()=>{AUDIO.init();if(AUDIO.mode==='custom')AUDIO.playCustom(AUDIO.customIdx+1);else{if(AUDIO.mode==='off')AUDIO.mode='classical';AUDIO.nextTrack();}};$('musPrev').onclick=()=>{AUDIO.init();if(AUDIO.mode==='custom')AUDIO.playCustom(AUDIO.customIdx-1);else AUDIO.nextTrack();};
 $('musicFiles').onchange=e=>{AUDIO.init();AUDIO.loadCustom(e.target.files);UI.renderPanel();};
};
UI.keyPan=function(dt){const k=UI.keys||{};const s=R.cam.th*1.1*dt*60;if(k['w']||k['arrowup'])R.pan(0,-s);if(k['s']||k['arrowdown'])R.pan(0,s);if(k['a']||k['arrowleft'])R.pan(-s,0);if(k['d']||k['arrowright'])R.pan(s,0);if(k['q'])R.cam.yaw+=dt*1.2;if(k['e'])R.cam.yaw-=dt*1.2;if(k['pageup'])R.zoomBy(1-dt*2);if(k['pagedown'])R.zoomBy(1+dt*2);};
UI.onMapClick=function(id,e){
 if(MAIN.state==='pick'){if(id&&G.provinces[id].owner)MAIN.previewCountry(G.provinces[id].owner);return;}
 if(UI.target){const t=UI.target;if(id){t.fn(id);}if(!t.multi){UI.target=null;$('targetBanner')&&$('targetBanner').remove();document.body.classList.remove('targetMode');}return;}
 if(!e.shiftKey&&UI.sel.units.length){UI.sel.units=[];UI.updateUnitBar();}
 UI.selectProvince(id);
};
UI.targetMode=function(label,fn,multi){UI.target={fn,multi};let b=$('targetBanner');if(!b){b=document.createElement('div');b.id='targetBanner';document.body.appendChild(b);}b.textContent=label+' — click a province (right-click / Esc to cancel)';document.body.classList.add('targetMode');};
