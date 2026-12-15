import {details} from './details'
import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {materials} from './materials'
import {facades} from './facades'
import {shops} from './shops'
import {audio} from './sound'
import {post} from './post'
import {district} from './district'
const renderer=new T.WebGLRenderer({powerPreference:'high-performance'}),scene=new T.Scene(),cam=new T.PerspectiveCamera(76,1,.038,76)
document.body.append(renderer.domElement)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
scene.fog=new T.FogExp2(0x526973,.031)
scene.background=new T.Color(2.7,3.6,4.1)
// Linear HDR sky with a narrow luminous opening and warm shop lobes.
const env=new Float32Array(256*128*4)
for(let j=0;j<128;j++)for(let i=0;i<256;i++){
 let v=j/128,u=i/256,s=14*Math.pow(v,22)+.055,w=4*Math.exp(-((v-.46)**2*440+(u-.22)**2*250))
 env.set([s*.62+w,s*.87+w*.45,s+w*.15,1],4*(256*j+i))
}
let hdr=new T.DataTexture(env,256,128,T.RGBAFormat,T.FloatType);hdr.mapping=T.EquirectangularReflectionMapping;hdr.needsUpdate=true
scene.environment=hdr;scene.environmentIntensity=.088
const sun=new T.DirectionalLight(0xb1ddff,1.75);sun.position.set(1.5,36,-1.9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-8,top:8,near:.2,far:39});sun.shadow.normalBias=.018;sun.shadow.bias=-.00012;scene.add(sun,new T.HemisphereLight(0x97becf,0x8b7661,.34))
let seed=12345;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const M=materials(T),meters=new Set(Object.values(M)),cache=new Map(),batches=new Map(),callbacks=[],walls=[],sources=[]
function mat(m){if(m?.isMaterial)return m;if(typeof m==='string'&&M[m])return M[m];if(!cache.has(m))cache.set(m,new T.MeshStandardMaterial({color:m,roughness:.67}));return cache.get(m)}
function glow(c,k=1){let id='g'+c+'_'+k;if(!cache.has(id))cache.set(id,new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)}));return cache.get(id)}
const unit=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,8),rods={},obj=new T.Object3D(),up=new T.Vector3(0,1,0)
function add(g,m,x,y,z,w,h,d){
 m=mat(m);obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.updateMatrix()
 let region=y>10?2:y>4?1:z>6?3:z< -6?4:0
 let key=[g.id,m.id,region].join()
 if(!batches.has(key))batches.set(key,{g,m,region,list:[]})
 batches.get(key).list.push(obj.matrix.clone())
}
function box(x,y,z,w,h,d,m,rx=0,ry=0,rz=0){obj.rotation.set(rx,ry,rz);add(unit,m,x,y,z,w,h,d)}
function rod(x,y,z,X,Y,Z,r,m,n=8){let v=new T.Vector3(X-x,Y-y,Z-z),h=v.length();if(!h)return;obj.quaternion.setFromUnitVectors(up,v.normalize());add(rods[n]??=new T.CylinderGeometry(1,1,1,n),m,(x+X)/2,(y+Y)/2,(z+Z)/2,r,h,r)}
function ball(x,y,z,w,h,d,m){obj.rotation.set(0,0,0);add(sphere,m,x,y,z,w,h,d)}
function solid(x,y,z,w,h,d){walls.push([x-w/2,x+w/2,z-d/2,z+d/2,y-h/2,y+h/2])}
function light(x,y,z,c,i,d){let s={position:new T.Vector3(x,y,z),color:new T.Color(c),intensity:i,distance:d};sources.push(s);return s}
let a={T,scene,box,rod,ball,mat,glow,solid,light,rnd,animate:f=>callbacks.push(f)}
district(a);shops(a);facades(a);air(a);details(a)
let lamps=Array.from({length:7},()=>{let l=new T.PointLight();scene.add(l);return l})
// Diffuse probe volume. Scatter attenuated local irradiance through six neighboring cells.
const nx=24,ny=28,nz=72,N=nx*ny*nz,field=new Float32Array(N*4),tmp=field.slice()
for(let k=0;k<N;k++){
 let p=new T.Vector3((k%nx)*.5-5.75,(Math.floor(k/nx)%ny)*.5-.75,Math.floor(k/(nx*ny))*.5-15.75)
 for(let l of sources){let d=p.distanceTo(l.position);if(d>l.distance)continue
 let e=.49*l.intensity*(1-d/l.distance)**2/(1+d*d)
 field[4*k]+=e*l.color.r;field[4*k+1]+=e*l.color.g;field[4*k+2]+=e*l.color.b}
}
for(let j=0;j<5;j++){tmp.set(field);for(let k=nx*ny;k<N-nx*ny;k++)for(let c=k*4;c<k*4+3;c++)field[c]=.46*tmp[c]+.09*(tmp[c-4]+tmp[c+4]+tmp[c-4*nx]+tmp[c+4*nx]+tmp[c-4*nx*ny]+tmp[c+4*nx*ny])}
const probes=new T.Data3DTexture(Uint16Array.from(field,x=>T.DataUtils.toHalfFloat(x)),nx,ny,nz);probes.type=T.HalfFloatType;probes.minFilter=probes.magFilter=T.LinearFilter;probes.needsUpdate=true
const mirror=new Reflector(new T.PlaneGeometry(14,38),{textureWidth:640,textureHeight:384,multisample:0});mirror.rotation.x=-Math.PI/2;mirror.material.colorWrite=mirror.material.depthWrite=false;mirror.renderOrder=-100;scene.add(mirror)
const floorMeshes=[],high=[]
for(let {g,m,list,region} of batches.values()){
 let mesh=new T.InstancedMesh(g,m,list.length);list.forEach((v,i)=>mesh.setMatrixAt(i,v));scene.add(mesh)
 mesh.castShadow=m!==M.floor&&!m.transparent;mesh.receiveShadow=true
 if(region===2)high.push(mesh)
 if(m===M.floor)floorMeshes.push(mesh)
 if(!m.isMeshStandardMaterial)continue
 let metric=meters.has(m),floor=m===M.floor
 m.customProgramCacheKey=()=>''+metric+floor
 m.onBeforeCompile=s=>{
 s.uniforms.bounce={value:probes}
 s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec4 local=vec4(position,1.);
 #ifdef USE_INSTANCING
 local=instanceMatrix*local;
 #endif
 wp=(modelMatrix*local).xyz;`)
 if(metric)s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
 #ifdef USE_INSTANCING
 vec3 sz=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 vec2 uvM=uv*(abs(normal.y)>.99?sz.xz:abs(normal.x)>.99?sz.zy:sz.xy)+fract(instanceMatrix[3].xz*vec2(.713,.319));
 vMapUv=(mapTransform*vec3(uvM,1.)).xy;
 #ifdef USE_ROUGHNESSMAP
 vRoughnessMapUv=(roughnessMapTransform*vec3(uvM,1.)).xy;
 #endif
 #ifdef USE_BUMPMAP
 vBumpMapUv=(bumpMapTransform*vec3(uvM,1.)).xy;
 #endif
 #endif`)
 s.fragmentShader='varying vec3 wp;uniform highp sampler3D bounce;\n'+s.fragmentShader.replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
 irradiance+=texture(bounce,(wp+vec3(6.,1.,16.))/vec3(12.,14.,36.)).rgb;`)
 if(floor){
 s.uniforms.refTex=mirror.material.uniforms.tDiffuse;s.uniforms.refMat=mirror.material.uniforms.textureMatrix
 s.fragmentShader='uniform sampler2D refTex;uniform mat4 refMat;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`vec4 q=refMat*vec4(wp.x,-wp.z,0.,1.);
 vec2 st=q.xy/q.w;vec3 wn=inverseTransformDirection(normal,viewMatrix);
 float wet=1.-smoothstep(.04,.78,roughnessFactor);
 st+=wn.xz*.041;
 vec3 refl=texture2D(refTex,st).rgb;
 float f=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
 outgoingLight=mix(outgoingLight,refl,wet*(.12+.58*f)+.035*f);
 #include <opaque_fragment>`)
 }
 }
}
batches.clear()
const reflect=mirror.onBeforeRender;mirror.onBeforeRender=function(...args){floorMeshes.forEach(m=>m.visible=false);reflect.apply(this,args);floorMeshes.forEach(m=>m.visible=true)}
import {air} from './air'
const canvas=renderer.domElement,keys=new Set(),pos=new T.Vector3(0,0,15.25),draw=post(renderer,cam,scene)
let yaw=0,pitch=.018,sound,vy=0,walk=0,sway=0,last=performance.now(),t=0,previous=0,drag=false
cam.rotation.order='YXZ'
canvas.onclick=()=>{sound??=audio();if(!document.pointerLockElement)canvas.requestPointerLock()?.catch(()=>{})}
canvas.onmousedown=()=>drag=true;onmouseup=()=>drag=false
onmousemove=e=>{if(document.pointerLockElement||drag){yaw-=e.movementX*.0021;pitch=T.MathUtils.clamp(pitch-e.movementY*.0021,-1.53,1.55)}}
onkeydown=e=>keys.add(e.code);onkeyup=e=>keys.delete(e.code);onblur=()=>keys.clear()
document.onpointerlockchange=()=>keys.clear()
const down=(...v)=>+v.some(k=>keys.has(k))
function move(dx,dz,dt){
 const r=.205,near=walls.filter(([a,b,c,d])=>pos.x>a-.55&&pos.x<b+.55&&pos.z>c-.55&&pos.z<d+.55)
 function touches(x,z,[a,b,c,d]){return Math.max(a-x,0,x-b)**2+Math.max(c-z,0,z-d)**2<r*r}
 for(let [x,z] of [[dx,0],[0,dz]]){
 let X=pos.x+x,Z=pos.z+z
 if(!near.some(w=>w[4]<pos.y+1.81&&w[5]>pos.y+.205&&touches(X,Z,w))){pos.x=X;pos.z=Z}
 }
 let floor=0
 for(let w of near)if(w[5]<=pos.y+.205&&touches(pos.x,pos.z,w))floor=Math.max(floor,w[5])
 vy-=dt*9.81;pos.y+=vy*dt;if(pos.y<=floor){pos.y=floor;vy=0}
}
let eye=1.65
function frame(now){
 let dt=Math.min(.08,(now-last)/1000);last=now;t+=dt
 let f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),ds=dt*(down('ShiftLeft','ShiftRight')?2.75:1.52)/Math.max(1,Math.hypot(f,x))
 let X=pos.x,Z=pos.z,n=Math.ceil(ds/.028)||1
 for(let j=0;j<n;j++)move((x*Math.cos(yaw)-f*Math.sin(yaw))*ds/n,(-f*Math.cos(yaw)-x*Math.sin(yaw))*ds/n,dt/n)
 let travel=Math.hypot(X-pos.x,Z-pos.z);walk+=travel*4.7;sway+=((travel>.001?1:0)-sway)*Math.min(1,10*dt)
 eye+=(pos.y+1.65-eye)*(1-Math.exp(-dt*16))
 cam.position.set(pos.x+.017*Math.sin(walk)*sway,eye+.023*Math.sin(walk*2)*sway,pos.z)
 cam.rotation.set(pitch+.002*sway*Math.cos(walk*2),yaw,.006*sway*Math.sin(walk));cam.updateMatrixWorld()
 let step=Math.floor(walk/Math.PI);sound?.(cam,step!==previous,dt);previous=step
 callbacks.forEach(fn=>fn(t,dt))
 sources.sort((a,b)=>a.position.distanceToSquared(cam.position)-b.position.distanceToSquared(cam.position))
 lamps.forEach((l,i)=>{let s=sources[i];l.position.copy(s.position);l.color.copy(s.color);l.intensity=s.intensity;l.distance=s.distance})
 high.forEach(m=>m.visible=Math.abs(pos.z)<7.5||pitch>.36||renderer.shadowMap.needsUpdate)
 mirror.visible=pitch<.73
 draw(t,dt);document.querySelector('div')?.remove();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
