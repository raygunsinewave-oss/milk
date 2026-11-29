'use strict';
// ======================= BOOT, MENUS, GAME LOOP, SAVE/LOAD =======================
const MAIN={state:'loading',autosave:true};window.MAIN=MAIN;window.G=null;
const tick=()=>new Promise(r=>setTimeout(r,16));
const prog=(p,m)=>{$('loadBar').style.width=(p*100)+'%';$('loadMsg').textContent=m;};

MAIN.boot=async function(){
 try{
 prog(0.05,'Surveying the borders of '+WORLD_GEO.length+' nations…');await tick();
 const geo=WORLD_GEO;const R0=rasterCountries(geo);MAIN.raster=R0;
 prog(0.25,'Drawing provinces…');await tick();
 const EUR=new Set('GBR IRL FRA DEU ITA ESP PRT NLD BEL LUX CHE AUT POL CZE SVK HUN ROU BGR GRC SRB HRV SVN BIH MNE ALB MKD XKX MDA UKR BLR LTU LVA EST FIN SWE NOR DNK ISL TUR CYP ISR LBN SYR JOR PSE IRQ GEO ARM AZE KOR PRK JPN TWN'.split(' '));const rows=parseTable();
 const target=(id,area)=>{const r=rows.find(x=>x.tag===id);const pop=r?r.pop:1;let k=area/(EUR.has(id)?38000:70000)+Math.sqrt(pop)*0.9;if(id==='ATA')k=6;if(id==='GRL')k=5;return U.clamp(Math.round(k),1,110);};
 const {P,provs}=buildProvinces(geo,R0,target);
 MAIN.provRaster=P;MAIN.provs=provs;MAIN.geo=geo;MAIN.geoIds=new Set(geo.map(f=>f.id));
 prog(0.5,'Raising mountains and carving rivers ('+(provs.length-1)+' provinces)…');await tick();
 const terrain=buildTerrain(R0,geo);MAIN.terrain=terrain;
 prog(0.7,'Assembling governments…');await tick();
 MAIN.newG(SCENARIOS.find(s=>s.id==='modern'),null,1);
 prog(0.82,'Rendering the world…');await tick();
 R.init($('mapWrap'));R.buildMap(G,terrain);
 prog(0.95,'Briefing the generals…');await tick();
 UI.bindInput();
 $('loading').classList.add('hidden');MAIN.toMenu();
 requestAnimationFrame(MAIN.loop);
 }catch(e){console.error(e);$('loadMsg').textContent='Error: '+e.message;}
};

MAIN.newG=function(scn,player,difficulty,customYear){
 for(const p of MAIN.provs){if(!p)continue;p.gdp=undefined;p.isCapital=false;p.build=null;p.owner=null;p.ctrl=null;p.core=null;}
 const m=scn.date.match(/(\d+)\s+(\w{3})/);let mo=0,d=1;if(m&&MONTHS.includes(m[2])){d=+m[1];mo=MONTHS.indexOf(m[2]);}
 window.G={date:{y:customYear||scn.year,m:mo,d,h:8},provinces:MAIN.provs,provRaster:MAIN.provRaster,geo:MAIN.geo,geoIds:MAIN.geoIds,countries:{},units:[],wars:[],news:[],cheats:{},difficulty:difficulty===undefined?1:difficulty,player:player,era:scn.era,scenario:scn.id,nukesDetonated:0,nukeDeaths:0,corps:[]};
 setupWorld(G,scn);
 G.fired={};if(customYear&&window.EVENTS)EVENTS.scripted.forEach((e,i)=>{if(e.scn===scn.id&&e.y<customYear)G.fired[i]=1;});
 if(scn.modern){G.corps=CORPS.filter(c=>G.countries[c[1]]).map((c,i)=>({id:i,name:c[0],owner:c[1],sector:c[2],rev:c[3],emp:c[4]}));}
 SIM.buildCoastIndex(G);recomputeAll(G);
 // initial monthly pass for derived stats
 for(const t in G.countries){const c=G.countries[t];if(!c.alive||!c.mods)continue;c.groups=citizenGroups(c);c.lastRevenue=c.gdp*c.taxRate/12;c.lastSpend=c.lastRevenue*1.02;c.researchRate=0;}
 news(G,`The world in ${fmtDate(G.date)}: ${scn.name}.`,'info');
};

