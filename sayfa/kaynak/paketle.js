// node sayfa/kaynak/paketle.js [cikti]  : butun parcalari tek bir HTML dosyasinda toplar
// three.paket.js'i yenilemek icin bu klasorde: npm install && npm run three
const fs=require('fs'),path=require('path'),yol=f=>path.join(__dirname,f),oku=f=>fs.readFileSync(yol(f),'utf8');
const LINK='https://simulator.io/board/egII3WjG2H/1';
let h=oku('page.html');const put=(k,v)=>{if(h.split(k).length!==2)throw new Error('yer tutucu '+k);h=h.split(k).join(v);};
put('/*DESIGN*/',oku('../../devre/kaynak/design.js').replace(/module\.exports=\{build\};/,''));
put('/*SIM*/',oku('../../devre/kaynak/sim.js').replace("if(typeof module!=='undefined')module.exports=Sim;else root.Sim=Sim;",'root.Sim=Sim;').replace('})(this)','})(window)'));
put('/*DATA*/',oku('devre-cizimi.js'));
put('/*SAHNE*/',['gokyuzu.js','araba.js','malzeme.js','dunya.js','sahne.js'].map(oku).join('\n'));
put('/*LINK*/',LINK);
put('/*THREE*/',oku('three.paket.js').replace(/<\/script/g,'<\\/script'));
const out=process.argv[2]||yol('../ghost-racing.html');fs.writeFileSync(out,h);console.log(out,(h.length>>10)+' KB');
