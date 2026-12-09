/* UI-only tutorial progression and threat field-guide copy. No engine mutation. */
((root)=>{
'use strict';
const steps=[
 {title:'Choose your first defense',copy:'Select the highlighted Firewall in the Defense Arsenal. It costs 160 credits and intercepts incoming threats.',focus:'firewall'},
 {title:'Deploy the Firewall',copy:'Click the highlighted tile beside the network route. The circle shows where your Firewall can attack.',focus:'board'},
 {title:'Upgrade your defense',copy:'Your Firewall is selected. Buy the highlighted Packet Burst upgrade to increase its damage.',focus:'upgrade'},
 {title:'Start wave 01',copy:'Press Initiate Wave 01. The Firewall attacks automatically; enemies reaching the green core reduce its integrity.',focus:'start'},
 {title:'Watch your defense work',copy:'Destroyed threats earn credits. Watch wave 01 finish, or use 2× / 4× speed to fast-forward.',focus:'watch'},
 {title:'Wave 01 secured',copy:'You have learned the basics! Spend earned credits on more towers and upgrades, then start the next wave. Survive all 10 waves.',focus:'done'}
];
const target={x:4,y:3};
class Tutorial {
 constructor(seen=false){this.stage=seen?-1:0;this.towerId=null;}
 get active(){return this.stage>=0&&this.stage<5;}
 get visible(){return this.stage>=0;}
 get done(){return this.stage===5;}
 get step(){return this.visible?steps[this.stage]:null;}
 allowsChoose(type){return !this.active||this.stage===4||((this.stage===0||this.stage===1)&&type==='firewall');}
 allowsPlace(x,y){return !this.active||this.stage===4||(this.stage===1&&x===target.x&&y===target.y);}
 allowsUpgrade(id,path){return !this.active||this.stage===4||(this.stage===2&&id===this.towerId&&path===0);}
 allowsStart(){return !this.active||this.stage===3||this.stage===4;}
 choose(type){if(this.stage===0&&type==='firewall')this.stage=1;}
 placed(id){if(this.stage===1){this.towerId=id;this.stage=2;}}
 upgraded(id,path){if(this.stage===2&&id===this.towerId&&path===0)this.stage=3;}
 started(){if(this.stage===3)this.stage=4;}
 observe(game){if(this.stage===4&&game.wave===1&&game.state==='ready'){this.stage=5;return true;}return false;}
 dismiss(){this.stage=-1;}
}
const enemyInfo={
 malware:{tag:'Standard',desc:'Basic malicious packets probe the perimeter in steady groups.',counter:'Firewall or any direct-damage defense.'},
 worm:{tag:'Splitting',desc:'Self-replicating traffic breaks into two Fragments when destroyed.',counter:'WAF Cannon catches clusters and their smaller fragments.'},
 trojan:{tag:'Armored / splitting',desc:'A disguised payload has an armored shell and releases two Fragments when neutralized.',counter:'EDR Sentinel bypasses armor; WAF cleans up the fragments.'},
 spyware:{tag:'Cloaked',desc:'Hidden surveillance traffic avoids ordinary targeting until exposed.',counter:'SIEM Array reveals it in range. Zero Trust, Sandbox and AI Agent can also target it directly.'},
 botnet:{tag:'Fast',desc:'A coordinated swarm of lightweight hostile packets rushes towards the core.',counter:'Rapid Firewall fire and Zero Trust slowing help stop its rush.'},
 ransomware:{tag:'Heavy armor',desc:'A high-health encrypted payload resists ordinary attack damage and deals heavy core damage if it gets through.',counter:'EDR Sentinel pierces armor; Zero Trust gives defenders more time.'},
 exploit:{tag:'Fast / armored',desc:'An unknown exploit moves quickly and has moderate resistance to normal damage.',counter:'EDR Sentinel and Zero Trust combine armor piercing with control.'},
 boss:{tag:'Boss / armored',desc:'An advanced persistent threat with immense health. It moves 35% faster below half health.',counter:'Combine upgraded EDR, Zero Trust, SIEM, and SOAR to defeat it before the core.'},
 fragment:{tag:'Small / fast',desc:'A smaller payload created when Worms or Trojans are destroyed. It still damages the core if it escapes.',counter:'WAF Cannon or rapid-fire Firewall clears residual traffic.'}
};
function enemyProfile(type,defs,tile){const b=defs[type],info=enemyInfo[type];if(!b||!info)return null;return {...info,name:b.name,color:b.color,hp:b.hp,speed:b.speed/tile,armor:Math.round((b.armor||0)*100),reward:b.reward,leak:b.leak,split:b.split||0,stealth:!!b.stealth};}
const api={Tutorial,steps,target,enemyProfile};
if(typeof module!=='undefined')module.exports=api;else root.ZeroDayOnboarding=api;
})(typeof globalThis!=='undefined'?globalThis:this);
