/*! Desi Audio Pack | local assets + Web Audio | See README.txt */
(function(W){
'use strict';
const lines={
 chai_order:'Excuse me bhaiya... one cutting chai please! Extra adrak, zero traffic!',
 vo_halku:'Main Halku hoon re... Halku! Mere paas se aa jaana re!',
 vo_chudail:'Raat ko street racing... aur peeche Chudail nagin dance kar rahi hai... Wah bete!',
 vo_bribe:'Mujhe paanch sau ka ghoos do... aur abhi tumhe driver bana dunga... aur hazaar diya... toh seedha PILOT bana dunga!',
 vo_sharma:'Congratulations, tum jeet gaye! Arre ruko... Sharma ji ke bete ne top kar diya! Better luck next janam!',
 vo_roast_slarry:['Slarry bhai... roast road ko karna tha, tyre ko nahi!','Slarry, indicator bhi hai... kabhi usko bhi bolne do.','Itna confidence, Slarry... aur parking abhi bhi footpath pe?'],
 vo_roast_ackno:['Ackno, map khola tha... ya kundli?','Ackno, shortcut mast tha... bas finish line chhoot gayi.','Bhai Ackno... brake ke bhi fan ban jao!'],
 vo_roast_mythu:['Mythu, smile badiya hai... ab mirror bhi dekh lo!','Mythu bhai... stunt tha ya network gaya?','Mythu, traffic ruk gaya... autograph ke liye nahi!'],
 vo_roast_sleet:['Sleet bhai... drift ka bill papa ko bheju?','Sleet, speed toh hai... direction kab aayegi?','Sleet, kya timing hai... har signal pe red!']
};
const clips={
 match_start:'Match start',signal_dash:'Beat the signal',challan_fine:'Red light fine',cop_chase:'Cop chase',pothole_hit:'Pothole',cow_enter:'Cow arrives',cow_clap:'Cow applause',near_miss:'Near miss',chotu_stunt:'Chotu passes',stolen_warn:'Rasta chori warning',stolen_fail:'Road fall',coin_streak:'3x coins',ko_laugh:'Rival knockout',chai_boost:'Chai turbo',slow_roast:'Too slow',gameover_wipe:'Wipeout',
 select_slarry:'Lock Slarry',select_ackno:'Lock Ackno',select_mythu:'Lock Mythu',select_sleet:'Lock Sleet',
 hit_1:'First hit',hit_2:'Second hit',hit_3:'Third hit',hit_4:'Fourth hit',loss_streak_what:'What are you doing?',ack:'Unexpected twist',tired:'Chai reminder',ayyy:'Second close pass',cop_escape:'Second escape',ultimate_damage:'Second ultimate hit',encouragement:'Opening cheer',second_loss:'Second loss'
};
const rules={...Object.fromEntries(Object.keys(clips).map(k=>[k,k])),hit:null,beatLight:'signal_dash',jumpRed:'challan_fine',chase:'cop_chase',pothole:'pothole_hit',cow:'cow_enter',clap:'cow_clap',chotu:'chotu_stunt',roadWarning:'stolen_warn',roadFall:'stolen_fail',knockout:'ko_laugh',boost:'chai_boost',slow:'slow_roast',wipeout:'gameover_wipe',unexpected:'ack',chaiHit:'near_miss',};
const fxNames='horn truck bell shutter whistle thud ghost red yellow green touch medium rail heavy bump knock tap back jump punch crack camera'.split(' ');
const {sin,cos,exp,min,max,tanh,PI}=Math,TAU=2*PI,SR=24000;
const clamp=x=>max(0,min(1,x)),bank=new Map();


const effects={horn:.65,touch:.29,medium:.67,rail:.91,heavy:1.43,bump:.29,knock:.53};
function effect(kind){
 let id='fx_'+kind;if(bank.has(id))return bank.get(id);
 let life=effects[kind];if(!life)throw Error('Unknown effect '+kind);
 let a=new Float32Array(Math.ceil(life*SR)),seed=811+(life*1000|0);
 function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
 let lp=0,md=0,bp=0,filter=0;
 for(let j=0;j<a.length;j++){
  let t=j/SR,x=noise();lp+=.052*(x-lp);md+=.34*(x-md);let air=x-md,body=md-lp,y=0;
  const note=(freq,start,decay)=>t<start?0:sin(TAU*freq*(t-start))*exp(-decay*(t-start));
  function thud(start,base,decay,amp){
   let q=t-start;if(q<0)return 0;
   return amp*(.89*sin(TAU*(base*q+1.34*(1-exp(-61*q))))+1.26*lp+.23*body)*exp(-decay*q)
  }
  function metal(start,hz,decay,amp){
   let q=t-start;if(q<0)return 0;
   return amp*(body*1.1*exp(-43*q)+.22*air*exp(-56*q)+.24*note(hz,start,decay)+.15*note(hz*2.31,start,decay*1.56)+.09*note(hz*3.93,start,decay*2))
  }
  if(kind==='horn'){
   for(let [on,len] of [[0,.133],[.194,.32]]){
    let q=t-on;if(q<0)continue;
    let env=min(1,q/.013)*exp(-max(0,q-len)*36);
    for(let h of [398,497]){
     let p=TAU*(h*q-.39*(1-exp(-76*q))-.016*sin(37*q));
     y+=env*(.31*tanh(1.5*sin(p)+.36*sin(2*p))+.083*sin(3*p)+.046*sin(5*p))
    }
   }
  }else if(kind==='touch'){y=thud(0,121,32,.52)+metal(.002,592,22,.65)+metal(.057,811,26,.36)}
  else if(kind==='medium'){y=thud(0,74,17,.94)+metal(0,337,13,.95)+metal(.034,723,20,.59)+thud(.103,96,20,.61)+metal(.17,450,16,.37)+.43*body*exp(-8*t)}
  else if(kind==='rail'){
   let cf=.15+.032*sin(19*t)+.024*sin(42*t);
   filter+=cf*bp;bp+=cf*(air-filter-.105*bp);
   y=metal(0,320,11,.85)+thud(0,94,18,.66)+(.95*bp+.58*body+.062*sin(TAU*(931*t+8*sin(13*t))))*(.7+.27*sin(81*t))*min(1,t*45,(life-t)*3);
   for(let k=0;k<5;k++)y+=metal(.07+.131*k,542-41*k,22,.41)
  }else if(kind==='heavy'){
   y=thud(0,49,7,1.24)+thud(.09,65,11,.93)+thud(.29,78,14,.62)+metal(.001,236,8,1)+metal(.038,329,12,.86)+metal(.122,714,12,.7)+metal(.193,410,14,.73)+1.34*lp*exp(-2.96*t)+body*.73*exp(-6*t);
   for(let k=0;k<17;k++)y+=metal(.166+.0034*k*k,1360+((k*1273)%3200),26,.23/(1+.085*k))
  }else{
   // Soft arcade contact, with a rubbery second bounce on the stronger hit.
   let hard=kind==='knock';
   y=thud(0,hard?88:134,hard?18:27,.88)+body*.78*exp(-51*t)+.18*sin(TAU*(186*t+3.4*(1-exp(-44*t))))*exp(-23*t);
   if(hard)y+=thud(.093,126,24,.51)+.24*note(244,.088,17)
  }
  a[j]=.82*tanh(y)*min(1,j/18,(a.length-j)/800)
 }
 bank.set(id,a);return a
}


// Render short instruments into reusable buffers. No sample downloads required.
function synth(k){
 if(effects[k])return effect(k);
 if(bank.has(k))return bank.get(k);
 const len=({bell:1.26,whistle:1.16,truck:1.46,ghost:1.79,green:.54,groove:8*60/132})[k]||.38;
 const a=new Float32Array(Math.round(SR*len));let seed=8421,lp=0;
 for(let j=0;j<a.length;j++){
  let t=j/SR,x=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1,y=0;
  lp+=.14*(x-lp);let air=x-lp;
  const ping=(at,f,d,g,mod=0)=>{let u=t-at;if(u>0)y+=g*sin(TAU*f*u+mod*sin(180*u))*exp(-d*u)*min(1,u*620)};
  if(k==='bell'){
   for(let at of [0,.36])for(let v=0;v<3;v++){
    let u=at+.023*v,z=1/(1+v*1.25);
    ping(u,1794,5.6,.38*z,.24);ping(u,2741,7.1,.23*z,.16);ping(u,4318,19,.077*z)
   }
  }else if(k==='whistle'){
   for(let at of [0,.312]){let u=t-at;if(u>0&&u<(at?.65:.19))y+=(.38*sin(TAU*2190*u+2.4*sin(85*u))+.19*sin(TAU*2266*u)+.17*air)*min(1,80*u,45*((at?.65:.19)-u))}
  }else if(k==='ghost'){
   for(let i=0;i<4;i++){ping(i*.158,[987,1318,1175,622][i],3.5,.32,2.7);ping(i*.158,1490-i*87,5,.15)}
  }else if(k==='truck'){
   let u=t% .315,f=[296,370,333,444,296][Math.floor(t/.315)];
   y=.39*tanh(1.8*sin(TAU*f*u+.37*sin(47*u))+.75*sin(TAU*f*1.503*u)+.4*sin(TAU*f*2*u))*min(1,u*65,(.315-u)*32)
  }else if(k==='groove'){
   let step=t*132/15,i=Math.floor(step),u=(step-i)*15/132,q=i%16;
   if([0,6,8,11,14].includes(q))y+=exp(-18*u)*(.53*sin(TAU*(77*u+1.14*(1-exp(-58*u))))+.15*lp);
   if([2,4,7,9,12,15].includes(q))y+=(.25*sin(TAU*318*u)+.11*sin(TAU*481*u)+.18*air)*exp(-29*u);
   if(q%2)y+=air*.083*exp(-58*u);
   let f=[55,55,65.406,51.913][i>>3],w=(step%2)*15/132;
   y+=.21*tanh(2*sin(TAU*f*w))*min(1,w*90,(30/132-w)*20);
   const lead={0:440,3:466.16,6:523.25,8:659.25,11:698.46,14:659.25,16:523.25,18:440,21:392,24:349.23,27:329.63,30:415.3};
   if(lead[i])for(let h=1;h<=5;h++)y+=.21/h*sin(TAU*h*(lead[i]*u-.24*(1-exp(-60*u)))+.21*sin(TAU*lead[i]*2*u))*exp(-(11+h*2)*u)
  }else if(['shutter','camera','crack'].includes(k)){
   for(let at of [0,.074,.091])if(t>=at)y+=(air*.46+lp*.68)*exp(-(k==='crack'?52:133)*(t-at));
   ping(.02,695,62,.18)
  }else if(k==='thud'||k==='punch'){
   y=(.65*sin(TAU*(68*t+1-exp(-44*t)))+.78*lp+.23*air)*exp(-21*t);ping(.082,161,26,.24)
  }else if(k==='jump'){y=.41*sin(TAU*(360*t+832*t*t))*exp(-6*t)}
  else{ping(0,({red:330,yellow:494,green:740,back:364,tap:824})[k]||600,14,.57);if(k==='green')ping(.121,988,10,.45)}
  a[j]=.86*tanh(y)*min(1,j/26,(a.length-j)/500)
 }
 bank.set(k,a);return a
}
class AudioManager{
 constructor({base='./sounds/',embedded=null,context=null,onCaption=()=>{},onStatus=()=>{},clock=()=>performance.now()}={}){
  this.base=base.replace(/\/?$/,'/');this.embedded=embedded;this.ownsContext=!context;this.ctx=context;this.caption=onCaption;this.report=onStatus;this.now=clock;
  this.cache=new Map();this.buffers=new Map();this.channel={};this.nodes=new Set();this.jobs=new Map();this.seq={};this.clips=[];this.decoded=new Map();this.roasts=['slarry','ackno','mythu','sleet'].flatMap(agent=>[1,2,3].map(i=>'vo_roast_'+agent+'_'+i));this.previewId=0;this.motorKey='';this.lastNear=-Infinity;this.started=false;
  this.musicOff=this.fxOff=false;this.musicLevel=.47;this.musicToken=this.voiceToken=this.epoch=0;this.map='mumbai';this.reset()
 }
 reset(){
  for(const id of this.jobs.values())clearTimeout(id);this.jobs.clear();
  this.lastHitAt=-Infinity;this.pendingHit=false;
  this.silentSince=-Infinity;this.cowAfter=0;this.reserved=null;
  this.count={};this.suitcaseCounter=0;this.cowSightingCount=0;this.potholeHitCount=0;this.boostSoundActive=false;this.lastBoost=-Infinity;this.revNode=null;this.wildCount=0;this.roastDeck=[];this.nextRoast=(this.ctx?.currentTime||0)+12+Math.random()*3;this.menu=false;this.resetQuiet();this.epoch++;this.started=false;this.mode='race';this.cover=0;this.inside=false
 }
 cancel(key){clearTimeout(this.jobs.get(key));this.jobs.delete(key)}
 later(key,ms,fn){this.cancel(key);this.jobs.set(key,setTimeout(()=>{this.jobs.delete(key);fn()},ms))}
 unlock(){
  const c=this.ctx ||= new (W.AudioContext||W.webkitAudioContext)({latencyHint:'interactive'});
  if(!this.master){
   const master=this.master=c.createGain(),comp=c.createDynamicsCompressor();
   master.gain.value=.78;Object.assign(this,{comp});
   comp.threshold.value=-10;comp.knee.value=7;comp.ratio.value=14;comp.attack.value=.002;comp.release.value=.18;
   const ceiling=c.createWaveShaper();ceiling.curve=Float32Array.from({length:2049},(_,i)=>.87*tanh(1.22*(i/1024-1)));
   master.connect(comp).connect(ceiling).connect(c.destination);
   for(let [k,v] of Object.entries({music:this.musicLevel,sfx:.75,meme:1,voice:1,engine:1,cow:1,roast:1})){
    const g=this.channel[k]=c.createGain();g.gain.value=(k==='music'?this.musicOff:this.fxOff)?0:v;g.connect(['voice','cow','roast'].includes(k)?c.destination:master)
   }
   this.duck=c.createGain();this.duck.connect(this.channel.music);
   this.resume=()=>{if(!document.hidden&&c.state!=='running'&&c.state!=='closed')c.resume().catch(()=>{})};
   document.addEventListener('visibilitychange',this.resume);
   

  }
  if(!this.primed||c.state!=='running'){
   this.primed=true;
   const p=c.resume(),n=c.createBufferSource();n.buffer=c.createBuffer(1,1,c.sampleRate);n.connect(c.destination);n.start(0);
   return p.then(()=>{if(c.state!=='running')throw Error('Tap Play again to enable audio')})
  }
  return Promise.resolve()
 }
 gain(node,v,time=.025){if(node){let t=this.ctx.currentTime;node.gain.cancelScheduledValues(t);node.gain.setTargetAtTime(v,t,time)}}
 muteMusic(flag=true){this.musicOff=!!flag;this.gain(this.channel.music,flag?0:this.musicLevel)}
 async load(key){
  if(key!=='random event'&&!/^[a-z0-9_]+(?:\.m4a)?$/.test(key))return null;
  const file=key.endsWith('.m4a')?key:key+'.mp3';
  if(!this.cache.has(file)){
   const task=(async()=>{
    let bytes;
    if(this.embedded){
     if(!this.embedded[file])return null;
     bytes=Uint8Array.from(atob(this.embedded[file]),c=>c.charCodeAt(0)).buffer
    }else{
     const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),key.startsWith('bgm')?12000:8500);
     try{const r=await fetch(this.base+encodeURIComponent(file),{signal:abort.signal});if(!r.ok)return null;bytes=await r.arrayBuffer()}finally{clearTimeout(timer)}
    }
    let buf=await new Promise((resolve,reject)=>this.ctx.decodeAudioData(bytes,resolve,reject));
    let sum=0,pk=0;for(let i=0;i<buf.numberOfChannels;i++){
     const a=buf.getChannelData(i);for(let j=0;j<a.length;j+=2){sum+=a[j]*a[j];pk=max(pk,Math.abs(a[j]))}
    }
    const rms=Math.sqrt(2*sum/(buf.length*buf.numberOfChannels));
    if(pk<.0001)return null;
    const volume=min(4,.83/pk,(['cop_escape','ayyy','ultimate_damage','ack','second_loss'].includes(key)?.078:.158)/rms);
    return {buf,volume}
   })().catch(()=>null);
   this.cache.set(file,task);
   task.then(d=>{if(d)this.decoded.set(key,d);else this.cache.delete(file)})
  }
  return this.cache.get(file)
 }
 built(k){
  if(!this.buffers.has(k)){
   const a=synth(k),buf=this.ctx.createBuffer(1,a.length,SR);buf.copyToChannel(a,0);
   this.buffers.set(k,{buf,volume:k==='groove'?.85:.69})
  }
  return this.buffers.get(k)
 }
 source(data,bus,loop=false,limit=Infinity,naturalEnd=false,at=0){
  const c=this.ctx,n=c.createBufferSource(),g=c.createGain(),t=max(c.currentTime,at),vol=data.volume;
  n.buffer=data.buf;n.loop=loop;n.connect(g).connect(bus==='music'?this.duck:this.channel[bus]);
  const obj={n,g,vol,t,bus};if(bus==='cow'||bus==='roast'||bus==='voice'&&naturalEnd)g.gain.value=1;else{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(bus==='music'?.08:.004))}
  const duration=min(limit,loop?Infinity:data.buf.duration);obj.ends=t+duration;
  if(!naturalEnd&&bus!=='cow'&&bus!=='roast'&&isFinite(duration)){g.gain.setValueAtTime(vol,t+max(.006,duration-min(.15,duration*.12)));g.gain.linearRampToValueAtTime(0,t+duration)}
  n.onended=()=>{n.disconnect();g.disconnect();this.ended(obj)};this.nodes.add(obj);
  n.start(t);if(isFinite(limit))n.stop(t+duration);return obj
 }
 fade(o,seconds){
  if(!o||o.done||o.tier===1)return;
  o.done=true;const t=this.ctx.currentTime,g=o.g.gain;
  if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);else{const v=g.value;g.cancelScheduledValues(t);g.setValueAtTime(v,t)}
  seconds=max(.002,min(seconds,o.ends-t));g.linearRampToValueAtTime(0,t+seconds);try{o.n.stop(t+seconds)}catch{}return t+seconds
 }
 async music(key='race'){
  const id=++this.musicToken;if(!await this.ready())return;if(id!==this.musicToken)return;
  if(['mumbai','delhi','kolkata'].includes(key)){this.map=key;key='race'}
  const list=key==='lobby'?['theme.m4a','bgm']:['bgm_'+this.map,'bgm'];
  let d,label='Procedural remix';
  for(let f of list){if(id!==this.musicToken)return;d=await this.load(f);if(d){label=f.includes('.')?f:f+'.mp3';break}}
  if(id!==this.musicToken)return;
  // Retain the lobby theme and current race track only.
  for(const name of this.decoded.keys())if(key!=='lobby'&&name.startsWith('bgm')&&name+'.mp3'!==label){
   this.decoded.delete(name);this.cache.delete(name+'.mp3')
  }
  this.cut(this.song);d=d||this.built('groove');this.song=this.source({...d,volume:d.volume*(key==='lobby'?.52:1)},'music',true);

  this.report('Music · '+label);return label
 }
