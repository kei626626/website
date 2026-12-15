import * as T from 'three'
export function post(r,camera,scene){
 let rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1),generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2)),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 let e1=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType}),e2=e1.clone()
 const u={frame:{value:rt.texture},depth:{value:rt.depthTexture},px:{value:new T.Vector2()},time:{value:0},ev:{value:e1.texture},rate:{value:1},lod:{value:8}}
 function shader(code){return new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v; uniform sampler2D frame,depth,ev;uniform vec2 px;uniform float time,rate,lod;
 float D(vec2 p){return .038/(1.-texture2D(depth,p).r*.9995);}
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 `+code})}
 const adapt=shader(`void main(){float lum=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++){
 vec3 col=textureLod(frame,vec2(float(i)+.5,float(j)+.5)*.25,lod).rgb;
 lum+=log(.012+dot(col,vec3(.22,.7,.08)))/16.;}
 float target=clamp(.157/exp(lum),.46,2.86);gl_FragColor=vec4(mix(texture2D(ev,v).r,target,rate));}`)
 const final=shader(`void main(){
 vec2 p=v-.5;float R=dot(p,p);vec2 q=.5+p*(.978+.045*R);float z=D(q);
 float h=hash(gl_FragCoord.xy);float ao=0.;
 for(int i=0;i<8;i++){
 float a=float(i)*2.4+h*6.28;vec2 off=vec2(cos(a),sin(a))*px*clamp(73./z,3.,52.)*(float(i)+1.)/8.;
 float d=z-D(q+off);float opposite=z-D(q-off);
 ao+=smoothstep(.006,.065,d)*smoothstep(.0,.06,d+opposite)*(1.-smoothstep(.09,.56,d));}
 vec3 col=texture2D(frame,q).rgb*(1.-.077*ao);
 vec3 halo=textureLod(frame,q,4.).rgb*.046+textureLod(frame,q,6.).rgb*.025;
 col+=max(halo-.017,0.);col*=texture2D(ev,vec2(.5)).r*(1.-R*.67);
 col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
 col=pow(max(col,vec3(0.)),vec3(.455));
 col=mix(col,vec3(dot(col,vec3(.23,.7,.07))),.095);
 gl_FragColor=vec4(col+vec3(.005,.009,.013)+.028*(hash(gl_FragCoord.xy+fract(time)*391.)-.5),1.);
 }`)
 function resize(){let k=Math.min(devicePixelRatio,Math.sqrt(1820000/(innerWidth*innerHeight))),w=Math.round(innerWidth*k),h=Math.round(innerHeight*k);r.setSize(w,h,false);r.domElement.style.cssText='width:100vw;height:100vh';rt.setSize(w,h);u.px.value.set(1/w,1/h);u.lod.value=Math.log2(Math.min(w,h))-2;camera.aspect=w/h;camera.updateProjectionMatrix()}
 resize();addEventListener('resize',resize)
 return(t,dt)=>{r.setRenderTarget(rt);r.render(scene,camera);u.time.value=t;quad.material=adapt;r.setRenderTarget(e2);r.render(quad,ortho);[e1,e2]=[e2,e1];u.ev.value=e1.texture;u.rate.value=1-Math.exp(-dt*1.85);quad.material=final;r.setRenderTarget(null);r.render(quad,ortho)}
}
