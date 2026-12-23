// Malzemeler ve arabanin sahneye kurulmasi
function tuval(T,w,h,f,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=o.veri?T.NoColorSpace:T.SRGBColorSpace;t.anisotropy=8;if(o.tekrar)t.wrapS=t.wrapT=T.RepeatWrapping;return t;}
const YAZI='"Barlow Condensed","DIN Condensed","Bahnschrift","Arial Narrow",sans-serif';
function malzemeler(T){
  const orgu=tuval(T,64,64,(c)=>{c.fillStyle='#777';c.fillRect(0,0,64,64);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const g=(i+j)%2?c.createLinearGradient(i*16,0,i*16+16,0):c.createLinearGradient(0,j*16,0,j*16+16);g.addColorStop(0,'#3a3a3a');g.addColorStop(.5,'#d0d0d0');g.addColorStop(1,'#3a3a3a');c.fillStyle=g;c.fillRect(i*16,j*16,16,16);}},{tekrar:1,veri:1});orgu.repeat.set(14,14);
  const pul=tuval(T,256,256,(c)=>{const d=c.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const a=Math.random()*6.283,r=Math.random()*46;d.data[i]=128+Math.cos(a)*r;d.data[i+1]=128+Math.sin(a)*r;d.data[i+2]=246;d.data[i+3]=255;}c.putImageData(d,0,0);},{tekrar:1,veri:1});pul.repeat.set(7,7);
  const P=o=>new T.MeshPhysicalMaterial(o);
  return {boya:P({color:0xa80805,metalness:.70,roughness:.27,clearcoat:1,clearcoatRoughness:.025,normalMap:pul,normalScale:new T.Vector2(.07,.07),envMapIntensity:1.15}),
    karbon:P({color:0x15171a,metalness:.2,roughness:.62,roughnessMap:orgu,clearcoat:.35,clearcoatRoughness:.22,envMapIntensity:.7}),
    siyah:P({color:0x050607,metalness:.2,roughness:.30,clearcoat:.6,clearcoatRoughness:.12}),
    cam:P({color:0x020304,metalness:0,roughness:.04,clearcoat:1,clearcoatRoughness:.01,envMapIntensity:1.5}),
    krom:P({color:0xb9bec4,metalness:1,roughness:.20}),
    ic:new T.MeshStandardMaterial({color:0x040404,roughness:.95,side:T.DoubleSide}),
    sari:P({color:0xffb400,metalness:.1,roughness:.4,clearcoat:1}),
    kirmizi:new T.MeshStandardMaterial({color:0x180000,emissive:0xff0004,emissiveIntensity:1.5,roughness:.3}),
    beyaz:new T.MeshStandardMaterial({color:0x111111,emissive:0xdfeaff,emissiveIntensity:4,roughness:.3}),
    lastik:new T.MeshStandardMaterial({color:0x0b0b0c,roughness:.82}),
    jant:P({color:0x6b6e74,metalness:1,roughness:.26,clearcoat:.5,side:T.DoubleSide}),
    disk:new T.MeshStandardMaterial({color:0x8c8f93,metalness:1,roughness:.38}),
    kaliper:P({color:0xffb400,metalness:.2,roughness:.35,clearcoat:1})};
}
function oyuncuArabasi(T,A,M){
  const g=new T.Group(),govde=new T.Group();g.add(govde);const cast=m=>{m.castShadow=true;return m;};
  const no=new T.MeshPhysicalMaterial({map:tuval(T,512,512,(c,w)=>{c.clearRect(0,0,w,w);c.fillStyle='#f4f2ec';c.beginPath();c.arc(256,256,240,0,7);c.fill();c.fillStyle='#0c0f12';c.font='800 400px '+YAZI;c.textAlign='center';c.textBaseline='middle';c.fillText('1',256,280);}),transparent:true,roughness:.35,clearcoat:1,polygonOffset:true,polygonOffsetFactor:-2});
  for(const k in A.G)govde.add(cast(new T.Mesh(A.G[k],k==='rakam'?no:M[k])));
  // plaka
  const pl=new T.Mesh(new T.PlaneGeometry(.50,.115),new T.MeshStandardMaterial({roughness:.4,map:tuval(T,512,118,(c)=>{c.fillStyle='#eef0f0';c.fillRect(0,0,512,118);c.fillStyle='#1b3f9c';c.fillRect(0,0,46,118);c.fillStyle='#fff';c.font='700 30px '+YAZI;c.textAlign='center';c.fillText('TR',23,104);c.fillStyle='#111';c.font='800 104px '+YAZI;c.textBaseline='middle';c.fillText('35 GR 016',280,64);})}));pl.position.set(0,.568,2.353);govde.add(pl);
  const teker=[];A.yer.forEach(([l,x,i])=>{for(const s of [1,-1]){const t=new T.Group(),d=new T.Group();t.position.set(s*x,A.RT[i],-l);t.scale.x=s;for(const k of ['lastik','jant','disk'])d.add(cast(new T.Mesh(A.teker[i][k],M[k])));const kal=new T.Mesh(A.teker[i].kaliper,M.kaliper);t.add(d,kal);g.add(t);teker.push({g:t,don:d,on:i===0,s});}});
  return {g,govde,teker};
}