// One speech slot. Only the music and engine buses duck during speech.
 muteSFX(flag=true){
  this.fxOff=!!flag;
  if(flag){this.stopEngine();this.flush(false)}
  this.gain(this.channel.sfx,flag?0:.75);this.updateDuck()
 }
 updateDuck(){
  const active=this.clips.length>0;
  for(const k of ['voice','meme','cow','roast'])if(this.channel[k])this.channel[k].gain.value=this.fxOff?0:1;
  this.gain(this.duck,active?.35:1,active?.045:.26);
  this.gain(this.channel.engine,this.fxOff?0:active?.35:1,active?.045:.24)
 }
 cut(o){
  if(!o)return;
  o.n.onended=null;try{o.n.stop(0)}catch{}o.n.disconnect();o.g.disconnect();this.nodes.delete(o);
  o.finish?.()
 }
 stopEngine(){
  this.revision=(this.revision||0)+1;this.motorKey='';this.cut(this.motor);this.motor=null;this.cut(this.revNode);this.revNode=null
 }
 flush(all=true){
  W.speechSynthesis?.cancel();
  this.voiceToken++;this.previewId++;this.pendingHit=false;
  for(const o of [...this.nodes])if(all||o.bus!=='music')this.cut(o);
  this.captionOwner=this.preview=null;this.clips=[];this.caption('');
  if(all){this.reset();this.musicToken++;this.song=this.motor=null;this.motorKey='';}
  this.reserved=null;
  this.updateDuck()
 }
 stop(){this.flush()}
 async ready(){
  try{await this.unlock();return true}catch{return false}
 }
