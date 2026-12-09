const test=require('node:test'),assert=require('node:assert/strict');
const {Game,ENEMIES,TILE}=require('../src/engine.js');
const {Tutorial,target,enemyProfile}=require('../src/onboarding.js');

test('new tutorial guides real Quick Defense wave and leaves the core intact',()=>{
 const t=new Tutorial(),g=new Game('perimeter','quick');
 assert.equal(g.rules.max,10);assert.equal(t.stage,0);
 assert.equal(t.allowsStart(),false);assert.equal(t.allowsChoose('edr'),false);
 t.choose('edr');assert.equal(t.stage,0);
 t.choose('firewall');assert.equal(t.stage,1);
 assert.equal(t.allowsPlace(3,3),false);assert.equal(t.allowsPlace(target.x,target.y),true);
 const tower=g.place('firewall',target.x,target.y);assert.ok(tower);
 t.placed(tower.id);assert.equal(t.stage,2);
 assert.equal(t.allowsUpgrade(tower.id,1),false);assert.equal(t.allowsUpgrade(tower.id,0),true);
 assert.ok(g.upgrade(tower.id,0));t.upgraded(tower.id,0);
 assert.equal(t.stage,3);assert.ok(t.allowsStart());
 assert.ok(g.start());t.started();assert.equal(t.stage,4);assert.equal(t.observe(g),false);
 let ticks=0;while(g.state==='wave'&&ticks++<3600)g.step(1/60);
 assert.equal(g.state,'ready');assert.equal(g.wave,1);assert.equal(g.leaks,0);assert.equal(g.core,g.rules.core);
 assert.equal(t.observe(g),true);assert.equal(t.done,true);assert.equal(t.active,false);
 assert.ok(t.allowsStart());assert.ok(g.start());assert.equal(g.wave,2);
});

test('tutorial can be skipped at every stage and replayed on demand',()=>{
 for(let i=0;i<=5;i++){const t=new Tutorial();t.stage=i;t.dismiss();assert.equal(t.visible,false);assert.ok(t.allowsChoose('agent'));assert.ok(t.allowsPlace(0,0));assert.ok(t.allowsUpgrade(1,1));assert.ok(t.allowsStart());}
 assert.equal(new Tutorial(true).visible,false);assert.equal(new Tutorial(false).stage,0);
});

test('all nine enemy dossiers use canonical engine stats and have distinct guidance',()=>{
 const profiles=Object.keys(ENEMIES).map(type=>{const p=enemyProfile(type,ENEMIES,TILE),b=ENEMIES[type];assert.ok(p.desc&&p.counter&&p.tag);assert.equal(p.name,b.name);assert.equal(p.hp,b.hp);assert.equal(p.speed,b.speed/TILE);assert.equal(p.armor,Math.round((b.armor||0)*100));assert.equal(p.reward,b.reward);assert.equal(p.leak,b.leak);assert.equal(p.split,b.split||0);assert.equal(p.stealth,!!b.stealth);return p;});
 assert.equal(profiles.length,9);assert.equal(new Set(profiles.map(p=>p.desc)).size,9);
 assert.equal(enemyProfile('unknown',ENEMIES,TILE),null);
});
