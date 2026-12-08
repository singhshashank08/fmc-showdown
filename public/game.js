
'use strict';
const roster = [
 ['Shashank Singh','Push Blast','#e95377',0,0],['Cesar Arango','Dashboard Surge','#ffab43',1,1],
 ['Donald Laudencia','FMC Takeover','#5bc8ff',2,0],['Esteban Molina','Funnel Freeze','#aa8cff',3,1],
 ['Valentina Ospina','Lifecycle Loop','#ed83ff',1,2],['Shaurya Pal','Sprint Strike','#51e8c3',4,0],
 ['Amisha Sharma','Launch Pulse','#ff7b9e',5,0],['Aman K. Singh','Stealth Sync','#dbc990',6,0],
 ['Vasu Mittal','Bundle Breaker','#458dff',3,0],['Karthik Krishna','Growth Override','#79dcf1',7,0],
 ['Rishabh Sharma','Carlo’s Soundcheck','#8ea8ff',1,2],['Thiago Bonato','Conversion Wave','#f27b57',3,1],
 ['Shubham A. Sharma','Journey Jam','#44d8a3',3,0],['Sanket','Trust Check','#efdb77',3,0],
 ['Lavish','Creative Spark','#c979ee',4,0],['Bhandari','Channel Boost','#fa926b',0,0],
 ['Sheshank Pandey','Chow Mein Cyclone','#ffc46a',0,0]
];
const byId = id => document.getElementById(id);
const canvas = byId('arena'), ctx = canvas.getContext('2d');
const player = byId('player'), opponent = byId('opponent'), banner = byId('banner');
const portraits = new Map();
const atlasSource = '/assets/portraits.jpg';
const room = new Image();
const roomSource='/assets/growth-war-room.jpg';
if(roomSource)room.src=roomSource;
const fullBodyFrames = Array.from({length:roster.length},()=>[]);
const featuredPortraits=new Map();
const featuredSheetSource='/assets/fighters-signatures.jpg';
const featuredRows=[13,10,16];
const featuredRowEdges=[0,.285,.572,.876];
const fullBodySources = ['/assets/fighters-01.jpg', '/assets/fighters-02.jpg', '/assets/fighters-03.jpg', '/assets/fighters-04.jpg'];

function prepareFighterSheet(sheet,group,rows){
 const layer=document.createElement('canvas');
 layer.width=sheet.naturalWidth;
 layer.height=sheet.naturalHeight;
 const paint=layer.getContext('2d',{willReadFrequently:true});
 paint.drawImage(sheet,0,0);
 const pixels=paint.getImageData(0,0,layer.width,layer.height);
 const data=pixels.data;
 for(let i=0;i<data.length;i+=4){
   const red=data[i],green=data[i+1],blue=data[i+2];
   const chroma=Math.min(red,blue)-green;
   if(chroma>30&&red>105&&blue>85){
     data[i+3]=Math.max(0,255-(chroma-30)*8);
     if(data[i+3]){data[i]=Math.min(red,green+28);data[i+2]=Math.min(blue,green+28);}
   }
 }
 paint.putImageData(pixels,0,0);
 const tileWidth=Math.floor(layer.width/4),tileHeight=Math.floor(layer.height/4);
 const margin=2;
 for(let row=0;row<(rows?.length??4);row++){
   const fighterIndex=rows?.[row]??(group*4+row);
   if(!rows&&featuredPortraits.has(fighterIndex))continue;
   for(let pose=0;pose<4;pose++){
     const top=rows?Math.round(featuredRowEdges[row]*layer.height):row*tileHeight;
     const bottomEdge=rows?Math.round(featuredRowEdges[row+1]*layer.height):(row+1)*tileHeight;
     const x=pose*tileWidth+margin,y=top+margin;
     const width=tileWidth-2*margin,height=bottomEdge-top-2*margin;
     let bottom=0;
     const torso=[];
     for(let dy=0;dy<height;dy++){
       for(let dx=0;dx<width;dx++){
         if(data[((y+dy)*layer.width+x+dx)*4+3]<200)continue;
         bottom=dy;
         if(dy>height*.26&&dy<height*.50)torso.push(dx);
       }
     }
     torso.sort((a,b)=>a-b);
     const center=torso.length?torso[Math.floor(torso.length*.48)]:width/2;
     fullBodyFrames[fighterIndex][pose]={layer,x,y,width,height,center,bottom:bottom||height*.94};
     if(rows&&pose===0){
       const portrait=document.createElement('canvas');
       portrait.width=portrait.height=128;
       const size=Math.round(width*.60);
       const left=Math.max(0,Math.min(width-size,center-size/2));
       const art=portrait.getContext('2d');
       art.fillStyle='#19253b';art.fillRect(0,0,128,128);
       art.drawImage(layer,x+left,y,size,size,0,0,128,128);
       featuredPortraits.set(fighterIndex,portrait.toDataURL('image/png'));
     }
   }
 }
}
for(const [group,source] of fullBodySources.entries()){
 const sheet=new Image();
 sheet.onload=()=>{prepareFighterSheet(sheet,group);renderSelectionPreviews();};
 sheet.src=source;
}

const featuredSheet=new Image();
featuredSheet.onload=()=>{
 prepareFighterSheet(featuredSheet,0,featuredRows);
 populate();
 selectSetup();
};
featuredSheet.src=featuredSheetSource;

const atlas = new Image();
if(atlasSource) atlas.src=atlasSource;

const characterSpecials={
  0:{name:'Campaign Takeover',line:'Campaign is live. Sending the full takeover!',tones:[146,440,659],prop:'CAMPAIGN'},
  2:{name:'Varmala Flurry',line:'I told you, Sanket and Varmala!',tones:[349,523,392],prop:'VARMALA'},
  8:{name:'Revamp Rush',line:'I’ll take care of it. Let’s revamp!',tones:[98,147,196],prop:'REVAMP'},
  6:{name:'Migration Loop',line:'I’ll circle back to you. Migration!',tones:[440,660,880],prop:'MIGRATION'},
  9:{name:'500 FMC Override',line:'Guys, we need 500 FMC!',tones:[261.63,329.63,523.25],prop:'500 FMC'},
  10:{name:'Carlo’s Soundcheck',line:'carlo ka bhayija hu mei',tones:[330,495,742]},
  13:{name:'Trust Check',line:'i dont trust on you words buddy',tones:[554,234,117]},
  16:{name:'Chow Mein Cyclone',line:'chowmein khalo chowmein',tones:[523,659,784]}
};
Object.entries(characterSpecials).forEach(([i,move])=>{roster[i][1]=move.name;});
roster[9][0]='Karthik Krishna (KK)';
const signatureMoves = [
 ['wave',310,24,55,.28,'Long-range push shockwave','Your phone buzzed. That was me.'],
 ['snare',245,21,18,.34,'Long hit stun','The dashboard says you dropped off.'],
 ['rush',145,31,68,.24,'Fast advancing strike','Five hundred FMC. Put it on the board.'],
 ['snare',280,18,14,.32,'Longest hit stun','I found the drop-off. It’s right here.'],
 ['recover',180,22,28,.30,'Restores 12 health on hit','You thought the journey was over?'],
 ['rush',130,26,65,.17,'Fastest advancing strike','That was the warm-up sprint.'],
 ['wave',260,29,42,.40,'Heavy midrange pulse','This launch is going live.'],
 ['rush',110,34,50,.31,'Heavy close-range dash','Camera off. Game on.'],
 ['break',145,34,72,.36,'Breaks an active guard','You can block the hit. Try blocking the bundle.'],
 ['break',165,31,58,.36,'Longer-range guard break','What’s the impact? Watch.'],
 ['snare',230,25,20,.29,'Quick midrange stun','Wrong segment. This one is mine.'],
 ['wave',340,21,60,.42,'Longest-range shockwave','That’s what conversion looks like.'],
 ['break',120,37,64,.41,'Heavy close-range guard break','Your journey just hit a roadblock.'],
 ['wave',290,28,43,.36,'Fast long-range burst','I ran it twice. Same result.'],
 ['recover',200,19,34,.27,'Restores 12 health on hit','Here’s the creative that got approved.'],
 ['rush',160,23,80,.25,'Advancing strike with big knockback','Switch the channel. I’m still here.'],
 ['wave',245,30,52,.32,'Three-hit golden noodle cyclone','chowmein khalo chowmein']
 ].map(([type,range,damage,push,windup,description,line])=>
   ({type,range,damage,push,windup,time:windup+.46,description,line}));