// Cache the frequent events on the first gesture. No clip waits for a different clip.
 warm(agent){
  if(!this.ctx)return;
  if(agent){this.load('engine_'+agent);this.load('rev_'+agent)}
  if(this.warmed)return;
  this.warmed=true;
  for(const key of ['select_ackno','select_slarry','select_mythu','select_sleet','match_start','sfx_crack','chotu_stunt','vo_pothole_roast','vo_halku','sfx_chudail_sting','vo_chudail','vo_challan_roast','sfx_camera','sfx_cop_whistle','coin_streak','tired','random event','vo_cow_roast','signal_dash','cow_clap'])this.load(key);
  const rest=['vo_rasta_roast','chai_order','cop_escape','pothole_hit','hit_1','hit_2','hit_3','hit_4','sfx_chotu_bell','sfx_chai_pour','stolen_warn','ko_laugh','near_miss','chai_boost','slow_roast','gameover_wipe','vo_bribe','vo_sharma','loss_streak_what',...this.roasts];
  // Stagger background decodes on phones. Gameplay loads can always start immediately.
  const preload=async()=>{for(const k of rest){if(this.disposed)return;await this.load(k);await new Promise(r=>setTimeout(r,48))}};
  setTimeout(preload,120)
 }
 lobby(){
  if(this.started||this.menu||this.musicOff)return;
  this.menu=true;this.music('lobby')
 }
 // Short button transients and an original major chord share the effects bus.
 accent(win=false){
  if(this.fxOff||!this.ctx)return;
  const c=this.ctx,t=c.currentTime;
  for(const [i,f] of (win?[392,493.88,587.33,783.99]:[1120,492]).entries()){
   const n=c.createOscillator(),g=c.createGain(),at=t+(win?i*.032:0),len=win?.86:.069;
   n.type=win?'triangle':'sine';n.frequency.setValueAtTime(f,at);
   if(!win)n.frequency.exponentialRampToValueAtTime(f*.42,at+len);
   g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(win?.13:.23,at+.003);g.gain.exponentialRampToValueAtTime(.0001,at+len);
   n.connect(g).connect(this.channel.sfx);n.onended=()=>{g.disconnect();n.disconnect()};n.start(at);n.stop(at+len+.01)
  }
 }
 sfx(k){
  if(this.fxOff)return;
  const file=({cow_clap:'cow_clap',camera:'sfx_camera',crack:'sfx_crack',bell:'sfx_chotu_bell',pour:'sfx_chai_pour',whistle:'sfx_cop_whistle',ghost:'sfx_chudail_sting'})[k]||(k.startsWith('rev_')?k:null);
  const token=this.voiceToken;
  const play=d=>{if(token===this.voiceToken&&!this.fxOff&&(d||fxNames.includes(k)))this.source(d||this.built(k),'sfx')};
  if(!this.master){this.ready().then(ok=>{if(ok&&token===this.voiceToken)this.sfx(k)});return}
  if(file&&!this.decoded.has(file))return this.load(file).then(play);
  play(this.decoded.get(file))
 }
 ended(o){
  this.nodes.delete(o);
  if(o===this.revNode)this.revNode=null;
  if(o===this.preview)this.preview=null;
  let i=this.clips.indexOf(o);
  if(i>=0){
   this.clips.splice(i,1);
   const now=this.ctx.currentTime;
   this.silentSince=now;this.resetQuiet();
   if(o.bus==='roast')this.nextRoast=now+12+Math.random()*3;
   if(o.tier===3)this.cowAfter=now+20;
   if(o===this.captionOwner){this.captionOwner=null;this.caption('')}
   this.updateDuck()
  }
  o.finish?.()
 }
 stopPreview(seconds=0){
  this.previewId++;
  if(this.reserved?.preview)this.reserved=null;
  const o=this.preview;
  if(!o)return;
  if(seconds){this.fade(o,seconds);return}
  this.cut(o);this.ended(o)
 }
 select(agent){
  this.stopPreview();this.warm(agent);
  return this.play('select_'+agent,'meme',false,this.previewId)
 }
 tier(key){
  if(['vo_chudail','vo_halku','vo_rasta_roast','stolen_warn','stolen_fail','chai_order','gameover_wipe','loss_streak_what','second_loss','vo_bribe','vo_sharma'].includes(key))return 1;
  if(['vo_challan_roast','challan_fine','tired','coin_streak','vo_pothole_roast','pothole_hit','match_start','chotu_stunt'].includes(key))return 2;
  return ['cow_enter','vo_cow_roast'].includes(key)?3:4
 }
 available(tier,roast=false){
  if(this.fxOff)return false;
  const active=this.reserved||this.clips[0],now=this.ctx?.currentTime||0;
  if(active&&(active.tier===1||tier>=3))return false;
  if(tier===3&&now<this.cowAfter)return false;
  if(tier===4&&(now-this.silentSince<4.5||roast&&now<this.nextRoast))return false;
  return true
 }
 play(key,bus='meme',wait=false,previewId=null,override=0){
  if(this.fxOff)return;
  if(key==='cow_clap')return this.sfx(key);
  const token=this.voiceToken,preview=previewId!==null,roast=this.roasts.includes(key);
  const tier=override||this.tier(key);
  if(!preview&&!this.available(tier,roast))return;
  if(preview&&this.clips.length)return;
  if(!this.decoded.has(key)&&tier>1&&!preview&&key!=='match_start'){
   // Cold optional effects are primed for next time, never replayed late.
   if(this.master)this.load(key);
   return
  }
  const request=this.reserved={tier,preview};
  let at=0;
  const prev=this.clips[0];
  if(prev){
   if(tier===1){
    at=this.fade(prev,.2)||this.ctx.currentTime;
    if(prev.bus==='roast')this.nextRoast=at+12+Math.random()*3;
    if(prev.tier===3)this.cowAfter=at+20;
    this.clips.length=0;
    if(this.captionOwner===prev){this.captionOwner=null;this.caption('')}
   }else{this.cut(prev);this.ended(prev)}
  }
  if(tier===1)bus='voice';
  if(roast)bus='roast';
  if(tier===3)bus='cow';
  const start=d=>{
   if(request!==this.reserved)return;
   this.reserved=null;
   if(!d||token!==this.voiceToken||this.fxOff||preview&&previewId!==this.previewId){this.updateDuck();return}

   // This pack uses the same recording for hit 3 and 4. Use only the horn
   // pickup in slot 3. A distinct replacement can play at full length.
   let limit=Infinity;
   if(key==='hit_3'){
    const other=this.decoded.get('hit_4')?.buf;
    if(!other)limit=.265;
    else if(other.length===d.buf.length&&other.sampleRate===d.buf.sampleRate){
     const a=d.buf.getChannelData(0),b=other.getChannelData(0);
     let same=true;for(let j=0;j<a.length;j+=128)if(a[j]!==b[j]){same=false;break}
     if(same)limit=.265
    }
   }
   const o=this.source(tier===1?{...d,volume:1}:d,bus,false,limit,tier===1||key==='tired',at);o.tier=tier;o.key=key;this.clips.push(o);this.lastClip=key;
   if(/^hit_[1-4]$/.test(key)){this.lastHitAt=this.now();this.pendingHit=false}
   if(previewId!==null)this.preview=o;
   if(bus==='voice'||bus==='roast'){
    let label=lines[key.replace(/_[123]$/,'')];
    if(Array.isArray(label))label=label[Number(key.slice(-1))-1];
    if(label){this.captionOwner=o;this.caption(label,key)}
   }
   this.updateDuck();this.report(key+'.mp3');
   if(wait)return new Promise(resolve=>o.finish=resolve)
  };
  if(this.decoded.has(key))return start(this.decoded.get(key));
  const fetchClip=()=>token===this.voiceToken?this.load(key).then(start):undefined;
  return this.master?fetchClip():this.ready().then(ok=>ok?fetchClip():start(null))
 }
 meme(k,wait=false){return this.play(k,'meme',wait)}
 line(k){return this.play(k,'voice')}
 resetQuiet(){this.quiet=14+Math.random()*4}
 driving(dt,chase=false){
  if(!this.started||this.fxOff||this.wildCount>=3||this.clips.length||this.reserved)return;
  this.quiet-=dt;
  if(this.quiet>0||!this.available(4))return;
  this.resetQuiet();
  const pool=['chai_boost','slow_roast','chotu_stunt','near_miss','ko_laugh','random event']
   .filter(k=>k!==this.lastClip&&!(k==='random event'&&this.lastClip==='cop_escape')&&k!==this.lastWild&&this.decoded.has(k));
  if(!pool.length)return;
  const key=chase&&pool.includes('random event')&&Math.random()<.5?'random event':pool[Math.floor(Math.random()*pool.length)];
  this.lastWild=key;this.wildCount++;
  return this.play(key,'meme',false,null,4)
 }
 comment(){
  if(!this.started||!this.available(4,true))return;
  if(!this.roastDeck.length)this.roastDeck=this.roasts.slice();
  const options=this.roastDeck.filter(k=>k!==this.lastRoast&&this.decoded.has(k));
  if(!options.length)return;
  const key=options[Math.floor(Math.random()*options.length)];
  this.roastDeck.splice(this.roastDeck.indexOf(key),1);this.lastRoast=key;
  return this.line(key)
 }
 startRev(agent){
  const key='rev_'+agent,id=this.voiceToken,request=this.revRequest=(this.revRequest||0)+1;
  const fire=d=>{
   if(!d||id!==this.voiceToken||this.fxOff||request!==this.revRequest||!this.started||!this.motorKey)return;
   if(this.revNode)this.cut(this.revNode);
   this.revNode=this.source(d,'sfx');this.revNode.key=key;this.report(key+'.mp3')
  };
  if(this.decoded.has(key))fire(this.decoded.get(key));else this.load(key).then(fire)
 }
 async drive(agent,speed,boost,classic,held=false){
  if(!this.started||this.fxOff||!this.master)return;
  const key=classic?'classic':'engine_'+agent;
  const fresh=boost&&!this.boostSoundActive;
  if(!boost&&!held)this.boostSoundActive=false;
  if(fresh)this.boostSoundActive=true;
  const changed=this.motorKey!==key;
  if(changed){this.stopEngine();this.motorKey=key}
  if(fresh&&!classic&&this.now()-this.lastBoost>=1500){this.lastBoost=this.now();this.startRev(agent)}
  if(changed){
   const id=this.epoch,revision=this.revision;
   let d=classic?null:await this.load(key);
   if(this.revision!==revision||this.motorKey!==key||id!==this.epoch||this.fxOff)return;
   if(!d){
    const b=this.ctx.createBuffer(1,SR,SR),x=b.getChannelData(0);
    for(let i=0;i<SR;i++){const t=i*TAU/SR;x[i]=.36*sin(62*t)+.18*sin(124*t)+.1*sin(186*t)}
    d={buf:b,volume:1}
   }
   const buf=this.ctx.createBuffer(d.buf.numberOfChannels,d.buf.length,d.buf.sampleRate);
   const n=min(Math.floor(buf.length/5),Math.floor(buf.sampleRate*.035));
   for(let j=0;j<buf.numberOfChannels;j++){
    const x=buf.getChannelData(j);x.set(d.buf.getChannelData(j));
    for(let i=0;i<n;i++)x[x.length-n+i]=x[x.length-n+i]*(1-i/n)+x[i]*i/n
   }
   this.motor=this.source({buf,volume:d.volume*.35},'engine',true);this.motor.n.loopStart=n/buf.sampleRate
  }
  if(this.motor)this.motor.n.playbackRate.setTargetAtTime(.75+1.1*clamp(speed),this.ctx.currentTime,.06);

 }
 async ending(loss,streak,fall,twist){
  this.stop();const id=this.epoch;
  if(!loss){this.accent(true);this.play('signal_dash','meme',false,null,2);this.sfx('cow_clap');return}
  if(fall)await this.meme('stolen_fail',true);
  if(id!==this.epoch)return;
  await this.meme('gameover_wipe',true);
  if(id!==this.epoch)return;
  if(streak>=2&&streak%2===0)await this.meme('loss_streak_what',true);
  if(id===this.epoch)this.line('vo_bribe')
 }
 event(k,o={}){
  if(!['agent','teaStall','bay','missChai','clap','suitcase','cow','roast'].includes(k))this.resetQuiet();
  switch(k){
   case 'agent':return this.select(o.agent);
   case 'start':
    if(this.started&&this.roundKey===o.match)return;
    this.stop();this.started=true;this.roundKey=o.match;this.music(o.map);this.warm(o.agent);return this.meme('match_start');
   case 'roast':{let n=this.count[o.agent]||0;this.count[o.agent]=(n+1)%3;return this.line('vo_roast_'+o.agent+'_'+(n+1))}
   case 'hit':{
    if(this.fxOff||this.pendingHit||this.now()-this.lastHitAt<1800)return;
    this.sfx(o.kind||'medium');
    if(!this.available(4))return;
    const nextHit=(this.count.hit||0)%4+1;
    if(!this.decoded.has('hit_'+nextHit)){this.load('hit_'+nextHit);return}
    this.count.hit=nextHit;
    this.pendingHit=true;
    const token=this.voiceToken;
    const started=this.meme('hit_'+this.count.hit);
    if(started?.finally)started.finally(()=>{if(token===this.voiceToken)this.pendingHit=false});
    return started
   }
   case 'jumpRed':this.sfx('camera');this.sfx('whistle');return this.line('vo_challan_roast');
   case 'copEscape':
    if(this.lastClip!=='random event'&&this.lastClip!=='cop_escape')return this.meme('cop_escape');
    return;
   case 'suitcase':if(++this.suitcaseCounter%2===0){this.resetQuiet();return this.meme('coin_streak')}return;
   case 'cow':{
    const sight=++this.cowSightingCount;
    if(sight===2||!this.available(3)||sight>2&&Math.random()>=.5)return;
    return this.play('vo_cow_roast','cow')
   }
   case 'clap':return this.sfx('cow_clap');
   case 'chotu':this.sfx('bell');return this.meme('chotu_stunt');
   case 'chai_order':this.cancel('tea');this.sfx('pour');return this.line(k);
   case 'vo_chudail':this.sfx('ghost');return this.line(k);
   case 'pothole':this.sfx('crack');return ++this.potholeHitCount%2?this.line('vo_pothole_roast'):this.meme('match_start');
   case 'roadWarning':return this.line('vo_rasta_roast');
   case 'sharma':return this.line('vo_sharma');
   case 'energyLow':return this.meme('tired');
   case 'missChai':return;
   case 'teaStall':return this.cancel('tea');
   case 'nearMiss':case 'chaiHit':if(this.now()-this.lastNear<10000)return;this.lastNear=this.now();return this.meme('near_miss');
   case 'myUltimate':case 'rivalUltimate':return;
   case 'roadDrift':return this.sfx('green');
   case 'roadFall':return;
   case 'beatLight':this.sfx('green');return this.meme('signal_dash');
  }
  if(k.startsWith('vo_'))return this.line(k);
  const clip=rules[k];if(clip)return this.meme(clip)
 }

 dispose(){
  this.disposed=true;this.stop();for(const o of [...this.nodes])this.cut(o);document.removeEventListener('visibilitychange',this.resume);this.decoded.clear();this.cache.clear();this.buffers.clear();this.master?.disconnect();if(this.ownsContext&&this.ctx?.state&&this.ctx.state!=='closed')this.ctx.close().catch(()=>{})
 }
}
W.DesiAudioPack={AudioManager,create:opts=>new AudioManager(opts),lines,clips,fxNames};
})(window);
