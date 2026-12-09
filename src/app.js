(()=>{
'use strict';
const {Game,MAPS,TOWERS,ENEMIES,MODES,COLS,ROWS,W,H,TILE,center,towerStats,upgradeCost,wavePlan}=window.ZeroDay;
const {Tutorial,target:trainingTarget,enemyProfile}=window.ZeroDayOnboarding;
const $=id=>document.getElementById(id),fmt=n=>Math.floor(n).toLocaleString('en-US');
const canvas=$('board'),renderer=new ZeroDayRenderer(canvas);
let game=new Game('perimeter','quick'),selected=null,placing=null,hover=null,speed=1,paused=false,chosenMap=game.map.id,reportShown=false,toastTimer,muted=true,audio,lastUi=0,previous=0,accum=0,previewKey='',detailKey='',lastEvent='',lastKills=0,lastWave=0,record={};
let tutorialSeen=false;
try{tutorialSeen=localStorage.getItem('zero-day-tutorial-v1')==='seen';}catch{}
let tutorial=new Tutorial(tutorialSeen),tutorialStage=null;
function rememberTutorial(){try{localStorage.setItem('zero-day-tutorial-v1','seen');}catch{}}
function dismissTutorial(){rememberTutorial();tutorial.dismiss();detailKey='';update();}
function focusTraining(selector){const el=document.querySelector(selector);if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',inline:'nearest'});}}
$('tutorialSkip').addEventListener('click',dismissTutorial);
try{record=JSON.parse(localStorage.getItem('zero-day-records-v1')||'{}')||{};}catch{}
const icons={
 firewall:'<path d="M12 3 20 6v6c0 4-4 7-8 9-4-2-8-5-8-9V6z"/><path d="m8 12 3 3 5-6"/>',
 edr:'<circle cx="12" cy="12" r="8"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><circle cx="12" cy="12" r="2"/>',
 waf:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',
 zero:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v3"/>',
 siem:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12 19 5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
 sandbox:'<path d="m12 3 9 5v9l-9 5-9-5V8zm0 10 9-5m-9 5L3 8m9 5v9"/>',
 agent:'<rect x="4" y="6" width="16" height="13" rx="4"/><path d="M12 6V3m-9 9H1m22 0h-2m-12 3h6"/><circle cx="8" cy="11" r="1" fill="currentColor"/><circle cx="16" cy="11" r="1" fill="currentColor"/>',
 soar:'<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="7" height="6" rx="1"/><rect x="15" y="16" width="7" height="6" rx="1"/><path d="M12 8v4H5v4m7-4h6v4"/>'
};
const icon=b=>'<span class="unit-icon" style="--tower:'+b.color+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[b.id]+'</svg></span>';
function beep(freq=450,dur=.06,type='sine',gain=.04){if(muted)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();let o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;o.type=type;o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(freq*.72,now+dur);g.gain.setValueAtTime(gain,now);g.gain.exponentialRampToValueAtTime(.0001,now+dur);o.connect(g);g.connect(audio.destination);o.start();o.stop(now+dur);}catch{}}
function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2000);}
function choose(type){if(!game.active())return;if(!tutorial.allowsChoose(type)){toast('Follow the highlighted tutorial step, or skip training.');return;}const was=tutorial.stage;tutorial.choose(type);placing=type;selected=null;detailKey='';update();beep(600);const b=TOWERS.find(t=>t.id===type);if(game.cash<b.cost)toast('Insufficient credits for '+b.name);else toast('Choose an empty grid cell to deploy '+b.name);if(was===0&&tutorial.stage===1){hover={...trainingTarget};focusTraining('#board');}}
function clear(){if(tutorial.active&&tutorial.stage<4){toast('Follow the highlighted tutorial step, or skip training.');return;}placing=null;selected=null;hover=null;detailKey='';update();}
function cell(x,y){if(!tutorial.allowsPlace(x,y)){toast(tutorial.stage===1?'Deploy on the highlighted tile.':'Follow the highlighted tutorial step.');return;}const t=game.towers.find(t=>t.cellX===x&&t.cellY===y);if(t){selected=t.id;placing=null;detailKey='';update();return;}if(placing){if(!game.canPlace(x,y)){toast('Cannot deploy on a network route.');return;}let b=TOWERS.find(t=>t.id===placing);if(game.cash<b.cost){toast('Insufficient credits.');return;}const placed=game.place(placing,x,y);if(placed){const training=tutorial.stage===1;tutorial.placed(placed.id);selected=placed.id;placing=null;detailKey='';beep(820,.13,'triangle');toast(b.name+' online');update();if(training)focusTraining('[data-upgrade="0"]');}}else clear();}
function point(e){const r=canvas.getBoundingClientRect();return{x:Math.min(COLS-1,Math.max(0,Math.floor((e.clientX-r.left)/r.width*COLS))),y:Math.min(ROWS-1,Math.max(0,Math.floor((e.clientY-r.top)/r.height*ROWS)))};}
canvas.addEventListener('pointermove',e=>hover=point(e));canvas.addEventListener('pointerleave',()=>{if(document.activeElement!==canvas)hover=null;});canvas.addEventListener('click',e=>{hover=point(e);cell(hover.x,hover.y);});
canvas.addEventListener('keydown',e=>{if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(e.key))return;e.preventDefault();hover??={x:Math.floor(COLS/2),y:Math.floor(ROWS/2)};if(e.key==='Enter'){cell(hover.x,hover.y);return;}hover.x=Math.max(0,Math.min(COLS-1,hover.x+(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)));hover.y=Math.max(0,Math.min(ROWS-1,hover.y+(e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0)));});
$('towers').innerHTML=TOWERS.map((b,i)=>'<button class="tower-card" data-tower="'+b.id+'" style="--tower:'+b.color+'" aria-label="'+b.name+', '+b.cost+' credits" title="'+b.desc+'"><span class="unit-top">'+icon(b)+'<span class="unit-cost">⬡ '+b.cost+'</span></span><strong>'+b.name+'</strong><small>'+b.role+'</small><kbd>'+ (i+1)+'</kbd></button>').join('');
$('towers').addEventListener('click',e=>{const b=e.target.closest('[data-tower]');if(b)choose(b.dataset.tower);});
function start(){if(!tutorial.allowsStart()){toast('Complete the highlighted tutorial step first, or skip training.');return;}if(paused){paused=false;if(game.state==='wave'){update();return;}}if(game.start()){tutorial.started();beep(260,.22,'triangle');update();} }
$('start').addEventListener('click',start);
$('pause').addEventListener('click',()=>{paused=!paused;update();});
document.querySelectorAll('[data-speed]').forEach(b=>b.addEventListener('click',()=>{speed=Number(b.dataset.speed);paused=false;update();}));
$('auto').addEventListener('change',e=>game.auto=!tutorial.active&&e.target.checked);
$('sound').addEventListener('click',()=>{muted=!muted;$('sound').textContent=muted?'◖ SOUND OFF':'◖ SOUND ON';$('sound').setAttribute('aria-pressed',String(!muted));beep(620,.12);});
function show(dialog){$(dialog).showModal();}
function mission(){chosenMap=game.map.id;$('mode').value=game.mode;mapOptions();show('missionDialog');}
$('newMission').addEventListener('click',mission);
$('help').addEventListener('click',()=>show('guideDialog'));
$('replayTutorial').addEventListener('click',()=>{$('guideDialog').close();reset('perimeter','quick',true);window.scrollTo({top:0,behavior:'instant'});});
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.close).close()));
function mapOptions(){$('mapOptions').innerHTML=MAPS.map(m=>'<button class="map-option '+(m.id===chosenMap?'selected':'')+'" data-map="'+m.id+'" aria-pressed="'+(m.id===chosenMap)+'"><svg viewBox="0 0 200 140" aria-hidden="true"><defs><pattern id="g'+m.sector+'" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#253745" stroke-width=".6"/></pattern></defs><rect width="200" height="140" fill="url(#g'+m.sector+')"/><polyline points="'+m.points.map(p=>((p[0]+.5)*10)+','+((p[1]+.5)*10)).join(' ')+'" fill="none" stroke="'+m.accent+'" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg><strong>'+m.name+'</strong><small>'+m.difficulty+'</small></button>').join('');}
$('mapOptions').addEventListener('click',e=>{const b=e.target.closest('[data-map]');if(b){chosenMap=b.dataset.map;mapOptions();}});
const dailySeed=()=>Number(new Date().toISOString().slice(0,10).replaceAll('-',''));
function reset(map,mode,replay=false){if(tutorial.visible)rememberTutorial();tutorial=new Tutorial(!replay);tutorialStage=null;game=new Game(map,mode,mode==='daily'?dailySeed():0);selected=null;placing=null;hover=null;speed=1;paused=false;reportShown=false;detailKey='';previewKey='';lastEvent='';lastKills=0;lastWave=0;accum=0;$('auto').checked=false;$('mapTitle').innerHTML=game.map.name+'<span>.</span>';$('mapSubtitle').textContent=game.map.subtitle+' · Protect the data core from malicious traffic.';$('missionLabel').textContent='SECTOR '+game.map.sector;$('boardName').textContent='/ SECTOR '+game.map.sector;$('modeLabel').textContent=game.rules.name.toUpperCase();update();}
$('launch').addEventListener('click',()=>{reset(chosenMap,$('mode').value);$('missionDialog').close();});
$('retry').addEventListener('click',()=>{reset(game.map.id,game.mode);$('resultDialog').close();});
$('different').addEventListener('click',()=>{$('resultDialog').close();mission();});
function enemyButton(type,count){const b=ENEMIES[type],p=enemyProfile(type,ENEMIES,TILE);return '<button type="button" class="threat-chip enemy-link" data-enemy="'+type+'" style="--enemy:'+b.color+'" aria-label="Inspect '+b.name+'"'+(count===undefined?' aria-pressed="false"':'')+'><i></i><span>'+b.name+(count===undefined?' · '+p.tag:' ×'+count)+'</span><span aria-hidden="true" class="enemy-arrow">›</span></button>';}
function inspectEnemy(type,scroll=false){const p=enemyProfile(type,ENEMIES,TILE);if(!p)return;
 document.querySelectorAll('#enemyGuide [data-enemy]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.enemy===type)));
 $('enemyClass').textContent=p.tag.toUpperCase();$('enemyName').textContent=p.name;$('enemyDescription').textContent=p.desc;$('enemyCounter').textContent=p.counter;
 $('enemyStats').innerHTML=[['BASE HEALTH',p.hp+' HP'],['BASE SPEED',p.speed.toFixed(2)+' tiles/s'],['ARMOR',p.armor+'%'],['CREDITS',p.reward],['CORE DAMAGE',p.leak],['SPECIAL',p.stealth?'Cloaked':p.split?p.split+' fragments':type==='boss'?'Enrages':'None']].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('');
 $('enemyModel').setAttribute('aria-label',p.name+' in-game appearance');renderer.previewEnemy($('enemyModel'),type);
 if(scroll)$('enemyProfile').scrollIntoView({block:'nearest'});
}
$('enemyGuide').innerHTML=Object.keys(ENEMIES).map(k=>enemyButton(k)).join('');
$('enemyGuide').addEventListener('click',e=>{const b=e.target.closest('[data-enemy]');if(b)inspectEnemy(b.dataset.enemy,true);});
$('preview').addEventListener('click',e=>{const b=e.target.closest('[data-enemy]');if(b){inspectEnemy(b.dataset.enemy);show('guideDialog');$('enemyProfile').scrollIntoView({block:'nearest'});}});
inspectEnemy('malware');
document.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(e.key>='1'&&e.key<='8')choose(TOWERS[Number(e.key)-1].id);else if(e.key==='Escape')clear();else if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();start();}else if(e.key.toLowerCase()==='p'){paused=!paused;update();}});
function details(){const t=game.towers.find(t=>t.id===selected),b=t?TOWERS.find(b=>b.id===t.type):TOWERS.find(b=>b.id===placing),key=[selected,placing,t?.levels.join(),t?.target,game.active(),tutorial.stage,t?[0,1].map(p=>game.cash>=upgradeCost(t,p)).join():0].join('|');if(key===detailKey)return;detailKey=key;
 $('selectionTag').textContent=t?'UNIT '+String(t.id).padStart(2,'0'):b?'DEPLOYMENT':'STANDBY';
 if(!b){$('details').innerHTML='<div class="empty-state"><div class="large-icon">⌖</div><h3>Awaiting selection</h3><p>Select a defense to preview its stats. Click any deployed tower to upgrade, change targeting, or sell it.</p></div>';return;}
 const s=t?towerStats(t):b;let stats='<div class="stat-grid"><div><small>'+(s.damage?'DAMAGE':'BOOST')+'</small><strong>'+(s.damage?Math.round(s.damage):Math.round(((s.buff||1)-1)*100)+'%')+'</strong></div><div><small>RANGE</small><strong>'+Math.round(s.range/TILE*10)/10+' tiles</strong></div><div><small>INTERVAL</small><strong>'+(s.rate?s.rate.toFixed(2)+'s':'PASSIVE')+'</strong></div></div>';
 let html='<div class="detail-title">'+icon(b)+'<h3>'+b.name+'</h3></div>'+stats+'<p>'+b.desc+'</p>';
 if(t){html+='<div class="eyebrow accent" style="margin-bottom:7px">UPGRADE PATHS · MAX 3/2</div>';for(let i=0;i<2;i++){let l=t.levels[i],locked=l>=3||(l>=2&&t.levels[1-i]>=2),cost=upgradeCost(t,i),future=towerStats({...t,levels:t.levels.map((v,p)=>p===i?Math.min(3,v+1):v)}),delta=[];if(future.damage>s.damage)delta.push('+'+Math.round(future.damage-s.damage)+' damage');if(future.range>s.range)delta.push('+'+Math.round(future.range-s.range)+' range');if(future.rate<s.rate)delta.push((s.rate-future.rate).toFixed(2)+'s faster');if(future.buff>s.buff)delta.push('+'+Math.round((future.buff-s.buff)*100)+'% boost');if(future.splash>s.splash)delta.push('+'+Math.round(future.splash-s.splash)+' blast radius');if(future.chain>s.chain)delta.push('+1 chain target');if(future.slow>s.slow)delta.push('+'+Math.round((future.slow-s.slow)*100)+'% slow');let desc=locked?'Upgrade path complete or restricted':delta.join(' · ')||'Improves defense capability';html+='<button class="upgrade" data-upgrade="'+i+'" '+(locked||game.cash<cost||!game.active()||!tutorial.allowsUpgrade(t.id,i)?'disabled':'')+'><div class="pips">'+[0,1,2].map(n=>'<i class="'+(n<l?'on':'')+'"></i>').join('')+'</div><div class="line">'+(l>=3?'MAXIMUM TIER':b.paths[i][l])+' <span>'+(locked?'LOCKED':'⬡ '+cost)+'</span></div><small>'+desc+'</small></button>';}
 html+='<div class="detail-actions"><select id="target" aria-label="Target priority" '+(!s.damage?'disabled':'')+'>'+[['first','First threat'],['last','Last threat'],['strong','Strongest'],['near','Nearest'],['adaptive','Adaptive AI']].map(([v,n])=>'<option value="'+v+'" '+(t.target===v?'selected':'')+'>'+n+'</option>').join('')+'</select><button id="sell" '+(!game.active()||tutorial.active&&tutorial.stage<4?'disabled':'')+'>Sell +'+Math.floor(t.spent*.7)+'</button></div>';
 }else html+='<p class="accent">Click a free grid tile to deploy · '+b.cost+' credits</p>';
 const focused=document.activeElement?.id;$('details').innerHTML=html;if(focused==='target'&&$('target'))$('target').focus({preventScroll:true});
}
$('details').addEventListener('click',e=>{const b=e.target.closest('[data-upgrade]');if(b&&tutorial.allowsUpgrade(selected,Number(b.dataset.upgrade))&&game.upgrade(selected,Number(b.dataset.upgrade))){const training=tutorial.stage===2;tutorial.upgraded(selected,Number(b.dataset.upgrade));beep(1000,.14,'triangle');detailKey='';update();if(training)focusTraining('#start');}else if(e.target.id==='sell'&&(!tutorial.active||tutorial.stage===4)&&game.sell(selected)){clear();beep(380,.12);}});
$('details').addEventListener('change',e=>{if(e.target.id==='target'){const t=game.towers.find(x=>x.id===selected);if(t)t.target=e.target.value;detailKey='';}});
function update(){if(tutorial.observe(game))rememberTutorial();let percent=Math.ceil(game.core/game.rules.core*100);$('core').innerHTML=percent+'<span>%</span>';$('coreBar').style.width=percent+'%';$('coreBar').style.background=percent<35?'#ff657d':percent<65?'#e9ca7b':'#72e8ae';$('cash').textContent=fmt(game.cash);$('kills').textContent=fmt(game.kills);$('earnings').textContent='+'+fmt(game.earned)+' earned';$('leaks').textContent=game.leaks+' breaches';$('wave').innerHTML=String(game.wave).padStart(2,'0')+' <span>/ '+(Number.isFinite(game.rules.max)?game.rules.max:'∞')+'</span>';
 $('waveStatus').textContent=paused?'Paused':game.state==='wave'?game.enemies.length+' active · '+game.queue.length+' inbound':game.state==='ready'?(game.wave===0?'Awaiting deployment':'Sector stabilized'):game.state==='won'?'Core secured':'Core compromised';
 $('start').innerHTML=paused?'RESUME OPERATION <span>▶</span>':game.state==='wave'?'WAVE '+String(game.wave).padStart(2,'0')+' IN PROGRESS <span>≋</span>':game.active()?'INITIATE WAVE '+String(game.wave+1).padStart(2,'0')+' <span>▶</span>':'OPERATION COMPLETE';$('start').disabled=(!paused&&game.state!=='ready')||!tutorial.allowsStart();$('auto').disabled=tutorial.active;$('pause').classList.toggle('selected',paused);$('pause').setAttribute('aria-pressed',String(paused));
 document.querySelectorAll('[data-speed]').forEach(b=>{b.classList.toggle('selected',Number(b.dataset.speed)===speed&&!paused);b.setAttribute('aria-pressed',String(Number(b.dataset.speed)===speed&&!paused));});
 document.querySelectorAll('[data-tower]').forEach(b=>{b.classList.toggle('chosen',b.dataset.tower===placing);b.classList.toggle('unaffordable',game.cash<TOWERS.find(t=>t.id===b.dataset.tower).cost);b.setAttribute('aria-pressed',String(b.dataset.tower===placing));b.disabled=!game.active()||!tutorial.allowsChoose(b.dataset.tower);});
 const key=game.map.id+':'+game.mode+':'+(game.mode==='daily'?game.seed:'');$('best').textContent='PERSONAL BEST '+(record[key]?'WAVE '+record[key]:'—');
 const next=game.state==='wave'?game.wave:game.wave+1,pkey=next+':'+game.seed+':'+game.state;if(pkey!==previewKey){previewKey=pkey;$('nextWave').textContent=game.state==='wave'?'CURRENT WAVE '+next:game.active()?'NEXT WAVE '+next:'REPORT';let counts={};if(game.active())for(const k of wavePlan(next,game.seed))counts[k]=(counts[k]||0)+1;$('preview').innerHTML=Object.entries(counts).map(([k,n])=>enemyButton(k,n)).join('')||'<span class="eyebrow">Operation concluded</span>';}
 if(lastEvent!==game.events[0]){lastEvent=game.events[0];$('event').textContent=lastEvent;}
 details();
 renderTutorial();
 if(!game.active()&&!reportShown){reportShown=true;record[key]=Math.max(record[key]||0,game.wave);try{localStorage.setItem('zero-day-records-v1',JSON.stringify(record));}catch{}const score=game.kills*20+game.wave*500+game.core*35;$('resultContent').innerHTML='<h2>'+(game.state==='won'?'Core secured':'Core compromised')+'<span>.</span></h2><p>'+game.map.name+' · '+game.rules.name+'</p><div class="result-score">'+fmt(score)+'</div><div class="eyebrow">OPERATION SCORE</div><div class="stat-grid"><div><small>WAVE REACHED</small><strong>'+game.wave+'</strong></div><div><small>ELIMINATIONS</small><strong>'+game.kills+'</strong></div><div><small>CORE LEFT</small><strong>'+percent+'%</strong></div></div>';if(!document.querySelector('dialog[open]'))show('resultDialog');beep(game.state==='won'?760:130,.35,'triangle');}
}
function renderTutorial(){
 const step=tutorial.step;
 if(tutorialStage!==tutorial.stage){tutorialStage=tutorial.stage;$('tutorial').hidden=!tutorial.visible;if(step){
 $('tutorialStep').textContent=tutorial.done?'TRAINING // COMPLETE':'TRAINING // '+String(tutorial.stage+1).padStart(2,'0')+' OF 05';
 $('tutorialTitle').textContent=step.title;$('tutorialCopy').textContent=step.copy;
 $('tutorialProgress').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(i<=tutorial.stage?'lit':'')+'"></i>').join('');
 $('tutorialSkip').textContent=tutorial.done?'CONTINUE OPERATION':'SKIP TUTORIAL';}}
 document.querySelectorAll('.training-highlight').forEach(b=>b.classList.remove('training-highlight'));
 const selector=step?.focus==='firewall'?'[data-tower="firewall"]':step?.focus==='board'?'#board':step?.focus==='upgrade'?'[data-upgrade="0"]':step?.focus==='start'?'#start':null;
 if(selector)document.querySelector(selector)?.classList.add('training-highlight');
}
function loop(now){const dt=Math.min(.12,(now-(previous||now))/1000);previous=now;const blocked=paused||!!document.querySelector('dialog[open]');if(!blocked){accum+=dt*speed;const fixed=1/60;let n=0;while(accum>=fixed&&n++<32){game.step(fixed);accum-=fixed;}}
 if(game.kills>lastKills){if(game.kills-lastKills>0)beep(430,.045,'triangle',.018);lastKills=game.kills;}
 if(game.wave!==lastWave){lastWave=game.wave;if(game.wave%10===0)toast('⚠ APT LEVIATHAN INBOUND');}
 renderer.draw(game,hover,selected,placing,now/1000,blocked,tutorial.stage===1?trainingTarget:null);if(now-lastUi>130){update();lastUi=now;}requestAnimationFrame(loop);}
 update();requestAnimationFrame(loop);
})();
