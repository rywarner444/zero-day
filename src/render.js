((root)=>{
'use strict';
const {W,H,TILE,COLS,ROWS,center,TOWERS,ENEMIES,towerStats,onPath}=root.ZeroDay;
const TAU=Math.PI*2;
function polygon(ctx,x,y,r,n,rot=0){ctx.beginPath();for(let i=0;i<n;i++){let a=rot+i*TAU/n;let px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();}
function line(ctx,x1,y1,x2,y2,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function rr(ctx,x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}}
function circle(ctx,x,y,r,fill,stroke,width=1){ctx.beginPath();ctx.arc(x,y,r,0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
function glow(ctx,x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c+'72');g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
function label(ctx,s,x,y,c='#7f9da8',size=10){ctx.font='600 '+size+'px ui-monospace,monospace';ctx.fillStyle=c;ctx.fillText(s,x,y);}
class Renderer{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.bg=document.createElement('canvas');this.bg.width=W;this.bg.height=H;this.mapId=null;this.dpr=1;}
 resize(){const dpr=Math.min(2,window.devicePixelRatio||1);if(this.canvas.width!==W*dpr||this.canvas.height!==H*dpr){this.canvas.width=W*dpr;this.canvas.height=H*dpr;}this.dpr=dpr;}
 background(game){this.mapId=game.map.id;const c=this.bg.getContext('2d'),col=game.map.accent;const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#112532');g.addColorStop(.5,'#0a1721');g.addColorStop(1,'#101d29');c.fillStyle=g;c.fillRect(0,0,W,H);
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){let px=x*TILE,py=y*TILE;rr(c,px+1,py+1,TILE-2,TILE-2,3,(x+y)%2?'#111f2b':'#13232f','#263745');if(onPath(game.map,x,y))continue;
  const k=(x*37+y*19)%11;if(k<3){line(c,px+8,py+12,px+29,py+12,'#28434d');line(c,px+29,py+12,px+29,py+36,'#28434d');circle(c,px+8,py+12,2,'#4e646c');circle(c,px+29,py+36,2,'#4e646c');}else if(k===5){rr(c,px+14,py+13,20,22,3,'#0e1b26','#314550');for(let i=0;i<3;i++)line(c,px+18,py+18+i*5,px+30,py+18+i*5,'#30434d');}else{circle(c,px+TILE/2,py+TILE/2,1.3,'#46606b');}
  if(k===9){rr(c,px+8,py+7,32,33,3,'#14232c','#344651');line(c,px+13,py+29,px+34,py+29,'#45626c');circle(c,px+31,py+13,2,col+'99');}
 }
 const way=game.path.pts;const route=()=>{c.beginPath();way.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));};c.lineJoin='round';c.lineCap='round';route();c.strokeStyle='#061019';c.lineWidth=45;c.stroke();route();c.strokeStyle=col+'65';c.lineWidth=38;c.stroke();route();c.strokeStyle='#1c3440';c.lineWidth=34;c.stroke();route();c.strokeStyle='#0b1924';c.lineWidth=27;c.stroke();route();c.strokeStyle=col+'44';c.lineWidth=1.5;c.setLineDash([6,10]);c.stroke();c.setLineDash([]);
 for(const s of game.path.seg){for(let d=30;d<s.len-18;d+=76){const a=Math.atan2(s.b.y-s.a.y,s.b.x-s.a.x),x=s.a.x+Math.cos(a)*d,y=s.a.y+Math.sin(a)*d;c.save();c.translate(x,y);c.rotate(a);c.strokeStyle=col+'60';c.lineWidth=1.6;c.beginPath();c.moveTo(-5,-5);c.lineTo(2,0);c.lineTo(-5,5);c.stroke();c.restore();}}
 for(let i=1;i<way.length-1;i++){const p=way[i];circle(c,p.x,p.y,3,col+'88');}
 const from=way[0],to=way.at(-1);rr(c,0,from.y-21,35,42,4,'#2d1722','#ff657d');rr(c,W-35,to.y-23,35,46,4,'#16372e','#6be9a5');label(c,'IN',10,from.y+4,'#ff92a4',9);label(c,'CORE',W-33,to.y+4,'#80f9b6',9);
 for(let x=1;x<COLS;x+=3)label(c,String(x).padStart(2,'0'),x*TILE+4,10,'#6d8996',8);
 }
 draw(game,hover,selected,placing,tick,paused,trainingTile=null){this.resize();if(this.mapId!==game.map.id)this.background(game);const c=this.ctx;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.drawImage(this.bg,0,0,W,H);
 const t=paused?game.time:tick,way=game.path.pts,from=way[0],to=way.at(-1);glow(c,8,from.y,42,'#ff657d');glow(c,W-11,to.y,52,'#70f0ac');
 for(let d=(t*54)%95;d<game.path.length;d+=95){const p=root.ZeroDay.at(game.path,d);circle(c,p.x,p.y,2.2,game.map.accent+'a0');}
 if(game.pulse>0){c.strokeStyle='#ff6178'+Math.floor(game.pulse/.65*180).toString(16).padStart(2,'0');c.lineWidth=7;c.strokeRect(3,3,W-6,H-6);}
 if(trainingTile){const p=center(trainingTile.x,trainingTile.y);rr(c,p.x-23,p.y-23,46,46,5,'#55e0ec32','#a5fbff');c.save();c.strokeStyle='#a5fbff';c.lineWidth=3;c.setLineDash([7,4]);c.strokeRect(p.x-22,p.y-22,44,44);c.restore();}if(hover&&placing){const p=center(hover.x,hover.y),b=TOWERS.find(b=>b.id===placing),valid=game.canPlace(hover.x,hover.y)&&game.cash>=b.cost;const col=valid?b.color:'#ff657d';circle(c,p.x,p.y,b.range,col+'0d',col+'99',1.5);rr(c,p.x-23,p.y-23,46,46,5,col+'25',col);if(valid){c.globalAlpha=.6;this.tower(c,{...p,type:placing,angle:-Math.PI/2,levels:[0,0]},t,false);c.globalAlpha=1;}}
 const sel=game.towers.find(t=>t.id===selected);if(sel){let s=towerStats(sel);circle(c,sel.x,sel.y,s.range,s.color+'12',s.color+'b0',1.5);}
 for(const unit of game.towers)this.tower(c,unit,t,unit.id===selected);
 for(const e of game.enemies)if(e.hp>0)this.enemy(c,e,t);
 for(const e of game.effects){let f=e.life/e.maxLife;c.globalAlpha=f;if(e.kind==='beam'){line(c,e.x,e.y,e.x2,e.y2,e.color+'60',7);line(c,e.x,e.y,e.x2,e.y2,e.color,2.5);circle(c,e.x2,e.y2,5,e.color+'70');}else if(e.kind==='blast'){circle(c,e.x2,e.y2,(e.r||35)*(1-f*.7),e.color+'22',e.color,2);glow(c,e.x2,e.y2,25,e.color);}else{const r=5+(1-f)*25;circle(c,e.x,e.y,r,null,e.color,2);for(let i=0;i<6;i++){let a=i*TAU/6;line(c,e.x+Math.cos(a)*r*.7,e.y+Math.sin(a)*r*.7,e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,e.color,2);}}c.globalAlpha=1;}
 if(hover&&!placing){const p=center(hover.x,hover.y);rr(c,p.x-23,p.y-23,46,46,4,null,'#7bdfe777');}
 if(trainingTile){const p=center(trainingTile.x,trainingTile.y);c.textAlign='center';rr(c,p.x-39,p.y+26,78,17,3,'#0b1f2c','#55e0ec');label(c,'DEPLOY HERE',p.x,p.y+38,'#b8fcff',10);c.textAlign='left';}
 if(game.wave===0&&game.towers.length===0&&!placing){rr(c,W/2-143,H/2-26,286,52,6,'#08131ce8','#3a6572');c.textAlign='center';label(c,'DEPLOY YOUR FIRST DEFENSE',W/2,H/2-3,'#b0edf0',13);label(c,'Select a unit in the arsenal →',W/2,H/2+15,'#8fa7b5',11);c.textAlign='left';}
 }
 tower(c,t,time,selected){const b=TOWERS.find(b=>b.id===t.type),color=b.color,l=t.levels[0]+t.levels[1],x=t.x,y=t.y;c.save();c.translate(x,y);
 glow(c,0,0,28+l*3,color);polygon(c,0,3,23,8,Math.PI/8);c.fillStyle='#070e16';c.fill();polygon(c,0,0,22,8,Math.PI/8);c.fillStyle='#233644';c.fill();c.strokeStyle=selected?'#f2ffff':color+'9c';c.lineWidth=selected?2:1;c.stroke();polygon(c,0,0,16,8,Math.PI/8);c.fillStyle='#0e1821';c.fill();c.strokeStyle='#506371';c.stroke();for(let i=0;i<4;i++){let a=Math.PI/4+i*TAU/4;circle(c,Math.cos(a)*17,Math.sin(a)*17,2.2,color+'c0');}
 if(l>=2){polygon(c,0,0,19,6,t.levels[0]*Math.PI/6);c.strokeStyle=color+'b0';c.lineWidth=2;c.stroke();}if(l>=4){for(let i=0;i<4;i++){let a=i*TAU/4;rr(c,Math.cos(a)*18-3,Math.sin(a)*18-3,6,6,2,color);}}if(b.kind==='support'||b.kind==='speed'){c.save();c.rotate(time*(b.kind==='support'?.6:-.7));for(let i=0;i<3;i++){c.rotate(TAU/3);rr(c,-3,-14,6,9,2,color,color+'90');}c.restore();circle(c,0,0,9,'#1b3541',color,2);circle(c,0,0,4,color);circle(c,0,0,14+Math.sin(time*2)*2,null,color+'50');}
 else{c.rotate(t.angle);const wide=b.kind==='blast'?16:b.kind==='sniper'?7:b.kind==='chain'?11:12;
 const body=c.createLinearGradient(0,-10,0,10);body.addColorStop(0,'#66808b');body.addColorStop(.42,'#344955');body.addColorStop(1,'#172632');rr(c,-12,-wide/2,25,wide,4,body,color+'90');rr(c,0,-wide/2+2,(b.kind==='sniper'?25:19)+l*1.1,wide-4,2,'#162632',color+'a0');rr(c,12,-2,b.kind==='sniper'?12:7,4,1,color);circle(c,-6,0,7,'#101c28',color,1.5);circle(c,-6,0,3.5,color);
 if(b.kind==='chain'){line(c,-6,-7,12,-7,color,2);line(c,-6,7,12,7,color,2);}
 if(b.kind==='slow'){circle(c,-6,0,11,null,color+'88',1.5);}
 if(b.kind==='dot'){for(let i=0;i<3;i++)circle(c,2+i*4,-5,2,color);}
 if(b.kind==='blast'){rr(c,11,-7,9,14,2,'#3c4d55',color);}
 }
 c.restore();if(l){for(let i=0;i<l;i++){rr(c,x-((l-1)*3)-2+i*6,y+18,4,3,1,color);}}}
 previewEnemy(canvas,type){const b=ENEMIES[type];if(!b)return;const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);const scale=type==='boss'?2.2:type==='ransomware'?2.6:3.2;c.save();c.translate(canvas.width/2,canvas.height/2);c.scale(scale,scale);this.enemy(c,{type,x:0,y:0,angle:0,hp:b.hp,maxHp:b.hp,slowTime:0,dotTime:0},.3);c.restore();}
 enemy(c,e,t){const b=ENEMIES[e.type],x=e.x,y=e.y,r=e.type==='boss'?22:e.type==='ransomware'?15:e.type==='trojan'?12:e.type==='fragment'?6:9;const color=b.color;c.save();c.translate(x,y);if(b.stealth)c.globalAlpha=.58+.18*Math.sin(t*5);glow(c,0,0,r*2.2,color);c.rotate(e.angle+(b.shape==='diamond'?Math.PI/4:0));
 switch(b.shape){case 'worm': for(let i=2;i>=0;i--){circle(c,-i*6,0,r-i*1.5,'#382d26',color,1.7);}break;
 case 'cluster': for(let i=0;i<3;i++){circle(c,Math.cos(i*TAU/3)*5,Math.sin(i*TAU/3)*5,6,'#3e263b',color,1.2);}break;
 case 'eye': c.beginPath();c.ellipse(0,0,12,7,0,0,TAU);c.fillStyle='#30264b';c.fill();c.strokeStyle=color;c.lineWidth=2;c.stroke();circle(c,0,0,3,color);break;
 case 'lock': rr(c,-r,-r,r*2,r*2,4,'#452b38',color);rr(c,-4,-5,8,10,2,color);line(c,-8,0,8,0,color,2);break;
 case 'zap': c.beginPath();c.moveTo(-10,-9);c.lineTo(5,-9);c.lineTo(0,-2);c.lineTo(11,-2);c.lineTo(-4,11);c.lineTo(-1,3);c.lineTo(-10,3);c.closePath();c.fillStyle=color;c.fill();break;
 case 'boss': polygon(c,0,0,r,8,t*.5);c.fillStyle='#302441';c.fill();c.strokeStyle=color;c.lineWidth=3;c.stroke();polygon(c,0,0,r*.68,6,-t*.45);c.strokeStyle='#f1c5ff';c.stroke();circle(c,0,0,7,color);break;
 default:polygon(c,0,0,r,b.shape==='hex'?6:4);c.fillStyle=color+'40';c.fill();c.strokeStyle=color;c.lineWidth=1.8;c.stroke();circle(c,0,0,r*.36,color);
 }
 c.restore();if(e.slowTime>0)circle(c,x,y,r+4,null,'#78aaff',1.5);if(e.dotTime>0)circle(c,x,y,r+6,null,'#ee7fc1',1.5);
 if(e.hp<e.maxHp||e.type==='boss'){rr(c,x-r,y-r-8,r*2,4,1,'#08131d');rr(c,x-r,y-r-8,r*2*Math.max(0,e.hp/e.maxHp),4,1,color);}
 }
}
root.ZeroDayRenderer=Renderer;
})(globalThis);