for(const [i,special] of Object.entries(characterSpecials))signatureMoves[i].line=special.line;
Object.assign(signatureMoves[8],{type:'rush',range:145,description:'Advancing revamp strike'});
Object.assign(signatureMoves[6],{type:'recover',range:220,description:'Migration loop restores 12 health on hit'});
Object.assign(signatureMoves[13],{type:'rush',range:125,description:'Feint, palm counter and shockwave'});
Object.assign(signatureMoves[10],{description:'Microphone pulses and a bass-drop finisher'});
const dialogueLines = [
 'The campaign is live.', 'I brought the numbers.', 'Time to close the loop.', 'Let’s check that funnel.',
 'Right message. Right moment.', 'I’m already on the next sprint.', 'Ready for launch?', 'Camera off. Game on.',
 'Let’s bundle this up.', 'Show me the growth.', 'I’ve got a segment for that.', 'Watch that conversion climb.',
 'Your journey ends here.', 'I ran the numbers twice.', 'Here’s the final creative.', 'Time to switch channels.', 'chowmein khalo chowmein'
];
let audioContext, voice, sound=true, subtitleUntil=0, nextBeat=0, beat=0;
let shake=0, impact=0, intro=0, roundNumber=1, pointWinner=-1;
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const phonePortrait=window.matchMedia('(orientation: portrait) and (max-width: 900px) and (any-pointer: coarse)');
phonePortrait.addEventListener?.('change',()=>{
 held.clear();
 pressed.clear();
});
function unlockAudio(){
 const AudioEngine=window.AudioContext||window.webkitAudioContext;
 if(!sound||!AudioEngine)return;
 audioContext??=new AudioEngine();
 if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
}
function sfx(kind){
 if(roomRole==='host'&&onlineActive)pendingFx=kind;
 if(!sound||!audioContext)return;
 const effects={
   jab:[245,95,.12,'triangle'],kick:[150,51,.18,'square'],
   block:[610,318,.13,'triangle'],special:[360,105,.48,'sawtooth'],
   jump:[145,293,.14,'sine'],swing:[185,121,.075,'triangle'],
   win:[260,690,.44,'triangle'],bell:[680,420,.21,'sine']
 };
 const [from,to,span,type]=effects[kind];
 const time=audioContext.currentTime, oscillator=audioContext.createOscillator(), gain=audioContext.createGain();
 oscillator.type=type;oscillator.frequency.setValueAtTime(from,time);
 oscillator.frequency.exponentialRampToValueAtTime(to,time+span);
 gain.gain.setValueAtTime(.001,time);gain.gain.exponentialRampToValueAtTime(kind==='special'?.13:.085,time+.012);
 gain.gain.exponentialRampToValueAtTime(.001,time+span);
 oscillator.connect(gain);gain.connect(audioContext.destination);
 oscillator.start(time);oscillator.stop(time+span+.01);
}
function score(){
 if(!sound||!audioContext||audioContext.state!=='running'||pause||phase!=='fight')return;
 const time=audioContext.currentTime;
 if(time<nextBeat)return;
 nextBeat=time+.275;
 const oscillator=audioContext.createOscillator(),gain=audioContext.createGain();
 oscillator.type='triangle';
 oscillator.frequency.value=[82.41,82.41,123.47,110,82.41,98,123.47,73.42][beat++%8];
 gain.gain.setValueAtTime(.001,time);gain.gain.exponentialRampToValueAtTime(.075,time+.014);
 gain.gain.exponentialRampToValueAtTime(.001,time+.21);
 oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start(time);oscillator.stop(time+.22);
}
function playSignatureTone(type,frequency,end,delay,length,volume){
 if(!sound||!audioContext)return;
 const t=audioContext.currentTime+delay,osc=audioContext.createOscillator(),gain=audioContext.createGain();
 osc.type=type;osc.frequency.setValueAtTime(frequency,t);
 osc.frequency.exponentialRampToValueAtTime(end,t+length);
 gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.001,t+length);
 osc.connect(gain);gain.connect(audioContext.destination);osc.start(t);osc.stop(t+length+.01);
}
function specialSound(index){
 const [type,...notes]=choreography[index].sound;
 const spacing=.062+index%4*.035;
 notes.forEach((note,n)=>playSignatureTone(type,note,note*(index%2?1.33:.72),n*spacing,.13+index%5*.025,.085));
}
function specialImpactSound(index,hit){
 const [type,...notes]=choreography[index].sound;
 const note=notes[(hit-1)%notes.length];
 playSignatureTone(type,note*1.4,note*.52,0,.12+index%4*.03,.10);
 playSignatureTone('sine',120+index*6,43+hit*7,0,.12,.105);
}
function sayLine(line,clip,seconds=2.1){
 lastClip=clip;
 byId('dialogue').textContent=line;subtitleUntil=seconds;
 const speech=window.speechSynthesis;
 if(!speech)return;
 speech.cancel();
 if(sound){
   const fighter=Number(clip.match(/\d+$/)?.[0]??-1);
   const spoken=(line.includes(': ')?line.split(': ').slice(1).join(': '):line).replace('500 FMC','Five hundred F M C');
   voice=new SpeechSynthesisUtterance(spoken.replace(/FMC/g,'F M C'));
   const availableVoices=speech.getVoices();
   const hindi=fighter===10||fighter===16;
   const voices=availableVoices.filter(item=>item.lang.startsWith(hindi?'hi':'en'));
   if(fighter>=0&&voices.length)voice.voice=voices[fighter%voices.length];
   voice.lang=voice.voice?.lang||(hindi?'hi-IN':'en-US');voice.rate=fighter<0?1.03:.96+(fighter%6)*.07;
   voice.pitch=fighter<0?.72:.83+(fighter%5)*.11;
   voice.volume=.92;speech.speak(voice);
 }
}
function announce(message){
 banner.textContent=message;banner.classList.remove('pop');
 if(message&&!reducedMotion){void banner.offsetWidth;banner.classList.add('pop');}
}
document.addEventListener('pointerdown',unlockAudio,{passive:true});
byId('sound').onclick=()=>{
 sound=!sound;
 byId('sound').textContent=sound?'Sound on':'Sound off';
 byId('sound').setAttribute('aria-pressed',sound);
 if(sound){unlockAudio();sfx('bell');}else window.speechSynthesis?.cancel();
};
function initials(name){return name.split(/\s+/).slice(0,2).map(part=>part[0]).join('');}
function portraitTile(i){
 const tile=document.createElement('span');tile.className='portrait';tile.setAttribute('aria-hidden','true');
 const photo=portraits.get(i);
 if(photo){tile.style.backgroundImage='url('+photo.src+')';tile.style.backgroundSize='cover';}
 else if(featuredPortraits.has(i)){tile.style.backgroundImage='url('+featuredPortraits.get(i)+')';tile.style.backgroundSize='cover';}
 else if(i<16&&atlasSource){
   tile.style.backgroundImage='url('+atlasSource+')';tile.style.backgroundSize='400% 400%';
   tile.style.backgroundPosition=(i%4)*100/3+'% '+Math.floor(i/4)*100/3+'%';
 }else tile.textContent=initials(roster[i][0]);
 return tile;
}
try{
 roster.forEach((_,i)=>{
   signatureMoves[i].line=localStorage.getItem('fmc-quote-'+i)||signatureMoves[i].line;
   const source=localStorage.getItem('fmc-portrait-'+i);
   if(source){const photo=new Image();photo.src=source;portraits.set(i,photo);}
 });
}catch{}
byId('portraitFile').onchange=async event=>{
 const file=event.target.files?.[0], index=+player.value;
 if(!file)return;
 const url=URL.createObjectURL(file);
 try{
   const photo=new Image();photo.src=url;await photo.decode();
   const crop=document.createElement('canvas');crop.width=crop.height=160;
   const side=Math.min(photo.width,photo.height);
   crop.getContext('2d').drawImage(photo,(photo.width-side)/2,(photo.height-side)/2,side,side,0,0,160,160);
   const saved=new Image();saved.src=crop.toDataURL('image/jpeg',.86);await saved.decode();
   portraits.set(index,saved);
   let persisted=true;
   try{localStorage.setItem('fmc-portrait-'+index,saved.src);}catch{persisted=false;}
   populate();selectSetup();
   byId('status').textContent=persisted?'Portrait updated.':'Portrait updated for this session.';
 }catch{byId('status').textContent='Could not open this image. Try a JPG or PNG.';}
 finally{URL.revokeObjectURL(url);event.target.value='';}
};
byId('clearPortrait').onclick=()=>{
 portraits.delete(+player.value);
 try{localStorage.removeItem('fmc-portrait-'+player.value);}catch{}
 populate();selectSetup();byId('status').textContent='Default portrait restored.';
};
const held = new Set(), pressed = new Set(), floor = 376;
const actions = {
 j:{time:.25,windup:.07,range:85,damage:8,push:14},
 k:{time:.45,windup:.17,range:120,damage:14,push:30},
 l:{time:.65,windup:.23,range:320,damage:25,push:63}
};
let fighters, wins, lineup, clock, phase='ready', pause=false, between=0, cpuThink=0, sparks=[], specialText='', specialUntil=0;
function populate(){
 const indices = [player.selectedIndex,opponent.selectedIndex];
 [player,opponent].forEach((select, side) => {
   select.replaceChildren(...roster.map(([name],i)=>new Option(name,i)));
   select.selectedIndex = indices[side] < 0 ? side : indices[side];
 });
 const cards = roster.map(([name,move,color],i)=>{
   const button=document.createElement('button');
   button.className='card';
   button.style.setProperty('--accent',color);
   const label=document.createElement('strong'), caption=document.createElement('small');
   label.textContent=name;caption.textContent=move;button.title=signatureMoves[i].description;
   button.append(portraitTile(i),label,caption);
   button.onclick=()=>{player.value=i;selectSetup();};
   return button;
 });
 byId('roster').replaceChildren(...cards);
}
function setupFighter(i,x,dir){
 return {index:+i,x,dir,hp:100,meter:35,y:0,vy:0,attack:null,stun:0,flash:0,guard:false,walk:false};
}
function resetRound(){
 cinematic=null;celebration=null;
 const [left,right]=phase==='ready'?[player.value,opponent.value]:lineup;
 fighters=[setupFighter(left,245,1),setupFighter(right,655,-1)];
 clock=45;cpuThink=.35;sparks=[];specialText='';specialUntil=0;
}
function renderSelectionPreviews(){
 const connected=channel?.readyState==='open';
 const slots=[['playerPreview',+player.value,1],['rivalPreview',connected?remoteFighter:+opponent.value,-1]];
 byId('rivalRole').textContent=connected?'Player 2':'CPU opponent';
 for(const [id,index,direction] of slots){
   const preview=byId(id), paint=preview.getContext('2d');
   const fighter=roster[index]||roster[0], frame=fullBodyFrames[index]?.[0];
   byId(id+'Name').textContent=fighter[0];
   preview.parentElement?.style.setProperty('--fighter-accent',fighter[2]);
   paint.clearRect(0,0,320,400);
   if(!frame)continue;
   const scale=Math.min(314/frame.width,387/frame.height);
   paint.save();paint.translate(160,395);paint.scale(direction,1);
   paint.drawImage(frame.layer,frame.x,frame.y,frame.width,frame.height,
     -frame.width*scale/2,-frame.bottom*scale,frame.width*scale,frame.height*scale);
   paint.restore();
 }
}
function selectSetup(){
 Array.from(byId('roster').children).forEach((card,i)=>card.setAttribute('aria-pressed',i===+player.value));
 byId('rename').value=roster[player.value][0];
 byId('quote').value=signatureMoves[player.value].line;
 if(typeof channel!=='undefined'&&channel)sendRoom({type:'fighter',index:+player.value});
 if(phase==='ready') resetRound();
 renderSelectionPreviews();
}
const roomStatus = byId('roomStatus');
const peerKeys = new Set();
const peerPressed = new Set();
let peer, channel, roomRole, roomPoll, remoteFighter = 1, lastSync = 0;
let incomingRound = '', remoteLine = '', remoteBanner = '';
let onlineActive = false;

