// Dunya: tuz golu, islak asfalt, daglar, tabelalar, kapilar, balonlar. Uzunluk birimi metre.
const DD=120;                         // bir tur = 120 m, ibrenin bir dilimi = 30 m
const PIST_SON=16*DD;
const SERIT={sen:2.35,hayalet:-2.35};
function yolKur(T){ // hafif kivrimli orta cizgi
  const s0=-260,s1=PIST_SON+900,ds=2,N=(s1-s0)/ds,X=new Float32Array(N+1),Z=new Float32Array(N+1),H=new Float32Array(N+1);const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
  const bas=s=>.30*Math.sin((s-60)/250)*ss(60,320,s)*(1-ss(PIST_SON-330,PIST_SON-60,s));
  const i0=-s0/ds;X[i0]=Z[i0]=0;for(let i=0;i<=N;i++)H[i]=bas(s0+i*ds);
  for(let i=i0;i<N;i++){const h=(H[i]+H[i+1])/2;X[i+1]=X[i]+Math.sin(h)*ds;Z[i+1]=Z[i]-Math.cos(h)*ds;}for(let i=i0;i>0;i--){const h=(H[i]+H[i-1])/2;X[i-1]=X[i]-Math.sin(h)*ds;Z[i-1]=Z[i]+Math.cos(h)*ds;}
  // s: yol boyunca, y: yana (sag +). Donus: [x, z, bas acisi]
  const at=(s,y=0,o={})=>{const f=Math.min(N-.001,Math.max(0,(s-s0)/ds)),i=Math.floor(f),t=f-i,h=H[i]+(H[i+1]-H[i])*t;o.h=h;o.x=X[i]+(X[i+1]-X[i])*t+Math.cos(h)*y;o.z=Z[i]+(Z[i+1]-Z[i])*t+Math.sin(h)*y;return o;};
  return {at,s0,s1};
}
const GUR=`
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 hs2(vec2 p){float n=hs(p);return vec2(n,hs(p+n+7.3));}
float vt(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hs(mod(i,P)),hs(mod(i+vec2(1,0),P)),f.x),mix(hs(mod(i+vec2(0,1),P)),hs(mod(i+vec2(1,1),P)),f.x),f.y);}
float ft(vec2 p,float P,int n){float a=.5,s=0.;for(int i=0;i<8;i++){if(i>=n)break;s+=a*vt(p,P);p=p*2.;P*=2.;a*=.5;}return s;}
vec2 hucre(vec2 p,float P){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=hs2(mod(i+g,P));o=.5+.42*(o-.5)*2.;float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b-a);}
`;
function dokuPisir(T,r,n,frag,mip=true){ // kendini tekrar eden doku: rg = normal, b = renk, a = maske
  const c=new T.OrthographicCamera(-1,1,1,-1,0,1),s=new T.Scene(),m=new T.ShaderMaterial({vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;${GUR}
   ${frag}
   void main(){float e=1./${n.toFixed(1)};vec3 a=yz(u),b=yz(u+vec2(e,0)),c=yz(u+vec2(0,e));gl_FragColor=vec4(.5+(a.x-b.x)*GUC,.5+(a.x-c.x)*GUC,a.y,a.z);}`});
  s.add(new T.Mesh(new T.PlaneGeometry(2,2),m));const rt=new T.WebGLRenderTarget(n,n,{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,depthBuffer:false,generateMipmaps:mip,minFilter:mip?T.LinearMipmapLinearFilter:T.LinearFilter,anisotropy:16});r.setRenderTarget(rt);r.render(s,c);r.setRenderTarget(null);m.dispose();return rt.texture;}
function dunyaKur(T,r,gok,o){
  const D=new T.Group(),yol=yolKur(T),A={},{mergeGeometries}=T;
  const U={ayna:{value:null},aynaM:{value:new T.Matrix4()},ufuk:{value:new T.Color()},pus:{value:new T.Color()},zaman:{value:0},gece:{value:0},gunY:{value:new T.Vector3()},gunR:{value:new T.Color()},
    tur:{value:-1},canli:{value:new T.Vector4()},hedef:{value:new Float32Array(16)},acik:{value:0},etki:{value:new T.Vector2()},fark:{value:1}};
  const tuz=dokuPisir(T,r,o.buyuk?2048:1024,`#define GUC 5.
   vec3 yz(vec2 u){vec2 w=vec2(ft(u*16.,16.,4),ft(u*16.+8.,16.,4))-.5;vec2 h=hucre(u*11.+w*.55,11.);float sirt=1.-smoothstep(.0,.17,h.y);float ince=ft(u*64.,64.,5),kaba=ft(u*6.,6.,5);float y=sirt*(.45+.55*ince)*.55+ince*.16+kaba*.18;return vec3(y,.62+.38*ince+.10*sirt,clamp(sirt*.75+(kaba-.5)*1.5+.18,0.,1.));}`);
  const asf=dokuPisir(T,r,1024,`#define GUC 2.2
   vec3 yz(vec2 u){vec2 h=hucre(u*150.,150.);float t=1.-h.x,g=ft(u*40.,40.,5),b=ft(u*5.,5.,5);return vec3(t*.42+g*.25,.35+.5*hs(floor(u*300.))*.5+.35*g,b);}`);
  // ---- zemin ve yol: standart malzemeye ayna yansimasi eklenir ----
  const ek=(m,ana,son,cache)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{doku:{value:m.userData.d},doku2:{value:tuz}});
     s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec4 vA;varying vec2 vU;uniform mat4 aynaM;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 wp=modelMatrix*vec4(transformed,1.);vW=wp.xyz;vA=aynaM*wp;vU=uv;');
     s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vW;varying vec4 vA;varying vec2 vU;uniform sampler2D ayna,doku,doku2;uniform vec3 ufuk,pus,gunY,gunR;uniform float zaman,gece,tur,acik,fark;uniform vec4 canli;uniform float hedef[16];uniform vec2 etki;
      vec3 N0;float islak,mask;vec3 isik;`).replace('#include <color_fragment>','#include <color_fragment>\n'+ana).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.78,.09,islak);').replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(N0,0.)).xyz);')
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular=min(reflectedLight.directSpecular*.10,vec3(.6));').replace('#include <opaque_fragment>',`{vec3 V=normalize(cameraPosition-vW);float nv=clamp(dot(V,normalize(mix(vec3(0,1,0),N0,.35))),0.,1.);float F=.025+.975*pow(1.-nv,${son});float uz=length(cameraPosition-vW);
        vec2 q=vA.xy/vA.w+N0.xz*vec2(.055,.11)*min(1.,14./uz+.25);vec3 Y=textureLod(ayna,q,mix(4.2,.0,islak)).rgb;outgoingLight=mix(outgoingLight,Y,F*mix(.16,1.,islak));outgoingLight+=isik;
        float p=1.-exp(-uz*uz*2.2e-8*24.);outgoingLight=mix(outgoingLight,mix(Y,ufuk,.35),p*.85);}
        #include <opaque_fragment>`);};m.customProgramCacheKey=()=>cache;return m;};
  const zemin=new T.Mesh(new T.CircleGeometry(9000,96),ek(new T.MeshStandardMaterial({color:0xffffff,envMapIntensity:.55,depthWrite:false,userData:{d:tuz}}),`
     {float uz=length(cameraPosition-vW);vec2 p=vW.xz/21.;vec4 a=texture2D(doku,p),b=texture2D(doku,p.yx*.137+.31),c=texture2D(doku,p*.031+.7);
      float su=smoothstep(.40,.66,(1.-a.a)*.62+(1.-b.a)*.34+(c.b-.8)*.6+.02);su=max(su,smoothstep(60.,420.,uz)*.92);islak=su;
      vec2 n=(a.rg-.5)*2.2*(1.-su*.90)+(texture2D(doku,p*2.3+vec2(zaman*.004,0.)).rg-.5)*.06*su;N0=normalize(vec3(n.x,1.,n.y));isik=vec3(0.);
      vec3 kuru=vec3(.80,.79,.76)*(.55+.5*a.b),yas=vec3(.36,.40,.42)*(.7+.35*a.b);diffuseColor.rgb=mix(kuru,yas,su);}`,'3.6','zemin'));
  zemin.rotation.x=-Math.PI/2;zemin.position.set(yol.at(PIST_SON/2).x,0,yol.at(PIST_SON/2).z);zemin.receiveShadow=true;zemin.renderOrder=-6;
  // yol seridi: uv = (yan, s)
  {const p=[],u=[],ix=[],n=[],M=10,ds=3,K=Math.floor((yol.s1-yol.s0)/ds),G=8.2,o={};for(let i=0;i<=K;i++)for(let j=0;j<=M;j++){const y=(j/M*2-1)*G,s=yol.s0+i*ds;yol.at(s,y,o);p.push(o.x,.012,o.z);u.push(y,s);n.push(0,1,0);}for(let i=0;i<K;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+1,c=a+M+1;ix.push(a,b,c,b,c+1,c);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);
   const m=ek(new T.MeshStandardMaterial({color:0xffffff,envMapIntensity:.5,transparent:true,depthWrite:false,side:T.DoubleSide,userData:{d:asf}}),`
     {float y=vU.x,s=vU.y,uz=length(cameraPosition-vW);vec2 p=vU/4.2;vec4 a=texture2D(doku,p),b=texture2D(doku,vU*.043+.2),t=texture2D(doku2,vW.xz/21.),t2=texture2D(doku2,vW.xz/9.);
      float kenar=abs(y)-6.55+(t.a-.5)*1.5+(b.a-.5)*1.2;float tz=smoothstep(-.5,.35,kenar);diffuseColor.a=1.-smoothstep(.1,.9,kenar);
      // iki lastik izi daha koyu ve daha islak
      float iz=0.;for(int k=0;k<4;k++){float c=float(k<2?-1:1)*2.35+(k==0||k==2?-.85:.85);iz=max(iz,1.-smoothstep(.18,.62,abs(y-c)));}
      float su=smoothstep(.36,.64,b.a+.10*iz+(a.a-.5)*.25);su=max(su,smoothstep(70.,300.,uz)*.75);islak=clamp(su*.94+.05,0.,1.)*(1.-tz);
      vec2 n=(a.rg-.5)*1.3*(1.-su*.88);N0=normalize(vec3(n.x,1.,n.y));
      vec3 c=vec3(.115,.118,.125)*(.55+.75*a.b)*(.86+.3*b.b);c*=mix(1.,.45,su);c*=1.-.22*iz;c=mix(c,vec3(.72,.72,.70)*(.6+.5*t2.b),tz*.9);
      float w=fwidth(y),ws=fwidth(s),as=.72+.35*a.b;
      float ck=1.-smoothstep(.07-w,.07+w,abs(abs(y)-5.55));float kes=1.-smoothstep(.065-w,.065+w,abs(y));kes*=smoothstep(.0,ws+.02,fract(s/9.)*9.-.0)*(1.-smoothstep(3.-ws,3.+ws,fract(s/9.)*9.));
      float cz=max(ck,kes)*(1.-tz)*smoothstep(.12,.45,a.b+.18);c=mix(c,vec3(.78)*as,cz*.88);
      // damali baslangic ve bitis
      for(int k=0;k<2;k++){float z=s-(k==0?0.:${PIST_SON}.);if(abs(z)<1.6&&abs(y)<5.5){vec2 q=floor(vec2(y,z)/.8);float d=mod(q.x+q.y,2.);c=mix(vec3(.03),vec3(.80),d)*as;islak*=.7;}}
      // grid cizgileri
      if(s<-.0&&s>-9.){float g=step(abs(abs(abs(y)-2.35)-1.35),.06)*step(-3.4,s)+step(abs(s+3.4+0.),.06)*step(abs(abs(y)-2.35),1.35);c=mix(c,vec3(.8),clamp(g,0.,1.)*.0);}
      isik=vec3(0.);
      // vites bolgesi: ibrenin kadrandaki yeriyle birebir ayni olcek
      if(acik>.01&&s>0.&&s<${PIST_SON}.){float q=s/${DD}.,T0=floor(q),f=fract(q)*4.,sg=floor(f),yr=fract(f);float h=0.;
        if(abs(T0-tur)<.5)h=sg<.5?canli.x:sg<1.5?canli.y:sg<2.5?canli.z:canli.w;else if(T0>tur)h=1.-step(.5,abs(hedef[int(T0+.01)]-sg));
        float yy=abs(y-2.35);if(h>.5&&yy<2.02){float ic=step(.5,yr),sinir=1.-smoothstep(.05,.05+w*1.5,abs(yy-1.93)),ok=smoothstep(.0,.10,abs(fract((s+yy*1.15)/3.)-.5)-.24);
          float on=1.-smoothstep(.0,ws*2.+.12,abs((yr-.5)*30.));vec3 R=vec3(1.,.60,.03);bool bu=abs(T0-tur)<.5;if(bu&&etki.y>.5)R=etki.y<1.5?vec3(.25,1.,.45):vec3(1.,.08,.03);
          float g=ic*(sinir*1.5+ok*.95*smoothstep(1.93,1.75,yy)+on*1.6)+(1.-ic)*(sinir*.42+ok*.10);g*=bu?1.:.62;float sol=exp(-max(0.,uz-150.)/120.);isik=R*g*(bu&&etki.y>.5?.85+etki.x*1.1:1.45)*acik*sol;c*=1.-.35*ic*acik;}}
      diffuseColor.rgb=c;}`,'3.1','yol');
   A.yolM=new T.Mesh(g,m);A.yolM.receiveShadow=true;A.yolM.renderOrder=-5;A.yolM.frustumCulled=false;}
  // ---- daglar ----
  {const NA=o.buyuk?720:420,NR=74,p=[],ix=[],hh=[],R0=2300,R1=7600;const h=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};const v=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b;};
   const f=(x,y,n)=>{let s=0,a=.5;for(let i=0;i<n;i++){s+=a*v(x,y);const t=x*1.62+y*1.18+3.1;y=-x*1.18+y*1.62+1.7;x=t;a*=.5;}return s;};const sirt=(x,y)=>{let s=0,a=.55,w=1;for(let i=0;i<7;i++){let n=1-Math.abs(v(x,y)*2-1);n*=n*w;w=Math.min(1,Math.max(0,n*2.1));s+=n*a;const t=x*1.58+y*1.22+5.2;y=-x*1.22+y*1.58+2.3;x=t;a*=.48;}return s;};
   const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
   for(let i=0;i<=NR;i++)for(let j=0;j<NA;j++){const q=i/NR,R=R0+(R1-R0)*Math.pow(q,1.25),a=j/NA*Math.PI*2,x=Math.sin(a)*R,z=-Math.cos(a)*R,uX=x/1250+11,uZ=z/1250+7;const kitle=.35+1.0*sm(.32,.70,f(Math.sin(a)*2.1+5,Math.cos(a)*2.1+9,3));const e=sm(0,.42,q)*(.35+.65*q)*(1-.45*sm(.8,1,q));const y=-6+sirt(uX,uZ)*kitle*e*1180+f(uX*3,uZ*3,4)*70*sm(0,.12,q);p.push(x,y,z);hh.push(y);}
   for(let i=0;i<NR;i++)for(let j=0;j<NA;j++){const a=i*NA+j,b=i*NA+(j+1)%NA,c=a+NA,d=b+NA;ix.push(a,c,b,b,c,d);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(5)<0)g.attributes.normal.array.forEach((_,i,a)=>a[i]*=-1);
   const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{gunY:U.gunY,gunR:U.gunR,ufuk:U.ufuk,pus:U.pus,gece:U.gece},vertexShader:'varying vec3 n,w;void main(){n=normal;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`varying vec3 n,w;uniform vec3 gunY,gunR,ufuk,pus;uniform float gece;${GUR}
     void main(){vec3 N=normalize(n);vec2 q=w.xz/90.;float a=ft(q,4096.,6),b=ft(q*.22+3.,4096.,5);N=normalize(N+vec3(ft(q*1.7,4096.,5)-.5,0.,ft(q*1.7+9.,4096.,5)-.5)*2.3);
      vec3 kaya=mix(vec3(.105,.085,.078),vec3(.33,.255,.20),smoothstep(.25,.75,a));kaya=mix(kaya,vec3(.12,.13,.10),smoothstep(.5,.7,b)*.55);float kar=smoothstep(430.,640.,w.y+(a-.5)*300.)*smoothstep(.42,.72,N.y+ (b-.5)*.3);kaya=mix(kaya,vec3(.86,.89,.94),kar);
      float l=max(dot(N,gunY),0.);vec3 c=kaya*(gunR*l*1.05+pus*(.34+.26*N.y));float d=length(w-cameraPosition);vec3 V=normalize(w-cameraPosition);float mu=max(dot(V,gunY),0.);
      vec3 hava=mix(pus,ufuk,.30+.5*exp(-max(w.y,0.)/220.))+gunR*pow(mu,7.)*.20;float t=1.-exp(-d/8200.);t=mix(t,1.,.42*exp(-max(w.y,0.)/70.));gl_FragColor=vec4(mix(c,hava,clamp(t,0.,1.)),1.);}`});
   A.dag=new T.Mesh(g,m);A.dag.position.copy(zemin.position);A.dag.frustumCulled=false;A.dag.renderOrder=-9;}
  // ---- yol kenari ----
  const kutu=(w,h,d,x,y,z)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);return g;},O=new T.Object3D(),q={};
  const diz=(g,m,L)=>{const i=new T.InstancedMesh(g,m,L.length);L.forEach(([s,y,ek=0,sc=1],k)=>{yol.at(s,y,q);O.position.set(q.x,0,q.z);O.rotation.set(0,-q.h+ek,0);O.scale.setScalar(sc);O.updateMatrix();i.setMatrixAt(k,O.matrix);});i.frustumCulled=false;i.castShadow=false;return i;};
  const celik=new T.MeshStandardMaterial({color:0x8d949b,metalness:.9,roughness:.42}),koyu=new T.MeshStandardMaterial({color:0x14171a,metalness:.5,roughness:.5}),beyazM=new T.MeshStandardMaterial({color:0xe9ebea,roughness:.55});
  A.reflektor=new T.MeshStandardMaterial({color:0x300600,emissive:0xff5a10,emissiveIntensity:.4,roughness:.3});A.lamba=new T.MeshStandardMaterial({color:0xffffff,emissive:0xffe2b8,emissiveIntensity:0,roughness:.4});
  const dik=[];for(let s=-120;s<PIST_SON+420;s+=15)for(const k of [-1,1])dik.push([s,k*7.6]);
  D.add(diz(mergeGeometries([kutu(.10,.95,.07,0,.47,0)]),beyazM,dik),diz(kutu(.085,.15,.085,0,.78,0),A.reflektor,dik));
  {const c=new T.CatmullRomCurve3([[0,0,0],[0,5.5,0],[.1,7.6,0],[1.1,8.6,0],[2.9,8.8,0]].map(a=>new T.Vector3(...a))),dr=new T.TubeGeometry(c,26,.085,8),L=[];for(let s=-60,i=0;s<PIST_SON+300;s+=60,i++)L.push(i%2?[s,-9.6,0]:[s,9.6,Math.PI]);
   D.add(diz(mergeGeometries([dr,new T.CylinderGeometry(.17,.2,.7,12).translate(0,.35,0)]),koyu,L),diz(kutu(1.0,.07,.26,3.1,8.76,0),A.lamba,L));
   const hz=new T.PlaneGeometry(13,17);hz.rotateX(-Math.PI/2);hz.translate(3.8,.03,0);A.havuz=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffcf95,map:tuval(T,128,128,c=>{const g=c.createRadialGradient(64,64,2,64,64,63);g.addColorStop(0,'#777');g.addColorStop(.5,'#2a2a2a');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,128,128);})});const hv=diz(hz,A.havuz,L);hv.renderOrder=-4;A.havuzM=hv;D.add(hv);}
  // tur tabelalari (1..16)
  const tabela=n=>tuval(T,256,256,c=>{c.fillStyle='#f3f4f2';c.fillRect(0,0,256,256);c.fillStyle='#c0170f';c.fillRect(0,206,256,50);c.fillStyle='#10161b';c.font='800 220px '+YAZI;c.textAlign='center';c.textBaseline='middle';c.fillText(n,128,116);c.fillStyle='#fff';c.font='700 38px '+YAZI;c.fillText(n>8?'DÖNÜŞ':'GİDİŞ',128,233);});
  const direk=mergeGeometries([kutu(.10,3.3,.10,-.85,1.65,0),kutu(.10,3.3,.10,.85,1.65,0),kutu(2.25,2.25,.07,0,2.75,0)]),L16=[...Array(16)].map((_,i)=>[i*DD+6,9.0,-.16]);D.add(diz(direk,koyu,L16));A.tabela=[];
  L16.forEach(([s,y,e],i)=>{const t=tabela(i+1),m=new T.Mesh(new T.PlaneGeometry(2.15,2.15),new T.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.05,roughness:.45}));yol.at(s,y,q);m.position.set(q.x,2.75,q.z);m.rotation.y=-q.h+e;m.translateZ(.075);A.tabela.push(m);D.add(m);});
  // kafes kapi
  const cub=(a,b,r)=>{const v=new T.Vector3().subVectors(b,a),g=new T.CylinderGeometry(r,r,v.length(),6);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return g;};
  const kafes=(W,H,e=.8)=>{const g=[],v=(x,y,z)=>new T.Vector3(x,y,z);const kol=(p0,p1,ax,ay)=>{const n=Math.round(p0.distanceTo(p1)/e),k=[[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>new T.Vector3().addScaledVector(ax,(i-.5)*e).addScaledVector(ay,(j-.5)*e));for(const c of k)g.push(cub(p0.clone().add(c),p1.clone().add(c),.045));for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=p0.clone().lerp(p1,i/n).add(k[j]),b=p0.clone().lerp(p1,(i+1)/n).add(k[(j+1)%4]);g.push(cub(a,b,.024));}};
    for(const s of [-1,1])kol(v(s*W,0,0),v(s*W,H,0),v(1,0,0),v(0,0,1));kol(v(-W,H+.0,0),v(W,H+.0,0),v(0,1,0),v(0,0,1));return mergeGeometries(g.map(x=>x.toNonIndexed()));};
  const kapi=(s,H,pan)=>{const g=new T.Group();yol.at(s,0,q);g.position.set(q.x,0,q.z);g.rotation.y=-q.h;const k=new T.Mesh(kafes(8.6,H),celik);k.castShadow=true;g.add(k);const p=pan();if(p)g.add(p);D.add(g);return g;};
  const ekran=(w,h,px,py,ciz,e=1)=>{const t=tuval(T,px,py,ciz),m=new T.Mesh(new T.BoxGeometry(w,h,.18),[0,1,2,3,4,5].map(i=>i>3?new T.MeshStandardMaterial({color:0x111111,map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:e,roughness:.35}):koyu));return m;};
  A.bas=kapi(16,7.4,()=>{const m=ekran(13,1.7,1040,136,(c,w,h)=>{c.fillStyle='#07090b';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='800 112px '+YAZI;c.textAlign='center';c.textBaseline='middle';c.fillText('GHOST RACING',w/2,h/2+8);c.fillStyle='#c0170f';c.fillRect(0,0,120,h);c.fillRect(w-120,0,120,h);},.75);m.position.set(0,7.45,.55);return m;});
  // dort start lambasi
  A.isik=[];{const g=new T.Group();const k=new T.Mesh(new T.RoundedBoxGeometry(6.4,1.75,.5,3,.18),koyu);k.position.set(0,5.55,.45);g.add(k);for(let i=0;i<4;i++){const m=new T.Mesh(new T.CircleGeometry(.60,32),new T.MeshStandardMaterial({color:0x0b0b0b,emissive:0xff1a08,emissiveIntensity:0,roughness:.35}));m.position.set((i-1.5)*1.5,5.55,.73);const h=new T.Mesh(new T.TorusGeometry(.64,.07,10,32),koyu);h.position.copy(m.position);A.isik.push(m);g.add(m,h);}A.bas.add(g);}
  const damali=(c,w,h)=>{const n=h/3;for(let i=0;i<w/n;i++)for(let j=0;j<3;j++){c.fillStyle=(i+j)%2?'#f2f2f0':'#0a0c0e';c.fillRect(i*n,j*n,n+1,n+1);}};
  A.son=kapi(PIST_SON,7.4,()=>{const g=new T.Group(),m=ekran(17,1.9,1360,152,(c,w,h)=>{damali(c,w,h);c.fillStyle='#c0170f';c.fillRect(w/2-250,0,500,h);c.fillStyle='#fff';c.font='800 134px '+YAZI;c.textAlign='center';c.textBaseline='middle';c.fillText('BİTİŞ',w/2,h/2+10);},.6);m.position.set(0,7.5,.55);g.add(m);return g;});
  A.don=kapi(8*DD,7.0,()=>{const m=ekran(9,1.5,720,120,(c,w,h)=>{c.fillStyle='#0a0502';c.fillRect(0,0,w,h);c.fillStyle='#ff9d1c';c.font='800 104px '+YAZI;c.textAlign='center';c.textBaseline='middle';c.fillText('DÖNÜŞ',w/2,h/2+8);for(const s of [0,1])for(let i=0;i<4;i++){const x=s?w-150+i*34:116-i*34;c.beginPath();c.moveTo(x,20);c.lineTo(x+(s?26:-26),h/2);c.lineTo(x,h-20);c.lineWidth=11;c.strokeStyle='#ff9d1c';c.stroke();}},1.3);m.position.set(0,7.05,.55);return m;});
  // bayraklar
  {const g=new T.PlaneGeometry(.95,3.6,6,14);g.translate(.53,3.0,0);const m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.7});m.onBeforeCompile=s=>{s.uniforms.zaman=U.zaman;s.vertexShader='uniform float zaman;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float fz=instanceMatrix[3][0]*.7+instanceMatrix[3][2]*.3;transformed.z+=sin(position.x*3.2-zaman*7.+fz+position.y*.7)*.16*position.x;transformed.x-=position.x*max(0.,position.y-3.9)*.32;');};
   const L=[];for(const b of [-34,PIST_SON-96])for(let i=0;i<9;i++)for(const k of [-1,1])L.push([b+i*13,k*11.2,-.35]);const f=diz(g,m,L);const R=[0xc0170f,0xffb400,0xf1f1ee,0x1d55d0].map(c=>new T.Color(c));L.forEach((_,i)=>f.setColorAt(i,R[(i>>1)%4]));D.add(f,diz(new T.CylinderGeometry(.03,.045,5.1,8).translate(.03,2.55,0),koyu,L));}
  // sicak hava balonlari
  A.balon=[];{const pr=[];for(let i=0;i<=26;i++){const a=i/26,th=a*Math.PI*.86;pr.push(new T.Vector2(Math.max(.02,Math.sin(th)*(8.4-1.2*Math.max(0,a-.55)*2.)),-Math.cos(Math.PI-th)*-8.6));}pr.forEach(p=>p.y=-p.y);
   const g=new T.LatheGeometry(pr.map(p=>new T.Vector2(p.x,-p.y)),40),sp=new T.CylinderGeometry(.75,.65,1.0,10).translate(0,-11.4,0);const renk=[['#c0170f','#ffb400'],['#1d55d0','#f3f3f0'],['#ffb400','#c0170f','#f3f3f0'],['#0f6e6a','#f3f3f0'],['#e85d1c','#10233f']];
   [[260,-150,95,0],[620,210,130,1],[930,-260,170,2],[1230,170,100,3],[1530,-190,150,4],[1900,240,120,0],[2230,-160,90,1],[2450,120,160,2]].forEach(([s,y,h,k],i)=>{const t=tuval(T,512,256,(c,w,H)=>{const r=renk[k],n=r.length*8;for(let j=0;j<n;j++){c.fillStyle=r[j%r.length];c.fillRect(j*w/n,0,w/n+1,H);}c.fillStyle=r[0];c.fillRect(0,96,w,26);});const m=new T.MeshStandardMaterial({map:t,roughness:.75,side:T.DoubleSide,emissive:0xffa050,emissiveMap:t,emissiveIntensity:0});const G=new T.Group();G.add(new T.Mesh(g,m),new T.Mesh(sp,koyu));yol.at(Math.min(s,yol.s1),y,q);G.position.set(q.x,h*.62,q.z);G.scale.setScalar(1.15);G.userData={y:h*.62,m,f:i*1.7};A.balon.push(G);D.add(G);});}
  D.add(zemin,A.yolM,A.dag);
  Object.assign(A,{D,U,yol,zemin});return A;
}
