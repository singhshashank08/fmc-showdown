import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const noop=()=>{};
function runGame(check){
 const elements=new Map();
 const painter=new Proxy({}, {get:(_,name)=>name==='createLinearGradient'||name==='createRadialGradient'
  ?()=>({addColorStop:noop}):noop});
 const element=()=>({
  children:[],selectedIndex:-1,style:{setProperty:noop},classList:{add:noop,remove:noop},
  append:noop,replaceChildren(...children){this.children=children;},setAttribute:noop,
  get value(){return String(this.selectedIndex);},set value(value){this.selectedIndex=+value;},
  getContext(){return painter;}
 });
 const document={getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id);},
  createElement:element,querySelectorAll:()=>[],addEventListener:noop};
 const window={addEventListener:noop,matchMedia:()=>({matches:false}),
  speechSynthesis:{getVoices:()=>[],cancel:noop,speak:noop}};
 const sandbox={window,document,location:{hash:'',protocol:'https:'},performance:{now:()=>0},
  Option:function(){},Image:function(){},SpeechSynthesisUtterance:function(){},requestAnimationFrame:noop,assert};
 const source=['cinematics.js','game.js'].map(name=>readFileSync(new URL('../public/'+name,import.meta.url),'utf8')).join('\n');
 vm.runInNewContext(source+'\n'+check,sandbox);
}

test('full meter freezes movement and clock, then health drains exactly once',()=>runGame(`
 start();update(3);
 const [a,b]=fighters;a.meter=100;
 b.x=780;b.y=47;b.vy=200;b.guard=true;
 const time=clock,target=b.x;
 attack(a,'l');assert.equal(a.meter,0);
 update(.9);
 assert.equal(clock,time);assert.equal(b.x,target);assert.equal(b.y,47);assert.equal(b.hp,100);
 attack(b,'k');assert.equal(b.attack,null);
 update(.52);assert.ok(b.hp<100&&b.hp>100-signatureMoves[a.index].damage);
 update(2);assert.equal(cinematic,null);
 assert.equal(b.hp,100-signatureMoves[a.index].damage);
 assert.equal(phase,'fight');frame(16);
`));

test('a lethal special ends only after the cinematic and starts a resettable victory emote',()=>runGame(`
 start();update(3);
 const [a,b]=fighters;a.meter=100;b.hp=8;wins=[1,0];
 attack(a,'l');update(1.95);
 assert.equal(b.hp,0);assert.equal(phase,'fight');
 update(.7);assert.equal(phase,'done');assert.equal(wins[0],2);
 assert.equal(celebration.side,0);assert.equal(banner.textContent,'500 FMC!');
 update(.5);assert.equal(celebration.elapsed,.5);frame(16);
 start();assert.equal(celebration,null);assert.equal(cinematic,null);
`));

test('all sixteen specials have distinct choreography, sounds and final dialogue',()=>runGame(`
 assert.equal(choreography.length,16);
 for(const key of ['frames','hits','sound','effect','finalLine'])
   assert.equal(new Set(choreography.map(move=>JSON.stringify(move[key]))).size,16);
 for(let i=0;i<16;i++){
   start();update(3);
   const [a,b]=fighters;a.index=i;a.meter=100;
   const move=choreography[i];
   attack(a,'l');update(move.hits[0][0]-.03);
   assert.equal(b.hp,100);frame(16);
   update(move.end);assert.equal(b.hp,100-signatureMoves[i].damage);
   assert.equal(cinematic,null);
 }
`));

test('victory speech waits for the fall and uses the actual winner’s line',()=>runGame(`
 start();update(3);
 const [a,b]=fighters;a.index=9;a.meter=100;b.hp=5;wins=[1,0];
 attack(a,'l');update(4);
 assert.equal(celebration.knockout,true);
 assert.equal(celebration.spoken,false);
 update(.95);
 assert.equal(celebration.spoken,true);
 assert.match(byId('dialogue').textContent,/Guys, we needed 500 FMC/);
 frame(16);
`));
