// Gokyuzu: iki isik hali (gunduz, gun batimi) bir kez dokuya cizilir, sonra aralarinda gecis yapilir
const GOK_ORTAK=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p,int n){float a=.5,s=0.;mat2 m=mat2(1.62,1.18,-1.18,1.62);for(int i=0;i<9;i++){if(i>=n)break;s+=a*vn(p);p=m*p+3.1;a*=.5;}return s;}
`;
const GOK_HALLERI=[ // gunduz (ogleden sonra), gun batimi
 {el:.60,az:-1.95,zen:[.030,.115,.38],mid:[.105,.285,.66],hor:[.52,.70,.90],glow:[1.3,1.1,.85],lit:[1.55,1.50,1.44],shade:[.36,.46,.62],sun:[1,.93,.82],sunI:4.6,cover:.50,disc:46,haze:[.36,.50,.68]},
 {el:.066,az:.50,zen:[.028,.05,.19],mid:[.17,.15,.34],hor:[.98,.42,.22],glow:[2.5,.86,.24],lit:[1.7,.60,.38],shade:[.15,.11,.22],sun:[1,.50,.22],sunI:3.4,cover:.53,disc:40,haze:[.40,.235,.29]}];
function gokyuzuKur(T,renderer,wide){
  const yon=i=>{const {el:e,az}=GOK_HALLERI[i];return new T.Vector3(Math.sin(az)*Math.cos(e),Math.sin(e),-Math.cos(az)*Math.cos(e)).normalize();};
  const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2)),sc=new T.Scene();sc.add(quad);quad.frustumCulled=false;
  const bake=new T.ShaderMaterial({depthTest:false,uniforms:{sun:{value:new T.Vector3()},zen:{value:new T.Vector3()},mid:{value:new T.Vector3()},hor:{value:new T.Vector3()},glow:{value:new T.Vector3()},lit:{value:new T.Vector3()},shade:{value:new T.Vector3()},cover:{value:.5},seed:{value:0}},
   vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 u;uniform vec3 sun,zen,mid,hor,glow,lit,shade;uniform float cover,seed;${GOK_ORTAK}
   float bulut(vec2 p){vec2 w=vec2(fbm(p*.7+seed,4),fbm(p*.7+7.7+seed,4))-.5;float n=fbm(p+w*1.15,9);float big=fbm(p*.32+seed*2.+2.,3);return smoothstep(1.-cover,1.-cover+.30,n*.72+big*.42);}
   void main(){float az=u.x*6.2831853,e=u.y*u.y*1.5707963;vec3 d=vec3(cos(e)*sin(az),sin(e),-cos(e)*cos(az));float h=d.y,mu=max(dot(d,sun),0.);
    vec3 c=mix(hor,mid,1.-exp(-h*mix(8.,15.,step(sun.y,.2))));c=mix(c,zen,1.-exp(-h*2.1));
    float az2=max(dot(normalize(d.xz+1e-5),normalize(sun.xz)),0.);
    c+=glow*(pow(mu,5.)*.13+pow(mu,36.)*.30+pow(mu,420.)*1.3)+glow*exp(-h*11.)*pow(az2,4.)*.34;
    // ince yuksek bulutlar
    vec2 q=d.xz/(h+.10);float ci=fbm(vec2(q.x*.55+q.y*.35,q.y*2.1-q.x*.5)+seed,7);ci=smoothstep(.50,.92,ci)*smoothstep(.02,.22,h)*.55;c=mix(c,lit*(.75+.6*pow(mu,6.)),ci);
    // kabarik bulutlar: gunese dogru ornekleyerek golge
    vec2 p=d.xz/(h+.085)*.78+seed;float k=bulut(p);if(k>.003){vec2 L=normalize(sun.xz)*.085;float t=0.;for(int i=1;i<6;i++)t+=bulut(p+L*float(i)*.8);float tr=exp(-t*.62)*mix(1.,.55,k);
      vec3 cc=mix(shade,lit,tr)+glow*pow(mu,18.)*(1.-k*.55)*1.3;float f=smoothstep(.012,.13,h);cc=mix(c,cc,.25+.75*smoothstep(.02,.30,h));c=mix(c,cc,k*f*.96);}
    gl_FragColor=vec4(max(c,0.),1.);}`});
  const tex=GOK_HALLERI.map((g,i)=>{const rt=new T.WebGLRenderTarget(wide?4096:2048,wide?1024:512,{type:T.HalfFloatType,wrapS:T.RepeatWrapping,depthBuffer:false});const U=bake.uniforms;U.sun.value.copy(yon(i));for(const n of ['zen','mid','hor','glow','lit','shade'])U[n].value.fromArray(g[n]);U.cover.value=g.cover;U.seed.value=3.7;quad.material=bake;renderer.setRenderTarget(rt);renderer.render(sc,cam);renderer.setRenderTarget(null);return rt.texture;});
  bake.dispose();
  // kubbe: iki dokuyu karistirir, ufkun altini tuz rengiyle aynalar
  const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:true,uniforms:{a:{value:tex[0]},b:{value:tex[1]},t:{value:0},sun:{value:yon(0).clone()},disc:{value:0},sunC:{value:new T.Vector3(1,1,1)},don:{value:0}},
   vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
   fragmentShader:`varying vec3 d;uniform sampler2D a,b;uniform float t,disc,don;uniform vec3 sun,sunC;
   vec3 gok(vec3 v,sampler2D s,float r){float e=asin(clamp(v.y,0.,1.));return texture2D(s,vec2(atan(v.x,-v.z)/6.2831853+r,sqrt(e/1.5707963)*.998+.001)).rgb;}
   void main(){vec3 v=normalize(d);float alt=v.y<0.?1.:0.;v.y=abs(v.y);vec3 c=mix(gok(v,a,0.),gok(v,b,0.),t);float m=dot(v,sun);c+=sunC*disc*smoothstep(.99990,.99997,m)*(1.-alt);
    if(alt>.5)c=c*.62+vec3(.05)*(1.-t*.8);gl_FragColor=vec4(c,1.);}`});
  const dome=new T.Mesh(new T.SphereGeometry(1,64,40),mat);dome.frustumCulled=false;dome.renderOrder=-10;
  const S={dome,mat,tex,sun:yon(0),yon,renk:{sun:new T.Color(),haze:new T.Color(),hor:new T.Color(),zen:new T.Color(),mid:new T.Color(),sunI:1},
    ayarla(t){const A=GOK_HALLERI[0],B=GOK_HALLERI[1],m=(x,y)=>x+(y-x)*t,e=m(A.el,B.el),az=m(A.az,B.az);S.sun.set(Math.sin(az)*Math.cos(e),Math.sin(e),-Math.cos(az)*Math.cos(e)).normalize();mat.uniforms.t.value=t;mat.uniforms.sun.value.copy(S.sun);mat.uniforms.disc.value=m(A.disc,B.disc);const r=S.renk;for(const n of ['sun','haze','hor','zen','mid'])r[n].setRGB(...[0,1,2].map(i=>m(A[n][i],B[n][i])));r.sunI=m(A.sunI,B.sunI);mat.uniforms.sunC.value.set(r.sun.r,r.sun.g,r.sun.b);}};
  S.ayarla(0);return S;
}