function closeRoom(message='Room closed.') {
  clearInterval(roomPoll);
  const previous = peer;
  peer = null;
  channel = null;
  previous?.close();
  onlineActive = false;
  roomRole = null;
  peerKeys.clear();
  peerPressed.clear();
  if (phase !== 'ready') {
    phase = 'ready';
    pause = false;
    wins = undefined;
    resetRound();
    announce('');
    byId('start').textContent = 'Start match';
    byId('pause').disabled = true;
    syncPresentationScreen();
  }
  roomStatus.textContent = message;
  byId('start').disabled = false;
  byId('shareRoom').hidden = true;
  byId('leaveRoom').hidden = true;
  renderSelectionPreviews();
}
function sendRoom(message) {
  if (channel?.readyState === 'open' && channel.bufferedAmount < 65536)
    channel.send(JSON.stringify(message));
}
function attachChannel(connection, dataChannel) {
  channel = dataChannel;
  channel.onopen = () => {
    if(peer!==connection)return;
    byId('start').disabled = roomRole === 'guest';
    renderSelectionPreviews();
    roomStatus.textContent = roomRole === 'host'
      ? 'Friend connected. Pick your fighter and start the match.'
      : 'Connected. Pick your fighter while the host starts the match.';
    sendRoom({type:'fighter', index:+player.value});
  };
  channel.onclose = () => {
    if (peer === connection) closeRoom('Your friend disconnected.');
  };
  channel.onmessage = event => {
    if(peer!==connection||typeof event.data!=='string'||event.data.length>16000)return;
    let message;
    try{message=JSON.parse(event.data);}catch{return;}
    if(!message||typeof message!=='object')return;
    if(message.type==='fighter'&&Number.isInteger(message.index)&&roster[message.index]){
      remoteFighter=message.index;
      if(roomRole==='host')opponent.value=remoteFighter;
      renderSelectionPreviews();
    }
    if (roomRole === 'host' && message.type === 'input') {
      if(!Array.isArray(message.held)||!Array.isArray(message.pressed))return;
      peerKeys.clear();
      message.held.filter(key=>keys.has(key)).forEach(key=>peerKeys.add(key));
      message.pressed.filter(key=>keys.has(key)).forEach(key=>peerPressed.add(key));
    }
    if (roomRole === 'guest' && message.type === 'state') {
      if(!Array.isArray(message.fighters)||message.fighters.length!==2||
        message.fighters.some(f=>!f||!roster[f.index]||!Number.isFinite(f.x)||!Number.isFinite(f.y)))return;
      onlineActive=true;
      fighters=message.fighters;wins=message.wins;clock=message.clock;phase=message.phase;
      presentationTime=message.presentationTime||0;
      pointWinner=message.pointWinner;specialText=message.specialText;specialUntil=message.specialUntil;
      const oldHitCount=cinematic?.side===message.cinematic?.side?(cinematic?.hitCount||0):0;
      cinematic=message.cinematic||null;celebration=message.celebration||null;
      if(cinematic&&cinematic.hitCount>oldHitCount)
        specialImpactSound(fighters[cinematic.side].index,cinematic.hitCount);
      sparks=message.sparks;
      if (message.banner!==remoteBanner) {
        remoteBanner=message.banner;
        announce(/^ROUND (WON|LOST)$/.test(remoteBanner)?(pointWinner===1?'ROUND WON':'ROUND LOST'):remoteBanner);
      }
      if(message.round!==incomingRound){incomingRound=message.round;byId('status').textContent=incomingRound;}
      if(message.dialogue!==remoteLine){
        remoteLine=message.dialogue;
        if(remoteLine){
          sayLine(remoteLine,message.clip||'online',2.9);
          if(message.clip?.startsWith('special'))specialSound(Number(message.clip.slice(7)));
        }
        else byId('dialogue').textContent='';
      }
      if(message.victory){victorySting();}
      if(message.fx)sfx(message.fx);
      impact=message.impact;shake=message.shake;syncPresentationScreen();
    }
  };
}
function newPeer(role) {
  if(peer)closeRoom();
  roomRole=role;
  byId('leaveRoom').hidden=false;
  byId('start').disabled=true;
  const connection = new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  peer=connection;
  connection.ondatachannel=e=>attachChannel(connection,e.channel);
  connection.onconnectionstatechange=()=>{
    if(peer===connection&&connection.connectionState==='failed')
      closeRoom('Direct connection failed. Try the same Wi-Fi network or switch networks.');
  };
  if(role==='host')attachChannel(connection,connection.createDataChannel('fmc'));
  return connection;
}
async function gather(connection, description) {
  await connection.setLocalDescription(description);
  if(connection.iceGatheringState!=='complete'){
    await new Promise(resolve=>{
      const finish=()=>{clearTimeout(timeout);connection.removeEventListener('icegatheringstatechange',check);resolve();};
      const check=()=>{if(connection.iceGatheringState==='complete')finish();};
      const timeout=setTimeout(finish,4500);
      connection.addEventListener('icegatheringstatechange',check);
      check();
    });
  }
  return connection.localDescription.toJSON();
}
async function roomApi(code='',data,host) {
  const response=await fetch('/api/rooms'+(code?'/'+code:''),{
    method:data?'POST':'GET',
    headers:data?{'Content-Type':'application/json'}:host?{'X-Room-Host':host}:{},
    body:data?JSON.stringify(data):undefined
  });
  const result=await response.json();
  if(!response.ok)throw new Error(result.error);
  return result;
}
const offerBox=byId('roomSignal');
const roomLink=byId('shareRoom');
function inviteUrl(hash) {
  const url=new URL(location.href);url.hash=hash;return url.href;
}
function showLink(value){roomLink.value=value;roomLink.hidden=false;roomLink.select();}
function packSignal(description){return btoa(JSON.stringify(description));}
function readSignal(value){return JSON.parse(atob(value.trim().split('#').pop().replace(/^(offer|answer)=/,'')));}
byId('hostRoom').onclick=async()=>{
  let connection;
  try{
    connection=newPeer('host');
    roomStatus.textContent='Creating room…';
    const offer=await gather(connection,await connection.createOffer());
    if(peer!==connection)return;
    try{
      const {code,host}=await roomApi('',{offer});
      if(peer!==connection)return;
      showLink(inviteUrl('room='+code));
      roomStatus.textContent='Room '+code+' · Copy the link and share it with one friend.';
      let checking=false;
      roomPoll=setInterval(async()=>{
        if(checking||peer!==connection)return;
        checking=true;
        try{
          const {answer}=await roomApi(code,null,host);
          if(answer&&peer===connection){clearInterval(roomPoll);await connection.setRemoteDescription(answer);}
        }catch(error){if(peer===connection)closeRoom(error.message);}
        finally{checking=false;}
      },1200);
    }catch{
      if(peer!==connection)return;
      const signal='offer='+packSignal(offer);
      showLink(location.protocol==='file:'?signal:inviteUrl(signal));
      offerBox.value='';
      roomStatus.textContent='Share the invite text with your friend. Paste their answer here and select Join / Apply.';
    }
  }catch(error){if(!connection||peer===connection)closeRoom(error.message);}
};
async function joinRoom(value) {
  const target=value.trim();
  if(!target)return;
  let connection=peer;
  try{
    if(roomRole==='host'&&peer&&target.includes('answer=')){
      await peer.setRemoteDescription(readSignal(target));
      roomStatus.textContent='Connecting to your friend…';return;
    }
    const code=target.split('room=').pop().toUpperCase();
    const manual=target.includes('offer=');
    if(!manual&&!/^[A-F0-9]{12}$/.test(code))throw new Error('Enter a room code or invite link.');
    connection=newPeer('guest');
    roomStatus.textContent='Joining room…';
    const offer=manual?readSignal(target):(await roomApi(code)).offer;
    if(peer!==connection)return;
    await connection.setRemoteDescription(offer);
    const answer=await gather(connection,await connection.createAnswer());
    if(peer!==connection)return;
    if(manual){
      showLink('answer='+packSignal(answer));
      roomStatus.textContent='Copy the answer and send it back to the host.';
    }else{
      await roomApi(code,{answer});
      if(peer===connection)roomStatus.textContent='Connecting to host…';
    }
  }catch(error){if(!connection||peer===connection)closeRoom(error.message);}
}
byId('joinRoom').onclick=()=>joinRoom(offerBox.value);
byId('leaveRoom').onclick=()=>closeRoom();
byId('copyRoom').onclick=async()=>{
  if(roomLink.hidden)return;
  try{await navigator.clipboard.writeText(roomLink.value);roomStatus.textContent+=' Copied.';}
  catch{roomLink.select();roomStatus.textContent+=' Select and copy the link or answer.';}
};
if(location.hash.startsWith('#room=')||location.hash.startsWith('#offer='))offerBox.value=location.hash.slice(1);
let lastClip='', pendingFx='', pendingVictory=false;
function sendSnapshot(now) {
  if(channel?.readyState!=='open'||now-lastSync<44)return;
  lastSync=now;
  sendRoom({type:'state',fighters,wins,clock,phase,presentationTime,pointWinner,specialText,specialUntil,cinematic,celebration,
    sparks:sparks.slice(-44),round:byId('status').textContent,banner:banner.textContent,
    dialogue:byId('dialogue').textContent,clip:lastClip,fx:pendingFx,victory:pendingVictory,impact,shake});
  pendingFx='';pendingVictory=false;
}

