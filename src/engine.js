/* ZERO//DAY: deterministic, dependency-free defense simulation. Canvas/UI are separate. */
((root)=>{
'use strict';
const COLS=20, ROWS=14, TILE=48, W=COLS*TILE, H=ROWS*TILE;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const center=(x,y)=>({x:x*TILE+TILE/2,y:y*TILE+TILE/2});
const MAPS=[
 {id:'perimeter',name:'The Perimeter',sector:'01',subtitle:'Enterprise gateway',difficulty:'Standard',accent:'#43cfdf',points:[[-1,2],[5,2],[5,6],[12,6],[12,2],[17,2],[17,10],[8,10],[8,12],[20,12]]},
 {id:'cloud',name:'Cloud Nexus',sector:'02',subtitle:'Distributed cloud fabric',difficulty:'Advanced',accent:'#a994fc',points:[[-1,10],[3,10],[3,3],[8,3],[8,8],[14,8],[14,2],[18,2],[18,11],[20,11]]},
 {id:'darknet',name:'The Darknet',sector:'03',subtitle:'Compromised underground relay',difficulty:'Expert',accent:'#ff9d65',points:[[-1,3],[3,3],[3,11],[7,11],[7,4],[11,4],[11,10],[15,10],[15,5],[20,5]]}
];
const TOWERS=[
 {id:'firewall',name:'Firewall',role:'Rapid interception',color:'#55e0ec',cost:160,range:113,damage:17,rate:.48,kind:'bolt',desc:'Reliable packet interception. An efficient first line of defense.',paths:[['Packet Burst','Deep Inspection','Helix Barrage'],['Wide Filter','Priority Engine','Perimeter Prime']]},
 {id:'edr',name:'EDR Sentinel',role:'Armor piercing',color:'#b899ff',cost:280,range:175,damage:65,rate:1.35,kind:'sniper',desc:'Long-range precision fire. Ignores armor and hits the strongest threats.',paths:[['Precision Lens','Critical Strike','Black Ice'],['Fast Scan','Overclock','Rapid Sentinel']]},
 {id:'waf',name:'WAF Cannon',role:'Area damage',color:'#ff9966',cost:310,range:130,damage:36,rate:1.05,kind:'blast',splash:54,desc:'Explosive bursts damage clustered malicious traffic.',paths:[['Wide Blast','Shockwave','Solar Flare'],['Hot Load','Rapid Burst','Inferno']]},
 {id:'zero',name:'Zero Trust',role:'Traffic control',color:'#78aaff',cost:225,range:123,damage:8,rate:.60,kind:'slow',slow:.47,desc:'Slows targets, making chokepoints more effective. Reveals stealth.',detect:true,paths:[['Deep Verify','Quarantine','Absolute Zero'],['Wide Policy','Fast Auth','Trust Grid']]},
 {id:'siem',name:'SIEM Array',role:'Detection + support',color:'#f9d77a',cost:190,range:145,damage:0,rate:0,kind:'support',buff:1.22,desc:'Reveals cloaked threats and boosts damage of towers in its radius.',paths:[['Wide Telemetry','Global Context','Panopticon'],['Correlation','Signal Boost','Oracle']]},
 {id:'sandbox',name:'Sandbox',role:'Persistent damage',color:'#ee7fc1',cost:350,range:135,damage:24,rate:.8,kind:'dot',desc:'Infects threats with a simulated analysis field that damages over time.',detect:true,paths:[['Trace','Deep Analysis','Containment Lab'],['Fast Detonation','Multi Scan','Pink Horizon']]},
 {id:'agent',name:'AI Agent',role:'Adaptive chain attack',color:'#70f0ac',cost:520,range:149,damage:39,rate:.85,kind:'chain',detect:true,desc:'Autonomous agent identifies priority threats and chains through nearby enemies.',paths:[['Learning Loop','Swarm Link','Aegis Intelligence'],['Fast Inference','Auto Remediate','Singularity']]},
 {id:'soar',name:'SOAR Nexus',role:'Automation support',color:'#ffb3df',cost:460,range:145,damage:0,rate:0,kind:'speed',buff:1.27,desc:'Accelerates nearby attack towers. Does not attack directly.',paths:[['Wide Orchestration','Fleet Sync','Command Grid'],['Quick Playbook','Auto Scale','Hypervisor']]}
];
const ENEMIES={
 malware:{name:'Malware',hp:44,speed:59,reward:12,leak:1,color:'#ff657d',shape:'diamond'},
 worm:{name:'Worm',hp:78,speed:76,reward:19,leak:2,color:'#ffad5f',shape:'worm',split:2},
 trojan:{name:'Trojan',hp:165,speed:50,reward:32,leak:3,color:'#fbd875',shape:'hex',armor:.26,split:2},
 spyware:{name:'Spyware',hp:92,speed:79,reward:24,leak:2,color:'#b899ff',shape:'eye',stealth:true},
 botnet:{name:'Botnet',hp:34,speed:119,reward:9,leak:1,color:'#ee81b7',shape:'cluster'},
 ransomware:{name:'Ransomware',hp:430,speed:34,reward:57,leak:5,color:'#fa5465',shape:'lock',armor:.42},
 exploit:{name:'Zero-Day',hp:205,speed:103,reward:39,leak:4,color:'#60e5ed',shape:'zap',armor:.12},
 boss:{name:'APT LEVIATHAN',hp:1800,speed:28,reward:250,leak:18,color:'#c58bff',shape:'boss',armor:.18},
 fragment:{name:'Fragment',hp:20,speed:86,reward:3,leak:1,color:'#ff9e78',shape:'diamond'}
};
const MODES={quick:{name:'Quick Defense',max:10,cash:620,core:24,scale:.86},standard:{name:'Standard',max:40,cash:650,core:30,scale:1},endless:{name:'Endless',max:Infinity,cash:700,core:35,scale:1},daily:{name:'Daily Breach',max:20,cash:650,core:25,scale:1.1},sandbox:{name:'Sandbox',max:Infinity,cash:25000,core:999,scale:1}};
function makePath(map){const pts=map.points.map(p=>center(...p));let length=0;const seg=[];for(let i=1;i<pts.length;i++){let len=dist(pts[i-1],pts[i]);seg.push({a:pts[i-1],b:pts[i],start:length,len});length+=len;}return {pts,seg,length};}
function at(path,d){const s=path.seg.find(s=>d<=s.start+s.len)||path.seg.at(-1);const f=clamp((d-s.start)/s.len,0,1);return{x:s.a.x+(s.b.x-s.a.x)*f,y:s.a.y+(s.b.y-s.a.y)*f,angle:Math.atan2(s.b.y-s.a.y,s.b.x-s.a.x)};}
function onPath(map,x,y){return map.points.slice(1).some((p,i)=>{const q=map.points[i];return x>=Math.min(p[0],q[0])&&x<=Math.max(p[0],q[0])&&y>=Math.min(p[1],q[1])&&y<=Math.max(p[1],q[1]);});}
function towerStats(t){const b=TOWERS.find(x=>x.id===t.type),a=t.levels[0],c=t.levels[1];
 const s={...b,damage:b.damage,range:b.range,rate:b.rate,buff:b.buff||1,chain:3};
 if(b.kind==='support'||b.kind==='speed'){s.range*=1+.17*a+.035*c;s.buff+=.075*c+.025*a;}
 else if(b.kind==='slow'){s.slow=Math.min(.78,b.slow+.085*a);s.range*=1+.13*c;s.rate*=Math.pow(.84,c);s.damage*=1+.40*a;}
 else if(b.kind==='blast'){s.splash*=1+.25*a;s.damage*=1+.30*a+.48*c;s.rate*=Math.pow(.83,c);}
 else if(b.kind==='chain'){s.chain+=a;s.damage*=1+.37*a+.52*c;s.rate*=Math.pow(.84,c);s.range*=1+.035*a;}
 else {s.damage*=1+.58*a+.16*c;s.range*=1+.07*c;s.rate*=Math.pow(.77,c);}
 return s;
}
function upgradeCost(t,p){const b=TOWERS.find(x=>x.id===t.type);return Math.round(b.cost*[.65,1.15,1.9][t.levels[p]]/5)*5;}
function wavePlan(w,seed=0){let list=[];const n=Math.min(180,6+Math.floor(w*1.08));for(let i=0;i<n;i++){let pool=['malware','malware','malware'];if(w>=2)pool.push('botnet');if(w>=3)pool.push('worm');if(w>=5)pool.push('trojan');if(w>=7)pool.push('spyware');if(w>=9)pool.push('ransomware');if(w>=13)pool.push('exploit');const index=(i*5+w*3+Math.floor(i/2)+seed)%pool.length;list.push(pool[index]);}
 const unlock={2:'botnet',3:'worm',5:'trojan',7:'spyware',9:'ransomware',13:'exploit'}[w];if(unlock&&!list.includes(unlock))list[Math.floor(list.length/2)]=unlock;if(w%5===0)list.push(w%10===0?'boss':'ransomware');return list;}
class Game{
 constructor(mapId='perimeter',mode='standard',seed=0){this.map=MAPS.find(m=>m.id===mapId)||MAPS[0];this.path=makePath(this.map);this.mode=MODES[mode]?mode:'standard';this.rules=MODES[this.mode];this.seed=Math.abs(seed|0);this.cash=this.rules.cash;this.core=this.rules.core;this.wave=0;this.state='ready';this.towers=[];this.enemies=[];this.effects=[];this.events=[];this.kills=0;this.earned=0;this.leaks=0;this.time=0;this.nextId=1;this.spawnClock=0;this.queue=[];this.interval=.6;this.auto=false;this.delay=0;this.pulse=0;this.log('System online. Deploy defenses before starting a wave.');}
 log(message){this.events.unshift(message);this.events.length=Math.min(this.events.length,6);}
 place(type,x,y){const b=TOWERS.find(t=>t.id===type);if(!b||!this.canPlace(x,y)||this.cash<b.cost||!this.active())return null;this.cash-=b.cost;const t={id:this.nextId++,type,...center(x,y),cellX:x,cellY:y,levels:[0,0],cool:0,angle:-Math.PI/2,spent:b.cost,kills:0,target:'first'};this.towers.push(t);this.log(b.name+' deployed.');return t;}
 active(){return this.state==='ready'||this.state==='wave';}
 canPlace(x,y){return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<COLS&&y<ROWS&&!onPath(this.map,x,y)&&!this.towers.some(t=>t.cellX===x&&t.cellY===y);}
 upgrade(id,p){const t=this.towers.find(t=>t.id===id);if(!t||!this.active()||![0,1].includes(p)||t.levels[p]>=3|| (t.levels[p]>=2&&t.levels[1-p]>=2))return false;const cost=upgradeCost(t,p);if(this.cash<cost)return false;this.cash-=cost;t.spent+=cost;t.levels[p]++;this.log(TOWERS.find(b=>b.id===t.type).paths[p][t.levels[p]-1]+' online.');return true;}
 sell(id){const i=this.towers.findIndex(t=>t.id===id);if(i<0||!this.active())return false;const t=this.towers[i];this.cash+=Math.floor(t.spent*.7);this.towers.splice(i,1);this.log('Defense decommissioned.');return true;}
 start(){if(this.state!=='ready')return false;this.wave++;this.queue=wavePlan(this.wave,this.seed);this.spawnClock=0;this.interval=Math.max(.20,.67-this.wave*.012);this.state='wave';this.delay=0;this.log('Wave '+this.wave+' inbound.');return true;}
 spawn(type,d=0,small=false){const b=ENEMIES[type];const scale=small?Math.pow(1.055,Math.min(180,Math.max(0,this.wave-1))):Math.pow(1.088,Math.min(180,Math.max(0,this.wave-1)))*this.rules.scale;const hp=Math.round(b.hp*scale);const e={id:this.nextId++,type,d,hp,maxHp:hp,speed:b.speed*(1+Math.min(.38,(this.wave-1)*.009)),slow:0,slowTime:0,dot:0,dotTime:0,...at(this.path,d)};this.enemies.push(e);return e;}
 damage(e,amt,t,pierce=false){if(e.hp<=0)return;const b=ENEMIES[e.type];e.hp-=amt*(pierce?1:1-(b.armor||0));if(e.hp<=0){this.kills++;if(t)t.kills++;this.cash+=b.reward;this.earned+=b.reward;this.effect({kind:'death',x:e.x,y:e.y,color:b.color,life:.35});if(b.split)for(let i=0;i<b.split;i++)this.spawn('fragment',Math.max(0,e.d-10-i*12),true);}}
 effect(e){if(this.effects.length<240)this.effects.push({...e,maxLife:e.life});}
 step(dt){if(!this.active())return;this.time+=dt;this.pulse=Math.max(0,this.pulse-dt);this.effects=this.effects.filter(e=> (e.life-=dt)>0);
 if(this.state==='ready'){if(this.auto&&this.wave>0){this.delay+=dt;if(this.delay>=2.5)this.start();}return;}
 this.spawnClock-=dt;while(this.queue.length&&this.spawnClock<=0){this.spawn(this.queue.shift());this.spawnClock+=this.interval;}
 for(const e of this.enemies){if(e.hp<=0)continue;if(e.dotTime>0){e.dotTime-=dt;this.damage(e,e.dot*dt,null,true);}if(e.hp<=0)continue;e.slowTime-=dt;e.d+=e.speed*dt*(e.slowTime>0?1-e.slow:1)*(e.type==='boss'&&e.hp<e.maxHp*.5?1.35:1);Object.assign(e,at(this.path,e.d));if(e.d>=this.path.length){this.core=Math.max(0,this.core-ENEMIES[e.type].leak);this.leaks++;e.hp=-1;this.pulse=.65;this.effect({kind:'death',x:e.x,y:e.y,color:'#ff6279',life:.5});}}
 if(this.core<=0){this.state='lost';this.log('Core integrity lost.');return;}
 const stats=this.towers.map(t=>({t,s:towerStats(t)}));const detectors=stats.filter(x=>x.s.kind==='support');const speeds=stats.filter(x=>x.s.kind==='speed');
 for(const {t,s} of stats){if(!s.damage)continue;t.cool=Math.max(0,t.cool-dt);if(t.cool>0)continue;const possible=this.enemies.filter(e=>e.hp>0&&dist(t,e)<=s.range&&(!ENEMIES[e.type].stealth||s.detect||detectors.some(d=>dist(d.t,e)<=d.s.range)));
 if(!possible.length)continue;let target=possible[0];const priority=s.kind==='chain'&&t.target==='first'?'adaptive':t.target;for(const e of possible){if(priority==='strong'?e.hp>target.hp:priority==='last'?e.d<target.d:priority==='near'?dist(t,e)<dist(t,target):priority==='adaptive'?(e.d/this.path.length*2+ (ENEMIES[e.type].armor||0)+ (ENEMIES[e.type].stealth?.3:0))>(target.d/this.path.length*2+(ENEMIES[target.type].armor||0)+(ENEMIES[target.type].stealth?.3:0)):e.d>target.d)target=e;}
 const boost=detectors.reduce((m,d)=>dist(d.t,t)<=d.s.range?Math.max(m,d.s.buff):m,1),speed=speeds.reduce((m,d)=>dist(d.t,t)<=d.s.range?Math.max(m,d.s.buff):m,1);
 t.angle=Math.atan2(target.y-t.y,target.x-t.x);t.cool=s.rate/speed;const dmg=s.damage*boost;
 this.effect({kind:s.kind==='blast'?'blast':'beam',x:t.x,y:t.y,x2:target.x,y2:target.y,color:s.color,life:s.kind==='sniper'?.20:.14,r:s.splash||0});
 if(s.kind==='blast'){for(const e of this.enemies.slice())if(e.hp>0&&dist(e,target)<=s.splash)this.damage(e,dmg,t);}
 else if(s.kind==='chain'){let chain=[target],current=target;while(chain.length<s.chain){let next=this.enemies.filter(e=>e.hp>0&&!chain.includes(e)&&dist(e,current)<=70).sort((a,b)=>dist(a,current)-dist(b,current))[0];if(!next)break;this.effect({kind:'beam',x:current.x,y:current.y,x2:next.x,y2:next.y,color:s.color,life:.15});chain.push(next);current=next;}chain.forEach((e,i)=>this.damage(e,dmg*Math.pow(.79,i),t));}
 else {this.damage(target,dmg,t,s.kind==='sniper');if(s.kind==='slow'){target.slow=s.slow;target.slowTime=1.4;}if(s.kind==='dot'){target.dot=dmg*.75;target.dotTime=2.8;}}
 }
 this.enemies=this.enemies.filter(e=>e.hp>0);
 if(!this.queue.length&&!this.enemies.length){let bonus=90+this.wave*9;this.cash+=bonus;this.earned+=bonus;this.state=this.wave>=this.rules.max?'won':'ready';this.delay=0;this.log(this.state==='won'?'Operation complete. Core secured.':'Wave '+this.wave+' cleared · +'+bonus+' credits');}
 }
}
const api={Game,MAPS,TOWERS,ENEMIES,MODES,COLS,ROWS,TILE,W,H,center,onPath,at,makePath,towerStats,upgradeCost,wavePlan};
if(typeof module!=='undefined')module.exports=api;else root.ZeroDay=api;
})(typeof globalThis!=='undefined'?globalThis:this);
