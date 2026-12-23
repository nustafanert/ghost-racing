// 3B sahne. Kendi oyun kurali yoktur: her sey devreden okunan R degerleriyle (tur, ibre, hedef, skor, durum) hareket eder.
function sahneKur(T,canvas,ayar){
  const dar=Math.min(screen.width,screen.height)<600,buyuk=!dar;
  const r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.info.autoReset=false;
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.25,14000),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
  const gok=gokyuzuKur(T,r,buyuk),W=dunyaKur(T,r,gok,{buyuk}),U=W.U,yol=W.yol;sc.add(gok.dome,W.D);U.hedef.value.set(ayar.hedef);
  // ortam isigi: gokyuzu + daglar, on bir ara adim
  const pm=new T.PMREMGenerator(r),ortam=[];const isikAyari=t=>{gok.ayarla(t);const k=gok.renk;U.gunY.value.copy(gok.sun);U.gunR.value.copy(k.sun).multiplyScalar(k.sunI*.50);U.ufuk.value.copy(k.hor).lerp(k.haze,.35);U.pus.value.copy(k.haze).multiplyScalar(.92);U.gece.value=t;};
  {const e=new T.Scene();e.add(gok.dome,W.dag);const y=W.dag.position.clone();W.dag.position.set(0,0,0);for(let i=0;i<=10;i++){isikAyari(i/10);const d=gok.mat.uniforms.disc.value;gok.mat.uniforms.disc.value=0;ortam.push(pm.fromScene(e,0,.1,12000,{size:buyuk?256:128}).texture);gok.mat.uniforms.disc.value=d;}W.dag.position.copy(y);sc.add(gok.dome);W.D.add(W.dag);}
  const gun=new T.DirectionalLight(0xffffff,3);gun.castShadow=true;gun.shadow.mapSize.set(buyuk?2048:1024,buyuk?2048:1024);Object.assign(gun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:140});gun.shadow.normalBias=.035;gun.shadow.bias=-.0004;gun.shadow.radius=3;sc.add(gun,gun.target);
  // ---- oyuncu ----
  const A=arabaKur(T),M=malzemeler(T),oy=oyuncuArabasi(T,A,M);sc.add(oy.g);
  const golge=tuval(T,128,256,(c,w,h)=>{c.filter='blur(11px)';c.fillStyle='#000';c.fillRect(24,30,w-48,h-60);}),alt=new T.Mesh(new T.PlaneGeometry(2.75,5.7),new T.MeshBasicMaterial({map:golge,transparent:true,depthWrite:false,opacity:.88}));alt.rotation.x=-Math.PI/2;alt.position.y=.022;alt.renderOrder=-3;oy.g.add(alt);
  const bulanik=tuval(T,256,256,c=>{for(let i=0;i<128;i++){const q=i/128,g=q<.13?70:q<.72?46+26*Math.sin(q*34)*(1-q):96;c.strokeStyle=`rgb(${g},${g},${g+4})`;c.lineWidth=1.6;c.beginPath();c.arc(128,128,i,0,7);c.stroke();}}),bm=new T.MeshStandardMaterial({map:bulanik,metalness:.8,roughness:.35,transparent:true,opacity:0});
  oy.teker.forEach(t=>{const i=t.on?0:1,d=new T.Mesh(new T.CircleGeometry(A.RT[i]*.70,40),bm);d.rotation.y=Math.PI/2;d.position.x=(i?.335:.27)*.5*.90;t.g.add(d);});
  const alevM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{g:{value:0},z:U.zaman},vertexShader:'varying vec2 u;uniform float g,z;void main(){u=uv;vec3 p=position;p.xy*=1.+.25*sin(p.z*9.-z*60.);p.z*=.25+g;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader:'varying vec2 u;uniform float g;void main(){float k=clamp(u.y,0.,1.);vec3 c=mix(vec3(1.,.22,.03),vec3(.35,.55,1.6),smoothstep(.55,1.,k));c=mix(c,vec3(1.6,1.3,.9),smoothstep(.72,.95,k)*.8);gl_FragColor=vec4(c*g*3.4*pow(k,1.3),1.);}'});
  {const g=new T.ConeGeometry(.085,1.9,18,10,true);g.rotateX(Math.PI/2);g.translate(0,0,.95);for(const x of [-.17,.17]){const m=new T.Mesh(g,alevM);m.position.set(x,.375,2.37);oy.govde.add(m);}}
  // kanadin arkasinda dort vites isigi: n0..n3 ibre, w0..w3 hedef
  const vites=[0,1,2,3].map(j=>{const m=new T.Mesh(new T.RoundedBoxGeometry(.23,.045,.02,2,.009),new T.MeshBasicMaterial());m.position.set((j-1.5)*.27,1.245,2.20);oy.govde.add(m);return m.material.color;});
  const alevI=new T.PointLight(0xff8a3a,0,14,2);alevI.position.set(0,.6,3.2);oy.g.add(alevI);
  const far=new T.SpotLight(0xe8f0ff,0,85,.42,.75,1.3);far.position.set(0,.75,-2.2);far.target.position.set(0,-.5,-26);oy.g.add(far,far.target);
  // ---- hayalet: ayni govde, isik gecirgen tayf; icinde carsafli surucu ----
  const hz={g:new T.Group(),a:0,fark:0,yan:0,bas:-1e9,baki:0},tay=T.UniformsUtils.merge([{par:{value:0},a:{value:0},z:{value:0},hiz:{value:0},gece:{value:0}}]);tay.z=U.zaman;tay.gece=U.gece;
  const tayf=(ek,al)=>new T.ShaderMaterial({transparent:true,depthWrite:false,depthFunc:T.LessEqualDepth,uniforms:tay,vertexShader:`varying vec3 n,v,o;uniform float z,hiz;${ek}void main(){vec3 p=position,q=normal;o=position;${ek?'p=kumas(p);':''}vec4 m=modelViewMatrix*vec4(p,1.);n=normalMatrix*q;v=-m.xyz;gl_Position=projectionMatrix*m;}`,
    fragmentShader:`varying vec3 n,v,o;uniform float a,z,hiz,gece,par;${GUR}void main(){vec3 N=normalize(n);float f=clamp(1.-abs(dot(N,normalize(v))),0.,1.);float k=ft(vec2(o.x*2.+o.y*3.,o.z*1.6-z*2.2),64.,4),t=ft(vec2(o.y*5.+z*.7,o.z*.9-z*3.4),64.,5);
      float er=smoothstep(.1,.75,(o.z+2.3)/4.6+(t-.5)*1.1)*(.25+.6*hiz);vec3 c=mix(vec3(.02,.13,.75),vec3(.12,.62,1.7),k);c=mix(c,vec3(.85,1.25,1.9),pow(f,1.6));c*=mix(.95,1.55,gece)*(1.+par*.9);float al=${al};al*=1.-er*.62;c+=vec3(.3,.7,1.5)*pow(f,3.5)*.9;gl_FragColor=vec4(c,clamp(al*a,0.,1.));}`});
  const temiz=g=>{const q=(g.index?g.toNonIndexed():g.clone());q.deleteAttribute('uv');return q;},hG=T.mergeGeometries(['boya','karbon','siyah','cam','krom'].map(k=>temiz(A.G[k]))),on=new T.MeshBasicMaterial({colorWrite:false}),tm=tayf('','.40+.62*pow(f,1.25)+.16*k');
  const cift=(g,p)=>{const x=new T.Mesh(g,on),y=new T.Mesh(g,tm);x.renderOrder=20;y.renderOrder=21;p.add(x,y);};const hb=new T.Group();hz.g.add(hb);cift(hG,hb);
  hz.teker=A.yer.flatMap(([l,x,i])=>[1,-1].map(s=>{const t=new T.Group();t.position.set(s*x,A.RT[i],-l);t.scale.x=s;const d=new T.Group();cift(T.mergeGeometries([temiz(A.teker[i].lastik),temiz(A.teker[i].jant)]),d);t.add(d);hz.g.add(t);return d;}));
  {const m=new T.MeshBasicMaterial({color:new T.Color(1.2,2.6,5),transparent:true}),b=new T.Mesh(A.G.kirmizi,m),e=new T.Mesh(A.G.beyaz,m);b.renderOrder=e.renderOrder=22;hb.add(b,e);hz.isik=m;}
  {const pr=[];for(let i=0;i<=30;i++){const q=i/30,y=1-q;pr.push(new T.Vector2(y>.62?.30*Math.sqrt(Math.max(0,1-Math.pow((y-.62)/.38,2))):.30+.17*Math.pow((.62-y)/.62,1.4),y*1.18));}const g=new T.LatheGeometry(pr.reverse(),48);g.computeVertexNormals();
   const m=tayf('vec3 kumas(vec3 p){float d=1.-smoothstep(.0,.75,p.y);float th=atan(p.x,p.z);float w=sin(th*7.+p.y*3.)*.055*d+sin(th*3.+z*3.)*.03*d;p.xz*=1.+w*2.4;p.z+=d*(.22+hiz*.75)*(1.+.25*sin(z*6.+p.y*4.));p.x+=sin(z*4.5+p.y*5.)*.05*d;return p;}','.52+.50*pow(f,1.2)');const s=new T.Group(),x=new T.Mesh(g,m);x.renderOrder=24;s.add(x);const ko=new T.MeshBasicMaterial({color:0x020618,transparent:true});for(const [ex,ey,sx,sy] of [[-.10,.80,.052,.080],[.10,.80,.052,.080],[0,.60,.045,.055]]){const e=new T.Mesh(new T.SphereGeometry(1,20,14),ko);e.scale.set(sx,sy,.03);e.position.set(ex,ey,-.285+(ey<.7?.0:.012));e.renderOrder=25;s.add(e);}s.position.set(0,.72,.10);hz.surucu=s;hz.goz=ko;hz.g.add(s);}
  // pesinden suzulen tul seritler
  {const g=new T.PlaneGeometry(1,1,3,40);g.rotateX(-Math.PI/2);g.translate(0,0,.5);const L=9,m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:tay,vertexShader:`varying vec2 u;varying float q;uniform float z,hiz;void main(){u=vec2(position.x+.5,position.z);float i=float(gl_InstanceID);q=i;float b=.8+hiz*(5.5+2.*sin(i*2.4)),k=u.y;vec3 p=vec3((i-4.)*.21+position.x*.20*(1.-k*.6),.72+.16*sin(i*1.9),2.15+k*b);p.y+=k*(.35*sin(z*5.+i*1.7-k*6.)+.25);p.x+=k*.35*sin(z*3.6+i*2.3-k*5.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:'varying vec2 u;varying float q;uniform float a,z,hiz,gece,par;void main(){float k=(1.+par*2.)*pow(max(0.,1.-u.y),1.7)*smoothstep(0.,.08,u.y)*max(0.,sin(u.x*3.1416));gl_FragColor=vec4(vec3(.16,.52,1.5)*k*a*(.25+.6*hiz)*mix(.7,1.2,gece),1.);}'});const t=new T.InstancedMesh(g,m,L);for(let i=0;i<L;i++)t.setMatrixAt(i,new T.Matrix4());t.frustumCulled=false;t.renderOrder=23;hz.g.add(t);}
  hz.g.visible=false;sc.add(hz.g);
  // ---- parcaciklar: sprey, duman, kivilcim, konfeti, havai fisek ----
  const NP=buyuk?1500:700,P={p:new Float32Array(NP*3),v:new Float32Array(NP*3),d:new Float32Array(NP*4),c:new Float32Array(NP*3),l:new Float32Array(NP),m:new Float32Array(NP),k:new Uint8Array(NP),s:new Float32Array(NP*2),i:0};
  const pg=new T.InstancedBufferGeometry();{const q=new T.PlaneGeometry(1,1);pg.index=q.index;pg.attributes.position=q.attributes.position;pg.attributes.uv=q.attributes.uv;pg.setAttribute('ip',new T.InstancedBufferAttribute(P.p,3).setUsage(T.DynamicDrawUsage));pg.setAttribute('id',new T.InstancedBufferAttribute(P.d,4).setUsage(T.DynamicDrawUsage));pg.setAttribute('ic',new T.InstancedBufferAttribute(P.c,3).setUsage(T.DynamicDrawUsage));}
  const pM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{pus:U.pus,gunR:U.gunR,gunY:U.gunY},
    vertexShader:'attribute vec3 ip,ic;attribute vec4 id;varying vec2 u;varying vec3 c,w;varying vec4 d;void main(){u=uv*2.-1.;c=ic;d=id;w=ip;float s=sin(id.z),k=cos(id.z);vec2 q=position.xy;if(id.w>2.5&&id.w<3.5)q.y*=.45*abs(cos(id.z*2.3));q=mat2(k,s,-s,k)*q*id.x;vec4 m=viewMatrix*vec4(ip,1.);m.xy+=q;gl_Position=projectionMatrix*m;if(id.y<=.001)gl_Position=vec4(2.,2.,2.,1.);}',
    fragmentShader:`varying vec2 u;varying vec3 c,w;varying vec4 d;uniform vec3 pus,gunR,gunY;${GUR}void main(){float rr=dot(u,u);if(d.w>2.5&&d.w<3.5){gl_FragColor=vec4(c*d.y*(pus*.6+gunR*.35),d.y);return;}if(rr>1.)discard;
      if(d.w>3.5){float g=exp(-rr*5.);gl_FragColor=vec4(c*g*d.y,0.);return;}float n=ft(u*1.8+d.z*9.,64.,4);float a=pow(1.-rr,1.6)*smoothstep(.12,.75,n+.25*(1.-rr))*d.y;float mu=max(dot(normalize(w-cameraPosition),gunY),0.);vec3 k=d.w<1.5?pus*1.02+gunR*(.10+.55*pow(mu,5.)):c*(pus+gunR*.2);gl_FragColor=vec4(k*a,a);}`});
  const pMesh=new T.Mesh(pg,pM);pMesh.frustumCulled=false;pMesh.renderOrder=30;sc.add(pMesh);
  const at=(k,p,v,l,s0,s1,al,c)=>{const i=P.i=(P.i+1)%NP;P.p.set(p,i*3);P.v.set(v,i*3);P.l[i]=P.m[i]=l;P.k[i]=k;P.s[i*2]=s0;P.s[i*2+1]=s1;P.d[i*4+1]=al;P.d[i*4+2]=Math.random()*6.28;P.d[i*4+3]=k;P.c.set(c||[1,1,1],i*3);P['a'+i]=al;},rn=(a=1)=>(Math.random()-.5)*2*a;
  const parcacik=()=>{for(let i=0;i<NP;i++){if(P.l[i]<=0){P.d[i*4+1]=0;continue;}const j=i*3,k=P.k[i],q=1-P.l[i]/P.m[i];P.l[i]--;P.p[j]+=P.v[j];P.p[j+1]+=P.v[j+1];P.p[j+2]+=P.v[j+2];const f=k===3?.965:k===5?.955:k===4?.96:.93;P.v[j]*=f;P.v[j+1]=P.v[j+1]*f-(k===3?.0035:k===5?.0032:k===1?.0016:0);P.v[j+2]*=f;if(P.p[j+1]<.05){P.p[j+1]=.05;P.v[j+1]=0;}P.d[i*4]=lerp(P.s[i*2],P.s[i*2+1],Math.pow(q,.6));P.d[i*4+1]=P['a'+i]*(k===3?Math.min(1,(1-q)*4):k>3?Math.pow(1-q,.8)*(k===5&&Math.random()<.25?.35:1):Math.min(1,q*7)*(1-q));if(k===3)P.d[i*4+2]+=.13;}
    for(const n of ['ip','id','ic'])pg.attributes[n].needsUpdate=true;};
  // ruzgar cizgileri (hayaletin hava akimi)
  const ruz=(()=>{const g=new T.PlaneGeometry(1,1,1,24);g.rotateX(-Math.PI/2);const n=22,m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{z:U.zaman,g:{value:0},b:{value:10}},vertexShader:'varying vec2 u;varying float q;uniform float z,b;void main(){u=vec2(position.x+.5,position.z+.5);float i=float(gl_InstanceID);q=fract(sin(i*12.98)*43758.5);float th=i*2.4,k=u.y;vec3 p=vec3(cos(th)*(1.15+q*.5)+position.x*.035,.55+abs(sin(th))*(.85+q*.4),-b+k*(b+3.));p.x=p.x*mix(1.,1.12,k)+mix(-4.7,0.,smoothstep(0.,.75,k));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'varying vec2 u;varying float q;uniform float z,g;void main(){float k=fract(u.y*.9-z*1.5+q*5.);gl_FragColor=vec4(vec3(.35,.75,1.7)*pow(max(k,0.),5.)*smoothstep(1.,.92,k)*g*smoothstep(0.,.1,u.y)*smoothstep(1.,.8,u.y),1.);}'});const t=new T.InstancedMesh(g,m,n);for(let i=0;i<n;i++)t.setMatrixAt(i,new T.Matrix4());t.frustumCulled=false;t.renderOrder=26;t.visible=false;oy.g.add(t);return {t,m};})();
  // ---- ayna: su filminin gordugu goruntu ----
  const aynaT=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,samples:0}),aynaK=new T.PerspectiveCamera(),bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);U.ayna.value=aynaT.texture;
  const aynaGizle=[W.zemin,W.yolM,W.havuzM,alt];
  function ayna(){const e=cam.matrixWorld.elements;aynaK.position.set(cam.position.x,-cam.position.y,cam.position.z);aynaK.up.set(e[4],-e[5],e[6]);const b=V(-e[8],e[9],-e[10]);aynaK.lookAt(aynaK.position.clone().add(b));aynaK.updateMatrixWorld();aynaK.projectionMatrix.copy(cam.projectionMatrix);aynaK.projectionMatrixInverse.copy(cam.projectionMatrixInverse);U.aynaM.value.copy(bias).multiply(aynaK.projectionMatrix).multiply(aynaK.matrixWorldInverse);
    aynaGizle.forEach(m=>m.visible=false);const a=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.setRenderTarget(aynaT);r.clear();r.render(sc,aynaK);r.setRenderTarget(null);r.shadowMap.autoUpdate=a;aynaGizle.forEach(m=>m.visible=true);}
  // ---- son islem ----
  const comp=new T.EffectComposer(r,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4})),bloom=new T.UnrealBloomPass(new T.Vector2(4,4),.34,.72,1.05);comp.addPass(new T.RenderPass(sc,cam));comp.addPass(bloom);
  const son=new T.ShaderPass({uniforms:{tDiffuse:{value:null},m:{value:new T.Vector2(.5,.5)},hiz:{value:0},kar:{value:0},z:{value:0},oran:{value:1},poz:{value:1},kirmizi:{value:0},kapa:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform vec2 m;uniform float hiz,kar,z,oran,poz,kirmizi,kapa;
     vec3 aces(vec3 c){c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
     float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
     void main(){vec2 d=u-m;float q=length(d*vec2(oran,1.));float k=hiz*.052*smoothstep(.20,.95,q);vec3 c=vec3(0.);float j=h(u*917.+z);for(int i=0;i<9;i++){float t=(float(i)+j)/9.;c+=texture2D(tDiffuse,u-d*k*t).rgb;}c/=9.;
      c*=poz;c*=1.-.34*smoothstep(.45,1.15,length((u-.5)*vec2(min(oran,1.5),1.)));c=aces(c);c=mix(c,c*c*(3.-2.*c),.22);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.10);c=mix(c,vec3(l*1.1,l*.10,l*.06),kirmizi*.55);
      c=mix(12.92*c,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(h(u*1311.+z*1.7)-.5)*.018;gl_FragColor=vec4(c*(1.-kapa),1.);}`});comp.addPass(son);son.renderToScreen=true;
  // ---- durum ----
  const K={s:0,sp:0,sr:0,v:0,hs:0,dusk:0,flame:0,puff:0,shake:0,kapa:0,hal:'BEKLE',t0:0,gap:0,roll:0,pitch:0,az:2.4,R:7,h:1.5,la:0,lh:.7,fL:0,fov:42,ortA:-1,hizla:0,fx:0,fxT:-1,has:0,wn:0,now:0,rot:0,son:0};
  let gw=1,gh=1,oran=1,altB=0,kal=1,px=1;const O={},O2={},yer=V(),bak=V(),yer0=V(),bak0=V(),tmp=V();let fovS=45,fov0=45;
  const bolge=()=>{let t=clamp(Math.floor(K.s/DD),0,15),z=(t+(ayar.hedef[t]+.75)/4)*DD;if(z<K.s-6&&t<15){t++;z=(t+(ayar.hedef[t]+.75)/4)*DD;}return z;};
  const S={r,sc,cam,comp,aynaT,gun,K,U,W,oy,hz,A,
   boyut(w,h,d){gw=Math.max(2,w);gh=Math.max(2,h);px=d||px;const p=Math.min(px,buyuk?1.6:1.5)*kal;r.setPixelRatio(p);r.setSize(gw,gh,false);comp.setPixelRatio(p);comp.setSize(gw,gh);bloom.setSize(gw*p*.5,gh*p*.5);aynaT.setSize(Math.max(2,Math.round(gw*p*.62)),Math.max(2,Math.round(gh*p*.62)));oran=gw/gh;},
   alt(p){altB=S.altY=p;},altY:0,
   // golgelendiricileri beklemeden derle, sonra bir kare ciz
   async hazirla(){const g=[hz.g,ruz.t].map(o=>[o,o.visible]);g.forEach(q=>q[0].visible=true);sc.environment=ortam[0];cam.updateMatrixWorld();await r.compileAsync(sc,cam);S.ciz();g.forEach(q=>q[0].visible=q[1]);await new Promise(q=>setTimeout(q,0));S.ciz();},kalite(k){if(k!==undefined&&k!==kal){kal=k;S.boyut(gw,gh);}return kal;},
   sifirla(){Object.assign(K,{s:0,v:0,dusk:0,kapa:1,gap:0});hz.a=0;hz.fark=0;U.etki.value.set(0,0);},
   olay(e,a){if(e==='hit'){K.flame=1;K.shake=Math.max(K.shake,.5);K.fx=1;K.fxT=K.now;K.pitch=-.030;}
    if(e==='miss'){K.puff=1;K.shake=.8;K.fx=2;K.fxT=K.now;K.pitch=.035;}
    if(e==='turn'){K.fx=0;}
    if(e==='state'){const [f,t]=a;K.t0=K.now;K.fx=0;if(t==='ISIK1'||t==='ISIK2'){if(K.s>1||K.dusk>.05){K.s=K.v=0;K.dusk=0;K.kapa=1;}K.gap=0;hz.fark=0;}if(t==='HATALI'||t==='BEKLE'&&f==='ISIK1'){K.shake=1.4;K.puff=1;}if(f==='KAYIT'&&t==='HAZIR')hz.bas=K.now;}},
   // her saat tikinde bir kez
   adim(R,nd,frac,has){K.now++;const n=K.now;K.sp=K.s;K.fp=hz.fark;yer0.copy(yer);bak0.copy(bak);fov0=fovS;K.hal=R.st;K.has=has;const yar=R.run,bitti=R.st==='SONUC'||R.st==='HAZIR'&&K.s>10,dinlen=R.st==='HAZIR'||R.li||R.st==='HATALI'||R.st==='BEKLE';
    if(yar){let h=(R.t+(nd+frac)/4)*DD;
     // ibre basa donunce tur sayaci birkac tik sonra artar; bu arada araba geri sicramasin
     if(h<K.hs-DD*.5)h+=DD;K.hs=h=Math.max(h,K.hs);K.s+=K.v;
     // kalkis: ilk 64 metrede durustan hizlanir, 64. metrede ibreyle ayni yerde ve ayni hizdadir
     if(h<64){const x=h/64;h=64*x*x*(3-3*x+x*x);}const e=h-K.s;K.s+=.20*e;K.v=Math.max(0,K.v+.030*e);}else if(bitti){const d=(PIST_SON+58-K.s)*.030;K.v=Math.min(Math.max(K.v*.995,.02),Math.max(0,d));K.s+=K.v;}else K.v=0;if(!yar)K.hs=0;
    const hiz=clamp(K.v/1.5,0,1.15);K.hizla+=(hiz-K.hizla)*.10;
    K.dusk+=((yar&&R.t>7||R.st==='SONUC'?1:0)-K.dusk)*.02;K.flame*=.93;K.puff*=.95;K.shake*=.88;K.kapa*=.90;K.pitch*=.90;
    // skor farki -> araba araligi (yakinda acik, uzakta sikisan olcek)
    const fark=dinlen||!has?0:R.G-(R.L+(yar&&R.bit?.55:0)),mx=fark>0?15:5.5,hd=Math.sign(fark)*mx*(1-Math.exp(-Math.abs(fark)*2.6/mx));hz.fark+=(hd-hz.fark)*(dinlen?.03:.05);
    hz.a+=((has?1:0)-hz.a)*(has?.03:.15);
    // yol uniformlari
    U.tur.value=yar?R.t:-1;U.canli.value.set(...R.w.map(Number));U.acik.value+=((yar?1:0)-U.acik.value)*.12;U.etki.value.set(Math.max(0,1-(n-K.fxT)/26),K.fx);K.rot-=K.v/.35;
    vites.forEach((c,j)=>{const b=R.run&&nd===j,h=R.run&&R.w[j];if(K.fx===1&&R.run)c.setRGB(.2,2.6,.6);else if(b&&h&&R.clk)c.setRGB(4.2,2.5,.1);else if(b)c.setRGB(1.9,2.0,2.1);else if(h)c.setRGB(.62,.36,.02);else c.setRGB(.035,.037,.04);});
    // hayaletin hafizasindan 1 okununca parlar
    if(R.st==='DUELLO'&&R.G>K.Gs)hz.par=1;K.Gs=R.G;hz.par=(hz.par||0)*.95;tay.par.value=hz.par;
    // start lambalari
    const yes=yar&&n-K.t0<50;W.isik.forEach((m,i)=>{const o=yes||i<R.lamp;m.material.emissive.setHex(yes?0x12ff5a:0xff1206);m.material.emissiveIntensity=o?5.5:0;});
    // sprey ve duman
    const gen=K.v>.35;const pus=(s,y,k,al)=>{yol.at(s,y,O);const f=K.v*.42;at(k,[O.x+rn(.1),.10+Math.random()*.12,O.z+rn(.1)],[Math.sin(O.h)*f+rn(.020),.022+Math.random()*.045*hiz,-Math.cos(O.h)*f+rn(.020)],30+Math.random()*22,.35,1.9+hiz*1.5,al);};
    if(gen){for(const y of [-.85,.85]){pus(K.s-1.55-Math.random()*K.v,SERIT.sen+y+rn(.10),1,.30*hiz);if(hz.a>.5&&(n&1))pus(K.s+hz.fark-1.55-Math.random()*K.v,SERIT.hayalet+y+rn(.1),1,.20*hiz);}if(n%2)pus(K.s-2.3,SERIT.sen+rn(.7),1,.16*hiz);}
    if(K.puff>.12){yol.at(K.s-2.5,SERIT.sen+rn(.25),O);at(2,[O.x,.38,O.z],[Math.sin(O.h)*K.v*.6+rn(.02),.02+Math.random()*.03,-Math.cos(O.h)*K.v*.6+rn(.02)],46,.25,1.9,.75*K.puff,[.13,.13,.14]);}
    if(K.flame>.55)for(let i=0;i<3;i++){yol.at(K.s-2.7,SERIT.sen+rn(.2),O);at(4,[O.x,.38,O.z],[Math.sin(O.h)*K.v*.75+rn(.04),rn(.03)+.02,-Math.cos(O.h)*K.v*.75+rn(.04)],16+Math.random()*12,.10,.03,6,[1.8,.75,.18]);}
    // sonuc: kazanan sen isen konfeti ve havai fisek
    if(R.st==='SONUC'&&R.L>R.G&&!ayar.sakin){const g=n-K.t0;if(g===24)for(let i=0;i<240;i++){const k=i%2?1:-1;yol.at(K.s+18+rn(8),SERIT.sen*.4+k*7.5,O);const c=[[1,.62,.02],[.85,.06,.04],[.10,.26,.95],[1,1,1]][i%4],b=yol.at(K.s+26,0,O2);at(3,[O.x,.6+Math.random(),O.z],[(b.x-O.x)*.018+rn(.09),.20+Math.random()*.20,(b.z-O.z)*.018+rn(.09)],150+Math.random()*70,.17,.17,1,c);}
     if(g>40&&g%24===0){yol.at(K.s+(g<75?80:-95)+rn(45),rn(60),O);const c=[[6,3,.7],[5.5,.8,.5],[1,2.4,7],[5,5,5.5],[1.2,6,2.4]][(Math.random()*5)|0],y=g<75?34+Math.random()*26:13+Math.random()*20;for(let i=0;i<80;i++){const a=Math.random()*6.283,b=Math.acos(rn()),h=.62+Math.random()*.16;at(5,[O.x,y,O.z],[Math.sin(b)*Math.cos(a)*h,Math.cos(b)*h,Math.sin(b)*Math.sin(a)*h],62+Math.random()*34,1.15,.5,1,c);}K.pat=1;}}
    parcacik();kamera(R);
   },
   izdus(k){const q={sen:[K.sr-2.6,SERIT.sen,.42],tepe:[K.sr-2.2,SERIT.sen,1.45],ara:[K.sr+K.fr/2,0,.05],hayalet:[K.sr+K.fr,SERIT.hayalet,2.0],tabela:[Math.min(15,Math.floor((K.s+DD-22)/DD))*DD+6,9,4.0],isik:[16,0,6.6],bolge:[bolge(),SERIT.sen+1.95,.02]}[k];yol.at(q[0],q[1],O);tmp.set(O.x,q[2],O.z).project(cam);return {x:(tmp.x*.5+.5)*gw,y:(-tmp.y*.5+.5)*gh,on:tmp.z<1&&Math.abs(tmp.x)<1.05&&Math.abs(tmp.y)<1.05};},
   // a: iki tik arasinda kacta kac (0-1). Ekran hizi tikle tam cakismasa da hareket akici kalir
   ciz(a=1){const n=K.now,sr=K.sr=lerp(K.sp,K.s,a),fr=K.fr=lerp(K.fp,hz.fark,a);U.zaman.value=(n+a)/60;kameraKoy(a);const di=Math.round(K.dusk*10);isikAyari(K.dusk);if(di!==K.ortA){K.ortA=di;sc.environment=ortam[di];}
    const D=K.dusk;W.lamba.emissiveIntensity=9*D;W.havuz.opacity=.62*D;W.reflektor.emissiveIntensity=.5+3*D;W.tabela.forEach(m=>m.material.emissiveIntensity=.03+.30*D);W.balon.forEach((b,i)=>{b.position.y=b.userData.y+Math.sin(n*.004+i)*1.6;b.userData.m.emissiveIntensity=D*(.32+.22*Math.max(0,Math.sin(n*.03+b.userData.f*3)));});
    // oyuncu
    yol.at(sr,SERIT.sen,O);const tit=ayar.sakin?0:K.hizla;oy.g.position.set(O.x,0,O.z);oy.g.rotation.y=-O.h;yol.at(sr+14,0,O2);const viraj=O2.h-O.h;K.roll+=(viraj*1.1-K.roll)*.08;oy.govde.rotation.set(-K.pitch-.006*tit,0,K.roll*.55+Math.sin(n*.31)*.0016*tit);oy.govde.position.y=Math.sin(n*.9)*.0035*tit+Math.sin(n*.23)*.004*tit;
    oy.teker.forEach(t=>{t.don.rotation.x=K.rot;if(t.on)t.g.rotation.y=-viraj*1.6;});bm.opacity=ss(.12,.55,K.hizla)*.93;alevM.uniforms.g.value=K.flame*(.85+.3*Math.random());alevI.intensity=42*K.flame;far.intensity=150*D*(K.run?1:.35);
    const fren=!(K.hal==='KAYIT'||K.hal==='DUELLO');M.kirmizi.emissiveIntensity=(fren?2.6:1.35)+.3*D;
    // hayalet
    const gA=hz.a;hz.g.visible=gA>.02;if(hz.g.visible){const b=clamp((n-hz.bas)/85,0,1),e=1-(1-b)*(1-b);yol.at(sr+fr,lerp(SERIT.sen,SERIT.hayalet,e),O);hz.g.position.set(O.x,.05+.03*Math.sin(n*.05),O.z);hz.g.rotation.y=-O.h;hb.rotation.z=.008*Math.sin(n*.043);tay.a.value=gA*(b<1?.35+.65*e:1);tay.hiz.value=K.hizla;hz.teker.forEach(t=>t.rotation.x=K.rot);hz.isik.opacity=gA;hz.goz.opacity=gA*.95;
      // one gecince donup sana bakar
      const h=hz.fark>2.2?-2.75:K.hal==='SONUC'||K.hal==='HAZIR'?-1.25:-.55;hz.baki+=(h-hz.baki)*.05;hz.surucu.rotation.y=hz.baki;hz.surucu.position.y=.72+.05*Math.sin(n*.06);}
    ruz.t.visible=K.slip>.02;ruz.m.uniforms.g.value=K.slip||0;ruz.m.uniforms.b.value=Math.max(4,hz.fark);
    // gunes isigi arabayi izler
    yol.at(sr+3,0,O);gun.color.copy(gok.renk.sun);gun.intensity=gok.renk.sunI;gun.target.position.set(O.x,0,O.z);gun.position.copy(gun.target.position).addScaledVector(gok.sun,60);
    const u=son.uniforms;tmp.set(bak.x,Math.max(bak.y,1),bak.z).project(cam);u.m.value.set(clamp(tmp.x*.5+.5,.1,.9),clamp(tmp.y*.5+.5,.1,.95));u.hiz.value=ayar.sakin?0:K.hizla*(K.run?1:.4)+K.flame*.45;u.z.value=n%997;u.oran.value=oran;u.poz.value=lerp(.86,1.10,D);u.kirmizi.value=K.hal==='HATALI'?clamp(1-(n-K.t0)/70,0,1):0;u.kapa.value=K.kapa>.02?Math.min(1,K.kapa*1.3):0;bloom.strength=lerp(.26,.46,D);
    r.info.reset();ayna();comp.render();}};
  // ---- kamera: cizgi uzerinde, durumlara gore ----
  let ilk=1;
  function kamera(R){const n=K.now,yar=R.run,ge=n-K.t0;K.run=yar;K.slip=lerp(K.slip||0,yar&&R.slip?1:0,.08);
    const arka=Math.max(0,-hz.fark)*hz.a,on=Math.max(0,hz.fark)*hz.a;let g;
    if(yar||R.li||R.st==='HATALI'){const L=R.li||R.st==='HATALI';g={az:.0,R:(L?8.6:7.6)+arka*.95,h:(L?1.55:2.15)+arka*.13+on*.03,la:L?16:13,lh:L?3.0:1.0,fL:K.has?-1.55:-.7,fov:(L?46:47)+K.hizla*13+K.flame*4,k:.06};}
    else if(R.st==='SONUC'){const kz=R.L>R.G;g=ge<75?{az:0,R:8.2+arka*.8,h:1.7,la:10,lh:1.3,fL:K.has?-1.5:-.6,fov:50,k:.04}:{az:Math.PI-.62+Math.sin((ge-75)*.0032)*.55,R:7.6,h:.95,la:0,lh:1.05,fL:kz?-.9:-4.0,fS:kz?-.2:hz.fark,fov:44,k:.022};}
    else {const w=n*.0026;g={az:K.has?2.30+Math.sin(w)*.35:-2.15+Math.sin(w)*.85,R:K.has?9.2:6.7,h:1.35+.40*Math.sin(w*1.7+1),la:0,lh:K.has?.95:.80,fL:K.has?-1.9:0,fov:42,k:.02};}
    const og=gw/Math.max(1,gh-altB),dr=clamp(1.35-og,0,.9);g.R+=dr*(K.has?(yar||R.li?9.5:11):1.6);g.h+=dr*(yar||R.li?1.5:.5);if(dr&&K.has)g.fL=Math.min(g.fL,-1.55-dr*.8); // dar ekranda iki araba da sigsin
    const kes=ilk||K.kapa>.9;if(kes){Object.assign(K,{az:g.az,R:g.R,h:g.h,la:g.la,lh:g.lh,fL:g.fL,fS:g.fS||0,fov:g.fov});ilk=0;}
    let da=g.az-K.az;da=Math.atan2(Math.sin(da),Math.cos(da));K.az+=da*g.k;for(const q of ['R','h','la','lh','fL'])K[q]+=(g[q]-K[q])*g.k;K.fS=(K.fS||0)+((g.fS||0)-(K.fS||0))*g.k;K.fov+=(g.fov-K.fov)*.10;
    const f=yol.at(K.s+K.fS,SERIT.sen+K.fL,O),ca=Math.cos(K.az),sa=Math.sin(K.az),geri=K.R*ca,yan=K.R*sa;yol.at(K.s+K.fS-geri,SERIT.sen+K.fL*(1-.35*Math.max(0,ca))+yan,O2);yer.set(O2.x,K.h,O2.z);yol.at(K.s+K.fS+K.la,(SERIT.sen+K.fL)*(K.la>1?.75:1),O);bak.set(O.x,K.lh,O.z);
    if(!ayar.sakin){const q=K.shake*.05+K.hizla*.006;yer.x+=rn(q);yer.y=Math.max(.35,yer.y+rn(q));yer.z+=rn(q);}
    const enaz=2*Math.atan(Math.tan(27*Math.PI/180)/Math.max(.3,Math.min(og,4)))*180/Math.PI*.80;fovS=clamp(Math.max(K.fov,Math.min(84,enaz)),20,88);if(kes){yer0.copy(yer);bak0.copy(bak);fov0=fovS;}}
  function kameraKoy(a){cam.fov=lerp(fov0,fovS,a);cam.aspect=oran;
    if(altB)cam.setViewOffset(gw,gh,0,altB*.5,gw,gh);else cam.clearViewOffset();cam.position.lerpVectors(yer0,yer,a);tmp.lerpVectors(bak0,bak,a);cam.lookAt(tmp);cam.updateProjectionMatrix();cam.updateMatrixWorld();}
  return S;
}
