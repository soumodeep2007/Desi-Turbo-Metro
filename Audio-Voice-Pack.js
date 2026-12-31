/*! Desi Audio Pack | local assets + Web Audio | See HANDOFF.md */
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
 hit_1:'First hit',hit_2:'Second hit',hit_3:'Third hit',ack:'Unexpected twist',tired:'Chai reminder',ayyy:'Second close pass',cop_escape:'Second escape',ultimate_damage:'Second ultimate hit',encouragement:'Opening cheer',second_loss:'Second loss'
};
const rules={...Object.fromEntries(Object.keys(clips).map(k=>[k,k])),hit:null,beatLight:'signal_dash',jumpRed:'challan_fine',chase:'cop_chase',pothole:'pothole_hit',cow:'cow_enter',clap:'cow_clap',chotu:'chotu_stunt',roadWarning:'stolen_warn',roadFall:'stolen_fail',coins3:'coin_streak',knockout:'ko_laugh',boost:'chai_boost',slow:'slow_roast',wipeout:'gameover_wipe',unexpected:'ack',chaiHit:'near_miss',roadDrift:'signal_dash',rivalUltimate:'select_slarry'};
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
  this.cache=new Map();this.buffers=new Map();this.channel={};this.nodes=new Set();this.voices=new Set();this.jobs=new Map();this.seq={};this.losses=0;this.lastLine=-Infinity;this.lastCoin=-Infinity;this.lastNear=-Infinity;this.busy=false;this.started=false;
  this.musicOff=this.fxOff=false;this.musicLevel=.47;this.musicToken=this.voiceToken=this.epoch=0;this.map='mumbai';this.reset()
 }
 reset(){
  for(const id of this.jobs.values())clearTimeout(id);this.jobs.clear();
  this.count={};this.lastHit=-Infinity;this.epoch++;this.started=false;this.mode='race';this.cover=0;this.inside=false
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
   for(let [k,v] of Object.entries({music:this.musicLevel,sfx:.62,meme:.74,voice:.74})){
    const g=this.channel[k]=c.createGain();g.gain.value=(k==='music'?this.musicOff:this.fxOff)?0:v;g.connect(master)
   }
   this.duck=c.createGain();this.duck.connect(this.channel.music);
   this.resume=()=>{if(!document.hidden&&c.state!=='running'&&c.state!=='closed')c.resume().catch(()=>{})};
   document.addEventListener('visibilitychange',this.resume);
   W.speechSynthesis?.getVoices()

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
 muteSFX(flag=true){
  this.fxOff=!!flag;for(let k of ['sfx','meme','voice'])this.gain(this.channel[k],flag?0:k==='sfx'?.62:.74);
  if(flag){this.clearVoices();this.epoch++;for(let n of this.nodes)this.fade(n,.026)}
 }
 updateDuck(){this.gain(this.duck,(this.voices.size||this.utterance?.active) ? .20 : 1,(this.voices.size||this.utterance?.active) ? .018 : .155)}
 async load(key){
  if(!/^[a-z0-9_]+(?:\.m4a)?$/.test(key))return null;
  const file=key.endsWith('.m4a')?key:key+'.mp3';
  if(!this.cache.has(file)){
   const task=(async()=>{
    let bytes;
    if(this.embedded){
     if(!this.embedded[file])return null;
     bytes=Uint8Array.from(atob(this.embedded[file]),c=>c.charCodeAt(0)).buffer
    }else{
     const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),key.startsWith('bgm')?5500:1900);
     try{const r=await fetch(this.base+file,{signal:abort.signal});if(!r.ok)return null;bytes=await r.arrayBuffer()}finally{clearTimeout(timer)}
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
   if(this.cache.size>18)this.cache.delete(this.cache.keys().next().value)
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
 source(data,bus,loop=false,limit=Infinity){
  const c=this.ctx,n=c.createBufferSource(),g=c.createGain(),t=c.currentTime,vol=data.volume;
  n.buffer=data.buf;n.loop=loop;n.connect(g).connect(bus==='music'?this.duck:this.channel[bus]);
  const obj={n,g,vol,t,bus};g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(bus==='music'?.08:.004));
  const duration=min(limit,loop?Infinity:data.buf.duration);obj.ends=t+duration;
  if(isFinite(duration)){g.gain.setValueAtTime(vol,t+max(.006,duration-min(.15,duration*.12)));g.gain.linearRampToValueAtTime(0,t+duration)}
  n.onended=()=>{n.disconnect();g.disconnect();this.nodes.delete(obj);if(this.voices.delete(obj))this.updateDuck();if(this.current===obj){this.current=null;this.caption('')}};
  n.start(t);if(isFinite(limit))n.stop(t+duration);return obj
 }
 fade(o,seconds){
  if(!o||o.done)return;
  o.done=true;const t=this.ctx.currentTime,g=o.g.gain;
  if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);else{const v=g.value;g.cancelScheduledValues(t);g.setValueAtTime(v,t)}
  seconds=max(.002,min(seconds,o.ends-t));g.linearRampToValueAtTime(0,t+seconds);try{o.n.stop(t+seconds+.002)}catch{}
 }
 async sfx(k){
  if(this.fxOff||!fxNames.includes(k))return;
  const token=this.epoch;await this.unlock();
  let d;if(k==='camera'||k==='crack')d=await this.load('sfx_'+k);
  if(token!==this.epoch||this.fxOff)return;
  if(this.nodes.size>=10){let first=this.nodes.values().next().value;this.fade(first,.025);this.nodes.delete(first)}
  this.nodes.add(this.source(d||this.built(k),'sfx'))
 }
 async music(key='race'){
  const id=++this.musicToken;await this.unlock();if(id!==this.musicToken)return;
  if(['mumbai','delhi','kolkata'].includes(key)){this.map=key;key='race'}
  const list=key==='race'?['bgm_'+this.map,'bgm']:key==='groove'?[]:[key+'.m4a'];
  let d,label='Procedural remix';
  for(let f of list){if(id!==this.musicToken)return;d=await this.load(f);if(d){label=f.includes('.')?f:f+'.mp3';break}}
  if(id!==this.musicToken)return;
  this.fade(this.song,.19);this.song=this.source(d||this.built('groove'),'music',key!=='burst');
  if(label==='bgm.mp3'&&d&&d.buf.duration>34.285){this.song.n.loopStart=Math.min(.04,d.buf.duration-34.285714);this.song.n.loopEnd=this.song.n.loopStart+34.285714}
  this.report('Music · '+label);return label
 }
 scene(key){this.mode=key;this.cancel('menu');this.cancel('return');this.cover=0;return this.music(key)}
 collisionMusic(seconds){
  if(!['race','climax','mumbai','delhi','kolkata'].includes(this.mode))return;
  if(seconds===4&&this.cover>this.now())return;
  this.cover=this.now()+seconds*1000;
  const transition=this.music('collision'),id=this.musicToken;
  transition.then(()=>{if(this.musicToken!==id)return;
   this.cover=this.now()+seconds*1000;
   this.later('return',seconds*1000,()=>{this.cover=0;this.music(this.mode)})
  })
 }


 stopSpeech(){
  const u=this.utterance;this.utterance=null;
  if(u){clearTimeout(u.timer);if(u.native)W.speechSynthesis.cancel();this.updateDuck()}
 }
 clearVoices(){
  this.busy=false;this.cancel('queuedVoice');this.voiceToken++;this.stopSpeech();this.current=null;
  for(const o of this.voices){o.done=false;this.fade(o,.04)}
  this.voices.clear();this.updateDuck();this.caption('')
 }
 speak(text,id){
  const api=W.speechSynthesis,parts=text.match(/[^.!?]+[.!?]*/g)?.map(s=>s.trim()).filter(Boolean)||[text];
  let u=this.utterance={active:true},i=0;this.updateDuck();
  const valid=()=>this.utterance===u&&id===this.voiceToken;
  const finish=()=>{if(this.utterance===u){this.utterance=null;this.updateDuck();this.caption('')}};
  function next(){
   if(!valid())return finish();
   if(i>=parts.length)return finish();
   const line=parts[i++];let ended=false;
   const advance=()=>{if(ended||!valid())return;ended=true;clearTimeout(u.timer);u.timer=setTimeout(next,i===parts.length?80:[550,710,480][(i-1)%3])};
   const delay=()=>{if(valid()){clearTimeout(u.timer);u.timer=setTimeout(advance,max(1100,line.length*60))}};
   if(!api||!W.SpeechSynthesisUtterance){delay();return}
   let v=new W.SpeechSynthesisUtterance(line),voices=api.getVoices();
   const pick=lang=>voices.find(q=>q.lang.toLowerCase().replace('_','-')===lang);
   v.voice=pick('en-in')||pick('hi-in')||voices.find(x=>/^en/i.test(x.lang))||null;
   v.lang=v.voice?.lang||'en-IN';v.rate=i===1?.94:.99;v.pitch=i===parts.length?.82:.91;v.volume=.64;
   v.onend=advance;v.onerror=delay;u.native=v;
   u.timer=setTimeout(()=>{if(valid()){advance();api.cancel()}},max(4300,line.length*138));
   try{api.speak(v)}catch{delay()}
  }
  next()
 }
 async say(key,label,queued=false){
  const now=this.now(),critical=['match_start','chai_order','vo_bribe','vo_sharma','gameover_wipe'].includes(key);
  if(key==='coin_streak'&&now-this.lastCoin<15000)return;
  if(key==='near_miss'&&now-(this.lastMissClip??-Infinity)<10000)return;
  if(!this.fxOff&&(this.busy||this.voices.size||this.utterance||now-this.lastLine<6000||(!queued&&this.jobs.has('queuedVoice')))){
   if(critical&&(queued||!this.jobs.has('queuedVoice')||key==='vo_bribe'||key==='vo_sharma')){
    this.later('queuedVoice',max(150,6000-(now-this.lastLine)),()=>this.say(key,label,true))
   }
   return
  }
  if(key==='coin_streak')this.lastCoin=now;
  if(key==='near_miss')this.lastMissClip=now;
  const line=Object.hasOwn(lines,key)?lines[key]:null;
  if(!line&&!Object.hasOwn(clips,key))throw Error('Unknown cue '+key);
  const ix=Array.isArray(line)?(this.seq[key]||0)%3:0;
  if(Array.isArray(line))this.seq[key]=ix+1;
  const text=(Array.isArray(line)?line[ix]:line)||label||clips[key],id=++this.voiceToken;
  if(this.fxOff){this.caption(text,key);this.later('mutedHud',3200,()=>{if(this.voiceToken===id)this.caption('')});return text}
  this.busy=true;
  let data;
  try{
   await this.unlock();
   data=await this.load(key);
   if(!data&&ix)data=await this.load(key+'_'+(ix+1))
  }finally{if(id===this.voiceToken)this.busy=false}
  if(id!==this.voiceToken||this.fxOff)return text;
  if(data||line||key==='hit_3')this.lastLine=this.now();
  const fallback=key==='hit_3'?'Teesri takkar... bhai, brake bhi hai!':text;
  const caption=data?text:fallback;
  this.caption(caption,key);
  if(data){
   const limit=Infinity;
   this.current=this.source(data,line?'voice':'meme',false,limit);
   this.voices.add(this.current);this.updateDuck();
   this.report((line?'Voice':'Meme')+' · '+key+(ix?'_'+(ix+1):'')+'.mp3')
  }else if(line||key==='hit_3'){
   this.report('Speech fallback · '+key);this.speak(fallback,id)
  }else{
   this.report('Missing · '+key+'.mp3');
   this.later('hud',2200,()=>{if(id===this.voiceToken)this.caption('')})
  }
  return caption
 }
 proximity(gapPx){
  if(gapPx>5)this.inside=false;
  if(!this.inside&&gapPx>0&&gapPx<=2){this.inside=true;return this.event('nearMiss')}
 }
 event(name,opt={}){
  const even=k=>((this.count[k]=(this.count[k]||0)+1)%2===0);
  const say=k=>this.say(k);
  switch(name){
   case 'start':
   case 'match_start':
    if(this.started&&opt.match===this.roundKey)return;this.roundKey=opt.match;this.reset();this.started=true;this.scene(opt.map||'race');this.later('cheer',3800,()=>say('encouragement'));return say('match_start');
   case 'missChai':
    if(!this.jobs.has('tea'))this.later('tea',5000,()=>say('tired'));return;
   case 'teaStall':this.cancel('tea');return;
   case 'chai_order':case 'chai_boost':case 'boost':this.cancel('tea');break;
   case 'near_miss':case 'nearMiss':
    if(this.now()-this.lastNear<10000)return;this.lastNear=this.now();
    this.collisionMusic(4);return say(even('passes')?'ayyy':'near_miss');
   case 'copEscape':if(even('escapes'))return say('cop_escape');return;
   case 'ultimate':case 'rivalUltimate':case 'myUltimate':{
    const set=['select_slarry','select_mythu','signal_dash'];
    let n=this.count.ult||0;this.count.ult=n+1;return this.say(set[n%set.length],['Koun hai re?','Alag hi level!','Yeh hui na baat!'][n%set.length])
   }
   case 'ultimateDamage':if(even('damage'))return say('ultimate_damage');return;
   case 'win':case 'loss':case 'wipeout':case 'gameover_wipe':{
    this.started=false;this.cancel('queuedVoice');
    this.cancel('cheer');this.cancel('tea');this.cancel('win');this.cancel('loss');this.cancel('twist');
    this.scene('burst');this.later('menu',2609,()=>this.scene('theme'));
    if(name==='win'){this.later('win',1000,()=>this.say('select_ackno','Naam ya daam? Naam!'));return}
    if(name==='loss'&&++this.losses%2===0)this.later('loss',1900,()=>say('second_loss'));
    return say('gameover_wipe')
   }
   case 'sharma':this.later('twist',1400,()=>say('vo_sharma'));return say('ack');
   case 'roadWarning':case 'stolen_warn':this.later('twist',1550,()=>say('ack'));return say('stolen_warn');
   case 'roadDrift':case 'roadFall':case 'stolen_fail':this.cancel('twist');break;
   case 'hit':case 'collision':{
    this.sfx(['touch','medium','rail','heavy'].includes(opt.kind)?opt.kind:'medium');
    const t=this.now();if(t-this.lastHit<2500)return;
    this.lastHit=t;const i=this.count.hits=(this.count.hits||0)%3+1;
    this.collisionMusic(10);if(i===3)this.sfx('crack');return say('hit_'+i)
   }
   case 'agent':case 'roast':{
    let a=({akkno:'ackno',sleeet:'sleet'})[opt.agent]||opt.agent;
    if(!['slarry','ackno','mythu','sleet'].includes(a))throw Error('Unknown agent');
    return say((name==='agent'?'select_':'vo_roast_')+a)
   }
  }
  if(Object.hasOwn(lines,name))return say(name);
  if(fxNames.includes(name))return this.sfx(name);
  const key=Object.hasOwn(rules,name)&&rules[name];if(!key)throw Error('Unknown event '+name);
  for(const fx of ({challan_fine:['camera'],pothole_hit:['thud','crack'],chotu_stunt:['bell'],cop_chase:['whistle'],signal_dash:['green']})[key]||[])this.sfx(fx);
  return this.say(key,({chaiHit:'Sorry, sorry!',roadDrift:'Isme grout bhar denge.'})[name])
 }
 stop(){
  this.reset();this.clearVoices();this.musicToken++;this.fade(this.song,.075);this.song=null;
  for(const n of this.nodes)this.fade(n,.03)
 }
 dispose(){
  this.stop();document.removeEventListener('visibilitychange',this.resume);this.cache.clear();this.buffers.clear();this.master?.disconnect();if(this.ownsContext&&this.ctx?.state&&this.ctx.state!=='closed')this.ctx.close().catch(()=>{})
 }
}
W.DesiAudioPack={AudioManager,create:opts=>new AudioManager(opts),lines,clips,fxNames};
})(window);