populate();selectSetup();
player.onchange=opponent.onchange=selectSetup;
byId('saveName').onclick=()=>{
 const name=byId('rename').value.trim();
 const index=+player.value, quote=byId('quote').value.trim();
 if(name)roster[index][0]=name;
 if(quote){
   signatureMoves[index].line=quote;
   try{localStorage.setItem('fmc-quote-'+index,quote);}catch{}
 }
 populate();selectSetup();
};
function start(opening=true){
 unlockAudio();
 onlineActive=roomRole==='host'&&channel?.readyState==='open';
 wins=[0,0];pause=false;phase='fight';roundNumber=1;
 lineup=[player.value,onlineActive?remoteFighter:opponent.value];resetRound();
 if(opening)startIntro(true);else {intro=0;pointWinner=-1;shake=0;impact=0;}
 byId('pause').disabled=false;byId('pause').textContent='Pause';
 byId('status').textContent='Round 1';byId('start').textContent='Restart match';
}
const screens={home:'homeScreen',select:'selectScreen',versus:'versusScreen',fight:'fightScreen'};
const headings={home:'homeTitle',select:'selectTitle',versus:'versusTitle',fight:'fightTitle'};
const versusLineTime=3.1,entranceLineTime=2.15;
let screen='home',presentationTime=0,presentationCue=-1;
let cheerGain=null;

