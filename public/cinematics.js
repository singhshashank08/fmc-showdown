'use strict';

// Pose rows describe time, approach fraction, lift, sprite pose, and body lean.
const choreography = [
 ['campaign','#67f5de',2.48,145,[[0,0,0,0,0],[.60,.25,0,0,-.12],[1.08,1,0,3,.11],[1.56,1,0,1,.06],[2.18,.91,0,0,0]],[[1.08,.42],[1.33,.28],[1.65,.30]],['triangle',330,660,990],'Campaign closed. Put that on the dashboard.'],
 ['dashboard','#ffb55d',2.25,140,[[0,0,0,0,0],[.56,.37,0,3,-.03],[1.04,1,0,3,.09],[1.81,.78,0,0,0]],[[.93,.2],[1.12,.30],[1.46,.5]],['square',220,440,880],'The dashboard speaks for itself.'],
 ['garland','#ffd56c',2.57,72,[[0,0,0,0,0],[.47,.58,27,0,-.2],[.82,1,24,1,.11],[1.25,.80,3,3,-.12],[1.62,1,0,2,.09],[2.23,.86,0,0,0]],[[.82,.33],[1.26,.27],[1.62,.4]],['sine',392,523,587],'I told you, Sanket and Varmala.'],
 ['freeze','#87caff',2.63,155,[[0,0,0,0,0],[.66,.33,0,3,0],[1.12,.8,0,3,.07],[1.73,1,0,1,.14],[2.4,.9,0,0,0]],[[1.12,.14],[1.73,.86]],['triangle',170,510,1020],'Found the drop-off. Right here.'],
 ['loop','#f797e8',2.45,120,[[0,0,0,0,0],[.46,.6,14,3,-.19],[.92,1,31,2,.15],[1.36,.78,0,0,-.12],[1.68,1,0,3,.07],[2.22,.9,0,0,0]],[[.92,.45],[1.68,.55]],['sine',523,659,392],'And that closes the loop.'],
 ['sprint','#8df782',2.14,62,[[0,0,0,0,0],[.42,.32,0,0,-.16],[.64,1,0,1,.26],[.98,.78,0,0,-.08],[1.12,1,13,2,.21],[1.79,.84,0,0,0]],[[.64,.4],[1.12,.6]],['sawtooth',109,220,176],'Sprint complete. What’s next?'],
 ['migration','#ad98ff',2.69,94,[[0,0,0,0,0],[.61,.71,0,3,-.09],[1.03,1,40,2,.16],[1.56,.47,16,0,-.15],[1.93,1,0,3,.10],[2.42,.83,0,0,0]],[[1.03,.32],[1.93,.68]],['triangle',440,880,550],'I circled back. Migration complete.'],
 ['stealth','#f29686',2.31,64,[[0,0,0,0,0],[.56,.08,0,0,-.11],[.75,.98,0,1,.2],[1.10,.47,18,0,-.08],[1.40,1,0,2,.16],[2.06,.85,0,0,0]],[[.75,.28],[1.40,.72]],['square',86,128,64],'Camera off. Match over.'],
 ['revamp','#28caff',2.58,72,[[0,0,0,0,0],[.55,.39,0,0,-.14],[.89,1,0,1,.22],[1.23,.71,10,0,-.10],[1.51,1,0,3,.17],[1.77,1,22,2,.13],[2.29,.88,0,0,0]],[[.89,.27],[1.51,.36],[1.77,.37]],['sawtooth',98,157,247],'I took care of it. Revamp complete.'],
 ['override','#ffc04e',2.72,85,[[0,0,0,0,0],[.60,.18,0,0,-.16],[1.10,.83,36,3,.25],[1.35,1,0,3,.10],[2.39,.85,0,0,0]],[[1.35,1]],['triangle',262,330,523],'Guys, we needed 500 FMC. There it is.'],
 ['micdrop','#9dd7ff',2.72,104,[[0,0,0,0,0],[.48,.32,0,3,-.08],[.82,.58,0,3,.05],[1.26,.76,17,3,.13],[1.76,1,35,2,.22],[2.15,.78,0,1,.08],[2.52,.73,0,0,0]],[[.82,.22],[1.26,.28],[1.76,.50]],['sine',330,495,742],'carlo ka bhayija hu mei'],
 ['wave','#65b8ff',2.53,170,[[0,0,0,0,0],[.58,.23,0,3,-.15],[1.19,1,0,3,.19],[1.84,.82,0,3,-.05],[2.24,.79,0,0,0]],[[1.19,.32],[1.49,.28],[1.77,.4]],['sine',185,247,371],'That’s what conversion looks like.'],
 ['roadblock','#f88874',2.49,68,[[0,0,0,0,0],[.43,.34,0,0,-.13],[.84,1,0,2,.17],[1.24,.71,14,0,-.09],[1.55,1,0,1,.24],[2.21,.93,0,0,0]],[[.84,.35],[1.55,.65]],['square',104,139,208],'Your journey ends here.'],
 ['trust','#ff8599',2.62,66,[[0,0,0,0,0],[.48,.24,0,3,-.19],[.83,.45,0,3,-.12],[1.12,.16,9,0,-.27],[1.42,1,19,1,.33],[1.86,1,0,3,.10],[2.34,.82,0,0,0]],[[1.42,.58],[1.86,.42]],['triangle',554,234,117],'i dont trust on you words buddy'],
 ['spark','#f4a1ff',2.55,104,[[0,0,0,0,0],[.46,.52,10,3,-.12],[.79,.94,26,3,.13],[1.22,.71,12,0,-.08],[1.58,1,0,2,.12],[2.21,.88,0,0,0]],[[.79,.22],[1.13,.28],[1.58,.5]],['triangle',698,932,1175],'Approved, shipped, and undefeated.'],
 ['channel','#ffb881',2.28,80,[[0,0,0,0,0],[.42,.32,0,0,-.10],[.76,1,20,2,.12],[1.11,.72,20,0,-.16],[1.47,1,0,1,.19],[1.99,.83,0,0,0]],[[.76,.41],[1.47,.59]],['sawtooth',147,294,196],'Switch the channel. I’m still here.'],
 ['noodles','#ffd16c',3.2,100,[[0,0,0,0,0],[.50,.33,0,3,-.10],[.89,.54,0,3,.11],[1.30,.78,29,2,-.16],[1.77,1,47,2,.21],[2.34,1,0,3,.17],[2.89,.79,0,0,0]],[[1.05,.20],[1.77,.30],[2.34,.50]],['triangle',523,659,784],'chowmein khalo chowmein']
].map(([effect,color,end,gap,frames,hits,sound,finalLine])=>({effect,color,end,gap,frames,hits,sound,finalLine}));

