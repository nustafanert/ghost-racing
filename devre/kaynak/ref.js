// Davranissal model: kurallarin dogrudan yazilmis hali (kapilardan bagimsiz)
const HALF=[2,3,1,3,1,2,1,3],TG=HALF.concat([...HALF].reverse()); // 8 tabela gidis, ayni tabelalar donus
class Ref{
  constructor(){this.st='BEKLE';this.p=0;this.t=0;this.k=false;this.h=false;this.live=[];this.ghost=Array(16).fill(0);this.L=0;this.G=0;}
  slip(){return this.st==='DUELLO'&&this.G>this.L;}
  window(){const g=TG[this.t];return this.slip()?[g-1,g]:[g];}
  step(S,V,E){ // bir saat kenari; E: vites, tempo isigi yanarken mi geldi
    const s=this.st;
    const lights=s==='ISIK1'||s==='ISIK2', race=s==='KAYIT'||s==='DUELLO';
    if(race){
      let hit=this.h; if(V&&E&&!this.k&&this.window().includes(this.p)) hit=true;
      if(this.p<3){this.h=hit;if(V)this.k=true;this.p++;return;}
      // turun sonu
      this.live.push(hit?1:0); if(hit)this.L++; if(s==='DUELLO'&&this.ghost[this.t])this.G++;
      this.h=false;this.k=false;this.p=0;
      if(this.t===15){this.t=0; if(s==='KAYIT'){this.ghost=this.live;this.st='HAZIR';}else this.st='SONUC';}
      else this.t++;
      return;
    }
    if(lights){
      this.L=0;this.G=0;this.live=[];
      if(V){this.st=s==='ISIK1'?'BEKLE':'HATALI';this.p=0;return;}
      if(this.p===3){this.p=0;this.st=s==='ISIK1'?'KAYIT':'DUELLO';}else this.p++;
      return;
    }
    this.p=0;
    if(S){ if(s==='BEKLE')this.st='ISIK1'; else if(s==='HAZIR')this.st='ISIK2'; else if(s==='HATALI')this.st='ISIK2';
      else if(s==='SONUC'){ if(this.L>this.G)this.ghost=this.live; this.st='HAZIR'; } }
  }
}
const CODE={BEKLE:0,HATALI:1,DUELLO:2,ISIK2:3,ISIK1:4,KAYIT:5,SONUC:6,HAZIR:7};
module.exports={Ref,CODE,TG};
