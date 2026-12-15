import talk from './voice.mp3'
import broadcast from './radio.mp3'

// One persistent sound field per visit. Leave audio creation to the first user gesture.
let update,ctx
export function audio(){
 if(update){ctx.resume();return update}
 const c=ctx=new AudioContext(),L=c.listener
 c.resume()
 const rnd=(lo,hi)=>lo+Math.random()*(hi-lo)
 function gain(out,v){const g=c.createGain();g.gain.value=v;g.connect(out);return g}
 function filter(out,type,f,q=.7){const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(out);return b}
 const main=gain(c.destination,0),dry=gain(main,.87)
 main.gain.setTargetAtTime(.85,c.currentTime,.3)
 // Short, irregular early reflections and a dark tail, shared by all sources.
 const room=c.createConvolver(),ir=c.createBuffer(2,Math.floor(c.sampleRate*.94),c.sampleRate)
 for(let k=0;k<2;k++){
  const a=ir.getChannelData(k)
  for(let j=0;j<a.length;j++){
   const t=j/c.sampleRate
   if(t>.024)a[j]=rnd(-1,1)*Math.exp(-8*t)
  }
  for(let t of [.009,.014,.022,.037,.055])a[Math.floor((t+rnd(0,.002))*c.sampleRate)]=rnd(4,10)
 }
 room.buffer=ir;room.connect(filter(gain(main,.33),'lowpass',3600));dry.connect(room)
 function point(x,y,z,volume,r=1){
  const p=c.createPanner()
  p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=r;p.rolloffFactor=1.3
  p.positionX.value=x;p.positionY.value=y;p.positionZ.value=z;p.connect(dry)
  return gain(p,volume)
 }
 const noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=rnd(-1,1)
 function hiss(out,vol,frequency,q=.65,time=c.currentTime,len=0){
  const g=gain(out,vol),b=c.createBufferSource()
  b.buffer=noise;b.loop=true;b.connect(filter(g,'bandpass',frequency,q))
  if(len)decay(g,time,len,vol)
  b.start(time,rnd(0,2.9));if(len)b.stop(time+len+.01)
  return g
 }
 function decay(g,t,len,v){
  const p=g.gain;p.setValueAtTime(.00001,t)
  p.linearRampToValueAtTime(v,t+Math.min(.006,len*.09))
  p.exponentialRampToValueAtTime(.00001,t+len)
 }
 function tone(out,f,v,t=c.currentTime,len=0,end=f){
  const o=c.createOscillator(),g=gain(out,v)
  o.frequency.setValueAtTime(f,t);o.connect(g)
  if(len){decay(g,t,len,v);o.frequency.exponentialRampToValueAtTime(end,t+len)}
  o.start(t);if(len)o.stop(t+len+.01);return o
 }
 hiss(dry,.019,340)
 for(const xyz of [[-1.45,2.52,13.2],[3.7,4.9,-3],[-3.5,7,4.6],[1.4,2.7,-10]]){
  const fan=point(...xyz,.75,1.4),f=rnd(47,58)
  const wind=hiss(fan,.105,350,1.1)
  tone(wind.gain,rnd(8,13),.012);tone(wind.gain,rnd(.13,.32),.018)
  tone(fan,f,.013);tone(fan,f*2,.009);tone(fan,f*3.07,.004)
 }
 const kitchen=point(1.4,1.3,11.65,.76)
 hiss(kitchen,.044,2900);hiss(kitchen,.042,630)
 const sinks=[point(.6,.05,8,.84),point(1,.05,-2,.84)]
 const tasks=[]
 function repeat(first,fn){tasks.push({at:c.currentTime+first,fn})}
 window.addEventListener("kw-drop",event=>{
  const out=sinks[event.detail], t=c.currentTime+.003
  const f=rnd(530,1120)
  tone(out,f,.046,t,.083,f*2.2);hiss(out,.044,2250,.8,t,.064)
  if(Math.random()<.45)tone(out,f*1.6,.014,t+.046,.045,f*2.1)
 })
 repeat(1.3,t=>{
  const f=rnd(540,780)
  for(let j=0;j<rnd(1,3);j++){
   const at=t+j*.163
   hiss(kitchen,.078,3500,.9,at,.11)
   for(const m of [1,1.76,3.7,4.6])tone(kitchen,f*m,.019/m,at,.36/m)
  }
  return rnd(3,10)
 })
 async function speech(url,out,radio){
  const bytes=Uint8Array.from(atob(url.split(',')[1]),ch=>ch.charCodeAt(0))
  const buffer=await c.decodeAudioData(bytes.buffer)
  const input=filter(filter(out,'lowpass',radio?2460:1800),'highpass',radio?450:190)
  if(radio)hiss(input,.024,1600)
  repeat(radio?3.5:.55,t=>{
   const src=c.createBufferSource();src.buffer=buffer;src.playbackRate.value=rnd(.953,1.016)
   src.connect(input);src.start(t)
   return buffer.duration+(radio?rnd(5,11):rnd(9,24))
  })
 }
 speech(talk,point(-1.4,1.6,9,.34,1.2),false).catch(console.warn)
 speech(broadcast,point(-3,4,1,.24,1.3),true).catch(console.warn)
 let dir,up,side=1
 update=(cam,step,dt)=>{
  if(!dir){dir=cam.position.clone();up=dir.clone()}
  const p=cam.position
  dir.set(0,0,-1).applyQuaternion(cam.quaternion);up.set(0,1,0).applyQuaternion(cam.quaternion)
  const t=c.currentTime
  if(L.positionX){
   for(const [key,vec] of [['position',p],['forward',dir],['up',up]])
    for(const axis of ['x','y','z'])L[key+axis.toUpperCase()].setTargetAtTime(vec[axis],t,.018)
  }else{L.setPosition(p.x,p.y,p.z);L.setOrientation(dir.x,dir.y,dir.z,up.x,up.y,up.z)}
  for(const item of tasks)if(t>=item.at)item.at=t+item.fn(t+.003)
  if(step){
   side*=-1
   const q=rnd(.88,1.09)+side*.04,at=t+.003
   hiss(dry,.41,148*q,1.15,at,.24)
   tone(dry,105*q,.052,at,.12,52*q)
   hiss(dry,.125,550*q,.67,at+.034,.15)
   hiss(dry,.048,1350*q,.6,at+.06,.16)
   if(p.y<1.81){
    hiss(dry,.044,3200,.84,at+.015,.17)
    for(let i=0;i<5;i++)tone(dry,rnd(630,1520),rnd(.002,.01),at+rnd(.016,.093),.038,rnd(1550,2700))
   }
  }
 }
 return update
}