function setCrowd(active){
 if(cheerGain){
   const now=audioContext.currentTime;
   cheerGain.gain.cancelScheduledValues(now);
   cheerGain.gain.setTargetAtTime(.0001,now,.10);
   cheerGain=null;
 }
 if(!active||!sound||!audioContext||typeof audioContext.createBuffer!=='function')return;
 const buffer=audioContext.createBuffer(1,audioContext.sampleRate*2,audioContext.sampleRate);
 const samples=buffer.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*(.28+.35*Math.sin(i/samples.length*Math.PI*5)**2);
 const crowd=audioContext.createBufferSource(), filter=audioContext.createBiquadFilter();
 cheerGain=audioContext.createGain();
 filter.type='bandpass';filter.frequency.value=850;filter.Q.value=.62;
 crowd.buffer=buffer;crowd.loop=true;
 const gain=cheerGain;gain.gain.value=.0001;
 crowd.connect(filter);filter.connect(gain);gain.connect(audioContext.destination);
 const now=audioContext.currentTime;
 gain.gain.setTargetAtTime(.13,now,.22);
 gain.gain.setTargetAtTime(.0001,now+2.65,.4);
 crowd.start(now);crowd.stop(now+4.1);
}
function showScreen(next,focus=true){
 if(next===screen)return;
 if(screen==='select'||next==='select')setCrowd(next==='select');
 screen=next;
 byId('arcade').dataset.screen=next;
 Object.entries(screens).forEach(([name,id])=>{byId(id).hidden=name!==next;});
 if(focus)byId(headings[next]).focus?.({preventScroll:true});
}
function syncPresentationScreen(){
 const next=phase==='versus'?'versus':phase==='ready'?'select':'fight';
 if(next==='versus'&&screen!=='versus')paintVersus();
 showScreen(next);
 byId('fightScreen').dataset.phase=phase;
 const guest=roomRole==='guest';
 byId('skipVersus').hidden=guest;
 byId('skipEntrance').hidden=guest||phase!=='entrance';
 byId('pause').hidden=phase==='entrance'||onlineActive;
 byId('pause').disabled=phase!=='fight'&&phase!=='between';
 byId('rematch').hidden=guest||phase!=='done';
 if(phase==='versus'){
   const right=presentationTime>=versusLineTime;
   byId('faceoffLeft').classList.toggle('speaking',!right);
   byId('faceoffRight').classList.toggle('speaking',right);
 }
}
function paintVersus(){
 fighters.forEach((fighter,i)=>{
   const side=i?'Right':'Left';
   byId('versus'+side+'Image').replaceChildren(portraitTile(fighter.index));
   byId('versus'+side+'Name').textContent=roster[fighter.index][0];
   byId('versus'+side+'Line').textContent='“'+signatureMoves[fighter.index].line+'”';
 });
}
function introductionLine(side,kind){
 const fighter=fighters[side], i=fighter.index;
 const quote=kind==='versus'?signatureMoves[i].line:dialogueLines[i];
 sayLine(roster[i][0]+': '+quote,kind+i,kind==='versus'?versusLineTime:entranceLineTime);
}
function beginMatchPresentation(){
 if(roomRole==='guest')return;
 start(false);
 phase='versus';presentationTime=0;presentationCue=-1;
 syncPresentationScreen();
 advancePresentation(0);
}
function beginEntrances(){
 phase='entrance';presentationTime=0;presentationCue=-1;
 fighters.forEach((fighter,i)=>{fighter.x=i?865:35;fighter.walk=true;});
 syncPresentationScreen();
 advancePresentation(0);
}
function beginFight(){
 fighters.forEach((fighter,i)=>{fighter.x=i?655:245;fighter.walk=false;});
 held.clear();pressed.clear();peerPressed.clear();
 window.speechSynthesis?.cancel();
 byId('dialogue').textContent='';
 phase='fight';startIntro(false);
 syncPresentationScreen();
}
function advancePresentation(dt){
 presentationTime+=dt;
 const versus=phase==='versus', interval=versus?versusLineTime:entranceLineTime;
 if(presentationTime>=interval*2){
   if(versus)beginEntrances();else beginFight();
   return;
 }
 const side=presentationTime>=interval?1:0;
 if(presentationCue!==side){
   presentationCue=side;introductionLine(side,phase);
   if(!versus)announce(roster[fighters[side].index][0].toUpperCase());
 }
 if(!versus){
   fighters.forEach((fighter,i)=>{
     const progress=clamp01((presentationTime-i*interval)/1.1);
     fighter.x=blend(i?865:35,i?655:245,easeOut(progress));
     fighter.walk=progress>0&&progress<1;
   });
 }
 syncPresentationScreen();
}
function returnToSelection(){
 if(peer)closeRoom();
 pause=false;phase='ready';wins=undefined;resetRound();
 window.speechSynthesis?.cancel();
 byId('dialogue').textContent='';announce('');
 byId('start').textContent='Start match';
 held.clear();pressed.clear();
 syncPresentationScreen();
}
const fullscreenControls=[byId('fullscreen'),byId('fightFullscreen')];
function syncFullscreen(){
 const active=Boolean(document.fullscreenElement||document.webkitFullscreenElement);
 fullscreenControls.forEach(button=>{
   button.textContent=active?'Exit full screen':'Full screen';
   button.setAttribute('aria-pressed',active);
 });
}
async function toggleFullscreen(){
 const root=document.documentElement;
 const enter=root?.requestFullscreen||root?.webkitRequestFullscreen;
 const exit=document.exitFullscreen||document.webkitExitFullscreen;
 try{
   if(document.fullscreenElement||document.webkitFullscreenElement)await exit?.call(document);
   else if(enter)await enter.call(root);
 }catch{
   // The fixed viewport layout remains available in embedded or restricted browsers.
 }
 syncFullscreen();
}
fullscreenControls.forEach(button=>{
 button.onclick=toggleFullscreen;
 button.hidden=!(document.documentElement?.requestFullscreen||document.documentElement?.webkitRequestFullscreen);
});
document.addEventListener('fullscreenchange',syncFullscreen);
document.addEventListener('webkitfullscreenchange',syncFullscreen);

