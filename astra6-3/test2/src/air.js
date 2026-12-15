// Low-frequency vapour, drifting dust and gravity-driven leaks.
export function air(a){
  const {T,scene,rnd:R,animate,rod}=a;
  const cv=document.createElement('canvas');cv.width=cv.height=128;
  const ctx=cv.getContext('2d'),img=ctx.createImageData(128,128);
  const noise=new Float32Array(128*128).map(()=>R());
  const N=(i,j)=>noise[(i&127)+128*(j&127)];
  function sample(x,y){
    const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
    return (N(i,j)*(1-u)+N(i+1,j)*u)*(1-v)+(N(i,j+1)*(1-u)+N(i+1,j+1)*u)*v
  }
  for(let i=0;i<16384;i++){
    const x=i%128,y=i>>7,t=Math.max(0,1-Math.hypot(x-64,y-64)/63);
    let f=0;for(let k=2;k<=32;k*=2)f+=sample(x/k,y/k)*Math.sqrt(k)*.077;
    img.data.set([255,255,255,Math.min(255,Math.max(0,(f-.18)*t*t*466))],i*4)
  }
  ctx.putImageData(img,0,0);
  const vapor=new T.CanvasTexture(cv);
  for(const [x,y,z] of [[1.38,1.24,11.64],[-1.38,1.24,-7.49]]){
    for(let i=0;i<13;i++){
      const m=new T.SpriteMaterial({map:vapor,color:0xfff6de,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false});
      const s=new T.Sprite(m);scene.add(s);
      const start=R(),speed=.37+R()*.21,phase=R()*6.28;
      animate(t=>{
        const u=(start+t*speed)%1,w=.14+u*.78;
        s.position.set(x-Math.sign(x)*u*.3+Math.sin(phase+2.3*t)*(.04+u*.13),y+.035+u*1.25,z+Math.cos(phase+t*2)*(.07+u*.13));
        s.scale.set(w,w*1.29,1);m.rotation=phase+Math.sin(t*1.5+phase)*.84;m.opacity=.135*Math.sin(Math.PI*u)**.72;
      });
    }
  }
  rod(.6,2.66,8,.6,2.29,8,.037,'steel');
  rod(.6,2.66,8,.6,2.66,9,.038,'rust');
  rod(.6,2.34,8,.6,2.29,8,.047,'rust');
  // Run along the central bay, away from the eastern stair treads.
  rod(1,3.44,-3.04,1,3.44,-2,.042,'steel');
  rod(1,2.88,-3.04,1,3.44,-3.04,.054,'rust');
  rod(1,3.44,-2,1,3.3,-2,.043,'rust');
  rod(1,3.35,-2,1,3.3,-2,.058,'steel');
  for(const [x,h,z] of [[.6,2.29,8],[1,3.3,-2]]){
    const drop=new T.Mesh(new T.SphereGeometry(1,7,6),new T.MeshBasicMaterial({color:0xbce3ed,transparent:true,opacity:.68,depthWrite:false}));
    scene.add(drop);
    const rings=[0,1,2].map(()=>{
      const ring=new T.Mesh(new T.RingGeometry(.957,1,38),new T.MeshBasicMaterial({color:0xc6e5ec,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));
      ring.rotation.x=-Math.PI/2;ring.position.set(x,.012,z);scene.add(ring);return ring
    });
    let start=R()*1.1,sounded=false;const duration=Math.sqrt(2*h/9.81);
    animate(t=>{
      if(t-start>duration+.98){start=t+.18+R()*2.4;sounded=false;}
      const age=t-start,fall=Math.max(0,age),u=fall/duration;
      if(u>=1&&!sounded){
        sounded=true;
        window.dispatchEvent(new CustomEvent('kw-drop',{detail:z===8?0:1}));
      }
      drop.visible=u<1;drop.position.set(x,h-.006-4.905*fall*fall,z);
      const size=.002+.005*Math.min(1,Math.max(0,age+.8)*1.25);
      drop.scale.set(size,size*(1.27+4.3*u),size);
      rings.forEach((m,i)=>{
        const r=age-duration-i*.118;m.visible=r>=0&&r<.77;
        if(m.visible){m.scale.setScalar(.014+.30*r**.77);m.material.opacity=.32*(1-r/.77)**2*(1-i*.18)}
      });
    });
  }
  const dustGeometry=new T.BufferGeometry(),positions=new Float32Array(450*3),seeds=positions.map(()=>R());
  dustGeometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
  const dust=new T.Points(dustGeometry,new T.PointsMaterial({color:0xc4d8ce,size:.009,transparent:true,opacity:.235,depthWrite:false,blending:T.AdditiveBlending}));
  dust.frustumCulled=false;scene.add(dust);
  animate(t=>{
    for(let k=0;k<positions.length;k+=3){
      const z=seeds[k+2]*30-13;
      positions[k]=(seeds[k]-.5)*(Math.abs(z)<6?6:2.2)+Math.sin(t*.33+k)*.15;
      positions[k+1]=((seeds[k+1]+t*.006)%1)*(Math.abs(z)<6?10:2.65);
      positions[k+2]=z+.11*Math.sin(t*.44+k);
    }
    dustGeometry.attributes.position.needsUpdate=true
  });
  // View-angle falloff across a softly bounded shaft of scattered skylight.
  for(const [x,z,r,power] of [[.24,.7,1.38,.043],[-.79,-1.64,.49,.029],[.67,1.98,.35,.024]]){
    const material=new T.ShaderMaterial({
      transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.BackSide,
      uniforms:{power:{value:power}},
      vertexShader:`varying vec3 norm,eye;varying float height;
        void main(){vec4 v=modelViewMatrix*vec4(position,1.);eye=v.xyz;norm=normalMatrix*normal;height=uv.y;gl_Position=projectionMatrix*v;}`,
      fragmentShader:`varying vec3 norm,eye;varying float height;uniform float power;
        void main(){float f=abs(dot(normalize(norm),normalize(eye)));
          float a=power*pow(f,3.)*smoothstep(0.,.35,height)*(1.-smoothstep(.72,1.,height))*smoothstep(0.,1.8,length(eye));
          gl_FragColor=vec4(.62,.84,1.,a);}`
    });
    const mesh=new T.Mesh(new T.CylinderGeometry(r*.58,r,18,28,1,true),material);
    mesh.position.set(x,9.1,z);mesh.rotation.z=-.061;mesh.rotation.x=-.076;scene.add(mesh)
  }
}