const victoryPoses=[
 [[0,0,0,0,0],[.52,0,16,1,.10],[1.12,0,0,3,.02],[2.0,0,0,0,0]],
 [[0,0,0,0,0],[.51,0,0,3,.07],[1.04,0,16,2,.14],[1.53,0,0,0,0]],
 [[0,0,0,0,0],[.44,0,11,1,.06],[.87,0,0,0,-.08],[1.2,0,22,3,.12],[2.08,0,0,0,0]],
 [[0,0,0,0,0],[.60,0,24,2,.13],[.98,0,0,3,.04],[2.04,0,0,0,0]]
];
let cinematic=null;
let celebration=null;
const clamp01=value=>Math.max(0,Math.min(1,value));
const easeOut=value=>1-Math.pow(1-clamp01(value),3);
const blend=(start,end,ratio)=>start+(end-start)*ratio;
const boundedX=x=>Math.max(53,Math.min(847,x));

function samplePose(frames,time){
 const next=frames.findIndex(frame=>frame[0]>time);
 if(next<0)return frames.at(-1).slice(1);
 const left=frames[Math.max(0,next-1)],right=frames[next];
 const progress=clamp01((time-left[0])/(right[0]-left[0]));
 return [blend(left[1],right[1],easeOut(progress)),blend(left[2],right[2],progress),
   progress>=.88?right[3]:left[3],blend(left[4],right[4],progress)];
}
function launchCinematic(attacker){
 const side=fighters.indexOf(attacker),defender=fighters[1-side];
 const move=choreography[attacker.index],spec=signatureMoves[attacker.index];
 const direction=Math.sign(defender.x-attacker.x)||attacker.dir;
 cinematic={side,elapsed:0,hitCount:0,pose:0,lean:0,startX:attacker.x,
   approachX:Math.abs(defender.x-attacker.x)>move.gap?boundedX(defender.x-direction*move.gap):attacker.x,
   attackerY:attacker.y,targetY:defender.y,startHp:defender.hp,endHp:Math.max(0,defender.hp-spec.damage)};
 attacker.dir=direction;attacker.vy=0;attacker.meter=0;
 attacker.guard=false;attacker.walk=false;defender.walk=false;
 attacker.attack={key:'l',elapsed:0,hit:false};
 specialSound(attacker.index);
 sayLine(roster[attacker.index][0]+': '+spec.line,'special'+attacker.index,3);
}
function advanceCinematic(dt){
 const cut=cinematic,attacker=fighters[cut.side],defender=fighters[1-cut.side];
 const move=choreography[attacker.index],spec=signatureMoves[attacker.index];
 cut.elapsed=Math.min(move.end,cut.elapsed+dt);
 const t=cut.elapsed,[distance,lift,pose,lean]=samplePose(move.frames,t);
 cut.pose=pose;cut.lean=lean;
 attacker.x=blend(cut.startX,cut.approachX,distance);
 attacker.y=blend(cut.attackerY,0,distance)+lift;
 attacker.attack.elapsed=pose?spec.windup+.025:Math.min(spec.windup*.99,t);
 while(cut.hitCount<move.hits.length&&move.hits[cut.hitCount][0]<=t){
   cut.hitCount++;
   defender.guard=false;defender.attack=null;defender.vy=0;
   attacker.attack.hit=true;
   specialImpactSound(attacker.index,cut.hitCount);
   impact=.11+cut.hitCount*.035;shake=.10+cut.hitCount*.04;
   if(cut.hitCount===1&&spec.type==='recover')attacker.hp=Math.min(100,attacker.hp+12);
   if(cut.hitCount===1)defender.meter=Math.min(100,defender.meter+11);
   for(let i=0;i<16+cut.hitCount*5;i++){
     const angle=i*2.39996,speed=45+(i*43)%310;
     sparks.push({x:defender.x,y:floor-defender.y-83,vx:Math.cos(angle)*speed,
       vy:Math.sin(angle)*speed,life:.25+(i%7)*.06,color:i%2?'#fff1b7':move.color});
   }
 }
 if(cut.hitCount){
   const total=move.hits.reduce((sum,[at,weight])=>sum+weight*clamp01((t-at-.035)/.21),0);
   const lastHit=move.hits[cut.hitCount-1][0];
   defender.hp=blend(cut.startHp,cut.endHp,clamp01(total));
   defender.x=boundedX(defender.x+attacker.dir*(spec.push+22)*dt*1.3*(t-lastHit<.27));
   defender.y=blend(cut.targetY,0,easeOut((t-move.hits[0][0])/.45));
   defender.stun=.17;defender.flash=t-lastHit<.10?.13:0;
 }
 if(t>=move.end){
   defender.hp=cut.endHp;attacker.attack=null;cinematic=null;peerPressed.clear();
   if(defender.hp===0)endRound();
 }
}
function beginCelebration(side){
 const winner=fighters[side],loser=fighters[1-side];
 celebration={side,elapsed:0,spoken:false,knockout:loser.hp<=0};
 winner.attack=null;winner.guard=false;winner.walk=false;winner.y=0;winner.vy=0;
 loser.attack=null;loser.guard=false;loser.walk=false;loser.y=0;loser.vy=0;
}
function tickCelebration(dt){
 celebration.elapsed=Math.min(celebration.elapsed+dt,5);
 if(celebration.spoken||celebration.elapsed<.95)return;
 celebration.spoken=true;
 const fighter=fighters[celebration.side],move=choreography[fighter.index];
 sayLine(roster[fighter.index][0]+': '+move.finalLine,'victory'+fighter.index,4);
}
function drawSignatureEffect(){
 const cut=cinematic;
 if(!cut)return;
 const attacker=fighters[cut.side],target=fighters[1-cut.side];
 const move=choreography[attacker.index], t=cut.elapsed;
 const since=cut.hitCount?t-move.hits[cut.hitCount-1][0]:0;
 const burst=cut.hitCount?Math.max(0,1-since/.48):.35;
 const x=target.x,y=floor-target.y-83, origin=attacker.x+attacker.dir*42;
 const crossover=blend(origin,x,clamp01(t/move.hits[0][0]));
 const color=move.color;
 ctx.save();ctx.globalAlpha=.22+burst*.7;
 switch(move.effect){
 case 'campaign':
   for(let i=0;i<5;i++){
     const xx=blend(origin,x,clamp01(t*1.1-i*.12)), yy=y-36+i*17;
     rect(xx-18,yy,36,19,'#182236');rect(xx-16,yy+2,32,3,color);
     line([[xx-13,yy+12],[xx+12,yy+12]],color,1);
   }break;
 case 'dashboard':
   for(let i=0;i<7;i++){const h=(18+(i*43)%78)*Math.min(1,t*2);rect(x-46+i*13,y+46-h,8,h,color);}break;
 case 'garland':
   for(let i=0;i<20;i++){
     const a=i*Math.PI/10+t*3,r=31+16*burst;
     ellipse(crossover+Math.cos(a)*r,y+Math.sin(a)*r,4,4,i%2?'#ff7e5e':color);
   }break;
 case 'freeze':
   for(let i=0;i<8;i++){
     const a=i*Math.PI/4,dx=Math.cos(a)*57,dy=Math.sin(a)*74;
     line([[x,y],[x+dx,y+dy],[x+dx*.75-8,y+dy*.75]],color,2);
   }break;
 case 'loop':
   for(let i=0;i<3;i++){
     ctx.strokeStyle=color;ctx.lineWidth=2+i;ctx.beginPath();
     ctx.ellipse(i===0?origin:x,y,23+i*10,42+i*11,t*(i%2?1:-1),0,Math.PI*2);ctx.stroke();
   }break;
 case 'migration':
   for(const xx of [origin,x]){
     ctx.strokeStyle=color;ctx.lineWidth=4;ctx.beginPath();
     ctx.ellipse(xx,y,28,54,(xx===origin?1:-1)*.22,0,Math.PI*2);ctx.stroke();
   }
   for(let i=0;i<4;i++)rect(blend(origin,x,(t*1.5+i*.25)%1)-3,y-3,6,6,color);
   break;
 case 'sprint':
   for(let i=0;i<5;i++)line([[attacker.x-attacker.dir*(70-i*8),y+i*10],[attacker.x+attacker.dir*35,y+i*10]],color,i%2?2:4);
   break;
 case 'stealth':
   for(let i=0;i<4;i++){
     const xx=attacker.x-attacker.dir*(16+i*12);
     ellipse(xx,y+i*4,13-i*2,26-i*3,i%2?'#ffbb9970':color+'65');
   }break;
 case 'revamp':
   for(let i=0;i<4;i++){
     line([[x-36+i*17,y-42],[x-16+i*17,y],[x-36+i*17,y+42]],color,4);
   }break;
 case 'override':
   label('500',x,y+12,68,color,'center');
   for(let i=0;i<3;i++)line([[x-45,y+25+i*8],[x+45,y+25+i*8]],color,2);
   break;
 case 'micdrop': {
   const energy=clamp01(t/1.75), direction=attacker.dir;
   for(let i=0;i<5;i++){
     const r=16+((t*160+i*20)%104);
     const points=Array.from({length:15},(_,j)=>{
       const a=(j/14-.5)*Math.PI*.93;
       return [crossover+direction*Math.cos(a)*r,y+Math.sin(a)*r];
     });
     line(points,i%2?color:'#ecfaff',2+burst*3);
   }
   for(let i=0;i<12;i++){
     const h=(9+Math.abs(Math.sin(i*2.3+t*17))*34)*energy;
     rect(x-52+i*9,y+50-h,5,h,i%3?color:'#effaff');
   }
   break;
 }
 case 'channel':
   for(let i=0;i<3;i++){
     const xx=blend(origin,x,(t*1.7+i*.29)%1);
     ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();
     ctx.arc(xx,y,15+i*11,-.85,.85);ctx.stroke();
   }break;
 case 'wave':
   for(let i=0;i<4;i++){
     const xx=crossover-i*14*attacker.dir;
     line([[xx-16,y-37],[xx+18,y-13],[xx-15,y+16],[xx+18,y+36]],color,4-i*.6);
   }break;
 case 'roadblock':
   for(let i=0;i<4;i++)line([[x-37+i*11,y+35],[x-10+i*11,y-35]],color,5);
   break;
 case 'trust': {
   const radius=20+burst*43;
   const shield=Array.from({length:7},(_,i)=>{
     const angle=i*Math.PI/3;
     return [crossover+Math.cos(angle)*radius,y+Math.sin(angle)*radius];
   });
   line(shield,color,4);
   if(cut.hitCount)for(let i=0;i<8;i++){
     const a=i*Math.PI/4, r=radius+since*110;
     line([[x+Math.cos(a)*r,y+Math.sin(a)*r],
           [x+Math.cos(a+.14)*(r+24),y+Math.sin(a+.14)*(r+24)]],i%2?color:'#fff0ef',3);
   }
   else label('?',crossover,y+13,31,'#fff1f2','center');
   break;
 }
 case 'noodles': {
   const progress=clamp01(t/2.34);
   for(let strand=0;strand<8;strand++){
     const trail=Array.from({length:22},(_,i)=>{
       const along=i/21, angle=along*8.5+t*8+strand*.54;
       const radius=(21+25*progress+strand*2.4)*along;
       return [blend(origin,x,along*progress)+Math.cos(angle)*radius,
               y+Math.sin(angle)*radius*.72];
     });
     line(trail,strand%3?'#ffd072':'#fff2b4',2+burst*1.8);
   }
   for(let i=0;i<9;i++){
     const a=i*2.4+t*3, r=21+progress*60;
     ellipse(crossover+Math.cos(a)*r,y+Math.sin(a)*r,3,2,i%2?'#88eb96':'#ef8365');
   }
   if(cut.hitCount===3)ellipse(x,y+35,18+burst*82,4+burst*9,'#ffd38780');
   break;
 }
 case 'spark':
   for(let i=0;i<14;i++){
     const a=i*2.39996+t,r=25+(i*11)%49;
     ellipse(crossover+Math.cos(a)*r,y+Math.sin(a)*r,2+i%3,2+i%3,color);
   }break;
 }
 ctx.restore();
}
function drawCinematicOverlay(){
 if(!cinematic)return;
 const cut=cinematic,attacker=fighters[cut.side],defender=fighters[1-cut.side];
 const move=choreography[attacker.index];
 rect(0,0,900,84,'#080710ed');rect(0,387,900,63,'#080710ef');
 label(roster[attacker.index][1].toUpperCase(),450,126,31,'#fff3d3','center');
 const x=Math.max(110,Math.min(790,defender.x));
 if(!cut.hitCount)label('TIME FROZEN',x,193,14,move.color,'center');
 else{
   const damage=Math.round(cut.startHp-defender.hp);
   if(damage)label('−'+damage+' HP',x,184,29,move.color,'center');
   if(move.hits.length>1)label(cut.hitCount+' / '+move.hits.length+' HITS',x,208,13,'#fff3d3','center');
 }
}
function drawCelebration(){
 if(!celebration)return;
 const winner=fighters[celebration.side], t=celebration.elapsed;
 const x=winner.x,color=choreography[winner.index].color;
 const halo=ctx.createRadialGradient(x,281,16,x,281,172);
 halo.addColorStop(0,color+'aa');halo.addColorStop(1,color+'00');
 rect(x-172,109,344,344,halo);
 if(t<3.3){
   for(let i=0;i<29;i++){
     const angle=i*Math.PI*2/29+t*.8,r=38+((i*17+t*76)%125);
     ellipse(x+Math.cos(angle)*r,287+Math.sin(angle)*r*.65,3,3,i%3===0?'#fff0bd':color);
   }
 }
}