byId('enterGame').onclick=()=>{unlockAudio();showScreen('select');};
byId('homeFriends').onclick=()=>{
 unlockAudio();showScreen('select');byId('setupPanel').open=true;byId('hostRoom').focus?.();
 byId('friendRoom').scrollIntoView?.({block:'nearest'});
};
byId('backHome').onclick=()=>{if(peer)closeRoom();showScreen('home');};
byId('start').onclick=beginMatchPresentation;
byId('rematch').onclick=beginMatchPresentation;
byId('backSelect').onclick=returnToSelection;
byId('skipVersus').onclick=()=>{if(phase==='versus'&&roomRole!=='guest')beginEntrances();};
byId('skipEntrance').onclick=()=>{if(phase==='entrance'&&roomRole!=='guest')beginFight();};
if(location.hash.startsWith('#room=')||location.hash.startsWith('#offer=')){showScreen('select',false);byId('setupPanel').open=true;}


function startIntro(opening=false){
 intro=opening?2.5:1.05;pointWinner=-1;shake=0;impact=0;
 announce('ROUND '+roundNumber);
 if(opening){
   const i=fighters[0].index;
   sayLine(roster[i][0]+': '+dialogueLines[i],'intro'+i,2.35);
 }else{sfx('bell');}
}
function togglePause(){
 if(onlineActive||phase!=='fight'&&phase!=='between')return;
 pause=!pause;
 announce(pause?'PAUSED':phase==='between'?roundMessage:intro>0?'ROUND '+roundNumber:'');
 if(pause)window.speechSynthesis?.cancel();
 byId('pause').textContent=pause?'Resume':'Pause';
}
byId('pause').onclick=togglePause;
const keys = new Set(['ArrowLeft','ArrowRight','ArrowUp','Shift','j','k','l']);
function down(key){if(!held.has(key))pressed.add(key);held.add(key);}
window.addEventListener('keydown',e=>{
 if(phonePortrait.matches||screen!=='fight'||e.target.matches('input,select')||e.ctrlKey||e.metaKey||e.altKey)return;
 const key=e.key.length===1?e.key.toLowerCase():e.key;
 if(key==='Escape'&&!e.repeat)togglePause();
 if(keys.has(key)){e.preventDefault();down(key);}
});
window.addEventListener('keyup',e=>held.delete(e.key.length===1?e.key.toLowerCase():e.key));
window.addEventListener('blur',()=>{held.clear();pressed.clear();});
const touchKeys=new Map();
function updateTouchKey(id,key){
 const old=touchKeys.get(id);
 if(old===key)return;
 touchKeys.delete(id);
 if(old&&![...touchKeys.values()].includes(old))held.delete(old);
 if(key){touchKeys.set(id,key);down(key);}
}
window.addEventListener('blur',()=>touchKeys.clear());
phonePortrait.addEventListener?.('change',()=>touchKeys.clear());
document.querySelectorAll('[data-key]').forEach(button=>{
 const pad=button.closest('.direction-pad');
 button.onpointerdown=e=>{
   e.preventDefault();
   button.setPointerCapture(e.pointerId);
   updateTouchKey(e.pointerId,button.dataset.key);
 };
 if(pad)button.onpointermove=e=>{
   if(!button.hasPointerCapture(e.pointerId))return;
   const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]');
   updateTouchKey(e.pointerId,target&&pad.contains(target)?target.dataset.key:undefined);
 };
 for(const event of ['pointerup','pointercancel','lostpointercapture'])
   button.addEventListener(event,e=>updateTouchKey(e.pointerId,undefined));
 button.onclick=e=>{if(e.detail===0)pressed.add(button.dataset.key);};
});
function victorySting(){
 if(!sound||!audioContext)return;
 const start=audioContext.currentTime+.6;
 [392,523.25,587.33,659.25,783.99,1046.5].forEach((pitch,i)=>{
   const t=start+i*.105, gain=audioContext.createGain();
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.13,t+.008);
   gain.gain.exponentialRampToValueAtTime(.0001,t+.45);gain.connect(audioContext.destination);
   [pitch,pitch*2.76].forEach((freq,j)=>{
     const strike=audioContext.createOscillator(),mix=audioContext.createGain();
     strike.type=j?'sine':'triangle';strike.frequency.value=freq;mix.gain.value=j?.18:.72;
     strike.connect(mix);mix.connect(gain);strike.start(t);strike.stop(t+.46);
   });
 });
}
const attackSpec=(fighter,key)=>key==='l'?signatureMoves[fighter.index]:actions[key];
function attack(f,key){
 if(cinematic||f.attack||f.stun||(key==='l'&&f.meter<100))return;
 if(key==='l'){launchCinematic(f);return;}
 f.attack={key,elapsed:0,hit:false};
 sfx('swing');
 f.guard=false;
}
function hit(f,target,a){
 const spec=attackSpec(f,a.key);
 const gap=(target.x-f.x)*f.dir;
 if(gap<0||gap>spec.range||Math.abs(f.y-target.y)>69)return;
 const blocked=target.guard&&spec.type!=='break';
 if(spec.type==='recover'&&!blocked)f.hp=Math.min(100,f.hp+12);
 target.hp=Math.max(0,target.hp-(blocked?Math.ceil(spec.damage*.22):spec.damage));
 target.meter=Math.min(100,target.meter+(blocked?24:11));
 if(a.key!=='l')f.meter=Math.min(100,f.meter+21);
 target.x+=f.dir*spec.push*(blocked?.36:1);
 if(!blocked){target.stun=spec.type==='snare'?.46+f.index%3*.08:.17;target.attack=null;}
 target.flash=.17;
 sfx(blocked?'block':a.key==='j'?'jab':a.key==='k'?'kick':'special');
 shake=blocked?.1:a.key==='l'?.36:.18;
 impact=blocked?.06:a.key==='l'?.23:.095;
 for(let i=0;i<(a.key==='l'?42:18);i++){
   const angle=Math.random()*Math.PI*2, speed=35+Math.random()*200;
   sparks.push({x:target.x,y:floor-target.y-82,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:.3,color:blocked?'#7ff8ff':'#ffc777'});
 }
}
let roundMessage='';
function endRound(){
 const [a,b]=fighters;
 const winner=a.hp===b.hp?-1:Number(b.hp>a.hp);
 if(winner>=0)wins[winner]++;
 const done=wins.includes(2);
 roundMessage=winner<0?'DRAW':done?'500 FMC!':(winner===0?'ROUND WON':'ROUND LOST');
 pointWinner=winner;
 announce(roundMessage);
 if(done){
   beginCelebration(winner);victorySting();pendingVictory=onlineActive;impact=.28;
   byId('dialogue').textContent='';
   for(let i=0;i<96;i++){
     const x=(i*83)%900;
     sparks.push({x,y:30+(i*71)%175,vx:(i%7-3)*18,vy:75+i%12*9,life:1.4+(i%9)*.13,color:['#ffe575','#fff4cb','#68edda','#ff946a'][i%4]});
   }
 }else{
   sfx('win');
   sayLine(winner<0?'Draw!':'Round over!',winner<0?'draw':'roundEnd');
 }
 byId('status').textContent=done?roster[fighters[winner].index][0]+' wins '+wins.join('–'):'Round score · '+wins.join('– ');
 phase=done?'done':'between';between=1.6;
 if(done){byId('start').textContent='Rematch';byId('pause').disabled=true;syncPresentationScreen();}
}
function update(dt){
 if(pause)return;
 subtitleUntil-=dt;shake=Math.max(0,shake-dt);impact=Math.max(0,impact-dt);
 if(subtitleUntil<=0&&byId('dialogue').textContent)byId('dialogue').textContent='';
 sparks=sparks.filter(s=>s.life>0);
 sparks.forEach(s=>{s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;});
 if(celebration)tickCelebration(dt);
 if(phase==='ready'||phase==='done')return;
 if(phase==='versus'||phase==='entrance'){advancePresentation(dt);return;}
 if(cinematic){advanceCinematic(dt);return;}
 if(phase==='between'){
   between-=dt;
   if(between<=0){resetRound();phase='fight';roundNumber++;startIntro();byId('status').textContent='Round '+roundNumber;}
   return;
 }
 if(intro>0){
   intro-=dt;
   if(intro<=0){announce('');sayLine('Fight!','fight',.65);sfx('bell');}
   return;
 }
 clock=Math.max(0,clock-dt);
 specialUntil-=dt;
 const [a,b]=fighters;
 const dir=Math.sign(b.x-a.x)||1;
 if(!a.attack)a.dir=dir;if(!b.attack)b.dir=-dir;
 a.guard=!a.attack&&!a.stun&&!a.y&&(held.has('Shift')||pressed.has('Shift'));
 a.walk=!a.attack&&!a.stun&&!a.guard&&(held.has('ArrowLeft')!==held.has('ArrowRight'));
 if(a.walk)a.x+=(held.has('ArrowRight')?1:-1)*235*dt;
 if(pressed.has('ArrowUp')&&!a.y&&!a.stun&&!a.attack){a.vy=475;sfx('jump');}
 for(const key of ['l','k','j'])if(pressed.has(key)){attack(a,key);break;}
 if(cinematic)return;
 const level=byId('level').selectedIndex, distance=Math.abs(a.x-b.x);
 cpuThink-=dt;
 if(!onlineActive&&cpuThink<=0){
   cpuThink=.13+Math.random()*.17+(2-level)*.08;
   b.guard=!b.attack&&!b.stun&&!b.y&&!!a.attack&&distance<135&&Math.random()<.2+level*.21;
   if(!b.guard&&Math.random()<.62+level*.13){
     if(b.meter===100&&distance<signatureMoves[b.index].range)attack(b,'l');
     else if(distance<112)attack(b,distance>80||Math.random()>.55?'k':'j');
   }
 }
 if(cinematic)return;
 if(onlineActive){
   b.guard=!b.attack&&!b.stun&&!b.y&&(peerKeys.has('Shift')||peerPressed.has('Shift'));
   b.walk=!b.attack&&!b.stun&&!b.guard&&(peerKeys.has('ArrowLeft')!==peerKeys.has('ArrowRight'));
   if(b.walk)b.x+=(peerKeys.has('ArrowRight')?1:-1)*235*dt;
   if(peerPressed.has('ArrowUp')&&!b.y&&!b.stun&&!b.attack){b.vy=475;sfx('jump');}
   for(const key of ['l','k','j'])if(peerPressed.has(key)){attack(b,key);break;}
   peerPressed.clear();
   if(cinematic)return;
 }else{
   b.walk=!b.attack&&!b.stun&&!b.guard&&distance>81;
   if(b.walk)b.x+=b.dir*(113+level*35)*dt;
 }
 fighters.forEach((f,i)=>{
   f.stun=Math.max(0,f.stun-dt);f.flash=Math.max(0,f.flash-dt);
   if(f.y||f.vy){f.y=Math.max(0,f.y+f.vy*dt);f.vy=f.y?f.vy-1260*dt:0;}
   if(!f.attack)return;
   const move=f.attack, spec=attackSpec(f,move.key);
   if(spec.type==='rush'&&move.elapsed<spec.windup&&Math.abs(fighters[1-i].x-f.x)>64)
     f.x+=f.dir*420*Math.min(dt,spec.windup-move.elapsed);
   move.elapsed+=dt;
   if(!move.hit&&move.elapsed>=spec.windup){move.hit=true;hit(f,fighters[1-i],move);}
   if(move.elapsed>=spec.time)f.attack=null;
 });
 if(Math.abs(a.x-b.x)<48&&Math.abs(a.y-b.y)<52){
   const push=(48-Math.abs(a.x-b.x))/2;
   a.x-=dir*push;b.x+=dir*push;
 }
 fighters.forEach(f=>f.x=Math.max(53,Math.min(847,f.x)));
 if(!a.hp||!b.hp||!clock)endRound();
}
function ellipse(x,y,rx,ry,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
}
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
function line(points,color,width){
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
}
function label(s,x,y,size,color,align='left'){
 ctx.font='900 '+size+'px system-ui';ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(s,x,y);
}
function background(t){
 if(room.complete&&room.naturalWidth){
   ctx.drawImage(room,0,0,900,450);
   const shade=ctx.createLinearGradient(0,0,0,150);
   shade.addColorStop(0,'#080916f4');shade.addColorStop(1,'#08091600');
   rect(0,0,900,150,shade);
   return;
 }
 const sky=ctx.createLinearGradient(0,0,0,450);
 sky.addColorStop(0,'#19142b');sky.addColorStop(.73,'#63334b');sky.addColorStop(1,'#26203b');
 rect(0,0,900,450,sky);
 for(let i=0;i<27;i++){
   const x=i*35,h=32+(i*43%110);
   rect(x,285-h,30,h,'#25213a');
   for(let r=14;r<h;r+=13)rect(x+8+(r%3)*3,285-h+r,4,2,(i+r)%4?'#75465f':'#ffb66e');
 }
 for(let i=0;i<5;i++)rect(i*225,97,5,203,'#100d22');
 rect(0,94,900,5,'#100d22');rect(0,293,900,7,'#d28465');
 [[45,'CAMPAIGNS','#fcb563'],[685,'CONVERSION','#6fe1e3']].forEach(([x,caption,color])=>{
   rect(x,135,170,91,'#1b1930');
   label(caption,x+11,156,11,color);
   for(let n=0;n<9;n++){
     const h=10+n*4+Math.sin(t*2+n*2)*7;
     rect(x+12+n*16,212-h,9,h,color);
   }
 });
 label('GROWTH WAR ROOM',450,205,22,'#f6c68a','center');
 rect(0,300,900,150,'#241e37');
 for(let x=-650;x<1650;x+=125)line([[450+(x-450)*.18,300],[x,450]],'#55405b',1);
 for(const y of [309,326,351,385,430])line([[0,y],[900,y]],'#55405b',1);
 line([[0,377],[900,377]],'#b26172',2);
}
function drawFighter(f,t){
 const [name,,color]=roster[f.index];
 if(phase==='entrance'&&fighters[1]===f&&presentationTime<entranceLineTime)return;
 const move=f.attack,spec=move&&attackSpec(f,move.key);
 const active=move&&move.elapsed>=spec.windup;
 const wind=move&&!active?Math.sin(move.elapsed/spec.windup*Math.PI*.5):0;
 const extension=active?Math.max(0,1-(move.elapsed-spec.windup)/(spec.time-spec.windup)):0;
 const settled=phase==='done'||phase==='between';
 const won=settled&&pointWinner>=0&&fighters[pointWinner]===f;
 const lost=settled&&pointWinner>=0&&!won;
 const activeCut=cinematic&&fighters[cinematic.side]===f?cinematic:null;
 const frozen=cinematic&&fighters[1-cinematic.side]===f&&!cinematic.hitCount;
 if(frozen)t=0;
 const stride=f.walk?Math.sin(t*23+f.index):0;
 const victoryTime=won&&celebration?celebration.elapsed:0;
 const emote=won&&celebration?samplePose(victoryPoses[f.index%victoryPoses.length],victoryTime):null;
 const cheer=emote&&!reducedMotion?emote[2]*.018:0;
 const bob=reducedMotion?0:f.walk?Math.abs(stride)*5:Math.sin(t*5+f.index)*1.2;
 const pose=lost?0:(activeCut?.pose??emote?.[2]??(active?({j:1,k:2,l:3})[move.key]:0));
 const frame=fullBodyFrames[f.index][pose]||fullBodyFrames[f.index][0];
 const tFall=lost&&celebration?easeOut(celebration.elapsed/.62):0;
 const proneX=blend(f.x,Math.max(112,Math.min(788,f.x)),tFall);
 const lift=emote&&!reducedMotion?emote[1]:0;
 ellipse(proneX,floor+4,lost?37+tFall*42:Math.max(15,37-f.y*.12),7,'#100e1abb');
 ctx.save();
 if(tFall>0){
   ctx.translate(proneX,floor-blend(79,18,tFall));ctx.scale(f.dir,1);
   ctx.rotate(-Math.PI/2*tFall);ctx.translate(0,79);
 }else{
   ctx.translate(f.x,floor-f.y-bob-lift);ctx.scale(f.dir,1);
   ctx.rotate(activeCut?.lean??emote?.[3]??(lost?-.38:f.stun?-.19:f.guard?-.07:wind*-.16+stride*.065));
 }
 if(frame){
   const scale=174/frame.height;
   const stretch=f.guard?.88:1+cheer*.035+Math.abs(stride)*.018;
   ctx.save();
   ctx.filter=f.flash?'brightness(1.42)':'none';
   ctx.scale(1,stretch);
   ctx.drawImage(frame.layer,frame.x,frame.y,frame.width,frame.height,
     -frame.center*scale,-frame.bottom*scale,frame.width*scale,frame.height*scale);
   ctx.restore();
 }else{
   ellipse(0,-121,17,20,'#242439');
   line([[0,-100],[1,-49],[-15,-2]],'#242439',28);
   line([[1,-49],[21,-2]],'#242439',19);
 }
 if(f.guard){
   ellipse(18,-76,27,47,'#60dbe938');
   line([[40,-113],[50,-76],[40,-38]],'#81eeff',3);
 }
 const fabric=f.flash?'#fff2d5':color;
 if(move?.key==='l'&&characterSpecials[f.index]?.prop){
   const prop=characterSpecials[f.index].prop;
   const from=move.elapsed<spec.windup?39:39+Math.min(1,(move.elapsed-spec.windup)/.23)*Math.min(spec.range,220);
   if(f.index===0){
     rect(from-15,-108,30,21,'#131123');rect(from-12,-105,24,15,'#5af5e1');
     line([[from-20,-86],[from+19,-86]],'#e4eeff',4);
     if(active){rect(from-39,-133,78,17,'#ffb340');label('CAMPAIGN',from,-120,11,'#1c1222','center');}

   }else{
     ctx.strokeStyle=fabric;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(from,-88,24+extension*13,24+extension*13,0,0,Math.PI*2);ctx.stroke();
     ctx.save();ctx.translate(from,-119);ctx.scale(f.dir,1);
     label(prop,0,0,11,'#fff0bc','center');ctx.restore();
   }
 }
 ctx.restore();
 label(name.split(' ')[0],proneX,410-f.y,13,'#f7e9f4','center');
}
function hud(){
 fighters.forEach((f,i)=>{
   const x=i?500:31, tint=roster[f.index][2], align=i?'right':'left';
   label(roster[f.index][0],i?869:31,31,19,'#fff4e8',align);
   rect(x,40,369,13,'#3d2e45');
   const hp=f.hp*3.69, meter=f.meter*2.05;
   if(cinematic&&i===1-cinematic.side){
     const previous=cinematic.startHp*3.69;
     rect(i?869-previous:x,40,previous,13,'#f67143');
   }
   rect(i?869-hp:x,40,hp,13,tint);
   if(f.meter===100)label('SPECIAL READY',i?869:x,93,11,'#fff1a6',align);
   rect(i?664:x,60,205,5,'#3d2e45');
   rect(i?869-meter:x,60,meter,5,f.meter===100?'#fff5ad':tint);
   const rounds=wins?.[i]||0;
   for(let n=0;n<2;n++)ellipse(i?862-n*16:38+n*16,79,5,5,n<rounds?tint:'#59485b');
 });
 label(String(Math.ceil(clock)).padStart(2,'0'),450,56,36,'#ffe0a3','center');
}
let last=performance.now(), total=0;
function frame(now){
 const dt=Math.min(.033,(now-last)/1000);
 last=now;
 if(phonePortrait.matches&&!onlineActive){
   pressed.clear();
   requestAnimationFrame(frame);
   return;
 }
 if(!pause)total+=dt;
 if(roomRole==='guest'&&channel?.readyState==='open'){
   if(pressed.size||now-lastSync>(held.size?30:65)){
     sendRoom({type:'input',held:[...held],pressed:[...pressed]});lastSync=now;
   }
 }else{
   update(dt);
   if(roomRole==='host'&&onlineActive)sendSnapshot(now);
 }
 score();pressed.clear();
 if(screen!=='fight'){requestAnimationFrame(frame);return;}
 background(cinematic?0:total);
 if(cinematic)rect(0,0,900,450,'#07081986');
 drawCelebration();
 ctx.save();
 if(cinematic&&!reducedMotion){
   const focus=(fighters[0].x+fighters[1].x)/2;
   const zoom=1+.10*easeOut(cinematic.elapsed/.4);
   ctx.translate(focus,326);ctx.scale(zoom,zoom);ctx.translate(-focus,-326);
 }
 if(shake&&!reducedMotion)ctx.translate(Math.sin(total*120)*shake*19,Math.cos(total*103)*shake*10);
 fighters.forEach(f=>drawFighter(f,total));
 drawSignatureEffect();
 sparks.forEach(s=>line([[s.x,s.y],[s.x-s.vx*.035,s.y-s.vy*.035]],s.color,2+s.life*8));
 ctx.restore();
 if(impact&&!reducedMotion)rect(0,0,900,450,'rgba(255,216,157,'+impact*.9+')');
 if(specialUntil>0)label(specialText.toUpperCase(),450,111,27,'#fff1a6','center');
 drawCinematicOverlay();
 hud();
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