// ---------------- menus ----------------
MAIN.toMenu=function(){MAIN.state='menu';['hud','scenarioScreen','countryScreen'].forEach(i=>$(i).classList.add('hidden'));$('menu').classList.remove('hidden');$('modal').classList.add('hidden');UI.modalOpen=false;
 if(G&&G.player){MAIN.newG(SCENARIOS.find(s=>s.id==='modern'),null,1);R.ownerIndex={};R.resetCities(G);R.refreshAll();}
 R.cam.th=95;R.cam.tx=20;R.cam.tz=-35;R.showLabels=true;
 $('btnContinue').style.display=MAIN.slotMeta(0)?'block':'none';
 $('btnNew').onclick=()=>{AUDIO.init();if(!AUDIO.track&&AUDIO.mode==='classical')AUDIO.play(AUDIO.PIECES[1]);MAIN.scenarioScreen();};
 $('btnContinue').onclick=()=>{AUDIO.init();MAIN.load(0);};
 $('btnLoad').onclick=()=>{AUDIO.init();MAIN.loadMenu();};
 $('btnSettingsM').onclick=()=>{AUDIO.init();UI.event({title:'Settings',icon:'⚙',html:`<label>Music <input type="range" id="msv" min="0" max="100" value="${AUDIO.vol*100}"></label><br><label><input type="checkbox" id="msq" ${R.quality?'checked':''}> High-detail terrain mesh (restart)</label><br><button class="btn" id="msm">📁 Load my own music…</button>`,options:[{t:'Done'}]});$('msv').oninput=e=>AUDIO.setVol(e.target.value/100);$('msm').onclick=()=>$('musicFiles').click();$('msq').onchange=e=>{R.quality=e.target.checked?1:0;};};
 $('btnHelp').onclick=()=>MAIN.help();
 $('btnQuit').onclick=()=>{window.close();UI.toast('Close this window to quit.','info');};
 $('loadFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{MAIN.applySave(JSON.parse(r.result));}catch(x){UI.toast('Invalid save file','bad');}};r.readAsText(f);e.target.value='';};
};
MAIN.scenarioScreen=function(){$('menu').classList.add('hidden');const s=$('scenarioScreen');s.classList.remove('hidden');let cur=SCENARIOS[SCENARIOS.length-1],diff=1,custom='';
 const draw=()=>{$('scList').innerHTML=`<div class="ph"><h2>Start Date</h2></div>`+SCENARIOS.slice().reverse().map(x=>`<div class="scItem ${x===cur?'on':''}" data-id="${x.id}"><b>${x.date}</b><small>${x.name}</small></div>`).join('')+`<div class="sec"><h3>Custom year</h3><input type="number" id="cy" placeholder="e.g. 1600 or -1200" value="${custom}" style="width:100%"><p class="hint">Any year from 3000 BC to today. Borders come from the nearest earlier scenario.</p></div>`;
  $('scDetail').innerHTML=`<h2>${cur.name}</h2><div class="dim" style="font-family:var(--serif);letter-spacing:2px">${custom?('Year '+(custom<0?(-custom)+' BC':custom)+' · using '+cur.date+' borders'):cur.date} · ${ERA_INFO[cur.era].name} Era</div><p style="font-size:14px;line-height:1.6;max-width:760px">${cur.desc}</p>
  ${cur.realms?`<div>${cur.realms.slice(0,24).map(r=>`<span class="pill"><span class="ccell" style="background:${r[4]}"></span>${U.esc(r[1])} — ${U.esc(r[3])}</span>`).join('')}</div>`:'<p>All '+Object.keys(G.countries).length+' modern nations with their real heads of state, cabinets and flags, plus insurgent and militant movements as playable or AI factions.</p>'}
  <h3 style="color:var(--gold);letter-spacing:2px;margin-top:18px">AI DIFFICULTY</h3><div class="diffs">${DIFFICULTIES.map((d,i)=>`<div class="diff ${i===diff?'on':''}" data-d="${i}"><b>${['I','II','III','IV'][i]} · ${d.n}</b><p>${d.d}</p></div>`).join('')}</div>
  <div class="row" style="margin-top:18px"><button class="btn" id="scBack">← Back</button><span class="sp"></span><button class="btn gold" id="scNext" style="padding:10px 26px;font-size:14px">Choose Nation →</button></div>`;
  s.querySelectorAll('.scItem').forEach(e=>e.onclick=()=>{cur=SCENARIOS.find(x=>x.id===e.dataset.id);custom='';draw();});
  s.querySelectorAll('.diff').forEach(e=>e.onclick=()=>{diff=+e.dataset.d;draw();});
  $('cy').onchange=e=>{const y=+e.target.value;if(!y){custom='';draw();return;}custom=y;const pool=SCENARIOS.filter(x=>x.year<=y);cur=pool.length?pool[pool.length-1]:SCENARIOS[0];draw();};
  $('scBack').onclick=()=>{s.classList.add('hidden');$('menu').classList.remove('hidden');};
  $('scNext').onclick=()=>{s.classList.add('hidden');MAIN.newG(cur,null,diff,custom||undefined);R.ownerIndex={};R.resetCities(G);R.refreshAll();MAIN.pickScreen();};};
 draw();};
MAIN.pickScreen=function(){MAIN.state='pick';const s=$('countryScreen');s.classList.remove('hidden');let q='',nsa=false,sortK='gdp';
 const draw=()=>{const list=Object.values(G.countries).filter(c=>c.alive&&c._prov&&c._prov.length&&(nsa||!c.isNSA)&&(!q||(c.name+' '+c.leader.name+' '+c.tag).toLowerCase().includes(q))).sort((a,b)=>sortK==='name'?a.name.localeCompare(b.name):sortK==='pop'?b.pop-a.pop:sortK==='mil'?(b.str||0)-(a.str||0):b.gdp-a.gdp);
  $('cList').innerHTML=list.map(c=>`<div class="cRow ${MAIN.pick===c.tag?'on':''}" data-t="${c.tag}">${flagImg(c)}<div class="nm"><b>${U.esc(c.name)}</b><small>${U.esc(c.leader.title)} ${U.esc(c.leader.name)}</small></div><span class="dim">${U.money(c.gdp)}</span></div>`).join('');
  $('cList').querySelectorAll('.cRow').forEach(e=>e.onclick=()=>MAIN.previewCountry(e.dataset.t));};
 $('cSearch').oninput=e=>{q=e.target.value.toLowerCase();draw();};$('cNSA').onchange=e=>{nsa=e.target.checked;draw();};$('cSort').onchange=e=>{sortK=e.target.value;draw();};
 MAIN.drawPickList=draw;draw();MAIN.previewCountry(MAIN.pick&&G.countries[MAIN.pick]?MAIN.pick:(G.countries.USA?'USA':Object.keys(G.countries)[0]));};
MAIN.previewCountry=function(tag){const c=G.countries[tag];if(!c)return;MAIN.pick=tag;const p=G.provinces[c.capital];if(p)R.lookAt(p.lon,p.lat,Math.max(14,Math.min(60,Math.sqrt(c._area||1e5)/40)));R.mapMat.uniforms.selOwner.value=R.ownerIdx(tag);
 const wars=warsOf(G,tag);
 $('cFoot').innerHTML=`<div class="pickCard">${portraitOf(c,null,90)}<div style="flex:1"><div class="row">${flagImg(c)}<b style="font-family:var(--serif);color:var(--gold2);font-size:15px">${U.esc(c.name)}</b></div><div>${U.esc(c.leader.title)} <b>${U.esc(c.leader.name)}</b></div><div class="dim">${GOVS[c.gov].name}</div>
  <div class="grid2" style="margin-top:4px;font-size:11.5px">${['GDP|'+U.money(c.gdp),'Pop.|'+U.fmt(c.pop*1e6,1),'Divisions|'+(c.unitsN||0),'Nukes|'+(c.nukes||0)].map(x=>{const [a,b]=x.split('|');return`<div class="kv"><span>${a}</span><b>${b}</b></div>`;}).join('')}</div>${wars.length?`<div class="neg" style="font-size:11px">⚔ ${wars.map(w=>U.esc(w.name)).join(', ')}</div>`:''}</div></div>
  <label style="display:block;margin:8px 0"><input type="checkbox" id="pkCustom"> Design a custom leader</label><label style="display:block;margin:0 0 8px"><input type="checkbox" id="pkCheats"> Enable cheats</label><div class="row"><button class="btn" id="pkBack">← Back</button><span class="sp"></span><button class="btn gold" id="pkPlay" style="padding:9px 22px">▶ PLAY AS ${U.esc(c.name.toUpperCase())}</button></div>`;
 $('pkBack').onclick=()=>{$('countryScreen').classList.add('hidden');MAIN.scenarioScreen();};
 $('pkPlay').onclick=()=>MAIN.start(tag,$('pkCustom').checked,$('pkCheats').checked);
 if(MAIN.drawPickList){document.querySelectorAll('.cRow').forEach(e=>e.classList.toggle('on',e.dataset.t===tag));const on=document.querySelector('.cRow.on');if(on)on.scrollIntoView({block:'nearest'});}};
MAIN.start=function(tag,custom,cheats){G.player=tag;G.cheatsEnabled=!!cheats;['countryScreen','menu','scenarioScreen'].forEach(i=>$(i).classList.add('hidden'));$('hud').classList.remove('hidden');MAIN.state='game';
 UI.buildNav();UI.buildModes();UI.setSpeed(0);UI.sel={prov:null,tag:null,units:[]};UI.closePanel();UI.panelTarget=null;R.mapMat.uniforms.selOwner.value=-1;
 R.refreshAll();UI.refreshAll();UI.tickerDirty=true;
 const c=G.countries[tag];const p=G.provinces[c.capital];if(p)R.lookAt(p.lon,p.lat,26);
 const welcome=()=>UI.event({title:`${c.name}, ${fmtDate(G.date)}`,icon:'🏛',html:`<p>${U.esc(c.leader.title)} <b>${U.esc(c.leader.name)}</b>, the nation awaits your command.</p>${warsOf(G,tag).length?`<p class="neg">⚔ You are at war: ${warsOf(G,tag).map(w=>U.esc(w.name)).join(', ')}.</p>`:''}<p class="hint">Space = pause/resume · 1–5 = speed · WASD/drag = pan · wheel = zoom · Q/E = rotate · click = select · right-click = move units · Shift+drag = box select · \` = cheat console · M = map modes · H = capital · F1–F11 = panels</p>`,options:[{t:'Begin'}]});
 if(custom)UI.openLeaderCreator(false,welcome);else welcome();
 AUDIO.init();AUDIO.setMood(warsOf(G,tag).length?'war':'peace');if(!AUDIO.track&&AUDIO.mode==='classical')AUDIO.nextTrack();
};
MAIN.pauseMenu=function(){if(UI.modalOpen)return;UI.event({title:'Paused',icon:'⏸',text:'',options:[{t:'Resume'},{t:'Save game (slot 1)',f:()=>MAIN.save(1)},{t:'Quick save',f:()=>MAIN.save(0)},{t:'Settings',f:()=>UI.openPanel('settings')},{t:'How to play',f:()=>MAIN.help()},{t:'Exit to main menu',f:()=>MAIN.toMenu()}]});};
MAIN.help=function(){UI.event({title:'How to Play',icon:'📖',html:`<p><b>Goal:</b> there is none but your own. Rule, expand, reform, survive — or burn the world.</p><ul style="line-height:1.7">
<li><b>Time</b>: Space pauses, 1–5 sets speed. Each day has 24 hours; armies move hour by hour.</li>
<li><b>Camera</b>: drag or WASD to pan, wheel to zoom (zoom in close to see 3D soldiers, tanks, ships, city skylines and traffic), Q/E rotate.</li>
<li><b>Armies</b>: click a unit counter to select (Shift = add, Shift+drag = box). Right-click a province to move or attack. Recruit from a province or the Military panel.</li>
<li><b>War</b>: Diplomacy → Declare war. Occupy enemy provinces; when they capitulate, dictate peace (annex, puppet, regime change, reparations).</li>
<li><b>Nukes</b>: Nuclear panel or right panel → ☢. Retaliation, fallout and nuclear winter are simulated.</li>
<li><b>Government</b>: laws, budget, taxes, officials, parties, elections, reforms. Keep stability above 20% or face coups and civil wars.</li>
<li><b>Citizens</b>: manage social groups, run campaigns, or live as an ordinary citizen and rise to power.</li>
<li><b>Cheats</b>: 🎮 panel or the \` console (type <i>help</i>).</li>
<li><b>Music</b>: the score is public-domain classical music synthesized live. Settings → "Load my own music" plays any audio files you own.</li></ul>`,options:[{t:'Got it'}]});};

// ---------------- save / load ----------------
const SKEY=s=>'sovereign_save_'+s;
MAIN.slotMeta=function(s){try{const m=localStorage.getItem(SKEY(s)+'_meta');return m;}catch(e){return null;}};
MAIN.serialize=function(){const prov=G.provinces.map(p=>p?[p.id,p.owner,p.ctrl,p.core,+p.pop.toFixed(5),+(p.gdp||0).toFixed(5),p.dev,p.infra,p.fort,p.fallout,p.dmg,p.buildings,p.build,p.isCapital?1:0]:null);
 const countries={};for(const t in G.countries){const c=Object.assign({},G.countries[t]);delete c._prov;countries[t]=c;}
 return{v:1,date:G.date,player:G.player,difficulty:G.difficulty,scenario:G.scenario,era:G.era,cheats:G.cheats,cheatsEnabled:G.cheatsEnabled,countries,units:G.units.map(u=>Object.assign({},u,{_wp:undefined})),wars:G.wars,news:G.news.slice(0,60),corps:G.corps,nukesDetonated:G.nukesDetonated,nukeDeaths:G.nukeDeaths,nextUnitId:G.nextUnitId,nextWarId:G.nextWarId,factions:G.factions,citizen:G.citizen,prov,automatePlayer:G.automatePlayer,fired:G.fired};};
MAIN.save=function(s){try{const data=JSON.stringify(MAIN.serialize());localStorage.setItem(SKEY(s),data);localStorage.setItem(SKEY(s)+'_meta',`${G.countries[G.player].name} — ${fmtDate(G.date)}`);UI.toast(`Game saved (${s?'slot '+s:'quicksave'})`,'good');UI.renderPanel();}catch(e){UI.toast('Save failed: '+e.message+' — use Export instead','bad');}};
MAIN.load=function(s){const d=localStorage.getItem(SKEY(s));if(!d){UI.toast('Empty slot','bad');return;}MAIN.applySave(JSON.parse(d));};
MAIN.loadMenu=function(){UI.event({title:'Load Game',icon:'📂',text:'Choose a save:',options:[...[0,1,2,3].filter(s=>MAIN.slotMeta(s)).map(s=>({t:(s?'Slot '+s:'Quicksave')+': '+MAIN.slotMeta(s),f:()=>MAIN.load(s)})),{t:'Import save file…',f:()=>$('loadFile').click()},{t:'Cancel'}]});};
MAIN.exportSave=function(){const blob=new Blob([JSON.stringify(MAIN.serialize())],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`sovereign_${G.player}_${G.date.y}.sov`;a.click();};
MAIN.applySave=function(d){const scn=SCENARIOS.find(s=>s.id===d.scenario)||SCENARIOS[SCENARIOS.length-1];
 MAIN.newG(scn,d.player,d.difficulty);
 Object.assign(G,{date:d.date,cheats:d.cheats||{},cheatsEnabled:d.cheatsEnabled,countries:d.countries,units:d.units,wars:d.wars,news:d.news||[],corps:d.corps||[],nukesDetonated:d.nukesDetonated||0,nukeDeaths:d.nukeDeaths||0,nextUnitId:d.nextUnitId,nextWarId:d.nextWarId,factions:d.factions||[],citizen:d.citizen,automatePlayer:d.automatePlayer,era:d.era,fired:d.fired||{}});
 for(const r of d.prov){if(!r)continue;const p=G.provinces[r[0]];if(!p)continue;[p.owner,p.ctrl,p.core,p.pop,p.gdp,p.dev,p.infra,p.fort,p.fallout,p.dmg,p.buildings,p.build]=r.slice(1,13);p.isCapital=!!r[13];}
 recomputeAll(G);R.ownerIndex={};R.resetCities(G);R.refreshAll();
 ['menu','scenarioScreen','countryScreen'].forEach(i=>$(i).classList.add('hidden'));$('hud').classList.remove('hidden');$('modal').classList.add('hidden');UI.modalOpen=false;MAIN.state='game';
 UI.buildNav();UI.buildModes();UI.setSpeed(0);UI.sel={prov:null,tag:null,units:[]};UI.refreshAll();UI.tickerDirty=true;
 const c=G.countries[G.player];const p=G.provinces[c.capital];if(p)R.lookAt(p.lon,p.lat,26);UI.toast('Game loaded','good');AUDIO.init();if(!AUDIO.track&&AUDIO.mode==='classical')AUDIO.nextTrack();};

// ---------------- main loop ----------------
let last=performance.now(),acc=0,uiT=0,slowT=0,lastMonth=-1,lastYear=null;
MAIN.loop=function(now){requestAnimationFrame(MAIN.loop);const dt=Math.min(0.1,(now-last)/1000);last=now;
 try{
 if(MAIN.state==='menu'){R.cam.tx+=dt*1.6;if(R.cam.tx>175)R.cam.tx=-175;}
 if(MAIN.state==='game'||MAIN.state==='pick')UI.keyPan(dt);
 if(MAIN.state==='game'&&UI.speed>0&&!UI.modalOpen){acc+=UI.SPEEDS[UI.speed]*dt;const h=Math.floor(acc);if(h>0){acc-=h;SIM.advance(G,Math.min(h,96));}}
 R.frame();
 if(MAIN.state==='game'){uiT+=dt;slowT+=dt;
  if(uiT>0.25){uiT=0;UI.updateTop();UI.updateTicker();if(UI.sel.units.length)UI.updateUnitBar();}
  if(slowT>1){slowT=0;UI.updateOutliner();R.drawMinimap($('minimap'));
   const atw=warsOf(G,G.player).length>0;AUDIO.setMood((G.nukesDetonated||0)>0&&Math.random()<0.02?'grim':atw?'war':'peace');}
  if(G.date.m!==lastMonth){lastMonth=G.date.m;if(!UI.modalOpen){UI.renderPanel();UI.renderRight();}if(G.pendingCalls&&G.pendingCalls.length){const pc=G.pendingCalls.shift();const w=G.wars.find(x=>x.id===pc.war);if(w){const ally=G.countries[pc.ally];UI.event({title:'Call to Arms',icon:'📯',text:`Our ally ${ally.name} has been drawn into the ${w.name} and asks us to honour our alliance.`,options:[{t:'Honour the alliance — join the war',f:()=>{joinWar(G,w,G.player,pc.side);R.updateLookup();}},{t:'Refuse (relations −80, alliance broken)',f:()=>{rel(G,G.player,pc.ally,getRel(G,G.player,pc.ally)-80);const me=G.countries[G.player];me.allies=me.allies.filter(x=>x!==pc.ally);ally.allies=ally.allies.filter(x=>x!==G.player);}}]});}}}
  if(lastYear!==G.date.y){if(lastYear!==null&&MAIN.autosave&&G.date.y>lastYear){MAIN.save(0);}lastYear=G.date.y;}
 }else if(MAIN.state==='pick'){slowT+=dt;}
 }catch(e){console.error(e);if(!MAIN.errShown){MAIN.errShown=true;UI.toast('Error: '+e.message,'bad');setTimeout(()=>MAIN.errShown=false,5000);}}
};
window.addEventListener('load',()=>MAIN.boot());
window.addEventListener('beforeunload',e=>{if(MAIN.state==='game'){e.preventDefault();e.returnValue='';}});
