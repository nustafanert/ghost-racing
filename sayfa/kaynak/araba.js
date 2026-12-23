// Araba: govde, uzunluk boyunca degisen bir kesitten uretilir. l: one dogru metre, t: kesit boyunca 0 (marspiyel) .. 4 (orta cizgi)
function arabaKur(T){
  const {mergeGeometries}=T,V3=T.Vector3,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
  // asiri salinim yapmayan kubik egri
  const C=(...k)=>{const p=k.sort((a,b)=>a[0]-b[0]),n=p.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((p[i+1][1]-p[i][1])/(p[i+1][0]-p[i][0]));
    for(let i=0;i<n;i++)m.push(i===0?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));
    return x=>{if(x<=p[0][0])return p[0][1];if(x>=p[n-1][0])return p[n-1][1];let i=0;while(x>p[i+1][0])i++;const h=p[i+1][0]-p[i][0],t=(x-p[i][0])/h,a=t*t*t,b=t*t;return (2*a-3*b+1)*p[i][1]+(a-2*b+t)*h*m[i]+(-2*a+3*b)*p[i+1][1]+(a-b)*h*m[i+1];};};
  const ON=1.40,AR=-1.33,RT=[.345,.362],RA=[.392,.412],L0=2.34,L1=-2.28;
  const wMax=C([2.34,.60],[2.27,.74],[2.12,.875],[1.85,.955],[1.4,.985],[.95,.955],[.4,.925],[-.2,.93],[-.75,.975],[-1.33,1.015],[-1.8,1.005],[-2.28,.945]);
  const yBot=C([2.34,.215],[2.2,.165],[1.9,.135],[1,.125],[-1,.125],[-1.9,.17],[-2.28,.30]);
  const yMax=C([2.34,.36],[2.0,.44],[1.4,.50],[.5,.46],[-.3,.48],[-1.0,.56],[-1.6,.62],[-2.28,.64]);
  const ySh=C([2.34,.475],[2.15,.555],[1.85,.665],[1.45,.765],[1.1,.768],[.65,.735],[.1,.745],[-.5,.795],[-1.0,.875],[-1.45,.915],[-1.9,.905],[-2.28,.885]);
  const wSh=C([2.34,.50],[2.15,.70],[1.85,.80],[1.4,.845],[.8,.82],[.1,.815],[-.6,.83],[-1.33,.865],[-2.28,.83]);
  const wIn=C([2.34,.30],[2.1,.42],[1.6,.52],[1.1,.56],[.6,.62],[-.6,.62],[-1.33,.60],[-2.28,.56]);
  const yIn=C([2.34,.482],[2.1,.555],[1.7,.632],[1.3,.690],[.95,.745],[.6,.77],[-.6,.80],[-1.2,.865],[-1.7,.895],[-2.28,.905]);
  const yCe=C([2.34,.486],[2.1,.575],[1.7,.665],[1.3,.728],[.95,.778],[.6,.79],[-.6,.80],[-1.2,.87],[-1.7,.905],[-2.28,.925]);
  const kes=l=>{const w=wMax(l),kapi=ss(1.0,.55,l)*ss(-1.0,-.55,l);return [[w-.045-.05*kapi,yBot(l)],[w-.012*kapi,yMax(l)],[wSh(l),ySh(l)],[wIn(l),yIn(l)],[0,yCe(l)]];};
  // kesit egrisi; omuz cizgisinde (t=2) kirilma
  function P(l,t){const k=kes(l),i=Math.min(3,Math.floor(t)),u=t-i,g=j=>j<0?[2*k[0][0]-k[1][0]+.03,2*k[0][1]-k[1][1]]:j>4?[-k[3][0],k[3][1]]:k[j];
    const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),m0=[(c[0]-a[0])/2,(c[1]-a[1])/2],m1=[(d[0]-b[0])/2,(d[1]-b[1])/2];
    if(i===1){m1[0]=(c[0]-b[0])*.95-.02;m1[1]=(c[1]-b[1])*.85;}if(i===2){m0[0]=(c[0]-b[0])*.9;m0[1]=(c[1]-b[1])*.55+.018;}
    const u2=u*u,u3=u2*u,h=q=>(2*u3-3*u2+1)*b[q]+(u3-2*u2+u)*m0[q]+(-2*u3+3*u2)*c[q]+(u3-u2)*m1[q];let x=h(0),y=h(1);
    // yan havalandirma oyugu ve kapi oyugu
    if(t<2){const s=ss(-.98,-.72,l)*ss(-.18,-.62,l)*ss(.30,.8,t)*ss(1.75,1.2,t);x-=.055*s;const o=ss(.8,.2,l)*ss(-.75,-.1,l)*ss(.1,.5,t)*ss(1.15,.7,t);x-=.012*o;}
    // kaputtaki iki cukur
    if(t>2){const s=ss(1.85,1.55,l)*ss(.98,1.25,l)*ss(2.55,2.85,t)*ss(3.55,3.2,t);y-=.020*s;}
    return [Math.max(0,x),y];}
  const pos=(l,t,s=1)=>{const p=P(l,t);return new V3(s*p[0],p[1],-l);};
  const nor=(l,t,s=1,ta=0,tb=4)=>{const e=.004,a=pos(clamp(l+e,L1,L0),t),b=pos(clamp(l-e,L1,L0),t),c=pos(l,clamp(t+e,ta,tb)),d=pos(l,clamp(t-e,ta,tb));const n=a.sub(b).cross(c.sub(d)).normalize(),q=pos(l,t);if((t>2.05?n.y:n.x*q.x+n.y*(q.y-.42))<0)n.negate();n.x*=s;return n;};
  const kemer=l=>{let y=0;[ON,AR].forEach((a,i)=>{const d=Math.abs(l-a);if(d<RA[i])y=Math.max(y,RT[i]+Math.sqrt(RA[i]*RA[i]-d*d));});return y;};
  const tBas=(l,y)=>{if(P(l,0)[1]>=y)return 0;let a=0,b=1.95;for(let i=0;i<22;i++){const m=(a+b)/2;P(l,m)[1]<y?a=m:b=m;}return b;};
  const geo=(p,n,uv,ix)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g;};
  // l istasyonlari x t adimlari izgarasi, iki yan icin
  function izgara(ls,ta,tb,nt,ofs=0,sides=[1,-1],alt){const p=[],n=[],u=[],ix=[];for(const s of sides){const b0=p.length/3;ls.forEach((L)=>{const l=Array.isArray(L)?L[0]:L,y=Array.isArray(L)?L[1]:0,t0=alt?tBas(l,y):ta;for(let j=0;j<=nt;j++){const t=t0+(tb-t0)*j/nt,q=pos(l,t,s),m=nor(l,t,s,ta,tb);q.addScaledVector(m,ofs);p.push(q.x,q.y,q.z);n.push(m.x,m.y,m.z);u.push((ls[0][0]??ls[0])-l,(t-ta)/(tb-ta));}});
      const w=nt+1;for(let i=0;i<ls.length-1;i++)for(let j=0;j<nt;j++){const a=b0+i*w+j,b=a+1,c=a+w,d=c+1;s>0?ix.push(a,c,b,b,c,d):ix.push(a,b,c,b,d,c);}}return geo(p,n,u,ix);}
  const aralik=(a,b,n)=>[...Array(n+1)].map((_,i)=>a+(b-a)*i/n);
  // yuzeye yapisan ince serit (panel araligi, isik cizgisi)
  function serit(yol,w,ofs=.003,sides=[1,-1]){const p=[],n=[],u=[],ix=[];for(const s of sides){const b0=p.length/3,q=yol.map(([l,t])=>[pos(l,t,s),nor(l,t,s,t<2?0:2,t<2?2:4)]);q.forEach(([a,m],i)=>{const y=q[Math.min(i+1,q.length-1)][0].clone().sub(q[Math.max(i-1,0)][0]).normalize(),k=m.clone().cross(y).normalize().multiplyScalar(w/2);for(const g of [-1,1]){const z=a.clone().addScaledVector(k,g).addScaledVector(m,ofs);p.push(z.x,z.y,z.z);n.push(m.x,m.y,m.z);u.push(i/(q.length-1),g*.5+.5);}});
      for(let i=0;i<q.length-1;i++){const a=b0+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}}return geo(p,n,u,ix);}
  const ara=(a,b,n)=>aralik(0,1,n).map(k=>a.map((v,i)=>v+(b[i]-v)*k));
  const kutu=(w,h,d,x,y,z,r=.012,rx=0,ry=0,rz=0)=>{const g=new T.RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01));g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)));g.translate(x,y,z);return g;};
  // ucgenlerin yonunu normallere uydur
  const yonle=q=>{const p=q.attributes.position.array,n=q.attributes.normal.array;for(let i=0;i<p.length;i+=9){const ax=p[i+3]-p[i],ay=p[i+4]-p[i+1],az=p[i+5]-p[i+2],bx=p[i+6]-p[i],by=p[i+7]-p[i+1],bz=p[i+8]-p[i+2];
      const d=(ay*bz-az*by)*(n[i]+n[i+3]+n[i+6])+(az*bx-ax*bz)*(n[i+1]+n[i+4]+n[i+7])+(ax*by-ay*bx)*(n[i+2]+n[i+5]+n[i+8]);if(d<0)for(const A of Object.values(q.attributes)){const w=A.itemSize,v=A.array,k=i/9*3;for(let j=0;j<w;j++){const t=v[(k+1)*w+j];v[(k+1)*w+j]=v[(k+2)*w+j];v[(k+2)*w+j]=t;}}}return q;};
  const birles=a=>{const b=a.map(g=>{const q=yonle(g.index?g.toNonIndexed():g);for(const k of Object.keys(q.attributes))if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);return q;});return mergeGeometries(b);};
  const iki=f=>[f(1),f(-1)];

  // ---- govde yuzeyleri ----
  const ls=[];{const yan=[];[ON,AR].forEach((a,i)=>yan.push([a+RA[i],i],[a-RA[i],i]));let pts=aralik(L0,L1,150).concat([2.335,2.325,2.31,2.29,2.25]);[ON,AR].forEach((a,i)=>{for(let k=1;k<40;k++)pts.push(a+RA[i]*Math.cos(Math.PI*k/40));});
    pts=pts.filter(l=>![ON,AR].some((a,i)=>Math.abs(Math.abs(l-a)-RA[i])<.004));for(const l of pts)ls.push([l,kemer(l)]);for(const [l,i] of yan){const ic=l>[ON,AR][i]?-1:1;ls.push([l-ic*1e-4,0],[l,RT[i]]);}ls.sort((a,b)=>b[0]-a[0]);}
  const G={boya:[],karbon:[],siyah:[],cam:[],kirmizi:[],beyaz:[],krom:[],ic:[],sari:[],rakam:[]};
  G.boya.push(izgara(ls,0,2,26,0,[1,-1],true),izgara(ls.map(l=>l[0]).filter((l,i,a)=>!i||a[i-1]-l>.002),2,4,46));
  // camurluk ici ve kenar kalinligi. Davlumbaz kaputun altinda kalsin diye yuksekligi yuzeye gore kisilir
  const ustY=(l,x)=>{let a=2,b=4;for(let i=0;i<20;i++){const m=(a+b)/2;P(l,m)[0]>x?a=m:b=m;}return P(l,a)[1]-.03;};
  [ON,AR].forEach((a,i)=>{for(const s of [1,-1]){const p=[],n=[],u=[],ix=[],pl=[],nl=[],ul=[],il=[],N=44;for(let k=0;k<=N;k++){const th=Math.PI*k/N,l=a+RA[i]*Math.cos(th),y=RT[i]+RA[i]*Math.sin(th),t=tBas(l,y),x=P(l,t)[0];for(let z=0;z<=6;z++){const xx=x-.018+(.52-x+.018)*z/6,yy=xx<P(l,2)[0]?Math.min(y,Math.max(RT[i],ustY(l,xx))):y;p.push(s*xx,yy,-l);n.push(0,-Math.sin(th),Math.cos(th));u.push(z/6,k/N);}
        const r2=RA[i]-.006;pl.push(s*x,y,-l,s*(x-.02),RT[i]+r2*Math.sin(th),-(a+r2*Math.cos(th)));for(let z=0;z<2;z++){nl.push(s*.7,-.7*Math.sin(th),.7*Math.cos(th));ul.push(z,k/N);}}
      for(let k=0;k<N;k++){for(let z=0;z<6;z++){const q=k*7+z,w=q+7;ix.push(q,q+1,w,q+1,w+1,w,q,w,q+1,q+1,w,w+1);}const q=k*2;il.push(q,q+1,q+2,q+1,q+3,q+2,q,q+2,q+1,q+1,q+2,q+3);}G.ic.push(geo(p,n,u,ix));G.boya.push(geo(pl,nl,ul,il));
      G.ic.push((()=>{const g=new T.CylinderGeometry(RA[i],RA[i],.02,30);g.rotateZ(Math.PI/2);g.translate(s*.55,RT[i],-a);const q=g.attributes.position;for(let k=0;k<q.count;k++)q.setY(k,Math.min(q.getY(k),ustY(-q.getZ(k),.56)));return g;})());}});
  G.ic.push(kutu(1.62,.05,4.2,0,.135,0,.01),kutu(1.0,.42,1.7,0,.40,0,.05));

  // arka yuz: boyali cerceve, siyah gomme panel
  const kapak=(l,o,dl,n=26,x=1,ta=0)=>{const p=[],m=[],u=[],ix=[],c=P(l,1)[1];for(let j=0;j<=n;j++){const q=P(l,ta+(4-ta)*j/n),yy=c+(q[1]-c)*o,xx=q[0]*(1-(1-o)*.55);for(let i=0;i<=8;i++){p.push((i/4-1)*xx,yy,-(l+dl));m.push(0,0,x);u.push(i/8,j/n);}}for(let j=0;j<n;j++)for(let i=0;i<8;i++){const a=j*9+i;x>0?ix.push(a,a+1,a+9,a+1,a+10,a+9):ix.push(a,a+9,a+1,a+1,a+9,a+10);}return geo(p,m,u,ix);};
  const cerceve=(l,o,dl,x)=>{const p=[],u=[],ix=[],c=P(l,1)[1],n=60;for(let j=0;j<=n;j++){const k=j/n*8,t=k<=4?k:8-k,s=k<=4?1:-1,q=P(l,t),a=[s*q[0],q[1],-l],b=[s*q[0]*(1-(1-o)*.55),c+(q[1]-c)*o,-(l+dl)];p.push(...a,...b);u.push(0,j/n,1,j/n);}for(let j=0;j<n;j++){const a=j*2;ix.push(a,a+2,a+1,a+1,a+2,a+3);}if(x<0)for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g;};
  G.boya.push(cerceve(L1,.74,.05,1));G.siyah.push(kapak(L1,.74,.05,26,1));
  for(let i=0;i<9;i++)G.karbon.push(kutu(1.50-.02*i,.007,.02,0,.545-.018*i,2.236,.002));
  G.boya.push(cerceve(L0,.80,-.05,-1));G.ic.push(kapak(L0,.80,-.05,20,-1));
  for(let i=0;i<6;i++)G.karbon.push(kutu(1.02-.03*Math.abs(i-2),.010,.02,0,.235+.036*i,-2.293,.003));for(let i=-5;i<=5;i++)G.karbon.push(kutu(.010,.20,.016,i*.092,.325,-2.296,.003));
  // arka tampon: boyali, bombeli orta bolum
  {const N=60,M=10,p=[],u=[],ix=[];for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const k=i/N*2-1,q=j/M,a=Math.abs(k),y=.445+(.685-.445)*q+.035*Math.pow(a,3)*(1-q)*1.6,b=Math.sin(Math.PI*Math.min(1,Math.max(0,q*.92+.04)));p.push(k*.905,y,2.262+.085*Math.pow(b,.55)-.10*Math.pow(a,5));u.push(i/N,q);}for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,c=a+M+1;ix.push(a,c,a+1,a+1,c,c+1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getZ(300)<0)g.attributes.normal.array.forEach((_,i,a)=>a[i]*=-1);G.boya.push(g);
   G.siyah.push(kutu(.60,.165,.03,0,.568,2.335,.02));}
  for(const s of [1,-1])for(let i=0;i<4;i++)G.karbon.push(kutu(.20,.010,.05,s*.80,.355+.022*i,2.26,.003,0,-s*.35));
  // boydan boya stop lambasi (S kivrimli) + iki yanda kose
  const stop=(y0,h,zz,w,c)=>{const p=[],n=[],u=[],ix=[],N=64;for(let i=0;i<=N;i++){const k=i/N*2-1,x=k*w,a=Math.abs(k),y=y0-.085*ss(.55,.80,a)+.0*a,z=zz-.075*Math.pow(a,4);for(const [q,o] of [[0,-h/2],[1,h/2]]){p.push(x,y+o*(1+1.1*ss(.55,.95,a)),z);n.push(k*.25,0,1);u.push(i/N,q);}}for(let i=0;i<N;i++){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3);}c.push(geo(p,n,u,ix));};
  stop(.795,.028,2.300,.86,G.kirmizi);stop(.795,.056,2.290,.885,G.siyah);
  // plaka ve egzozlar
  for(const s of [.17,-.17]){const e=new T.CylinderGeometry(.062,.056,.16,28,1,true);e.rotateX(Math.PI/2);e.translate(s,.375,2.31);const k=new T.TorusGeometry(.062,.008,10,30);k.translate(s,.375,2.39);G.krom.push(e,k);const d=new T.CircleGeometry(.056,24);d.translate(s,.375,2.29);G.ic.push(d);}
  // difuzor
  G.karbon.push(kutu(1.52,.022,.62,0,.215,2.06,.008,-.30),kutu(1.60,.20,.03,0,.36,2.262,.01),kutu(1.66,.05,.10,0,.318,2.315,.02));for(const x of [-.66,-.44,-.22,0,.22,.44,.66])G.karbon.push(kutu(.012,.17,.52,x,.205,2.12,.004,-.20));
  // on bicak, marspiyel, arka kanat
  {const p=[],ix=[],n=30;for(let i=0;i<=n;i++){const k=i/n*2-1,x=k*.93,z=-(2.45-.42*Math.pow(Math.abs(k),2.6));p.push(x,.118,z,x*.97,.118,z+.42,x,.134,z,x*.97,.134,z+.42);}for(let i=0;i<n;i++){const a=i*4,b=a+4;ix.push(a,b,a+1,a+1,b,b+1,a+2,a+3,b+2,a+3,b+3,b+2,a,a+2,b,b,a+2,b+2);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(p.filter((_,i)=>i%3!==1),2));g.setIndex(ix);const h=g.toNonIndexed();h.computeVertexNormals();G.siyah.push(h);}
  for(const s of [1,-1]){G.karbon.push(kutu(.09,.035,1.92,s*.905,.125,-.03,.014),kutu(.012,.10,.34,s*.945,.165,.80,.004));G.karbon.push(kutu(.16,.012,.20,s*.86,.30,-2.12,.004,.1,0,s*.18));}
  const kanat=(w,c,k,y,z,al)=>{const s=new T.Shape(),N=18,f=u=>k*5*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u*u*u-.1015*u*u*u*u);for(let i=0;i<=N;i++){const u=1-i/N;i?s.lineTo(u*c,f(u)*c*.55-.05*c*Math.sin(Math.PI*u)):s.moveTo(c,0);}for(let i=1;i<=N;i++){const u=i/N;s.lineTo(u*c,-f(u)*c-.05*c*Math.sin(Math.PI*u));}const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:4});g.rotateY(-Math.PI/2);g.translate(w/2,0,-c/2);g.rotateX(-al);g.translate(0,y,z);return T.toCreasedNormals(g,.6);};
  G.karbon.push(kanat(1.72,.30,.14,1.185,2.06,.13));for(const s of [1,-1]){G.karbon.push(kutu(.014,.17,.36,s*.862,1.165,2.06,.006),(()=>{const c=new T.CatmullRomCurve3([new V3(s*.42,.89,1.80),new V3(s*.42,1.10,1.84),new V3(s*.42,1.225,1.95),new V3(s*.42,1.20,2.06)]);const g=new T.TubeGeometry(c,20,.016,8);g.scale(1,1,1);return g;})());}
  G.kirmizi.push(kutu(.26,.012,.012,0,1.212,2.205,.004));

  // ---- kabin: tek parca koyu cam, boyali tavan ----
  const cT=C([1.02,.775],[.72,.885],[.4,1.005],[.1,1.085],[-.25,1.128],[-.6,1.12],[-1.0,1.055],[-1.4,.975],[-1.78,.912]),cW=C([1.02,.18],[.9,.47],[.7,.655],[.4,.74],[0,.775],[-.5,.765],[-.9,.70],[-1.3,.56],[-1.6,.38],[-1.78,.24]);
  const cB=l=>P(l,2.9)[1]-.03,kab=(l,a,s,o=0)=>{const w=cW(l),b=cB(l),h=cT(l)-b,x=Math.pow(Math.max(0,Math.cos(a)),.62)*w,y=b+Math.pow(Math.sin(a),.80)*h;return new V3(s*x,y,-l);};
  const kabN=(l,a,s)=>{const e=.006,n=kab(l+e,a,1).sub(kab(l-e,a,1)).cross(kab(l,Math.min(Math.PI/2,a+e),1).sub(kab(l,Math.max(.0001,a-e),1))).normalize();if(n.y<0||n.x<-.001)n.negate();if(n.y<0)n.y=-n.y;n.x*=s;return n;};
  const kabY=(l0,l1,nl,a0,a1,na,o)=>{const p=[],n=[],u=[],ix=[];for(const s of [1,-1]){const b0=p.length/3;for(let i=0;i<=nl;i++)for(let j=0;j<=na;j++){const l=l0+(l1-l0)*i/nl,a=a0+(a1-a0)*j/na,m=kabN(l,Math.min(a,Math.PI/2-.004),s),q=kab(l,a,s).addScaledVector(m,o);p.push(q.x,q.y,q.z);n.push(m.x,m.y,m.z);u.push(l,a);}const w=na+1;for(let i=0;i<nl;i++)for(let j=0;j<na;j++){const a=b0+i*w+j,b=a+1,c=a+w,d=c+1;s>0?ix.push(a,c,b,b,c,d):ix.push(a,b,c,b,d,c);}}return geo(p,n,u,ix);};
  const H=Math.PI/2;G.cam.push(kabY(1.018,-1.77,70,.001,H,22,0));
  G.boya.push(kabY(.22,-.98,30,1.02,H,8,.007));                        // tavan
  G.boya.push(kabY(.92,.22,20,.62,.80,2,.006),kabY(-.98,-1.70,20,.40,1.02,6,.007)); // on ve arka direkler
  G.siyah.push(kabY(-.36,-.42,2,.05,1.02,10,.004));
  G.siyah.push(kabY(-1.02,-1.68,22,1.06,H,8,.005));for(let i=0;i<6;i++)G.karbon.push(kabY(-1.05-i*.105,-1.105-i*.105,2,1.08,H,8,.018)); // motor kapagi panjuru
  G.karbon.push(kutu(.22,.075,.42,0,1.135,.30,.03,-.05));G.ic.push(kutu(.17,.045,.02,0,1.142,.095,.004)); // tavan hava girisi

  // ---- cizgiler, farlar, girisler ----
  const K=[];K.push(serit(ara([.72,.05],[.66,1.98],16),.007),serit(ara([-.50,.05],[-.46,1.0],10).concat(ara([-.46,1.05],[-.34,1.98],10)),.007),serit(ara([.72,.10],[-.50,.10],14),.006),serit(ara([1.02,2.02],[2.02,2.35],20),.006),serit(ara([2.05,2.35],[2.05,3.98],14),.006),serit(ara([-1.72,2.9],[-1.72,3.99],12),.006),serit(ara([-2.0,.3],[-2.0,1.98],14),.006));
  G.ic.push(...K);
  G.siyah.push(izgara(aralik(2.20,1.70,16),2.02,2.42,6,.004));G.beyaz.push(serit(ara([2.17,2.10],[1.74,2.16],18),.018,.007),serit(ara([2.19,2.14],[2.16,2.40],8),.014,.007));
  G.siyah.push(izgara(aralik(1.52,1.20,16),2.95,3.38,14,.007));for(let i=0;i<4;i++)G.karbon.push(serit(ara([1.48-.075*i,2.98],[1.45-.075*i,3.36],8),.02,.016));
  G.siyah.push(izgara(aralik(-.66,-.95,10),.42,1.32,10,.004));for(let i=0;i<3;i++)G.karbon.push(serit(ara([-.68,.60+.27*i],[-.93,.60+.27*i],8),.016,.014)); // yan hava girisi
  G.siyah.push(izgara(aralik(2.30,2.06,8),.35,1.15,8,.004));
  for(const s of [1,-1]){const m=new T.SphereGeometry(.1,22,14);m.scale(1.0,.62,.72);m.translate(s*.985,.925,-.52);G.boya.push(m);G.karbon.push(kutu(.20,.018,.05,s*.87,.875,-.50,.006,0,s*.2,s*.32));const c=new T.CircleGeometry(.075,22);c.scale(1,.6,1);c.translate(s*.985,.925,-.446);G.krom.push(c);}
  {const g=izgara(aralik(.44,-.12,16),.30,1.80,18,.005),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const s=p.getX(i)>0?1:-1;u.setXY(i,.5+s*(-p.getZ(i)-.16)/.46,.5+(p.getY(i)-.475)/.46);}G.rakam.push(g);}
  const cizgi=[serit(ara([1.0,.16],[-.90,.16],24),.022,.004)];G.sari.push(...cizgi);

  // ---- tekerlek ----
  function teker(r,w){const g={lastik:[],jant:[],disk:[],kaliper:[]},p=[];const W=w/2;for(const [a,b] of [[r*.70,-W*.90],[r*.80,-W*1.0],[r*.93,-W*.97],[r*.985,-W*.86],[r,-W*.62],[r,W*.62],[r*.985,W*.86],[r*.93,W*.97],[r*.80,W*1.0],[r*.70,W*.90]])p.push(new T.Vector2(a,b));
    const la=new T.LatheGeometry(new T.SplineCurve(p).getPoints(40),56);la.rotateZ(-Math.PI/2);g.lastik.push(la);
    const rb=new T.LatheGeometry([[r*.715,W*.93],[r*.735,W*.90],[r*.72,W*.84],[r*.66,W*.72],[r*.63,W*.2],[r*.63,-W*.85],[r*.70,-W*.9]].map(a=>new T.Vector2(...a)),56);rb.rotateZ(-Math.PI/2);g.jant.push(rb);
    const R=r*.69;for(let i=0;i<5;i++)for(const y of [-1,1]){const s=new T.Shape();const a=.030,b=.017;s.moveTo(-a,.045);s.lineTo(a,.045);s.lineTo(y*.075+b,R);s.lineTo(y*.075-b,R);const e=new T.ExtrudeGeometry(s,{depth:.026,bevelEnabled:true,bevelThickness:.008,bevelSize:.006,bevelSegments:2});const q=e.attributes.position;for(let k=0;k<q.count;k++){const d=Math.hypot(q.getX(k),q.getY(k))/R;q.setZ(k,q.getZ(k)+W*.80-.052*(1-d*d));}e.rotateY(Math.PI/2);const f=e;f.rotateX(i*Math.PI*2/5);f.computeVertexNormals();g.jant.push(f);}
    const gb=new T.CylinderGeometry(.034,.046,.03,24);gb.rotateZ(-Math.PI/2);gb.translate(W*.80-.03,0,0);g.jant.push(gb);
    const ds=new T.CylinderGeometry(r*.56,r*.56,.026,48);ds.rotateZ(Math.PI/2);ds.translate(W*.22,0,0);g.disk.push(ds);
    const kl=new T.TorusGeometry(r*.50,.040,8,18,1.0);kl.rotateY(Math.PI/2);kl.scale(1.5,1,1);kl.translate(W*.24,0,0);g.kaliper.push(kl);return g;}
  const O={G:{},teker:[teker(RT[0],.27),teker(RT[1],.335)].map(g=>Object.fromEntries(Object.entries(g).map(([k,a])=>[k,birles(a)]))),yer:[[ON,.845,0],[AR,.845,1]],RT,pos,nor,kab};
  for(const k in G)if(G[k].length)O.G[k]=birles(G[k]);
  return O;
}
