/* SAYIGO · fin3.js · MART finalleri. mart/yap.py üretir (fincekirdek.js + final/*.js + finkanca). Elle değiştirme. */
;(function(){try{if(window.fin3Yuklu||window.fin3Kapali)return;if(!window.zb2||!zb2.SAHNE||!window.fin1Yuklu){console.error("FIN3: tarama_fin1.js yüklü değil");return}window.fin3Yuklu=1;
const Z=zb2,TAU=Math.PI*2,FW=360,lerp=(a,b,u)=>a+(b-a)*u,SAHNE=Z.SAHNE,F3=Z.FIN3={},TUR3={};
const can=(x,c,cx,cy,s,o)=>Z.spr(x,c.k,cx,cy,s,Object.assign({src:Z.boyali(c.k,c.r)},o||{}));
const PX=17.2,H0=212;
const kayma=S=>{const e=S.t-S.badT;return e<26?Math.sin(e*.9)*3:0};
/* ---------- final parçalarının ortak yardımcıları: iki kart seçme, harfli kart zemini ---------- */
const kartZemin=(x,K,harf,sec,iyi,sol)=>{x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.roundRect(K.x+1,K.y+3,K.w,K.h,10);x.fill();x.fillStyle=sec?"#efe8ff":"#fffdf5";x.beginPath();x.roundRect(K.x,K.y,K.w,K.h,10);x.fill();
  x.strokeStyle=iyi?"#22b573":sec?"#6a3fe0":"#c9b98a";x.lineWidth=iyi||sec?3.5:1.6;x.stroke();if(harf){x.fillStyle="#6a3fe0";x.beginPath();x.arc(K.x+13,K.y+13,11.5,0,TAU);x.fill();Z.yazi(x,harf,K.x+13,K.y+13,PX,"#fff")}};
const bakariz=(r,L)=>{const y=Z.karis(r,L.map((s,i)=>[i,s]));return{siklar:y.map(q=>q[1]),dogru:y.findIndex(q=>q[0]===0)}};   // ilk yazılan doğru
const sayiSik=(r,c,L)=>{const s=[c].concat(Z.karis(r,L.filter((q,i,A)=>q!==c&&q>0&&A.indexOf(q)===i)).slice(0,2)).sort((a,b)=>a-b);return{siklar:s.map(String),dogru:s.indexOf(c)}};
const isikKutu=(x,X,Y,w,h,t,rr)=>{x.save();x.strokeStyle="#ffb020";x.lineWidth=3.4+1.4*Math.sin(t/9);x.beginPath();x.roundRect(X,Y,w,h,rr||10);x.stroke();x.restore()};
const etiket=(x,s,cx,cy,w,h,o)=>{o=o||{};if(s!==""){x.save();x.font=Z.font(o.px||PX);const tw=x.measureText(String(s)).width+13;x.restore();if(tw>w){w=tw;if(cx+w/2>358)cx=358-w/2;if(cx-w/2<2)cx=2+w/2}}x.save();x.fillStyle=o.zemin||"#fffdf5";x.strokeStyle=o.cizgi||"#8a7a4a";x.lineWidth=o.k||2;if(o.kesik)x.setLineDash([5,4]);x.beginPath();x.roundRect(cx-w/2,cy-h/2,w,h,o.r||6);x.fill();x.stroke();x.restore();Z.yazi(x,s,cx,cy+.5,o.px||PX,o.renk||"#1f3a6e")};
const sayiSik2Ocak=(r,c,z,L)=>sayiSik(r,c,[z,Z.sec(r,L.filter(q=>q!==z&&q!==c&&q>0))]);   // z: her zaman bulunan tipik yanlış
// Anla kalıbı: S.isar işaretler; hep = dokunulabilenler, d = doğru küme
const isarle=(S,k)=>{S._isAs=S.as;const n=S.isar.indexOf(k);if(n>=0)S.isar.splice(n,1);else S.isar.push(k);try{sfx.pop()}catch(e){}};
const isarFark=(S,hep,h)=>hep.filter(k=>h.includes(k)!==S.isar.includes(k));
const isarTam=(S,karar,d)=>{if(!S.isar.length){setMsg("Önce sahnede göster.","hint");return}karar(S.isar.slice().sort().join()===d.slice().sort().join())};
const isarCer=(x,S,X,Y,w,h,rr)=>{x.save();x.beginPath();x.roundRect(X,Y,w,h,rr||10);x.strokeStyle="#fff";x.lineWidth=7.5;x.stroke();x.strokeStyle=S.coz[S._isAs||0]?"#138a50":"#5a2be0";x.lineWidth=4.5;x.stroke();x.restore()};
// soru eki, sayının okunuşuna uyar: 29 mu, 18 mi, 40 mı, 4 mü
const miEk=n=>{const u=[...Z.sayiOku(n)].filter(c=>"aeıioöuü".includes(c)).pop();return n+" "+("aı".includes(u)?"mı":"ei".includes(u)?"mi":"ou".includes(u)?"mu":"mü")};

/* ---------- Şubat ortak: sahne kurucu (dokunma, Tamam, sıralı seçme tek yerde) ve kısa aşama yazıcıları ---------- */
// o.kutu(S): dokunulabilen yerler [ad,x,y,w,h]. Aşama: tek (dokununca karar) · sira (sırayla) · bir (tek işaret + Tamam) · yoksa çoklu işaret + Tamam. veri.ok varsa mantıkça doğru her işaretleme kabul edilir
const orta=(o,S,k)=>{const b=o.kutu(S).find(q=>q[0]===k);if(!b)throw Error("kutu yok "+k);return[b[1]+b[3]/2,b[2]+b[4]/2]};
// iki aşaması da işaretlemeli finalde (r4sul4) 1. aşamanın işareti 2. aşamaya taşınmasın
const yeniAs=S=>{if(S.as===1&&!S.yn){S.yn=1;if(S.u.asama[0].tamam&&S.u.asama[1].tamam)S.isar=[]}};
// 2. aşamada da işaretlenen sahneler: çerçeve yalnız o aşama doğru bitince yeşil
const isarCer2=(x,S,X,Y,w,h,rr)=>isarCer(x,{coz:[S.coz[S.as]]},X,Y,w,h,rr);
const sahne2=(ad,o)=>{SAHNE[ad]={H:o.H,kur(S){S.yn=0;S.isar=[];S.sec=[];S.vur=null;S.tx=null;if(o.kur)o.kur(S)},ciz(x,S){yeniAs(S);return o.ciz(x,S)},
  dokun(p,S,karar){yeniAs(S);const A=S.u.asama[S.as];if(!A.dokun||S.coz[S.as]||S.bekle)return;const L=o.kutu(S),b=L.find(q=>Z.vur(p,{x:q[1],y:q[2],w:q[3],h:q[4]}))||L.find(q=>Z.vur(p,{x:q[1],y:q[2],w:q[3],h:q[4]},5));if(!b)return;const k=b[0];if(A.tek){S.vur=k;karar(k===A.dog);return}try{sfx.pop()}catch(e){}
    if(A.sira){const j=S.sec.indexOf(k);if(j>=0){S.sec.splice(j,1);return}S.sec.push(k);if(S.sec.length===A.sira.length){S.bekle=true;const ok=S.sec.every((q,i)=>q===A.sira[i]);setTimeout(()=>{S.bekle=false;karar(ok);if(!ok)S.sec=[]},700)}return}
    if(A.bir){S.isar=S.isar[0]===k?[]:[k];return}isarle(S,k)},
  tamam(S,karar){yeniAs(S);const A=S.u.asama[S.as];if(!S.isar.length)return isarTam(S,karar,[]);if(S.v.ok&&!A.bir)karar(!!S.v.ok(S.isar,S.v));else isarTam(S,karar,A.dog)},
  tik(S,ok,n){const A=S.u.asama[S.as],m=k=>orta(o,S,k);if(A.tek)return[m(ok?A.dog:A.yan[n%A.yan.length])];if(A.sira){const s=A.sira.slice();if(!ok){const j=n%(s.length-1),q=s[j];s[j]=s[j+1];s[j+1]=q}return s.map(m)}
    const h=ok?A.dog:A.yan[n%A.yan.length];if(A.bir)return h[0]===S.isar[0]?[]:[m(h[0])];return isarFark(S,o.kutu(S).map(q=>q[0]),h).map(m)}}};
const AN=(baglam,soru,dog,yan,yardim,cevapTxt,ek)=>Object.assign({baglam,soru,dokun:1,tamam:1,dog,yan,yardim,cevapTxt},ek);
const TK=(baglam,soru,dog,yan,yardim,cevapTxt,ek)=>Object.assign({baglam,soru,dokun:1,tek:1,dog,yan,yardim,cevapTxt},ek);
const SR=(baglam,soru,sira,yardim,cevapTxt,ek)=>Object.assign({baglam,soru,dokun:1,sira,yardim,cevapTxt},ek);
const SK=(baglam,soru,sik,yardim,cevapTxt,ek)=>Object.assign({baglam,soru,yardim,cevapTxt},sik,ek);
const FN=(tur,kalip,veri,a,b,ozet,kutla)=>({tur,kalip,yeni:1,kutla:kutla||3400,baglam:a.baglam,veri,asama:[a,b],ozet});
// z her zaman bulunan tipik yanlış; üçüncü şık doğruyu yarı yarıya kenara ya da ortaya düşürür (doğru hep ortada kalmasın)
const sayiSik2=(r,c,z,L)=>{const A=[...new Set(L.filter(q=>q!==z&&q!==c&&q>0))],y=(z<c?-1:1)*(r()<.5?1:-1);let B=A.filter(q=>(q-c)*y>0);if(!B.length)B=[c+y,c+2*y].filter(q=>q>0&&q!==z);return sayiSik(r,c,[z,Z.sec(r,B.length?B:A)])};
const karSik=(r,L)=>bakariz(r,L);
// kesir ekleri okunuşa göre: "i" iyelik (beşte ikisi → 2/5'si, onda altısı → 6/10'sı), "de" iyelik + bulunma (2/5'sinde); öbür ekler Z.ek'ten
const KIY=["","i","si","ü","ü","i","sı","si","i","u","u"],KDE=["","inde","sinde","ünde","ünde","inde","sında","sinde","inde","unda","unda"];
const kesEk=(p,d,k)=>p+"/"+d+"'"+(k==="i"?KIY[p]:k==="de"?KDE[p]:Z.ek(p,k).split("'")[1]);
const kesYaz=(x,a,b,X,Y,px,renk)=>{px=px||19;x.save();Z.yazi(x,a,X,Y-px*.6,px,renk||"#14264d");x.fillStyle=renk||"#14264d";x.fillRect(X-px*.6,Y-1.2,px*1.2,2.6);Z.yazi(x,b,X,Y+px*.68,px,renk||"#14264d");x.restore()};
const soruKut=(x,S,X,Y,w,h,as)=>etiket(x,"?",X+(S.as===(as||0)||as==null?kayma(S):0),Y,w||44,h||38,{px:24,zemin:"#fff3c4",cizgi:"#e08a00",k:3,kesik:1});
const rozet=(x,S,s,X,Y)=>{x.save();x.fillStyle=S.coz[S.as]?"#22b573":"#6a3fe0";x.strokeStyle="#fff";x.lineWidth=2.5;x.beginPath();x.arc(X,Y,13.5,0,TAU);x.fill();x.stroke();x.restore();Z.yazi(x,s,X+.5,Y+.5,PX,"#fff")};
const yard2=S=>S.yard===2&&!S.coz[S.as];
const zemin=(x,H,c1,c2,y)=>{x.fillStyle=c1;x.fillRect(0,0,FW,H);if(c2){x.fillStyle=c2;x.fillRect(0,y,FW,H-y)}};
const buyuk=s=>s[0].toLocaleUpperCase("tr")+s.slice(1),kucuk=s=>s.toLocaleLowerCase("tr");
const FR={sari:["#ffd23f","#c99700","sarı"],mavi:["#5fa8f5","#2f74c4","mavi"],yesil:["#5cc67f","#2f9152","yeşil"],kirmizi:["#f06a62","#b5302b","kırmızı"],mor:["#a67bee","#6a37b8","mor"],turuncu:["#ff9d3d","#c2610a","turuncu"]};
const kagit=(x,X,Y,w,h)=>{x.save();x.fillStyle="rgba(60,40,10,.2)";x.fillRect(X+3,Y+4,w,h);x.fillStyle="#fffef8";x.beginPath();x.moveTo(X,Y);x.lineTo(X+w,Y);x.lineTo(X+w,Y+h);for(let i=0;i<w/10;i++)x.lineTo(X+w-(i+.5)*10,Y+h+(i%2?0:5));x.lineTo(X,Y+h);x.closePath();x.fill();x.strokeStyle="#b9ae93";x.lineWidth=1.6;x.stroke();x.restore()};
const bayrak=(x,s,X,Y,b,c)=>{x.save();x.fillStyle=c;x.strokeStyle="rgba(40,30,60,.75)";x.lineWidth=1.8;x.beginPath();if(s==="u"){x.moveTo(X-b/2,Y);x.lineTo(X+b/2,Y);x.lineTo(X,Y+b*.95)}else if(s==="d"){x.moveTo(X-b/2,Y);x.lineTo(X+b/2,Y);x.lineTo(X-b/2,Y+b*.95)}else if(s==="t"){x.moveTo(X,Y);x.lineTo(X+b/2,Y+b*.95);x.lineTo(X-b/2,Y+b*.95)}else if(s==="k")x.rect(X-b/2,Y,b,b);else if(s==="r")x.rect(X-b*.33,Y,b*.66,b*1.1);else{x.arc(X,Y+b/2,b/2,0,TAU)}x.closePath();x.fill();x.stroke();x.restore()};
const topK=(x,X,Y,d)=>{x.fillStyle="#fff";x.strokeStyle="#7fa6c9";x.lineWidth=1.6;x.beginPath();x.arc(X,Y,d/2,0,TAU);x.fill();x.stroke()};
const okK=(x,X,Y,dx,dy,c,s)=>{x.save();x.translate(X,Y);x.rotate(Math.atan2(dy,dx));x.fillStyle=c;const q=s||1;x.beginPath();x.moveTo(11*q,0);x.lineTo(1*q,-9*q);x.lineTo(1*q,-3.5*q);x.lineTo(-10*q,-3.5*q);x.lineTo(-10*q,3.5*q);x.lineTo(1*q,3.5*q);x.lineTo(1*q,9*q);x.closePath();x.fill();x.restore()};
const sayac=(x,s,X,Y,d,c)=>{x.fillStyle="#fff";x.strokeStyle=c||"#22b573";x.lineWidth=2;x.beginPath();x.arc(X,Y,d||12.5,0,TAU);x.fill();x.stroke();Z.yazi(x,s,X,Y+.5,PX,"#14264d")};
try{/* 1_1.js */
// 1 Mart finali · sınıfta sandalye (A: Anla→Çöz): ismi yazan iki sandalyenin arası
sahne2("fSandalye",{H:212,kutu:S=>S.v.L.map((_,i)=>[i,6+i*70,52,68,136]),ciz(x,S){const v=S.v,t=S.t,son=S.coz[1];zemin(x,212,"#eaf4fb","#d9b27c",176);x.fillStyle="#2f6b4f";x.strokeStyle="#8a5a2b";x.lineWidth=5;x.beginPath();x.roundRect(50,8,260,36,6);x.fill();x.stroke();Z.yazi(x,v.yaz,180,27,17.2,"#fff");
  v.L.forEach((a,i)=>{const X=40+i*70,b=i===v.d,se=S.vur===i&&!son&&S.as;Z.nesne(x,"hr_chair",X+(se?kayma(S):0),192,96);if(a)etiket(x,a,X,112,58,26,{cizgi:"#2f74c4",k:2.4});else if(son&&b){etiket(x,"Ada",X,112,58,26,{cizgi:"#22b573",k:3.4,zemin:"#d3f9d8"});Z.spr(x,"hr_backpack",X,72,38)}else if(S.as&&!son)soruKut(x,S,X,112,34,28,1);if(S.yard===2&&!S.coz[S.as]&&a)isikKutu(x,X-31,97,62,30,t,8)})}});
F3.mkim1=r=>{const n=Z.ri(r,1,2),d=n,L=["","","","",""];L[d-1]="Can";L[d+1]="Elif";return FN("A","fSandalye",{L,d,yaz:"Ada, Can ile Elif'in arasında"},
  SK("Öğretmen, Ada'nın oturacağı yeri tahtaya yazdı.","Ada'nın iki yanında kimler olacak?",bakariz(r,["Can ve Elif","yalnız Can","yalnız Elif"]),["Arada olmak ne demek?","Yanan isimlere bak."],"Can ve Elif"),
  TK("Ada'nın bir yanında Can, öbür yanında Elif olacak.","Ada'nın sandalyesi hangisi? Dokun.",d,[0,1,2,3,4].filter(i=>i!==d&&!L[i]),["Can ile Elif'i bul. Ortada ne var?","İki ismin arasına bak."]),"Ada, Can ile Elif'in arasında")};

}catch(e){console.error("FIN3 parça 1_1.js",e)}
try{/* 1_2.js */
// 2 Mart finali · battaniye kenarı (B: Planla→Çöz)
{const RB=[["#f0564a","#a92a20","kırmızı"],["#ffd23f","#b98a00","sarı"],["#4d9df0","#1f62ad","mavi"],["#5cc67f","#2f9152","yeşil"]];
sahne2("m12Battaniye",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,son=S.coz[1],n=v.d.length;zemin(x,200,"#f3ecfb","#d9b27c",178);x.fillStyle="#c9b6ea";x.strokeStyle="#7d5aa6";x.lineWidth=3;x.beginPath();x.roundRect(8,20,344,150,10);x.fill();x.stroke();x.fillStyle="rgba(255,255,255,.35)";for(let i=0;i<8;i++)x.fillRect(22+i*42,32,16,72);
  for(let i=0;i<10;i++){const X=14+i*33.4,bos=v.bos.includes(i),c=RB[v.d[i%n]],kx=bos?kayma(S):0;x.fillStyle=bos&&!son?"#fff3c4":c[0];x.strokeStyle=bos?(son?"#22b573":"#e08a00"):c[1];x.lineWidth=bos?3:2;x.save();if(bos&&!son)x.setLineDash([5,4]);x.beginPath();x.roundRect(X+kx,116,30,44,5);x.fill();x.stroke();x.restore();if(bos&&!son)Z.yazi(x,"?",X+15+kx,139,22,"#a35f00")}
  if(S.yard===2&&!S.coz[S.as])isikKutu(x,11,111,n*33.4,54,t,8)}});
F3.mcsr1=r=>{const K=Z.karis(r,[0,1,2,3]).slice(0,3),d=r()<.5?[K[0],K[1],K[2]]:[K[0],K[0],K[1]],b=Z.ri(r,4,6),ad=i=>RB[d[i%3]][2],c=ad(b)+", "+ad(b+1),A=[ad(b+1)+", "+ad(b),ad(b)+", "+ad(b+2),ad(b+2)+", "+ad(b),RB[K[2]][2]+", "+ad(b)].filter((q,i,L)=>q!==c&&L.indexOf(q)===i).slice(0,2);
  return FN("B","m12Battaniye",{d,bos:[b,b+1]},SK("Büyükannenin battaniyesinde iki kare sökülmüş.","Önce neyi bulmalıyız?",bakariz(r,["Tekrar eden parçayı","En büyük kareyi","Battaniyenin boyunu"]),["Renkler hangi sırayla geliyor?","Yanan parçaya bak."],"tekrar eden parçayı"),
    SK("Kareler hep aynı sırayla tekrar ediyor.","Boş iki kareye sırayla hangi renkler gelir?",bakariz(r,[c].concat(A)),["Boş karenin hemen önündeki renk ne?","Yanan parçayı baştan söyle."],c),"Sırayla "+c)}}

}catch(e){console.error("FIN3 parça 1_2.js",e)}
try{/* 1_3.js */
// 3 Mart finali · kurabiye ve süt (C: Çöz→Kontrol et)
sahne2("m13Sofra",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,c0=S.coz[0],son=S.coz[1],u=c0?Z.yum((t-c0-10)/30):0,s=Math.ceil(v.n/2);zemin(x,206,"#fdf3dc","#c98d4b",16);x.fillStyle="#e2ad6c";x.fillRect(0,20,360,170);
  for(let i=0;i<v.n;i++){const st=Math.floor(i/s),X=8+(i%s+.5)*(344/s),Y=st?186:102;x.fillStyle="#fff";x.strokeStyle="#c9b38a";x.lineWidth=2;x.beginPath();x.ellipse(X-13,Y-8,25,11,0,0,TAU);x.fill();x.stroke();Z.spr(x,"hr_cookie",X-13,Y-17,28);const h=i<v.k;if(h||c0)Z.spr(x,"hr_glass_of_milk",X+20,Y-24,40,{al:h?1:u});else{x.save();x.strokeStyle="#e08a00";x.lineWidth=2.6;x.setLineDash([5,4]);x.beginPath();x.roundRect(X+8+(S.as?0:kayma(S)),Y-42,24,34,5);x.stroke();x.restore()}
    if(S.yard===2&&!S.coz[S.as]&&(S.as||!h))isikKutu(x,X+5,Y-46,30,42,t,7)}
  if(c0)etiket(x,(v.n-v.k)+" bardak daha",180,16,150,26,{zemin:"#ffd85c",cizgi:"#c99700"})}});
F3.mesle1=r=>{const n=Z.ri(r,8,10),k=Z.ri(r,3,4),c=n-k;return FN("C","m13Sofra",{n,k},SK("Her kurabiyenin yanına bir bardak süt konacak.","Kaç bardak daha gerekir?",sayiSik2(r,c,n,[c-1,c+1,k]),["Hangi kurabiyenin sütü yok?","Yanan boş yerleri say."],c+" bardak"),
  SK(c+" bardak daha koyduk.","Yettiğini nasıl anlarız?",bakariz(r,["Her kurabiyeyi bir bardakla eşleriz.","Yalnız kurabiyeleri sayarız.","Bardakları yan yana dizeriz."]),["Boşta kalan kurabiye var mı?","Yanan yerlere bak."]),n+" kurabiye, "+n+" bardak")};

}catch(e){console.error("FIN3 parça 1_3.js",e)}
try{/* 1_4.js */
// 4 Mart finali · köy otobüsü (A: Anla→Çöz)
sahne2("m14Otobus",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,son=S.coz[1],C=ma1Oyun.CIZ;C.cayir(x,360,206,"cayir",{ufuk:120,tb:26});x.fillStyle="#7d8590";x.fillRect(0,166,360,40);x.strokeStyle="#fff";x.lineWidth=3;x.setLineDash([16,12]);x.beginPath();x.moveTo(0,187);x.lineTo(360,187);x.stroke();x.setLineDash([]);
  Z.nesne(x,"hr_bus_stop",196,166,104);C.saat(x,72,78,58,v.h+(son?v.k*Z.yum((t-son)/40):0),0);if(S.coz[0]&&!son)etiket(x,"şimdi "+v.h+".00",72,152,118,28,{cizgi:"#2f74c4",k:2.4});etiket(x,v.k+" saat sonra",290,40,126,34,{zemin:"#fff3c4",cizgi:"#e08a00",k:3});if(son)Z.spr(x,"hr_minibus",lerp(420,288,Z.yum((t-son-14)/40)),158,96);
  if(S.yard===2&&!S.coz[S.as])S.as?isikKutu(x,227,22,126,36,t,9):isikKutu(x,10,16,124,124,t,60)}});
F3.mhoroz1=r=>{const h=Z.ri(r,3,6),k=Z.ri(r,3,4),c=h+k,s=n=>n+".00",u=(c,L)=>{const q=sayiSik2(r,c,L[0],L);return{siklar:q.siklar.map(s),dogru:q.dogru}};return FN("A","m14Otobus",{h,k},SK("Ada durakta. Köy otobüsü "+k+" saat sonra gelecek.","Saat şimdi kaç?",u(h,[12,h+1,h-1]),["Kısa turuncu ibre neyi gösteriyor?","Yanan saate bak."],h+".00"),
  SK("Saat şimdi "+s(h)+". Otobüs "+k+" saat sonra gelecek.","Otobüs saat kaçta gelir?",u(c,[k,c+1,c-1]),["Saymaya hangi saatten başlarsın?","Yanan yazıya bak, üstüne say."],s(c)),"Otobüs saat "+s(c)+"'"+Z.ek(c,"de").split("'")[1]+" gelir")};

}catch(e){console.error("FIN3 parça 1_4.js",e)}
try{/* 1_5.js */
// 5 Mart finali · okul askısı (C: Çöz→Kontrol et)
sahne2("m15Aski",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,son=S.coz[1];zemin(x,206,"#e8f1fb","#d9b98c",186);[78,166].forEach(y=>{x.fillStyle="#b07a42";x.fillRect(14,y-72,332,12)});
  for(let i=0;i<10;i++){const X=46+(i%5)*67,Y=i<5?18:106,var_=v.dolu.includes(i);x.strokeStyle="#6b4a24";x.lineWidth=4;x.lineCap="round";x.beginPath();x.arc(X,Y+4,6,0,Math.PI);x.stroke();if(var_)Z.spr(x,"hr_coat",X,Y+40,60);else if(son)Z.yazi(x,"✓",X,Y+34,26,"#1f7a55");
    if(S.yard===2&&!S.coz[S.as]&&(S.as?true:!var_))isikKutu(x,X-26,Y-6,52,78,t,7)}
  if(S.coz[0])etiket(x,(10-v.dolu.length)+" çocuk aldı",280,193,150,26,{zemin:"#ffd85c",cizgi:"#c99700"})}});
F3.tmar1cikar=r=>{const k=Z.ri(r,3,4),c=10-k,dolu=Z.karis?Z.karis(r,[0,1,2,3,4,5,6,7,8,9]).slice(0,k):[1,4,6,8].slice(0,k);return FN("C","m15Aski",{dolu},SK("Sabah 10 askının her birinde bir mont vardı. Bazı çocuklar montunu alıp bahçeye çıktı.","Kaç çocuk montunu aldı?",sayiSik2(r,c,k,[c-1,c+1]),["Montu alınan askı boş kalır.","Yanan boş askıları say."],c+" çocuk"),
  SK(c+" mont alındı, "+k+" mont kaldı.","Doğru mu diye nasıl bakarız?",bakariz(r,[c+" ile "+k+" toplanınca 10 eder mi?",c+" ile "+k+" aynı sayı mı?","10, "+Z.ek(k,"den")+" büyük mü?"]),["Alınan ve kalan montlar birlikte sabahki montlardır.","Yanan askıların hepsini say."]),c+" + "+k+" = 10")};

}catch(e){console.error("FIN3 parça 1_5.js",e)}
try{/* 1_6.js */
// 6 Mart finali · kardeş payı (B: Planla→Çöz)
sahne2("m16Kestane",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,son=S.coz[1],u=son?Z.yum((t-son)/36):0;zemin(x,206,"#fdf0d8","#d9a066",176);const Q=[["Ada",v.a,8],["Can",v.b,186]];Q.forEach((q,j)=>{x.fillStyle="#fffaf0";x.strokeStyle="#c08a4a";x.lineWidth=3;x.beginPath();x.roundRect(q[2],36,166,146,16);x.fill();x.stroke();etiket(x,q[0],q[2]+83,20,86,28,{zemin:j?"#d7ebff":"#ffdfe6",cizgi:j?"#2f74c4":"#c9486a"})
  });Q.slice().reverse().forEach((q,k)=>{const j=1-k;
    for(let i=0;i<q[1];i++){const g=!j&&i>=v.a-v.d;let X=q[2]+26+(i%4)*38,Y=62+Math.floor(i/4)*42;if(g){const h=v.b+i-(v.a-v.d);X=lerp(X,186+26+(h%4)*38,u);Y=lerp(Y,62+Math.floor(h/4)*42,u)-Math.sin(u*Math.PI)*22}Z.spr(x,"hr_chestnut",X,Y,34)}
    if(S.yard===2&&!S.coz[S.as]&&!j)isikKutu(x,q[2]+7,42,152,136,t,3)})}});
F3.msep1=r=>{const d=2,b=Z.ri(r,3,5),a=b+4,s=SK("Ada'da "+a+", Can'da "+b+" kestane var. İkisinde eşit olsun istiyorlar.","Önce neyi bulmalıyız?",bakariz(r,["Ada'da kaç tane fazla var?","En büyük kestane hangisi?","Kestaneler kaç gün yeter?"]),["Eşit olması için kimden kime kestane geçer?","Can'daki kadarını ayır, kalana bak."],"Ada'da 4 fazla");return FN("B","m16Kestane",{a,b,d},s,
  SK("Ada'da 4 kestane fazla. İkisinde eşit olacak.","Ada, Can'a kaç kestane vermeli?",sayiSik2(r,d,4,[1,3]),["Ada verince kendisininki azalır, Can'ınki çoğalır.","Fazla olan 4 kestaneyi ikisine paylaştır."],"2 kestane"),"İkisinde de "+(b+2)+" kestane oldu")};

}catch(e){console.error("FIN3 parça 1_6.js",e)}
try{/* 1_7.js */
// 7 Mart finali · doğum günü (A: Anla→Çöz), takvimde gösterilir
sahne2("m17Dogum",{H:206,kutu:()=>Array.from({length:14},(_,i)=>[i+1,16+(i%7)*47,62+Math.floor(i/7)*68,46,64]),ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fff6e2","#e7c48c",198);x.fillStyle="#fffef8";x.strokeStyle="#b9ae93";x.lineWidth=2;x.beginPath();x.roundRect(8,12,344,188,10);x.fill();x.stroke();x.fillStyle="#d9483b";x.beginPath();x.roundRect(8,12,344,40,[10,10,0,0]);x.fill();Z.yazi(x,"MART",180,33,22,"#fff");
  m17G.forEach(i=>{const X=16+(i%7)*47,Y=62+Math.floor(i/7)*68,n=i+1,bug=n===v.b,dg=S.coz[1]&&n===v.b+v.k;x.fillStyle=bug&&S.coz[0]?"#d7ebff":dg?"#ffe3ec":"#f6f1e4";x.strokeStyle=bug&&S.coz[0]?"#2f74c4":S.vur===n&&!S.coz[S.as]?"#6a3fe0":"#d8ccb0";x.lineWidth=bug&&S.coz[0]?3.4:2;x.beginPath();x.roundRect(X,Y,44,60,7);x.fill();x.stroke();Z.yazi(x,n,X+22,Y+(dg?14:30),dg?18:22,"#14264d");if(dg)Z.spr(x,"hr_birthday_cake",X+22,Y+40,34);
    if(S.yard===2&&!S.coz[S.as]&&(S.as?n>v.b&&n<=v.b+v.k:n>=v.b-1&&n<=v.b+1))isikKutu(x,X,Y,44,60,t,7)})}});
const m17G=Array.from({length:14},(_,i)=>i);
F3.mtak1=r=>{const b=Z.ri(r,4,6),k=Z.ri(r,4,5);return FN("A","m17Dogum",{b,k},TK("Bugün "+b+" Mart. Ada'nın doğum günü "+k+" gün sonra.","Takvimde bugünü göster.",b,[k,b+1],["Bugün ayın kaçı?","Yanan günlere bak. "+b+" yazanı bul."],b+" Mart"),
  TK("Ada'nın doğum günü "+k+" gün sonra.","Doğum gününü göster.",b+k,[b+k-1,b+k+1],["Saymaya yarından başla.","Yanan günleri sırayla say."],(b+k)+" Mart"),"Doğum günü "+(b+k)+" Mart")};

}catch(e){console.error("FIN3 parça 1_7.js",e)}
try{/* 1_8.js */
// 8 Mart finali · merdivenden inen Can (B: Planla→Çöz)
sahne2("m18Merdiven",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,son=S.coz[1],u=son?Z.yum((t-son)/50):0;zemin(x,206,"#eaf3fb","#c9b38a",196);const w=22,b=i=>({x:4+(i-1)*w,y:190-i*9.6});for(let i=1;i<=16;i++){const q=b(i);x.fillStyle=i%2?"#d9a86a":"#cf9a55";x.strokeStyle="#7a4a1c";x.lineWidth=1.4;x.fillRect(q.x,q.y,w,200-q.y);x.strokeRect(q.x,q.y,w,200-q.y)}
  const i=v.b-v.k*u,q=b(i),B=b(v.b);Z.spr(x,"hr_cat",q.x+w/2,q.y-20-(son&&u<1?Math.abs(Math.sin(t/4))*6:0),42);etiket(x,"şimdi "+v.b+". basamak",96,28,180,32,{cizgi:"#2f74c4",k:2.4});etiket(x,v.k+" basamak inecek",96,68,180,32,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});if(S.yard===2&&!S.coz[S.as])isikKutu(x,S.as?b(v.b-v.k).x+w:4,S.as?B.y-2:50,S.as?v.k*w:184,S.as?v.k*9.6+12:36,t,6)}});
F3.tmar1trak=r=>{const b=Z.ri(r,12,14),k=Z.ri(r,4,5),c=b-k;return FN("B","m18Merdiven",{b,k},SK("Kedi Boncuk "+b+". basamakta. "+k+" basamak inecek.","Önce neye karar vermeliyiz?",bakariz(r,["Sayı azalacak mı, çoğalacak mı?","Boncuk ne renk?","Merdiven neyden yapılmış?"]),["Boncuk yukarı mı çıkıyor, aşağı mı iniyor?","Yanan yazıyı oku."],"Sayı azalacak"),
  SK("Boncuk iniyor, sayı azalacak.","Boncuk hangi basamağa gelir?",sayiSik2(r,c,b+k,[c-1,c+1]),[Z.ek(b,"den")+" geriye doğru say.","Yanan basamakları birer birer say."],c+". basamak"),b+" − "+k+" = "+c)};

}catch(e){console.error("FIN3 parça 1_8.js",e)}
try{/* 1_9.js */
// 9 Mart finali · bayram çantası (C: Çöz→Kontrol et)
sahne2("m19Canta",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,son=S.coz[1],u=son?Z.yum((t-son)/34):0;zemin(x,206,"#f3e6f7","#c98d4b",42);Z.spr(x,"hr_backpack",82,96,130);etiket(x,"toplam "+v.n,82,186,128,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});for(let i=0;i<v.d;i++)Z.spr(x,"hr_chocolate_bar",190+(i%4)*46,58+Math.floor(i/4)*60,46);if(S.coz[0]&&!son)etiket(x,"çantada "+(v.n-v.d),82,30,136,30,{zemin:"#ffd85c",cizgi:"#c99700"});if(son)for(let i=0;i<v.n-v.d;i++)Z.spr(x,"hr_chocolate_bar",ara_(82,190+((v.d+i)%4)*46,u),ara_(96,58+Math.floor((v.d+i)/4)*60,u),ara_(30,46,u));
  if(S.yard===2&&!S.coz[S.as])S.as?(isikKutu(x,12,12,140,36,t,8),isikKutu(x,166,28,186,124,t,8)):isikKutu(x,166,28,186,124,t,8)}});
const ara_=(a,b,u)=>a+(b-a)*u;
F3.mkoli1=r=>{const n=Z.ri(r,10,12),d=Z.ri(r,5,6),c=n-d;return FN("C","m19Canta",{n,d},SK("Ece'nin "+n+" çikolatası var. "+d+" tanesi masada, kalanı çantada.","Çantada kaç çikolata var?",sayiSik2(r,c===d?c:c,n,[c-1,c+1]),["Masadakilerden başla, "+Z.ek(n,"e")+" kadar say.","Yanan çikolataların üstüne say."],c+" çikolata"),
  SK("Çantada "+c+", masada "+d+" çikolata.","Doğru mu diye nasıl bakarız?",bakariz(r,["İkisini toplarız, "+n+" eder mi?","Yalnız masadakileri sayarız.","Çantanın büyüklüğüne bakarız."]),["Çantadakiler ve masadakiler birlikte kaç olmalı?","Yanan iki yeri topla."],"İkisini toplarız"),d+" + "+c+" = "+n)};

}catch(e){console.error("FIN3 parça 1_9.js",e)}
try{/* 1_10.js */
// 10 Mart finali · apartman katları (A: Anla→Çöz)
sahne2("m110Kat",{H:206,kutu:()=>[5,4,3,2,1].map((k,i)=>[k,86,6+i*39,190,38]),ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#cfe9f8","#a5d46e",200);[5,4,3,2,1].forEach((k,i)=>{const Y=6+i*39,da=S.coz[1]&&k===v.c,bas=S.coz[0]&&k===v.b;x.fillStyle=da?"#d8f3df":bas?"#ffe9a8":"#f6e3c4";x.strokeStyle=S.vur===k&&!S.coz[S.as]?"#6a3fe0":"#a8743a";x.lineWidth=2.4;x.fillRect(86,Y,190,38);x.strokeRect(86,Y,190,38);[0,1,2,3].forEach(j=>{x.fillStyle="#7ec4e8";x.strokeStyle="#5d7d92";x.lineWidth=1.6;x.fillRect(132+j*35,Y+8,22,21);x.strokeRect(132+j*35,Y+8,22,21)});if(S.coz[1]||k===1)Z.yazi(x,k+".",108,Y+20,19,"#5d3616");if(bas)Z.spr(x,"hr_cat",143,Y+19,26);if(da)Z.spr(x,"hr_bouquet",213,Y+19,28);if(S.yard===2&&!S.coz[S.as]&&(S.as?k>v.b&&k<=v.c:k<=v.b))isikKutu(x,88,Y+2,186,34,t,6)});}});
F3.mkuzu1=r=>{const b=Z.ri(r,2,3),k=Z.ri(r,1,2),c=b+k;return FN("A","m110Kat",{b,c},TK("Kedi Pamuk "+b+". katta oturuyor. En alttaki kat 1. kat.","Pamuk'un katına dokun.",b,[b+1,6-b===b?1:6-b],["Saymaya en alttan başla.","Yanan katları aşağıdan yukarı say."],b+". kat"),
  TK("Ninesi Pamuk'tan "+k+" kat yukarıda oturuyor.","Ninesinin katına dokun.",c,[c-1===b?b-1:c-1,c+1>5?1:c+1],["Pamuk'un katından yukarı say.","Yanan katları say."],c+". kat"),"Ninesi "+c+". katta")};

}catch(e){console.error("FIN3 parça 1_10.js",e)}
try{/* 1_11.js */
// 11 Mart finali · kapıdaki ayakkabılar (C: Çöz→Kontrol et)
sahne2("m111Ayak",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fbeed3","#b98148",60);x.fillStyle="#c9483b";x.beginPath();x.roundRect(10,74,340,124,12);x.fill();x.strokeStyle="#ffe0a8";x.lineWidth=3;x.stroke();const s=Math.ceil(v.n/2);for(let i=0;i<v.n;i++){const X=180+((i%s)-(((i<s?s:v.n-s)-1)/2))*106,Y=104+Math.floor(i/s)*58;[-20,20].forEach(d=>Z.spr(x,"hr_running_shoe",X+d,Y,38));if(S.coz[1])Z.yazi(x,(i+1)*2,X,Y-26,18,"#fff");if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-45,Y-22,90,44,t,7)}etiket(x,v.n+" misafir",S.coz[0]?100:180,32,140,32,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.6});if(S.coz[0])etiket(x,v.n*2+" ayakkabı",264,32,136,28,{zemin:"#ffd85c",cizgi:"#c99700"})}});
F3.mcvc1=r=>{const n=Z.ri(r,4,6),c=2*n;return FN("C","m111Ayak",{n},SK(n+" misafir geldi. Her biri bir çift ayakkabısını kapıda çıkardı.","Kapıda kaç ayakkabı var?",sayiSik2(r,c,n,[c-2,c+2,c-1]),["Bir çift kaç ayakkabıdır?","Yanan çiftleri 2'şer say."],c+" ayakkabı"),
  SK(c+" ayakkabı bulduk.","Doğru mu diye nasıl bakarız?",bakariz(r,["Çiftleri 2'şer sayarız.","Yalnız misafirleri sayarız.","Ayakkabıları 5'er sayarız."]),["Ayakkabılar kaçar kaçar duruyor?","Yanan çiftlere bak."],"2'şer sayarız"),n+" çift, "+c+" ayakkabı")};

}catch(e){console.error("FIN3 parça 1_11.js",e)}
try{/* 1_12.js */
// 12 Mart finali · iki kalemlik (B: Planla→Çöz)
sahne2("m112Kalem",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#d9b98c",190);[["Can",v.a,0],["Su",v.b,1]].forEach(q=>{const Y=52+q[2]*92;etiket(x,q[0],38,Y,62,32,{zemin:q[2]?"#ffdfe6":"#d7ebff",cizgi:q[2]?"#c9486a":"#2f74c4",k:2.4});for(let i=0;i<q[1];i++){const X=92+i*29;Z.spr(x,"hr_crayon",X,Y,50,{renk:undefined,rot:-.78});if(S.coz[1]&&!q[2]&&i>=v.b)isarCer(x,{coz:[1]},X-14,Y-32,28,64,8)}});if(S.coz[0]){x.strokeStyle="#5b3fd6";x.lineWidth=2.6;x.setLineDash([5,5]);for(let i=0;i<v.b;i++){x.beginPath();x.moveTo(92+i*29,80);x.lineTo(92+i*29,116);x.stroke()}x.setLineDash([])}if(S.yard===2&&!S.coz[S.as]){if(S.as)isikKutu(x,92+v.b*29-15,18,(v.a-v.b)*29+2,68,t,8);else{isikKutu(x,4,34,68,36,t,8);isikKutu(x,4,126,68,36,t,8)}}}});
F3.mhav1=r=>{const b=Z.ri(r,4,5),k=Z.ri(r,3,4),a=b+k;return FN("B","m112Kalem",{a,b},SK("Can'da "+a+", Su'da "+b+" boya kalemi var. Can'da kaç kalem fazla, bulacağız.","Nasıl bulabiliriz?",bakariz(r,["Kalemleri birer birer eşleştiririz.","Bütün kalemleri birlikte sayarız.","Kalemlerin boyunu ölçeriz."]),["Eşi olmayan kalemler neyi gösterir?","Bir Can'dan, bir Su'dan al. Ne artar?"],"Birer birer eşleştiririz"),
  SK("Kalemleri eşleştirdik.","Can'da kaç kalem fazla?",sayiSik2(r,k,a,[k-1,k+1]),["Su'nun kalemleri nerede bitiyor?","Yanan kalemleri say."],k+" kalem"),a+" − "+b+" = "+k+" fazla")};

}catch(e){console.error("FIN3 parça 1_12.js",e)}
try{/* 1_13.js */
// 13 Mart finali · okul dolabı (A: Anla→Çöz)
sahne2("m113Dolap",{H:206,kutu(S){return S.v.L.map((n,i)=>[n,8+(i%5)*70,8+Math.floor(i/5)*98,64,90])},ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#dbe7ef","#b9b09c",200);v.L.forEach((n,i)=>{const X=8+(i%5)*70,Y=8+Math.floor(i/5)*98,uy=n>v.a,dg=S.coz[1]&&n===v.c;x.fillStyle=dg?"#d8f3df":S.coz[0]&&!uy?"#b8c3cc":"#5fa8f5";x.strokeStyle=S.vur===n&&!S.coz[S.as]?"#6a3fe0":"#2f5f8f";x.lineWidth=2.4;x.beginPath();x.roundRect(X,Y,64,90,6);x.fill();x.stroke();x.fillStyle="rgba(20,50,90,.4)";[0,1,2].forEach(k=>x.fillRect(X+16,Y+46+k*8,32,3));etiket(x,n,X+32,Y+22,40,28,{cizgi:"#2f5f8f",k:2});if(dg)Z.spr(x,"hr_backpack",X+32,Y+62,42);if(S.yard===2&&!S.coz[S.as]&&(S.as?uy&&n<=v.c+2:n>=v.a-1&&n<=v.a+1))isikKutu(x,X+2,Y+2,60,86,t,6)})}});
F3.msayi1=r=>{const c=Z.ri(r,13,17),a=c-1,L=Array.from({length:10},(_,i)=>c-5+i);return FN("A","m113Dolap",{L,c,a},SK("Ali'nin dolabı "+Z.ek(a,"den")+" büyük, "+Z.ek(c+1,"den")+" küçük.",a+" numaralı dolap onun olabilir mi?",bakariz(r,["Hayır, daha büyük olmalı.","Evet, tam o dolap.","Hayır, daha küçük olmalı."]),["“"+Z.ek(a,"den")+" büyük” derken "+a+" sayısı da sayılır mı?","Yanan dolaplardan ortadakine, "+Z.ek(a,"e")+" bak."],"Daha büyük olmalı"),
  TK("Dolap "+Z.ek(a,"den")+" büyük, "+Z.ek(c+1,"den")+" küçük.","Ali'nin dolabına dokun.",c,[c+1,a],[Z.ek(a,"den")+" sonra hangi sayı gelir?",a+" ile "+(c+1)+" arasında tek sayı var."],c+" numara"),"Ali'nin dolabı "+c)};

}catch(e){console.error("FIN3 parça 1_13.js",e)}
try{/* 1_14.js */
// 14 Mart finali · kitabın boyu (C: Çöz→Kontrol et)
sahne2("m114Kitap",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,w=44,x0=180-v.n*w/2;zemin(x,206,"#f3e9d6","#c98d4b",150);x.fillStyle="rgba(60,40,10,.25)";x.fillRect(x0+3,34,v.n*w,82);const g=x.createLinearGradient(0,30,0,112);g.addColorStop(0,"#4f8fd0");g.addColorStop(1,"#2f5f9f");x.fillStyle=g;x.beginPath();x.roundRect(x0,28,v.n*w,82,5);x.fill();x.strokeStyle="#1f3f70";x.lineWidth=2.4;x.stroke();x.fillStyle="#fff";x.beginPath();x.roundRect(180-60,50,120,38,6);x.fill();Z.yazi(x,"Masallar",180,70,19,"#22314d");for(let i=0;i<v.n;i++){const X=x0+(i+.5)*w;Z.spr(x,"hr_pencil",X,138,33,{rot:.78});if(S.coz[0])sayac(x,i+1,X,178,12);if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-w/2+2,116,w-4,44,t,6)}}});
F3.mkur1=r=>{const n=Z.ri(r,5,7);return FN("C","m114Kitap",{n},SK("Ece kitabın altına kısa kalemler dizdi.","Kitap kaç kalem boyunda?",sayiSik2(r,n,n+2,[n-1,n+1]),["Kitabın başından sonuna kadar olan kalemleri say.","Yanan kalemleri birer birer say."],n+" kalem"),
  SK("Kitap "+n+" kalem boyunda.","Ölçü ne zaman doğru olur?",bakariz(r,["Kalemler bitişik ve aynı boydaysa","Kalemlerin arası açıksa","Kalemler üst üsteyse"]),["Arada boşluk kalırsa ne olur?","Yanan kalemler nasıl duruyor?"],"Bitişik ve aynı boy"),"Kitap "+n+" kalem boyunda")};

}catch(e){console.error("FIN3 parça 1_14.js",e)}
try{/* 1_15.js */
// 15 Mart finali · okul servisi (A: Anla→Çöz)
sahne2("m115Servis",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;ma1Oyun.CIZ.cayir(x,360,206,"cayir",{ufuk:92,tb:24});x.fillStyle="#7d8590";x.fillRect(0,158,360,48);x.strokeStyle="#fff";x.lineWidth=3;x.setLineDash([16,12]);x.beginPath();x.moveTo(0,182);x.lineTo(360,182);x.stroke();x.setLineDash([]);Z.spr(x,"hr_bus",180,130,130);etiket(x,"serviste "+v.a,180,28,140,32,{cizgi:"#2f74c4",k:2.4});etiket(x,v.b+" bindi",56,92,98,30,{zemin:"#dcf3d8",cizgi:"#2f9152",k:2.4});etiket(x,v.c+" indi",304,92,98,30,{zemin:"#ffe3cc",cizgi:"#d9661f",k:2.4});okK(x,96,116,1,.4,"#2f9152",1.1);okK(x,264,116,1,-.4,"#d9661f",1.1);if(S.coz[1])etiket(x,"şimdi "+(v.a+v.b-v.c),180,186,126,30,{zemin:"#ffd85c",cizgi:"#c99700"});if(S.yard===2&&!S.coz[S.as])S.as?(isikKutu(x,106,10,148,36,t,9),isikKutu(x,4,74,104,36,t,9),isikKutu(x,252,74,104,36,t,9)):(isikKutu(x,4,74,104,36,t,9),isikKutu(x,252,74,104,36,t,9))}});
F3.mgir1=r=>{const a=Z.ri(r,6,8),b=Z.ri(r,4,5),c=Z.ri(r,2,3),s=a+b-c;return FN("A","m115Servis",{a,b,c},SK("Serviste "+a+" çocuk var. Durakta "+b+" çocuk bindi, "+c+" çocuk indi.","Durakta ne oldu?",bakariz(r,["Binenler inenlerden çok.","İnenler binenlerden çok.","Kimse binmedi."]),["Kaç çocuk bindi, kaç çocuk indi?","Yanan iki yazıyı karşılaştır."],"Binenler çok"),
  SK("Serviste "+a+" çocuk vardı. "+b+" bindi, "+c+" indi.","Şimdi serviste kaç çocuk var?",sayiSik2(r,s,a+b,[s-1,s+1,a]),["Önce binenleri ekle.","Sonra inenleri çıkar."],s+" çocuk"),a+" + "+b+" − "+c+" = "+s)};

}catch(e){console.error("FIN3 parça 1_15.js",e)}
try{/* 1_16.js */
// 16 Mart finali · on kapaklı kavanoz (B: Planla→Çöz)
sahne2("m116Kapak",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,son=S.coz[1],u=son?Z.yum((t-son)/30):0;zemin(x,206,"#e8f1fb","#d9b98c",186);for(let i=0;i<10;i++){const X=40+(i%5)*70,Y=58+Math.floor(i/5)*72;x.strokeStyle="#5d7d92";x.lineWidth=2.4;x.fillStyle="#fff";x.beginPath();x.arc(X,Y,29,0,TAU);x.fill();x.stroke();if(i<v.a||son)Z.spr(x,"hr_glowing_star",X,Y,46,{al:i<v.a?1:u});if(S.yard===2&&!S.coz[S.as]&&(S.as?i>=v.a:true))isikKutu(x,X-29,Y-29,58,58,t,29)}etiket(x,"10 yıldız: sınıf pikniği",180,190,236,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.mtam1=r=>{const a=Z.ri(r,6,8),c=10-a;return FN("B","m116Kapak",{a},SK("Sınıf 10 yıldız toplayınca pikniğe gidecek. Şimdi "+a+" yıldızları var.","Önce neyi bulmalıyız?",bakariz(r,[Z.ek(10,"e")+" kaç yıldız kaldığını","Yıldızların ne renk olduğunu","Piknikte ne yeneceğini"]),["Piknik için kaç yıldız gerekiyor?","Boş yuvarlaklar neyi gösterir?"],"10'a kaç kaldığını"),
  SK("Sınıfın "+a+" yıldızı var, 10 olmalı.","Kaç yıldız daha gerek?",sayiSik2(r,c,a,[c-1,c+1]),[Z.ek(a,"den")+" 10'a kadar say.","Yanan boş yuvarlakları say."],c+" yıldız"),a+" + "+c+" = 10")};

}catch(e){console.error("FIN3 parça 1_16.js",e)}
try{/* 1_17.js */
// 17 Mart finali · asansör (C: Çöz→Kontrol et)
sahne2("m117Asansor",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,son=S.coz[0],u=son?Z.yum((t-son)/40):0;zemin(x,206,"#e9eef5","#b9b09c",198);x.fillStyle="#8f9dab";x.fillRect(30,8,96,190);x.fillStyle="#dfe6ee";x.fillRect(36,12,84,184);const y=30+u*110;x.fillStyle="#5fa8f5";x.strokeStyle="#2f5f8f";x.lineWidth=2.4;x.beginPath();x.roundRect(42,y,72,64,6);x.fill();x.stroke();Z.spr(x,"hr_dog",78,y+36,46);etiket(x,v.b-Math.round(v.k*u)+". kat",78,y-12,74,25,{cizgi:"#22314d",k:2});etiket(x,"şimdi "+v.b+". kat",244,52,176,36,{cizgi:"#2f74c4",k:2.4});etiket(x,v.k+" kat iniyor",244,102,176,36,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});okK(x,244,154,0,1,"#e08a00",1.8);if(S.yard===2&&!S.coz[S.as]){isikKutu(x,152,32,184,40,t,9);isikKutu(x,152,82,184,40,t,9)}}});
F3.tmar1kuzu=r=>{const b=Z.ri(r,11,14),k=Z.ri(r,4,5),c=b-k;return FN("C","m117Asansor",{b,k},SK("Karabaş asansörle "+b+". kattan "+k+" kat aşağı iniyor.","Kaçıncı katta durur?",sayiSik2(r,c,b+k,[c+1,c-1]),[Z.ek(b,"den")+" geriye doğru say.","Her katta bir eksilt, "+k+" kez."],c+". kat"),
  SK(c+". katta durdu dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,[Z.ek(c,"den")+" "+k+" kat yukarı sayarız.",b+" ile "+Z.ek(k,"i")+" toplarız.","Karabaş'ın rengine bakarız."]),["Geri çıkarsa nereye gelmeli?",c+" + "+k+" kaç eder?"],"Yukarı sayarız"),b+" − "+k+" = "+c)};

}catch(e){console.error("FIN3 parça 1_17.js",e)}
try{/* 1_18.js */
// 18 Mart finali · bahçedeki sıralar (A: Anla→Çöz)
sahne2("m118Bahce",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;ma1Oyun.CIZ.cayir(x,360,206,"cayir",{ufuk:44,tb:12});for(let i=0;i<10+v.b;i++){const s=i<10?0:1,j=s?i-10:i,X=26+j*34,Y=s?166:102;ma1Oyun.CIZ.sprG(x,"hr_deciduous_tree",X,Y,42,{yon:"h"});if(S.yard===2&&!S.coz[S.as]&&(S.as?true:!s)&&i%5===0&&!(s&&j>=v.b))isikKutu(x,X-17,Y-46,Math.min(5,s?v.b-j:5)*34,50,t,8)}if(S.coz[0])etiket(x,"10",30,34,44,28,{zemin:"#ffd85c",cizgi:"#c99700"});etiket(x,"okul bahçesi",200,24,150,30,{cizgi:"#2f9152",k:2.4})}});
F3.mbilm1=r=>{const b=Z.ri(r,3,7),n=10+b;return FN("A","m118Bahce",{b},SK("Bahçeye iki sıra ağaç dikildi. Üst sıra tam doldu.","Üst sırada kaç ağaç var?",sayiSik2(r,10,8,[9,11]),["Üst sıradaki ağaçları tek tek say.","Beşer beşer sayabilirsin."],"10 ağaç"),
  SK("Üst sırada 10, alt sırada "+b+" ağaç var.","Bahçede kaç ağaç var?",(()=>{const q=sayiSik(r,n,[b,n-1]);return q})(),["10'dan başla, alt sıradakileri say.","Bir onluk ve "+b+" birlik kaç eder?"],n+" ağaç"),"10 + "+b+" = "+n)};

}catch(e){console.error("FIN3 parça 1_18.js",e)}
try{/* 1_19.js */
// 19 Mart finali · sınıfın meyvesi (C: Çöz→Kontrol et)
sahne2("m119Oy",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#2f5148","#a8682c",198);x.strokeStyle="#a8682c";x.lineWidth=8;x.strokeRect(4,4,352,196);v.L.forEach((q,i)=>{const Y=42+i*62;x.fillStyle="#fff";x.beginPath();x.arc(44,Y,25,0,TAU);x.fill();Z.spr(x,q[0],44,Y,40);x.save();x.strokeStyle="#fff7dc";x.lineWidth=4;x.lineCap="round";for(let j=0;j<q[1];j++){const d=Math.floor(j/5),e=j%5,X=94+d*52;x.beginPath();if(e<4){x.moveTo(X+e*9,Y-18);x.lineTo(X+e*9,Y+18)}else{x.moveTo(X-6,Y+12);x.lineTo(X+33,Y-12)}x.stroke()}x.restore();if(S.coz[0]&&i===v.i)etiket(x,q[1]+" oy",308,Y,72,30,{zemin:"#ffd85c",cizgi:"#c99700"});if(S.yard===2&&!S.coz[S.as]&&i===v.i)isikKutu(x,82,Y-26,184,52,t,8)})}});
F3.mcet1=r=>{const M=karSik_(r,[0,1,2]).map(i=>[["hr_red_apple","elma"],["hr_banana","muz"],["hr_strawberry","çilek"]][i]),i=Z.ri(r,0,2),n=Z.ri(r,11,13),D=karSik_(r,[Z.ri(r,4,5),Z.ri(r,7,9)]);let k=0;const L=M.map((m,j)=>[m[0],j===i?n:D[k++]]);return FN("C","m119Oy",{L,i},SK("Sınıf sevdiği meyveye oy verdi. Oylar çeteleyle yazıldı.",buyuk(M[i][1])+" kaç oy aldı?",sayiSik2(r,n,n-5>5?n-5:n+5,[n-1,n+1]),["Bağlı bir demet kaç oydur?","Demetleri 5, 10 diye say, tekleri ekle."],n+" oy"),
  SK(buyuk(M[i][1])+" "+n+" oy aldı dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,["Demetleri 5'er, tekleri birer sayarız.","Yalnız demetleri sayarız.","Demetleri birer birer sayarız."]),["Demette kaç çizgi var?","Tek kalan çizgileri de unutma."],"5'er, sonra birer"),buyuk(M[i][1])+": 5 + 5 + "+(n-10)+" = "+n)};

}catch(e){console.error("FIN3 parça 1_19.js",e)}
try{/* 1_20.js */
// 20 Mart finali · yoldaki levhalar (A: Anla→Çöz)
sahne2("m120Levha",{H:206,kutu(S){return S.v.L.map((q,i)=>[i,2+i*71,14,70,130])},ciz(x,S){const v=S.v,t=S.t;ma1Oyun.CIZ.cayir(x,360,206,"cayir",{ufuk:110,tb:26});x.fillStyle="#7d8590";x.fillRect(0,164,360,42);x.strokeStyle="#fff";x.lineWidth=3;x.setLineDash([16,12]);x.beginPath();x.moveTo(0,185);x.lineTo(360,185);x.stroke();x.setLineDash([]);const Y=["#f06a62","#5fa8f5","#5cc67f","#ffc23f"];v.L.forEach((q,i)=>{const X=37+i*71,s=S.isar.includes(i);x.fillStyle="#6b7280";x.fillRect(X-3,78,6,86);x.save();x.translate(X,58);x.fillStyle=Y[i%4];x.strokeStyle="#fff";x.lineWidth=4;x.beginPath();if(q==="u"){x.moveTo(0,-32);x.lineTo(33,26);x.lineTo(-33,26);x.closePath()}else if(q==="k")x.rect(-27,-27,54,54);else if(q==="d")x.rect(-33,-19,66,38);else x.arc(0,0,29,0,TAU);x.fill();x.stroke();x.restore();if(s)isarCer(x,S,X-35,20,70,76,12);if(S.yard===2&&!S.coz[S.as]&&(S.as||q==="u"))isikKutu(x,X-34,22,68,72,t,10)})}});
F3.msekil1=r=>{const L=karSik_(r,[0,1,2,3,4]).map(i=>["u","u","k","d","c"][i]),U=L.map((q,i)=>q==="u"?i:-1).filter(i=>i>=0),B=L.map((q,i)=>i).filter(i=>!U.includes(i));return FN("A","m120Levha",{L},AN("Yol kenarına yeni levhalar dikildi.","Üçgen levhaların hepsini göster.",U,[[U[0],B[0]],[B[1]]],["Üçgenin kaç köşesi vardır?","Yanan levhalara bak."],"2 üçgen"),
  SK("Levhalardan ikisi üçgen, biri kare, biri dikdörtgen, biri daire.","Köşesi olmayan levha hangisi?",bakariz(r,["Daire","Üçgen","Kare"]),["Parmağını levhanın kenarında gezdir.","Hangisinde hiç köşe yok?"],"Daire"),"2 üçgen, 1 kare, 1 dikdörtgen, 1 daire")};

}catch(e){console.error("FIN3 parça 1_20.js",e)}
try{/* 1_21.js */
// 21 Mart finali · ağaç dikme günü (B: Planla→Çöz)
sahne2("m121Agac",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;ma1Oyun.CIZ.cayir(x,360,206,"cayir",{ufuk:40,tb:12});const s=v.n>4?Math.ceil(v.n/2):v.n;for(let i=0;i<v.n;i++){const st=Math.floor(i/s),ad=st?v.n-s:s,X=180+((i%s)-(ad-1)/2)*114,Y=v.n>4?(st?196:122):160;x.fillStyle="#a5753f";x.beginPath();x.roundRect(X-52,Y-34,104,36,10);x.fill();for(let j=0;j<5;j++)Z.spr(x,"hr_seedling",X-40+j*20,Y-24,25);if(S.coz[1])Z.yazi(x,(i+1)*5,X,Y-52,19,"#22314d");if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-52,Y-40,104,42,t,9)}etiket(x,v.n+" grup",60,22,96,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.mtav1=r=>{const n=Z.ri(r,4,6),c=5*n;return FN("B","m121Agac",{n},SK(n+" grup çocuk fidan dikti. Her grup 5 fidan dikti.","Bütün fidanları nasıl kolay sayarız?",bakariz(r,["Grupları 5'er 5'er sayarız.","Yalnız grupları sayarız.","Fidanların boyunu ölçeriz."]),["Her grupta kaç fidan var?","Yanan her grup 5 fidan."],"5'er sayarız"),
  SK("Her grupta 5 fidan var, "+n+" grup. 5'er sayıyoruz.","Kaç fidan dikildi?",sayiSik2(r,c,c-5,[c+5,n+5]),["5, 10 diye say, her grup için bir kez.","Son gruba gelince hangi sayıdasın?"],c+" fidan"),n+" grup: "+Array.from({length:n},(_,i)=>5*(i+1)).join(", "))};

}catch(e){console.error("FIN3 parça 1_21.js",e)}
try{/* 1_22.js */
// 22 Mart finali · simitçi (A: Anla→Çöz)
sahne2("m122Simit",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#c98d4b",138);[["hr_cookie",v.a,92],["hr_glass_of_milk",v.b,268]].forEach(q=>{Z.spr(x,q[0],q[2],66,88);etiket(x,q[1]+" lira",q[2],132,92,34,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.6,px:19});if(S.yard===2&&!S.coz[S.as])isikKutu(x,q[2]-49,114,98,36,t,9)});Z.yazi(x,"+",180,72,34,"#14264d");if(S.coz[1])etiket(x,"toplam "+(v.a+v.b)+" lira",180,182,170,32,{zemin:"#d8f3df",cizgi:"#22b573",k:3})}});
F3.mkum1=r=>{const a=Z.ri(r,7,9),b=Z.ri(r,4,6),c=a+b;return FN("A","m122Simit",{a,b},SK("Ela bir kurabiye, bir bardak süt alacak.","Hangisi daha pahalı?",bakariz(r,["Kurabiye","Süt","İkisi aynı"]),["Etiketlerdeki sayılara bak.",a+" mi büyük, "+b+" mi?"],"Kurabiye"),
  SK("Kurabiye "+a+" lira, süt "+b+" lira.","Ela ikisine kaç lira öder?",sayiSik2(r,c,a-b,[c-1,c+1]),["İki fiyatı topla.",Z.ek(a,"den")+" başla, "+b+" tane daha say."],c+" lira"),a+" + "+b+" = "+c+" lira")};

}catch(e){console.error("FIN3 parça 1_22.js",e)}
try{/* 1_23.js */
// 23 Mart finali · kitap rafı (B: Planla→Çöz)
sahne2("m123Raf",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,K=["#5fa8f5","#5cc67f","#ff9d3d","#a67bee","#f06a62"],son=S.coz[0],g=10-v.a;zemin(x,206,"#f3e9d6","#d9b98c",196);[98,184].forEach(y=>{x.fillStyle="#8a5a2b";x.fillRect(20,y,320,9)});const kit=(X,y,i)=>{x.fillStyle=K[i%5];x.strokeStyle="rgba(40,30,60,.55)";x.lineWidth=1.6;x.beginPath();x.roundRect(X,y-58,26,58,3);x.fill();x.stroke();x.fillStyle="rgba(255,255,255,.7)";x.fillRect(X+4,y-46,18,5)};const n=v.a+(son?g:0);for(let i=0;i<10;i++){if(i<n)kit(30+i*30,98,i);else{x.strokeStyle="#a89c82";x.lineWidth=2;x.setLineDash([5,4]);x.strokeRect(31+i*30,42,24,55);x.setLineDash([]);if(S.yard===2&&!S.coz[S.as])isikKutu(x,30+i*30,40,26,58,t,4)}}for(let i=0;i<v.b-(son?g:0);i++)kit(30+i*30,184,i+3);etiket(x,"üst raf 10 kitap alır",180,20,220,28,{cizgi:"#2f74c4",k:2.2})}});
F3.mon101=r=>{const a=Z.ri(r,7,8),b=Z.ri(r,5,6),c=a+b;return FN("B","m123Raf",{a,b},SK("Üst rafta "+a+", alt rafta "+b+" kitap var.","Toplamı kolay bulmak için ne yapalım?",bakariz(r,["Alttan alıp üst rafı 10 yapalım.","Üst raftan alta kitap indirelim.","Kitapları renklerine ayıralım."]),["Üst rafta kaç boş yer var?","Yanan boş yerler dolunca üst raf 10 olur."],"Üst rafı 10 yapalım"),
  SK("Üst rafı 10 yaptık, kalanlar altta.","Toplam kaç kitap var?",sayiSik2(r,c,10,[c-1,c+1]),["10'un üstüne altta kalanları ekle.",Z.ek(b,"den")+" "+(10-a)+" gidince kaç kalır?"],c+" kitap"),"10 + "+(c-10)+" = "+c)};

}catch(e){console.error("FIN3 parça 1_23.js",e)}
try{/* 1_24.js */
// 24 Mart finali · sinema koltuğu (A: Anla→Çöz)
sahne2("m124Koltuk",{H:206,kutu(S){return S.v.L.map((n,i)=>[n,4+i*50.5,66,48,110])},ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#3a2f57","#8a3a4a",166);x.fillStyle="#fff";x.beginPath();x.roundRect(70,10,220,42,6);x.fill();Z.yazi(x,"Çocuk Filmi",180,32,20,"#3a2f57");v.L.forEach((n,i)=>{const X=28+i*50.5,a=n===v.c-1||n===v.c+1,d=S.coz[1]&&n===v.c,s=S.isar.includes(n)||(S.vur===n&&S.as&&!S.coz[1]);x.fillStyle=d?"#22b573":a&&S.coz[0]?"#5fa8f5":"#d9483b";x.strokeStyle=s?"#ffd43b":"#5d1a14";x.lineWidth=s?4.4:2.2;x.beginPath();x.roundRect(X-22,78,44,56,[14,14,4,4]);x.fill();x.stroke();x.beginPath();x.roundRect(X-23,130,46,24,6);x.fill();x.stroke();etiket(x,n,X,104,36,27,{cizgi:"#5d1a14",k:1.8});if(a&&S.coz[0])Z.yazi(x,n<v.c?"Can":"Su",X,168,18,"#fff");if(d)Z.yazi(x,"Ali",X,168,18,"#fff");if(S.yard===2&&!S.coz[S.as]&&(S.as?n===v.c||a:a))isikKutu(x,X-22,76,44,80,t,8)})}});
F3.mkomsu1=r=>{const c=Z.ri(r,12,16),b=c-Z.ri(r,2,4),L=Array.from({length:7},(_,i)=>b+i);return FN("A","m124Koltuk",{L,c},AN("Can "+(c-1)+" numarada, Su "+(c+1)+" numarada oturuyor.","Can ile Su'nun koltuklarını göster.",[c-1,c+1],[[c-1,c],[c+1]],["Koltukların üstündeki numaralara bak.","Yanan iki koltuğa bak."],(c-1)+" ve "+(c+1)),
  TK("Ali, Can ile Su'nun tam arasında oturacak.","Ali'nin koltuğunu göster.",c,[c-2>=b?c-2:c+2,c+1],["Arasında ne demek?",(c-1)+" ile "+(c+1)+" arasında hangi sayı var?"],c+" numara"),"Ali "+c+" numaralı koltukta")};

}catch(e){console.error("FIN3 parça 1_24.js",e)}
try{/* 1_25.js */
// 25 Mart finali · tiyatro sıraları (C: Çöz→Kontrol et)
sahne2("m125Seyir",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fbeed3","#c98d4b",196);for(let i=0;i<v.n;i++){const s=Math.floor(i/10),j=i%10,X=40+j*31+(s?6:0),Y=66+s*74;Z.spr(x,"hr_chair",X,Y,40);if(S.coz[1])Z.yazi(x,i+1,X,Y-30,17.2,"#22314d");if(S.yard===2&&!S.coz[S.as]&&j===0)isikKutu(x,X-17,Y-24,s?v.n%10*31+4:314,48,t,9)}etiket(x,"üst sırada 10",268,186,150,28,{cizgi:"#2f74c4",k:2.2})}});
F3.mtah1=r=>{const b=Z.ri(r,8,9),n=10+b;return FN("C","m125Seyir",{n},SK("Salonda sandalyeler dizilmiş. İlk sıra tam 10.","Yaklaşık kaç sandalye var?",sayiSik(r,20,[10,30]),["İkinci sıra da neredeyse dolu.","Yanan iki sıraya bak: 10 ve 10'a yakın."],"Yaklaşık 20"),
  SK("Yaklaşık 20 dedik.","Tam sayıyı nasıl buluruz?",bakariz(r,["10'dan sonra ikinci sırayı tek tek sayarız.","Yalnız ilk sırayı sayarız.","Sandalyelerin rengine bakarız."]),["İlk sıra zaten 10. Sonra ne yapmalı?","Yanan ikinci sırayı say."],"10'un üstüne sayarız"),"10 + "+b+" = "+n+", yaklaşık 20")};

}catch(e){console.error("FIN3 parça 1_25.js",e)}
try{/* 1_26.js */
// 26 Mart finali · doğru otobüs (A: Anla→Çöz)
sahne2("m126Otobus",{H:206,kutu(S){return S.v.L.map((n,i)=>[n,4+i*118,80,116,96])},ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#cfe9f8","#7d8590",150);etiket(x,"“"+v.soz+" numaralı otobüse bin.”",180,30,320,38,{cizgi:"#2f74c4",k:2.6,px:18});v.L.forEach((n,i)=>{const X=62+i*118,d=S.coz[1]&&n===v.c,s=S.vur===n&&!S.coz[1];Z.spr(x,"hr_bus",X,132,86);etiket(x,n,X,88,48,30,{zemin:d?"#d8f3df":"#fff",cizgi:d?"#22b573":s?"#6a3fe0":"#22314d",k:d||s?3.6:2.4,px:20});if(S.yard===2&&!S.coz[S.as]&&S.as)isikKutu(x,X-26,71,52,34,t,8)});if(S.yard===2&&S.as===0&&!S.coz[0])isikKutu(x,22,12,316,36,t,9)}});
F3.mokun1=r=>{const b=Z.ri(r,3,8),c=10+b,O=["","bir","iki","üç","dört","beş","altı","yedi","sekiz","dokuz"],L=karSik_(r,[c,b,c+1]);return FN("A","m126Otobus",{L,c,soz:"On "+O[b]},SK("Can'ın annesi bir not yazdı.","“On "+O[b]+"” kaç onluk, kaç birlik?",bakariz(r,["1 onluk "+b+" birlik",b+" onluk 1 birlik","0 onluk "+b+" birlik"]),["“On” sözü bir onluk demek.","Yanan notu oku. On, sonra "+O[b]+"."],"1 onluk "+b+" birlik"),
  TK("Not: 1 onluk "+b+" birlik.","Can'ın bineceği otobüse dokun.",c,[b,c+1],["1 onluk 10 eder, üstüne "+b+" ekle.","Otobüslerin üstündeki sayılara bak."],c+" numara"),"On "+O[b]+" = "+c)};

}catch(e){console.error("FIN3 parça 1_26.js",e)}
try{/* 1_27.js */
// 27 Mart finali · kule yapımı (B: Planla→Çöz)
sahne2("m127Kule",{H:206,kutu(S){return S.v.L.map((n,i)=>[n,6+i*62,130,58,66])},ciz(x,S){const v=S.v,t=S.t,K=["#5fa8f5","#5cc67f","#ff9d3d","#a67bee"],s=v.L.slice().sort((a,b)=>b-a);zemin(x,206,"#f3e9d6","#d9b98c",196);v.L.forEach((n,i)=>{const j=S.sec.indexOf(n),yer=S.coz[1]||j>=0,X=35+i*62;if(!yer){x.fillStyle=K[i];x.strokeStyle="rgba(40,30,60,.6)";x.lineWidth=2;x.beginPath();x.roundRect(X-27,150,54,42,6);x.fill();x.stroke();Z.yazi(x,n,X,172,22,"#fff");if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-28,148,56,46,t,8)}});const D=S.coz[1]?s:S.sec;D.forEach((n,j)=>{const i=v.L.indexOf(n),w=96-j*14,Y=156-j*36;x.fillStyle=K[i];x.strokeStyle="rgba(40,30,60,.6)";x.lineWidth=2;x.beginPath();x.roundRect(302-w/2,Y,w,34,6);x.fill();x.stroke();Z.yazi(x,n,302,Y+18,20,"#fff")});etiket(x,"en altta en büyük",126,30,196,32,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});x.fillStyle="#8a5a2b";x.fillRect(248,191,108,6)}});
F3.tmar1kuyruk=r=>{const a=Z.ri(r,16,19),L=karSik_(r,[a,a-5,Z.ri(r,6,8),Z.ri(r,2,4)]),s=L.slice().sort((p,q)=>q-p);return FN("B","m127Kule",{L},SK("Mert bloklardan kule yapacak. En büyük sayı en altta olacak.","Bloklara hangi sırayla dokunmalı?",bakariz(r,["Büyükten küçüğe","Küçükten büyüğe","Renklerine göre"]),["Kulede ilk konan blok nerede durur?","Yanan sayılara bak. En alta hangisi gelir?"],"Büyükten küçüğe"),
  SR("Kule en büyük sayıyla başlıyor.","Bloklara büyükten küçüğe dokun.",s,["Kalanların en büyüğünü ara.","Onluğu olan sayılar daha büyüktür."],s.join(", ")),s.join(", "))};

}catch(e){console.error("FIN3 parça 1_27.js",e)}
try{/* 1_28.js */
// 28 Mart finali · boncuk kolye (C: Çöz→Kontrol et)
sahne2("m128Boncuk",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,K=["#f06a62","#5fa8f5"];zemin(x,206,"#f3eefb","#d9b98c",196);const dz=(Y,n,r)=>{x.strokeStyle="#8a7b5a";x.lineWidth=3;x.beginPath();x.moveTo(16,Y);x.lineTo(16+n*31+14,Y);x.stroke();for(let i=0;i<n;i++){const X=38+i*31;const g=x.createRadialGradient(X-4,Y-5,2,X,Y,15);g.addColorStop(0,"#fff");g.addColorStop(.35,K[r]);g.addColorStop(1,r?"#2f74c4":"#b5302b");x.fillStyle=g;x.beginPath();x.arc(X,Y,14,0,TAU);x.fill()}};dz(62,10,0);dz(138,v.b,1);if(S.coz[0])etiket(x,"10",340,28,36,26,{zemin:"#ffd85c",cizgi:"#c99700"});if(S.yard===2&&!S.coz[S.as]){isikKutu(x,18,42,326,40,t,18);isikKutu(x,18,118,v.b*31+8,40,t,18)}}});
F3.monk1=r=>{const b=Z.ri(r,3,8),n=10+b;return FN("C","m128Boncuk",{b},SK("Ece'nin kolyesinde bir dizide 10 kırmızı, bir dizide mavi boncuklar var.","Kolyede kaç boncuk var?",sayiSik2(r,n,b,[n-1,n+1]),["Kırmızılar tam 10. Üstüne mavileri say.","Yanan iki diziyi topla."],n+" boncuk"),
  SK("Kolyede "+n+" boncuk var dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,["1 onluk ve "+b+" birlik "+n+" eder mi?","Yalnız mavileri sayarız.","Boncukların rengini söyleriz."]),["Kırmızı dizi kaç onluk?","Yanan iki diziye bak: onluk ve birlikler."],"1 onluk "+b+" birlik"),"10 + "+b+" = "+n)};

}catch(e){console.error("FIN3 parça 1_28.js",e)}
try{/* 1_29.js */
// 29 Mart finali · iki zar (A: Anla→Çöz)
sahne2("m129Zar",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e3f2ea","#a8743a",46);const zar=(X,n,b)=>{x.fillStyle="rgba(40,40,40,.25)";x.beginPath();x.roundRect(X-42,58,90,90,16);x.fill();x.fillStyle="#fff";x.strokeStyle="#22314d";x.lineWidth=3;x.beginPath();x.roundRect(X-45,52,90,90,16);x.fill();x.stroke();if(b){x.fillStyle="#7ec4e8";x.strokeStyle="#2f74a4";x.lineWidth=3;x.beginPath();x.moveTo(X-38,46);x.lineTo(X+38,46);x.lineTo(X+52,150);x.lineTo(X-52,150);x.closePath();x.fill();x.stroke();Z.yazi(x,"?",X,100,46,"#14264d");return}const P={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]}[n];x.fillStyle="#c2410c";P.forEach(q=>{x.beginPath();x.arc(X+q[0]*24,97+q[1]*26,9,0,TAU);x.fill()})};zar(110,v.a);zar(250,v.b,!S.coz[1]);Z.yazi(x,"+",180,98,34,"#14264d");etiket(x,"toplam "+v.h,180,24,150,32,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.6,px:19});if(S.yard===2&&!S.coz[S.as]){isikKutu(x,64,50,92,94,t,16);if(S.as)isikKutu(x,104,7,152,34,t,9)}}});
F3.mcift1=r=>{const h=Z.ri(r,8,10),a=Z.ri(r,h-6<3?3:h-6,6),b=h-a;return FN("A","m129Zar",{a,b,h},SK("Efe iki zar attı, toplam "+h+" geldi. İkinci zar bardağın altında kaldı.","Görünen zar kaç?",sayiSik2(r,a,h,[a-1,a+1]),["Zarın üstündeki noktaları say.","Yanan zara bak."],a),
  SK("Görünen zar "+a+", toplam "+h+".","Gizli zar kaç?",sayiSik2(r,b,a===b?h:a,[b-1,b+1]),[Z.ek(a,"den")+" "+Z.ek(h,"e")+" kadar say.",a+" ile hangi sayı "+h+" eder?"],b),a+" + "+b+" = "+h)};

}catch(e){console.error("FIN3 parça 1_29.js",e)}
try{/* 1_30.js */
// 30 Mart finali · iki takım (C: Çöz→Kontrol et)
sahne2("m130Takim",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e3f2ea","#a5d46e",120);[["Mavi",v.a,"#2f74c4",0],["Kırmızı",v.b,"#c9483b",1]].forEach(q=>{const Y=54+q[3]*96;etiket(x,q[0],50,Y,82,30,{cizgi:q[2],k:2.6});for(let i=0;i<v.a;i++){const X=106+i*26,d=i<q[1],e=!d&&S.coz[0];if(d||e){x.fillStyle=e?"#f0958a":q[2];x.strokeStyle="#fff";x.lineWidth=2;x.beginPath();x.arc(X,Y-10,8,0,TAU);x.fill();x.stroke();x.beginPath();x.roundRect(X-10,Y,20,24,[9,9,3,3]);x.fill();x.stroke()}else{x.strokeStyle="#8a9a8b";x.lineWidth=2;x.setLineDash([4,4]);x.beginPath();x.roundRect(X-10,Y-18,20,42,9);x.stroke();x.setLineDash([]);if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-12,Y-20,24,46,t,8)}}});if(S.yard===2&&S.as&&!S.coz[1]){isikKutu(x,92,32,v.a*26+4,50,t,10);isikKutu(x,92,128,v.a*26+4,50,t,10)}}});
F3.mesit1=r=>{const a=Z.ri(r,8,9),k=Z.ri(r,2,4),b=a-k;return FN("C","m130Takim",{a,b},SK("Mavi takımda "+a+", kırmızı takımda "+b+" çocuk var. Maç için takımlar eşit olmalı.","Kırmızı takıma kaç çocuk daha gelmeli?",sayiSik2(r,k,b===k?a:b,[k-1,k+1]),["Hangi takımda boş yer var?","Yanan boş yerleri say."],k+" çocuk"),
  SK("Kırmızı takıma "+k+" çocuk geldi.","Eşit olduğunu nasıl anlarız?",bakariz(r,[b+" + "+k+" ile "+a+" aynı mı?","Forma renkleri aynı mı?","Topun rengi güzel mi?"]),["İki takımın sayısını karşılaştır.",b+" ile "+Z.ek(k,"i")+" topla."],"Sayılar aynı mı"),b+" + "+k+" = "+a)};

}catch(e){console.error("FIN3 parça 1_30.js",e)}
try{/* 1_31.js */
// 31 Mart finali · eldivenler (B: Planla→Çöz)
sahne2("m131Eldiven",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#d9b98c",190);x.strokeStyle="#8a7b5a";x.lineWidth=3;x.beginPath();x.moveTo(4,44);x.quadraticCurveTo(180,60,356,44);x.stroke();const g=340/v.n;for(let i=0;i<v.n;i++){const X=10+(i+.5)*g;[-1,1].forEach(j=>Z.spr(x,"hr_gloves",X+j*g*.21,76,Math.min(40,g*.42)));x.fillStyle="#e08a00";[-1,1].forEach(j=>x.fillRect(X+j*g*.21-2.5,47,5,13));if(S.coz[1])Z.yazi(x,2*(i+1),X,122,20,"#22314d");if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-g/2+3,44,g-6,58,t,9)}etiket(x,v.n+" çocuk, her birinin bir çifti",180,172,270,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.mbac1=r=>{const n=Z.ri(r,4,7),c=2*n;return FN("B","m131Eldiven",{n},SK(n+" çocuk eldivenlerini ipe astı. Her çocuğun bir çift eldiveni var.","İpteki eldivenleri nasıl kolay sayarız?",bakariz(r,["Çiftleri 2'şer sayarız.","Yalnız çocukları sayarız.","Eldivenleri 5'er sayarız."]),["Bir çift kaç eldiven eder?","Yanan her yerde 2 eldiven var."],"2'şer sayarız"),
  SK("Çiftleri 2'şer sayıyoruz, "+n+" çift var.","İpte kaç eldiven var?",sayiSik2(r,c,n,[c-2,c+2]),["2, 4, 6 diye devam et.","Her çift için bir kez 2 ekle."],c+" eldiven"),n+" çift = "+c+" eldiven")};

}catch(e){console.error("FIN3 parça 1_31.js",e)}
try{/* 2_1.js */
// 1 Mart finali · kavanozdaki paralar (A: Anla→Çöz)
sahne2("m21Raf",{H:206,kutu(S){return S.v.L.map((q,i)=>[q,4+i*88,34,86,150])},ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fbeed3","#d9b98c",186);x.fillStyle="#a8682c";x.fillRect(0,150,360,12);v.L.forEach((q,i)=>{const X=47+i*88,s=S.sec.indexOf(q);Z.spr(x,"hr_jar",X,98,100);for(let k=0;k<Math.round(q/10);k++)Z.spr(x,"hr_coin",X-15+(k%3)*15,137-Math.floor(k/3)*12,17);etiket(x,q+" TL",X,170,76,30,{cizgi:"#8a5a2b",k:2.4});
    if(S.as===0&&S.coz[0]&&q===v.az)isarCer(x,S,X-41,38,82,148);if(s>=0||S.coz[1])rozet(x,S,(S.coz[1]?v.L.slice().sort((a,b)=>a-b).indexOf(q):s)+1,X+30,46);if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-39,154,78,32,t,7)})}});
F3.tmar2sira=r=>{const a=Z.ri(r,2,4),b=Z.ri(r,a+3,8),L0=[a*10+b,b*10+a,(a+1)*10,(a+1)*10+Z.ri(r,b>6?1:6,b>6?5:9)],L=karSik_(r,[...new Set(L0)]),s=L.slice().sort((p,q)=>p-q);return FN("A","m21Raf",{L,az:s[0]},TK("Sınıfın dört kavanozunda para birikti.","En az para olan kavanozu göster.",s[0],[s[1],s[3]],["Kavanozun altındaki sayılara bak.","Önce onlukları karşılaştır."],s[0]+" TL"),
  SR("Kavanozlar rafa azdan çoğa dizilecek.","Kavanozlara azdan çoğa doğru sırayla dokun.",s,["Kalanların en azını bul.","Onluklar aynıysa birliklere bak."],s.join(", ")),"Azdan çoğa: "+s.join(", "))};
function karSik_(r,L){const a=L.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}if(a.every((v,i)=>!i||v>a[i-1]))a.reverse();return a}

}catch(e){console.error("FIN3 parça 2_1.js",e)}
try{/* 2_2.js */
// 2 Mart finali · ders zili (C: Çöz→Kontrol et)
sahne2("m22Zil",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#d9b98c",186);x.fillStyle="#2f6b52";x.strokeStyle="#a8682c";x.lineWidth=7;x.beginPath();x.roundRect(186,24,160,104,6);x.fill();x.stroke();Z.yazi(x,"Beden dersi",266,60,20,"#fff");Z.yazi(x,"zil çalınca",266,92,18,"#e8f5e9");ma1Oyun.CIZ.saat(x,92,96,74,v.h,30);Z.spr(x,"hr_bell",222,160,44,{rot:S.coz[0]?Math.sin(t/4)*.25:0});Z.spr(x,"hr_basketball",310,162,44);if(S.yard===2&&!S.coz[S.as])isikKutu(x,S.as?62:18,S.as?112:20,S.as?60:148,S.as?50:152,t,S.as?8:70);if(S.coz[0])etiket(x,v.h+".30",92,190,92,28,{zemin:"#ffd85c",cizgi:"#c99700"})}});
F3.tmar2defter=r=>{const h=Z.sec(r,[8,9,10,1,2]),c=h+".30",g=h%12+1,L=bakariz(r,[c,g+".30",h+".00"]);return FN("C","m22Zil",{h},SK("Zil tam bu anda çaldı.","Saat kaçı gösteriyor?",L,["Kısa ibre hangi iki sayının arasında?","Kısa ibre "+h+" ile "+g+" arasında. "+Z.ek(h,"i")+" geçmiş."],c),
  SK("Saat "+c+" dedik.","Buçuk olduğunu nasıl anlarız?",bakariz(r,["Uzun ibre 6'nın üstünde.","Uzun ibre 12'nin üstünde.","Kısa ibre 6'nın üstünde."]),["Mor uzun ibre nereyi gösteriyor?","Yanan yere bak."],"Uzun ibre 6'da"),"Zil saat "+c+"'da çaldı")};

}catch(e){console.error("FIN3 parça 2_2.js",e)}
try{/* 2_3.js */
// 3 Mart finali · orman gezisi (B: Planla→Çöz)
sahne2("m23Gezi",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;ma1Oyun.CIZ.cayir(x,360,206,"cayir",{ufuk:86,tb:26});[[26,60],[332,66],[296,48]].forEach(q=>ma1Oyun.CIZ.sprG(x,"hr_evergreen_tree",q[0],108,q[1],{yon:"h"}));Z.spr(x,"hr_tent",92,146,104);Z.spr(x,"hr_backpack",28,178,40);etiket(x,"1 hafta ve "+v.k+" gün",262,150,176,40,{zemin:"#fff3c4",cizgi:"#e08a00",k:3,px:19});if(S.coz[0])etiket(x,"1 hafta = 7 gün",262,190,170,28,{cizgi:"#2f9152",k:2.4});if(S.yard===2&&!S.coz[S.as])isikKutu(x,172,128,180,44,t,10)}});
F3.tmar2birim=r=>{const k=Z.ri(r,3,6),c=7+k;return FN("B","m23Gezi",{k},SK("Kamp 1 hafta ve "+k+" gün sürecek. Kaç gün olduğunu bulacağız.","Önce neyi bilmeliyiz?",bakariz(r,["1 haftada kaç gün olduğunu","Çadırın kaç kişilik olduğunu","Ormanda kaç ağaç olduğunu"]),["Süre hafta ve gün diye yazılmış. Hepsini güne çevireceğiz.","Yanan yazıda hangi söz gün değil?"],"1 hafta kaç gün"),
  SK("1 hafta 7 gündür. Kamp 1 hafta ve "+k+" gün.","Kamp kaç gün sürecek?",sayiSik2(r,c,k+1,[c-1,c+1]),["7 günün üstüne ne eklenir?","7'den başla, "+k+" gün say."],c+" gün"),"7 + "+k+" = "+c+" gün")};

}catch(e){console.error("FIN3 parça 2_3.js",e)}
try{/* 2_4.js */
// 4 Mart finali · çanı duyan Ada (C: Çöz→Kontrol et)
sahne2("m24Can",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;ma1Oyun.CIZ.cayir(x,360,206,"aksam",{ufuk:120,tb:34});ma1Oyun.CIZ.sprG(x,"hr_house",66,150,92,{yon:"h"});Z.spr(x,"hr_bell",300,58,70,{rot:Math.sin(t/5)*.18});for(let i=0;i<v.h;i++)etiket(x,"dan",40+(i%5)*70,(v.h>5?160:172)+Math.floor(i/5)*32,58,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});etiket(x,"saat başı: saat kadar çalar",160,28,226,30,{px:16,cizgi:"#2f74c4",k:2.2});etiket(x,"buçukta: 1 kez",186,64,170,30,{px:16,cizgi:"#2f74c4",k:2.2});if(S.yard===2&&!S.coz[S.as])S.as?isikKutu(x,81,11,194,34,t,9):isikKutu(x,6,144,346,v.h>5?62:44,t,9)}});
F3.tmar2bilmece=r=>{const h=Z.ri(r,4,7);return FN("C","m24Can",{h},SK("Ada evde. Köyün çanı "+h+" kez çaldı.","Saat kaç?",bakariz(r,[h+".00",h+".30","1.00"]),["Buçukta çan kaç kez çalar?","Çanları say, tabeladaki kurala bak."],h+".00"),
  SK("Saat "+h+".00 dedik.","Doğru olduğunu nasıl anlarız?",bakariz(r,["Çan tam saatte saat kadar çalar.","Çan buçukta "+h+" kez çalar.","Çan her zaman 1 kez çalar."]),["Tabelada yazan kurala bak.","Yanan tabelayı oku."],"Tam saatte saat kadar"),h+" kez çaldı: saat "+h+".00")};

}catch(e){console.error("FIN3 parça 2_4.js",e)}
try{/* 2_5.js */
// 5 Mart finali · Can'ın sabahı (B: Planla→Çöz)
sahne2("m25Sabah",{H:206,kutu(S){return S.v.L.map((q,i)=>[q[0],4+i*88,20,86,164])},ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fff3df","#d9b98c",188);v.L.forEach((q,i)=>{const X=47+i*88,s=S.sec.indexOf(q[0]);x.fillStyle="#fffef8";x.strokeStyle=s>=0||S.coz[1]?"#6a3fe0":"#c9b38a";x.lineWidth=2.4;x.beginPath();x.roundRect(X-40,24,80,154,10);x.fill();x.stroke();Z.spr(x,q[1],X,76,58);Z.yazi(x,q[0],X,124,17.3,"#14264d");etiket(x,q[2],X,155,68,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});if(s>=0||S.coz[1])rozet(x,S,(S.coz[1]?q[3]:s)+1,X+28,34);if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-36,138,72,34,t,7)})}});
F3.tmar2kim=r=>{const h=Z.ri(r,6,7),D=[["uyanma","hr_alarm_clock",h+".00",0],["yemek","hr_sandwich",h+".30",1],["servis","hr_bus",(h+1)+".00",2],["okul","hr_backpack",(h+1)+".30",3]],L=karSik_(r,[0,1,2,3]).map(i=>D[i]);return FN("B","m25Sabah",{L},SK("Can'ın sabah işleri karışmış. Baştan sona sıraya koyacağız.","Neye bakarak sıralarız?",bakariz(r,["Kartlardaki saatlere","Resimlerin büyüklüğüne","Kartların rengine"]),["Hangi iş önce, hangisi sonra? Bunu ne söyler?","Yanan yerlere bak."],"Saatlere"),
  SR("Saatlere bakarak sıralayacağız.","Kartlara önceden sonraya doğru dokun.",D.map(q=>q[0]),["En erken saat hangisi?","Aynı saatte önce tam saat, sonra buçuk gelir."],"uyanma, yemek, servis, okul"),"Uyandı, yemek yedi, servise bindi, okula vardı")};

}catch(e){console.error("FIN3 parça 2_5.js",e)}
try{/* 2_6.js */
// 6 Mart finali · veteriner randevusu (A: Anla→Çöz)
sahne2("m26Vet",{H:206,kutu(S){return S.v.S.map((q,i)=>[q[0]+"."+q[1],6+i*118,8,112,116])},ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e9f5ee","#d9b98c",186);v.S.forEach((q,i)=>{const X=62+i*118,s=S.coz[0]&&q[0]===v.h&&q[1]===30;ma1Oyun.CIZ.saat(x,X,64,50,q[0],q[1]);if(s)isarCer(x,S,X-57,7,114,114,14);if(S.yard===2&&!S.coz[S.as]&&S.as===0)isikKutu(x,X-10,64,20,46,t,6)});Z.spr(x,"hr_dog",50,160,60,{flip:true});etiket(x,"randevu "+v.h+".30",176,162,160,38,{zemin:"#fff3c4",cizgi:"#e08a00",k:3,px:19});Z.spr(x,"hr_house_with_garden",314,158,66);if(S.yard===2&&S.as&&!S.coz[1])isikKutu(x,94,141,164,42,t,10)}});
F3.tmar2saat=r=>{const h=Z.sec(r,[2,3,4,5,7]),S_=karSik_(r,[0,1,2]).map(i=>[[h,30],[h+1,30],[h,0]][i]),c=h+".00";return FN("A","m26Vet",{h,S:S_},TK("Pati'nin veteriner randevusu saat "+h+".30'da.","Randevu saatini gösteren saate dokun.",h+".30",[(h+1)+".30",h+".0"],["Buçukta uzun ibre nerede olur?","Kısa ibre "+h+" ile "+(h+1)+" arasında olmalı."],h+".30"),
  SK("Randevu "+h+".30'da. Yol yarım saat sürüyor.","Evden kaçta çıkmalılar?",bakariz(r,[c,(h+1)+".00",h+".30"]),["Çıkış, randevudan önce mi, sonra mı?",h+".30'dan yarım saat geri git."],c),"Evden saat "+c+"'"+Z.ek(h,"de").split("'")[1]+" çıkarlar")};

}catch(e){console.error("FIN3 parça 2_6.js",e)}
try{/* 2_7.js */
// 7 Mart finali · Ada'nın kumbarası (C: Çöz→Kontrol et)
sahne2("m27Kumbara",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fdf0d8","#c98d4b",150);Z.spr(x,"hr_jar",58,92,120);v.p.forEach((q,i)=>{const s=S.coz[1]?v.p.length-1-i:i,X=150+(i%3)*76,Y=66+Math.floor(i/3)*62;ma1Oyun.CIZ.para(x,q,X,Y,68);if(S.coz[0])sayac(x,s+1,X+30,Y-20,11,S.coz[1]?"#22b573":"#6a3fe0");if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-37,Y-21,74,42,t,6)});etiket(x,"Ada",58,170,80,28,{zemin:"#ffdfe6",cizgi:"#c9486a"});if(S.coz[0])etiket(x,v.c+" TL",226,180,120,32,{zemin:"#ffd85c",cizgi:"#c99700",px:19})}});
F3.tmar2kasa=r=>{const p=Z.sec(r,[[20,20,10,5],[50,20,5,5],[20,10,10,5,5],[50,10,10,5]]),c=p.reduce((a,b)=>a+b,0);return FN("C","m27Kumbara",{p,c},SK("Ada kumbarasını açtı, paraları masaya dizdi.","Ada'nın kaç TL'si var?",sayiSik2(r,c,c-5,[c-10,c+5,c+10]),["En büyük paradan başlayıp ekle.","Yanan paraları sırayla topla."],c+" TL"),
  SK(c+" TL bulduk.","Doğru mu diye nasıl bakarız?",bakariz(r,["Bir de küçük paradan başlayıp toplarız.","Kaç tane para olduğunu sayarız.","Yalnız en büyük paraya bakarız."]),["Sırayı değiştirince toplam değişir mi?","Paraları tersten topla, aynı sayı çıkar mı?"],"Tersten toplarız"),p.slice().reverse().join(" + ")+" = "+c+" TL")};

}catch(e){console.error("FIN3 parça 2_7.js",e)}
try{/* 2_8.js */
// 8 Mart finali · yarım portakallar (B: Planla→Çöz)
sahne2("m28Portakal",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,son=S.coz[1],u=son?Z.yum((t-son)/36):0,b=v.y/2;zemin(x,206,"#fdf3dc","#d9a066",20);for(let i=0;i<v.y;i++){const s=v.y>6?4:3,X0=60+(i%s)*(240/(s-1)),Y0=54+Math.floor(i/s)*72,j=Math.floor(i/2),X1=180+(j-(b-1)/2)*84,Y1=92,X=X0+(X1-X0)*u,Y=Y0+(Y1-Y0)*u;ma1Oyun.CIZ.yariR(x,"hr_tangerine",X+(son?0:(i%2?-14:14)),Y,62,i%2)}etiket(x,v.y+" yarım",180,192,116,26,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});if(S.yard===2&&!S.coz[S.as])isikKutu(x,14,14,332,152,t,8)}});
F3.tmar2kurdele=r=>{const b=Z.ri(r,3,4),y=2*b;return FN("B","m28Portakal",{y},SK("Masada "+y+" yarım portakal var. Kaç bütün portakal kesilmiş, bulacağız.","Önce neyi bilmeliyiz?",bakariz(r,["Kaç yarım bir bütün eder?","Portakallar kaç lira?","Portakallar ne renk?"]),["İki yarımı yan yana koyunca ne olur?","Yarımları eşlemek için bunu bilmeliyiz."],"2 yarım 1 bütün eder"),
  SK("İki yarım, bir bütün portakal eder.","Kaç bütün portakal kesilmiş?",sayiSik2(r,b,y,[b-1,b+1]),["Yarımları ikişer ikişer eşle.",y+" yarımda kaç tane iki var?"],b+" bütün"),y+" yarım = "+b+" bütün")};

}catch(e){console.error("FIN3 parça 2_8.js",e)}
try{/* 2_9.js */
// 9 Mart finali · hangisi daha uzun (A: Anla→Çöz)
sahne2("m29Sure",{H:206,kutu(S){return S.v.L.map((q,i)=>[q[0],6+i*118,14,112,178])},ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#eaf0e2","#b98148",196);v.L.forEach((q,i)=>{const X=62+i*118,s=S.vur===q[0]&&!S.coz[S.as],d=S.coz[1]?q[0]===v.uz:S.coz[0]&&q[0]===v.kis;x.fillStyle=d?"#d8f3df":"#fffef8";x.strokeStyle=d?"#22b573":s?"#6a3fe0":"#c9b38a";x.lineWidth=d?4:2.4;x.beginPath();x.roundRect(X-52,20,104,166,12);x.fill();x.stroke();Z.spr(x,q[1],X,74,68);Z.yazi(x,q[0],X,128,18,"#14264d");etiket(x,q[2],X,162,92,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-46,146,92,32,t,7)})}});
F3.tmar2tahmin=r=>{const D=[Z.sec(r,[["yemek","hr_sandwich","20 dakika"],["ödev","hr_notebook","30 dakika"]]),Z.sec(r,[["film","hr_popcorn","2 saat"],["maç","hr_soccer_ball","2 saat"]]),Z.sec(r,[["kamp","hr_tent","3 gün"],["gezi","hr_backpack","2 gün"]])],L=karSik_(r,[0,1,2]).map(i=>D[i]);return FN("A","m29Sure",{L,kis:D[0][0],uz:D[2][0]},TK("Can'ın bayram planında üç iş var.","En kısa süreni göster.",D[0][0],[D[1][0],D[2][0]],["Sayılara değil, yanındaki kelimeye de bak.","Dakika mı kısa, saat mi, gün mü?"],D[0][0]),
  TK("Aynı üç işe yeniden bak.","En uzun süreni göster.",D[2][0],[D[0][0],D[1][0]],["Büyük sayı her zaman uzun süre mi demek?","Bir günde kaç saat var?"],D[2][0]),"Kısadan uzuna: "+D[0][2]+", "+D[1][2]+", "+D[2][2])};

}catch(e){console.error("FIN3 parça 2_9.js",e)}
try{/* 2_10.js */
// 10 Mart finali · misafirin süresi (C: Çöz→Kontrol et)
sahne2("m210Misafir",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fbeed3","#c98d4b",190);[[78,v.a,"geldi"],[282,v.a+v.k,"gitti"]].forEach((q,i)=>{ma1Oyun.CIZ.saat(x,q[0],80,66,q[1],0);etiket(x,q[2],q[0],172,92,30,{zemin:i?"#ffdfe6":"#d7ebff",cizgi:i?"#c9486a":"#2f74c4",k:2.4});if(S.yard===2&&!S.coz[S.as])isikKutu(x,q[0]-66,12,132,136,t,66)});Z.spr(x,"hr_teapot",180,166,52);if(S.coz[0])etiket(x,v.k+" saat",180,52,76,30,{zemin:"#ffd85c",cizgi:"#c99700"})}});
F3.tmar2tabela=r=>{const a=Z.ri(r,2,5),k=Z.ri(r,3,4),b=a+k;return FN("C","m210Misafir",{a,k},SK("Teyzeleri çaya geldi. Geldiği ve gittiği saatler duvarda.","Kaç saat kaldı?",(()=>{const q=sayiSik2(r,k,b,[k-1,k+1]);return{siklar:q.siklar.map(n=>n+" saat"),dogru:q.dogru}})(),["Geldiği saatten gittiği saate kadar say.","Kısa ibre kaç sayı ilerlemiş?"],k+" saat"),
  SK(k+" saat kaldı dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,[a+".00'"+Z.ek(a,"den").split("'")[1]+" "+k+" saat ileri sayarız.",a+" ile "+Z.ek(b,"i")+" toplarız.","Yalnız gittiği saate bakarız."]),["Sayınca gittiği saate gelir miyiz?","İki saate birden bak."],"İleri sayarız"),a+".00 → "+b+".00: "+k+" saat")};

}catch(e){console.error("FIN3 parça 2_10.js",e)}
try{/* 2_11.js */
// 11 Mart finali · hangi pasta yarım (A: Anla→Çöz)
sahne2("m211Pasta",{H:206,kutu(S){return S.v.L.map((q,i)=>[q,6+i*118,18,112,140])},ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fdeef3","#d9b98c",12);v.L.forEach((q,i)=>{const X=62+i*118,Y=86,s=S.vur===q&&!S.coz[S.as],d=S.coz[0]&&q==="e";x.fillStyle="#fff";x.strokeStyle=d?"#22b573":s?"#6a3fe0":"#c9b38a";x.lineWidth=d?5:2.6;x.beginPath();x.arc(X,Y,52,0,TAU);x.fill();x.stroke();x.fillStyle="#8a4a2a";x.beginPath();x.arc(X,Y,42,0,TAU);x.fill();if(d&&S.coz[1]){x.fillStyle="#f7a6c4";x.beginPath();x.arc(X,Y,42,v.k*Math.PI/4,v.k*Math.PI/4+Math.PI);x.fill()}x.strokeStyle="#fff3dc";x.lineWidth=4;const A=v.k*Math.PI/4;x.beginPath();if(q==="e"){x.moveTo(X+Math.cos(A)*42,Y+Math.sin(A)*42);x.lineTo(X-Math.cos(A)*42,Y-Math.sin(A)*42)}else if(q==="k"){const o=20;x.moveTo(X+o,Y-37);x.lineTo(X+o,Y+37)}else{for(let j=0;j<4;j++){x.moveTo(X,Y);x.lineTo(X+Math.cos(j*Math.PI/2+A)*42,Y+Math.sin(j*Math.PI/2+A)*42)}}x.stroke();Z.spr(x,"hr_strawberry",X+(q==="k"?-12:0),Y-(q==="k"?0:0),18);if(S.yard===2&&!S.coz[S.as]&&(S.as===0||q==="e"))isikKutu(x,X-54,Y-54,108,108,t,54)})}});
F3.tmar2bahce=r=>{const L=karSik_(r,[0,1,2]).map(i=>["e","k","d"][i]);return FN("A","m211Pasta",{L,k:Z.ri(r,1,3)},TK("Üç pasta farklı yerlerden kesildi.","İki eş parçaya bölünmüş pastayı göster.","e",["k","d"],["Kaç parça var? Parçalar eş mi?","Bir kesikle ortadan bölünmüş olanı ara."],"Ortadan kesilen"),
  SK("Bu pasta iki eş parçaya bölündü. Ece bir parçasını aldı.","Ece pastanın ne kadarını aldı?",bakariz(r,["yarısını","çeyreğini","bütününü"]),["İki eş parçadan birine ne denir?","İki tanesi bir bütün eder."],"yarısını"),"2 eş parçadan biri: yarım")};

}catch(e){console.error("FIN3 parça 2_11.js",e)}
try{/* 2_12.js */
// 12 Mart finali · çıkartma paylaşımı (B: Planla→Çöz)
sahne2("m212Cik",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,son=S.coz[1],u=son?Z.yum((t-son)/40):0,h=v.n/2,s=v.n/2;zemin(x,206,"#e8f1fb","#d9b98c",192);const K=["hr_glowing_star","hr_butterfly","hr_rocket","hr_strawberry"];if(son)[["Ada",92],["Can",268]].forEach((q,i)=>{x.fillStyle="#fffef8";x.strokeStyle=i?"#2f74c4":"#c9486a";x.lineWidth=2.6;x.beginPath();x.roundRect(q[1]-82,36,164,150,12);x.fill();x.stroke();etiket(x,q[0],q[1],20,80,28,{zemin:i?"#d7ebff":"#ffdfe6",cizgi:i?"#2f74c4":"#c9486a",k:2.2})});
  for(let i=0;i<v.n;i++){const X0=180+((i%s)-(s-1)/2)*42,Y0=74+Math.floor(i/s)*58,g=i%2,j=Math.floor(i/2),X1=(g?268:92)+((j%4)-1.5)*38,Y1=74+Math.floor(j/4)*52;Z.spr(x,K[i%4],X0+(X1-X0)*u,Y0+(Y1-Y0)*u,36)}if(!son)etiket(x,v.n+" çıkartma",180,20,140,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});if(S.yard===2&&!S.coz[S.as])isikKutu(x,8,46,344,116,t,10)}});
F3.tmar2pasta=r=>{const h=Z.ri(r,6,8),n=2*h;return FN("B","m212Cik",{n},SK("Ada ile Can "+n+" çıkartmayı yarı yarıya paylaşacak.","Paylaşmak için ne yapmalıyız?",bakariz(r,["Çıkartmaları iki eşit gruba ayırmalı.","Çıkartmaları renklere ayırmalı.","Hepsini birine vermeli."]),["Yarı yarıya ne demek?","İkisine de aynı sayıda düşmeli."],"İki eşit grup"),
  SK(n+" çıkartmayı iki eşit gruba ayırıyoruz.","Ada kaç çıkartma alır?",sayiSik2(r,h,n,[h-1,h+1]),["Bir Ada'ya, bir Can'a verirsen ne olur?",Z.ek(n,"in")+" yarısını bul."],h+" çıkartma"),Z.ek(n,"in")+" yarısı "+h)};

}catch(e){console.error("FIN3 parça 2_12.js",e)}
try{/* 2_13.js */
// 13 Mart finali · tatil valizi (A: Anla→Çöz)
sahne2("m213Valiz",{H:206,kutu(S){const v=S.v;return S.as===0?v.M.map((m,i)=>[m,5+i*88,14,86,60]):v.E.map((e,i)=>[e,8+i*117,86,110,112])},ciz(x,S){const v=S.v,t=S.t,R={ilkbahar:["#c9efb8","#5aa83c","hr_cherry_blossom"],yaz:["#ffe9a0","#d99a12","hr_sun"],sonbahar:["#ffd0a0","#cc6a1c","hr_maple_leaf"],"kış":["#d3e9fb","#3f86c4","hr_snowflake"]};zemin(x,206,"#f1eefb","#d9b98c",200);v.M.forEach((m,i)=>{const X=5+i*88,s=S.vur===m&&!S.coz[0]&&S.as===0,d=S.coz[0]&&m===v.m;x.fillStyle=R[m][0];x.strokeStyle=d?"#22b573":s?"#6a3fe0":R[m][1];x.lineWidth=d?5:2.4;x.beginPath();x.roundRect(X,14,86,60,10);x.fill();x.stroke();Z.spr(x,R[m][2],X+43,34,30);Z.yazi(x,m,X+43,62,17.3,"#14264d")});if(S.yard===2&&S.as===0&&!S.coz[0])isikKutu(x,2,10,356,68,t,8);
  v.E.forEach((e,i)=>{const X=63+i*117,s=S.vur===e&&S.as&&!S.coz[1],d=S.coz[1]&&e===v.d;x.fillStyle="#fffef8";x.strokeStyle=d?"#22b573":s?"#6a3fe0":"#c9b38a";x.lineWidth=d?5:2.4;x.beginPath();x.roundRect(X-53,88,106,104,12);x.fill();x.stroke();Z.spr(x,e,X,140,72);if(S.yard===2&&S.as&&!S.coz[1])isikKutu(x,X-50,92,100,96,t,10)})}});
F3.tmar2cicek=r=>{const D=Z.sec(r,[["Ocak","kış","kar topu oynayacak","hr_gloves",["hr_beach_with_umbrella","hr_ice_cream"]],["Temmuz","yaz","kumsala gidecek","hr_beach_with_umbrella",["hr_gloves","hr_coat"]],["Ağustos","yaz","kumsala gidecek","hr_beach_with_umbrella",["hr_coat","hr_gloves"]],["Şubat","kış","kar topu oynayacak","hr_gloves",["hr_ice_cream","hr_beach_with_umbrella"]]]),M=["ilkbahar","yaz","sonbahar","kış"],E=karSik_(r,[0,1,2]).map(i=>[D[3]].concat(D[4])[i]);return FN("A","m213Valiz",{M,m:D[1],E,d:D[3]},TK("Ali "+D[0].toLocaleLowerCase("tr")+" ayında geziye çıkacak.",D[0]+" hangi mevsimde? Göster.",D[1],M.filter(m=>m!==D[1]).slice(0,2),["Bir mevsimde üç ay vardır.",D[0]+" ayında hava nasıl olur?"],D[1]),
  TK("Mevsim "+D[1]+". Ali "+D[2]+".","Yanına ne almalı?",D[3],D[4],["Hava nasıl olacak?","Resimlere bak. Hangisi bu işte gerekir?"],"doğru eşya"),D[0]+" ayı "+D[1]+" mevsiminde")};

}catch(e){console.error("FIN3 parça 2_13.js",e)}
try{/* 2_14.js */
// 14 Mart finali · dört dilim pide (C: Çöz→Kontrol et)
sahne2("m214Pide",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,X=128,Y=100,R=80;zemin(x,206,"#fff3df","#c98d4b",186);x.fillStyle="#fff";x.strokeStyle="#c9b38a";x.lineWidth=3;x.beginPath();x.arc(X,Y,92,0,TAU);x.fill();x.stroke();for(let k=0;k<4;k++){const y=k<v.y,m=-Math.PI/4+k*Math.PI/2,b=m-Math.PI/4,cx=X+Math.cos(m)*3,cy=Y+Math.sin(m)*3;x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,b,b+Math.PI/2);x.closePath();if(y){x.strokeStyle="#c9a06a";x.lineWidth=2.4;x.setLineDash([6,5]);x.stroke();x.setLineDash([])}else{x.save();x.clip();x.fillStyle="#d9983f";x.fillRect(X-R,Y-R,R*2,R*2);x.fillStyle="#f6d58a";x.beginPath();x.arc(X,Y,R-10,0,TAU);x.fill();x.fillStyle="#c9483b";for(let j=0;j<16;j++){x.beginPath();x.arc(X-60+(j*47)%124,Y-62+(j*29)%126,5,0,TAU);x.fill()}x.restore();x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,b,b+Math.PI/2);x.closePath();x.strokeStyle="#a8682c";x.lineWidth=2.4;x.stroke()}if(S.yard===2&&!S.coz[S.as]&&(S.as||y)){const px=X+Math.cos(m)*46,py=Y+Math.sin(m)*46;isikKutu(x,px-22,py-22,44,44,t,22)}}etiket(x,v.y+" dilim yendi",288,62,132,32,{zemin:"#ffdfe6",cizgi:"#c9486a",k:2.4});if(S.coz[0])etiket(x,v.y===2?"yarım":"çeyrek",288,118,104,34,{zemin:"#ffd85c",cizgi:"#c99700",px:20})}});
F3.tmar2inek=r=>{const y=Z.ri(r,1,2),ad=y===2?"yarısı":"çeyreği";return FN("C","m214Pide",{y},SK("Pide 4 eş dilime kesildi, "+y+" dilimi yendi.","Pidenin ne kadarı yendi?",bakariz(r,[ad,y===2?"çeyreği":"yarısı","bütünü"]),["4 dilimden "+y+" tanesi eksik.","Yanan boş yere bak."],ad),
  SK("Pidenin "+ad+" yendi dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,y===2?["Kalan parça, yenenle aynı büyüklükte mi?","Pide kaç lira diye bakarız.","Kalan dilimlerin rengine bakarız."]:["Böyle 4 dilim bir bütün eder mi?","Pide kaç lira diye bakarız.","Kalan dilimlerin rengine bakarız."]),[y===2?"İki yarım birbirine eş olmalı.":"Bir bütünde kaç çeyrek vardır?","Bütün dilimleri yerinde düşün."],"Bütünle karşılaştırırız"),y===2?"4 dilimin 2'si: yarım":"4 dilimin 1'i: çeyrek")};

}catch(e){console.error("FIN3 parça 2_14.js",e)}
try{/* 2_15.js */
// 15 Mart finali · limonata sürahisi (C: Çöz→Kontrol et)
sahne2("m215Limon",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fdf6dc","#d9a066",186);const s=v.n/2;for(let i=0;i<v.n;i++){const X=180+((i%s)-(s-1)/2)*Math.min(58,330/s),Y=i<s?66:150,ic=S.coz[0]&&i<s;x.save();if(ic)x.globalAlpha=.3;Z.spr(x,"hr_cup_with_straw",X,Y,58);x.restore();if(S.yard===2&&!S.coz[S.as]&&(S.as||i<s))isikKutu(x,X-24,Y-31,48,62,t,8)}etiket(x,v.n+" bardak limonata",180,18,200,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});if(S.coz[0])etiket(x,"yarısı içildi",180,108,140,26,{zemin:"#ffdfe6",cizgi:"#c9486a"})}});
F3.tmar2sepet=r=>{const h=Z.sec(r,[4,8]),n=2*h;return FN("C","m215Limon",{n},SK("Masada "+n+" bardak limonata var. Çocuklar yarısını içti.","Kaç bardak içildi?",sayiSik2(r,h,n-2,[h-1,h+1]),["İki eşit sıra yap. Biri içildi.","Yanan sıradaki bardakları say."],h+" bardak"),
  SK(h+" bardak içildi dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,["Kalanlar da "+h+" mi diye bakarız.","Bardakların rengine bakarız.","Bardakları üst üste dizeriz."]),["Yarım, iki eşit parçadan biridir.",h+" + "+h+" kaç eder?"],"Kalan da "+h),h+" + "+h+" = "+n)};

}catch(e){console.error("FIN3 parça 2_15.js",e)}
try{/* 2_16.js */
// 16 Mart finali · koşu yarışı (A: Anla→Çöz)
sahne2("m216Yaris",{H:206,kutu(S){return S.v.L.map((q,i)=>[q,8+i*117,104,110,98])},ciz(x,S){const v=S.v,t=S.t;ma1Oyun.CIZ.cayir(x,360,206,"cayir",{ufuk:34,tb:10});[["Ada",v.a,40],["Can",v.b,78]].forEach((q,i)=>{x.fillStyle="#d9764a";x.fillRect(0,q[2]-15,360,30);x.strokeStyle="#fff";x.lineWidth=2;x.strokeRect(-4,q[2]-15,368,30);etiket(x,q[0],36,q[2],58,24,{zemin:i?"#d7ebff":"#ffdfe6",cizgi:i?"#2f74c4":"#c9486a",k:2});Z.spr(x,"hr_running_shoe",96,q[2],28);if(S.as)etiket(x,q[1]+" saniye",276,q[2],110,25,{cizgi:"#e08a00",k:2.2});if(S.yard===2&&S.as&&!S.coz[1])isikKutu(x,218,q[2]-15,116,30,t,8)});const R={kro:["hr_stopwatch","kronometre"],tak:["hr_spiral_calendar","takvim"],kum:["hr_mantelpiece_clock","masa saati"]};v.L.forEach((q,i)=>{const X=63+i*117,d=S.coz[0]&&q==="kro",s=S.vur===q&&!S.coz[0];x.fillStyle="#fffef8";x.strokeStyle=d?"#22b573":s?"#6a3fe0":"#c9b38a";x.lineWidth=d?5:2.4;x.beginPath();x.roundRect(X-53,106,106,94,10);x.fill();x.stroke();Z.spr(x,R[q][0],X,140,52);Z.yazi(x,R[q][1],X,184,14.8,"#14264d");if(S.yard===2&&S.as===0&&!S.coz[0])isikKutu(x,X-50,109,100,88,t,9)})}});
F3.tmar2avi=r=>{const a=Z.ri(r,12,18),b=a+(r()<.5?3:-3),L=karSik_(r,[0,1,2]).map(i=>["kro","tak","kum"][i]);return FN("A","m216Yaris",{L,a,b},TK("Ada ile Can koşu yapacak. Saniyeler ölçülecek.","Hangi alet işe yarar?","kro",["tak","kum"],["Hangi alet başlatılıp durdurulur?","Aletlerin adını oku. Koşu birkaç saniye sürer."],"Kronometre"),
  SK("Ada "+a+" saniyede, Can "+b+" saniyede koştu.","Kim daha hızlı koştu?",bakariz(r,[a<b?"Ada":"Can",a<b?"Can":"Ada","İkisi aynı"]),["Hızlı koşan yarışı önce mi bitirir, sonra mı?","Yanan sürelerden az olanı bul."],a<b?"Ada":"Can"),(a<b?"Ada":"Can")+" daha az sürede koştu")};

}catch(e){console.error("FIN3 parça 2_16.js",e)}
try{/* 2_17.js */
// 17 Mart finali · servise yetişmek (B: Planla→Çöz)
sahne2("m217Servis",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,son=S.coz[1];zemin(x,206,"#e8f1fb","#d9b98c",186);ma1Oyun.CIZ.saat(x,86,88,70,v.h,son?30:0);etiket(x,son?"evden çıkış":"şimdi",86,182,128,30,{cizgi:"#2f74c4",k:2.4});Z.spr(x,"hr_sandwich",204,62,46);Z.spr(x,"hr_backpack",264,62,46);etiket(x,"hazırlık: yarım saat",261,116,186,34,{px:16,zemin:"#fff3c4",cizgi:"#e08a00",k:2.6});Z.spr(x,"hr_bus",290,166,62);if(S.yard===2&&!S.coz[S.as])S.as?isikKutu(x,16,18,140,140,t,70):isikKutu(x,164,98,196,38,t,9)}});
F3.tmar2tavsan=r=>{const h=Z.ri(r,7,9);return FN("B","m217Servis",{h},SK("Can uyandı. Hazırlanması yarım saat sürüyor, sonra evden çıkacak.","Çıkış saatini nasıl buluruz?",bakariz(r,["Şimdiki saate yarım saat ekleriz.","Şimdiki saatten yarım saat geri gideriz.","Yarım saati ikiye böleriz."]),["Çıkış, şimdiden önce mi, sonra mı?","Yanan yazıyı oku, saate ekle."],"Yarım saat ekleriz"),
  SK("Şimdiki saate yarım saat ekliyoruz.","Can evden saat kaçta çıkar?",bakariz(r,[h+".30",(h+1)+".00",(h+1)+".30"]),["Duvardaki saat kaçı gösteriyor?","Uzun ibre yarım tur dönünce 6'ya gelir."],h+".30"),h+".00 + yarım saat = "+h+".30")};

}catch(e){console.error("FIN3 parça 2_17.js",e)}
try{/* 2_18.js */
// 18 Mart finali · kâğıt katlama (C: Çöz→Kontrol et)
sahne2("m218Kat",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,son=S.coz[1],u=son?Math.abs(Math.sin(Math.min(1,(t-son)/60)*Math.PI)):0;zemin(x,206,"#eef4e4","#c9b38a",190);const w=230,h=140,X=65,Y=26;x.fillStyle="rgba(60,60,40,.2)";x.fillRect(X+4,Y+5,w,h);x.fillStyle="#5cc67f";x.fillRect(X,Y,w,h);x.save();x.translate(X+w/2,0);x.scale(1-2*u,1);x.fillStyle=u>.5?"#a8e0b9":"#7dd49a";x.fillRect(0,Y,w/2,h);x.restore();x.strokeStyle="#2f9152";x.lineWidth=2.4;x.strokeRect(X,Y,w,h);x.setLineDash([8,6]);x.strokeStyle="#fff";x.lineWidth=3.4;x.beginPath();x.moveTo(X+w/2,Y);x.lineTo(X+w/2,Y+h);x.stroke();x.setLineDash([]);if(S.coz[0]&&!son)[0,1].forEach(i=>Z.yazi(x,"yarım",X+w*(.25+.5*i),Y+h/2,20,"#14532d"));if(S.yard===2&&!S.coz[S.as]){isikKutu(x,X+6,Y+6,w/2-12,h-12,t,8);isikKutu(x,X+w/2+6,Y+6,w/2-12,h-12,t,8)}}});
F3.tmar2koli=r=>FN("C","m218Kat",{k:Z.ri(r,0,1)},SK("Ece kart yapmak için kâğıdı ortadan bir kez katladı, sonra açtı.","Kat izi kâğıdı kaç eş parçaya böldü?",sayiSik2(r,2,4,[1,3]),["Kat izinin iki yanına bak.","Yanan parçaları say."],"2 eş parça"),
  SK("Kâğıtta 2 eş parça var, her biri yarım.","Eş olduklarını nasıl anlarız?",bakariz(r,["Katlayınca üst üste tam gelirler.","Kâğıdın rengi yeşildir.","Kâğıdın iki yüzü vardır."]),["Kâğıdı yeniden katlasan ne olur?","Yanan iki parçayı karşılaştır."],"Üst üste tam gelirler"),"2 yarım = 1 bütün kâğıt");

}catch(e){console.error("FIN3 parça 2_18.js",e)}
try{/* 2_19.js */
// 19 Mart finali · ders programı (A: Anla→Çöz)
sahne2("m219Prog",{H:206,kutu:S=>S.v.G.map((g,i)=>[i,4+i*71,52,68,140]),ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#d9b98c",200);x.fillStyle="#2f6b52";x.beginPath();x.roundRect(4,8,352,36,8);x.fill();Z.yazi(x,"Ders Programı",180,27,20,"#fff");v.G.forEach((g,i)=>{const X=38+i*71,b=S.coz[0]&&i===v.b,d=S.coz[1]&&i===v.d,s=S.vur===i&&!S.coz[S.as];x.fillStyle=d?"#d8f3df":b?"#d7ebff":"#fffef8";x.strokeStyle=d?"#22b573":b?"#2f74c4":s?"#6a3fe0":"#c9b38a";x.lineWidth=d||b?4:2.2;x.beginPath();x.roundRect(X-33,54,66,136,8);x.fill();x.stroke();Z.yazi(x,g,X,74,18,"#14264d");Z.spr(x,["hr_blue_book","hr_artist_palette","hr_abacus","hr_globe_showing_europe_africa","hr_green_book"][i],X,112,40);if(b)etiket(x,"bugün",X,168,62,26,{cizgi:"#2f74c4",k:2});if(d)Z.spr(x,"hr_basketball",X,164,36);if(S.yard===2&&!S.coz[S.as]&&(S.as?i>v.b&&i<=v.d:i>=v.b-1&&i<=v.b+1))isikKutu(x,X-31,58,62,30,t,7)})}});
F3.tmar2grafik=r=>{const G=["Pzt","Sal","Çar","Per","Cum"],ad=["pazartesi","salı","çarşamba","perşembe","cuma"],b=Z.ri(r,0,2),k=2,d=b+k;return FN("A","m219Prog",{G,b,d},TK("Bugün "+ad[b]+". Beden dersi "+k+" gün sonra.","Programda bugünü göster.",b,[b+1,4],["Günlerin kısa adını oku.","Yanan günlerden hangisi "+ad[b]+"?"],buyuk(ad[b])),
  TK("Bugün "+ad[b]+". Beden dersi "+k+" gün sonra.","Beden dersinin gününü göster.",d,[b+1,d===4?0:4],["Saymaya yarından başla.","Yanan günleri say: bir, iki."],buyuk(ad[d])),"Beden dersi "+ad[d]+" günü")};

}catch(e){console.error("FIN3 parça 2_19.js",e)}
try{/* 2_20.js */
// 20 Mart finali · yarım elmalar (A: Anla→Çöz): elmadan yarıma, yarımdan çocuğa
sahne2("m220Elma",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,u=S.coz[0]?Z.yum((t-S.coz[0])/30):0,b=v.b,g=330/b;zemin(x,206,"#fdf3dc","#d9a066",20);for(let i=0;i<b;i++){const X=180+(i-(b-1)/2)*g,w=Math.min(g-6,110);x.fillStyle="#fff";x.strokeStyle="#c9b38a";x.lineWidth=2;x.beginPath();x.ellipse(X,112,w/2,34,0,0,TAU);x.fill();x.stroke();[0,1].forEach(j=>ma1Oyun.CIZ.yariR(x,"hr_red_apple",X+(j?-1:1)*-1*u*8,96,Math.min(66,w-18),j));if(S.yard===2&&!S.coz[S.as]&&(S.as||!i))isikKutu(x,X-w/2,58,w,90,t,12)}etiket(x,"her çocuğa yarım elma",180,184,230,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.tmar2ordek=r=>{const b=Z.ri(r,3,5),n=2*b;return FN("A","m220Elma",{b},SK("Masada "+b+" elma var. Hepsi ortadan kesilecek, her çocuk yarım elma yiyecek.","Bir elma kaç çocuğa yeter?",sayiSik2(r,2,b,[1,4]),["Bir elmayı ortadan kesince kaç parça olur?","Yanan elmayı ikiye böl, say."],"2 çocuğa"),
  SK("Bir elma 2 çocuğa yetiyor. Masada "+b+" elma var.","Kaç çocuk yarım elma yer?",sayiSik2(r,n,b,[n-1,n+2]),["Elmaları ikişer ikişer say.",Array.from({length:b},()=>2).join(" + ")+" kaç eder?"],n+" çocuk"),b+" elma = "+n+" yarım")};

}catch(e){console.error("FIN3 parça 2_20.js",e)}
try{/* 2_21.js */
// 21 Mart finali · kırtasiye (C: Çöz→Kontrol et)
sahne2("m221Kirt",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#d9b98c",120);[["hr_notebook",v.a,92,"defter"],["hr_pencil",v.b,268,"kalem"]].forEach(q=>{Z.spr(x,q[0],q[2],54,76);etiket(x,q[1]+" TL",q[2],112,86,32,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.6,px:19});if(S.yard===2&&!S.coz[S.as])isikKutu(x,q[2]-45,95,90,34,t,8)});Z.yazi(x,"+",180,66,34,"#14264d");if(S.coz[0]){v.p.forEach((p,i)=>ma1Oyun.CIZ.para(x,p,180+(i-(v.p.length-1)/2)*78,168,70))}}});
F3.tmar2demet=r=>{const D=Z.sec(r,[[30,15,[20,20,5]],[35,15,[20,20,10]],[30,25,[50,5]]]),c=D[0]+D[1];return FN("C","m221Kirt",{a:D[0],b:D[1],p:D[2]},SK("Can bir defter, bir kalem alacak.","Toplam kaç lira öder?",sayiSik2(r,c,c-5,[c+5,c-10]),["İki fiyatı birlikte düşün.","Önce onlukları, sonra beşleri topla."],c+" TL"),
  SK("Can tezgâha "+D[2].join(" + ")+" lira koydu.","Tam ödediğini nasıl anlarız?",bakariz(r,["Paraların toplamı fiyatların toplamına eşitse","Para sayısı ürün sayısına eşitse","Paralar aynı renkteyse"]),["Paraları topla, "+c+" ile karşılaştır.","Fiyatları ve paraları ayrı ayrı topla."],"Toplamlar eşitse"),D[2].join(" + ")+" = "+c+" TL")};

}catch(e){console.error("FIN3 parça 2_21.js",e)}
try{/* 2_22.js */
// 22 Mart finali · oyuncakçı (B: Planla→Çöz)
sahne2("m222Oyun",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#f1eefb","#c98d4b",140);v.L.forEach((q,i)=>{const X=62+i*118,d=S.coz[1]&&i===v.i;Z.spr(x,q[0],X,78,74);etiket(x,q[1]+" TL",X,138,84,32,{zemin:d?"#d8f3df":"#fff3c4",cizgi:d?"#22b573":"#e08a00",k:d?4:2.4});if(S.yard===2&&!S.coz[S.as]&&S.as)isikKutu(x,X-45,121,90,34,t,9)});etiket(x,"Ela'nın parası "+v.p+" TL",180,184,230,32,{cizgi:"#2f74c4",k:2.6});if(S.yard===2&&S.as===0&&!S.coz[0])isikKutu(x,62,166,236,36,t,9)}});
F3.tmar2tezgah=r=>{const p=Z.sec(r,[70,90]),k=Z.sec(r,[25,35,45]),c=p-k,K=karSik_(r,["hr_teddy_bear","hr_yo_yo","hr_soccer_ball"]),F=karSik_(r,[c,c-10,c+10]),i=F.indexOf(c),L=F.map((f,j)=>[K[j],f]);return FN("B","m222Oyun",{L,i,p},SK("Ela'nın "+p+" lirası var. "+k+" liraya bir top aldı, kalanıyla bir oyuncak daha alacak.","Önce neyi bulmalıyız?",bakariz(r,["Ela'nın kaç lirası kaldığını","En güzel oyuncağın hangisi olduğunu","Oyuncakçının adını"]),["Top alınca para azaldı.","Yanan paradan ne çıkarmalıyız?"],"Kalan para"),
  SK("Kalan para tam bitecek.","Ela'nın alacağı oyuncak kaç lira?",sayiSik(r,c,[c-10,c+10]),[p+" liradan "+k+" lira çıkınca kaç kalır?","Yanan etiketlerden kalan paraya eşit olanı bul."],c+" TL"),p+" − "+k+" = "+c+" TL")};

}catch(e){console.error("FIN3 parça 2_22.js",e)}
try{/* 2_23.js */
// 23 Mart finali · film seansları (A: Anla→Çöz)
sahne2("m223Film",{H:206,kutu(S){return S.v.L.map((q,i)=>[q,8+i*118,96,108,96])},ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#3a2f57","#5a3a4a",196);etiket(x,"şimdi "+v.b,180,28,150,32,{cizgi:"#2f74c4",k:2.6,px:19});etiket(x,"film yarım saat sonra",180,68,230,32,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.6});v.L.forEach((q,i)=>{const X=62+i*118,s=S.vur===q&&!S.coz[S.as],d=S.coz[1]&&q===v.c,b=S.coz[0]&&q===v.b,p=q.split(".").map(Number);ma1Oyun.CIZ.saat(x,X,144,44,p[0],p[1]);if(s||d||b){x.strokeStyle=d?"#22b573":b?"#5fa8f5":"#ffd43b";x.lineWidth=5;x.beginPath();x.arc(X,144,50,0,TAU);x.stroke()}if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-9,S.as?104:146,18,38,t,6)})}});
F3.tmar2civciv=r=>{const h=Z.ri(r,2,6),b=h+".30",c=(h+1)+".00",L=karSik_(r,[0,1,2]).map(i=>[b,c,(h+1)+".30"][i]);return FN("A","m223Film",{b,c,L},TK("Saat "+b+". Film yarım saat sonra başlayacak.","Şimdiki saati gösteren saate dokun.",b,[c,(h+1)+".30"],["Buçukta uzun ibre nerede durur?","Kısa ibre "+h+" ile "+(h+1)+" arasında olmalı."],b),
  TK("Saat "+b+". Film yarım saat sonra başlayacak.","Filmin başlama saatine dokun.",c,[b,(h+1)+".30"],["Buçuğa yarım saat eklersen tam saat olur.","Uzun ibre 12'ye gelecek."],c),"Film saat "+c+"'"+Z.ek(h+1,"de").split("'")[1]+" başlar")};

}catch(e){console.error("FIN3 parça 2_23.js",e)}
try{/* 2_24.js */
// 24 Mart finali · doğum günleri (A: Anla→Çöz)
sahne2("m224Dogum",{H:206,kutu(S){return S.v.L.map((q,i)=>[q[0],6+i*118,10,112,184])},ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fdeef3","#d9b98c",198);v.L.forEach((q,i)=>{const X=62+i*118,s=S.vur===q[0]&&!S.coz[S.as],d=S.coz[1]?q[0]===v.son:S.coz[0]&&q[0]===v.ilk;x.fillStyle=d?"#d8f3df":"#fffef8";x.strokeStyle=d?"#22b573":s?"#6a3fe0":"#c9b38a";x.lineWidth=d?5:2.4;x.beginPath();x.roundRect(X-52,14,104,176,12);x.fill();x.stroke();Z.spr(x,"hr_birthday_cake",X,68,66);Z.yazi(x,q[0],X,124,20,"#14264d");etiket(x,q[1],X,160,92,32,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-46,144,92,32,t,8)})}});
F3.tmar2aylar=r=>{const A=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"],a=Z.ri(r,1,3),b=a+Z.ri(r,2,3),c=b+Z.ri(r,2,4),N=karSik_(r,[0,1,2]).map(i=>["Ada","Can","Ece"][i]),D=[[N[0],A[a]],[N[1],A[b]],[N[2],A[c]]],L=karSik_(r,[0,1,2]).map(i=>D[i]);return FN("A","m224Dogum",{L,ilk:N[0],son:N[2]},TK("Üç arkadaşın doğum ayları yazılı.","Yılın ilk doğum günü kimin?",N[0],[N[1],N[2]],["Ocaktan başla, ayları sırayla söyle.","Yanan aylardan hangisine önce gelirsin?"],N[0]),
  TK("Aylara yeniden bak.","Yılın en son doğum günü kimin?",N[2],[N[0],N[1]],["Aralığa en yakın ay hangisi?","Ayları sırayla söyle, en son kim kaldı?"],N[2]),D.map(q=>q[1]).join(", ")+" sırasıyla")};

}catch(e){console.error("FIN3 parça 2_24.js",e)}
try{/* 2_25.js */
// 25 Mart finali · kitap okuma günlüğü (C: Çöz→Kontrol et)
sahne2("m225Kitap",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#d9b98c",198);const w=46;for(let i=0;i<v.g;i++){const X=22+(i%7)*w,Y=40+Math.floor(i/7)*52,h=Math.floor(i/7);x.fillStyle=S.coz[0]&&(h+1)*7<=v.g?["#d7ebff","#dcf3d8","#ffe9c4"][h]:"#fffef8";x.strokeStyle="#8a9ab0";x.lineWidth=1.8;x.beginPath();x.roundRect(X,Y,w-5,46,6);x.fill();x.stroke();Z.spr(x,"hr_open_book",X+20,Y+22,30);if(S.yard===2&&!S.coz[S.as]&&i%7===0&&(h+1)*7<=v.g)isikKutu(x,X-2,Y-2,7*w-1,50,t,8)}etiket(x,v.g+" gün okudu",180,20,150,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.tmar2cetele=r=>{const k=Z.ri(r,1,6),g=14+k;return FN("C","m225Kitap",{g},SK("Ece "+g+" gün boyunca her gün kitap okudu.","Kaç hafta, kaç gün eder?",bakariz(r,["2 hafta "+k+" gün","1 hafta "+k+" gün",k===2||k===1?"3 hafta "+k+" gün":k+" hafta 2 gün"]),["Bir sırada 7 gün var. Kaç sıra tam dolu?","Yanan tam sıraları say, kalan günlere bak."],"2 hafta "+k+" gün"),
  SK("2 hafta "+k+" gün dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,["7 + 7 + "+k+" = "+g+" mi diye bakarız.","2 ile "+Z.ek(k,"i")+" toplarız.","Kitap sayfalarını sayarız."]),["Bir hafta kaç gündür?","İki haftanın günlerine kalan günleri ekle."],"7 + 7 + "+k),"7 + 7 + "+k+" = "+g+" gün")};

}catch(e){console.error("FIN3 parça 2_25.js",e)}
try{/* 2_26.js */
// 26 Mart finali · bisiklet parası (B: Planla→Çöz)
sahne2("m226Bis",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,n=v.h/10;zemin(x,206,"#e3f2ea","#d9b98c",196);Z.spr(x,"hr_kick_scooter",60,72,96);etiket(x,v.h+" TL",60,146,88,34,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.8,px:19});for(let i=0;i<n;i++){const X=154+(i%3)*72,Y=44+Math.floor(i/3)*52,d=i<v.k;if(d||S.coz[1])ma1Oyun.CIZ.para(x,10,X,Y,62);else{x.strokeStyle="#8a9a8b";x.lineWidth=2;x.setLineDash([5,4]);x.strokeRect(X-31,Y-16,62,32);x.setLineDash([])}if(S.yard===2&&!S.coz[S.as]&&(S.as?!d:d))isikKutu(x,X-34,Y-19,68,38,t,6)}}});
F3.tmar2onluk=r=>{const h=Z.sec(r,[70,80,90]),k=Z.ri(r,3,5),n=h/10,c=n-k;return FN("B","m226Bis",{h,k},SK("Can haftada 10 lira biriktiriyor. Şimdi "+k+" tane 10 lirası var.","Kalan haftayı bulmak için önce ne gerek?",bakariz(r,[h+" lira kaç tane 10 lira eder?","Scooter kaç kilo gelir?","Can hangi gün doğdu?"]),["Her hafta bir tane 10 lira geliyor.","Yanan paralar elindekiler. Toplam kaç tane gerek?"],n+" tane 10 lira"),
  SK(h+" lira, "+n+" tane 10 lira eder. Can'da "+k+" tane var.","Kaç hafta daha biriktirmeli?",sayiSik2(r,c,n,[c-1,c+1]),[Z.ek(n,"den")+" elindekileri çıkar.","Yanan boş yerleri say."],c+" hafta"),n+" − "+k+" = "+c+" hafta")};

}catch(e){console.error("FIN3 parça 2_26.js",e)}
try{/* 2_27.js */
// 27 Mart finali · tiyatro günü (A: Anla→Çöz)
sahne2("m227Tiyatro",{H:206,kutu(S){return S.v.G.map((g,i)=>[i,5+i*50.4,56,48,120])},ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#f1eefb","#d9b98c",194);etiket(x,"Çocuk Tiyatrosu: hafta sonu",180,28,290,34,{zemin:"#ffdfe6",cizgi:"#c9486a",k:2.6});v.G.forEach((g,i)=>{const X=29+i*50.4,h=i>4,s=S.isar.includes(i)||(S.vur===i&&S.as&&!S.coz[1]),d=S.coz[1]&&i===v.d,b=S.coz[0]&&h;x.fillStyle=d?"#d8f3df":b?"#ffe9c4":"#fffef8";x.strokeStyle=d?"#22b573":s?"#6a3fe0":"#c9b38a";x.lineWidth=d||s?4:2;x.beginPath();x.roundRect(X-22,60,44,112,8);x.fill();x.stroke();Z.yazi(x,g,X,82,17.6,h&&S.coz[0]?"#b5420c":"#14264d");Z.yazi(x,v.b+i,X,118,22,"#14264d");if(S.as&&i===5)Z.spr(x,"hr_soccer_ball",X,152,28);if(d)Z.spr(x,"hr_tickets",X,150,30);if(S.yard===2&&!S.coz[S.as]&&(S.as?h:i>=4))isikKutu(x,X-20,64,40,34,t,7)})}});
F3.tmar2takvim=r=>{const b=Z.ri(r,3,20);return FN("A","m227Tiyatro",{G:["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"],b,d:6},AN("Tiyatro yalnız hafta sonu oynuyor.","Hafta sonu günlerini göster.",[5,6],[[4,5],[0,6]],["Okulun olmadığı iki gün hangileri?","Yanan üç günden ikisi hafta sonu."],"Cumartesi ve pazar"),
  TK("Ali'nin cumartesi günü maçı var. Tiyatroya hafta sonunun öbür günü gidecek.","Tiyatro gününü göster.",6,[5,4],["Cumartesi dolu. Hafta sonundan hangi gün kaldı?","Yanan iki güne bak."],"Pazar, "+(b+6)+" Mart"),(b+6)+" Mart Pazar günü")};

}catch(e){console.error("FIN3 parça 2_27.js",e)}
try{/* 2_28.js */
// 28 Mart finali · fasulye deneyi (A: Anla→Çöz)
sahne2("m228Fasulye",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e3f2ea","#d9b98c",176);x.fillStyle="#fffef8";x.strokeStyle="#b9ae93";x.lineWidth=2.4;x.beginPath();x.roundRect(20,20,150,142,10);x.fill();x.stroke();x.fillStyle="#d9483b";x.beginPath();x.roundRect(20,20,150,36,[10,10,0,0]);x.fill();Z.yazi(x,v.ad,95,39,21,"#fff");Z.yazi(x,v.g-v.k,95,106,52,"#22314d");Z.yazi(x,"bugün",95,146,18,"#7a4a22");Z.spr(x,"hr_potted_plant",262,96,112);etiket(x,"ay sonuna kadar sula",244,186,206,28,{px:17,zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});if(S.coz[0])etiket(x,v.ad+": "+v.g+" gün",262,26,170,30,{zemin:"#ffd85c",cizgi:"#c99700"});if(S.yard===2&&!S.coz[S.as])isikKutu(x,S.as?52:24,S.as?76:22,S.as?88:142,S.as?60:33,t,8)}});
F3.tmar2aysonu=r=>{const D=Z.sec(r,[["Nisan",30],["Haziran",30],["Mart",31],["Mayıs",31],["Kasım",30],["Ekim",31]]),k=Z.ri(r,3,6),b=D[1]-k;return FN("A","m228Fasulye",{ad:D[0],g:D[1],k},SK("Fasulye ayın son gününe kadar her gün sulanacak. Ay "+D[0].toLocaleLowerCase("tr")+".",D[0]+" kaç gün sürer?",bakariz(r,[D[1]+" gün",(D[1]===30?31:30)+" gün","28 gün"]),["Ay tepelerini düşün: "+D[0]+" tepede mi, çukurda mı?",D[1]===30?"Çukurdaki aylar 30 gün sürer. "+D[0]+" çukurda.":"Tepedeki aylar 31 gün sürer. "+D[0]+" tepede."],D[1]+" gün"),
  SK(D[0]+" "+D[1]+" gün. Bugün ayın "+Z.ek(b,"i")+".","Ayın bitmesine kaç gün var?",sayiSik2(r,k,k+2,[k-1,k+1]),[Z.ek(b,"den")+" "+Z.ek(D[1],"e")+" kadar say.","Bugünü sayma, yarından başla."],k+" gün"),D[1]+" − "+b+" = "+k+" gün")};

}catch(e){console.error("FIN3 parça 2_28.js",e)}
try{/* 2_29.js */
// 29 Mart finali · bilye almak (C: Çöz→Kontrol et)
sahne2("m229Bilye",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#f1eefb","#c98d4b",122);for(let i=0;i<v.n;i++){const X=180+(i-(v.n-1)/2)*78,K=["#f06a62","#5fa8f5","#5cc67f","#ffc23f"][i];const g=x.createRadialGradient(X-7,56,2,X,64,24);g.addColorStop(0,"#fff");g.addColorStop(.35,K);g.addColorStop(1,"#3a3560");x.fillStyle=g;x.beginPath();x.arc(X,64,22,0,TAU);x.fill();etiket(x,v.f+" kr",X,112,70,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-37,96,74,32,t,8)}if(S.coz[0]){for(let k=0;k<v.L;k++)ma1Oyun.CIZ.para(x,1,128-k*54,164,48);Z.yazi(x,"= "+v.L*100+" kuruş",226,165,22,"#fff")}}});
F3.tmar2kurus=r=>{const D=Z.sec(r,[[2,50,1],[4,50,2]]),n=D[0],f=D[1],L=D[2];return FN("C","m229Bilye",{n,f,L},SK("Bir bilye "+f+" kuruş. Efe "+n+" bilye alacak.","Kaç para öder?",bakariz(r,[L+" lira",(3-L)+" lira",f+" kuruş"]),[Array.from({length:n},()=>f).join(" + ")+" kaç eder?","100 kuruş kaç liradır?"],L+" lira"),
  SK("Efe "+L+" lira ödeyecek dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,[n+" tane "+f+" kuruş, "+L*100+" kuruş eder mi?","Bilyelerin rengi aynı mı?","Efe kaç yaşında?"]),["1 lira kaç kuruştu?","Yanan etiketleri topla."],L*100+" kuruş eder mi"),n+" tane "+f+" kuruş = "+L+" lira")};

}catch(e){console.error("FIN3 parça 2_29.js",e)}
try{/* 2_30.js */
// 30 Mart finali · sınıf kumbarası (C: Çöz→Kontrol et)
sahne2("m230Sinif",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#f1eefb","#c98d4b",190);[["1. grup",v.a,8,"#c9486a"],["2. grup",v.b,186,"#2f74c4"]].forEach(q=>{x.fillStyle="#fffef8";x.strokeStyle=q[3];x.lineWidth=2.6;x.beginPath();x.roundRect(q[2],12,166,138,12);x.fill();x.stroke();Z.yazi(x,q[0],q[2]+83,32,18,q[3]);q[1].forEach((p,i)=>ma1Oyun.CIZ.para(x,p,q[2]+(q[1].length===1?83:46+(i%2)*74),72+Math.floor(i/2)*44,66));if(S.yard===2&&!S.coz[S.as])isikKutu(x,q[2]+6,46,154,98,t,10)});if(S.coz[0])etiket(x,"toplam "+v.t+" TL",180,176,150,32,{zemin:"#ffd85c",cizgi:"#c99700",px:19})}});
F3.tmar2kumbara=r=>{const D=Z.sec(r,[[[20,10],[20,5]],[[20,20],[10,5]],[[50],[20,5]]]),s=L=>L.reduce((a,b)=>a+b,0),A=s(D[0]),B=s(D[1]),c=A+B;return FN("C","m230Sinif",{a:D[0],b:D[1],t:c},SK("Sınıf gezi için para topladı. İki grubun paraları masada.","Toplam kaç lira toplandı?",sayiSik2(r,c,c-10,[c+5,c-5,c+10]),["Önce her grubu ayrı topla.","Bir grupta "+A+", öbüründe "+B+" lira var."],c+" TL"),
  SK("Toplam "+c+" lira bulduk.","Doğru mu diye nasıl bakarız?",bakariz(r,["Bütün paraları büyükten küçüğe bir daha toplarız.","Kaç tane para olduğuna bakarız.","Yalnız bir grubu sayarız."]),["Sırayı değiştirince toplam değişir mi?","Yanan iki grubu birlikte düşün."],"Bir daha toplarız"),A+" + "+B+" = "+c+" TL")};

}catch(e){console.error("FIN3 parça 2_30.js",e)}
try{/* 2_31.js */
// 31 Mart finali · kitap için iki kardeş (B: Planla→Çöz)
sahne2("m231Kardes",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#d9b98c",196);Z.spr(x,"hr_blue_book",298,74,88);etiket(x,v.h+" TL",298,140,92,34,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.8,px:19});[["Ada",v.a,50],["Can",v.b,126]].forEach((q,i)=>{etiket(x,q[0],44,q[2],64,30,{zemin:i?"#d7ebff":"#ffdfe6",cizgi:i?"#2f74c4":"#c9486a",k:2.4});q[1].forEach((p,j)=>ma1Oyun.CIZ.para(x,p,112+j*58,q[2],54));if(S.yard===2&&!S.coz[S.as])isikKutu(x,82,q[2]-20,q[1].length*58+4,40,t,8)});if(S.coz[0])etiket(x,"birlikte "+v.t+" TL",126,180,180,30,{zemin:"#ffd85c",cizgi:"#c99700"})}});
F3.tmar2ayak=r=>{const D=Z.sec(r,[[[20,10],[20,5]],[[20,5],[20]],[[20,10],[10,5]]]),s=L=>L.reduce((a,b)=>a+b,0),t=s(D[0])+s(D[1]),k=Z.sec(r,[10,15,20]),h=t+k;return FN("B","m231Kardes",{a:D[0],b:D[1],h,t},SK("Ada ile Can paralarını birleştirip "+h+" liralık bir kitap alacak.","Önce neyi bulmalıyız?",bakariz(r,["İkisinin toplam parasını","Kitabın kaç sayfa olduğunu","Kimin daha büyük olduğunu"]),["Paraları birleştirecekler.","Yanan iki grubu birlikte topla."],"Toplam para"),
  SK("İkisinin birlikte "+t+" lirası var, kitap "+h+" lira.","Kaç lira eksikleri var?",sayiSik2(r,k,t,[k-5,k+5]),[Z.ek(t,"den")+" "+Z.ek(h,"e")+" kadar say.",h+" ile "+t+" arasındaki farkı bul."],k+" TL"),h+" − "+t+" = "+k+" TL")};

}catch(e){console.error("FIN3 parça 2_31.js",e)}
try{/* 3_1.js */
// 1 Mart finali · kargo rafı (A)
sahne2("m31kargo",{H:220,kutu:S=>S.v.R.map((_,i)=>[i,176,8+i*68,178,64]),ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,220,"#e8eef7","#c9b18c",206);
  x.fillStyle="#6b7686";x.fillRect(176,4,6,204);x.fillRect(348,4,6,204);v.R.forEach((q,i)=>{const Y=8+i*68;x.fillStyle="#8b97a8";x.fillRect(176,Y+58,178,7);etiket(x,q,262+(S.as&&S.vur===i&&!son?kayma(S):0),Y+30,150,34,{px:19,cizgi:son&&i===v.d?"#22b573":"#e08a00",k:son&&i===v.d?4:2.4,zemin:son&&i===v.d?"#d3f9d8":"#fff8e0"})});
  // büyük koli: içindeki paketler
  const Kx=8,Ky=44,Kw=156,Kh=162;x.fillStyle="#c98f52";x.strokeStyle="#7a4a1c";x.lineWidth=3;x.beginPath();x.roundRect(Kx,Ky,Kw,Kh,6);x.fill();x.stroke();x.fillStyle="#8a5a2b";x.beginPath();x.roundRect(Kx+7,Ky+7,Kw-14,Kh-14,4);x.fill();
  const ko=v.m<5?2:3,w=142/ko,h=148/Math.ceil(v.m/ko);for(let i=0;i<v.m;i++){const X=Kx+7+w*(i%ko+.5),Y=Ky+7+h*(Math.floor(i/ko)+.5);Z.spr(x,"hr_package",X,Y,Math.min(w-3,h-3));etiket(x,v.n+" kg",X,Y+4,44,22,{px:17,r:4,k:1.2})}
  etiket(x,ac?v.m+" × "+v.n+" kg":v.m+" paket",86,22,130,32,{px:20,cizgi:"#6a3fe0",k:2.4});if(g){if(S.as)v.R.forEach((_,i)=>isikKutu(x,186,20+i*68,152,40,t));else isikKutu(x,Kx,Ky,Kw,Kh,t)}}});
F3.tmar3hasat=r=>{let m,n;do{m=Z.ri(r,3,9);n=Z.ri(r,4,9)}while(m===n||m*n<14||m*n===20||m*n>63);const P=m*n,R=["en çok 20 kg","21 – 40 kg","40 kg'dan çok"],d=P<=20?0:P<=40?1:2;return FN("A","m31kargo",{m,n,R,d},
  SK(`Kargo kolisinde ${m} paket var. Her paket ${n} kilo.`,"Kolinin kaç kilo olduğunu hangi işlem bulur?",bakariz(r,[`${m} × ${n}`,`${m} + ${n}`,Math.max(m,n)+" − "+Math.min(m,n)]),["Aynı ağırlıkta kaç paket var?","Yanan kolideki paketlere tek tek bak."],`${m} × ${n}`),
  TK("Koli, ağırlığına uyan rafa konacak.","Koli hangi rafa konur? Dokun.",d,[0,1,2].filter(i=>i!==d),[`${m} tane ${n} kilo kaç kilo eder?`,"Bulduğun sayıyı yanan levhalarda ara."],R[d]),`${m} × ${n} = ${P} kg, ${R[d]} rafı`)};

}catch(e){console.error("FIN3 parça 3_1.js",e)}
try{/* 3_2.js */
// 2 Mart finali · kütüphane rafı (B)
sahne2("m32raf",{H:214,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),RN=["#5fa8f5","#5cc67f","#ff9d3d","#f06a62","#a67bee"],y=son;zemin(x,214,"#f3e8d8","#cda878",202);
  const kit=(X,Y,w,h,i)=>{x.fillStyle=RN[i%5];x.strokeStyle="rgba(40,30,60,.7)";x.lineWidth=1.2;x.beginPath();x.roundRect(X,Y-h,w,h,2);x.fill();x.stroke();x.fillStyle="rgba(255,255,255,.7)";x.fillRect(X+2,Y-h+5,w-4,3)};
  if(!y){etiket(x,v.N+" kitap",180,20,150,30,{px:20,cizgi:"#6a3fe0",k:2.4});const k=Math.ceil(v.N/2),w=Math.min(17,330/k);[0,1].forEach(r=>{const Y=106+r*66;x.fillStyle="#9a6a38";x.fillRect(8,Y,344,8);for(let i=0;i<(r?v.N-k:k);i++)kit(180-k*w/2+i*w,Y,w-1.5,50,i+r)});etiket(x,"her rafa "+v.n,180,196,150,28,{px:18,cizgi:"#e08a00",k:2.4});if(g&&!S.as)isikKutu(x,103,180,154,32,t);if(g&&S.as)[0,1].forEach(j=>{if((j+1)*v.n<=k)isikKutu(x,180-k*w/2+j*v.n*w,52,v.n*w-1,58,t,4)})}
  else{const h=200/v.c;for(let r=0;r<v.c;r++){const Y=4+(r+1)*h-6,yn=(t-S.cz)/14>r||son;x.fillStyle="#9a6a38";x.fillRect(60,Y,240,6);for(let i=0;i<v.n;i++)kit(70+i*25,Y,22,h-13,i+r);Z.yazi(x,v.n,40,Y-h/2+6,PX,"#7a4a1c")}}},kur(S){S.cz=0}});
F3.tmar3probes=r=>{let n,c;do{n=Z.ri(r,4,8);c=Z.ri(r,3,6)}while(n===c||n*c>40||n*c<18);const N=n*c;return FN("B","m32raf",{N,n,c},
  SK(`Kütüphaneye ${N} kitap geldi. Her rafa ${n} kitap dizilecek.`,"Gereken raf sayısını nasıl buluruz?",bakariz(r,[`${N} kitabı ${Z.ek(n,"er")} ${Z.ek(n,"er")} ayırırız.`,`${N} ile ${Z.ek(n,"i")} toplarız.`,`${N} ile ${Z.ek(n,"i")} çarparız.`]),["Her raf aynı sayıda mı kitap alacak?","Yanan etikete bak, kitapları öyle ayır."],`${Z.ek(n,"er")} ayırırız`),
  SK(`${N} kitap raflara ${Z.ek(n,"er")} ${Z.ek(n,"er")} dizilecek.`,"Kaç raf gerekir?",sayiSik2(r,c,c+1,[c-1,c+2,N-n]),[`İki rafa kaç kitap sığar?`,"Yanan her grup bir raf. Kalan kitapları da öyle ayır."],`${c} raf`),`${N} ÷ ${n} = ${c} raf`)};

}catch(e){console.error("FIN3 parça 3_2.js",e)}
try{/* 3_3.js */
// 3 Mart finali · halk oyunu eşleri (C)
sahne2("m33halk",{H:204,kutu:()=>[],kur(S){S.v.L=null},ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),N=v.m*v.n,es=ac||(g&&!S.as);zemin(x,204,"#efe3f7","#d9b27c",58);x.fillStyle="#7b4fb0";x.fillRect(0,0,FW,10);
  const ciz=(X,Y,i)=>{const H=es?60:50,y=Y-(es?Math.abs(Math.sin(t/11+i))*3:0),kz=i%2,c=["#ff9d3d","#5fa8f5","#5cc67f","#a67bee"][i%4];x.fillStyle="rgba(60,40,20,.2)";x.beginPath();x.ellipse(X,Y,H*.2,3,0,0,TAU);x.fill();x.fillStyle="#46536b";x.fillRect(X-H*.12,y-H*.24,H*.1,H*.23);x.fillRect(X+H*.02,y-H*.24,H*.1,H*.23);x.fillStyle=c;x.strokeStyle="rgba(40,30,60,.5)";x.lineWidth=1.2;x.beginPath();x.roundRect(X-H*.17,y-H*.56,H*.34,H*.35,H*.08);x.fill();x.stroke();Z.spr(x,kz?"girl":"boy",X,y-H*.75,H*.5)};
  if(!es){const w=344/v.m;for(let s=0;s<v.m;s++){const X=8+s*w;x.fillStyle="#fffaf0";x.strokeStyle="#a67bee";x.lineWidth=2;x.beginPath();x.roundRect(X+3,20,w-6,176,8);x.fill();x.stroke();Z.yazi(x,(s+1)+". sınıf",X+w/2,36,PX,"#5b2f94");const k=Math.min(3,Math.ceil(v.n/2)),u=(w-14)/k;for(let i=0;i<v.n;i++){const q=Math.floor(i/k),sn=Math.min(k,v.n-q*k);ciz(X+w/2+(i%k-(sn-1)/2)*u,102+q*(v.n>k*2?44:62),s*v.n+i)}}}
  else{const c=Math.ceil(N/2),k=c>6?Math.ceil(c/2):c,u=348/k;for(let i=0;i<N;i++){const e=Math.floor(i/2),q=Math.floor(e/k),X=6+(e%k+.5)*u+(i%2?11:-11),Y=c>6?98+q*94:150;ciz(X,Y,i);if(N%2&&i===N-1)isikKutu(x,X-17,Y-62,34,66,t);else if(i%2===0){x.strokeStyle="#c2410c";x.lineWidth=2.6;x.beginPath();x.arc(X+11,Y+7,13,.15,Math.PI-.15);x.stroke()}}}}});
F3.tmar3tek=r=>{let m,n;do{m=Z.ri(r,3,4);n=Z.ri(r,3,6)}while(m===n||m*n>20);const N=m*n,tk=N%2,SS=["Evet, herkesin eşi olur.","Hayır, bir çocuk eşsiz kalır.","Hayır, iki çocuk eşsiz kalır."];return FN("C","m33halk",{m,n,R:["v_1f9cd_200d_2642_fe0f","v_1f9cd_200d_2640_fe0f"]},
  SK(`${m} sınıftan ${Z.ek(n,"er")} çocuk geldi. Halk oyununu ikişer oynayacaklar.`,"Herkese bir eş çıkar mı?",{siklar:SS,dogru:tk?1:0},["Hepsi kaç çocuk?","Eşleşen çocuklara sırayla bak."],SS[tk?1:0]),
  SK(`${N} çocuk var. Sonucu kontrol edelim.`,"Hangi yol bize doğruyu gösterir?",bakariz(r,[`${Z.ek(N,"i")} 2'ye böler, kalana bakarız.`,`${N} ile 2'yi toplar, sonuca bakarız.`,`${Z.ek(N,"i")} 2 ile çarpar, sonuca bakarız.`]),["Eş olmak için kaç çocuk gerekir?","Çocuklar ikişerli gruplarda duruyor."],"2'ye böler, kalana bakarız"),`${m} × ${n} = ${N}, ${tk?"tek":"çift"} sayı`)};

}catch(e){console.error("FIN3 parça 3_3.js",e)}
try{/* 3_4.js */
// 4 Mart finali · kantin (C)
sahne2("m34kantin",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,204,"#fdeedb","#b98148",150);x.fillStyle="#8a5a2b";x.fillRect(0,146,FW,7);const w=Math.min(66,340/v.n);
  for(let i=0;i<v.n;i++){const X=180+(i-(v.n-1)/2)*w;Z.nesne(x,v.R,X,146,Math.min(58,w-4),{dy:son?-Math.abs(Math.sin(t/9+i))*5:0});etiket(x,v.p+" TL",X,170,Math.min(58,w-4),28,{cizgi:g&&!S.as?"#ffb020":"#e08a00",k:g&&!S.as?4:2})}
  etiket(x,ac?v.n+" × "+v.p+" = "+v.n*v.p+" TL":v.n+" "+v.ad+", tanesi "+v.p+" TL",180,40,250,40,{px:21,cizgi:ac?"#22b573":"#6a3fe0",k:2.6});if(g&&S.as)isikKutu(x,53,18,254,44,t)}});
F3.tmar3sorar=r=>{let n,p;do{n=Z.ri(r,3,6);p=Z.ri(r,6,9)}while(n===p);const N=n*p,[R,ad]=Z.sec(r,[["hr_sandwich","sandviç"],["hr_beverage_box","meyve suyu"],["hr_glass_of_milk","ayran"]]);return FN("C","m34kantin",{n,p,R,ad},
  SK(`Kantinden ${n} ${ad} alındı. Tanesi ${p} lira.`,"Kaç lira ödenir?",sayiSik2(r,N,N+p,[N-p,N+2*p,N-1]),[`İki ${ad} kaç lira eder?`,"Yanan etiketleri sırayla topla."],`${N} lira`),
  SK(`${N} lira bulduk. Şimdi sağlamasını yapalım.`,"Hangi işlem etiketteki fiyatı verir?",bakariz(r,[`${N} ÷ ${n}`,`${N} − ${n}`,`${N} + ${n}`]),["Parayı ürünlere eşit bölersek ne buluruz?","Yanan çarpmayı bölmeye çevir."],`${N} ÷ ${n} = ${p}`),`${N} ÷ ${n} = ${p}, sonuç doğru`)};

}catch(e){console.error("FIN3 parça 3_4.js",e)}
try{/* 3_5.js */
// 5 Mart finali · yol kenarı banklar (A)
sahne2("m35bank",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),u=336/v.m;zemin(x,196,"#d8eefb","#cfc6b4",138);x.fillStyle="#a3cf77";x.fillRect(0,96,FW,42);[40,140,235,322].forEach((X,i)=>Z.nesne(x,i%2?"hr_evergreen_tree":"hr_deciduous_tree",X,108,74));
  for(let i=0;i<v.m;i++){const X=12+i*u,w=u-3;x.fillStyle="#5b6470";x.fillRect(X+5,128,5,20);x.fillRect(X+w-10,128,5,20);["#b9783a","#a7672c"].forEach((c,k)=>{x.fillStyle=c;x.strokeStyle="#6b3f1a";x.lineWidth=1.4;x.beginPath();x.roundRect(X,k?122:104,w,k?9:12,3);x.fill();x.stroke()});etiket(x,v.n+" m",X+w/2,168,Math.min(48,w-2),26,{cizgi:g&&!S.as?"#ffb020":"#8a7a4a",k:g&&!S.as?4:1.8});if(son||g&&S.as&&(t-S.yardT)/16>i)etiket(x,(i+1)*v.n,X+w-4,84,34,26,{cizgi:"#6a3fe0",k:2})}
  etiket(x,v.m+" bank, her biri "+v.n+" metre",180,24,250,34,{px:19,cizgi:"#6a3fe0",k:2.4})}});
F3.tmar3cit=r=>{const m=Z.ri(r,5,8),n=Z.ri(r,2,3),N=m*n;return FN("A","m35bank",{m,n},
  SK(`Yol kenarına ${m} bank uç uca dizildi. Her bank ${n} metre.`,"Bank sırasının uzunluğunu nasıl buluruz?",bakariz(r,[`${m} tane ${Z.ek(n,"i")} toplarız.`,`${m} ile ${Z.ek(n,"i")} toplarız.`,`${Z.ek(m,"den")} ${Z.ek(n,"i")} çıkarırız.`]),["Her bankın uzunluğu aynı mı?","Yanan etiketleri sırayla ekle."],`${m} tane ${Z.ek(n,"i")} toplarız`),
  SK(`${m} bank uç uca duruyor. Her bank ${n} metre.`,"Bank sırası kaç metre?",sayiSik2(r,N,m+n,[N-n,N+n,N+1]),[`İlk iki bank kaç metre eder?`,"Bankların üstünde beliren sayıları izle."],`${N} metre`),`${m} × ${n} = ${N} metre`)};

}catch(e){console.error("FIN3 parça 3_5.js",e)}
try{/* 3_6.js */
// 6 Mart finali · limonata tarifi (B)
sahne2("m36limon",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),su=(X,Y,w,l)=>{x.fillStyle=l?"#ffe066":"#bfe3fa";x.strokeStyle=l?"#b58900":"#2f74c4";x.lineWidth=1.8;x.beginPath();x.moveTo(X-w/2,Y-w*1.2);x.lineTo(X+w/2,Y-w*1.2);x.lineTo(X+w*.38,Y);x.lineTo(X-w*.38,Y);x.closePath();x.fill();x.stroke()};zemin(x,200,"#fff8dc","#c99a5e",182);
  x.fillStyle="rgba(201,154,94,.35)";x.fillRect(0,84,FW,5);etiket(x,"Limon suyu",58,28,104,28,{cizgi:"#d9a400"});etiket(x,v.a+" bardak",58,60,104,28,{cizgi:"#d9a400",px:18});for(let i=0;i<v.a;i++){su(140+i*36,72,28,1)}
  etiket(x,"Su",58,112,104,28,{cizgi:"#2f74c4"});etiket(x,son?v.a*v.k+" bardak":v.k+" katı",58,146,108,28,{cizgi:son?"#22b573":"#2f74c4",k:2.4});
  for(let j=0;j<v.k;j++){const Y=v.k>3?0:0,w=232/v.k,X=122+j*w,y=son||(ac||g)&&(!j||g&&S.as&&(t-S.yardT)/40>j);x.strokeStyle="#2f74c4";x.lineWidth=2;x.setLineDash(y?[]:[5,4]);x.beginPath();x.roundRect(X+2,96,w-5,82,8);x.stroke();x.setLineDash([]);if(!y){Z.yazi(x,"?",X+w/2,137,24,"#2f74c4");continue}const c=Math.min(v.a,w>70?3:2),u=Math.min(20,(w-10)/c-2);for(let i=0;i<v.a;i++){const q=Math.floor(i/c),sn=Math.min(c,v.a-q*c),st=Math.ceil(v.a/c);su(X+w/2-1+(i%c-(sn-1)/2)*(u+3),(st>2?122:st>1?134:150)+q*(st>2?26:36),st>2?Math.min(17,u):u)}}
  if(g&&!S.as)isikKutu(x,4,130,108,32,t)}});
F3.tmar3sayim=r=>{let a,k;do{a=Z.ri(r,3,6);k=Z.ri(r,3,4)}while(a===k);const N=a*k;return FN("B","m36limon",{a,k},
  SK(`Limonatada suyun miktarı, limon suyunun ${k} katı olacak.`,"Su miktarını bulmak için ne yaparız?",bakariz(r,[`Limon suyunu ${k} ile çarparız.`,`Limon suyuna ${k} ekleriz.`,`Limon suyunu ${Z.ek(k,"e")} böleriz.`]),["Su daha mı çok olacak, daha mı az?",`Her kutuda limon suyu kadar su var.`],`${k} ile çarparız`),
  SK(`${a} bardak limon suyu var. Su onun ${k} katı.`,"Kaç bardak su gerekir?",sayiSik2(r,N,a+k,[N-a,N+a,N+1]),["Bir kutuda kaç bardak su var?","Kutular doluyor. Her kutuda aynı sayıda bardak var."],`${N} bardak`),`${k} × ${a} = ${N} bardak su`)};

}catch(e){console.error("FIN3 parça 3_6.js",e)}
try{/* 3_7.js */
// 7 Mart finali · iki okulun gezisi (C)
sahne2("m37gezi",{H:212,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,212,"#e2f1fb","#b9c0c9",200);x.fillStyle="#b9c0c9";x.fillRect(0,86,FW,14);
  v.L.forEach(([m,n],i)=>{const Y=i?198:94,w=Math.min(62,222/m);Z.nesne(x,"hr_school",40,Y,66);Z.yazi(x,(i+1)+". okul",40,Y-78,PX,"#1f3a6e");for(let k=0;k<m;k++){const X=92+(k+.5)*w;Z.nesne(x,i?"hr_minibus":"hr_bus",X-(son?Math.abs(Math.sin(t/20))*6:0),Y,Math.min(i?32:42,w*.62));etiket(x,n,X,Y-60,36,28,{px:20,cizgi:g?"#ffb020":i?"#7c5cff":"#e08a00",k:g?4:2.4})}if(ac)etiket(x,m*n,336,Y-22,42,32,{px:20,cizgi:"#22b573",k:3})})}});
F3.tmar3kuzu=r=>{const es=r()<.5,[a,b]=Z.sec(r,es?[[[3,8],[4,6]],[[2,9],[3,6]],[[2,10],[4,5]],[[3,10],[5,6]]]:[[[3,9],[4,7]],[[2,9],[4,5]],[[3,8],[5,5]],[[3,10],[4,7]]]),P=a[0]*a[1],Q=b[0]*b[1],SS=["1. okuldan daha çok","2. okuldan daha çok","İkisinden eşit sayıda"],d=P>Q?0:P<Q?1:2;return FN("C","m37gezi",{L:[a,b]},
  SK("İki okul geziye gidiyor. Araçların üstünde çocuk sayısı yazıyor.","Hangi okuldan daha çok çocuk gidiyor?",{siklar:SS,dogru:d},["Bir okulun bütün araçlarında kaç çocuk var?","Yanan sayıları her okul için ayrı topla."],SS[d]),
  SK(`1. okuldan ${P}, 2. okuldan ${Q} çocuk bulduk.`,"Bu sayıları hangi işlemlerle kontrol ederiz?",bakariz(r,[`${a[0]} × ${a[1]} ve ${b[0]} × ${b[1]}`,`${a[0]} + ${a[1]} ve ${b[0]} + ${b[1]}`,`${a[1]} − ${a[0]} ve ${b[1]} − ${b[0]}`]),["Her araçta aynı sayıda çocuk var mı?","Araçları ve üstlerindeki sayıları yeniden oku."],`${a[0]} × ${a[1]} ve ${b[0]} × ${b[1]}`),`1. okul ${P}, 2. okul ${Q} çocuk`)};

}catch(e){console.error("FIN3 parça 3_7.js",e)}
try{/* 3_8.js */
// 8 Mart finali · bayram alışverişi (A)
sahne2("m38alis",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,204,"#fdeaf0","#b98148",150);x.fillStyle="#8a5a2b";x.fillRect(0,146,FW,7);const w=Math.min(60,250/v.m);
  for(let i=0;i<v.m;i++){const X=18+(i+.5)*w;Z.nesne(x,"e_1f381",X,146,Math.min(56,w-4),{dy:son?-Math.abs(Math.sin(t/9+i))*5:0});etiket(x,v.n+" TL",X,170,w-4,28,{cizgi:g?"#ffb020":"#e08a00",k:g?4:2})}
  etiket(x,v.m+" kutu şeker",130,34,190,36,{px:20,cizgi:"#c2255c",k:2.4});x.fillStyle="#7a5230";x.fillRect(286,8,66,138);x.fillStyle="#bfe3fa";x.fillRect(293,60,52,86);etiket(x,"Açılış",319,24,60,24,{});etiket(x,"9.00",319,48,60,24,{px:18,cizgi:"#2f74c4"});if(ac){x.save();x.strokeStyle="#e03131";x.lineWidth=4;x.beginPath();x.moveTo(292,56);x.lineTo(346,14);x.stroke();x.restore()}}});
F3.tmar3prob=r=>{let m,n;do{m=Z.ri(r,3,5);n=Z.sec(r,[11,12,15,20])}while(m===n);const N=m*n;return FN("A","m38alis",{m,n},
  SK(`${m} kutu şeker alındı. Kutusu ${n} lira. Dükkân 9.00'da açıldı.`,"Ödenecek parayı bulmak için hangi bilgi gerekmez?",bakariz(r,["Dükkânın açılış saati","Alınan kutu sayısı","Bir kutunun fiyatı"]),["Bu bilgi olmasa parayı yine bulur muyuz?","Yanan etiketler parayı bulmaya yarıyor."],"dükkânın açılış saati"),
  SK(`${m} kutu şeker alındı. Bir kutu ${n} lira.`,"Hepsi için kaç lira ödenir?",sayiSik2(r,N,m+n,[N-n,N+n,N+9]),["İki kutu kaç lira eder?","Yanan etiketleri sırayla topla."],`${N} lira`),`${m} × ${n} = ${N} lira`)};

}catch(e){console.error("FIN3 parça 3_8.js",e)}
try{/* 3_9.js */
// 9 Mart finali · sandalye düzeni (C)
sahne2("m39sandalye",{H:214,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),R=ac?v.b:v.a,K=ac?v.a:v.b,h=Math.min(42,166/R),w=Math.min(44,206/K);zemin(x,214,"#f4ead9","#e3cba4",40);x.fillStyle="#7b2d3b";x.fillRect(0,0,FW,10);
  for(let i=0;i<R;i++)for(let j=0;j<K;j++){x.save();if(g&&!S.as&&j===0)hal(x,14+(j+.5)*w,44+(i+.6)*h,h*.7);x.restore();Z.nesne(x,"hr_chair",14+(j+.5)*w,44+(i+1)*h,h-3,{golge:false})}
  etiket(x,v.a+" sıra, "+v.b+" sütun",286,70,132,30,{px:PX,cizgi:"#8a7a4a",k:2});etiket(x,ac?v.b+" sıra, "+v.a+" sütun":v.b+" sıra, ? sütun",286,120,132,32,{px:PX,cizgi:ac?"#22b573":"#e08a00",k:3});if(g&&S.as){isikKutu(x,220,53,132,34,t);isikKutu(x,220,103,132,34,t)}}});
const hal=(x,X,Y,q)=>{x.fillStyle="rgba(255,190,40,.55)";x.beginPath();x.arc(X,Y,q,0,TAU);x.fill()};
F3.tmar3kare=r=>{let a,b;do{a=Z.ri(r,3,5);b=Z.ri(r,3,6)}while(a===b);const o=Z.karis(r,[`${a} × ${b} = ${b} × ${a}`]);return FN("C","m39sandalye",{a,b},
  SK(`Salonda ${a} sıra, ${b} sütun sandalye var. Aynı sandalyeler ${b} sıra olacak.`,"Yeni düzende kaç sütun olur?",sayiSik2(r,a,b,[a+1,a-1,a+b]),["Sandalyelerin sayısı değişiyor mu?","Yanan sandalyeler yeni düzende bir sıra oluyor."],`${a} sütun`),
  SK(`${b} sıra, ${a} sütun bulduk. Kontrol edelim.`,"Hangi eşitlik sandalyelerin aynı kaldığını gösterir?",bakariz(r,[`${a} × ${b} = ${b} × ${a}`,`${a} + ${b} = ${b} × ${a}`,`${a} × ${b} = ${b} + ${a}`]),["Sandalye sayısını hangi işlem bulur?","Yanan iki etiketi çarpmaya çevir."],o[0]),`${a} × ${b} = ${b} × ${a} = ${a*b}`)};

}catch(e){console.error("FIN3 parça 3_9.js",e)}
try{/* 3_10.js */
// 10 Mart finali · fidan dikimi (B)
sahne2("m310fidan",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),h=150/v.k,y=son||(g&&S.as);zemin(x,204,"#cfeafc","#a5753f",44);etiket(x,v.N+" fidan",74,22,120,30,{px:20,cizgi:"#2f9152",k:2.4});etiket(x,v.k+" sıra",286,22,100,30,{px:20,cizgi:"#e08a00",k:2.4});
  for(let i=0;i<v.k;i++){const Y=50+i*h;x.fillStyle="#7d5328";x.beginPath();x.roundRect(8,Y+2,344,h-5,6);x.fill();x.fillStyle="#8f6233";x.beginPath();x.roundRect(12,Y+4,336,h*.4,5);x.fill();Z.yazi(x,(i+1)+".",26,Y+h/2,18,"#fff3d0");const n=son?v.n:y?Math.min(v.n,Math.floor((t-S.yardT-i*4)/26)):0;for(let j=0;j<Math.max(0,n);j++)Z.nesne(x,"hr_seedling",66+j*34,Y+h-6,Math.min(30,h-4),{golge:false});if(!y||n<v.n)Z.yazi(x,"?",330,Y+h/2,20,"#ffd23f")}
  if(g&&!S.as)isikKutu(x,234,5,104,34,t)}});
F3.tmar3tarla=r=>{let k,n;do{k=Z.ri(r,3,5);n=Z.ri(r,4,8)}while(k===n);const N=k*n;return FN("B","m310fidan",{N,k,n},
  SK(`Okul bahçesine ${N} fidan, ${k} sıraya eşit dikilecek.`,"Bir sıradaki fidan sayısını nasıl buluruz?",bakariz(r,[`${Z.ek(N,"i")} ${Z.ek(k,"e")} böleriz.`,`${Z.ek(N,"i")} ${k} ile çarparız.`,`${Z.ek(N,"den")} ${Z.ek(k,"i")} çıkarırız.`]),["Fidanları sıralara nasıl dağıtırız?","Yanan etikete bak. Her sıra aynı sayıda alacak."],`${Z.ek(N,"i")} ${Z.ek(k,"e")} böleriz`),
  SK(`${N} fidan ${k} sıraya eşit dikilecek.`,"Bir sıraya kaç fidan dikilir?",sayiSik2(r,n,n+1,[n-1,n+2,N-k]),["Her sıraya 2 fidan dikilse kaçı biter?","Fidanlar sıralara dağılıyor. Bir sırayı say."],`${n} fidan`),`${N} ÷ ${k} = ${n} fidan`)};

}catch(e){console.error("FIN3 parça 3_10.js",e)}
try{/* 3_11.js */
// 11 Mart finali · misafir masaları (C)
sahne2("m311masa",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),y=ac||(g&&!S.as);zemin(x,206,"#fdf3e3","#e0c39a",60);etiket(x,v.N+" misafir",86,26,140,32,{px:20,cizgi:"#6a3fe0",k:2.4});etiket(x,"her masaya "+v.k,264,26,160,32,{px:20,cizgi:"#e08a00",k:2.4});
  const n=y?(ac?v.c:Math.min(v.c,1+Math.floor((t-S.yardT)/40))):1,ko=n>5?Math.ceil(n/2):Math.max(3,n),w=348/ko,h=n>5?72:120;for(let i=0;i<n;i++){const sr=n>5?2:1,sn=n>5?(i<ko?ko:n-ko):n,X=180+(i%ko-(sn-1)/2)*w,Y=(sr>1?88:122)+Math.floor(i/ko)*h,R=n===1?40:Math.min(20,w*.26);for(let j=0;j<v.k;j++){const q=j/v.k*TAU-Math.PI/2;Z.spr(x,"hr_chair",X+Math.cos(q)*R*1.3,Y+Math.sin(q)*R*1.15,R*.8)}x.fillStyle="#c98f52";x.strokeStyle="#7a4a1c";x.lineWidth=2;x.beginPath();x.arc(X,Y,R*.85,0,TAU);x.fill();x.stroke();Z.yazi(x,v.k,X,Y,18,"#fff")}
  if(!y)Z.yazi(x,"Kaç masa?",290,130,20,"#c2410c");if(g){if(S.as){isikKutu(x,16,10,140,32,t)}else isikKutu(x,184,10,160,32,t)}}});
F3.tmar3esit=r=>{let k,c;do{k=Z.sec(r,[4,5,6]);c=Z.ri(r,5,8)}while(k===c);const N=k*c;return FN("C","m311masa",{N,k,c},
  SK(`${N} misafir gelecek. Her masaya ${k} kişi oturacak.`,"Kaç masa kurulur?",sayiSik2(r,c,c+1,[c-1,c+2,N-k]),["İki masaya kaç kişi oturur?","Yanan sayıyla ritmik say, masalar çoğalıyor."],`${c} masa`),
  SK(`${c} masa bulduk. Herkes oturdu mu, kontrol edelim.`,"Hangi işlem bütün misafirleri verir?",bakariz(r,[`${c} × ${k}`,`${c} + ${k}`,`${N} − ${k}`]),["Her masada kaç kişi var?","Sonuç, yanan sayıya eşit olmalı."],`${c} × ${k} = ${N}`),`${N} ÷ ${k} = ${c} masa`)};

}catch(e){console.error("FIN3 parça 3_11.js",e)}
try{/* 3_12.js */
// 12 Mart finali · kaplumbağaların yaşı (B)
sahne2("m312yas",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),w=Math.min(54,214/v.k),X0=132;zemin(x,200,"#dff0e2","#b7d98d",186);Z.spr(x,"hr_turtle",42,60,44);Z.yazi(x,"Yavru",98,56,18,"#2f6b4f");Z.spr(x,"hr_turtle",44,136,78);Z.yazi(x,"Nine",104,120,18,"#2f6b4f");
  const kt=(X,Y,s,c)=>{x.fillStyle=c;x.strokeStyle="#2f6b4f";x.lineWidth=2;x.beginPath();x.roundRect(X,Y,w-3,42,6);x.fill();x.stroke();Z.yazi(x,s,X+(w-3)/2,Y+22,21,"#22314d")};kt(X0,35,v.n,"#ffe066");const u=ac||g&&!S.as;for(let i=0;i<v.k;i++)kt(X0+i*w,115,son||g&&S.as&&i<v.k-1&&(t-S.yardT)/30>i?v.n:"?",u||son?"#b2f2bb":"#eef7ee");etiket(x,son?v.k+" × "+v.n+" = "+v.k*v.n:v.k+" katı",246,176,150,28,{px:18,cizgi:son?"#22b573":"#6a3fe0",k:2.4});if(g&&!S.as){isikKutu(x,X0-3,31,w+3,50,t);isikKutu(x,X0-3,111,v.k*w+3,50,t)}}});
F3.tmar3amb=r=>{for(let i=0;i<4;i++)r();const [n,k]=Z.sec(r,[[8,4],[9,4],[7,5],[8,6],[9,5],[7,6],[12,4],[11,5],[13,3]]),N=n*k;return FN("B","m312yas",{n,k},
  SK(`Yavru kaplumbağa ${n} yaşında. Ninesinin yaşı onun ${k} katı.`,"Ninesinin yaşını nasıl buluruz?",bakariz(r,[`${Z.ek(n,"i")} ${k} ile çarparız.`,`${n} ile ${Z.ek(k,"i")} toplarız.`,`${Z.ek(n,"den")} ${Z.ek(k,"i")} çıkarırız.`]),["Ninenin yaşı yavrununkinden kaç kez büyük?","Yanan kutulara bak. Her yeşil kutu yavrunun yaşı kadar."],`${Z.ek(n,"i")} ${k} ile çarparız`),
  SK(`Yavru ${n} yaşında. Ninesi onun ${k} katı yaşında.`,"Ninesi kaç yaşında?",sayiSik2(r,N,n+k,[N-n,N+n,N+2]),["Yavrunun yaşının 2 katı kaç eder?","Kutular doluyor. Son kutuyu sen ekle."],`${N} yaşında`),`${k} × ${n} = ${N} yaşında`)};

}catch(e){console.error("FIN3 parça 3_12.js",e)}
try{/* 3_13.js */
// 13 Mart finali · duvar kâğıdı (A)
sahne2("m313duvar",{H:192,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X0=22,u=316/(v.k*(v.s+.6)),px=n=>X0+n*u;x.fillStyle="#e6eefb";x.fillRect(0,0,FW,192);x.fillStyle="#dbe5f7";for(let i=0;i<FW;i+=40)x.fillRect(i,0,20,128);x.fillStyle="#fff";x.strokeStyle="#8a93b5";x.lineWidth=2;x.beginPath();x.rect(6,16,348,100);x.fill();x.stroke();
  const gs=son?v.s:g&&S.as?2+Math.min(v.s-3,Math.floor((t-S.yardT)/40)):ac?3:2,L=son?v.k*v.s+2:gs*v.k+1;for(let i=1;i<=gs;i++){const X=px(i*v.k);Z.spr(x,"hr_glowing_star",X,64,Math.min(40,v.k*u-6));Z.yazi(x,i+".",X,100,PX,"#1f3a6e")}if(!son){Z.yazi(x,v.s+". yıldız ?",300,66,18,"#c2410c")}
  x.fillStyle="#ffe9a8";x.fillRect(6,130,348,50);x.strokeStyle="#8a6a2a";x.strokeRect(6,130,348,50);for(let n=0;n<=L;n++){const b=n%10===0;x.lineWidth=b?2.4:1.2;x.beginPath();x.moveTo(px(n),130);x.lineTo(px(n),b?146:n%5?138:142);x.stroke();if(b)Z.yazi(x,n,px(n),160,PX,"#5b3a18")}if(g&&!S.as){isikKutu(x,px(v.k)-20,42,40,44,t);isikKutu(x,px(2*v.k)-20,42,40,44,t)}}});
F3.tmar3tav=r=>{const k=Z.ri(r,4,8),s=Z.sec(r,k>6?[4,5]:[5,6]),N=k*s;return FN("A","m313duvar",{k,s},
  SK(`Duvar kâğıdında her ${k} santimde bir yıldız var. İlk yıldız ${Z.ek(k,"de")}.`,"İlk üç yıldız hangi santimlerde?",bakariz(r,[`${k}, ${2*k}, ${3*k}`,`${k}, ${k+1}, ${k+2}`,`${k}, ${k+10}, ${k+20}`]),["Bir yıldızdan ötekine kaç santim var?","Yanan iki yıldızın altındaki santimlere bak."],`${k}, ${2*k}, ${3*k}`),
  SK(`Yıldızlar her ${k} santimde bir geliyor.`,`${s}. yıldız kaçıncı santimde?`,sayiSik2(r,N,N-k,[k+s,N+k,N+1]),[`${Z.ek(k,"er")} ${Z.ek(k,"er")} sayarken 3. sayı kaç?`,"Yıldızlar beliriyor. Her birinde ritmik say."],`${N}. santimde`),`${s} × ${k} = ${N}. santim`)};

}catch(e){console.error("FIN3 parça 3_13.js",e)}
try{/* 3_14.js */
// 14 Mart finali · geziye minibüs (C)
sahne2("m314minibus",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,200,"#e2f1fb","#9aa3ad",150);Z.nesne(x,"hr_school",46,152,84);etiket(x,v.N+" çocuk",146,28,130,34,{px:21,cizgi:"#6a3fe0",k:2.6});etiket(x,"bir minibüs "+v.k+" kişilik",250,72,196,32,{px:18,cizgi:"#e08a00",k:2.6});
  const n=ac?v.c:g?Math.min(v.c-1,1+Math.floor((t-S.yardT)/40)):1,w=Math.min(56,262/n);for(let i=0;i<n;i++){const X=98+(i+.5)*w;Z.nesne(x,"hr_minibus",X-(son?Math.abs(Math.sin(t/18))*6:0),172,Math.min(34,w*.6),{golge:false});etiket(x,v.k,X,122,34,26,{px:19,cizgi:"#e08a00"})}if(!ac)Z.yazi(x,"kaç minibüs?",280,186,18,"#fff",{kenar:"#46505c",kenarW:4});if(g)isikKutu(x,S.as?81:152,S.as?11:56,S.as?130:196,S.as?34:32,t)}});
F3.tmar3elma=r=>{let k,c;[k,c]=Z.sec(r,[[12,3],[11,4],[8,6],[9,4],[12,4],[8,4],[9,3]]);const N=k*c;return FN("C","m314minibus",{N,k,c},
  SK(`${N} çocuk geziye gidecek. Bir minibüse ${k} çocuk biniyor.`,"Kaç minibüs gerekir?",sayiSik2(r,c,c+1,[c-1,c+2,N-k]),["İki minibüse kaç çocuk biner?","Yanan sayıyla ritmik say, minibüsler geliyor."],`${c} minibüs`),
  SK(`${c} minibüs bulduk. Bir eksiği yeter miydi, bakalım.`,`${c-1} minibüs gelseydi ne olurdu?`,bakariz(r,[`${k} çocuk açıkta kalırdı.`,"Bütün çocuklar sığardı.",`${k} koltuk boş kalırdı.`]),[`${c-1} minibüse kaç çocuk biner?`,"Yanan çocuk sayısından binenleri çıkar."],`${k} çocuk açıkta kalırdı`),`${N} ÷ ${k} = ${c} minibüs`)};

}catch(e){console.error("FIN3 parça 3_14.js",e)}
try{/* 3_15.js */
// 15 Mart finali · okulda yol tarifi (A)
sahne2("m315okul",{H:212,kutu:S=>Array.from({length:18},(_,i)=>[i,30+(i%6)*50,46+Math.floor(i/6)*54,50,54]),ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,212,"#eef2fb");etiket(x,v.y1,120,22,170,32,{px:18,cizgi:ac?"#22b573":"#6a3fe0",k:2.4});etiket(x,v.y2,280,22,140,32,{px:18,cizgi:"#e08a00",k:2.4});
  for(let i=0;i<18;i++){const X=30+(i%6)*50,Y=46+Math.floor(i/6)*54;x.fillStyle=(i+Math.floor(i/6))%2?"#fff":"#f1ecff";x.fillRect(X,Y,50,54);x.strokeStyle="#b9b0d8";x.lineWidth=1.3;x.strokeRect(X,Y,50,54);const s=S.vur===i&&!son?kayma(S):0;if(son&&i===v.d){x.fillStyle="#d3f9d8";x.fillRect(X+1,Y+1,48,52)}if(v.O[i])Z.spr(x,v.O[i],X+(son&&i===v.d?35:25)+s,Y+27,son&&i===v.d?26:32);else if(s)etiket(x,"?",X+25+s,Y+27,30,30,{})}
  const c0=v.b%6,r0=Math.floor(v.b/6),cx=c=>55+c*50,cy=r=>73+r*54;const u=son?v.n+v.m:g&&S.as?Math.min(v.n,Math.floor((t-S.yardT)/26)):0;x.strokeStyle="#6a3fe0";x.lineWidth=5;x.lineCap="round";if(u){x.beginPath();x.moveTo(cx(c0),cy(r0));const e=Math.min(u,v.n);x.lineTo(cx(c0+e*v.dx),cy(r0));if(u>v.n)x.lineTo(cx(c0+v.n*v.dx),cy(r0+(u-v.n)*v.dy));x.stroke()}Z.spr(x,"zf_ada_ayakta",cx(son?v.d%6:c0)-(son?11:0),cy(son?Math.floor(v.d/6):r0),46);if(g&&!S.as)isikKutu(x,35,6,170,32,t)}});
F3.tmar3ahir=r=>{const n=Z.ri(r,2,4),m=Z.ri(r,1,2),dx=r()<.5?1:-1,dy=r()<.5?1:-1,c0=dx>0?Z.ri(r,0,5-n):Z.ri(r,n,5),r0=dy>0?Z.ri(r,0,2-m):Z.ri(r,m,2),b=r0*6+c0,d=(r0+dy*m)*6+c0+dx*n,X=dx>0?"sağa":"sola",Y=dy>0?"aşağı":"yukarı",O={},yk=[(r0+dy*m)*6+c0+dx*(n-1),r0*6+c0+dx*n].concat(Z.karis(r,Array.from({length:18},(_,i)=>i))).filter((i,k,A)=>i!==b&&i!==d&&A.indexOf(i)===k).slice(0,3),K=Z.karis(r,["hr_books","hr_soccer_ball","hr_artist_palette","hr_sandwich"]);[d,...yk].forEach((i,k)=>O[i]=K[k]);const AD={hr_books:"kitaplar",hr_soccer_ball:"top",hr_artist_palette:"boya paleti",hr_sandwich:"sandviç"};return FN("A","m315okul",{b,d,n,m,dx,dy,O,y1:n+" kare "+X,y2:m+" kare "+Y},
  SK(`Tarif: ${n} kare ${X}, sonra ${m} kare ${Y}.`,"Ada ilk adımını hangi yöne atacak?",bakariz(r,[X,Y,dx>0?"sola":"sağa"]),["Tarifte önce hangi yön yazıyor?","Yanan etiketi oku."],X),
  TK(`Ada tarifi uyguladı: ${n} kare ${X}, ${m} kare ${Y}.`,"Ada hangi resmin yanına vardı? Dokun.",d,yk,["Birinci bölümde kaç kare gidiyor?","Mor çizgiyi izle, tarifin kalanını sen sürdür."],AD[O[d]]),`${n} kare ${X}, ${m} kare ${Y}`)};

}catch(e){console.error("FIN3 parça 3_15.js",e)}
try{/* 3_16.js */
// 16 Mart finali · satranç kursu günleri (C)
sahne2("m316kurs",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,196,"#eef2fb","#d9b27c",176);x.fillStyle="#2f6b4f";x.strokeStyle="#8a5a2b";x.lineWidth=5;x.beginPath();x.roundRect(50,8,260,38,6);x.fill();x.stroke();Z.yazi(x,"Resim kursu: haftada bir gün",180,28,17.2,"#fff");
  for(let i=0;i<4;i++){const X=48+i*88,k=v.a+7*i,go=i===0||ac||g&&!S.as&&i<3&&(t-S.yardT)/30>i;x.fillStyle="#fff";x.strokeStyle=i===3?"#e08a00":"#2f74c4";x.lineWidth=i===3?3.4:2;x.beginPath();x.roundRect(X-37,66,74,86,7);x.fill();x.stroke();x.fillStyle=i===3?"#e08a00":"#2f74c4";x.fillRect(X-36,67,72,24);Z.yazi(x,(i+1)+". ders",X,80,PX,"#fff");Z.yazi(x,go?k:"?",X,114,28,go?"#22314d":"#c2410c");Z.yazi(x,"Mart",X,139,PX,"#7a5230");if(i&&(son||g&&S.as)){x.strokeStyle="#6a3fe0";x.lineWidth=3;x.beginPath();x.ellipse(X-44,160,34,12,0,0,Math.PI);x.stroke();Z.yazi(x,"7",X-44,184,18,"#6a3fe0")}}if(g)isikKutu(x,S.as?270:7,62,82,94,t)}});
F3.tmar3tak=r=>{for(let i=0;i<5;i++)r();const a=Z.ri(r,2,9),c=a+21;return FN("C","m316kurs",{a},
  SK(`Resim kursu haftada bir gün. İlk ders ${a} Mart'ta.`,"4. ders hangi gün?",bakariz(r,[c+" Mart",(a+28>31?a+14:a+28)+" Mart",a+20+" Mart"]),["İkinci ders ilk dersten kaç gün sonra?","Kartlar açılıyor. Yedişer saymayı sen sürdür."],`${c} Mart`),
  SK(`4. dersi ${c} Mart bulduk. Şimdi kontrol edelim.`,"Hangi işlem 4. dersin gününü verir?",bakariz(r,[`${a} + 7 + 7 + 7`,`${a} + 7 + 7`,`${a} + 7 + 4`]),["1. dersten 4. derse kaç hafta geçiyor?","Mor yayları say. Her yay bir hafta."],`${a} + 7 + 7 + 7`),`${a}, ${a+7}, ${a+14}, ${c} Mart`)};

}catch(e){console.error("FIN3 parça 3_16.js",e)}
try{/* 3_17.js */
// 17 Mart finali · masa ve tabure ayakları (B)
sahne2("m317ayak",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,200,"#fdf3e3","#e0c39a",112);etiket(x,"Toplam "+v.N+" ayak",180,22,190,32,{px:20,cizgi:"#6a3fe0",k:2.6});
  const w=Math.min(84,340/v.m);for(let i=0;i<v.m;i++){const X=180+(i-(v.m-1)/2)*w;x.strokeStyle="#7a4a1c";x.lineWidth=5;[-26,-12,12,26].forEach((d,k)=>{x.beginPath();x.moveTo(X+d,72);x.lineTo(X+d*1.08,k%3?100:110);x.stroke()});x.fillStyle="#c98f52";x.lineWidth=2;x.beginPath();x.roundRect(X-35,62,70,12,4);x.fill();x.stroke();if(ac||g)etiket(x,"4",X,52,26,24,{cizgi:"#e08a00"})}
  const n=son?v.k:g&&S.as?Math.min(v.k-1,1+Math.floor((t-S.yardT)/45)):1,u=Math.min(48,330/v.k);for(let i=0;i<n;i++){const X=180+(i-(v.k-1)/2)*u;x.strokeStyle="#2f5d8a";x.lineWidth=4;[-11,0,11].forEach(d=>{x.beginPath();x.moveTo(X+d*.7,152);x.lineTo(X+d,d?172:177);x.stroke()});x.fillStyle="#74b9f0";x.lineWidth=2;x.beginPath();x.ellipse(X,150,16,6,0,0,TAU);x.fill();x.stroke()}
  if(!son)Z.yazi(x,"kaç tabure?",300,190,PX,"#1f3a6e");etiket(x,ac&&!son?`taburelere ${v.N} − ${4*v.m} = ${v.N-4*v.m} ayak`:"bir masa 4, bir tabure 3 ayak",180,128,276,25,{px:PX,cizgi:"#8a7a4a"});if(g&&!S.as)isikKutu(x,180-v.m*w/2,38,v.m*w,76,t)}});
F3.tmar3ayak=r=>{const m=Z.ri(r,2,4),k=Z.sec(r,[3,4,5,6].filter(q=>q!==m)),N=4*m+3*k,c=k;return FN("B","m317ayak",{m,k,N},
  SK(`Kafede ${m} masa ve tabureler var. Hepsinin toplam ${N} ayağı var.`,"Tabure sayısı için önce neyi buluruz?",bakariz(r,["Masaların ayak sayısını buluruz.","Masa ile tabureyi toplarız.","Bütün ayakları ikiye böleriz."]),["Hangi eşyanın sayısını biliyoruz?","Yanan masaların ayaklarını düşün."],"masaların ayak sayısını"),
  SK(`Masaların ${4*m} ayağı var. Kalan ${N-4*m} ayak taburelerin.`,"Bir tabure 3 ayaklı. Kaç tabure var?",sayiSik2(r,c,c+1,[c-1,c+2,N-4*m]),["İki taburenin kaç ayağı olur?","Tabureler geliyor. 3'er say, kalanını sen sürdür."],`${c} tabure`),`${N-4*m} ÷ 3 = ${k} tabure`)};

}catch(e){console.error("FIN3 parça 3_17.js",e)}
try{/* 3_18.js */
// 18 Mart finali · kütüphaneye kitap kolileri (C)
sahne2("m318kitap",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),w=Math.min(64,344/Math.ceil(v.k/(v.k>5?2:1))),ko=v.k>5?Math.ceil(v.k/2):v.k;zemin(x,196,"#eef2fb","#cda878",180);(v.k>5?[92,164]:[140]).forEach(Y=>{x.fillStyle="#b98148";x.fillRect(14,Y-1,332,6)});for(let i=0;i<v.k;i++){const r=Math.floor(i/ko),sn=r?v.k-ko:ko,X=180+(i%ko-(sn-1)/2)*w,Y=v.k>5?92+r*72:140;Z.nesne(x,"hr_package",X,Y,Math.min(54,w-6));etiket(x,"10",X,Y-20,36,25,{px:19,cizgi:g&&!S.as?"#ffb020":"#2f74c4",k:g&&!S.as?3.6:2})}
  etiket(x,ac?v.k+" × 10 = "+v.k*10+" kitap":v.k+" koli, her birinde 10 kitap",180,20,260,32,{px:18,cizgi:ac?"#22b573":"#6a3fe0",k:2.4});if(g&&S.as)isikKutu(x,50,4,260,32,t)}});
F3.tmar3koli=r=>{for(let i=0;i<5;i++)r();const k=Z.sec(r,[6,7,8,9,12]),N=k*10;return FN("C","m318kitap",{k},
  SK(`Kütüphaneye ${k} koli kitap geldi. Her kolide 10 kitap var.`,"Kütüphaneye kaç kitap geldi?",sayiSik2(r,N,k+10,[N+10,N-10,N+1]),["İki kolide kaç kitap olur?","Yanan kolileri onar onar say."],`${N} kitap`),
  SK(`${N} kitap bulduk. Şimdi sonucu kontrol edelim.`,"Hangi işlem yeniden koli sayısını verir?",bakariz(r,[`${N} ÷ 10`,`${N} − 10`,`${N} + 10`]),["Kitapları yine 10'arlı kolilere koysak ne buluruz?","Yanan çarpmayı bölmeye çevir."],`${N} ÷ 10 = ${k}`),`${k} × 10 = ${N} kitap`)};

}catch(e){console.error("FIN3 parça 3_18.js",e)}
try{/* 3_19.js */
// 19 Mart finali · asansör (B)
sahne2("m319asansor",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,200,"#e9edf5","#b9c0cc",182);const u=son?1:0;x.fillStyle="#6b7686";x.fillRect(20,8,104,176);x.fillStyle="#2b3440";x.fillRect(28,34,88,148);x.fillStyle="#ffd43b";Z.yazi(x,v.k+" kişilik",72,22,18,"#ffd43b");const Y=182-(son?Math.abs(Math.sin(t/30))*24:0);x.fillStyle="#dfe5ec";x.fillRect(32,Y-96,80,94);x.strokeStyle="#8a93a3";x.lineWidth=3;x.strokeRect(32,Y-96,80,94);for(let i=0;i<v.k;i++)Z.spr(x,["boy","girl","e_1f468","e_1f469"][i%4],46+(i%3)*26,Y-74+Math.floor(i/3)*28,24);
  etiket(x,v.N+" kişi bekliyor",242,24,190,32,{px:19,cizgi:"#6a3fe0",k:2.6});const kl=son?0:v.N-v.k*(ac?0:0),kol=v.N>30?9:8,n=v.N,w=212/kol;if(!son)for(let i=0;i<n;i++){const X=140+(i%kol+.5)*w,Y1=62+Math.floor(i/kol)*25,gr=Math.floor(i/v.k),is=g&&S.as&&gr<Math.min(v.c-1,1+Math.floor((t-S.yardT)/45));if(is){x.fillStyle=["#ffe066","#a5d8ff","#b2f2bb","#ffc9c9","#d0bfff","#ffd8a8"][gr%6];x.beginPath();x.arc(X,Y1,12.5,0,TAU);x.fill()}Z.spr(x,["boy","girl","e_1f468","e_1f469"][i%4],X,Y1,22)}else etiket(x,v.c+" sefer",242,110,130,44,{px:24,cizgi:"#22b573",k:3.4});if(g&&!S.as)isikKutu(x,26,8,92,28,t)}});
F3.tmar3sagim=r=>{for(let i=0;i<5;i++)r();const [k,c]=Z.sec(r,[[8,4],[7,5],[9,4],[6,5],[5,7],[8,5],[7,4]]),N=k*c;return FN("B","m319asansor",{N,k,c},
  SK(`Asansör her seferde ${k} kişi taşıyor. ${N} kişi bekliyor.`,"Kaç sefer gerektiğini nasıl buluruz?",bakariz(r,[`${Z.ek(N,"i")} ${Z.ek(k,"e")} böleriz.`,`${Z.ek(N,"i")} ${k} ile çarparız.`,`${Z.ek(N,"den")} ${Z.ek(k,"i")} çıkarırız.`]),["Her seferde aynı sayıda kişi mi biniyor?","Yanan levhaya bak. İnsanları o kadarlık gruplara ayır."],`${Z.ek(N,"i")} ${Z.ek(k,"e")} böleriz`),
  SK(`${N} kişi, ${Z.ek(k,"er")} ${Z.ek(k,"er")} binecek.`,"Asansör kaç sefer yapar?",sayiSik2(r,c,c+1,[c-1,c+2,N-k]),["İki seferde kaç kişi çıkar?","Renkli gruplar birer sefer. Kalanları da sen grupla."],`${c} sefer`),`${N} ÷ ${k} = ${c} sefer`)};

}catch(e){console.error("FIN3 parça 3_19.js",e)}
try{/* 3_20.js */
// 20 Mart finali · otobüs koltukları (A)
sahne2("m320koltuk",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,200,"#e2f1fb");for(let b=0;b<v.m;b++){const W=344/v.m,X=8+b*W;x.fillStyle="#ffd43b";x.strokeStyle="#b08900";x.lineWidth=2.4;x.beginPath();x.roundRect(X+3,46,W-8,132,12);x.fill();x.stroke();x.fillStyle="#fffbe6";x.beginPath();x.roundRect(X+9,54,W-20,106,6);x.fill();x.fillStyle="#33415c";[.22,.78].forEach(k=>{x.beginPath();x.arc(X+W*k,180,9,0,TAU);x.fill()});const u=(W-24)/v.n,h=102/v.s;for(let i=0;i<v.s;i++)for(let j=0;j<v.n;j++){const no=b*v.s+i,is=son||g&&S.as&&(t-S.yardT)/16>no;x.fillStyle=is?"#74c0fc":"#c3ccd9";x.strokeStyle="#5b6b84";x.lineWidth=1.2;x.beginPath();x.roundRect(X+11+j*u+1,56+i*h+1,u-3,h-3,3);x.fill();x.stroke()}}
  etiket(x,ac?`${v.m} × ${v.s} × ${v.n}`:`${v.m} otobüs, ${v.s} sıra, sırada ${v.n} koltuk`,180,24,ac?200:320,32,{px:ac?22:18,cizgi:ac?"#22b573":"#6a3fe0",k:2.6});if(g&&!S.as)isikKutu(x,20,8,320,32,t)}});
F3.tmar3trs=r=>{for(let i=0;i<5;i++)r();const [m,s,n]=Z.sec(r,[[2,7,5],[2,8,5],[2,9,4],[3,6,4],[2,6,5],[3,7,4],[3,8,3],[2,7,4],[3,5,4],[2,9,5]]),N=m*s*n;return FN("A","m320koltuk",{m,s,n},
  SK(`${m} otobüs var. Birinde ${s} sıra, her sırada ${n} koltuk var.`,"Bütün koltukları hangi işlem bulur?",bakariz(r,[`${m}×${s}×${n}`,`${m}+${s}+${n}`,`${m}×${s}+${n}`]),["Bir otobüsün koltuklarını nasıl buluruz?","Yanan etikette üç sayı da eş grupları anlatıyor."],`${m} × ${s} × ${n}`),
  SK(`Koltuk sayısı ${m} × ${s} × ${n} işlemiyle bulunur.`,"Otobüslerde kaç koltuk var?",sayiSik2(r,N,s*n,[N-n,N+n,N+10]),["Önce kolay olan iki sayıyı çarp.",`Koltuklar sıra sıra yanıyor. ${Z.ek(n,"er")} ${Z.ek(n,"er")} say.`],`${N} koltuk`),`${m} × ${s} × ${n} = ${N} koltuk`)};

}catch(e){console.error("FIN3 parça 3_20.js",e)}
try{/* 3_21.js */
// 21 Mart finali · takım kurma (C)
sahne2("m321takim",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),RN=["#ffe066","#a5d8ff","#b2f2bb","#ffc9c9","#d0bfff","#ffd8a8","#99e9f2"];zemin(x,200,"#dff0e2","#8fcf83",40);etiket(x,v.N+" çocuk",90,20,130,30,{px:19,cizgi:"#6a3fe0",k:2.4});etiket(x,"takımlar "+v.k+" kişilik",262,20,180,30,{px:18,cizgi:"#e08a00",k:2.4});
  const gr=ac?v.c:g?Math.min(v.c-1,1+Math.floor((t-S.yardT)/40)):0,ko=v.N>24?9:8,w=340/ko;for(let i=0;i<v.N;i++){const X=10+(i%ko+.5)*w,Y=64+Math.floor(i/ko)*36,q=Math.floor(i/v.k);if(q<gr){x.fillStyle=RN[q%7];x.strokeStyle="rgba(40,40,70,.4)";x.lineWidth=1.4;x.beginPath();x.arc(X,Y,17,0,TAU);x.fill();x.stroke()}else if(ac)isikKutu(x,X-17,Y-17,34,34,t);Z.spr(x,i%2?"girl":"boy",X,Y,26)}if(g)isikKutu(x,172,4,180,32,t)}});
F3.tmar3art=r=>{let k,c,a;do{k=Z.ri(r,5,7);c=Z.ri(r,3,5);a=Z.ri(r,1,k-1)}while(k*c+a>32||k===c||a===c);const N=k*c+a;return FN("C","m321takim",{N,k,c},
  SK(`${N} çocuk ${k} kişilik takımlar kuracak.`,"Takımlar kurulunca kaç çocuk açıkta kalır?",sayiSik2(r,a,c,[a+1,a-1,a+2]),[`${Z.ek(k,"er")} sayarken ${Z.ek(N,"i")} geçmeden nerede dururuz?`,"Her renk bir takım. Kalanları sen grupla."],`${a} çocuk`),
  SK(`${c} takım kuruldu, ${a} çocuk açıkta kaldı. Kontrol edelim.`,"Hangi işlem bütün çocukları verir?",bakariz(r,[`${c} × ${k} + ${a}`,`${c} × ${k} − ${a}`,`${c} + ${k} + ${a}`]),["Takımlardaki çocukları hangi işlem bulur?","Yanan takım sayısına bak. Açıkta kalanları da unutma."],`${c} × ${k} + ${a}`),`${N} = ${c} × ${k} + ${a}`)};

}catch(e){console.error("FIN3 parça 3_21.js",e)}
try{/* 3_22.js */
// 22 Mart finali · hediye paketi (A)
sahne2("m322paket",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),u=328/v.N,X0=16;zemin(x,200,"#fdeef4","#d9b27c",176);etiket(x,v.N+" metre kurdele",92,18,158,27,{px:PX,cizgi:"#c2255c",k:2.4});etiket(x,"bir pakete "+v.k+" metre",263,18,172,27,{px:PX,cizgi:"#6a3fe0",k:2.4});
  const n=ac?v.p:g?2:0;for(let i=0;i<v.N;i++){const q=Math.floor(i/v.k);x.fillStyle=q<n?(q%2?"#f783ac":"#e64980"):ac?"#ffe066":"#faa2c1";x.fillRect(X0+i*u,42,u+.4,24)}x.strokeStyle="#8a1248";x.lineWidth=2;x.strokeRect(X0,42,328,24);x.fillStyle="rgba(120,20,60,.55)";for(let i=1;i<v.N;i++)x.fillRect(X0+i*u-.5,i%5?58:50,1.1,i%5?8:16);
  if(g&&!S.as)isikKutu(x,X0,40,v.k*u*2,28,t,4);if(g&&S.as)isikKutu(x,X0+v.p*v.k*u,40,(v.N-v.p*v.k)*u,28,t,4);if(ac)etiket(x,"artan",Math.min(318,X0+v.p*v.k*u+v.a*u/2),84,60,24,{cizgi:"#e08a00"});
  if(ac){const w=Math.min(46,328/v.p);for(let i=0;i<v.p;i++)Z.nesne(x,"hr_wrapped_gift",180+(i-(v.p-1)/2)*w,176,Math.min(42,w-4))}else{Z.nesne(x,"hr_package",92,176,70);Z.nesne(x,"hr_scissors",196,172,48);Z.nesne(x,"hr_wrapped_gift",288,176,66)}}});
F3.tmar3kurd=r=>{for(let i=0;i<7;i++)r();let k,p,a;do{k=Z.ri(r,6,9);p=Z.ri(r,4,6);a=k-2-(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%4}while(a<1||k*p+a>50||2*a===k||k===p||k-a===p);const N=k*p+a,f=k-a;return FN("A","m322paket",{N,k,p,a},
  SK(`${N} metre kurdele var. Her pakete ${k} metre gidiyor.`,"En çok kaç paket süslenir?",sayiSik2(r,p,p+1,[p-1,p-2,p+2]),[`${Z.ek(k,"er")} sayarken ${Z.ek(N,"i")} geçmeden nerede dururuz?`,"Yanan iki parça iki paket eder. Saymayı sürdür."],`${p} paket`),
  SK(`${p} paket süslendi, ${a} metre kurdele arttı.`,"Bir paket daha süslemek için kaç metre daha gerekir?",sayiSik2(r,f,a,[f+1,f-1,f+2,k]),["Bir pakete kaç metre gidiyordu?",`Yanan parça ${a} metre. ${Z.ek(k,"e")} tamamla.`],`${f} metre`),`${k} − ${a} = ${f} metre`)};

}catch(e){console.error("FIN3 parça 3_22.js",e)}
try{/* 3_23.js */
// 23 Mart finali · kitap sayfası (C)
sahne2("m323kitap",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,196,"#eef2fb","#d9b27c",172);Z.nesne(x,"hr_open_book",66,172,92);etiket(x,"günde "+v.k+" sayfa",72,28,140,28,{px:PX,cizgi:"#6a3fe0",k:2.4});
  for(let i=0;i<v.g;i++){const X=172+i%4*49,Y=(v.g>4?30:58)+Math.floor(i/4)*62;x.fillStyle="#fff";x.strokeStyle=g&&!S.as?"#ffb020":"#2f74c4";x.lineWidth=g&&!S.as?3.6:2;x.beginPath();x.roundRect(X-22,Y-16,44,50,6);x.fill();x.stroke();x.fillStyle="#2f74c4";x.fillRect(X-21,Y-15,42,15);Z.yazi(x,(i+1)+".",X,Y-7,15,"#fff");Z.yazi(x,ac||g&&!S.as?v.k:"?",X,Y+17,20,"#22314d")}
  if(ac){etiket(x,v.g+" günde "+v.k*v.g+" sayfa",236,176,190,28,{px:18,cizgi:"#22b573",k:2.4});if(g)isikKutu(x,141,162,190,28,t)}}});
F3.tmar3sut=r=>{for(let i=0;i<7;i++)r();let k,g;do{k=Z.ri(r,12,19);g=Z.ri(r,5,7)}while(k*g>125);const T=k*g;return FN("C","m323kitap",{k,g},
  SK(`Ada her gün ${k} sayfa okuyor. ${g} gün okudu.`,"Ada kaç sayfa okudu?",sayiSik2(r,T,k+g,[T+k,T-k,T+10,T-10]),["İki günde kaç sayfa okur?",`Yanan ${g} günün sayfalarını topla.`],`${T} sayfa`),
  SK(`${g} günde ${T} sayfa çıktı. Sonucu kontrol edelim.`,"Hangi işlem yeniden bir günün sayfasını verir?",bakariz(r,[`${T} ÷ ${g}`,`${T} − ${g}`,`${T} + ${g}`]),["Çarpmayı hangi işlem geri çevirir?","Yanan sayfaları günlere eşit paylaştır."],`${T} ÷ ${g} = ${k}`),`${k} × ${g} = ${T} sayfa`)};

}catch(e){console.error("FIN3 parça 3_23.js",e)}
try{/* 3_24.js */
// 24 Mart finali · tiyatro koltukları (B)
sahne2("m324koltuk",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),u=Math.min(19,322/(v.n+1)),h=Math.min(19,118/v.m),X0=180-(v.n+1)*u/2;zemin(x,200,"#4a2f4f");x.fillStyle="#7a1f3d";x.fillRect(0,0,FW,16);for(let i=0;i<12;i++){x.beginPath();x.arc(15+i*30,16,15,0,Math.PI);x.fill()}
  const bol=ac||g;for(let r=0;r<v.m;r++)for(let k=0;k<v.n;k++){const X=X0+(k+(k>=10?1:0)+.5)*u,Y=46+(r+.5)*h;x.fillStyle=bol?(k<10?"#ffd43b":"#74c0fc"):"#ff8787";x.beginPath();x.roundRect(X-u*.4,Y-h*.4,u*.8,h*.8,3);x.fill();x.fillStyle="rgba(0,0,0,.25)";x.fillRect(X-u*.4,Y+h*.1,u*.8,h*.12)}
  etiket(x,v.m+" sıra, her sırada "+v.n+" koltuk",180,183,280,28,{px:18,cizgi:"#ffb020",k:2.4});if(g)isikKutu(x,X0-3,44,10*u+4,h*v.m+4,t,5);if(ac){if(g)isikKutu(x,X0+11*u-3,44,(v.n-10)*u+5,h*v.m+4,t,5)}}});
F3.tmar3parc=r=>{for(let i=0;i<7;i++)r();let m,n;do{m=Z.ri(r,4,9);n=Z.ri(r,12,16)}while(m*n>126||m===n-10||m*(n-10)<10);const k=n-10,A=m*10,B=m*k;return FN("B","m324koltuk",{m,n},
  SK(`Tiyatroda ${m} sıra koltuk var. Her sırada ${n} koltuk var.`,"Koltukların hepsini hangi yolla buluruz?",bakariz(r,[`${m} × 10 ile ${m} × ${k} toplanır.`,`${m} × 10 ile ${k} toplanır.`,`${m} ile ${n} toplanır.`]),["Her sırada kaç onluk, kaç birlik koltuk var?","Yanan parça onlukların. Öbür parçada da aynı sıralar var."],`${m} × 10 ile ${m} × ${k} toplanır`),
  SK("Sarı koltuklar onlukların, mavi koltuklar birliklerin.","Tiyatroda kaç koltuk var?",sayiSik2(r,A+B,A+k,[A+B+10,A+B-10,A+B+m,A+B-m]),["Sarıları ve mavileri ayrı ayrı çarpalım mı?",`${m} sıra sarı ile ${m} sıra maviyi topla.`],`${A+B} koltuk`),`${m} × ${n} = ${A} + ${B} = ${A+B}`)};

}catch(e){console.error("FIN3 parça 3_24.js",e)}
try{/* 3_25.js */
// 25 Mart finali · pul defteri (A)
sahne2("m325pul",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),c=["#ff8787","#74c0fc","#8ce99a","#ffd43b"];zemin(x,196,"#eef2fb","#d9b27c",176);const n=v.p,w=Math.min(78,336/n);
  for(let i=0;i<n;i++){const X=180+(i-(n-1)/2)*w;kagit(x,X-w/2+4,44,w-8,104);for(let k=0;k<(ac||g&&!S.as&&i<1?v.b:0);k++){x.fillStyle=c[i%4];x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=1;x.beginPath();x.rect(X-w/2+9+(k%3)*((w-16)/3),50+Math.floor(k/3)*30,(w-16)/3-3,25);x.fill();x.stroke()}if(!ac&&!(g&&!S.as&&i<1))Z.yazi(x,"?",X,94,26,"#8a7a4a")}
  etiket(x,v.N+" pul",74,20,104,28,{px:19,cizgi:"#6a3fe0",k:2.4});etiket(x,v.p+" sayfa",286,20,104,28,{px:19,cizgi:"#e08a00",k:2.4});if(ac)etiket(x,"yeni gelen "+v.e+" pul",180,172,190,28,{px:18,cizgi:"#c2255c",k:2.4});if(g)S.as?isikKutu(x,85,158,190,28,t):isikKutu(x,180-(n-1)/2*w-w/2+2,42,w-4,108,t)}});
F3.tmar3kur=r=>{for(let i=0;i<7;i++)r();let p,b,e;do{p=Z.ri(r,4,7);b=Z.ri(r,5,9);e=Z.ri(r,3,8)}while(p===b||e===p||e===b);const N=p*b;return FN("A","m325pul",{N,p,b,e},
  SK(`Ada ${N} pulunu ${p} sayfaya eşit yapıştırdı.`,`Hangi soru ${N} ÷ ${p} işlemiyle çözülür?`,bakariz(r,["Bir sayfada kaç pul var?","Defterde kaç pul oldu?","Kaç pul eksildi?"]),["Eşit paylaştırınca neyi buluruz?","Yanan sayfaya bak. Her sayfada aynı sayıda pul var."],"Bir sayfada kaç pul var?"),
  SK(`Bir sayfada ${b} pul var. Sonra ilk sayfaya ${e} pul daha geldi.`,"İlk sayfada kaç pul oldu?",sayiSik2(r,b+e,N+e,[b+e+1,b+e-1,b+e+2]),["Yeni pullar yalnız bir sayfaya eklendi.",`Yanan sayıyı ${Z.ek(b,"e")} ekle.`],`${b+e} pul`),`${N} ÷ ${p} + ${e} = ${b+e} pul`)};

}catch(e){console.error("FIN3 parça 3_25.js",e)}
try{/* 3_26.js */
// 26 Mart finali · gezi ücreti (C)
sahne2("m326gezi",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,196,"#dff0fb","#8fcf83",150);x.fillStyle="#7d8794";x.fillRect(0,158,FW,30);x.fillStyle="#fff";for(let i=0;i<8;i++)x.fillRect(10+i*48,171,24,3);Z.nesne(x,"hr_bus",86,172,132);etiket(x,"müze yolu "+v.k+" km",92,24,164,29,{px:18,cizgi:"#2f74c4",k:2.4});etiket(x,"okul "+v.n+" kez gitti",262,24,166,29,{px:18,cizgi:"#6a3fe0",k:2.4});
  const X0=196,w=Math.min(26,150/v.n);for(let i=0;i<v.n;i++)Z.spr(x,"hr_bus",X0+(i%4+.5)*37,74+Math.floor(i/4)*36,30);if(ac)etiket(x,"tahmin "+v.E+" km",262,142,166,28,{px:18,cizgi:"#22b573",k:2.4});if(g)S.as?isikKutu(x,10,9,164,30,t):(isikKutu(x,10,9,164,30,t),etiket(x,(Math.floor(v.k/10)*10)+" mi, "+(Math.floor(v.k/10)*10+10)+" mı?",92,60,120,28,{cizgi:"#e08a00"}))}});
F3.tmar3kan=r=>{for(let i=0;i<7;i++)r();let n,k;do{n=Z.ri(r,4,8);k=Z.ri(r,2,6)*10+Z.sec(r,[-3,-2,-1,1,2,3])}while(n*Math.round(k/10)>30);const y=Math.round(k/10)*10,E=n*y,yuk=k<y;return FN("C","m326gezi",{n,k,E},
  SK(`Müze yolu ${k} kilometre. Okul bu yoldan ${n} kez gitti.`,"Gidilen yol yaklaşık kaç kilometredir?",sayiSik2(r,E,n*(yuk?y-10:y+10),[E+10,E-10,E+n*5]),[`${k} hangi onluğa daha yakın?`,`Yakın onluğu ${n} ile çarp.`],`${E} kilometre`),
  SK(`Tahminimiz ${E} kilometre. Yolu ${y} kilometre saydık.`,"Gerçek yol tahminden az mı, çok mu?",bakariz(r,[yuk?`Az, çünkü ${k} yukarı yuvarlandı.`:`Çok, çünkü ${k} aşağı yuvarlandı.`,yuk?`Çok, çünkü ${k} yukarı yuvarlandı.`:`Az, çünkü ${k} aşağı yuvarlandı.`,"Tahminle tam aynı."]),["Yuvarlayınca yol uzadı mı, kısaldı mı?",`Yanan sayıya bak. ${y} ondan büyük mü, küçük mü?`],yuk?"Gerçek yol tahminden az":"Gerçek yol tahminden çok"),`${n} × ${y} = ${E}, gerçek yol ${n*k} km`)};

}catch(e){console.error("FIN3 parça 3_26.js",e)}
try{/* 3_27.js */
// 27 Mart finali · izci çadırları (B)
sahne2("m327cadir",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),w=340/v.k;zemin(x,196,"#cfe9fb","#93c870",118);etiket(x,v.N+" izci",80,22,120,29,{px:19,cizgi:"#6a3fe0",k:2.4});etiket(x,v.k+" büyük çadır",270,22,150,29,{px:18,cizgi:"#e08a00",k:2.4});for(let i=0;i<v.k;i++){const X=10+(i+.5)*w;Z.nesne(x,"hr_tent",X,148,Math.min(84,w-6));if(ac)etiket(x,son?v.b:"?",X,170,46,28,{px:19,cizgi:son?"#22b573":"#8a7a4a"})}
  if(g){if(!S.as){for(let i=0;i<v.k;i++)etiket(x,"?",10+(i+.5)*w,170,46,28,{px:19,cizgi:"#ffb020",k:3.4})}else{etiket(x,v.p+" + "+(v.N-v.p),180,62,120,30,{px:19,cizgi:"#ffb020",k:3.4})}}}});
F3.tmar3pey=r=>{for(let i=0;i<7;i++)r();const L=[[96,8],[84,7],[72,6],[84,6],[98,7],[70,5],[96,6],[80,5]],[N,k]=L[(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%L.length],b=N/k,p=k*10;return FN("B","m327cadir",{N,k,b,p},
  SK(`${N} izci ${k} çadıra eşit yerleşecek.`,`${N} ÷ ${k} işlemini hangi yol kolaylaştırır?`,bakariz(r,[`${Z.ek(p,"i")} ve ${Z.ek(N-p,"i")} ayrı ayrı ${Z.ek(k,"e")} bölmek`,`${Z.ek(N,"den")} yalnız bir kez ${k} çıkarmak`,`${N} ile ${Z.ek(k,"i")} toplamak`]),["Her çadıra önce onar izci koyabilir miyiz?",`Onar kişilik ${k} grup kaç izci eder?`],`${p} ve ${N-p} ayrı bölünür`),
  SK(`${p} izci onar onar yerleşti, ${N-p} izci daha var.`,"Bir çadırda toplam kaç izci olur?",sayiSik2(r,b,(N-p)/k,[b+1,b-1,b+2]),["Kalan izcileri de çadırlara eşit dağıt.","Yanan iki sayıyı böl, sonuçları topla."],`${b} izci`),`${N} ÷ ${k} = ${b} izci`)};

}catch(e){console.error("FIN3 parça 3_27.js",e)}
try{/* 3_28.js */
// 28 Mart finali · bozuk para (A)
sahne2("m328para",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),C=ma1Oyun.CIZ;zemin(x,196,"#fdf3e3","#d9b27c",164);etiket(x,"kumbarada "+v.N+" lira",180,22,230,30,{px:19,cizgi:"#6a3fe0",k:2.4});
  const n=ac?v.b:g?2:0;if(!n)for(let i=0;i<6;i++)C.para(x,1,70+i*44,i%2?96:104,40);for(let i=0;i<n;i++)C.para(x,10,180+(i%6-(Math.min(6,n-Math.floor(i/6)*6)-1)/2)*54,64+Math.floor(i/6)*36,50);if(ac)etiket(x,"oyuncak "+v.f+" lira",180,178,180,29,{px:18,cizgi:"#c2255c",k:2.4});else etiket(x,"hepsi 1 liralık",180,178,170,29,{px:18,cizgi:"#e08a00",k:2.4});if(g)isikKutu(x,S.as?90:65,S.as?163:7,S.as?180:230,S.as?30:30,t)}});
F3.tmar3fidan=r=>{for(let i=0;i<7;i++)r();const b=Z.ri(r,7,16),N=b*10,k=Z.ri(r,2,b-3),f=k*10;return FN("A","m328para",{N,b,f},
  SK(`Can'ın kumbarasında ${N} tane 1 lira var. Hepsini 10 liraya çevirecek.`,"Can'a kaç tane 10 lira verilir?",sayiSik2(r,b,N-10,[b+1,b-1,b+2]),["Bir tane 10 lira için kaç tane 1 lira gerekir?","İki tanesi hazır. Kaç onluk daha çıkar?"],`${b} tane 10 lira`),
  SK(`Can'ın ${b} tane 10 lirası var. Oyuncak ${f} lira.`,"Oyuncağı alınca kaç tane 10 lira kalır?",sayiSik2(r,b-k,k===b-k?k+1:k,[b-k+1,b-k-1,b-k+2]),["Oyuncak için kaç onluk verilir?","Yanan fiyatı onluklarla düşün."],`${b-k} tane 10 lira`),`${N} ÷ 10 = ${b}, ${b} − ${k} = ${b-k}`)};

}catch(e){console.error("FIN3 parça 3_28.js",e)}
try{/* 3_29.js */
// 29 Mart finali · tahterevalli gibi eşit poşetler (C)
sahne2("m329poset",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,196,"#eef2fb","#d9b27c",160);[["Ada",v.a,v.b,"girl"],["Can",v.c,null,"boy"]].forEach(([ad,p,q,k],i)=>{const X=i?270:90;Z.nesne(x,k,X-58,160,58);etiket(x,ad+"'"+(i?"ın":"nın")+" kurabiyesi",X,20,168,28,{px:PX,cizgi:i?"#2f74c4":"#6a3fe0",k:2.4});
    if(!i){for(let j=0;j<p;j++){const Y=60+Math.floor(j/3)*50,XX=X-8+j%3*36;Z.nesne(x,"hr_basket",XX,Y+26,34);Z.yazi(x,ac||g?q:"?",XX,Y+18,18,"#22314d")}}else{Z.nesne(x,"hr_cookie",X+22,122,60);etiket(x,(ac?p+" + "+(son?v.f:"?"):p+" tane"),X+22,142,112,28,{px:19,cizgi:"#e08a00",k:2.4})}});
  if(ac)etiket(x,"Ada'da "+v.a*v.b,98,178,130,28,{px:18,cizgi:"#22b573",k:2.4});if(g)S.as?(isikKutu(x,33,164,130,28,t),isikKutu(x,236,128,112,28,t)):isikKutu(x,62,50,116,v.a>3?100:54,t)}});
F3.tmar3hang=r=>{for(let i=0;i<7;i++)r();let a,b,c;do{a=Z.ri(r,3,5);b=Z.ri(r,4,7);c=a*b-Z.ri(r,3,9)}while(a===b||c<8||a*b-c===a||a*b-c===b);const N=a*b,f=N-c;return FN("C","m329poset",{a,b,c,f},
  SK(`Ada'nın ${a} sepeti var. Her sepette ${b} kurabiye var.`,"Ada'nın kaç kurabiyesi var?",sayiSik2(r,N,a+b,[N+b,N-b,N+2,N-2]),[`Kurabiyeleri ${Z.ek(b,"er")} ${Z.ek(b,"er")} sayalım mı?`,"Yanan sepetlerdeki kurabiyeleri topla."],`${N} kurabiye`),
  SK(`Ada'nın ${N}, Can'ın ${c} kurabiyesi var. Eşit olmaları isteniyor.`,`${c} + ? = ${N} eşitliğinde soru işareti kaçtır?`,sayiSik2(r,f,N+c,[f+1,f-1,f+2]),["İki taraf aynı sayıyı göstermeli.",`${Z.ek(c,"den")} ${Z.ek(N,"e")} kadar say.`],String(f)),`${a} × ${b} = ${c} + ${f}`)};

}catch(e){console.error("FIN3 parça 3_29.js",e)}
try{/* 3_30.js */
// 30 Mart finali · parkta yol tarifi (A)
sahne2("m330park",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),U=44,V=36,X0=26,Y0=10,M=(i,j)=>[X0+(i+.5)*U,Y0+(j+.5)*V];zemin(x,204,"#a9d98a");for(let i=0;i<7;i++)for(let j=0;j<5;j++){x.fillStyle=(i+j)%2?"#f3e3bd":"#e8d3a0";x.fillRect(X0+i*U,Y0+j*V,U,V)}
  const k=M(v.a,2),e=M(v.a,2+v.y*2),e2=M(v.a,2-v.y*2),s=M(0,2);x.strokeStyle="#e8590c";x.lineWidth=4;x.setLineDash([7,6]);x.beginPath();x.moveTo(s[0],s[1]);x.lineTo(k[0],k[1]);if(ac)x.lineTo(e[0],e[1]);x.stroke();x.setLineDash([]);Z.spr(x,"hr_playground_slide",e[0],e[1],34);Z.spr(x,"hr_fountain",e2[0],e2[1],34);
  Z.spr(x,"girl",ac?e[0]-35:k[0],ac?e[1]:k[1],31);if(!ac)okK(x,k[0]+27,k[1],1,0,"#6a3fe0",1);if(g){if(!S.as)isikKutu(x,e[0]-21,e[1]-17,42,34,t);else{for(let i=1;i<=v.a;i++)Z.yazi(x,i,M(i,2)[0],M(i,2)[1]-9,17,"#c2410c");isikKutu(x,s[0]-6,s[1]-17,k[0]-s[0]+10,34,t);isikKutu(x,k[0]-20,Math.min(k[1],e[1])-17,40,V*2+34,t)}}}});
F3.tmar3trak=r=>{for(let i=0;i<7;i++)r();const a=Z.ri(r,2,5),y=r()<.5?1:-1,T=a+2;return FN("A","m330park",{a,y},
  SK(`Ada ${a} adım ileri gitti. Mor okun yönüne bakıyor.`,"Kaydırağa varması için sıradaki komut hangisi?",bakariz(r,[y>0?"Sağa dön, 2 ileri":"Sola dön, 2 ileri",y>0?"Sola dön, 2 ileri":"Sağa dön, 2 ileri","2 ileri, dönme"]),["Kaydırak Ada'nın hangi elinin yanında?","Yanan kareye bak. Mor ok Ada'nın baktığı yön."],y>0?"Sağa dön, 2 ileri":"Sola dön, 2 ileri"),
  SK("Ada kaydırağa vardı. Aynı yoldan başladığı yere dönecek.","Gidiş dönüş toplam kaç adım eder?",sayiSik2(r,2*T,T,[2*T+1,2*T-1,2*T+2,2*T-2]),["Önce gidişte kaç adım attığını bul.","Dönüş de gidiş kadar. Yanan yolu iki kez say."],`${2*T} adım`),`${a} + 2 = ${T}, 2 × ${T} = ${2*T} adım`)};

}catch(e){console.error("FIN3 parça 3_30.js",e)}
try{/* 3_31.js */
// 31 Mart finali · spor topları (B)
sahne2("m331top",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,206,"#eef2fb","#d9b27c",178);const h=28;for(let i=0;i<v.m;i++){const Y=36+(i+1)*h;x.fillStyle="#8a5526";x.fillRect(14,Y,332,4);for(let j=0;j<v.o;j++){Z.nesne(x,"hr_basket",34+j*36,Y,h-5);Z.yazi(x,"10",34+j*36,Y-h*.3,16.5,"#3b2208")}for(let j=0;j<v.b;j++)Z.nesne(x,"hr_soccer_ball",156+j*21,Y,20)}
  etiket(x,v.m+" raf, her rafta "+(v.o*10+v.b)+" top",180,18,270,29,{px:18,cizgi:"#6a3fe0",k:2.4});if(g)S.as?isikKutu(x,14,34,130,h*v.m+4,t):isikKutu(x,144,34,204,h*v.m+4,t);if(ac)etiket(x,"birlikler "+v.m+" × "+v.b+" = "+v.m*v.b,240,192,206,26,{px:PX,cizgi:"#22b573",k:2.4})}});
F3.tmar3bas=r=>{for(let i=0;i<7;i++)r();let m,o,b;do{m=5;o=Z.ri(r,1,3);b=Z.sec(r,[3,5,7])}while([75].includes((o*10+b)*m));const B=m*b,e=Math.floor(B/10),T=(o*10+b)*m;return FN("B","m331top",{m,o,b},
  SK(`${m} rafın her birinde ${o*10+b} top var.`,`${m} × ${b} = ${B} tek top. ${B} birliği nasıl yazarız?`,bakariz(r,[`${B} birliğin ${e} onluğunu onluklara ekleriz.`,`${Z.ek(B,"i")} birlik basamağına yazarız.`,`${B} birliğin onluğunu yazmayız.`]),["Birlik basamağına iki rakam sığar mı?","Yanan tek toplardan onlu gruplar yap."],`${e} onluk eklenir`),
  SK(`Tek toplar ${B} etti. Her rafta ${o} tane 10'luk sepet de var.`,"Raflarda kaç top var?",sayiSik2(r,T,o*m*10+B%10,[T+10,T-10,T+m,T-m]),["Sepetlerdeki toplar kaç eder?",`Yanan sepetleri onar say, sonra ${B} ekle.`],`${T} top`),`${o*10+b} × ${m} = ${o*m*10} + ${B} = ${T}`)};

}catch(e){console.error("FIN3 parça 3_31.js",e)}
try{/* 4_1.js */
// 1 Mart finali · kütüphanedeki kitap sayıları (A)
sahne2("m41kitap",{H:222,kutu(S){const v=S.v;return S.as?U0m(6).map(i=>[i+1,46+v.d*102,184-(i+1)*29,102,29]):[]},ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,222,"#eef2fb");
  for(let k=0;k<=6;k++){const Y=184-k*29;x.strokeStyle=k?"#c3cde0":"#33415c";x.lineWidth=k?1.4:3;x.beginPath();x.moveTo(44,Y);x.lineTo(354,Y);x.stroke();Z.yazi(x,k*v.k,24,Y,PX,"#1f3a6e")}
  v.L.forEach((q,i)=>{const X=46+i*102,n=i===v.d?(son?q[1]/v.k:0):q[1]/v.k;for(let k=0;k<n;k++){x.fillStyle=["#5fa8f5","#5cc67f","#ff9d3d"][i];x.strokeStyle="#33415c";x.lineWidth=1.4;x.beginPath();x.rect(X+18,184-(k+1)*29,66,29);x.fill();x.stroke()}
    if(i===v.d&&!son){for(let k=0;k<6;k++){x.save();x.setLineDash([5,4]);x.strokeStyle="#e08a00";x.lineWidth=1.6;x.strokeRect(X+18+(S.as?kayma(S):0),184-(k+1)*29,66,29);x.restore()}if(!S.as)soruKut(x,S,X+51,100,44,38)}
    etiket(x,q[0]+" "+q[1],X+51,204,98,28,{px:PX,cizgi:i===v.d?"#e08a00":"#8a7a4a",k:i===v.d?3:1.6})});
  if(g){if(S.as)isikKutu(x,4,4,40,190,t);else isikKutu(x,60,155,72,30,t,4)}}});
const U0m=n=>Array.from({length:n},(_,i)=>i);
F3.tmar4kur=r=>{const k=Z.sec(r,[5,10,20]),n=Z.karis(r,[1,2,3,4,5]).slice(0,3),d=Z.ri(r,1,2);if(n[d]===1)n[d]=[2,3,4,5].find(q=>!n.includes(q));const ad=["Masal","Şiir","Bilim"],L=ad.map((a,i)=>[a,n[i]*k]),c=n[d];return FN("A","m41kitap",{k,L,d},
  SK("Kütüphanedeki kitaplar için sütun grafiği çiziliyor.","Grafikte bir kutu kaç kitabı gösteriyor?",sayiSik2(r,k,1,[k*2,k/5===1?10:k/2]),["Soldaki sayılar kaçar kaçar artıyor?","Yanan kutunun altındaki ve üstündeki sayıya bak."],`${k} kitap`),
  TK(`${ad[d]} kitapları ${L[d][1]} tane. Bir kutu ${k} kitabı gösteriyor.`,"Sütun hangi kutuya kadar boyanır? Dokun.",c,[1,2,3,4,5,6].filter(q=>q!==c),[`${L[d][1]} kitap için kaç kutu gerekir?`,"Yanan sayılarda kitap sayısını bul, sağa doğru git."],`${c}. kutu`),`${c} kutu, ${L[d][1]} kitap`)};

}catch(e){console.error("FIN3 parça 4_1.js",e)}
try{/* 4_2.js */
// 2 Mart finali · okul kapısında nöbetçi (C)
sahne2("m42nobet",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,206,"#e6f0ea","#c9b89a",186);Z.nesne(x,"hr_school",62,190,112);
  kagit(x,128,10,224,166);Z.yazi(x,"Kapıdan girenler",240,28,18,"#1f3a6e");x.save();x.lineCap="round";const G=v.m+(v.k?1:0);for(let j=0;j<G;j++){const n=j<v.m?5:v.k,X=168+(j%4)*50,Y=70+Math.floor(j/4)*62,h=40;x.strokeStyle="#33415c";x.lineWidth=4;for(let i=0;i<Math.min(4,n);i++){x.beginPath();x.moveTo(X-14+i*9,Y-h/2);x.lineTo(X-15+i*9,Y+h/2);x.stroke()}if(n===5){x.beginPath();x.moveTo(X-20,Y+14);x.lineTo(X+18,Y-14);x.stroke()}if(ac||g)Z.yazi(x,n,X,Y+31,PX,"#c2410c")}x.restore();
  if(g)isikKutu(x,130,40,220,134,t)}});
F3.tmar4ambar=r=>{const m=Z.ri(r,3,6),k=Z.ri(r,1,4),c=m*5+k;return FN("C","m42nobet",{m,k},
  SK("Nöbetçi, kapıdan giren her öğrenci için bir çentik attı.","Kapıdan kaç öğrenci girdi?",sayiSik2(r,c,m*4+k,[c+1,c-1,c+5]),["Bir demette kaç çentik var?","Demetleri beşer beşer say, kalanları ekle."],`${c} öğrenci`),
  SK(`${c} öğrenci bulduk. Şimdi sonucu kontrol edelim.`,"Hangi işlem çeteleyle aynı sayıyı verir?",bakariz(r,[`${m} × 5 + ${k}`,`${m} × 4 + ${k}`,`${m} + 5 + ${k}`]),["Kaç tam demet var, kaç çentik açıkta?","Altta yazan sayılara bak."],`${m} × 5 + ${k}`),`${m} demet, ${k} çentik: ${c} öğrenci`)};

}catch(e){console.error("FIN3 parça 4_2.js",e)}
try{/* 4_3.js */
// 3 Mart finali · dedeye gidiş (B)
sahne2("m43dede",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,196,"#dff0fb","#a9d27c",120);const X0=40,X1=322,O=X0+(X1-X0)*v.a/(v.a+v.b);
  x.strokeStyle="#6b7280";x.lineWidth=16;x.lineCap="round";x.beginPath();x.moveTo(X0,134);x.lineTo(X1,134);x.stroke();x.strokeStyle="#fff";x.lineWidth=2;x.setLineDash([9,8]);x.beginPath();x.moveTo(X0,134);x.lineTo(X1,134);x.stroke();x.setLineDash([]);
  Z.nesne(x,"hr_house",32,122,56);Z.nesne(x,"hr_house_with_garden",328,122,60);Z.nesne(x,"hr_bus_stop",O,124,52);
  [["hr_bus",v.a,X0,O],["hr_minibus",v.b,O,X1]].forEach(([k,d,p,q],i)=>{const m=(p+q)/2+(i?6:0),y=S.coz[S.as]?Z.yum((t%80)/60)*10:0;Z.nesne(x,k,m+y,142,40,{flip:true,golge:false});x.strokeStyle=i?"#2f74c4":"#c2410c";x.lineWidth=3;x.beginPath();x.moveTo(p+3,156);x.lineTo(p+3,163);x.lineTo(q-3,163);x.lineTo(q-3,156);x.stroke();etiket(x,d+" dakika",(p+q)/2,180,96,26,{cizgi:i?"#2f74c4":"#c2410c"})});
  if(son||g&&S.as)etiket(x,son?S.v.oz:"60 dakika = 1 saat",180,26,220,34,{px:19,cizgi:son?"#22b573":"#6a3fe0",k:2.6});if(g&&!S.as)isikKutu(x,30,164,300,30,t)}});
F3.tmar4yolcu=r=>{let a,b;do{a=5*Z.ri(r,7,11);b=5*Z.ri(r,4,9)}while(a+b<=60||a===b||a+b>=100||a+b===60);const s=a+b-60,oz="1 saat "+s+" dakika";return FN("B","m43dede",{a,b,oz},
  SK(`Ada dedesine otobüsle ${a}, minibüsle ${b} dakika gidecek.`,"Yolun kaç saat, kaç dakika sürdüğünü nasıl buluruz?",bakariz(r,["Toplar, 60 dakikayı 1 saat yaparız.","Toplar, 100 dakikayı 1 saat yaparız.","Çıkarır, kalanı dakika yazarız."]),["İki yolculuk arka arkaya mı yapılıyor?","Yanan süreleri birlikte düşün. 1 saat kaç dakikadır?"],"toplar, 60 dakikayı 1 saat yaparız"),
  SK(`Önce ${a} dakika, sonra ${b} dakika yol gidilecek.`,"Yol toplam ne kadar sürer?",bakariz(r,[oz,`1 saat ${s+10} dakika`,s>10&&r()<.5?`1 saat ${s-10} dakika`:`1 saat ${s+5} dakika`]),["Toplam 60 dakikayı kaç dakika geçiyor?","Yukarıdaki eşitliği kullan, 60 dakikayı ayır."],oz),`${a} + ${b} = ${a+b} dakika, ${oz}`)};

}catch(e){console.error("FIN3 parça 4_3.js",e)}
try{/* 4_4.js */
// 4 Mart finali · spor günü grafiği (C)
sahne2("m44spor",{H:222,kutu:S=>S.v.L.map((_,i)=>[i,140+i*72,8,70,180]),ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,222,"#eaf6ee");kagit(x,6,12,92,188);Z.yazi(x,"Liste",52,30,18,"#2f6b4f");v.L.forEach((q,i)=>{Z.spr(x,q[0],28,66+i*50,32);Z.yazi(x,q[1]*v.k,70,66+i*50,22,"#1f3a6e")});
  for(let k=0;k<=6;k++){const Y=188-k*29;x.strokeStyle=k?"#b9d3c3":"#33415c";x.lineWidth=k?1.4:3;x.beginPath();x.moveTo(138,Y);x.lineTo(356,Y);x.stroke();Z.yazi(x,k*v.k,121,Y,PX,"#1f3a6e")}
  v.L.forEach((q,i)=>{const X=175+i*72,n=i===v.d&&ac?q[1]:q[2],b=S.vur===i&&!ac?kayma(S):0;x.fillStyle=i===v.d&&ac?"#22b573":["#ff9d3d","#5fa8f5","#a67bee"][i];x.strokeStyle="#33415c";x.lineWidth=1.6;x.beginPath();x.rect(X-22+b,188-n*29,44,n*29);x.fill();x.stroke();Z.spr(x,q[0],X,205,28)});
  if(g){if(S.as)isikKutu(x,140+v.d*72,186-v.L[v.d][1]*29,70,24,t,6);else isikKutu(x,8,44,88,150,t)}}});
F3.tmar4hata=r=>{const k=Z.sec(r,[2,5,10]),n=Z.karis(r,[1,2,3,4,5,6]).slice(0,3),d=Z.ri(r,0,2);let y;do y=Z.ri(r,1,6);while(y===n[d]||n.includes(y));const R=[["hr_soccer_ball","Futbol"],["hr_basketball","Basketbol"],["hr_volleyball","Voleybol"]],L=R.map((q,i)=>[q[0],n[i],i===d?y:n[i]]);return FN("C","m44spor",{k,L,d},
  TK("Spor gününe katılan çocukların listesi ve grafiği hazır.","Grafikte hangi sütun listeye uymuyor? Dokun.",d,[0,1,2].filter(i=>i!==d),["Listedeki sayıyı oku. Aynı sporun sütunu oraya kadar çıkıyor mu?","Yanan listeden sırayla bak, sütunların ucunu oku."],R[d][1]+" sütunu"),
  SK(`${R[d][1]} sütununu düzelttik. Şimdi kontrol edelim.`,"Sütunun doğru olduğunu nasıl anlarız?",bakariz(r,["Ucundaki sayıyı listeyle karşılaştırırız.","Rengini öteki sütunlarla karşılaştırırız.","Enini öteki sütunlarla karşılaştırırız."]),["Sütunda sayıyı ne gösterir?","Sütunun yanan ucuna bak, soldaki sayıyı oku."],"ucundaki sayıyı listeyle karşılaştırırız"),`${R[d][1]} sütunu ${n[d]*k} olmalı`)};

}catch(e){console.error("FIN3 parça 4_4.js",e)}
try{/* 4_5.js */
// 5 Mart finali · piknik keki (B)
sahne2("m45piknik",{H:208,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),px=m=>34+(m-600)*292/75,sy=m=>Math.floor(m/60)+"."+String(m%60).padStart(2,"0");zemin(x,208,"#e4f3df","#b7d98d",96);Z.nesne(x,"hr_basket",60,114,64);Z.nesne(x,"e_1f9c1",180,112,62);Z.nesne(x,"hr_deciduous_tree",318,114,80);etiket(x,"Kek "+v.d+" dakika pişiyor",150,24,220,32,{px:19,cizgi:"#c2410c",k:2.4});
  x.fillStyle="#fffdf5";x.strokeStyle="#8a7a4a";x.lineWidth=2;x.beginPath();x.roundRect(6,126,348,76,8);x.fill();x.stroke();for(let m=600;m<=675;m+=5){const b=m%15===0;x.strokeStyle="#5b3a18";x.lineWidth=b?2.4:1.2;x.beginPath();x.moveTo(px(m),166);x.lineTo(px(m),b?180:174);x.stroke();if(b)Z.yazi(x,sy(m),px(m),192,PX,m===660?"#2b8a3e":"#22314d")}x.strokeStyle="#5b3a18";x.lineWidth=3;x.beginPath();x.moveTo(px(600),166);x.lineTo(px(675),166);x.stroke();
  Z.spr(x,"hr_triangular_flag",px(660)+8,150,28);const u=son?1:g&&S.as?Math.min(1,(t-S.yardT)/90):0;if(u>0){x.strokeStyle="#e8590c";x.lineWidth=5;x.beginPath();x.moveTo(px(660),158);x.lineTo(px(660-v.d*u),158);x.stroke();if(u>=1)okK(x,px(660-v.d)+6,158,-1,0,"#e8590c",.8);if(son)etiket(x,sy(660-v.d),px(660-v.d),144,56,24,{cizgi:"#22b573",k:2.6})}if(g&&!S.as)isikKutu(x,px(660)-20,132,50,68,t)}});
F3.tmar4tahmin=r=>{const d=Z.sec(r,[20,25,35,40,45,50]),sy=m=>Math.floor(m/60)+"."+String(m%60).padStart(2,"0"),c=sy(660-d);return FN("B","m45piknik",{d},
  SK(`Pikniğe 11.00'de çıkılacak. Kek ${d} dakika pişiyor.`,"Kekin fırına gireceği saati nasıl buluruz?",bakariz(r,[`11.00'den ${d} dakika geri gideriz.`,`11.00'den ${d} dakika ileri gideriz.`,`${d} dakikayı ikiye böleriz.`]),["Kek 11.00'den önce mi, sonra mı pişmeli?","Yanan bayrak kekin hazır olacağı an."],`11.00'den ${d} dakika geri gideriz`),
  SK(`Kek tam 11.00'de hazır olsun. Pişmesi ${d} dakika sürüyor.`,"Kek fırına kaçta girer?",bakariz(r,[c,sy(660-d+(d>25?10:-10)),sy(660+d)]),["11.00'den 10 dakika önce saat kaçtır?","Turuncu çizginin gittiği yönü izle."],c),`11.00'den ${d} dakika önce: ${c}`)};

}catch(e){console.error("FIN3 parça 4_5.js",e)}
try{/* 4_6.js */
// 6 Mart finali · diş fırçalama (A)
sahne2("m46dis",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X0=30,W=300,u=W/120;zemin(x,204,"#d9f0f7");x.strokeStyle="rgba(120,170,190,.35)";x.lineWidth=1.4;for(let i=0;i<=FW;i+=40){x.beginPath();x.moveTo(i,0);x.lineTo(i,118);x.stroke()}for(let i=0;i<=118;i+=39){x.beginPath();x.moveTo(0,i);x.lineTo(FW,i);x.stroke()}
  x.fillStyle="#b9cdd6";x.fillRect(0,112,FW,8);Z.nesne(x,"zf_ada_ayakta",62,116,104);Z.spr(x,"hr_toothbrush",136+(S.coz[S.as]?Math.sin(t/4)*6:Math.sin(t/14)*2),66,66);etiket(x,ac?"2 dk = 120 saniye":"Fırçalama: 2 dakika",268,34,176,34,{cizgi:"#6a3fe0",k:2.4,px:PX});etiket(x,"Ada: "+v.s+" saniye",268,78,176,32,{cizgi:"#e08a00",k:2.4,px:18});
  x.fillStyle="#fff";x.strokeStyle="#33415c";x.lineWidth=2;x.beginPath();x.roundRect(X0,136,W,28,5);x.fill();x.stroke();x.fillStyle="#ffb347";x.fillRect(X0+1,137,v.s*u-1,26);if(son){x.fillStyle="#8ce99a";x.fillRect(X0+v.s*u,137,W-v.s*u-1,26);Z.yazi(x,120-v.s,X0+(120+v.s)/2*u,150,18,"#14264d")}Z.yazi(x,v.s,X0+v.s*u/2,150,18,"#5b2c06");
  for(let m=0;m<=120;m+=10){const b=m%30===0;x.strokeStyle="#33415c";x.lineWidth=b?2.4:1.2;x.beginPath();x.moveTo(X0+m*u,164);x.lineTo(X0+m*u,b?176:170);x.stroke();if(m===0||m===60||m===120)Z.yazi(x,m===120?(ac?"120":"2 dk"):m===60?(ac||g?"60":"1 dk"):"0",X0+m*u,189,PX,"#1f3a6e")}
  if(g){if(S.as)isikKutu(x,X0+v.s*u,132,W-v.s*u,36,t,6);else isikKutu(x,X0,132,150,68,t)}}});
F3.tmar4dogru=r=>{const s=Z.sec(r,[70,80,90,100]),c=120-s;return FN("A","m46dis",{s},
  SK("Dişlerimizi 2 dakika fırçalamalıyız. Ada saniyeleri sayıyor.","2 dakika kaç saniye eder?",sayiSik(r,120,Z.sec(r,[[60,100],[100,200],[200,220]])),["1 dakika kaç saniyedir?","Yanan bölüm 1 dakika. Şeritte ondan iki tane var."],"120 saniye"),
  SK(`2 dakika 120 saniye eder. Ada ${s} saniye fırçaladı.`,"Ada kaç saniye daha fırçalamalı?",sayiSik2(r,c,200-s,[c+10,c-10,c+20]),[`${Z.ek(s,"den")} 120'ye kaç saniye var?`,"Şeridin yanan bölümünde kaç aralık var? Onar onar say."],`${c} saniye`),`120 − ${s} = ${c} saniye`)};

}catch(e){console.error("FIN3 parça 4_6.js",e)}
try{/* 4_7.js */
// 7 Mart finali · hava durumu (A)
sahne2("m47hava",{H:234,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),mx=Math.max(...v.L),mn=Math.min(...v.L);zemin(x,234,"#e3f2fd");for(let d=0;d<=20;d+=2){const Y=176-d*7.4,b=d%4===0;x.strokeStyle=d?(b?"#a9c3da":"#d3e3f0"):"#33415c";x.lineWidth=d?(b?1.5:1):3;x.beginPath();x.moveTo(44,Y);x.lineTo(354,Y);x.stroke();if(b)Z.yazi(x,d+"°",24,Y,PX,"#1f3a6e")}
  v.L.forEach((d,i)=>{const X=80+i*60,h=d*7.4,k=d===mx||d===mn;x.fillStyle=d>=12?"#ffb347":"#74b9f0";x.strokeStyle=son&&k?"#22b573":"#33415c";x.lineWidth=son&&k?4:1.5;x.beginPath();x.rect(X-18,176-h,36,h);x.fill();x.stroke();if(son&&k)etiket(x,d+"°",X,176-h-15,42,24,{cizgi:"#22b573"});Z.spr(x,d>=12?"hr_sun":"hr_cloud",X,192,22);if(g&&S.as&&k)isikKutu(x,X-23,170-h,46,h+8,t,5)});["Pzt","Sal","Çar","Per","Cum"].forEach((s,i)=>Z.yazi(x,s,80+i*60,218,PX,"#1f3a6e"));if(g&&!S.as)isikKutu(x,3,16,42,170,t)}});
F3.tmar4hasat=r=>{let L;do L=Z.karis(r,[4,6,8,10,12,14,16,18]).slice(0,5);while(Math.max(...L)-Math.min(...L)<6);const M=Math.max(...L),m=Math.min(...L),c=M-m;return FN("A","m47hava",{L},
  SK("Hava durumu grafiği okul günlerini gösteriyor.","Bir sütunun boyu bize neyi söyler?",bakariz(r,["O gün havanın kaç derece olduğunu","O gün okulda kaç ders olduğunu","O günün ayın kaçı olduğunu"]),["Soldaki sayıların yanında hangi işaret var?","Yanan sayılara bak. Bunlar dereceyi gösteriyor."],"o günkü sıcaklığı"),
  SK("Grafikte beş günün sıcaklığı var.","En sıcak gün, en soğuk günden kaç derece fazla?",sayiSik2(r,c,M,[c+2,c-2,c+4]),["En uzun sütun kaç derece? En kısası kaç?","Yanan iki sütunun derecelerini oku, farkını bul."],`${c} derece`),`${M} − ${m} = ${c} derece`)};

}catch(e){console.error("FIN3 parça 4_7.js",e)}
try{/* 4_8.js */
// 8 Mart finali · kütüphane kitabı (B)
sahne2("m48iade",{H:226,kutu:S=>Array.from({length:28},(_,i)=>[i+1,86+(i%7)*38.5,34+Math.floor(i/7)*46,38.5,46]),ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,226,"#eef2fb","#c9a26c",206);Z.nesne(x,"hr_books",42,206,60);etiket(x,"süre",41,82,64,24,{});etiket(x,v.n+" gün",41,114,70,30,{px:17.5,cizgi:"#6a3fe0",k:2.4});x.fillStyle="#fff";x.strokeStyle="#33415c";x.lineWidth=2;x.beginPath();x.roundRect(83,6,274,214,6);x.fill();x.stroke();GK9.forEach((s,i)=>Z.yazi(x,s,105+i*38.5,20,PX,i>4?"#c2410c":"#1f3a6e"));
  for(let k=1;k<=28;k++){const X=86+((k-1)%7)*38.5,Y=34+Math.floor((k-1)/7)*46,al=k===v.b,d=son&&k===v.d,h=g&&S.as&&k>v.b&&k<=v.b+Math.min(v.n,Math.floor((t-S.yardT)/9))&&k<v.d;x.fillStyle=d?"#d3f9d8":al?"#d0ebff":h?"#fff3c4":"#fafbff";x.strokeStyle=d?"#22b573":al?"#2f74c4":"#ccd5e6";x.lineWidth=d||al?3.4:1;x.beginPath();x.rect(X+1.5+(S.vur===k&&!son?kayma(S):0),Y+1.5,35.5,43);x.fill();x.stroke();Z.yazi(x,k,X+19,Y+(al||d?14:23),18,"#22314d");if(al)Z.spr(x,"hr_blue_book",X+19,Y+32,20);if(d)Z.spr(x,"hr_blue_book",X+19,Y+32,20)}if(g&&!S.as)isikKutu(x,3,97,76,34,t)}});
const GK9=["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"];
F3.tmar4ritim=r=>{const n=Z.sec(r,[10,14,15]),b=Z.ri(r,3,11),d=b+n;return FN("B","m48iade",{n,b,d},
  SK(`Kitap ${b} Mart'ta alındı. ${n} gün sonra geri verilecek.`,"Geri verme gününü nasıl buluruz?",bakariz(r,[`${b} ile ${Z.ek(n,"i")} toplarız.`,`${Z.ek(n,"den")} ${Z.ek(b,"i")} çıkarırız.`,`${b} ile ${Z.ek(n,"i")} çarparız.`]),["Gün ileri mi gidiyor, geri mi?","Yanan süre kadar ileri sayacağız."],`${b} ile ${Z.ek(n,"i")} toplarız`),
  TK(`Kitap ${b} Mart'ta alındı, süresi ${n} gün.`,"Kitap hangi gün geri verilir? Dokun.",d,[d-1,d+1],["7 gün sonra takvimde nereye geliriz?","Sararan günleri izle, saymayı sürdür."],`${d} Mart`),`${b} + ${n} = ${d}, ${d} Mart`)};

}catch(e){console.error("FIN3 parça 4_8.js",e)}
try{/* 4_9.js */
// 9 Mart finali · iki sınıfın kâğıt toplaması (C)
sahne2("m49kagit",{H:224,kutu:S=>S.v.L.map((_,i)=>[i,48+i*102,30,100,190]),ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),u=24/5,B=184;zemin(x,224,"#eaf6ee");[["#ff9d3d","4-A"],["#5fa8f5","4-B"]].forEach(([c,s],i)=>{x.fillStyle=c;x.strokeStyle="#33415c";x.lineWidth=1.4;x.beginPath();x.roundRect(116+i*92,8,18,18,3);x.fill();x.stroke();Z.yazi(x,s,158+i*92,17,18,"#1f3a6e")});
  for(let k=0;k<=5;k++){const Y=B-k*24;x.strokeStyle=k?"#b9d3c3":"#33415c";x.lineWidth=k?1.4:3;x.beginPath();x.moveTo(44,Y);x.lineTo(354,Y);x.stroke();Z.yazi(x,k*5,24,Y,PX,"#1f3a6e")}
  v.L.forEach((q,i)=>{const X=99+i*102,sl=S.vur===i&&!ac?kayma(S):0,D=i===v.d;q.forEach((n,s)=>{x.fillStyle=["#ff9d3d","#5fa8f5"][s];x.strokeStyle=ac&&D?"#22b573":"#33415c";x.lineWidth=ac&&D?3.6:1.5;x.beginPath();x.rect(X-32+s*34+sl,B-n*u,30,n*u);x.fill();x.stroke()});Z.yazi(x,(i+1)+". hafta",X,206,PX,"#1f3a6e");
    if(g&&(!S.as||D)){const a=Math.max(...q),b=Math.min(...q),s=q[0]<q[1]?0:1;isikKutu(x,X-33+s*34,B-a*u,32,(a-b)*u,t,3)}if(son&&D){const a=Math.max(...q);etiket(x,"fark "+Math.abs(q[0]-q[1]),X,B-a*u-16,76,26,{cizgi:"#22b573",k:3})}})}});
F3.tmar4ser=r=>{let L,F;do{L=[0,1,2].map(()=>[5*Z.ri(r,1,5),5*Z.ri(r,1,5)]);F=L.map(q=>Math.abs(q[0]-q[1]))}while(new Set(F).size<3||Math.min(...F)<5);const M=Math.max(...F),d=F.indexOf(M),q=L[d];return FN("C","m49kagit",{L,d},
  TK("4-A ve 4-B üç hafta boyunca kâğıt topladı.","Hangi haftada iki sınıf arasındaki fark en çok? Dokun.",d,[0,1,2].filter(i=>i!==d),["Fark, iki sütunun boyları arasındaki boşluktur.","Yanan boşlukları karşılaştır."],`${d+1}. hafta`),
  SK(`${d+1}. haftayı seçtik. Şimdi kontrol edelim.`,"Seçimimizin doğru olduğunu nasıl anlarız?",bakariz(r,["Her haftanın farkını bulur, karşılaştırırız.","Her haftanın toplamını bulur, karşılaştırırız.","En uzun sütunu bulur, haftasını yazarız."]),["Soru farkı mı soruyordu, toplamı mı?","Yanan boşluk o haftanın farkı. Öbür haftalara da böyle bak."],"her haftanın farkını"),`${Math.max(...q)} − ${Math.min(...q)} = ${M} kilo`)};

}catch(e){console.error("FIN3 parça 4_9.js",e)}
try{/* 4_10.js */
// 10 Mart finali · doğum günü (A)
const T10=["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"];
sahne2("m410dogum",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,206,"#fdf0f6","#d9b27c",190);Z.nesne(x,"hr_birthday_cake",322,192,58);etiket(x,"Bugün "+v.b+" Mart",78,24,146,32,{px:18,cizgi:"#2f74c4",k:2.6});etiket(x,"Doğum günü "+v.d+" Mart",256,24,198,32,{px:18,cizgi:"#c2255c",k:2.6});
  const n=v.d-v.b;for(let i=0;i<=7;i++){const X=8+i*43,k=v.b+i,gn=T10[(k-1)%7];x.fillStyle=i===0||i===7?"#d0ebff":"#fff";x.strokeStyle=i===0?"#2f74c4":"#ccd5e6";x.lineWidth=i===0?3:1.4;x.beginPath();x.roundRect(X,52,40,52,5);x.fill();x.stroke();Z.yazi(x,k,X+20,66,18,"#22314d");Z.yazi(x,i===0||g&&S.as||son?gn:"?",X+20,90,PX,i===0?"#2f74c4":"#8a7a4a")}
  Z.yazi(x,"7 gün sonra gün adı ne olur?",150,124,PX,"#7a5230");x.fillStyle=son?"#d3f9d8":"#fff3c4";x.strokeStyle=son?"#22b573":"#e08a00";x.lineWidth=3;x.beginPath();x.roundRect(82,138,198,46,8);x.fill();x.stroke();Z.yazi(x,v.d+" Mart: "+(son?v.gun:"?"),181,161,18,"#22314d");if(g)isikKutu(x,S.as?307:155,S.as?50:6,S.as?46:202,S.as?56:36,t)}});
F3.tmar4takvim=r=>{const A=["pazartesi","salı","çarşamba","perşembe","cuma","cumartesi","pazar"],b=Z.ri(r,8,14),n=Z.ri(r,8,12),d=b+n,g=(d-1)%7,gun=A[g];return FN("A","m410dogum",{b,d,gun},
  SK(`Bugün ${b} Mart ${A[(b-1)%7]}. Ada'nın doğum günü ${d} Mart.`,"Doğum günü partisi için neyi bulacağız?",bakariz(r,[`${d} Mart haftanın hangi günü`,`${b} Mart haftanın hangi günü`,"Mart ayı kaç gün sürüyor"]),["Hangi tarihin gün adını bilmiyoruz?","Yanan etiketteki tarihi oku."],`${d} Mart'ın gün adını`),
  SK(`Bugün ${b} Mart ${A[(b-1)%7]}. Doğum günü ${d} Mart.`,"Doğum günü haftanın hangi günü?",bakariz(r,[gun,A[(g+1)%7],A[(g+6)%7]]),["7 gün sonra hangi gün olur?","Yanan kutudan sonra birer birer ilerle."],gun),`${n} gün sonra, ${gun}`)};

}catch(e){console.error("FIN3 parça 4_10.js",e)}
try{/* 4_11.js */
// 11 Mart finali · okunan kitaplar (B)
sahne2("m411kitap",{H:210,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,210,"#eef2fb");Z.spr(x,"hr_blue_book",112,24,32);Z.yazi(x,"= "+v.k+" kitap",190,24,21,"#1f3a6e");x.fillStyle="#fff";x.strokeStyle="#33415c";x.lineWidth=2;x.beginPath();x.roundRect(6,48,348,156,6);x.fill();x.stroke();
  v.L.forEach((q,i)=>{const Y=74+i*52,D=i===v.d;if(i){x.strokeStyle="#ccd5e6";x.lineWidth=1.3;x.beginPath();x.moveTo(8,Y-26);x.lineTo(352,Y-26);x.stroke()}if(D){x.fillStyle=son?"#d3f9d8":"#fff8dc";x.fillRect(8,Y-24,344,48)}Z.yazi(x,q[0],44,Y,18,"#1f3a6e");const n=q[1];for(let j=0;j<Math.ceil(n/2);j++){const yr=n%2&&j===Math.ceil(n/2)-1,X=110+j*42;x.save();if(yr){x.beginPath();x.rect(X-20,Y-24,20,48);x.clip()}Z.spr(x,"hr_blue_book",X,Y,36);x.restore();if((son||g&&S.as)&&D)Z.yazi(x,yr?v.k/2:v.k,X+(yr?-6:0),Y,PX,"#fff",{kenar:"#1f3a6e",kenarW:4})}if(son&&D)etiket(x,n/2*v.k,322,Y,52,30,{px:20,cizgi:"#22b573",k:3})});if(g&&!S.as){isikKutu(x,90,6,180,36,t);isikKutu(x,8,50+v.d*52,344,48,t)}}});
F3.tmar4peynir=r=>{const k=Z.sec(r,[10,10,20]),n=Z.karis(r,[3,4,5,6,7,8,9]).slice(0,3),d=Z.ri(r,0,2);if(n[d]%2===0)n[d]=[3,5,7,9].find(q=>!n.includes(q));const ad=["Ocak","Şubat","Mart"],L=ad.map((a,i)=>[a,n[i]]),N=n[d]/2*k;return FN("B","m411kitap",{k,L,d},
  SK(`Kütüphanede okunan kitapların grafiği var. Bir simge ${k} kitap.`,`${ad[d]} ayındaki kitap sayısını nasıl buluruz?`,bakariz(r,[`Tam simgeye ${k}, yarıma ${k/2} deriz.`,`Tam simgeye ${k}, yarıma ${k} deriz.`,"Tam simgeye 1, yarıma 1 deriz."]),["Yarım simge, tam simgenin ne kadarı?","Yanan satırda kaç tam, kaç yarım simge var?"],`tam simge ${k}, yarım simge ${k/2}`),
  SK(`Bir simge ${k} kitap, yarım simge ${k/2} kitap.`,`${ad[d]} ayında kaç kitap okundu?`,sayiSik2(r,N,(n[d]+1)/2*k,[N-k/2,N-k,N+k]),["Tam simgeler kaç kitap eder?","Simgelerin üstündeki sayıları topla."],`${N} kitap`),`${(n[d]-1)/2} tam, 1 yarım simge: ${N} kitap`)};

}catch(e){console.error("FIN3 parça 4_11.js",e)}
try{/* 4_12.js */
// 12 Mart finali · film (C)
sahne2("m412film",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);x.fillStyle="#2b2447";x.fillRect(0,0,FW,204);x.fillStyle="#8f1d1d";x.fillRect(0,0,16,204);x.fillRect(344,0,16,204);x.fillStyle="#f8f9ff";x.strokeStyle="#8a93b5";x.lineWidth=4;x.beginPath();x.roundRect(30,12,300,96,5);x.fill();x.stroke();Z.spr(x,"hr_popcorn",68,60,62);Z.yazi(x,"Başlama: "+v.bs,206,36,20,"#1f3a6e");Z.yazi(x,"Süre: "+v.sr,206,64,18,"#c2410c");Z.yazi(x,"Bitiş: "+(ac?v.bt:"?"),206,92,20,ac?"#1f7a55":"#1f3a6e");
  const X0=40,X1=320;x.strokeStyle="#cfd6f5";x.lineWidth=4;x.beginPath();x.moveTo(X0,166);x.lineTo(X1,166);x.stroke();const px=m=>X0+m/v.d*(X1-X0);[[0,v.bs],[60,g||ac?v.ar:""],[v.d,ac?v.bt:"?"]].forEach(([m,s])=>{x.fillStyle="#ffd43b";x.beginPath();x.arc(px(m),166,7,0,TAU);x.fill();Z.yazi(x,s,m===0?px(0)+8:m===v.d?px(m)-8:px(m),188,PX,"#fff")});if(g||ac){[[0,60,"1 saat"],[60,v.d,(v.d-60)+" dk"]].forEach(([p,q,s])=>{x.strokeStyle="#ff9d3d";x.lineWidth=3;x.beginPath();x.ellipse((px(p)+px(q))/2,162,(px(q)-px(p))/2-4,18,0,Math.PI,0);x.stroke();Z.yazi(x,s,(px(p)+px(q))/2,132,PX,"#ffd8a8")})}else Z.yazi(x,v.sr,180,144,PX,"#ffd8a8");if(g&&S.as)isikKutu(x,34,16,292,88,t)}});
F3.tmar4hesap=r=>{const sy=m=>Math.floor(m/60)+"."+String(m%60).padStart(2,"0"),b=Z.sec(r,[14*60+30,13*60+40,15*60+20,14*60+45]),ek_=Z.sec(r,[35,40,45,50]),d=60+ek_,e=b+d,sr=`1 saat ${ek_} dakika`;return FN("C","m412film",{bs:sy(b),bt:sy(e),ar:sy(b+60),d,sr},
  SK(`Film saat ${sy(b)}'${Z.ek(b%60,"de").split("'")[1]} başladı. ${sr} sürdü.`,"Film saat kaçta bitti?",bakariz(r,[sy(e),sy(e-10),sy(e-60)]),["Film 1 saat sürse kaçta biterdi?","Yaylara bak. Önce 1 saat, sonra dakikaları ekle."],sy(e)),
  SK(`Bitiş saatini ${sy(e)} bulduk. Geri giderek kontrol edelim.`,"Bitişten 1 saat geri gidince saat kaç olur?",bakariz(r,[sy(e-60),sy(e-60+10),sy(e-120)]),["1 saat geri gidince dakika değişir mi?","Yanan bitiş saatinden yalnız 1 saat geri git."],sy(e-60)),`${sy(e-60)}'${Z.ek(e%60||e/60,"den").split("'")[1]} ${ek_} dakika önce ${sy(b)}`)};

}catch(e){console.error("FIN3 parça 4_12.js",e)}
try{/* 4_13.js */
// 13 Mart finali · gezi bütçesi (A)
sahne2("m413gezi",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,204,"#e2f1fb","#a9d27c",82);x.fillStyle="#6f7782";x.fillRect(0,80,FW,14);Z.nesne(x,"hr_school",46,82,70);Z.nesne(x,"hr_bus",150,90,46);Z.nesne(x,"e_1f3db",300,84,66);
  kagit(x,14,102,332,90);[["Bilet",ac?v.n+" × "+v.p+" = "+v.n*v.p+" TL":v.n+" öğrenci, tanesi "+v.p+" TL"],["Rehber",v.e+" TL"],["Toplam",son?v.n*v.p+v.e+" TL":"?"]].forEach(([p,q],i)=>{const Y=120+i*27;Z.yazi(x,p,60,Y,18,"#7a5230");Z.yazi(x,q,216,Y,i===2?21:18,i===2?(son?"#1f7a55":"#c2410c"):"#1f3a6e");if(i){x.strokeStyle="#d9d0b8";x.lineWidth=1.2;x.beginPath();x.moveTo(22,Y-14);x.lineTo(338,Y-14);x.stroke()}});if(g)S.as?isikKutu(x,18,106,324,54,t):isikKutu(x,18,106,324,27,t)}});
F3.tmar4islem=r=>{const n=Z.ri(r,12,25),p=Z.sec(r,[20,30,40]),e=50*Z.ri(r,3,8),N=n*p+e;return FN("A","m413gezi",{n,p,e},
  SK(`Müzeye ${n} öğrenci gidecek. Bilet ${p} lira, rehber ${e} lira.`,"Yalnız biletlerin parasını hangi işlem bulur?",bakariz(r,[`${n} × ${p}`,`${n} + ${p}`,`${n} ÷ ${p}`]),["Kaç öğrenci için bilet alınacak?","Yanan satırdaki iki sayıyı düşün."],`${n} × ${p}`),
  SK(`Biletler ${n*p} lira tuttu. Rehber ${e} lira.`,"Gezi için toplam kaç lira gerekir?",sayiSik2(r,N,n*p-e>0?n*p-e:n*p+2*e,[N+50,N-50,N+100]),["Rehberin parası ayrıca mı ödeniyor?","Yanan iki satırı topla."],`${N} lira`),`${n} × ${p} + ${e} = ${N} lira`)};

}catch(e){console.error("FIN3 parça 4_13.js",e)}
try{/* 4_14.js */
// 14 Mart finali · tren aktarması (B)
sahne2("m414tren",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,204,"#dfeef8","#b9b09c",96);x.strokeStyle="#6b7280";x.lineWidth=4;x.beginPath();x.moveTo(0,98);x.lineTo(FW,98);x.stroke();x.strokeStyle="#8a5a2b";x.lineWidth=5;for(let i=6;i<FW;i+=20){x.beginPath();x.moveTo(i,102);x.lineTo(i+8,102);x.stroke()}Z.nesne(x,"e_1f682",52,97,46,{golge:false});Z.nesne(x,"hr_railway_car",100,97,38,{golge:false});Z.nesne(x,"e_1f682",262,97,46,{golge:false});Z.nesne(x,"hr_railway_car",310,97,38,{golge:false});
  etiket(x,"1. tren gelir "+v.p,86,22,166,28,{px:PX,cizgi:"#2f74c4",k:2.4});etiket(x,"2. tren kalkar "+v.q,266,22,182,28,{px:PX,cizgi:"#c2255c",k:2.4});
  const X0=40,X1=320,px=m=>X0+m/v.d*(X1-X0);x.strokeStyle="#33415c";x.lineWidth=4;x.beginPath();x.moveTo(X0,160);x.lineTo(X1,160);x.stroke();[[0,v.p],[v.ara,ac||g?v.tam:""],[v.d,v.q]].forEach(([m,s])=>{x.fillStyle="#e08a00";x.beginPath();x.arc(px(m),160,7,0,TAU);x.fill();Z.yazi(x,s,px(m),184,PX,"#22314d")});if(ac||g){[[0,v.ara],[v.ara,v.d]].forEach(([p,q])=>{x.strokeStyle="#c2410c";x.lineWidth=3;x.beginPath();x.ellipse((px(p)+px(q))/2,155,(px(q)-px(p))/2-3,20,0,Math.PI,0);x.stroke();Z.yazi(x,son||g&&S.as?q-p+" dk":"?",(px(p)+px(q))/2,122,PX,"#c2410c")})}else Z.yazi(x,"bekleme: ?",180,134,18,"#c2410c");if(g&&!S.as){isikKutu(x,3,8,166,28,t);isikKutu(x,175,8,182,28,t)}}});
F3.tmar4yol=r=>{for(let i=0;i<5;i++)r();const h=Z.ri(r,9,15),a=Z.sec(r,[35,40,45,50]),b=Z.sec(r,[10,15,20,25]),d=60-a+b,sy=(h,m)=>h+"."+String(m).padStart(2,"0"),p=sy(h,a),q=sy(h+1,b);return FN("B","m414tren",{p,q,d,ara:60-a,tam:sy(h+1,0)},
  SK(`Birinci tren saat ${p}'${Z.ek(a,"de").split("'")[1]} geliyor, ikincisi ${q}'${Z.ek(b,"de").split("'")[1]} kalkıyor.`,"İstasyonda bekleme süresini nasıl buluruz?",bakariz(r,["İki saat arasındaki dakikaları sayarız.","İki saatin dakikalarını toplarız.","İkinci trenin yol süresini sorarız."]),["Beklemek ne zaman başlıyor, ne zaman bitiyor?","Yanan iki saate bak. Birinden ötekine git."],"iki saat arasını sayarız"),
  SK(`Trenden inilen saat ${p}, binilecek saat ${q}.`,"İstasyonda kaç dakika beklenir?",sayiSik2(r,d,a+b,[d+10,d-5,d+5]),[`${p} ile ${sy(h+1,0)} arası kaç dakika?`,"İki turuncu yaydaki dakikaları topla."],`${d} dakika`),`${60-a} + ${b} = ${d} dakika`)};

}catch(e){console.error("FIN3 parça 4_14.js",e)}
try{/* 4_15.js */
// 15 Mart finali · gece treni (B)
sahne2("m415tren",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);const G=x.createLinearGradient(0,0,0,200);G.addColorStop(0,"#1d2550");G.addColorStop(1,"#4a5590");x.fillStyle=G;x.fillRect(0,0,FW,200);Z.spr(x,"hr_crescent_moon",330,30,30);Z.yazi(x,"Kalkış "+v.k,68,24,18,"#ffd43b");Z.yazi(x,"Yol "+v.y,222,24,PX,"#fff");x.strokeStyle="#aeb7dd";x.lineWidth=4;x.beginPath();x.moveTo(0,98);x.lineTo(FW,98);x.stroke();const u=son?1:ac?.42:0;Z.nesne(x,"e_1f682",250+(son?60:0),96,50,{golge:false,flip:true});Z.nesne(x,"hr_railway_car",190+(son?60:0),96,42,{golge:false});
  const X0=44,Xm=150,X1=316;x.strokeStyle="#fff";x.lineWidth=4;x.beginPath();x.moveTo(X0,150);x.lineTo(X1,150);x.stroke();[[X0,v.k],[Xm,"00.00"],[X1,son?v.v:"?"]].forEach(([X,s])=>{x.fillStyle="#ffd43b";x.beginPath();x.arc(X,150,7,0,TAU);x.fill();Z.yazi(x,s,X,176,18,"#fff")});if(ac||g){[[X0,Xm,v.a+" dk"],[Xm,X1,son||g&&S.as?v.b:"?"]].forEach(([p,q,s])=>{x.strokeStyle="#ff9d3d";x.lineWidth=3;x.beginPath();x.ellipse((p+q)/2,145,(q-p)/2-4,18,0,Math.PI,0);x.stroke();Z.yazi(x,s,(p+q)/2,114,PX,"#ffd8a8")})}if(g&&!S.as)isikKutu(x,Xm-32,136,64,54,t)}});
F3.tmar4gece=r=>{for(let i=0;i<5;i++)r();const a=Z.sec(r,[20,25,30,40]),b=Z.sec(r,[80,90,100,110]),y=a+b,sf=d=>Math.floor(d/60)+" saat"+(d%60?" "+d%60+" dakika":""),sy=m=>Math.floor(m/60)+"."+String(m%60).padStart(2,"0"),k=sy(1440-a),c=sy(b);return FN("B","m415tren",{k,y:sf(y),a,b:sf(b).replace("saat","sa").replace("dakika","dk"),v:c},
  SK(`Tren ${k}'${Z.ek(60-a,"de").split("'")[1]} kalkıyor. Yolculuk ${sf(y)} sürüyor.`,"Varış saatini bulmak için önce ne yaparız?",bakariz(r,["Gece yarısına kaç dakika kaldığını buluruz.","Yolculuk süresini ikiye böleriz.","Kalkış saatinden süreyi çıkarırız."]),["Tren gece yarısını geçecek mi?","Yanan yer gece yarısı. Orada saat 00.00 olur."],"gece yarısına kalan süreyi"),
  SK(`Gece yarısına ${a} dakika var. Yolun kalanı sonra.`,"Tren kaçta varır?",bakariz(r,[c,sy(b+10),sy(y)]),["Yolun ne kadarı gece yarısından sonraya kalıyor?","Sağdaki yaya bak. 00.00'dan o kadar ilerle."],c),`${k} → ${c}`)};

}catch(e){console.error("FIN3 parça 4_15.js",e)}
try{/* 4_16.js */
// 16 Mart finali · koşu (A)
sahne2("m416kosu",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,196,"#dff0e2");[["Ada",v.a+" saniye",v.a],["Can",ac?v.b+" saniye":v.bs,v.b]].forEach(([ad,s,d],i)=>{const Y=58+i*86;x.fillStyle=i?"#e8835a":"#e07a50";x.fillRect(0,Y-12,FW,60);x.strokeStyle="#fff";x.lineWidth=2;x.beginPath();x.moveTo(0,Y-12);x.lineTo(FW,Y-12);x.moveTo(0,Y+48);x.lineTo(FW,Y+48);x.stroke();for(let k=0;k<6;k++){x.fillStyle=k%2?"#fff":"#22314d";x.fillRect(322,Y-12+k*10,10,10)}Z.spr(x,i?"boy":"girl",son?(d===Math.min(v.a,v.b)?338:294):42,Y+16,40);etiket(x,ad+": "+s,176,Y+18,208,34,{px:PX,cizgi:i?"#2f74c4":"#6a3fe0",k:2.6})});
  Z.yazi(x,"Bitirme süreleri",180,24,20,"#2f6b4f");if(g){if(!S.as){isikKutu(x,72,143,208,38,t);etiket(x,"1 dakika = 60 saniye",180,120,190,26,{cizgi:"#e08a00"})}else{isikKutu(x,72,57,208,38,t);isikKutu(x,72,143,208,38,t)}}}});
F3.tmar4kova=r=>{for(let i=0;i<5;i++)r();const b=Z.sec(r,[85,95,100,105]),f=Z.sec(r,[5,10,15]),on=r()<.5,a=on?b-f:b+f,bs="1 dakika "+(b-60)+" saniye";return FN("A","m416kosu",{a,b,bs},
  SK(`Koşuyu Ada ${a} saniyede, Can ${bs}de bitirdi.`,"Can'ın süresi kaç saniye?",sayiSik2(r,b,100+b-60===b?b+20:100+b-60,[b-10,b+10,b-60]),["1 dakika kaç saniye eder?","Yanan süreyi yalnız saniyeyle yaz."],`${b} saniye`),
  SK(`Ada'nın süresi ${a} saniye, Can'ınki ${b} saniye.`,"Koşuyu kim, kaç saniye önce bitirdi?",bakariz(r,[(on?"Ada":"Can")+`, ${f} saniye önce`,(on?"Can":"Ada")+`, ${f} saniye önce`,(on?"Ada":"Can")+`, ${f+10} saniye önce`]),["Önce bitirenin süresi daha mı kısa olur?","Yanan iki sürenin farkını bul."],(on?"Ada":"Can")+`, ${f} saniye önce`),`${Math.max(a,b)} − ${Math.min(a,b)} = ${f} saniye`)};

}catch(e){console.error("FIN3 parça 4_16.js",e)}
try{/* 4_17.js */
// 17 Mart finali · proje ödevi (C)
sahne2("m417proje",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,196,"#eef2fb","#d9b27c",178);Z.spr(x,"hr_notebook",52,26,38);etiket(x,`Süre: ${v.h} hafta ${v.d} gün`,210,28,230,34,{px:20,cizgi:"#6a3fe0",k:2.6});
  if(ac&&!son){const N=v.h*7+v.d;etiket(x,N+" gün",210,28,230,34,{px:20,cizgi:"#22b573",k:2.8});for(let j=0;j<N;j++){const hf=g&&j<7*Math.min(v.h-1,1+Math.floor((t-S.yardT)/40));x.fillStyle=hf?["#b197fc","#9775fa"][Math.floor(j/7)%2]:"#fff3c4";x.strokeStyle="#8a7a4a";x.lineWidth=1.4;x.beginPath();x.roundRect(20+(j%10)*32.5,60+Math.floor(j/10)*30,29,26,4);x.fill();x.stroke()}if(g)isikKutu(x,95,11,230,34,t);return}
  for(let i=0;i<=v.h;i++){const Y=62+i*(v.h>3?23:29),n=i<v.h?7:v.d;for(let j=0;j<n;j++){x.fillStyle=i<v.h?["#b197fc","#9775fa"][i%2]:"#ffa94d";x.strokeStyle="#fff";x.lineWidth=2;x.beginPath();x.roundRect(62+j*33,Y-10,31,v.h>3?20:24,4);x.fill();x.stroke()}Z.yazi(x,i<v.h?"hafta":"gün",32,Y+1,PX,"#5b3a8a");if(ac||g)Z.yazi(x,n,318,Y+1,19,"#c2410c")}if(g)isikKutu(x,296,48,44,(v.h+1)*(v.h>3?23:29)+2,t);if(ac)etiket(x,v.h*7+v.d+" gün",250,182,110,26,{px:18,cizgi:"#22b573",k:2.6})}});
F3.tmar4koli=r=>{for(let i=0;i<5;i++)r();const h=Z.ri(r,2,4),d=Z.sec(r,h===2?[1]:[1,3,4]),N=h*7+d;return FN("C","m417proje",{h,d},
  SK(`Proje ödevinin süresi ${h} hafta ${d} gün.`,"Ödev için kaç gün var?",sayiSik2(r,N,h*10+d,[N-d,N+7,N-7]),["Bir hafta kaç gün?","Yanan sayıları topla."],`${N} gün`),
  SK(`${N} gün bulduk. Geriye çevirip kontrol edelim.`,`${N} günü 7'ye bölünce ne buluruz?`,bakariz(r,[`${h} hafta, ${d} gün artar`,`${h+1} hafta, ${d} gün artar`,`${h} hafta, ${d+1} gün artar`]),["İçinde kaç tane 7 var?","Renklenen her 7 kutu bir hafta. Kalanları sen ayır."],`${h} hafta, ${d} gün`),`${h} × 7 + ${d} = ${N} gün`)};

}catch(e){console.error("FIN3 parça 4_17.js",e)}
try{/* 4_18.js */
// 18 Mart finali · ders süresi (B)
sahne2("m418ders",{H:190,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,190,"#eef2fb","#d9b27c",172);Z.nesne(x,"hr_school",48,96,84);etiket(x,"Bir ders 40 dakika",226,30,210,34,{px:20,cizgi:"#6a3fe0",k:2.4});Z.yazi(x,"Deneye dersin",190,74,18,"#1f3a6e");kesYaz(x,v.p,v.q,278,72,19,"#c2410c");
  const X0=20,W=320,u=W/v.q,y=ac||g;x.fillStyle="#fff";x.strokeStyle="#33415c";x.lineWidth=2.4;x.beginPath();x.rect(X0,112,W,40);x.fill();x.stroke();if(y)for(let i=0;i<v.q;i++){x.fillStyle=(son||g&&S.as)&&i<v.p?"#8ce99a":"#e7ecfa";x.beginPath();x.rect(X0+i*u+1,113,u-2,38);x.fill();x.strokeStyle="#33415c";x.lineWidth=1.8;x.stroke();Z.yazi(x,son||g&&S.as?40/v.q:"?",X0+(i+.5)*u,132,20,"#22314d")}else Z.yazi(x,"40 dakika",180,132,20,"#22314d");Z.yazi(x,"0",X0,164,PX,"#1f3a6e");Z.yazi(x,"40 dk",X0+W-8,164,PX,"#1f3a6e");if(g)S.as?isikKutu(x,X0,110,u*v.p,44,t,4):isikKutu(x,256,46,44,52,t)}});
F3.tmar4kesir=r=>{for(let i=0;i<5;i++)r();const [p,q]=Z.sec(r,[[3,4],[2,5],[3,5],[4,5],[3,8],[5,8],[7,8],[3,10],[7,10]]),b=40/q,c=b*p;return FN("B","m418ders",{p,q},
  SK(`Ders 40 dakika. Dersin ${kesEk(p,q,"i")} deneye ayrılacak.`,"Deney süresini nasıl buluruz?",bakariz(r,[`40'ı ${Z.ek(q,"e")} böler, ${p} ile çarparız.`,`40'ı ${Z.ek(p,"e")} böler, ${q} ile çarparız.`,`40'tan ${Z.ek(q,"i")} çıkarır, ${p} ekleriz.`]),["Kesrin altındaki sayı kaç eş parça demek?","Yanan kesri oku. Altındaki böler, üstündeki sayar."],`${Z.ek(q,"e")} böler, ${p} ile çarparız`),
  SK(`40 dakikayı ${q} eş parçaya ayırdık. ${p} parça deneyin.`,"Deney kaç dakika sürer?",sayiSik2(r,c,40-c===c?c+b:40-c,[c+b,c-b,c+5]),["Bir parça kaç dakika?","Yanan parçalardaki dakikaları topla."],`${c} dakika`),`40 ÷ ${q} × ${p} = ${c} dakika`)};

}catch(e){console.error("FIN3 parça 4_18.js",e)}
try{/* 4_19.js */
// 19 Mart finali · oyuncak grafiği (A)
sahne2("m419oyuncak",{H:214,kutu:S=>S.v.L.map((_,i)=>[i,6,48+i*53,348,52]),ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,214,"#f6efe0");etiket(x,"1 resim = "+v.k+" oyuncak",180,24,230,32,{px:20,cizgi:"#e08a00",k:2.6});x.fillStyle="#fff";x.strokeStyle="#8a7a4a";x.lineWidth=2;x.beginPath();x.roundRect(6,46,348,162,6);x.fill();x.stroke();
  v.L.forEach(([r,ad,n],i)=>{const Y=74+i*53,s=S.vur===i&&!ac?kayma(S):0;if(i){x.strokeStyle="#d9d0b8";x.lineWidth=1.3;x.beginPath();x.moveTo(8,Y-26);x.lineTo(352,Y-26);x.stroke()}if(ac&&i===v.d){x.fillStyle="#d3f9d8";x.fillRect(8,Y-25,344,50)}Z.yazi(x,ad,46,Y,18,"#1f3a6e");for(let j=0;j<Math.ceil(n/2);j++){const yr=n%2&&j===Math.ceil(n/2)-1,X=112+j*42+s;x.save();if(yr){x.beginPath();x.rect(X-20,Y-25,20,50);x.clip()}Z.spr(x,r,X,Y,36);x.restore()}if(son)etiket(x,n/2*v.k,326,Y,44,28,{px:19,cizgi:"#22b573"})});if(g){if(S.as){isikKutu(x,8,49+v.d*53,344,50,t);isikKutu(x,8,49+v.e*53,344,50,t)}else isikKutu(x,64,8,232,32,t)}}});
F3.tmar4demet=r=>{const k=Z.sec(r,[4,6,10]),n=Z.karis(r,[3,4,5,6,7,8,9]).slice(0,3),M=Math.max(...n),m=Math.min(...n),d=n.indexOf(M),e=n.indexOf(m),R=[["hr_teddy_bear","Ayıcık"],["hr_robot","Robot"],["hr_soccer_ball","Top"]],c=(M-m)/2*k;return FN("A","m419oyuncak",{k,d,e,L:R.map((q,i)=>[...q,n[i]])},
  TK(`Oyuncakçının grafiğinde bir resim ${k} oyuncak demek.`,"En çok hangi oyuncak var? Satırına dokun.",d,[0,1,2].filter(i=>i!==d),["Yarım resim tam resimden az mı?","Bütün resimler aynı değerde. Satırları karşılaştır."],R[d][1]),
  SK(`Bir resim ${k} oyuncak, yarım resim ${k/2} oyuncak.`,"En çok olan, en az olandan kaç fazla?",sayiSik2(r,c,(M-m)/2===Math.floor((M-m)/2)&&(M-m)/2!==c?(M-m)/2:c+k,[c+k/2,c-k/2,c+k]),["İki satırın farkı kaç resim?","Yanan iki satırda fazla olan resimleri say."],`${c} oyuncak`),`${M/2*k} − ${m/2*k} = ${c} oyuncak`)};

}catch(e){console.error("FIN3 parça 4_19.js",e)}
try{/* 4_20.js */
// 20 Mart finali · maç (C)
sahne2("m420mac",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,196,"#cfeafc","#7cc06a",70);x.strokeStyle="#fff";x.lineWidth=2.4;x.beginPath();x.moveTo(180,70);x.lineTo(180,196);x.stroke();x.beginPath();x.arc(180,134,30,0,TAU);x.stroke();Z.spr(x,"hr_goal_net",40,112,54);if(son||!(ac||g))Z.spr(x,"hr_soccer_ball",son?70:110,126-(son?Math.abs(Math.sin(t/12))*10:0),26);etiket(x,"Başlama: "+(ac?v.b:"?"),92,28,160,34,{px:19,cizgi:ac?"#22b573":"#e08a00",k:2.8});etiket(x,"Bitiş: "+v.e,268,28,150,34,{px:19,cizgi:"#2f74c4",k:2.6});etiket(x,"Maç "+v.s,252,84,204,30,{px:17.5,cizgi:"#6a3fe0",k:2.4});
  const X1=322,X0=52,px=m=>X1-m/v.d*(X1-X0);if(ac||g){x.strokeStyle="#22314d";x.lineWidth=4;x.beginPath();x.moveTo(X0,150);x.lineTo(X1,150);x.stroke();[[0,v.e],[60,v.ar],[v.d,ac?v.b:"?"]].forEach(([m,s])=>{x.fillStyle="#ffd43b";x.beginPath();x.arc(px(m),150,7,0,TAU);x.fill();etiket(x,s,px(m),176,56,25,{px:18})});[[0,60,"1 saat"],[60,v.d,v.d-60+" dk"]].forEach(([p,q,s])=>{x.strokeStyle="#c2410c";x.lineWidth=3;x.beginPath();x.ellipse((px(p)+px(q))/2,146,Math.abs(px(q)-px(p))/2-3,15,0,Math.PI,0);x.stroke();Z.yazi(x,s,(px(p)+px(q))/2,120,PX,"#7a2e00")})}if(g&&S.as)isikKutu(x,150,69,204,30,t)}});
F3.tmar4pasta=r=>{for(let i=0;i<3;i++)r();const sy=m=>Math.floor(m/60)+"."+String(m%60).padStart(2,"0"),x_=Z.sec(r,[30,35,40,45]),d=60+x_,e=60*Z.ri(r,15,18)+Z.sec(r,[10,15,20,25]),b=e-d,s=`1 saat ${x_} dakika`;return FN("C","m420mac",{b:sy(b),e:sy(e),ar:sy(e-60),d,s},
  SK(`Maç ${s} sürdü ve ${sy(e)}'${Z.ek(e%60,"de").split("'")[1]} bitti.`,"Maç kaçta başladı?",bakariz(r,[sy(b),sy(b+10),sy(e-60+x_)]),["Maç 1 saat sürseydi kaçta başlardı?","Yaylarla geri git. Önce 1 saat, sonra dakikalar."],sy(b)),
  SK(`Başlama saatini ${sy(b)} bulduk. Şimdi kontrol edelim.`,"Sonucun doğru olduğunu nasıl anlarız?",bakariz(r,[`Süreyi ekleriz, ${Z.ek(e%60,"i").replace(/^.*'/,sy(e)+"'")} bulmalıyız.`,`Süreyi çıkarırız, ${Z.ek(e%60,"i").replace(/^.*'/,sy(e)+"'")} bulmalıyız.`,`Süreyi ikiye böleriz, ${Z.ek(e%60,"i").replace(/^.*'/,sy(e)+"'")} bulmalıyız.`]),["Başlamadan bitişe ileri mi gidilir, geri mi?","Yanan süre kadar ileri git. Nereye varırsın?"],"süreyi ekleriz"),`${sy(b)} → ${sy(e)}`)};

}catch(e){console.error("FIN3 parça 4_20.js",e)}
try{/* 4_21.js */
// 21 Mart finali · kitap anketi (B)
sahne2("m421anket",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,204,"#eef2fb");Z.spr(x,"hr_books",46,36,52);etiket(x,"Sınıfta "+v.N+" öğrenci",208,30,210,34,{px:20,cizgi:"#6a3fe0",k:2.6});x.fillStyle="#fff";x.strokeStyle="#33415c";x.lineWidth=2;x.beginPath();x.roundRect(24,62,312,134,6);x.fill();x.stroke();
  v.L.forEach(([ad,n],i)=>{const Y=79+i*33.5,q=i===v.d;if(i){x.strokeStyle="#ccd5e6";x.lineWidth=1.3;x.beginPath();x.moveTo(26,Y-16.5);x.lineTo(334,Y-16.5);x.stroke()}if(q){x.fillStyle=son?"#d3f9d8":"#fff3c4";x.fillRect(26,Y-15,308,31)}Z.yazi(x,ad,96,Y,18,"#1f3a6e");Z.yazi(x,q&&!son?"?":n,214,Y,21,q?(son?"#1f7a55":"#c2410c"):"#22314d");if(g&&!q)isikKutu(x,184,Y-14,60,29,t,6)});x.strokeStyle="#33415c";x.beginPath();x.moveTo(168,62);x.lineTo(168,196);x.stroke();if(ac&&!son)etiket(x,"bilinen "+v.b,278,79+v.d*33.5,104,26,{px:PX,cizgi:"#22b573"})}});
F3.tmar4pazar=r=>{let n;do n=[0,1,2,3].map(()=>Z.ri(r,3,11));while(new Set(n).size<4||n.reduce((p,q)=>p+q,0)<24||n.reduce((p,q)=>p+q,0)>34);const d=Z.ri(r,0,3),N=n.reduce((p,q)=>p+q,0),b=N-n[d],ad=["Masal","Macera","Bilim","Şiir"],c=n[d],ek_=["masalı","macerayı","bilimi","şiiri"][d];return FN("B","m421anket",{N,b,d,L:ad.map((a,i)=>[a,n[i]])},
  SK(`${N} öğrenci en sevdiği kitap türünü seçti. Bir satır silinmiş.`,`${ek_[0].toLocaleUpperCase("tr")+ek_.slice(1)} kaç öğrencinin seçtiğini nasıl buluruz?`,bakariz(r,[`Bilinenleri toplar, ${Z.ek(N,"den")} çıkarırız.`,`Bilinenleri toplar, ${Z.ek(N,"e")} ekleriz.`,"En büyük sayıyı satıra yazarız."]),["Herkes bir tür seçti. Bütün satırların toplamı kaç olmalı?","Yanan sayılar belli. Kalan, silinen satırın."],`toplar, ${Z.ek(N,"den")} çıkarırız`),
  SK(`Bilinen üç satırın toplamı ${b}. Sınıfta ${N} öğrenci var.`,`${ek_[0].toLocaleUpperCase("tr")+ek_.slice(1)} kaç öğrenci seçti?`,sayiSik2(r,c,c+2,[c-1,c+1,c+4]),["Üç satır "+b+" ediyor. Kaç öğrenci kaldı?",`Yanan sayıları topla, ${Z.ek(N,"den")} çıkar.`],`${c} öğrenci`),`${N} − ${b} = ${c} öğrenci`)};

}catch(e){console.error("FIN3 parça 4_21.js",e)}
try{/* 4_22.js */
// 22 Mart finali · otopark tekerlekleri (A)
sahne2("m422teker",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X0=62,Y0=160,u=22,L=[["bisiklet","hr_bicycle",v.b,"#74c0fc"],["otomobil","hr_automobile",v.o,"#ffa94d"]];zemin(x,200,"#fffdf5");etiket(x,"Okul otoparkı",180,18,170,28,{px:19,cizgi:"#6a3fe0",k:2.4});
  for(let i=0;i<=5;i++){const X=X0+i*2*u;x.strokeStyle=i?"#dfe5ee":"#33415c";x.lineWidth=i?1.3:2.4;x.beginPath();x.moveTo(X,40);x.lineTo(X,Y0);x.stroke();Z.yazi(x,i*2,X,Y0+13,17,"#33415c")}L.forEach(([ad,k,n,c],i)=>{const Y=68+i*60;Z.spr(x,k,32,Y,46);x.fillStyle=c;x.strokeStyle="#33415c";x.lineWidth=1.8;x.beginPath();x.rect(X0,Y-16,n*u,32);x.fill();x.stroke();if(g)isikKutu(x,X0,Y-18,n*u,36,t,4);if(ac)etiket(x,son?String(n*(i?4:2)):(i?"4":"2")+" × "+n,318,Y,78,28,{px:PX,cizgi:"#22b573"})});Z.yazi(x,"taşıt sayısı",300,Y0+30,17,"#33415c")}});
F3.tmar4ayak=r=>{for(let i=0;i<7;i++)r();let b,o;do{b=Z.ri(r,4,9);o=Z.ri(r,2,8)}while(b===o||b*2===o*4||b-o===0);const T=b*2+o*4;return FN("A","m422teker",{b,o},
  SK("Grafik okul otoparkındaki taşıtları gösteriyor.","Tekerlekleri bulmak için ne bilmemiz gerekir?",bakariz(r,["Her taşıtın kaç tekerleği olduğunu","Taşıtların rengini","Otoparkın kaç metre olduğunu"]),["Grafik taşıtları sayıyor, tekerlekleri değil.","Yanan sütunlara bak. Bir bisiklet ile bir otomobil aynı mı?"],"Her taşıtın tekerlek sayısını"),
  SK(`${b} bisiklet, ${o} otomobil var.`,"Otoparkta toplam kaç tekerlek var?",sayiSik2(r,T,(b+o)*4===T?b+o:(b+o)*4,[T+2,T-2,T+4,T-4]),["Bisikletin 2, otomobilin 4 tekerleği var.","Yanan sütunları ayrı ayrı çarp, sonra topla."],`${T} tekerlek`),`${b} × 2 + ${o} × 4 = ${T} tekerlek`)};

}catch(e){console.error("FIN3 parça 4_22.js",e)}
try{/* 4_23.js */
// 23 Mart finali · okul menüsü (C)
sahne2("m423menu",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),A=["e_1f372","e_1f35d","hr_sandwich","hr_pizza","hr_cheese_wedge"].slice(0,v.a),B=["hr_red_apple","hr_glass_of_milk","hr_banana","hr_pear"].slice(0,v.b);zemin(x,200,"#eef7f0");etiket(x,v.a+" yemek",70,18,110,27,{px:18,cizgi:"#e8590c",k:2.4});etiket(x,v.b+" yan ürün",206,18,124,27,{px:18,cizgi:"#2f74c4",k:2.4});
  const h=160/v.a;A.forEach((k,i)=>{const Y=36+h*(i+.5);Z.spr(x,k,64,Y,Math.min(40,h-6));const dl=ac||g;if(dl)B.forEach((m,j)=>{const Y2=Y+(j-(v.b-1)/2)*h/v.b*.96;x.strokeStyle=g&&!S.as&&!i?"#ffb020":"#a8743a";x.lineWidth=2.4;x.beginPath();x.moveTo(88,Y);x.lineTo(186,Y2);x.stroke();Z.spr(x,m,202,Y2,Math.min(24,h/v.b-1))})});if(!ac&&!g)B.forEach((m,j)=>Z.spr(x,m,206,36+160/v.b*(j+.5),Math.min(40,160/v.b-6)));
  if(ac){etiket(x,v.a*v.b+" menü",290,120,128,30,{px:18,cizgi:"#22b573",k:2.4});if(g)A.forEach((k,i)=>isikKutu(x,186,38+h*i,32,h-4,t,5))}}});
F3.tmar4agac=r=>{for(let i=0;i<7;i++)r();const [a,b]=[[4,3],[3,4],[5,2]][(Math.floor(r()*97)+Math.floor(r()*89))%3];const N=a*b;return FN("C","m423menu",{a,b},
  SK(`Okulda ${a} çeşit yemek, ${b} çeşit yan ürün var. Birer tane seçiliyor.`,"Kaç farklı menü olur?",sayiSik2(r,N,a+b,[N+1,N-1,N+2,N-2]),["Bir yemeğin yanına kaç farklı ürün gelebilir?","Yanan dalları say. Öbür yemeklerde de o kadar dal var."],`${N} menü`),
  SK(`${a} × ${b} = ${N} menü bulduk. Sonucu dallardan kontrol edelim.`,"Hangi toplama ağaçtaki bütün uçları sayar?",bakariz(r,[Array(a).fill(b).join(" + "),`${a} + ${b}`,Array(a+1).fill(b).join(" + ")]),["Her yemeğin dalında kaç uç var?","Yanan uçları yemek yemek topla."],Array(a).fill(b).join(" + ")+` = ${N}`),`${a} × ${b} = ${N} menü`)};

}catch(e){console.error("FIN3 parça 4_23.js",e)}
try{/* 4_24.js */
// 24 Mart finali · meyve suyu tarihi (B)
sahne2("m424sut",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,196,"#e8f4fb","#cda878",176);v.L.forEach((d,i)=>{const X=66+i*114;Z.nesne(x,"hr_beverage_box",X,172,104);etiket(x,d,X,46,106,28,{px:17,cizgi:son&&i===v.d||0?"#22b573":"#c2255c",k:2.4});Z.yazi(x,"ABC"[i],X,186,19,"#22314d")});Z.yazi(x,"son kullanma tarihi",180,18,18,"#1f3a6e");if(g){v.L.forEach((d,i)=>{const X=66+i*114;x.fillStyle="rgba(255,160,0,"+(.38+.12*Math.sin(t/9))+")";x.fillRect(S.as?X-37:X-12.5,34,25,24)})}}});
F3.tmar4okuma=r=>{for(let i=0;i<7;i++)r();let m,L,g;do{m=Z.ri(r,3,10);g=[Z.ri(r,3,12),Z.ri(r,13,20),Z.ri(r,21,28)]}while(g[0]===m||g[0]===m+1||g[0]===m-1);const i2=n=>String(n).padStart(2,"0"),y="27",D=[[g[2],m-1],[g[0],m],[g[1],m]],o=Z.karis(r,[0,1,2]),AY=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"],s=o.map(i=>i2(D[i][0])+"."+i2(D[i][1])+"."+y),d=o.indexOf(0),H="ABC",e=o.indexOf(2);return FN("B","m424sut",{L:s,d},
  SK("Üç meyve suyunun son kullanma tarihleri yazıyor. Bozulmadan içilmeli.","Önce hangisini içeceğimizi nasıl anlarız?",bakariz(r,["Önce aylara, sonra günlere bakarız.","Yalnız gün sayılarına bakarız.","En büyük kutuyu seçeriz."]),["Yıllar aynı. Şimdi en büyük zaman dilimi hangisi?","Yanan bölüm ayları gösteriyor. Aylar aynıysa neye bakarız?"],"Önce ay, sonra gün"),
  SK("Kutuları tarihlerine göre içeceğiz.","İlk içilecek kutu hangisi?",{siklar:["A kutusu","B kutusu","C kutusu"],dogru:d},["Ortadaki sayısı en küçük olan ay daha erken gelir.","Yanan gün sayısı seni şaşırtmasın, önce aya bak."],`${H[d]} kutusu`),`${D[0][0]} ${AY[D[0][1]-1]}, ${D[1][0]} ${AY[D[1][1]-1]} gününden önce`)};

}catch(e){console.error("FIN3 parça 4_24.js",e)}
try{/* 4_25.js */
// 25 Mart finali · ödünç kitap (A)
sahne2("m425kitap",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),U=34,X0=66,ko=v.T>21?28:21;zemin(x,196,"#eef2fb");Z.spr(x,"hr_green_book",32,96,52);etiket(x,"kitap "+v.h+" hafta "+v.g+" gün Ada'da",180,20,270,28,{px:18,cizgi:"#6a3fe0",k:2.4});
  for(let i=0;i<35;i++){const X=X0+i%7*U+8,Y=42+Math.floor(i/7)*25,al=i<v.T;x.fillStyle=ac&&al?"#b2f2bb":g&&!S.as&&i<7?"#ffe066":"#fff";x.strokeStyle="#7d8aa0";x.lineWidth=1.3;x.beginPath();x.rect(X,Y,U-3,22);x.fill();x.stroke();Z.yazi(x,i+1,X+(U-3)/2,Y+11.5,16.5,"#22314d")}
  if(ac)etiket(x,"en çok "+v.M+" gün",180,182,150,25,{px:PX,cizgi:"#c2255c",k:2.4});if(g)S.as?isikKutu(x,105,169,150,26,t):isikKutu(x,X0+6,40,7*U+1,25,t,4)}});
F3.tmar4tarla=r=>{for(let i=0;i<7;i++)r();const h=Z.ri(r,2,3),g=Z.ri(r,2,5),T=h*7+g,M=Z.sec(r,[28,30,30,35].filter(m=>m-T>1&&m-T<13)),k=M-T;return FN("A","m425kitap",{h,g,T,M},
  SK(`Ada kitabı ${h} hafta ${g} gün önce ödünç aldı.`,"Kitap kaç gündür Ada'da?",sayiSik2(r,T,h+g,[T+1,T-1,T+2,h*10+g]),["Bir hafta kaç gün?","Yanan satır bir hafta. Haftaları güne çevir, kalanı ekle."],`${T} gün`),
  SK(`Kitap ${T} gündür Ada'da. En çok ${M} gün kalabiliyor.`,"Ada'nın kaç günü kaldı?",sayiSik2(r,k,k+7,[k+1,k-1,k+2]),["Yeşil günler geçti. Beyaz günler nereye kadar?",`${Z.ek(T,"den")} ${Z.ek(M,"e")} kadar say.`],`${k} gün`),`${M} − ${T} = ${k} gün`)};

}catch(e){console.error("FIN3 parça 4_25.js",e)}
try{/* 4_26.js */
// 26 Mart finali · uçuş ve bekleme (C)
sahne2("m426plan",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,196,"#cfe9fb","#8fcf83",160);Z.nesne(x,"hr_tent",56,164,86);Z.nesne(x,"hr_evergreen_tree",334,164,70);etiket(x,"okul kampı "+v.g+" gün "+v.s+" saat",180,22,280,30,{px:19,cizgi:"#6a3fe0",k:2.4});for(let i=0;i<v.g;i++){const X=138+i*61;x.fillStyle="#fff";x.strokeStyle=g&&!S.as?"#ffb020":"#2f74c4";x.lineWidth=g&&!S.as?4:2.2;x.beginPath();x.roundRect(X-29,54,58,58,7);x.fill();x.stroke();Z.yazi(x,"1 gün",X,68,PX,"#2f74c4");Z.yazi(x,ac?"24":"?",X,94,24,"#22314d")}
  etiket(x,"+ "+v.s+" saat",189,132,110,27,{px:18,cizgi:"#e08a00",k:2.4});if(ac)etiket(x,son?"toplam "+v.T+" saat":"toplam ? saat",189,178,170,28,{px:18,cizgi:"#22b573",k:2.4});if(g&&S.as)isikKutu(x,134,118,110,28,t)}});
F3.tmar4cevir=r=>{for(let i=0;i<7;i++)r();const g=Z.ri(r,2,3),s=Z.ri(r,3,11),G=g*24,T=G+s;return FN("C","m426plan",{g,s,T},
  SK(`Okul kampı ${g} gün ${s} saat sürecek.`,`Kampın yalnız ${g} günü kaç saat eder?`,sayiSik2(r,G,g*12,[G+4,G-4,G+10,G-10]),["Bir gün bir geceyle birlikte kaç saat?",`Yanan kutuların her biri 24 saat. ${g} kutu var.`],`${G} saat`),
  SK(`Kampın ${g} günü ${G} saat. Buna ${s} saat daha eklenecek.`,"Kampın süresini doğru yazan hangisi?",bakariz(r,[`${T} saat`,`${g*10+s} saat`,`${G-s} saat`]),["Kamp günlerden uzun mu, kısa mı?","Yanan saatleri günlerin saatine ekle."],`${T} saat`),`${g} × 24 + ${s} = ${T} saat`)};

}catch(e){console.error("FIN3 parça 4_26.js",e)}
try{/* 4_27.js */
// 27 Mart finali · film süresi (B)
sahne2("m427film",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,196,"#2b2f55");x.fillStyle="#fffdf5";x.strokeStyle="#ffd43b";x.lineWidth=4;x.beginPath();x.roundRect(44,14,272,92,8);x.fill();x.stroke();Z.yazi(x,"çizgi film "+v.f+" dakika",180,42,20,"#1f3a6e");Z.yazi(x,"ara "+v.a+" dakika",180,76,20,"#c2255c");for(let i=0;i<7;i++){x.fillStyle="#e03131";x.beginPath();x.roundRect(20+i*47,150,38,34,[10,10,3,3]);x.fill()}
  if(ac)etiket(x,"toplam "+v.T+" dakika",180,128,220,29,{px:18,cizgi:"#22b573",k:2.4});if(g)S.as?(isikKutu(x,70,113,220,30,t),etiket(x,"1 saat = 60 dakika",180,168,200,28,{px:18,cizgi:"#e08a00",k:2.4})):(isikKutu(x,60,27,240,30,t),isikKutu(x,60,61,240,30,t))}});
F3.tmar4trak=r=>{for(let i=0;i<7;i++)r();let f,a,T;do{f=Z.ri(r,15,24)*5;a=Z.ri(r,2,4)*5;T=f+a}while(T%60<10||T<95);const h=Math.floor(T/60),m=T%60,s=`${h} saat ${m} dakika`;return FN("B","m427film",{f,a,T},
  SK(`Okul sinemasında film ${f} dakika, ara ${a} dakika.`,"Etkinliğin kaç saat sürdüğünü nasıl buluruz?",bakariz(r,["Dakikaları toplar, 60'arlı ayırırız.","Dakikaları toplar, 100'erli ayırırız.","Yalnız filmin dakikasını yazarız."]),["Ara da etkinliğin içinde. Bir saat kaç dakika?","Yanan iki süreyi birleştir, sonra saatlere ayır."],"toplar, 60'arlı ayırırız"),
  SK(`Etkinlik toplam ${T} dakika sürüyor.`,"Bu süre hangisine eşittir?",bakariz(r,[s,`${Math.floor(T/100)} saat ${T%100===m||T%100===0?m+5:T%100} dakika`,`${h+1} saat ${m} dakika`]),["Kaç tane 60 dakika çıkar?",`${Z.ek(T,"den")} ${h*60} çıkarsa kaç dakika kalır?`],s),`${T} dakika = ${s}`)};

}catch(e){console.error("FIN3 parça 4_27.js",e)}
try{/* 4_28.js */
// 28 Mart finali · iki yolculuk (A)
sahne2("m428yol",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),y=n=>Math.floor(n/60)+" sa "+n%60+" dk";zemin(x,196,"#dff0fb","#8fcf83",112);x.strokeStyle="#6b4a2a";x.lineWidth=5;x.beginPath();x.moveTo(20,116);x.lineTo(340,116);x.stroke();[["köy",24],["şehir",180],["deniz",336]].forEach(([s,X])=>{x.fillStyle="#fff";x.strokeStyle="#6b4a2a";x.lineWidth=3;x.beginPath();x.arc(X,116,8,0,TAU);x.fill();x.stroke();Z.yazi(x,s,clamp0(X),140,18,"#1f3a12")});Z.spr(x,"hr_bus",100,88,56);Z.spr(x,"e_1f682",256,88,52,{flip:true});etiket(x,"otobüs "+y(v.a),92,28,160,29,{px:PX,cizgi:"#e08a00",k:2.4});etiket(x,"tren "+y(v.b),270,28,146,29,{px:PX,cizgi:"#2f74c4",k:2.4});if(ac)etiket(x,(v.sa)+" saat "+v.dk+" dakika",180,174,190,29,{px:18,cizgi:"#22b573",k:2.4});if(g)S.as?isikKutu(x,85,159,190,30,t):(isikKutu(x,12,13,160,30,t),isikKutu(x,197,13,146,30,t))}});
const clamp0=X=>Math.max(34,Math.min(322,X));
F3.tmar4parca=r=>{for(let i=0;i<7;i++)r();let a,b;do{a=60+Z.ri(r,5,11)*5;b=60+Z.ri(r,4,10)*5}while(a===b||(a+b)%60===0||a%60+b%60<65);const T=a+b,sa=2,dk=T-120,h=Math.floor(T/60),m=T%60,y=n=>Math.floor(n/60)+" saat "+n%60+" dakika";return FN("A","m428yol",{a,b,sa,dk},
  SK(`Otobüs ${y(a)}, tren ${y(b)} sürüyor.`,"Saatler ve dakikalar ayrı toplanınca ne çıkar?",bakariz(r,[`${sa} saat ${dk} dakika`,`${sa} saat ${dk-10} dakika`,`${sa+2} saat ${dk} dakika`]),["Saatleri saatlerle, dakikaları dakikalarla topla.","Yanan iki kartta önce saatlere, sonra dakikalara bak."],`${sa} saat ${dk} dakika`),
  SK(`Toplam ${sa} saat ${dk} dakika çıktı. Dakika 60'ı geçti.`,"Yolculuğun süresi nasıl yazılır?",bakariz(r,[`${h} saat ${m} dakika`,`${h} saat ${dk} dakika`,`${sa} saat ${m} dakika`]),["60 dakika bir saat eder. Saate kaç eklenir?",`${dk} dakikadan 60 çıkar, saati bir artır.`],`${h} saat ${m} dakika`),`${sa} saat ${dk} dakika = ${h} saat ${m} dakika`)};

}catch(e){console.error("FIN3 parça 4_28.js",e)}
try{/* 4_29.js */
// 29 Mart finali · geri dönüşüm (C)
sahne2("m429kagit",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),R=["#69db7c","#9775fa"],Y=n=>168-n*7;zemin(x,204,"#fffdf5");[["4-A",96],["4-B",196]].forEach(([s,X],i)=>{x.fillStyle=R[i];x.fillRect(X-28,8,18,18);Z.yazi(x,s,X+12,18,18,"#22314d")});Z.yazi(x,"toplanan koli",300,18,PX,"#5d3616");
  for(let n=0;n<=16;n+=4){x.strokeStyle=n?"#dfe5ee":"#33415c";x.lineWidth=n?1.3:2.4;x.beginPath();x.moveTo(42,Y(n));x.lineTo(348,Y(n));x.stroke();Z.yazi(x,n,24,Y(n),17,"#33415c")}["kâğıt","plastik","cam"].forEach((s,d)=>{const X=94+d*100;Z.yazi(x,s,X,186,18,"#1f3a6e");[0,1].forEach(i=>{const q=false,n=v.n[i][d],XX=X-18+i*36;if(q&&!son){x.setLineDash([5,4]);x.strokeStyle="#c2410c";x.lineWidth=2;x.strokeRect(XX-15,Y(8),30,56);x.setLineDash([]);Z.yazi(x,"?",XX,Y(4),24,"#c2410c")}else{x.fillStyle=R[i];x.strokeStyle="#33415c";x.lineWidth=1.5;x.beginPath();x.rect(XX-15,Y(n),30,n*7);x.fill();x.stroke();Z.yazi(x,n,XX,Y(n)-9,17,"#22314d")}});});if(g)isikKutu(x,60,34,68,138,t,6)}});
F3.tmar4kantar=r=>{for(let i=0;i<7;i++)r();let n;do n=[0,1].map(()=>[0,1,2].map(()=>Z.ri(r,3,15)));while(Math.abs(n[0][0]-n[1][0])<2||n[0][0]===2*n[1][0]||n[1][0]===2*n[0][0]||new Set(n[1]).size<3);const[a,b]=[n[0][0],n[1][0]],f=Math.abs(a-b),w=a>b?"4-A":"4-B",z=a>b?"4-B":"4-A";return FN("C","m429kagit",{n},
  SK("Grafik iki sınıfın geri dönüşüm kolilerini gösteriyor.","Kâğıtta hangi sınıf, kaç koli önde?",bakariz(r,[`${w}, ${f} koli`,`${z}, ${f} koli`,`${w}, ${Math.max(a,b)} koli`]),["Kâğıt sütunlarının tepelerini karşılaştır.","Yanan iki sütunun farkını bul."],`${w}, ${f} koli önde`),
  SK(`Kâğıtta farkı ${f} bulduk. Sonucu kontrol edelim.`,"Hangi işlem çok olan sayıyı yeniden verir?",bakariz(r,[`${Math.min(a,b)} + ${f}`,`${Math.max(a,b)} + ${f}`,`${a} + ${b}`]),["Az olan sayıya farkı eklersek neye ulaşırız?","Yanan iki sütunun kısa olanından başla."],`${Math.min(a,b)} + ${f} = ${Math.max(a,b)}`),`${Math.max(a,b)} − ${Math.min(a,b)} = ${f} koli`)};

}catch(e){console.error("FIN3 parça 4_29.js",e)}
try{/* 4_30.js */
// 30 Mart finali · doğum günü bekleyişi (B)
sahne2("m430gun",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X=[52,190,312];zemin(x,196,"#fff4e6","#d9b27c",176);Z.nesne(x,"hr_birthday_cake",312,92,60);Z.spr(x,"girl",52,62,54);x.strokeStyle="#8a5a2b";x.lineWidth=5;x.beginPath();x.moveTo(X[0],112);x.lineTo(X[2],112);x.stroke();[v.b+" Mayıs","31 Mayıs",v.s+" Haziran"].forEach((s,i)=>{const gz=i===1&&!ac&&!g;x.fillStyle=["#2b8a3e","#7a5ab0","#e8590c"][i];x.beginPath();x.arc(X[i],112,8,0,TAU);if(!gz)x.fill();if(!gz)Z.yazi(x,s,Math.min(X[i],306),134,17.2,"#22314d")});
  if(ac)[[31-v.b,121],[v.s,251]].forEach(([n,XX])=>etiket(x,son?n+" gün":"? gün",XX,160,92,28,{px:18,cizgi:"#7a5ab0",k:2.4}));if(g)S.as?(isikKutu(x,X[0],100,138,24,t),isikKutu(x,X[1],100,122,24,t)):isikKutu(x,146,120,88,27,t)}});
F3.tmar4tarih=r=>{for(let i=0;i<7;i++)r();let b,s;do{b=Z.ri(r,16,28);s=Z.ri(r,4,13)}while(31-b===s||31-b+s===21);const T=31-b+s;return FN("B","m430gun",{b,s},
  SK(`Bugün ${b} Mayıs. Ada'nın doğum günü ${s} Haziran.`,"Kaç gün kaldığını hangi yol buluruz?".replace("hangi yol","hangi yolla"),bakariz(r,["Önce 31 Mayıs'a, sonra hazirandaki güne sayarız.",`${Z.ek(b,"den")} ${Z.ek(s,"i")} çıkarırız.`,`${b} ile ${Z.ek(s,"i")} toplarız.`]),["İki tarih aynı ayda mı?","Yanan gün mayısın sonu. Orada durup yeni aya geçelim."],"Önce 31 Mayıs'a sayarız"),
  SK(`${Z.ek(b,"den")} 31 Mayıs'a, oradan ${s} Haziran'a sayalım.`,"Doğum gününe kaç gün var?",sayiSik2(r,T,b-s===T?b+s:Math.abs(b-s)||b+s,[T+1,T-1,T+2]),["Mayısta kalan günleri bul, hazirandaki günleri ekle.",`31'den ${Z.ek(b,"i")} çıkar, sonra ${s} ekle.`],`${T} gün`),`${31-b} + ${s} = ${T} gün`)};

}catch(e){console.error("FIN3 parça 4_30.js",e)}
try{/* 4_31.js */
// 31 Mart finali · artık yıl ve satranç turnuvası (A)
sahne2("m431yil",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,196,"#eef2fb","#d9b27c",176);Z.nesne(x,"hr_trophy",50,176,66);etiket(x,"turnuva 4 yılda bir",196,24,236,30,{px:19,cizgi:"#6a3fe0",k:2.4});for(let i=0;i<4;i++){const X=60+i*80,y=v.y+i*4,b=i===0||ac;etiket(x,b?y:"?",X,76,70,38,{px:21,cizgi:i?(g&&!S.as&&i===1?"#ffb020":"#2f74c4"):"#e8590c",k:2.6});if(i<3)okK(x,X+40,76,1,0,"#e8590c",.62)}
  if(ac)etiket(x,"diyelim ki yıl "+v.s,220,140,220,30,{px:18,cizgi:"#22b573",k:2.4});if(g)S.as?isikKutu(x,110,125,220,30,t):(isikKutu(x,78,9,236,30,t),etiket(x,"+ 4 yıl",100,112,76,26,{cizgi:"#e08a00"}))}});
F3.tmar4artik=r=>{for(let i=0;i<7;i++)r();const y=Z.sec(r,[2017,2018,2019,2021,2022,2023]),s=y+4+Z.ri(r,1,3),n=y+8,k=n-s;return FN("A","m431yil",{y,s},
  SK(`Okul turnuvası 4 yılda bir yapılıyor. İlki ${y} yılındaydı.`,"İkinci turnuva hangi yılda yapıldı?",sayiSik2(r,y+4,y+1,[y+3,y+5,y+8]),["İlk turnuvadan sonra kaç yıl geçmeli?",`${y} yılından dört yıl say.`],String(y+4)),
  SK(`Diyelim ki ${s} yılındayız. İkinci turnuva ${y+4} yılında bitti.`,"Üçüncü turnuvaya kaç yıl kaldı?",sayiSik2(r,k,k===4-k?k+2:4-k,[k+1,k-1,k+2]),["Önce üçüncü turnuvanın yılını bul.",`${y+4} yılına 4 ekle, ${s} yılını çıkar.`],`${k} yıl`),`${n} − ${s} = ${k} yıl`)};

}catch(e){console.error("FIN3 parça 4_31.js",e)}
try{/* 1_1.js */
// 1 Nisan finali · iki cepteki bilyeler (C: Çöz→Kontrol et)
sahne2("n11Bilye",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#f1eefb","#d9b98c",196);[["sol cep",v.a,92,"#5fa8f5","#2f74c4"],["sağ cep",v.b,268,"#5cc67f","#2f9152"]].forEach(q=>{x.fillStyle=q[3];x.strokeStyle=q[4];x.lineWidth=3;x.beginPath();x.roundRect(q[2]-74,46,148,116,[8,8,34,34]);x.fill();x.stroke();x.strokeStyle="#fff";x.lineWidth=2;x.setLineDash([6,5]);x.beginPath();x.moveTo(q[2]-66,60);x.lineTo(q[2]+66,60);x.stroke();x.setLineDash([]);for(let i=0;i<q[1];i++){const n=q[1],s=Math.min(4,n),k=Math.floor(i/s),ad=Math.min(s,n-k*s),X=q[2]+((i%s)-(ad-1)/2)*31,Y=86+k*32;x.fillStyle="#ffd23f";x.strokeStyle="#a86f00";x.lineWidth=2;x.beginPath();x.arc(X,Y,13,0,TAU);x.fill();x.stroke();x.fillStyle="rgba(255,255,255,.7)";x.beginPath();x.arc(X-4,Y-4,3.4,0,TAU);x.fill()}etiket(x,q[0],q[2],26,96,30,{cizgi:q[4],k:2.4});if(S.yard===2&&!S.coz[S.as])isikKutu(x,q[2]-78,42,156,124,t,20)});if(S.coz[0])etiket(x,"toplam "+(v.a+v.b),180,182,124,28,{zemin:"#ffd85c",cizgi:"#c99700"})}});
F3.tnis1aile=r=>{const D=Z.sec(r,[[7,5],[8,4],[7,6],[8,5]]),a=D[0],b=D[1],c=a+b;return FN("C","n11Bilye",{a,b},SK("Can'ın sol cebinde "+a+", sağ cebinde "+b+" bilye var.","Kaç bilyesi var?",sayiSik2(r,c,a,[c-1,c+1]),["Büyük sayıdan başla, öbürünü üstüne say.","Yanan iki cebi birlikte say."],c+" bilye"),
  SK("Can saymaya sol cepten başladı, hepsi "+c+" etti.","Doğru mu diye nasıl bakar?",bakariz(r,["Sağ cepten başlar, "+c+" eder mi?","Yalnız sol cebi yeniden sayar.","Bilyelerin rengine bakar."]),["Saymaya öbür cepten başlarsa toplam değişir mi?","Yanan iki cebin yerini değiştir, yine topla."],"Öbür cepten başlar"),a+" + "+b+" = "+b+" + "+a)};

}catch(e){console.error("FIN3 parça 1_1.js",e)}
try{/* 1_2.js */
// 2 Nisan finali · iki sınıfın kitap rafı (A: Anla→Çöz)
sahne2("n12Raf",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#d9b98c",200);[["1-A",v.a],["1-B",v.b]].forEach((q,k)=>{const Y=88+k*96;etiket(x,q[0],36,Y-26,56,32,{zemin:k?"#ffdfe6":"#d7ebff",cizgi:k?"#c9486a":"#2f74c4",k:2.4,px:19});x.fillStyle="#a8743a";x.fillRect(72,Y,282,8);const g=278/12;for(let i=0;i<q[1];i++){const R=[["#5fa8f5","#2f74c4"],["#f06a62","#b5302b"],["#5cc67f","#2f9152"],["#ffd23f","#c99700"]][(i+k)%4];x.fillStyle=R[0];x.strokeStyle=R[1];x.lineWidth=2;x.beginPath();x.roundRect(76+i*g,Y-58,g-3,58,3);x.fill();x.stroke()}if(S.yard===2&&!S.coz[S.as])isikKutu(x,72,Y-62,q[1]*g+4,66,t,6)})}});
F3.nkiy1=r=>{const a0=Z.ri(r,8,10),k=Z.ri(r,2,3),s=r()<.5,a=s?a0:a0-k,b=s?a0-k:a0,B=s?"1-A":"1-B",K=s?"1-B":"1-A";return FN("A","n12Raf",{a,b},SK("İki sınıfın kitapları raflarda duruyor.","Hangi sınıfın kitabı daha çok?",bakariz(r,[B,K,"İkisi eşit"]),["İki rafta da kitapları say.","Yanan iki sırayı uçlarından karşılaştır."],B),
  SK(B+" sınıfının kitabı daha çok.","İki raf eşit olsun diye "+K+" kaç kitap almalı?",sayiSik2(r,k,a0-k,[k-1,k+1]),["Kısa sırada kaç yer eksik?","Uzun sıranın artan kitaplarını say."],k+" kitap"),(a0-k)+" + "+k+" = "+a0)};

}catch(e){console.error("FIN3 parça 1_2.js",e)}
try{/* 1_3.js */
// 3 Nisan finali · sofradaki eşyalar (A: Anla→Çöz)
sahne2("n13Sofra",{H:206,kutu(S){return S.v.L.map((q,i)=>[q[0],8+i*88,56,82,96])},ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fdf3dc","#c98d4b",20);v.L.forEach((q,i)=>{const X=49+i*88,d=S.coz[0]&&q[2]===0&&(!S.as||S.coz[1]||1),s=S.isar.includes(q[0])||(S.vur===q[0]&&!S.coz[S.as]);x.fillStyle=S.coz[0]&&!q[2]?"#d8f3df":"#fffdf5";x.strokeStyle=S.coz[1]&&q[0]===v.d?"#22b573":s?"#6a3fe0":"#c9b38a";x.lineWidth=s||(S.coz[1]&&q[0]===v.d)?4.4:2;x.beginPath();x.roundRect(X-41,56,82,96,12);x.fill();x.stroke();Z.spr(x,q[1],X,96,56);Z.yazi(x,q[3],X,138,17.2,"#14264d");if(S.yard===2&&!S.coz[S.as]&&(S.as?q[2]===0:q[2]===0||i===v.z))isikKutu(x,X-37,60,74,88,t,10)})}});
F3.n5cis1=r=>{const Y=karSik_(r,[["elma","hr_red_apple",0,"elma"],["yumurta","hr_egg",0,"yumurta"]]),K=karSik_(r,[["kitap","hr_blue_book",1,"kitap"],["kutu","hr_package",1,"kutu"],["defter","hr_notebook",1,"defter"]]).slice(0,2),L=karSik_(r,Y.concat(K)),z=L.findIndex(q=>q[2]);return FN("A","n13Sofra",{L,z,d:"yumurta"},AN("Masada dört eşya duruyor.","Köşesi olmayan iki eşyayı göster.",Y.map(q=>q[0]),[[Y[0][0],K[0][0]],K.map(q=>q[0])],["Eşyanın kenarında sivri bir yer var mı?","Yanan üç eşyadan ikisi köşesiz."],Y[0][3]+" ve "+Y[1][3]),
  TK("Köşesiz iki eşyadan biri kabukludur, düşerse kırılır.","Dikkatle taşınacak eşyaya dokun.","yumurta",["elma",K[0][0]],["İki köşesiz eşyadan hangisi kırılır?","Yanan ikisinden birini seç."],"yumurta"),"Köşesiz ve kırılan: yumurta")};

}catch(e){console.error("FIN3 parça 1_3.js",e)}
try{/* 1_4.js */
// 4 Nisan finali · boncuk kolye (B: Planla→Çöz)
sahne2("n14Kolye",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fdeef3","#d9b98c",198);x.strokeStyle="#8a5a2b";x.lineWidth=3;x.beginPath();for(let i=0;i<=40;i++){const a=i/40,X=22+a*316,Y=54+Math.sin(a*Math.PI)*76;x[i?"lineTo":"moveTo"](X,Y)}x.stroke();const n=v.L.length;v.L.forEach((k,i)=>{const a=(i+.5)/n,X=22+a*316,Y=54+Math.sin(a*Math.PI)*76,bs=i===n-1&&!S.coz[1];x.lineWidth=2.4;if(bs){x.fillStyle="#fff";x.strokeStyle="#6a3fe0";x.setLineDash([5,4])}else{x.fillStyle=FR[k][0];x.strokeStyle=FR[k][1]}x.beginPath();x.arc(X,Y,15.5,0,TAU);x.fill();x.stroke();x.setLineDash([]);if(bs)Z.yazi(x,"?",X,Y+1,20,"#6a3fe0");if(S.yard===2&&!S.coz[S.as]&&(S.as?i>=n-4&&i<n-1:i<3))isikKutu(x,X-18,Y-18,36,36,t,18)})}});
F3.n6ord1=r=>{const K=karSik_(r,["kirmizi","mavi","sari","yesil"]),b=[K[0],K[1],K[2]],n=9,L=Array.from({length:n},(_,i)=>b[i%3]),ad=k=>FR[k][2];return FN("B","n14Kolye",{L},SK("Ece kolyesine bir boncuk daha takacak. Boncuklar bir kuralla diziliyor.","Önce neyi bulmalı?",bakariz(r,["Hangi renkler tekrar ediyor","Kolyenin kaç lira olduğunu","Boncukların nereden geldiğini"]),["Sıradaki boncuğu ne belirler?","Yanan üç boncuğun rengini oku."],"Tekrar eden renkler"),
  SK("Renkler "+b.map(ad).join(", ")+" diye tekrar ediyor.","Son boncuk ne renk olmalı?",bakariz(r,[ad(L[n-1]),ad(b[0]),ad(b[1])]),["Son takılan boncuk ne renk?","Yanan üç boncuktan sonra ne gelir?"],ad(L[n-1])),"Son boncuk "+ad(L[n-1]))};

}catch(e){console.error("FIN3 parça 1_4.js",e)}
try{/* 1_5.js */
// 5 Nisan finali · tren vagonu (A: Anla→Çöz)
sahne2("n15Tren",{H:206,kutu:()=>[1,2,3,4,5,6].map((k,i)=>[k,58+i*50,78,48,72]),ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e3f2ea","#b9b09c",156);x.fillStyle="#6b5a45";x.fillRect(0,152,FW,5);Z.spr(x,"locomotive",28,118,62);[1,2,3,4,5,6].forEach((k,i)=>{const X=58+i*50,s=S.vur===k&&!S.coz[S.as],d=S.coz[1]&&k===v.c,b=S.coz[0]&&k===v.b;x.fillStyle=d?"#bfeccb":b?"#ffe9a8":["#8fc0ee","#f5b7c3","#cfe3a5"][i%3];x.strokeStyle=d?"#22b573":s?"#6a3fe0":"#5d6b78";x.lineWidth=d||s?4:2.2;x.beginPath();x.roundRect(X,92,46,46,6);x.fill();x.stroke();x.fillStyle="#fff";x.fillRect(X+8,100,12,14);x.fillRect(X+26,100,12,14);x.fillStyle="#3b3b45";[12,34].forEach(q=>{x.beginPath();x.arc(X+q,145,7,0,TAU);x.fill()});if(b)etiket(x,"Can",X+23,72,46,26,{zemin:"#ffd85c",cizgi:"#c99700"});if(d)etiket(x,"yemek",X+23,v.c===v.b?46:72,68,26,{zemin:"#d8f3df",cizgi:"#2f9152"});if(S.yard===2&&!S.coz[S.as]&&(S.as?k>=v.b&&k<=v.c:k<=v.b))isikKutu(x,X+1,90,44,50,t,6)});etiket(x,"lokomotif önde",92,30,150,28,{cizgi:"#2f74c4",k:2})}});
F3.n6sir1=r=>{const b=Z.ri(r,2,3),k=Z.ri(r,2,3),c=b+k;return FN("A","n15Tren",{b,c},TK("Can trenin baştan "+b+". vagonunda. Baş, lokomotifin yanıdır.","Can'ın vagonuna dokun.",b,[7-b,b+1],["Saymaya lokomotifin yanından başla.","Yanan vagonları say."],b+". vagon"),
  TK("Yemek vagonu, Can'ın vagonundan "+k+" vagon arkada.","Yemek vagonuna dokun.",c,[c-1===b?c+1:c-1,b],["Can'ın vagonunu sayma, sonrakinden başla.","Can'dan sonra yanan vagonları say."],c+". vagon"),"Yemek vagonu "+c+". sırada")};

}catch(e){console.error("FIN3 parça 1_5.js",e)}
try{/* 1_6.js */
// 6 Nisan finali · kurabiye kalıbı (A: Anla→Çöz)
const krb=(x,k,X,Y,s,c)=>{x.save();x.translate(X,Y);x.fillStyle=c;x.strokeStyle="#8a5526";x.lineWidth=2.4;x.beginPath();if(k==="u"){x.moveTo(0,-s*.5);x.lineTo(s*.56,s*.42);x.lineTo(-s*.56,s*.42);x.closePath()}else if(k==="k")x.rect(-s*.43,-s*.43,s*.86,s*.86);else if(k==="d")x.rect(-s*.6,-s*.32,s*1.2,s*.64);else x.arc(0,0,s*.48,0,TAU);x.fill();x.stroke();x.restore()};
sahne2("n16Kurabiye",{H:206,kutu(S){return S.v.L.map((k,i)=>[k,6+i*88,96,84,92])},ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#f3dfb8","#d9b98c",90);for(let i=0;i<4;i++)krb(x,v.d,54+i*84,46,58,"#e8b56a");v.L.forEach((k,i)=>{const X=48+i*88,d=S.coz[1]&&k===v.d,s=S.vur===k&&!S.coz[S.as];x.fillStyle=d?"#d8f3df":"#fffdf5";x.strokeStyle=d?"#22b573":s?"#6a3fe0":"#c9b38a";x.lineWidth=d||s?4.4:2;x.beginPath();x.roundRect(X-42,98,84,88,10);x.fill();x.stroke();krb(x,k,X,142,54,"#c3ccd6");if(S.yard===2&&S.as&&!S.coz[1]&&(k===v.d||i===v.z))isikKutu(x,X-38,102,76,80,t,8)});if(S.yard===2&&!S.as&&!S.coz[0])isikKutu(x,16,8,78,76,t,8)}});
F3.n6saa1=r=>{const d=Z.sec(r,["u","k","d"]),L=karSik_(r,["u","k","d","c"]),z=L.findIndex(k=>k!==d),A={u:["üçgen"],k:["kare"],d:["dikdörtgen"]},n=d==="u"?3:4;return FN("A","n16Kurabiye",{d,L,z},SK("Ece tepside dört kurabiye pişirdi. Hepsi aynı şekilde.","Bir kurabiyenin kaç köşesi var?",bakariz(r,[n+" köşesi",(n===3?4:3)+" köşesi","Köşesi yok"]),["Sivri uçları tek tek say.","Yanan kurabiyenin uçlarına dokunur gibi say."],n+" köşesi"),
  TK("Kurabiyeler "+A[d][0]+" şeklinde.","Ece'nin kullandığı kalıba dokun.",d,L.filter(k=>k!==d).slice(0,2),["Kalıbın kenarları kurabiyeyle aynı mı?","Yanan iki kalıptan biri."],A[d][0]),buyuk(A[d][0])+": "+n+" köşe")};

}catch(e){console.error("FIN3 parça 1_6.js",e)}
try{/* 1_7.js */
// 7 Nisan finali · oyuncak sepeti (C: Çöz→Kontrol et)
sahne2("n17Oyuncak",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#d9b98c",194);v.L.forEach((q,k)=>{const X=66+k*114;x.fillStyle="#fffdf5";x.strokeStyle="#c9b38a";x.lineWidth=2;x.beginPath();x.roundRect(X-52,6,104,186,8);x.fill();x.stroke();for(let i=0;i<q[1];i++)Z.spr(x,q[0],X,176-i*25,24);if(S.yard===2&&!S.coz[S.as]&&(S.as||k===v.i))isikKutu(x,X-20,176-(q[1]-1)*25-14,40,q[1]*25+3,t,8);if(S.coz[0]&&k===v.i)etiket(x,"en çok",X,v.L[v.i][1]>5?18:22,84,24,{zemin:"#ffd85c",cizgi:"#c99700"})})}});
F3.ngrf1=r=>{const N=karSik_(r,[6,4,2]),M=karSik_(r,[["hr_soccer_ball","top"],["hr_teddy_bear","ayı"],["hr_yo_yo","yoyo"]]),i=N.indexOf(6),L=M.map((m,k)=>[m[0],N[k]]);return FN("C","n17Oyuncak",{L,i},SK("Can oyuncaklarını türüne göre üst üste dizdi.","En çok hangi oyuncaktan var?",bakariz(r,[M[i][1],M[(i+1)%3][1],M[(i+2)%3][1]]),["Hangi sıra en yükseğe çıkmış?","Yanan sıranın oyuncağına bak."],M[i][1]),
  SK("En çok "+M[i][1]+" var dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,["Üç sırayı da sayarız, en büyüğünü buluruz.","Yalnız bir sırayı sayarız.","Oyuncakların büyüklüğüne bakarız."]),["Karşılaştırmak için kaç sırayı bilmeliyiz?","Yanan üç sırayı da say."],"Üç sırayı sayarız"),buyuk(M[i][1])+": 6, en çok")};

}catch(e){console.error("FIN3 parça 1_7.js",e)}
try{/* 1_8.js */
// 8 Nisan finali · kalem kutusu (B: Planla→Çöz)
sahne2("n18Kutu",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#d9b98c",22);x.fillStyle="#5fa8f5";x.strokeStyle="#2f74c4";x.lineWidth=3;x.beginPath();x.roundRect(18,60,158,118,14);x.fill();x.stroke();x.fillStyle="#d7ebff";x.beginPath();x.roundRect(28,70,138,98,10);x.fill();etiket(x,"toplam "+v.n,97,40,124,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4,px:19});const kr=(X,Y,i)=>{x.save();x.translate(X,Y);const c=["#f06a62","#5cc67f","#ffd23f","#a67bee"][i%4];x.fillStyle=c;x.strokeStyle="rgba(40,30,60,.6)";x.lineWidth=1.6;x.beginPath();x.roundRect(-6,-26,12,46,3);x.fill();x.stroke();x.fillStyle="#f6d9b0";x.beginPath();x.moveTo(-6,-26);x.lineTo(6,-26);x.lineTo(0,-38);x.closePath();x.fill();x.stroke();x.restore()};for(let i=0;i<v.d;i++)kr(204+i%5*31,80+Math.floor(i/5)*74,i);if(S.coz[1])for(let i=0;i<v.n-v.d;i++)kr(44+(i%6)*21,112+Math.floor(i/6)*48,i+1);else Z.yazi(x,"?",97,120,46,"#2f74c4");etiket(x,"dışarıda "+v.d,266,186,120,28,{cizgi:"#2f74c4",k:2.2});if(S.yard===2&&!S.coz[S.as]){isikKutu(x,186,38,166,136,t,10);if(!S.as)isikKutu(x,40,24,114,32,t,8)}}});
F3.nail1=r=>{const n=Z.sec(r,[11,12,13]),d=Z.ri(r,4,6),c=n-d;return FN("B","n18Kutu",{n,d},SK("Toplam "+n+" kalem var. "+d+" kalem dışarıda, kalanı kutuda.","Kutudakini hangi işlem bulur?",bakariz(r,[n+" − "+d,n+" + "+d,d+" + "+d]),["Hepsinden dışarıdakileri ayırırsak ne kalır?","Yanan iki sayıyla düşün."],n+" − "+d),
  SK("Hepsi "+n+", dışarıda "+d+" kalem var.","Kutuda kaç kalem var?",sayiSik2(r,c,d,[c-1,c+1]),[Z.ek(d,"den")+" "+Z.ek(n,"e")+" kadar say.","Yanan kalemlerin üstüne say."],c+" kalem"),n+" − "+d+" = "+c)};

}catch(e){console.error("FIN3 parça 1_8.js",e)}
try{/* 1_9.js */
// 9 Nisan finali · tabaktaki çileklar (A: Anla→Çöz)
sahne2("n19Kiraz",{H:206,kutu:S=>S.v.L.map((n,i)=>[n,4+i*118,36,116,130]),ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fdf3dc","#c98d4b",14);v.L.forEach((n,i)=>{const X=62+i*118,s=S.vur===n&&!S.coz[S.as],d=S.coz[1]&&n===v.n;x.fillStyle="#fff";x.strokeStyle=d?"#22b573":s?"#6a3fe0":"#c9b38a";x.lineWidth=d||s?5:2.6;x.beginPath();x.arc(X,100,55,0,TAU);x.fill();x.stroke();for(let k=0;k<n;k++){const A=k<3?[[-14,-4],[14,-4],[0,18]][k]:[Math.cos((k-3)*TAU/Math.max(5,n-3))*38,Math.sin((k-3)*TAU/Math.max(5,n-3))*38];Z.spr(x,"hr_strawberry",X+A[0],100+A[1],24)}if(S.yard===2&&S.as&&!S.coz[1]&&(n===v.n||i===v.z))isikKutu(x,X-56,44,112,112,t,56)});etiket(x,S.coz[0]?"kardeşi "+v.a+" + 1 = "+v.n:"Ece "+v.a+", kardeşi 1 fazla",180,184,230,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});if(S.yard===2&&!S.as&&!S.coz[0])isikKutu(x,64,168,232,33,t,8)}});
F3.n5sak1=r=>{const a=Z.ri(r,6,8),n=a+1,L=karSik_(r,[n,a-1,n+1]),z=L.findIndex(q=>q!==n);return FN("A","n19Kiraz",{a,n,L,z},SK("Ece "+a+" çilek yedi. Kardeşine ondan 1 fazla ayırdı.","Kardeşinin kaç çileği var?",sayiSik2(r,n,a-1,[a,n+1]),["Bir fazlası demek, hemen sonraki sayı.",Z.ek(a,"den")+" sonra hangi sayı gelir?"],n+" çilek"),
  TK("Kardeşinin "+n+" çileği var.","Kardeşinin tabağına dokun.",n,L.filter(q=>q!==n),["Üç tabaktaki çilekleri de say.","Yanan iki tabaktan biri."],n+" çilekli tabak"),a+" + 1 = "+n)};

}catch(e){console.error("FIN3 parça 1_9.js",e)}
try{/* 1_10.js */
// 10 Nisan finali · iki poşet (C: Çöz→Kontrol et)
sahne2("n110Poset",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e3f2ea","#d9b98c",22);[[92,v.a,"Ada"],[268,v.b,"Can"]].forEach((q,i)=>{x.fillStyle=i?"#ffe3cc":"#e8dcff";x.strokeStyle=i?"#d9661f":"#7c5cff";x.lineWidth=2.6;x.beginPath();x.moveTo(q[0]-66,58);x.lineTo(q[0]+66,58);x.lineTo(q[0]+74,170);x.lineTo(q[0]-74,170);x.closePath();x.fill();x.stroke();x.beginPath();x.arc(q[0],58,24,Math.PI,0);x.stroke();for(let k=0;k<q[1]+(i&&S.coz[0]?v.a-v.b:0);k++)Z.spr(x,"hr_red_apple",q[0]+((k%4)-1.5)*30,84+Math.floor(k/4)*34,26,k>=q[1]?{al:.55}:{});etiket(x,q[2],q[0],188,64,28,{cizgi:i?"#d9661f":"#7c5cff",k:2.2});if(S.yard===2&&!S.coz[S.as])isikKutu(x,q[0]-68,62,136,104,t,10)})}});
F3.tnis1denge=r=>{const b=Z.ri(r,4,6),k=Z.ri(r,2,4),a=b+k;return FN("C","n110Poset",{a,b},SK("Ada'nın poşetinde "+a+", Can'ın poşetinde "+b+" elma var.","Eşit olsun diye Can'a kaç elma konmalı?",sayiSik2(r,k,b,[k-1,k+1]),[Z.ek(b,"den")+" "+Z.ek(a,"e")+" kadar say.","Yanan poşetlerin farkını bul."],k+" elma"),
  SK("Can'a "+k+" elma koyduk.","Eşit oldu mu diye nasıl bakarız?",bakariz(r,["Can'ın elmalarını sayarız, "+a+" olmalı.","Elmaların rengine bakarız.","Yalnız eklenen elmaları sayarız."]),["İki poşette de kaç elma olmalı?","Yanan iki poşeti ayrı ayrı say."],"Can'ınkini sayarız"),b+" + "+k+" = "+a)};

}catch(e){console.error("FIN3 parça 1_10.js",e)}
try{/* 1_11.js */
// 11 Nisan finali · çıkartma sayfası (B: Planla→Çöz)
sahne2("n111Cik",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#f1eefb","#d9b98c",16);const sayfa=(X,n,ad,y)=>{x.fillStyle="#fffef8";x.strokeStyle="#c9b38a";x.lineWidth=2;x.beginPath();x.roundRect(X,30,158,124,8);x.fill();x.stroke();for(let i=0;i<10;i++){const cx=X+20+(i%5)*29.5,cy=64+Math.floor(i/5)*54;if(i<n)Z.spr(x,"hr_glowing_star",cx,cy,27);else{x.strokeStyle="#c9c0a8";x.lineWidth=1.6;x.setLineDash([4,4]);x.beginPath();x.arc(cx,cy,11,0,TAU);x.stroke();x.setLineDash([])}}etiket(x,ad,X+79,172,120,28,{cizgi:"#7c5cff",k:2.2});if(S.yard===2&&!S.coz[S.as]&&(S.as||y))isikKutu(x,X+2,32,154,120,t,8)};sayfa(14,10,"dolu sayfa",1);sayfa(188,v.b,"öbür sayfa",0)}});
F3.tnis1dikim=r=>{const b=Z.sec(r,[3,4,6,7,8,9]),n=10+b;return FN("B","n111Cik",{b},SK("Ece'nin iki çıkartma sayfası var. Dolu sayfada 10 çıkartma var.","Hepsini kolay saymak için ne yaparız?",bakariz(r,["Dolu sayfayı 10 sayar, üstüne sayarız.","Boş yerleri de sayarız.","Yalnız dolu sayfayı sayarız."]),["Dolu sayfada kaç çıkartma var, saymadan bilebilir miyiz?","Yanan sayfa tam dolu."],"10'dan devam ederiz"),
  SK("Dolu sayfada 10, öbüründe "+b+" çıkartma var.","Ece'nin kaç çıkartması var?",(()=>sayiSik(r,n,[b,n-1,n+1]))(),["10'dan başla, "+b+" tane daha say.","Yanan iki sayfayı birlikte düşün."],n+" çıkartma"),"10 + "+b+" = "+n)};

}catch(e){console.error("FIN3 parça 1_11.js",e)}
try{/* 1_12.js */
// 12 Nisan finali · çamaşır ipindeki çoraplar (A: Anla→Çöz)
sahne2("n112Corap",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#cfe9f8","#a5d46e",176);x.strokeStyle="#8a5a2b";x.lineWidth=3;[38,112].forEach(y=>{x.beginPath();x.moveTo(6,y);x.quadraticCurveTo(180,y+8,354,y);x.stroke()});for(let i=0;i<v.n;i++){const X=36+(i%6)*57.6,Y=i<6?66:140;{x.fillStyle="#e0703f";x.strokeStyle="#8a3a16";x.lineWidth=2;x.lineJoin="round";x.beginPath();x.moveTo(X-8,Y-18);x.lineTo(X+7,Y-18);x.lineTo(X+7,Y+4);x.quadraticCurveTo(X+20,Y+6,X+18,Y+14);x.quadraticCurveTo(X+16,Y+20,X+4,Y+19);x.quadraticCurveTo(X-9,Y+18,X-8,Y+6);x.closePath();x.fill();x.stroke();x.fillStyle="#fff";x.fillRect(X-7,Y-14,13,4)};x.fillStyle="#e08a00";x.fillRect(X-2.5,Y-29,5,12);if(S.yard===2&&!S.coz[S.as]&&(S.as?i===v.n-1:i%2===0&&i+1<v.n))isikKutu(x,X-22,Y-24,S.as?44:101,48,t,12)}etiket(x,v.n+" tek çorap",180,190,140,26,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.ntek1=r=>{const n=Z.sec(r,[9,11]),c=(n-1)/2;return FN("A","n112Corap",{n},SK("İpte "+n+" tek çorap asılı. Hepsi birbirine eş.","Kaç çift çorap olur?",sayiSik2(r,c,n,[c-1,c+1]),["İki çorap bir çift eder.","Çorapları ikişer ikişer say."],c+" çift"),
  SK(c+" çift çorap oldu.","İpte eşsiz çorap kaldı mı?",bakariz(r,["1 çorap eşsiz kaldı","Hiç kalmadı","2 çorap eşsiz kaldı"]),[c+" çift kaç çorap eder?","Yanan çorabın eşi var mı?"],"1 çorap kaldı"),n+" çorap: "+c+" çift, 1 eşsiz")};

}catch(e){console.error("FIN3 parça 1_12.js",e)}
try{/* 1_13.js */
// 13 Nisan finali · iki kardeşin yaşı (B: Planla→Çöz)
sahne2("n113Yas",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fdeef3","#d9b98c",150);[[98,v.a,"Ali"],[262,v.b,"Su"]].forEach((q,i)=>{{Z.spr(x,"child",q[0]-26,104,i?74:92);Z.spr(x,"hr_birthday_cake",q[0]+42,118,58)};etiket(x,q[2],q[0],24,70,30,{zemin:i?"#ffdfe6":"#d7ebff",cizgi:i?"#c9486a":"#2f74c4",k:2.4,px:19});etiket(x,q[1]+" yaşında",q[0],180,122,32,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4,px:19});if(S.yard===2&&!S.coz[S.as])isikKutu(x,q[0]-64,162,128,36,t,8)})}});
F3.n6faz1=r=>{const b=Z.ri(r,4,6),k=Z.ri(r,3,5),a=b+k;return FN("B","n113Yas",{a,b},SK("Ali "+a+", kardeşi Su "+b+" yaşında. Ali kaç yaş büyük, bulacağız.","Nasıl bulabiliriz?",bakariz(r,[Z.ek(b,"den")+" "+Z.ek(a,"e")+" kadar sayarız.","İki yaşı toplarız.","Kimin boyunun uzun olduğuna bakarız."]),["“Kaç büyük” sorusu iki yaşın arasını sorar.","Yanan iki sayının arasında kaç adım var?"],"Aradaki sayıları sayarız"),
  SK(Z.ek(b,"den")+" "+Z.ek(a,"e")+" kadar sayacağız.","Ali kaç yaş büyük?",sayiSik2(r,k,a,[k-1,k+1]),[(b+1)+" ile başla, parmaklarını tut.","Yanan sayıların farkını bul."],k+" yaş"),a+" − "+b+" = "+k+" yaş")};

}catch(e){console.error("FIN3 parça 1_13.js",e)}
try{/* 1_14.js */
// 14 Nisan finali · yol levhası (A: Anla→Çöz)
sahne2("n114Levha",{H:206,kutu:S=>S.v.L.map((k,i)=>[k,6+i*88,14,84,96]),ciz(x,S){const v=S.v,t=S.t;ma1Oyun.CIZ.cayir(x,360,206,"cayir",{ufuk:96,tb:20});x.fillStyle="#7d8793";x.fillRect(0,170,360,36);x.strokeStyle="#fff";x.lineWidth=3;x.setLineDash([14,10]);x.beginPath();x.moveTo(0,188);x.lineTo(360,188);x.stroke();x.setLineDash([]);v.L.forEach((k,i)=>{const X=48+i*88,Y=62,d=S.coz[1]&&k===v.d,s=S.vur===k&&!S.coz[S.as];x.fillStyle="#8a98a8";x.fillRect(X-3,90,6,80);x.save();x.translate(X,Y);x.fillStyle={u:"#ffd23f",k:"#5fa8f5",d:"#5cc67f",c:"#f06a62"}[k];x.strokeStyle=d?"#22b573":s?"#6a3fe0":"#fff";x.lineWidth=d||s?6:4;x.beginPath();if(k==="u"){x.moveTo(0,-34);x.lineTo(38,30);x.lineTo(-38,30);x.closePath()}else if(k==="k")x.rect(-30,-30,60,60);else if(k==="d")x.rect(-39,-22,78,44);else x.arc(0,0,32,0,TAU);x.fill();x.stroke();x.restore();if(S.yard===2&&S.as&&!S.coz[1]&&(k===v.d||i===v.z))isikKutu(x,X-42,18,84,88,t,8)})}});
F3.n7ucu1=r=>{const D=Z.sec(r,[["k","kare",4,"4 eşit kenarı"],["d","dikdörtgen",4,"2 uzun, 2 kısa kenarı"]]),L=karSik_(r,["u","k","d","c"]),z=L.findIndex(k=>k!==D[0]);return FN("A","n114Levha",{L,d:D[0],z},SK("Ali'nin gördüğü levha "+D[1]+" şeklindeydi.",buyuk(D[1])+" kaç kenarlıdır?",bakariz(r,[D[2]+" kenarlı",(D[2]===3?4:3)+" kenarlı","2 kenarlı"]),["Şekli havada parmağınla çiz, kenarlarını say.",D[2]===3?"Üç köşesi olan şeklin kaç kenarı vardır?":"Dört köşesi olan şeklin kaç kenarı vardır?"],D[2]+" kenarlı"),
  TK("Levhanın "+D[3]+" var.","Ali'nin gördüğü levhaya dokun.",D[0],L.filter(k=>k!==D[0]).slice(0,2),["Levhaların kenarlarını say, boylarına bak.","Yanan iki levhadan biri."],buyuk(D[1])),buyuk(D[1])+": "+D[3]+" var")};

}catch(e){console.error("FIN3 parça 1_14.js",e)}
try{/* 1_15.js */
// 15 Nisan finali · otopark (A: Anla→Çöz)
sahne2("n115Oto",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#7d8793");x.fillStyle="#e3f2ea";x.fillRect(0,0,FW,34);const s=5;for(let i=0;i<10;i++){const X=12+(i%s)*68,Y=42+Math.floor(i/s)*82;x.strokeStyle="#fff";x.lineWidth=3;x.strokeRect(X,Y,64,74);if(i<v.d)Z.spr(x,"hr_automobile",X+32,Y+38,50);else if(S.coz[1])Z.yazi(x,i-v.d+1,X+32,Y+38,26,"#ffd85c");if(S.yard===2&&!S.coz[S.as]&&(S.as?i>=v.d:i<v.d))isikKutu(x,X+3,Y+3,58,68,t,6)}etiket(x,"otopark 10 araba alır",180,17,200,27,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.nbag1=r=>{const d=Z.ri(r,6,8),c=10-d;return FN("A","n115Oto",{d},SK("Otoparkta 10 araba yeri var. Bazı yerler dolu.","Kaç araba duruyor?",sayiSik2(r,d,c,[d-1,d+1]),["Üst sıra dolu, orada kaç araba var?","Yanan arabaları say."],d+" araba"),
  SK("Otoparkta "+d+" araba var, 10 araba sığıyor.","Kaç araba daha girebilir?",sayiSik2(r,c,d,[c-1,c+1]),[Z.ek(d,"den")+" 10'a kadar say.","Yanan boş yerleri say."],c+" araba"),d+" + "+c+" = 10")};

}catch(e){console.error("FIN3 parça 1_15.js",e)}
try{/* 1_16.js */
// 16 Nisan finali · simit paylaşımı (C: Çöz→Kontrol et)
sahne2("n116Simit",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,u=S.coz[0]?Z.yum((t-S.coz[0])/30):0;zemin(x,206,"#e8f1fb","#d9b98c",18);const g=Math.min(96,330/v.n);for(let i=0;i<v.n;i++){const X=180+(i-(v.n-1)/2)*g;x.fillStyle="#fff";x.strokeStyle="#c9b38a";x.lineWidth=2;x.beginPath();x.ellipse(X,100,g*.47,34,0,0,TAU);x.fill();x.stroke();[0,1].forEach(j=>ma1Oyun.CIZ.yariR(x,"hr_cookie",X+(j?1:-1)*u*6,92,58,j));if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-g*.46,58,g*.92,78,t,12)}etiket(x,v.n+" kurabiye, herkese yarım",180,176,220,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.nyar1=r=>{const n=Z.ri(r,3,4),c=2*n;return FN("C","n116Simit",{n},SK("Ece "+n+" kurabiyeyi ortadan böldü. Her çocuk yarım kurabiye alacak.","Kaç çocuğa yeter?",sayiSik2(r,c,n,[c-1,c+1]),["Bir kurabiyeden kaç yarım çıkar?","Yanan her kurabiyeden 2 yarım çıkar, 2'şer say."],c+" çocuğa"),
  SK(c+" yarım kurabiye çıktı dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,["Yarımları ikişer birleştirir, "+n+" bütün olur mu bakarız.","Kurabiyenin tadına bakarız.","Yalnız bir kurabiyeyi böleriz."]),["Yarımları geri birleştirsek kaç kurabiye olmalı?","Yanan her kurabiye iki yarımdan oluşuyor."],"Geri birleştiririz"),n+" kurabiye = "+c+" yarım")};

}catch(e){console.error("FIN3 parça 1_16.js",e)}
try{/* 1_17.js */
// 17 Nisan finali · sıranın boyu (B: Planla→Çöz)
sahne2("n117Sira",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fbeed3","#c98d4b",196);x.fillStyle="#e0ad69";x.strokeStyle="#7a4a1c";x.lineWidth=3;x.beginPath();x.roundRect(30,104,300,20,5);x.fill();x.stroke();x.fillStyle="#8a98a8";x.fillRect(48,124,9,72);x.fillRect(303,124,9,72);const g=300/v.n,k=S.coz[0]?v.n:1;for(let i=0;i<k;i++){const X=30+i*g;x.fillStyle=i%2?"#5fa8f5":"#f06a62";x.strokeStyle="#22314d";x.lineWidth=2;x.beginPath();x.roundRect(X+1,72,g-2,30,4);x.fill();x.stroke();if(S.coz[1])Z.yazi(x,i+1,X+g/2,88,20,"#fff");if(S.yard===2&&!S.coz[S.as]&&(S.as||!i))isikKutu(x,X,70,g,34,t,5)}etiket(x,S.coz[0]?"kitaplar uç uca":"sıra ve 1 kitap",180,34,180,30,{cizgi:"#2f74c4",k:2.2})}});
F3.nboy1=r=>{const n=Z.ri(r,4,6);return FN("B","n117Sira",{n},SK("Su, sırasının boyunu kitaplarıyla ölçecek.","Kitapları nasıl dizmeli?",bakariz(r,["Uç uca, boşluk bırakmadan","Aralıklı, seyrek seyrek","Üst üste, tek yere"]),["Arada boşluk kalırsa ölçü doğru olur mu?","Yanan kitabın hemen yanına ne gelmeli?"],"Uç uca, boşluksuz"),
  SK("Aynı boyda kitaplar uç uca dizildi.","Sıra kaç kitap boyunda?",sayiSik2(r,n,n+2,[n-1,n+1]),["Kitapları soldan sağa say.","Yanan kitapların hepsini say."],n+" kitap"),"Sıra "+n+" kitap boyunda")};

}catch(e){console.error("FIN3 parça 1_17.js",e)}
try{/* 1_18.js */
// 18 Nisan finali · pul defteri (B: Planla→Çöz)
sahne2("n118Pul",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e3f2ea","#c98d4b",14);const pul=(X,Y,c)=>{x.fillStyle="#fff";x.strokeStyle="#8a98a8";x.lineWidth=1.6;x.beginPath();x.rect(X-15,Y-18,30,36);x.fill();x.stroke();x.fillStyle=c;x.fillRect(X-11,Y-14,22,28);Z.spr(x,"hr_glowing_star",X,Y,18)};x.fillStyle="#fffef8";x.strokeStyle="#5d3616";x.lineWidth=3;x.beginPath();x.roundRect(12,28,214,130,8);x.fill();x.stroke();for(let i=0;i<v.a;i++)pul(36+(i%5)*41,58+Math.floor(i/5)*50,"#5fa8f5");for(let i=0;i<v.b;i++)pul(262+(i%2)*46,48+Math.floor(i/2)*44,"#f06a62");etiket(x,"defterde "+v.a,118,180,140,28,{cizgi:"#2f74c4",k:2.2});etiket(x,"yeni "+v.b,286,180,100,28,{cizgi:"#b5302b",k:2.2});if(S.yard===2&&!S.coz[S.as]){isikKutu(x,14,30,210,126,t,8);isikKutu(x,240,24,110,136,t,8)}}});
F3.nhik1=r=>{const a=Z.ri(r,7,9),b=Z.ri(r,4,6),c=a+b;return FN("B","n118Pul",{a,b},SK("Dedenin defterinde "+a+" pul var. Bugün "+b+" pul daha aldı.","Bütün pulları hangi işlem bulur?",bakariz(r,[a+" + "+b,a+" − "+b,b+" + "+b]),["Pullar çoğaldı mı, azaldı mı?","Yanan iki yeri birleştir."],a+" + "+b),
  SK("Defterdeki "+a+" pula "+b+" pul eklendi.","Dedenin kaç pulu oldu?",sayiSik2(r,c,a,[c-1,c+1]),[Z.ek(a,"den")+" başla, "+b+" tane say.","Yanan pulların hepsini say."],c+" pul"),a+" + "+b+" = "+c)};

}catch(e){console.error("FIN3 parça 1_18.js",e)}
try{/* 1_19.js */
// 19 Nisan finali · bowling lobutları (C: Çöz→Kontrol et)
sahne2("n119Bowling",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8dcff","#e0ad69",96);x.strokeStyle="rgba(120,70,20,.35)";x.lineWidth=2;for(let i=0;i<8;i++){x.beginPath();x.moveTo(i*52,96);x.lineTo(i*52-30,206);x.stroke()}const lb=(X,Y,s)=>{x.save();x.translate(X,Y);x.fillStyle="#fff";x.strokeStyle="#8a98a8";x.lineWidth=2;x.beginPath();x.moveTo(-6*s,22*s);x.quadraticCurveTo(-15*s,2*s,-6*s,-10*s);x.quadraticCurveTo(-10*s,-26*s,0,-28*s);x.quadraticCurveTo(10*s,-26*s,6*s,-10*s);x.quadraticCurveTo(15*s,2*s,6*s,22*s);x.closePath();x.fill();x.stroke();x.fillStyle="#d9483b";x.fillRect(-6*s,-13*s,12*s,4*s);x.restore()};for(let i=0;i<v.a;i++)lb(34+i*Math.min(38,300/v.a),104,1.25);if(S.coz[0])for(let i=0;i<10-v.a;i++){x.save();x.translate(56+(i%4)*52,142+Math.floor(i/4)*26);x.rotate(1.45);lb(0,0,.72);x.restore()}x.fillStyle="#2f74c4";x.beginPath();x.arc(306,164,24,0,TAU);x.fill();x.fillStyle="#fff";[[300,156],[311,155],[306,166]].forEach(q=>{x.beginPath();x.arc(q[0],q[1],3.2,0,TAU);x.fill()});etiket(x,"10 lobut vardı",92,28,150,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});etiket(x,"ayakta "+v.a,268,38,130,30,{cizgi:"#2f74c4",k:2.4});if(S.yard===2&&!S.coz[S.as]){isikKutu(x,14,66,Math.min(38,300/v.a)*v.a+4,74,t,10);isikKutu(x,14,11,156,34,t,8)}}});
F3.n5esl1=r=>{const a=[3,6,4,7][(window.__fy||0)%4],c=10-a;return FN("C","n119Bowling",{a},SK("Can topu yuvarladı. 10 lobuttan "+a+" tanesi ayakta kaldı.","Kaç lobut devrildi?",sayiSik2(r,c,a,[c-1,c+1]),[Z.ek(a,"den")+" 10'a kadar say.","Yanan ayaktaki lobutları 10'dan düş."],c+" lobut"),
  SK("Devrilen "+c+", ayakta "+a+" lobut.","Doğru mu diye nasıl bakarız?",bakariz(r,["İkisini toplarız, 10 eder mi?","Yalnız ayaktakileri sayarız.","Topun rengine bakarız."]),["Oyunun başında kaç lobut vardı?","Yanan iki yazıyı karşılaştır."],"İkisini toplarız"),a+" + "+c+" = 10")};

}catch(e){console.error("FIN3 parça 1_19.js",e)}
try{/* 1_20.js */
// 20 Nisan finali · asansör düğmeleri (A: Anla→Çöz)
sahne2("n120Dugme",{H:206,kutu:()=>[7,8,5,6,3,4,1,2].map((k,i)=>[k,i%2?196:96,8+Math.floor(i/2)*48,68,42]),ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#b9b09c",202);x.fillStyle="#c3ccd6";x.strokeStyle="#5d6b78";x.lineWidth=3;x.beginPath();x.roundRect(74,2,212,200,12);x.fill();x.stroke();[7,8,5,6,3,4,1,2].forEach((k,i)=>{const X=(i%2?230:130),Y=29+Math.floor(i/2)*48,yz=k===1||k===5||(S.coz[0]&&k===v.a)||(S.coz[1]&&k===v.b),d=S.coz[1]&&k===v.b,m=S.coz[0]&&k===v.a,s=S.vur===k&&!S.coz[S.as];x.fillStyle=d?"#c9f0d2":m?"#ffe9a8":"#fff";x.strokeStyle=d?"#22b573":s?"#6a3fe0":"#8a98a8";x.lineWidth=d||s?4.4:2.4;x.beginPath();x.arc(X,Y,20,0,TAU);x.fill();x.stroke();if(yz)Z.yazi(x,k,X,Y+1,21,"#14264d");if(S.yard===2&&!S.coz[S.as]&&(S.as?k<=v.b&&k>=v.a:k===5||k===v.a||(k<Math.max(5,v.a)&&k>Math.min(5,v.a))))isikKutu(x,X-22,Y-22,44,44,t,22)});Z.spr(x,"hr_cat",36,150,50);if(S.coz[0])etiket(x,"şimdi "+v.a,38,96,68,26,{zemin:"#ffe9a8",cizgi:"#c99700"})}});
F3.n5dog1=r=>{const a=Z.sec(r,[3,4,6]),k=Z.ri(r,1,2),b=a+k===5?6:a+k,q=b-a;return FN("A","n120Dugme",{a,b},TK("Asansörde yalnız 1 ve 5 yazıyor. En altta solda 1, yanında 2 var.",Z.ek(a,"in")+" düğmesine dokun.",a,[a+1,a-1],["5'ten başla, "+(a<5?"geriye":"ileriye")+" say.","Yanan düğmelerden biri."],a+". düğme"),
  TK("Kedi "+a+". katta. "+q+" kat yukarı çıkacak.","Hangi düğmeye basmalı? Dokun.",b,[b+1>8?b-1:b+1,a],[Z.ek(a,"den")+" sonra "+q+" düğme ilerle.",""+"İlk yanan düğme "+a+". Ondan sonrakileri say."],b+". düğme"),a+" + "+q+" = "+b)};

}catch(e){console.error("FIN3 parça 1_20.js",e)}
try{/* 1_21.js */
// 21 Nisan finali · otobüse binenler (A: Anla→Çöz)
sahne2("n121Bus",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e3f2ea","#7d8793",160);x.strokeStyle="#fff";x.lineWidth=3;x.setLineDash([14,10]);x.beginPath();x.moveTo(0,184);x.lineTo(360,184);x.stroke();x.setLineDash([]);[[96,v.a,"duraktan önce"],[264,v.b,"duraktan sonra"]].forEach((q,i)=>{Z.spr(x,"hr_bus",q[0],114,112);etiket(x,q[1]+" yolcu",q[0],50,108,32,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.6,px:19});etiket(x,q[2],q[0],16,150,26,{cizgi:"#2f74c4"});if(S.yard===2&&!S.coz[S.as])isikKutu(x,q[0]-57,32,114,36,t,8)});ma1Oyun.CIZ.okCiz(x,164,114,196,114,"#e8590c",5)}});
F3.tnis1kayip=r=>{const a=Z.ri(r,6,8),k=Z.ri(r,4,6),b=a+k;return FN("A","n121Bus",{a,b},SK("Otobüste "+a+" yolcu vardı. Durakta yeni yolcular bindi, "+b+" oldu.","Bizden ne isteniyor?",bakariz(r,["Durakta binenlerin sayısı","Otobüsün gideceği yer","Otobüsteki bütün yolcular"]),["Önceki ve sonraki sayı yazıyor. Eksik olan ne?","Yanan iki sayı neden farklı?"],"Durakta binenler"),
  SK("Yolcular "+Z.ek(a,"den")+" "+Z.ek(b,"e")+" çıktı.","Durakta kaç kişi bindi?",sayiSik2(r,k,a,[k-1,k+1]),[Z.ek(a,"den")+" "+Z.ek(b,"e")+" kadar say.","Yanan iki sayının farkını bul."],k+" kişi"),a+" + "+k+" = "+b)};

}catch(e){console.error("FIN3 parça 1_21.js",e)}
try{/* 1_22.js */
// 22 Nisan finali · uçan balonlar (B: Planla→Çöz)
sahne2("n122Balon",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#d8ecfb","#7fb552",184);for(let i=0;i<v.a;i++){const u=i>=v.a-v.b&&S.coz[1],X=34+(i%7)*49,Y=54+Math.floor(i/7)*64;x.save();if(u)x.globalAlpha=.28;Z.spr(x,"hr_balloon",X,Y-(u?8:0),44);x.restore();if(S.yard===2&&!S.coz[S.as]&&(S.as===0||i<v.a-v.b))isikKutu(x,X-22,Y-26,44,54,t,8)}etiket(x,v.a+" balon, "+v.b+" tanesi uçtu",180,188,250,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.ncik1=r=>{const a=Z.ri(r,11,14),b=Z.ri(r,3,5),c=a-b;return FN("B","n122Balon",{a,b},SK("Defne'nin "+a+" balonu vardı. "+b+" tanesinin ipi çözüldü, uçtu.","Kalan balonları hangi işlem bulur?",bakariz(r,[a+" − "+b,a+" + "+b,b+" + "+b]),["Uçunca balonlar çoğaldı mı, azaldı mı?",a+" balondan "+b+" tane gidiyor."],a+" − "+b),
  SK(a+" balondan "+b+" tanesi uçtu.","Defne'nin kaç balonu kaldı?",sayiSik2(r,c,b,[c-1,c+1]),[Z.ek(a,"den")+" geriye "+b+" tane say.","Yanan balonları say."],c+" balon"),a+" − "+b+" = "+c)};

}catch(e){console.error("FIN3 parça 1_22.js",e)}
try{/* 1_23.js */
// 23 Nisan finali · bayram gösterisi (C: Çöz→Kontrol et)
sahne2("n123Bayram",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#bfe3f7","#d9b98c",112);x.strokeStyle="#8a98a8";x.lineWidth=4;x.beginPath();x.moveTo(22,6);x.lineTo(22,112);x.stroke();ma1Oyun.CIZ.bayrak(x,24,8,40);for(let i=0;i<v.a+v.b;i++){const k=i>=v.a,j=k?i-v.a:i,X=(k?226:34)+(j%4)*(k?38:44),Y=100+Math.floor(j/4)*46;Z.spr(x,"child",X,Y,38);if(S.coz[1])Z.spr(x,"hr_balloon",X+12,Y-26,22)}etiket(x,v.a+" çocuk şarkıda",96,186,166,28,{cizgi:"#2f74c4",k:2.2});etiket(x,v.b+" çocuk dansta",270,186,160,28,{cizgi:"#b5302b",k:2.2});if(S.yard===2&&!S.coz[S.as]){isikKutu(x,14,74,176,94,t,8);isikKutu(x,206,74,148,94,t,8)}}});
F3.tnis1hata=r=>{const D=Z.sec(r,[[5,3],[6,3],[6,4],[5,4],[7,3],[4,3]]),a=D[0],b=D[1],c=a+b;return FN("C","n123Bayram",{a,b},SK("23 Nisan gösterisinde "+a+" çocuk şarkı söylüyor, "+b+" çocuk dans ediyor.","Gösteride kaç çocuk var?",sayiSik2(r,c,a,[c-1,c+1].filter(n=>n<=11)),["İki grubu birlikte say.",Z.ek(a,"den")+" başla, "+b+" tane daha say."],c+" çocuk"),
  SK("Gösteride "+c+" çocuk var dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,["Bütün çocukları baştan sayarız.","Yalnız dans edenleri sayarız.","Balonların rengine bakarız."]),["Sayıma kimler girmeli?","Yanan iki grubu da say."],"Baştan sayarız"),a+" + "+b+" = "+c+" çocuk")};

}catch(e){console.error("FIN3 parça 1_23.js",e)}
try{/* 1_24.js */
// 24 Nisan finali · iki el (A: Anla→Çöz)
sahne2("n124Eldiven",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fde8ee","#d9b98c",160);[0,1].forEach(k=>{const X0=18+k*168;x.fillStyle="#fffef8";x.strokeStyle="#b5305a";x.lineWidth=3;x.beginPath();x.roundRect(X0,34,156,118,12);x.fill();x.stroke();const g=k===0||S.coz[0];if(g)for(let i=0;i<v.a;i++)Z.spr(x,"hr_strawberry",X0+26+(i%4)*35,58+Math.floor(i/4)*35,30);else Z.yazi(x,"aynısı",X0+78,94,24,"#6a3fe0");if(S.yard===2&&!S.coz[S.as]&&(S.as||!k))isikKutu(x,X0+3,37,150,112,t,8)});etiket(x,"iki tabak eşit",180,178,170,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.nikiz1=r=>{const a=Z.ri(r,5,9),c=2*a;return FN("A","n124Eldiven",{a},SK("Anne iki tabağa eşit sayıda çilek koydu.","İkinci tabakta kaç çilek var?",sayiSik2(r,a,a+2,[a-1,a+1]),["İlk tabaktaki çilekleri say.","Tabaklar eşit. Yanan tabağı say."],a+" çilek"),
  SK("Her tabakta "+a+" çilek var.","İki tabakta toplam kaç çilek var?",sayiSik2(r,c,a+2,[c-1,c+1,c-2]),[a+" ile "+Z.ek(a,"i")+" topla.",Z.ek(a,"den")+" başla, "+a+" tane daha say."],c+" çilek"),a+" + "+a+" = "+c)};

}catch(e){console.error("FIN3 parça 1_24.js",e)}
try{/* 1_25.js */
// 25 Nisan finali · düğmeler (B: Planla→Çöz)
sahne2("n125Dugme",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#d9b98c",20);const C=["#e0553f","#2f74c4","#ffb020","#3f8f4a"];for(let i=0;i<v.n;i++){const d=S.coz[0],X=d?48+(i%5)*44+(Math.floor(i/10))*0:36+((i*7)%18%6)*56+((i*13)%5)*4,Y=d?40+Math.floor(i/5)*32:44+Math.floor((i*7)%18/6)*50+((i*11)%4)*6;x.fillStyle=C[Math.floor(i/5)%4];x.strokeStyle="rgba(0,0,0,.45)";x.lineWidth=2;x.beginPath();x.arc(X,Y,14,0,7);x.fill();x.stroke();x.fillStyle="#fff";[[-4,-4],[4,-4],[-4,4],[4,4]].forEach(q=>{x.beginPath();x.arc(X+q[0],Y+q[1],2,0,7);x.fill()});if(d&&i%5===4&&S.coz[1])etiket(x,String(i+1),286,Y,52,28,{zemin:"#d8f3df",cizgi:"#22b573",k:2.2})}if(S.yard===2&&!S.coz[S.as])isikKutu(x,28,26,S.as?220:300,S.as?Math.ceil(v.n/5)*38:140,t,8);etiket(x,S.coz[0]?"5'erli sıralar":"dağınık düğmeler",S.coz[0]?290:180,S.coz[0]?178:191,S.coz[0]?130:180,26,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.nsay1=r=>{const n=Z.sec(r,[13,14,15+1,17]);return FN("B","n125Dugme",{n},SK("Terzinin kutusundan düğmeler döküldü.","Düğmeleri kolayca nasıl sayarız?",bakariz(r,["5'erli sıralara dizip sayarız.","Gözümüzü kapatıp söyleriz.","Yalnız kırmızıları sayarız."]),["Dağınık şeyler nasıl kolay sayılır?","Yanan düğmeler dizilirse saymak kolaylaşır mı?"],"5'erli dizeriz"),
  SK("Düğmeleri 5'erli sıralara dizdik.","Kaç düğme var?",sayiSik2(r,n,n>14?n-5:n+5,[n-1,n+1].filter(k=>k<=24)),["Dolu sıraları 5, 10 diye say.","Dolu sıraları say, en alttaki artanları ekle."],n+" düğme"),Math.floor(n/5)+" sıra 5'er, "+n%5+" tek = "+n)};

}catch(e){console.error("FIN3 parça 1_25.js",e)}
try{/* 1_26.js */
// 26 Nisan finali · kapı numaraları (A: Anla→Çöz)
sahne2("n126Kapi",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#d8ecfb","#a9a9a9",174);for(let i=0;i<5;i++){const X=38+i*71,R=["#f6c9a0","#bfe3c4","#f7c6d2","#c9d8f7","#ffe08a"][i];x.fillStyle=R;x.strokeStyle="#5d3616";x.lineWidth=2.4;x.beginPath();x.rect(X-29,72,58,102);x.fill();x.stroke();x.fillStyle="#b5402b";x.beginPath();x.moveTo(X-34,74);x.lineTo(X,36);x.lineTo(X+34,74);x.closePath();x.fill();x.stroke();x.fillStyle="#7a4a1c";x.beginPath();x.rect(X-12,130,24,44);x.fill();x.stroke();const s=i<4||S.coz[1];etiket(x,s?String(v.b+2*i):"?",X,102,46,32,{zemin:i===4&&S.coz[1]?"#d8f3df":"#fff",cizgi:i===4?"#5b3fd6":"#2f74c4",k:2.4});if(S.yard===2&&!S.coz[S.as]&&(S.as?i>2:i<2))isikKutu(x,X-27,82,54,40,t,7)}}});
F3.nort1=r=>{const b=Z.ri(r,3,9),c=b+8;return FN("A","n126Kapi",{b},SK("Postacı sokaktan geçiyor. Kapılar "+[0,1,2,3].map(i=>b+2*i).join(", ")+" diye gidiyor.","Kapı numaraları kaçar artıyor?",sayiSik2(r,2,1,[3,4]),["Yan yana iki kapıya bak.",Z.ek(b,"den")+" "+Z.ek(b+2,"e")+" kaç arttı?"],"2'şer"),
  SK("Numaralar 2'şer artıyor. Dördüncü kapıda "+(b+6)+" yazıyor.","Sıradaki kapının numarası kaç?",sayiSik2(r,c,b+7,[c+1,c+2]),["Son numaraya 2 ekle.",(b+6)+" + 2 kaç eder?"],c+" numara"),(b+6)+" + 2 = "+c)};

}catch(e){console.error("FIN3 parça 1_26.js",e)}
try{/* 1_27.js */
// 27 Nisan finali · servis koltukları (C: Çöz→Kontrol et)
sahne2("n127Servis",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#d8ecfb","#8d959c",166);x.fillStyle="#ffd23f";x.strokeStyle="#5d3616";x.lineWidth=3;x.beginPath();x.roundRect(12,30,336,122,16);x.fill();x.stroke();[70,290].forEach(X=>{x.fillStyle="#22314d";x.beginPath();x.arc(X,154,17,0,7);x.fill();x.fillStyle="#c9d2da";x.beginPath();x.arc(X,154,7,0,7);x.fill()});for(let i=0;i<v.a+v.b;i++){const k=i>=v.a,X=34+(i%10)*32.4,Y=62+Math.floor(i/10)*48;x.fillStyle=k?"#bfe3c4":"#cfe9f8";x.strokeStyle="#5d3616";x.lineWidth=1.6;x.beginPath();x.roundRect(X-14.5,Y-20,29,40,6);x.fill();x.stroke();if(!k||S.coz[0])Z.spr(x,"child",X,Y,27);if(S.yard===2&&!S.coz[S.as]&&(S.as||k))isikKutu(x,X-15.5,Y-21,31,42,t,6)}etiket(x,v.a+" vardı, "+v.b+" bindi",180,186,220,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.nonla1=r=>{const a=Z.ri(r,8,9),b=Z.ri(r,4,6),c=a+b;return FN("C","n127Servis",{a,b},SK("Serviste "+a+" çocuk vardı. İkinci durakta "+b+" çocuk bindi.","Serviste kaç çocuk oldu?",sayiSik2(r,c,a,[c-1,c+1]),["Önce 10'a tamamla, sonra artanı ekle.",a+" ile "+(10-a)+", 10 eder. Yeşil koltuklardan kaç kaldı?"],c+" çocuk"),
  SK("Serviste "+c+" çocuk var dedik.","Hangi işlemle kontrol ederiz?",bakariz(r,[c+" − "+b+" = "+a,a+" + "+a+" = "+2*a,a+" − "+b+" = "+(a-b)]),["Son binenler inse kaç çocuk kalır?","Toplamdan "+Z.ek(b,"i")+" çıkar, başa dönelim."],c+" − "+b+" = "+a),a+" + "+b+" = "+c+" çocuk")};

}catch(e){console.error("FIN3 parça 1_27.js",e)}
try{/* 1_28.js */
// 28 Nisan finali · okul kantini (A: Anla→Çöz)
sahne2("n128Kantin",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e3f2ea","#c98d4b",140);[["hr_sandwich",v.a,96],["hr_beverage_box",v.b,264]].forEach((q,i)=>{Z.spr(x,q[0],q[2],70,76);etiket(x,q[1]+" lira",q[2],128,96,32,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.6,px:19});if(S.yard===2&&!S.coz[S.as])isikKutu(x,q[2]-51,110,102,36,t,9)});Z.yazi(x,"+",180,74,34,"#14264d");if(S.coz[1]){ma1Oyun.CIZ.para(x,10,110,178,62);ma1Oyun.CIZ.para(x,10,182,178,62)}if(S.coz[1])etiket(x,"tam 20 lira",296,178,110,30,{zemin:"#d8f3df",cizgi:"#22b573",k:2.6})}});
F3.n6par1=r=>{const a=Z.ri(r,11,13),b=20-a,c=20;return FN("A","n128Kantin",{a,b},SK("Kerem kantinden bir tost, bir meyve suyu alacak.","Hangisi daha ucuz?",bakariz(r,["Meyve suyu","Tost","İkisi aynı"]),["Etiketlerdeki sayılara bak.",a+" mi küçük, "+b+" mi?"],"Meyve suyu"),
  SK("Tost "+a+" lira, meyve suyu "+b+" lira.","Kerem ikisine kaç lira öder?",sayiSik2(r,c,a-b,[c-1,c-2]),["İki fiyatı topla.",Z.ek(a,"den")+" başla, "+b+" tane say."],c+" lira"),a+" + "+b+" = 20 lira")};

}catch(e){console.error("FIN3 parça 1_28.js",e)}
try{/* 1_29.js */
// 29 Nisan finali · renkli kalemler (B: Planla→Çöz)
sahne2("n129Kalem",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fbeed3","#c98d4b",26);x.fillStyle="#2f74c4";x.strokeStyle="#1d4d86";x.lineWidth=3;x.beginPath();x.roundRect(14,46,176,112,10);x.fill();x.stroke();const kl=(X,Y,i)=>Z.spr(x,"hr_crayon",X,Y,38);for(let i=0;i<10;i++)kl(36+(i%5)*33,76+Math.floor(i/5)*50,i);for(let i=0;i<v.o;i++)kl(222+(i%4)*36,76+Math.floor(i/4)*50,i);etiket(x,"dolu kutu: 10",102,182,150,28,{cizgi:"#2f74c4",k:2.2});etiket(x,"tek kalemler",276,182,140,28,{cizgi:"#b5302b",k:2.2});if(S.yard===2&&!S.coz[S.as]){isikKutu(x,16,48,172,108,t,8);isikKutu(x,202,54,146,100,t,8)}}});
F3.n7tas1=r=>{const o=Z.ri(r,3,8),c=10+o;return FN("B","n129Kalem",{o},SK("Bir boya kutusunda 10 kalem var, dışarıda da tek kalemler duruyor.","Kalemleri en kolay nasıl sayarız?",bakariz(r,["10'dan başlar, tek kalemleri ekleriz.","Yalnız kutuyu sayarız.","Kalemleri boylarına göre dizeriz."]),["Kutuda kaç kalem olduğunu biliyoruz.","10'u saymadan üstüne ekleyebilir miyiz?"],"10'un üstüne ekleriz"),
  SK("10'dan başlayıp tek kalemleri ekleyeceğiz.","Kaç kalem var?",sayiSik2(r,c,o,[c-1,c+1]),["Tek kalemleri say.","10, 11, 12 diye tek kalemlerle devam et."],c+" kalem"),"1 onluk "+o+" birlik = "+c)};

}catch(e){console.error("FIN3 parça 1_29.js",e)}
try{/* 1_30.js */
// 30 Nisan finali · kavanoz (C: Çöz→Kontrol et)
sahne2("n130Kavanoz",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8dcff","#c98d4b",164);const dz=S.coz[1];x.fillStyle="rgba(230,245,252,.95)";x.strokeStyle="#4d8a94";x.lineWidth=3;x.beginPath();x.roundRect(dz?20:96,34,dz?320:168,138,18);x.fill();x.stroke();if(!dz){x.fillStyle="#d9483b";x.beginPath();x.roundRect(106,20,148,18,5);x.fill();x.stroke()}for(let i=0;i<v.n;i++){let X,Y;if(dz){X=44+(i%10)*30.4;Y=72+Math.floor(i/10)*54}else{X=118+((i*3)%5)*31+((i*7)%4)*2;Y=60+Math.floor(i/5)*28}Z.spr(x,"hr_candy",X,Y,28)}if(S.yard===2&&!S.coz[S.as])isikKutu(x,100,44,160,60,t,8);etiket(x,dz?v.n+" şeker":"kaç şeker var?",180,188,170,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.n7yag1=r=>{const n=Z.sec(r,[12,13,17]),h=n<15?10:20;return FN("C","n130Kavanoz",{n},SK("Doruk kavanozdaki şekerlerin sayısını tahmin ediyor.","Kavanozda yaklaşık kaç şeker var?",bakariz(r,["yaklaşık 10","yaklaşık 20","yaklaşık 50"].sort((a,b)=>(b==="yaklaşık "+h)-(a==="yaklaşık "+h))),["Bir sırada 5 şeker var, sıralara bak.","Yanan iki sırada 10 şeker var."],"yaklaşık "+h),
  SK("Doruk yaklaşık "+h+" şeker var dedi.","Tahmini iyi mi, nasıl anlar?",bakariz(r,["Şekerleri 10'arlı dizip sayar.","Kavanozu sallar.","Kavanozun kapağına bakar."]),["Tahminden sonra gerçek sayıyı öğrenmek gerekir.","Hangisi şekerlerin sayısını gösterir?"],"10'arlı dizip sayar"),n+" şeker, "+Z.ek(h,"e")+" yakın")};

}catch(e){console.error("FIN3 parça 1_30.js",e)}
try{/* 2_1.js */
// 1 Nisan finali · spor kursu (A: Anla→Çöz)
sahne2("n21Kurs",{H:206,kutu(S){return S.v.L.map((h,i)=>[h,6+i*118,42,112,120])},ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fbeed3","#c98d4b",196);etiket(x,S.coz[1]?"kurs "+v.h+".00'"+Z.ek(v.h,"de").split("'")[1]:"kursa "+v.k+" saat var",180,22,210,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});v.L.forEach((h,i)=>{const X=62+i*118;ma1Oyun.CIZ.saat(x,X,102,50,h,0);const d=(S.coz[0]&&h===v.a)||(S.coz[1]&&h===v.h),s=S.vur===h&&!S.coz[S.as];if(d||s){x.strokeStyle=d?"#22b573":"#6a3fe0";x.lineWidth=5;x.beginPath();x.arc(X,102,57,0,TAU);x.stroke()}if(d)etiket(x,h===v.a?"şimdi":"kurs",X,178,70,26,{zemin:"#d8f3df",cizgi:"#2f9152"});if(S.yard===2&&!S.coz[S.as]&&(h===(S.as?v.h:v.a)||h===v.z))isikKutu(x,X-56,46,112,112,t,56)})}});
F3.tnis2saat=r=>{const a=Z.ri(r,2,7),k=Z.ri(r,2,3),h=a+k,z=a+1===h?a-1:a+1,L=karSik_(r,[a,h,z]);return FN("A","n21Kurs",{a,k,h,z,L},TK("Saat şimdi "+a+".00. Spor kursuna "+k+" saat var.","Şimdiki saati gösteren saate dokun.",a,[h,z],["Kısa ibre "+Z.ek(a,"i")+" göstermeli. Uzun ibre nerede?","Yanan iki saatten biri."],a+".00"),
  TK("Kurs "+k+" saat sonra başlıyor.","Kursun başladığı saate dokun.",h,[z,a],["Kısa ibreyi "+k+" sayı ilerlet.","Yanan iki saatten biri."],h+".00"),"Kurs "+h+".00'"+Z.ek(h,"de").split("'")[1]+" başlar")};

}catch(e){console.error("FIN3 parça 2_1.js",e)}
try{/* 2_2.js */
// 2 Nisan finali · otobüs seferleri (B: Planla→Çöz)
sahne2("n22Sefer",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e3f2ea","#b9b09c",176);Z.spr(x,"hr_bus_stop",42,140,70);x.fillStyle="#22314d";x.beginPath();x.roundRect(82,10,270,160,10);x.fill();Z.yazi(x,"otobüs saatleri",217,30,18.5,"#ffe48a");v.L.forEach((q,i)=>{const Y=62+i*38,d=S.coz[1]&&i===v.d;x.fillStyle=d?"#2f9152":"#33507a";x.beginPath();x.roundRect(92,Y-16,250,32,6);x.fill();Z.spr(x,"hr_minibus",116,Y,30);Z.yazi(x,q,220,Y+1,23,"#fff");if(S.yard===2&&!S.coz[S.as]&&(!S.as||i===v.d||i===v.z))isikKutu(x,90,Y-18,254,36,t,8)});etiket(x,"Su durakta: "+v.s,180,190,200,28,{zemin:"#ffd85c",cizgi:"#c99700",k:2.2})}});
F3.tnis2gun=r=>{const h=Z.ri(r,8,10),L=[h+".00",(h+1)+".00",(h+1)+".30"],s=h+".30",d=1,z=0;return FN("B","n22Sefer",{L,s,d,z},SK("Su saat "+s+"'da durağa geldi. Bineceği ilk otobüsü arıyor.","Hangi otobüslere bakmalı?",bakariz(r,["Durağa geldikten sonra gelenlere","Durağa gelmeden önce gidenlere","En son gelen otobüse"]),["Giden otobüse binilir mi?","Tablodaki saatleri "+s+" ile karşılaştır."],"Sonra gelenlere"),
  SK("Su durağa "+s+"'da geldi.","İlk binebileceği otobüs kaçta?",bakariz(r,[L[1],L[0],L[2]]),[s+"'dan sonra ilk gelen saat hangisi?","Yanan iki saatten biri geçmiş."],L[1]),s+"'dan sonra ilk otobüs "+L[1])};

}catch(e){console.error("FIN3 parça 2_2.js",e)}
try{/* 2_3.js */
// 3 Nisan finali · resim kursu (A: Anla→Çöz)
const GNF=["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"],GNU=["pazartesi","salı","çarşamba","perşembe","cuma","cumartesi","pazar"];
sahne2("n23Resim",{H:206,kutu:()=>GNF.map((g,i)=>[i,5+i*50.4,62,48,100]),ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fdeef3","#d9b98c",194);Z.spr(x,"hr_artist_palette",40,32,44);etiket(x,"kurs haftada 2 gün",214,32,190,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});GNF.forEach((g,i)=>{const X=29+i*50.4,s=S.vur===i&&!S.coz[S.as],d=(S.coz[0]&&i===v.a)||(S.coz[1]&&i===v.b);x.fillStyle=d?"#d8f3df":"#fffef8";x.strokeStyle=d?"#22b573":s?"#6a3fe0":"#c9b38a";x.lineWidth=d||s?4:2;x.beginPath();x.roundRect(X-22,64,44,94,8);x.fill();x.stroke();Z.yazi(x,g,X,86,17.6,i>4?"#c2410c":"#14264d");if(d)Z.spr(x,"hr_paintbrush",X,126,32);if(S.yard===2&&!S.coz[S.as]&&(S.as?i>v.a&&i<=v.b:Math.abs(i-v.a)<2))isikKutu(x,X-20,68,40,86,t,7)})}});
F3.tnis2takvim=r=>{const a=Z.ri(r,1,3),k=Z.ri(r,2,3),b=a+k;return FN("A","n23Resim",{a,b},TK("Ece'nin ilk resim kursu "+GNU[a]+" günü.","İlk kurs gününe dokun.",a,[a+1,a-1],["Kısaltmaların baş harflerine bak.","Yanan günlerden biri "+GNU[a]+"."],buyuk(GNU[a])),
  TK("İkinci kurs, ilk kurstan "+k+" gün sonra.","İkinci kurs gününe dokun.",b,[b-1,b+1>6?0:b+1],["İlk kurs gününü sayma, ertesi günden başla.","Yanan günleri say."],buyuk(GNU[b])),buyuk(GNU[a])+" ve "+GNU[b])};

}catch(e){console.error("FIN3 parça 2_3.js",e)}
try{/* 2_4.js */
// 4 Nisan finali · iki takımın puanı (C: Çöz→Kontrol et)
sahne2("n24Puan",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e3f2ea","#a5d46e",176);x.fillStyle="#22314d";x.beginPath();x.roundRect(20,14,320,142,12);x.fill();[["Mavi",v.a,100,"#5fa8f5"],["Kırmızı",v.b,260,"#f06a62"]].forEach((q,i)=>{x.fillStyle=q[3];x.beginPath();x.roundRect(q[2]-66,26,132,34,8);x.fill();Z.yazi(x,q[0],q[2],44,20,"#fff");Z.yazi(x,q[1],q[2],106,56,S.coz[0]&&q[0]===v.k?"#9ff0b0":"#ffe48a");if(S.yard===2&&!S.coz[S.as])isikKutu(x,q[2]-(S.as?38:38),76,S.as?38:76,60,t,8)});Z.spr(x,"hr_trophy",180,172,48)}});
F3.nkiy2=r=>{const o=Z.ri(r,4,8),p=Z.ri(r,2,3),q=Z.ri(r,6,9),s=r()<.5,b1=o*10+p,b2=(o-1)*10+q,a=s?b1:b2,b=s?b2:b1,k=a>b?"Mavi":"Kırmızı",z=a>b?"Kırmızı":"Mavi";return FN("C","n24Puan",{a,b,k},SK("Bilgi yarışması bitti. Puanlar tahtada.","Hangi takımın puanı daha büyük?",bakariz(r,[k,z,"İkisi eşit"]),["Sayıların onluk basamağına bak.","Yanan iki sayıyı oku."],k),
  SK(k+" takım kazandı dedik.","Doğru mu diye önce neye bakarız?",bakariz(r,["Onlukları karşılaştırırız.","Yalnız birlikleri karşılaştırırız.","Rakamları toplarız."]),["İki basamaklı sayıda hangi basamak daha değerli?","Yanan rakamları karşılaştır."],"Onluklara"),b1+" büyük, "+b2+" küçük")};

}catch(e){console.error("FIN3 parça 2_4.js",e)}
try{/* 2_5.js */
// 5 Nisan finali · fidanların boyu (B: Planla→Çöz)
sahne2("n25Fidan",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;ma1Oyun.CIZ.cayir(x,360,206,"cayir",{ufuk:50,tb:14});v.L.forEach((q,i)=>{const X=64+i*116,h=44+(q[1]-20)*1.15;ma1Oyun.CIZ.sprG(x,"hr_evergreen_tree",X,166,Math.min(134,h),{yon:"h"});etiket(x,q[1]+" cm",X,184,82,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});etiket(x,q[0],X,18,64,26,{cizgi:"#2f74c4",k:2});if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-43,168,86,32,t,8)})}});
F3.nsrl2=r=>{const o=Z.ri(r,3,6),A=[o*10+Z.ri(r,1,4),o*10+Z.ri(r,6,9),(o+2)*10+Z.ri(r,0,5)],N=["Ada","Can","Ece"],L=karSik_(r,A).map((v,i)=>[N[i],v]),s=L.slice().sort((a,b)=>a[1]-b[1]),y=q=>q.map(z=>z[0]).join(", ");return FN("B","n25Fidan",{L},SK("Üç çocuk fidanlarını kısadan uzuna sıralayacak.","Önce neye bakmalılar?",bakariz(r,["Onluk basamaklarına","Yalnız birlik basamaklarına","Fidanların rengine"]),["Boyu anlatan sayılar etiketlerde.","Yanan sayıların önce hangi rakamı karşılaştırılır?"],"Onluk basamaklarına"),
  SK("İki fidanın onluğu aynı, birliklerine bakacağız.","Kısadan uzuna sıra hangisi?",bakariz(r,[y(s),y([s[1],s[0],s[2]]),y([s[2],s[1],s[0]])]),["En kısa fidan kimin?","Yanan sayıları küçükten büyüğe oku."],y(s)),s.map(q=>q[1]).join(", ")+" cm")};

}catch(e){console.error("FIN3 parça 2_5.js",e)}
try{/* 2_6.js */
// 6 Nisan finali · okuldan eve (A: Anla→Çöz)
sahne2("n26Eve",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;ma1Oyun.CIZ.cayir(x,360,206,"cayir",{ufuk:30,tb:10});const cz=(P,c)=>{x.strokeStyle=c;x.lineWidth=11;x.lineJoin="round";x.lineCap="round";x.beginPath();P.forEach((p,i)=>x[i?"lineTo":"moveTo"](p[0],p[1]));x.stroke();x.strokeStyle="rgba(255,255,255,.7)";x.lineWidth=2;x.setLineDash([7,6]);x.stroke();x.setLineDash([])};cz([[52,104],[180,44],[308,104]],"#c99a62");cz([[52,116],[308,150]],"#9a8f80");Z.spr(x,"hr_school",42,104,66);Z.spr(x,"hr_house",320,110,62);Z.spr(x,"hr_playground_slide",180,38,46);[[v.a,108,62],[v.b,252,62],[v.c,178,150]].forEach((q,i)=>etiket(x,q[0]+" m",q[1],q[2],64,28,{zemin:i<2?"#fff3c4":"#d7ebff",cizgi:i<2?"#e08a00":"#2f74c4",k:2.4}));if(S.coz[0])etiket(x,"park yolu "+(v.a+v.b)+" m",180,92,160,26,{zemin:"#ffd85c",cizgi:"#c99700"});if(S.yard===2&&!S.coz[S.as]){isikKutu(x,74,46,68,32,t,8);isikKutu(x,218,46,68,32,t,8);if(S.as)isikKutu(x,144,134,68,32,t,8)}}});
F3.nyolu2=r=>{const a=Z.sec(r,[20,30]),b=Z.sec(r,[30,40]),c=a+b-Z.sec(r,[10,20]),t=a+b;return FN("A","n26Eve",{a,b,c},SK("Mert eve parktan geçerek gitti. Yolun iki parçası yazıyor.","Kaç metre yürüdü?",sayiSik2(r,t,t-10,[t+10,c===t-10?t-20:c]),["Hangi iki parça parktan geçiyor?","Yanan iki uzunluğu topla."],t+" metre"),
  SK("Kestirme yol "+c+" metre, park yolu "+t+" metre.","Kestirmeden gitse kaç metre az yürürdü?",sayiSik2(r,t-c,c,[t-c+10,t-c+5]),[Z.ek(c,"den")+" "+Z.ek(t,"e")+" kadar say.","Yanan yolların farkını bul."],(t-c)+" metre"),t+" − "+c+" = "+(t-c)+" metre")};

}catch(e){console.error("FIN3 parça 2_6.js",e)}
try{/* 2_7.js */
// 7 Nisan finali · perde alışverişi (C: Çöz→Kontrol et)
sahne2("n27Perde",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fbeed3","#c98d4b",190);x.fillStyle="#cfe9f8";x.strokeStyle="#8a5a2b";x.lineWidth=6;x.beginPath();x.roundRect(70,44,220,116,4);x.fill();x.stroke();x.lineWidth=4;x.beginPath();x.moveTo(180,44);x.lineTo(180,160);x.stroke();Z.spr(x,"hr_sun",240,84,40);x.fillStyle="#a8743a";x.fillRect(46,24,268,7);[[50,1],[256,-1]].forEach(q=>{x.fillStyle="#f2a7bd";x.strokeStyle="#c9486a";x.lineWidth=2;x.beginPath();const m=X=>q[1]>0?50+X:310-X;x.moveTo(m(0),31);x.lineTo(m(54),31);x.quadraticCurveTo(m(40),110,m(30),176);x.lineTo(m(0),176);x.closePath();x.fill();x.stroke()});etiket(x,S.coz[0]?"boyu "+v.n+" metre":"boyu "+v.n+" ?",180,178,160,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.6,px:19});if(S.yard===2&&!S.coz[S.as])isikKutu(x,98,161,164,34,t,8)}});
F3.n5bir2=r=>{const n=2;return FN("C","n27Perde",{n},SK("Pencereye boyu "+n+" olan bir perde alınacak. Birimi yazılmamış.","Hangi birim olmalı?",bakariz(r,["metre","santimetre","saat"]),["Perde yerden pencerenin üstüne kadar uzanır.",n+" santimetre bir parmağın eni kadar."],"metre"),
  SK("Perdenin boyu "+n+" metre dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,["Boyunu kapının boyuyla karşılaştırırız.","Perdenin rengine bakarız.","Perdenin kaç lira olduğuna bakarız."]),["Boyunu bildiğin bir şeyle karşılaştır.","Kapı 2 metre kadardır."],"Kapıyla karşılaştırırız"),"Perde "+n+" metre")};

}catch(e){console.error("FIN3 parça 2_7.js",e)}
try{/* 2_8.js */
// 8 Nisan finali · sınıf bitki anketi (A: Anla→Çöz)
sahne2("n28Anket",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e3f2ea","#d9b98c",198);x.fillStyle="#2f9152";x.beginPath();x.roundRect(30,8,300,36,[8,8,0,0]);x.fill();Z.yazi(x,"sevilen çiçek",130,27,18.5,"#fff");Z.yazi(x,"kişi",285,27,18.5,"#fff");v.L.forEach((q,i)=>{const Y=44+i*50;x.fillStyle=i%2?"#f3f8ef":"#fffef8";x.strokeStyle="#8fb08a";x.lineWidth=2;x.beginPath();x.rect(30,Y,300,50);x.fill();x.stroke();Z.spr(x,q[0],62,Y+25,38);Z.yazi(x,q[1],150,Y+26,19,"#14264d");Z.yazi(x,q[2],285,Y+26,25,"#14264d");if(S.yard===2&&!S.coz[S.as]&&(S.as||i===v.i))isikKutu(x,S.as?256:34,Y+4,S.as?60:292,42,t,8)})}});
F3.n7ank2=r=>{const M=karSik_(r,[["hr_tulip","lale"],["hr_rose","gül"],["hr_sunflower","ayçiçeği"]]),N=karSik_(r,[Z.ri(r,9,10),Z.ri(r,6,7),Z.ri(r,3,4)]),L=M.map((m,k)=>[m[0],m[1],N[k]]),mx=Math.max(...N),i=N.indexOf(mx),t=N.reduce((a,b)=>a+b,0);return FN("A","n28Anket",{L,i},SK("Sınıfta herkes sevdiği tek çiçeği söyledi. Sonuçlar tabloda.","En çok hangi çiçek seviliyor?",bakariz(r,[M[i][1],M[(i+1)%3][1],M[(i+2)%3][1]]),["Kişi sayılarının en büyüğü hangi satırda?","Yanan satırı oku."],M[i][1]),
  SK("Ankete herkes bir kez katıldı.","Ankete kaç kişi katıldı?",sayiSik2(r,t,t-10>0?t-10:t+10,[t-1,t+1]),["Üç satırdaki kişileri birlikte düşün.","Yanan üç sayıyı topla."],t+" kişi"),N.join(" + ")+" = "+t)};

}catch(e){console.error("FIN3 parça 2_8.js",e)}
try{/* 2_9.js */
// 9 Nisan finali · bisiklet tekerlekleri (B: Planla→Çöz)
sahne2("n29Bis",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#b9c0c9",176);const s=Math.min(4,v.n);for(let i=0;i<v.n;i++){const k=Math.floor(i/s),ad=Math.min(s,v.n-k*s),X=180+((i%s)-(ad-1)/2)*84,Y=v.n>4?62+k*82:110;Z.spr(x,"hr_bicycle",X,Y,72);if(S.yard===2&&!S.coz[S.as]&&(S.as||!i))isikKutu(x,X-38,Y-34,76,68,t,10);if(S.coz[1])Z.yazi(x,(i+1)*2,X,Y-40,18,"#1f7a55")}etiket(x,v.n+" bisiklet",180,190,130,26,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.ngrf2=r=>{const n=Z.ri(r,5,8),c=2*n;return FN("B","n29Bis",{n},SK("Tamirci "+n+" bisikletin bütün tekerleklerini değiştirecek.","Tekerlekleri kolayca nasıl sayar?",bakariz(r,["Her bisiklette 2'şer ilerler.","Her bisiklette 5'er ilerler.","Bisikletleri birer birer sayar."]),["Bir bisikletin kaç tekerleği var?","Yanan bisikletin tekerleklerini say."],"2'şer ilerler"),
  SK("Her bisikletin 2 tekerleği var.",n+" bisiklet için kaç tekerlek gerekir?",sayiSik2(r,c,n,[c-2,c+2]),["2, 4, 6 diye bisikletlere bakarak say.",n+" kez 2'şer ilerle."],c+" tekerlek"),n+" bisiklet, "+c+" tekerlek")};

}catch(e){console.error("FIN3 parça 2_9.js",e)}
try{/* 2_10.js */
// 10 Nisan finali · kart dağıtma (A: Anla→Çöz)
sahne2("n210Kart",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,u=S.coz[1]?Z.yum((t-S.coz[1])/34):0;zemin(x,206,"#2f7a5a","#25634a",0);const N=["Ada","Can","Ece","Mert","Su"].slice(0,v.k),g=350/v.k;N.forEach((a,i)=>{const X=5+(i+.5)*g;etiket(x,a,X,188,62,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});if(S.yard===2&&!S.coz[S.as]&&!S.as)isikKutu(x,X-36,171,72,34,t,8)});for(let i=0;i<v.n;i++){const p=i%v.k,sr=Math.floor(i/v.k),X0=180+(i-(v.n-1)/2)*Math.min(20,290/v.n),X1=5+(p+.5)*g+(sr-(v.n/v.k-1)/2)*17,X=X0+(X1-X0)*u,Y=60+(134-60)*u;x.save();x.translate(X,Y);x.fillStyle="#fffef8";x.strokeStyle="#22314d";x.lineWidth=1.8;x.beginPath();x.roundRect(-17,-25,34,50,5);x.fill();x.stroke();x.fillStyle=["#f06a62","#5fa8f5","#ffd23f"][i%3];x.beginPath();x.arc(0,0,9,0,TAU);x.fill();x.restore()}etiket(x,v.n+" kart",180,16,100,26,{cizgi:"#22314d"});if(S.yard===2&&S.as&&!S.coz[1])isikKutu(x,20,32,320,58,t,10)}});
F3.npay2=r=>{const D=Z.sec(r,[[15,3],[15,5],[14,2]]),n=D[0],k=D[1],c=n/k;return FN("A","n210Kart",{n,k},SK(n+" oyun kartı "+k+" arkadaşa eşit dağıtılacak.","Bu soru bizden neyi istiyor?",bakariz(r,["Bir kişiye düşen kartı","Bütün kartların sayısını","Kaç arkadaş olduğunu"]),["Kart ve arkadaş sayısı zaten yazıyor.","Eşit dağıtınca neyi öğreniriz?"],"Bir kişiye düşen"),
  SK(n+" kartı birer birer dağıtıyoruz.","Her birine kaç kart düşer?",sayiSik2(r,c,k===c?c+3:k,[c-1,c+1]),["Her turda "+k+" kart gider.",n+" içinde kaç tane "+k+" var?"],c+" kart"),n+" ÷ "+k+" = "+c)};

}catch(e){console.error("FIN3 parça 2_10.js",e)}
try{/* 2_11.js */
// 11 Nisan finali · masa tenisi eşleri (C: Çöz→Kontrol et)
sahne2("n211Tenis",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#c98d4b",194);x.fillStyle="#2f7a5a";x.strokeStyle="#fff";x.lineWidth=3;x.beginPath();x.roundRect(60,96,240,58,4);x.fill();x.stroke();x.beginPath();x.moveTo(180,96);x.lineTo(180,154);x.stroke();x.fillStyle="#5d3616";[[74,154],[278,154]].forEach(q=>x.fillRect(q[0],q[1],8,42));Z.spr(x,"hr_tennis",118,122,38);Z.spr(x,"hr_tennis",242,122,38,{flip:true});etiket(x,"turnuvaya "+v.n+" çocuk yazıldı",180,34,280,34,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.6,px:19});etiket(x,"her maçta 2 çocuk",180,72,180,28,{cizgi:"#2f74c4"});if(S.yard===2&&!S.coz[S.as])isikKutu(x,44,16,272,36,t,8)}});
F3.ntek2=r=>{const n=Z.ri(r,2,4)*10+Z.sec(r,[3,5,7,4,6,8]),t=n%2;return FN("C","n211Tenis",{n},SK("Maçlar ikişer kişiyle, aynı anda başlayacak.","Herkes eşini bulur mu?",bakariz(r,t?["Hayır, biri bekler","Evet, herkes oynar","Hayır, ikisi bekler"]:["Evet, herkes oynar","Hayır, biri bekler","Hayır, ikisi bekler"]),["Sayının son rakamına bak.",(n%10)+" ikişer ikişer biter mi?"],t?"Biri bekler":"Herkes oynar"),
  SK(t?n+" tek sayı, biri bekler dedik.":n+" çift sayı, herkes oynar dedik.","Doğru mu diye neye bakarız?",bakariz(r,["Son rakam "+(n%10)+" ikişer eşlenir mi?","İlk rakam "+Math.floor(n/10)+" ikişer eşlenir mi?","Rakamlar toplanınca kaç eder?"]),["Onluklar her zaman ikişer eşlenir.","Yanan sayının birliğine bak."],"Son rakama"),n+(t?" tek: biri bekler":" çift: herkes oynar"))};

}catch(e){console.error("FIN3 parça 2_11.js",e)}
try{/* 2_12.js */
// 12 Nisan finali · pizza paylaşımı (B: Planla→Çöz)
sahne2("n212Pizza",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fdf3dc","#c98d4b",18);for(let i=0;i<v.n;i++){const X=180+(i-(v.n-1)/2)*(v.n>2?112:140),Y=96,R=v.n>2?48:56,k=S.coz[0]?5:0;x.fillStyle="#fff";x.beginPath();x.arc(X,Y,R+8,0,TAU);x.fill();for(let q=0;q<4;q++){const m=-Math.PI/4+q*Math.PI/2,cx=X+Math.cos(m)*k,cy=Y+Math.sin(m)*k;x.fillStyle="#ffcf5c";x.strokeStyle="#c97a10";x.lineWidth=S.coz[0]?4:0.01;x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,m-Math.PI/4,m+Math.PI/4);x.closePath();x.fill();if(S.coz[0])x.stroke();x.fillStyle="#d9483b";[[.55,.35],[.7,.7]].forEach(z=>{const A=m-Math.PI/4+z[1]*Math.PI/2;x.beginPath();x.arc(cx+Math.cos(A)*R*z[0],cy+Math.sin(A)*R*z[0],6,0,TAU);x.fill()})}if(!S.coz[0]){x.strokeStyle="#c97a10";x.lineWidth=5;x.beginPath();x.arc(X,Y,R,0,TAU);x.stroke()}if(S.yard===2&&!S.coz[S.as]&&(S.as||!i))isikKutu(x,X-R-5,Y-R-5,2*R+10,2*R+10,t,R)}etiket(x,v.n+" pizza, herkese çeyrek",180,184,240,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.n5yc2=r=>{const n=Z.sec(r,[2,3]),c=4*n;return FN("B","n212Pizza",{n},SK(n+" pizza var, herkese bir çeyrek verilecek. Kaç kişiye yeteceğini bulacağız.","Pizzaları nasıl kesmeliyiz?",bakariz(r,["Her birini 4 eş parçaya","Her birini 2 eş parçaya","Her birini 3 eş parçaya"]),["Bir çeyrek, bütünün kaç eş parçasından biridir?","Yanan pizzayı çeyreklere ayırmayı düşün."],"4 eş parçaya"),
  SK("Her pizza 4 çeyrek oldu.",n+" pizza kaç kişiye yeter?",sayiSik2(r,c,n+4,[c-1,c+2]),["Bir pizzadan 4 kişi yer.",Array.from({length:n},()=>4).join(" + ")+" kaç eder?"],c+" kişiye"),n+" pizza = "+c+" çeyrek")};

}catch(e){console.error("FIN3 parça 2_12.js",e)}
try{/* 2_13.js */
// 13 Nisan finali · masa örtüsü (A: Anla→Çöz)
sahne2("n213Ortu",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#f3e6f7","#c98d4b",14);const P=v.P;x.fillStyle="#ffdfe6";x.strokeStyle="#c9486a";x.lineWidth=5;x.lineJoin="round";x.beginPath();P.forEach((q,i)=>x[i?"lineTo":"moveTo"](q[0],q[1]));x.closePath();x.fill();x.stroke();x.fillStyle="#fff";for(let i=0;i<12;i++){x.beginPath();x.arc(112+(i%4)*45,74+Math.floor(i/4)*32,4,0,TAU);x.fill()}P.forEach((q,i)=>{if(S.coz[1]){Z.spr(x,"hr_ribbon",q[0],q[1],34)}if(S.yard===2&&!S.coz[S.as]){if(S.as)isikKutu(x,q[0]-18,q[1]-18,36,36,t,18);else{const w=P[(i+1)%P.length];isikKutu(x,(q[0]+w[0])/2-16,(q[1]+w[1])/2-16,32,32,t,16)}}})}});
F3.n6ken2=r=>{const D=Z.sec(r,[[4,[[60,34],[300,34],[300,176],[60,176]]],[4,[[108,30],[252,30],[306,180],[54,180]]]]),n=D[0];return FN("A","n213Ortu",{P:D[1]},SK("Ninesi masa örtüsünün her kenarına şerit dikecek.","Örtünün kaç kenarı var?",sayiSik2(r,n,n-1,[n+1,n+2]),["Bir kenardan başla, tek tek say.","Yanan yerlerin her biri bir kenar."],n+" kenar"),
  SK("Her köşeye bir kurdele de takacak.","Kaç kurdele gerekir?",sayiSik2(r,n,n+1,[n-1,2*n]),["Köşe, iki kenarın buluştuğu yerdir.","Yanan köşeleri say."],n+" kurdele"),n+" kenar, "+n+" köşe")};

}catch(e){console.error("FIN3 parça 2_13.js",e)}
try{/* 2_14.js */
// 14 Nisan finali · asansör (C: Çöz→Kontrol et)
sahne2("n214Asansor",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#b9b09c",178);x.fillStyle="#8a98a8";x.beginPath();x.roundRect(236,22,104,156,6);x.fill();x.fillStyle="#dfe6ee";x.fillRect(244,30,43,148);x.fillRect(289,30,43,148);x.strokeStyle="#5d6b78";x.lineWidth=2;x.strokeRect(244,30,43,148);x.strokeRect(289,30,43,148);etiket(x,"en çok "+v.k+" kişi",288,60,110,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});const s=5;for(let i=0;i<v.n;i++){const X=32+(i%s)*41,Y=58+Math.floor(i/s)*38;Z.spr(x,"child",X,Y,32);if(S.coz[0]){const g=Math.floor(i/v.k);x.fillStyle=["#f06a62","#5fa8f5","#5cc67f","#ffc23f","#a67bee"][g%5];x.beginPath();x.arc(X+12,Y+12,8,0,TAU);x.fill();x.strokeStyle="#fff";x.lineWidth=2;x.stroke()}}etiket(x,v.n+" kişi bekliyor",112,24,150,28,{cizgi:"#2f74c4",k:2.2});if(S.yard===2&&!S.coz[S.as]){isikKutu(x,230,44,116,32,t,8);isikKutu(x,34,8,156,32,t,8)}}});
F3.n7sal2=r=>{const D=Z.sec(r,[[12,3],[15,5],[10,2]]),n=D[0],k=D[1],c=n/k;return FN("C","n214Asansor",{n,k},SK("Asansöre bir seferde "+k+" kişi biniyor.",n+" kişi kaç seferde çıkar?",sayiSik2(r,c,n-k,[c-1,c+1]),["Her seferde "+k+" kişi eksilir.",Z.ek(k,"er")+" say, "+Z.ek(n,"e")+" kaç adımda gelirsin?"],c+" sefer"),
  SK(c+" sefer dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,[c+" kez "+k+", "+n+" eder mi?","Asansörün kaç kat çıktığına bakarız.",n+" ile "+Z.ek(k,"i")+" toplarız."]),["Seferlerdeki kişileri toplasak kaç olmalı?",Array.from({length:c},()=>k).join(" + ")+" kaç eder?"],c+" × "+k),n+" ÷ "+k+" = "+c)};

}catch(e){console.error("FIN3 parça 2_14.js",e)}
try{/* 2_15.js */
// 15 Nisan finali · çaydanlık (B: Planla→Çöz)
sahne2("n215Cay",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fbeed3","#c98d4b",20);Z.spr(x,"hr_teapot",78,94,112);const s=5;for(let i=0;i<v.n;i++){const X=164+(i%s)*42,Y=66+Math.floor(i/s)*62;Z.spr(x,"hr_hot_beverage",X,Y,36)}etiket(x,v.n+" misafir, 1'er bardak",226,184,210,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});etiket(x,"çaydanlık "+v.k+" bardak",92,30,172,28,{cizgi:"#2f74c4",k:2.2});if(S.yard===2&&!S.coz[S.as]){isikKutu(x,4,14,176,32,t,8);isikKutu(x,120,168,212,32,t,8)}}});
F3.n7hav2=r=>{const D=Z.sec(r,[[10,5],[8,4],[12,4],[9,3]]),n=D[0],k=D[1],c=n/k;return FN("B","n215Cay",{n,k},SK("Nine "+n+" misafire birer bardak çay verecek. Çaydanlık "+k+" bardak dolduruyor.","Kaç kez demleyeceğini nasıl buluruz?",bakariz(r,[Z.ek(k,"er")+" sayarız, "+Z.ek(n,"e")+" kadar.",n+" ile "+Z.ek(k,"i")+" toplarız.","Misafirlerin adını yazarız."]),["Her demlemede kaç kişi çay alıyor?","Yanan iki sayıyı birlikte düşün."],Z.ek(k,"er")+" sayarız"),
  SK(Z.ek(k,"er")+" sayıp "+Z.ek(n,"e")+" varacağız.","Nine kaç kez çay demler?",sayiSik2(r,c,c+2,[c-1,c+1]),[Array.from({length:c-1},(_,i)=>k*(i+1)).join(", ")+"… devam et.",n+" içinde kaç tane "+k+" var?"],c+" kez"),c+" kez "+k+" = "+n+" bardak")};

}catch(e){console.error("FIN3 parça 2_15.js",e)}
try{/* 2_16.js */
// 16 Nisan finali · albüm sayfaları (A: Anla→Çöz)
sahne2("n216Album",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8dcff","#d9b98c",18);x.fillStyle="#7a4a1c";x.beginPath();x.roundRect(16,28,328,140,10);x.fill();[0,1].forEach(k=>{const X=24+k*158;x.fillStyle="#fffef8";x.strokeStyle="#c9b38a";x.lineWidth=2;x.beginPath();x.roundRect(X,34,154,128,6);x.fill();x.stroke();const n=k?(S.coz[0]?v.a:0):v.a;for(let i=0;i<n;i++)Z.spr(x,"hr_butterfly",X+24+(i%4)*35,60+Math.floor(i/4)*38,29);if(k&&!S.coz[0])Z.yazi(x,"aynısı",X+77,98,24,"#6a3fe0");if(S.yard===2&&!S.coz[S.as]&&(S.as||!k))isikKutu(x,X+2,36,150,124,t,8)});etiket(x,"iki sayfa da aynı",180,186,190,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.nikiz2=r=>{const a=Z.ri(r,6,9),c=2*a;return FN("A","n216Album",{a},SK("Ece albümünün iki sayfasına da eşit sayıda kelebek yapıştırdı.","İkinci sayfada kaç kelebek var?",sayiSik2(r,a,a+2,[a-1,a+1]),["İlk sayfadaki kelebekleri say.","İki sayfa eşit. Yanan sayfayı say."],a+" kelebek"),
  SK("Her sayfada "+a+" kelebek var.","Albümde kaç kelebek var?",sayiSik2(r,c,a+2,[c-2,c+2,c-1]),[Z.ek(a,"in")+" iki katını düşün.",a+" + "+a+" kaç eder?"],c+" kelebek"),a+" + "+a+" = "+c)};

}catch(e){console.error("FIN3 parça 2_16.js",e)}
try{/* 2_17.js */
// 17 Nisan finali · kısalan kalem (C: Çöz→Kontrol et)
sahne2("n217Kalem",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=20;zemin(x,206,"#e8f1fb","#d9b98c",200);const kl=(Y,n,c)=>{const X=30,w=n*g;x.fillStyle=c[0];x.strokeStyle=c[1];x.lineWidth=2.4;x.beginPath();x.rect(X+16,Y-13,w-16,26);x.fill();x.stroke();x.fillStyle="#f6d9b0";x.beginPath();x.moveTo(X+16,Y-13);x.lineTo(X,Y);x.lineTo(X+16,Y+13);x.closePath();x.fill();x.stroke()};kl(54,v.a,["#ffd23f","#c99700"]);kl(124,v.b,["#ffd23f","#c99700"]);etiket(x,"eylülde "+v.a+" cm",180,20,170,28,{cizgi:"#c99700",k:2.2});etiket(x,"şimdi "+v.b+" cm",180,162,150,28,{cizgi:"#2f9152",k:2.2});x.strokeStyle="#8a98a8";x.lineWidth=1.6;x.setLineDash([5,4]);[v.a,v.b].forEach(n=>{x.beginPath();x.moveTo(30+n*g,40);x.lineTo(30+n*g,140);x.stroke()});x.setLineDash([]);if(S.yard===2&&!S.coz[S.as])isikKutu(x,30+v.b*g,66,(v.a-v.b)*g,44,t,6)}});
F3.nboy2=r=>{const a=Z.ri(r,13,15),k=Z.ri(r,4,6),b=a-k;return FN("C","n217Kalem",{a,b},SK("Su'nun kalemi "+a+" santimetreydi. Aça aça "+b+" santimetre kaldı.","Kalem kaç santimetre kısaldı?",sayiSik2(r,k,b,[k-1,k+1]),[Z.ek(b,"den")+" "+Z.ek(a,"e")+" kadar say.","Yanan aralık kaç santimetre?"],k+" cm"),
  SK("Kalem "+k+" santimetre kısaldı dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,[b+" + "+k+", "+a+" eder mi?","Kalemin adı ne?",a+" + "+k+", "+b+" eder mi?"]),["Kısalan parçayı geri eklesek ne olur?","Alttaki kaleme yanan parçayı ekle."],b+" + "+k),a+" − "+b+" = "+k+" cm")};

}catch(e){console.error("FIN3 parça 2_17.js",e)}
try{/* 2_18.js */
// 18 Nisan finali · dolap yerleştirme (B: Planla→Çöz)
sahne2("n218Dolap",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#c98d4b",186);[0,1].forEach(k=>{const Y=26+k*82;x.fillStyle="#f6e3c0";x.strokeStyle="#8a5a2b";x.lineWidth=3;x.beginPath();x.rect(20,Y,320,74);x.fill();x.stroke()});const yer=[];let a=0,b=0;v.L.forEach((q,i)=>{const son=S.coz[1];let X,Y;if(son){if(q[1]){X=52+a*52;a++;Y=138}else{X=52+b*52;b++;Y=56}}else{X=48+i*44;Y=60}yer.push([X,Y]);Z.spr(x,q[0],X,Y,38);if(S.yard===2&&!S.coz[S.as]&&(S.as?q[1]:i===0||q[1]))isikKutu(x,X-21,Y-23,42,46,t,8)});if(S.coz[1]){etiket(x,"yuvarlanmaz",276,88,120,26,{cizgi:"#2f74c4",k:2.2});etiket(x,"yuvarlanır",276,170,120,26,{cizgi:"#c2410c",k:2.2})}}});
F3.n7cis2=r=>{const Y=Z.karis(r,[["hr_soccer_ball",1],["hr_baseball",1],["hr_basketball",1],["hr_volleyball",1]]),K=Z.karis(r,[["hr_package",0],["hr_game_die",0],["hr_wrapped_gift",0],["hr_closed_book",0]]),y=Z.ri(r,3,4),k=Z.sec(r,[3,4].filter(n=>n!==y)),L=Z.karis(r,Y.slice(0,y).concat(K.slice(0,k))),c=y;return FN("B","n218Dolap",{L},SK("Toplar dolaptan yuvarlanıp düşüyor. Ali alt rafa yalnız yuvarlananları koyacak.","Önce ne yapmalı?",bakariz(r,["Eşyaları yuvarlanan, yuvarlanmayan diye ayırmalı.","Eşyaları renklerine göre ayırmalı.","En ağır eşyayı bulmalı."]),["Alt rafa hangileri konacak?","Yanan eşyalar yuvarlanır mı diye bak."],"Yuvarlanana göre ayırırız"),
  SK("Eşyaları yuvarlanan, yuvarlanmayan diye ayırdık.","Alt rafa kaç eşya konur?",sayiSik2(r,c,k,[c-1,c+1]),["Yalnız yuvarlananları say.","Yanan eşyaları say."],c+" eşya"),"Alt rafta "+c+" top var")};

}catch(e){console.error("FIN3 parça 2_18.js",e)}
try{/* 2_19.js */
// 19 Nisan finali · masa ayakları (A: Anla→Çöz)
sahne2("n219Masa",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fbeed3","#d9b98c",150);const g=344/v.n;for(let i=0;i<v.n;i++){const X=8+g*(i+.5),w=Math.min(74,g-8);x.strokeStyle="#7a4a1c";x.lineWidth=6;x.lineCap="round";x.beginPath();[-.42,-.2,.2,.42].forEach((k,j)=>{x.moveTo(X+k*w,92);x.lineTo(X+k*w,j%3?146:160)});x.stroke();x.fillStyle="#c98d4b";x.strokeStyle="#6b431c";x.lineWidth=2.4;x.beginPath();x.roundRect(X-w/2,78,w,16,4);x.fill();x.stroke();if(S.yard===2&&!S.coz[S.as]&&(S.as||!i))isikKutu(x,X-w/2-2,70,w+4,98,t,8);if(S.coz[1])etiket(x,String(4*(i+1)),X,60,44,28,{zemin:"#d8f3df",cizgi:"#22b573",k:2.2})}etiket(x,v.n+" masa",180,26,110,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.npet2=r=>{const n=Z.sec(r,[7,8]),c=4*n;return FN("A","n219Masa",{n},SK("Kantine "+n+" yeni masa geldi. Her ayağın altına keçe yapışacak.","Bir masaya kaç keçe gerekir?",sayiSik2(r,4,n===5?3:n,[2,6,3]),["Bir masanın ayaklarını say.","Yanan masada kaç ayak var?"],"4 keçe"),
  SK("Her masaya 4 keçe gerekiyor, "+n+" masa var.","Toplam kaç keçe lazım?",sayiSik2(r,c,n+4,[c-4,c+4]),["Her masa için 4 ekle.",Array.from({length:n-1},(_,i)=>4*(i+1)).join(", ")+"… devam et."],c+" keçe"),n+" × 4 = "+c+" keçe")};

}catch(e){console.error("FIN3 parça 2_19.js",e)}
try{/* 2_20.js */
// 20 Nisan finali · bilet gişesi (C: Çöz→Kontrol et)
sahne2("n220Gise",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8dcff","#c98d4b",150);x.fillStyle="#d9483b";x.strokeStyle="#7a2413";x.lineWidth=3;x.beginPath();x.roundRect(20,24,320,130,10);x.fill();x.stroke();x.fillStyle="#fffef8";x.beginPath();x.roundRect(34,54,292,88,8);x.fill();x.stroke();Z.yazi(x,"GİŞE",180,40,20,"#fff");const n=v.t/10;for(let i=0;i<n;i++){const X=60+(i%5)*57,Y=78+Math.floor(i/5)*40,g=i>=n-v.s/10&&(S.coz[0]||S.yard>0);x.save();if(g)x.globalAlpha=.35;Z.spr(x,"hr_tickets",X-6,Y,32);Z.yazi(x,"10",X+22,Y,18,"#14264d");x.restore();if(S.yard===2&&!S.coz[S.as]&&(S.as||!g))isikKutu(x,X-24,Y-18,58,36,t,7)}etiket(x,v.t+" bilet vardı, "+v.s+" satıldı",180,180,270,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.nail2=r=>{const D=Z.sec(r,[[80,30],[90,40],[70,20],[100,40],[80,20],[90,30]]),t=D[0],s=D[1],k=t-s;return FN("C","n220Gise",{t,s},SK("Gişede "+t+" bilet vardı, "+s+" tanesi satıldı.","Kaç bilet kaldı?",sayiSik2(r,k,t+s<=100?t+s:k+20,[k-10,k+10]),["Onluk desteleri düşün.","Yanan desteleri onar onar say."],k+" bilet"),
  SK("Gişede "+k+" bilet kaldı dedik.","Hangi işlemle kontrol ederiz?",bakariz(r,[k+" + "+s+" = "+t,s+" + "+s+" = "+2*s,k+" − "+(k>s?s:10)+" = "+(k>s?k-s:k-10)]),["Satılanları geri koysak kaç olur?","Kalan ile satılanı topla."],k+" + "+s+" = "+t),t+" − "+s+" = "+k+" bilet")};

}catch(e){console.error("FIN3 parça 2_20.js",e)}
try{/* 2_21.js */
// 21 Nisan finali · çiçek buketi (B: Planla→Çöz)
sahne2("n221Buket",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fde8ee","#d9b98c",30);const g=344/v.n;for(let i=0;i<v.n;i++){const X=8+g*(i+.5),gs=S.coz[0]||!i;x.fillStyle="#7ec4e8";x.strokeStyle="#2f74a4";x.lineWidth=2.4;x.beginPath();x.moveTo(X-22,108);x.lineTo(X+22,108);x.lineTo(X+16,156);x.lineTo(X-16,156);x.closePath();x.fill();x.stroke();if(gs)for(let j=0;j<v.k;j++){const u=j-(v.k-1)/2;Z.spr(x,"hr_tulip",X+u*Math.min(17,(g-26)/v.k),94-(j%2)*16,32)}else Z.yazi(x,"?",X,84,34,"#6a3fe0");if(S.yard===2&&!S.coz[S.as]&&(S.as||!i))isikKutu(x,X-g/2+4,42,g-8,120,t,8)}etiket(x,v.n+" vazo, hepsi eşit",180,182,200,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.n6grp2=r=>{const D=Z.sec(r,[[5,5],[4,6],[3,7]]),n=D[0],k=D[1],c=n*k;return FN("B","n221Buket",{n,k},SK("Selin "+n+" vazonun her birine "+k+" lale koyacak.","Kaç lale gerektiğini nasıl buluruz?",bakariz(r,[Z.ek(k,"i")+" "+n+" kere toplarız.",n+" ile "+Z.ek(k,"i")+" toplarız.",n===k?"Yalnız vazoları sayarız.":"Büyük sayıdan küçüğü çıkarırız."]),["İlk vazoda kaç lale var? Öbürleri de aynı.","Her vazo için "+k+" lale düşün."],n+" kere "+k),
  SK(Z.ek(k,"i")+" "+n+" kere toplayacağız.","Selin'e kaç lale lazım?",sayiSik2(r,c,n+k,[c-k,c+k]),[Array(n).fill(k).join(" + ")+" kaç eder?","Vazolardaki laleleri "+Z.ek(k,"er")+" say."],c+" lale"),n+" × "+k+" = "+c+" lale")};

}catch(e){console.error("FIN3 parça 2_21.js",e)}
try{/* 2_22.js */
// 22 Nisan finali · okuma şeridi (A: Anla→Çöz)
sahne2("n222Serit",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fbeed3","#d9b98c",186);Z.spr(x,"hr_books",316,58,62);etiket(x,"kitap "+(v.b+40)+" sayfa",120,34,190,30,{cizgi:"#2f74c4",k:2.4});const Y=122;x.strokeStyle="#7a4a1c";x.lineWidth=6;x.beginPath();x.moveTo(24,Y);x.lineTo(336,Y);x.stroke();for(let k=0;k<=8;k++){const X=30+k*37.5,yz=k===0||k===4||k===8||(k===v.k&&S.coz[1]);x.strokeStyle="#3b2208";x.lineWidth=3;x.beginPath();x.moveTo(X,Y-10);x.lineTo(X,Y+10);x.stroke();if(yz)Z.yazi(x,String(v.b+5*k),X,Y+30,20,k===v.k?"#177a4e":"#14264d");if(k===v.k)Z.spr(x,"hr_ribbon",X,Y-28,34);if(S.yard===2&&!S.coz[S.as]&&(S.as?k<=v.k&&k>=(v.k>4?4:0):k<4))isikKutu(x,X-13,Y-12,k===v.k&&S.as?26:26,24,t,5)}}});
F3.n5dog2=r=>{const b=Z.sec(r,[20,30,40]),k=Z.sec(r,[3,5,6,7]),c=b+5*k;return FN("A","n222Serit",{b,k},SK("Naz kitabında kaldığı yeri şeritte kurdeleyle gösterdi. Şeritte "+b+", "+(b+20)+" ve "+(b+40)+" yazıyor.","Çizgiler kaçar kaçar gidiyor?",sayiSik2(r,5,10,[4,2]),[Z.ek(b,"den")+" "+Z.ek(b+20,"e")+" kaç aralık var?","Yanan 4 aralık 20 ediyor."],"5'er"),
  SK("Çizgiler 5'er gidiyor.","Naz kaçıncı sayfada kalmış?",sayiSik2(r,c,c+5,[c-5,c-1]),["Yazılı bir sayıdan 5'er say.",Z.ek(k>4?b+20:b,"den")+" kurdeleye kadar 5'er say."],c+". sayfa"),"5'er sayınca "+c)};

}catch(e){console.error("FIN3 parça 2_22.js",e)}
try{/* 2_23.js */
// 23 Nisan finali · gösteri sandalyeleri (B: Planla→Çöz)
sahne2("n223Sandalye",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#bfe3f7","#d9b98c",60);x.strokeStyle="#8a98a8";x.lineWidth=4;x.beginPath();x.moveTo(18,4);x.lineTo(18,60);x.stroke();ma1Oyun.CIZ.bayrak(x,20,6,34);etiket(x,"gelen çocuk "+v.a,226,26,170,30,{cizgi:"#b5302b",k:2.4});const n=S.coz[1]?v.a:v.b;for(let i=0;i<v.a;i++){const X=26+(i%10)*34,Y=78+Math.floor(i/10)*34;if(i<n)Z.spr(x,"hr_chair",X,Y,28);else{x.strokeStyle="#6a7a8a";x.lineWidth=2;x.setLineDash([4,3]);x.beginPath();x.roundRect(X-12,Y-13,24,26,4);x.stroke();x.setLineDash([])}if(S.yard===2&&!S.coz[S.as]&&i>=v.b)isikKutu(x,X-15,Y-16,30,32,t,5)}etiket(x,"sandalye "+v.b,180,190,150,28,{cizgi:"#2f74c4",k:2.2})}});
F3.n6faz2=r=>{const D=Z.sec(r,[[28,15],[27,16],[30,18],[29,17]]),a=D[0],b=D[1],c=a-b;return FN("B","n223Sandalye",{a,b},SK("Bayram gösterisine "+a+" çocuk geldi, salonda "+b+" sandalye var.","Kaç sandalye daha gerektiğini hangi işlem bulur?",bakariz(r,[a+" − "+b,a+" + "+b,b+" + "+b]),["Eksik olan, iki sayının farkı.","Yanan boş yerler kaç tane, nasıl buluruz?"],a+" − "+b),
  SK(a+" − "+b+" işlemini yapacağız.","Kaç sandalye daha getirilmeli?",sayiSik2(r,c,c+10,[c-1,c+1]),[Z.ek(b,"den")+" "+Z.ek(a,"e")+" kadar say.","Yanan boş yerleri say."],c+" sandalye"),a+" − "+b+" = "+c+" sandalye")};

}catch(e){console.error("FIN3 parça 2_23.js",e)}
try{/* 2_24.js */
// 24 Nisan finali · okunan sayfalar (A: Anla→Çöz)
sahne2("n224Sayfa",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8dcff","#d9b98c",176);Z.spr(x,"hr_open_book",180,62,96);const X=24,w=312,k=v.a/v.t;x.fillStyle="#fff";x.strokeStyle="#5d3616";x.lineWidth=2.6;x.beginPath();x.rect(X,120,w,40);x.fill();x.fillStyle="#8fd0a5";x.fillRect(X,120,w*k,40);if(S.coz[1]){x.fillStyle="#ffd98a";x.fillRect(X+w*k,120,w*(1-k),40)}x.beginPath();x.rect(X,120,w,40);x.moveTo(X+w*k,120);x.lineTo(X+w*k,160);x.stroke();Z.yazi(x,v.a+" okudu",X+w*k/2,140,19,"#14264d");Z.yazi(x,S.coz[1]?String(v.t-v.a):"?",X+w*(1+k)/2,140,24,"#14264d");etiket(x,"kitabın tamamı "+v.t+" sayfa",180,186,250,28,{cizgi:"#2f74c4",k:2.2});if(S.yard===2&&!S.coz[S.as])isikKutu(x,S.as?X+w*k+2:X,122,S.as?w*(1-k)-4:w,36,t,6)}});
F3.nbag2=r=>{const D=Z.sec(r,[[60,35],[80,45],[70,45],[90,55]]),t=D[0],a=D[1],c=t-a;return FN("A","n224Sayfa",{t,a},SK("Yusuf'un kitabı "+t+" sayfa. "+a+" sayfasını okudu.","Boş kutuya ne yazılacak?",bakariz(r,["Kalan sayfalar","Okunan sayfalar","Kitabın tamamı"]),["Yeşil kısım okunan sayfalar.","Yanan şeridin bir kısmı okundu. Öbür kısmı ne?"],"Kalan sayfalar"),
  SK(t+" sayfadan "+Z.ek(a,"i")+" okudu.","Yusuf'un kaç sayfası kaldı?",sayiSik2(r,c,c+10,[c-5,c+5]),[Z.ek(a,"den")+" "+Z.ek(t,"e")+" kadar say.",a+", "+(a+5)+"… sonra onar onar say."],c+" sayfa"),a+" + "+c+" = "+t)};

}catch(e){console.error("FIN3 parça 2_24.js",e)}
try{/* 2_25.js */
// 25 Nisan finali · haftalık kumbara (B: Planla→Çöz)
sahne2("n225Hafta",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fde8ee","#d9b98c",168);for(let i=0;i<5;i++){const X=38+i*71,s=i<3||S.coz[1];x.fillStyle="#fffef8";x.strokeStyle=i<3?"#8a5a2b":"#5b3fd6";x.lineWidth=2.4;x.beginPath();x.roundRect(X-31,34,62,110,9);x.fill();x.stroke();Z.yazi(x,(i+1)+".",X,52,18,"#4a2a0c");Z.yazi(x,"hafta",X,70,16.5,"#4a2a0c");Z.yazi(x,s?String(v.b+v.s*i):"?",X,104,24,i<3?"#14264d":"#177a4e");Z.yazi(x,"lira",X,128,16.5,"#4a2a0c");if(S.yard===2&&!S.coz[S.as]&&(S.as?i===2||i===3:i<3))isikKutu(x,X-29,86,58,34,t,6)}etiket(x,"kumbaradaki para",180,184,200,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.nort2=r=>{const b=Z.sec(r,[10,15,20,25]),s=Z.sec(r,[5,10]),c=b+4*s;return FN("B","n225Hafta",{b,s},SK("Elif'in kumbarasında haftalara göre "+b+", "+(b+s)+", "+(b+2*s)+" lira var.","5. haftayı nasıl buluruz?",bakariz(r,["Her hafta "+s+" lira ekleriz.","Her hafta "+(s===5?10:5)+" lira ekleriz.","Üç sayıyı toplarız."]),["Bir haftadan öbürüne para kaç arttı?",Z.ek(b,"den")+" "+Z.ek(b+s,"e")+" kaç artmış?"],"Her hafta "+s+" lira"),
  SK("Her hafta "+s+" lira ekleniyor. 3. haftada "+(b+2*s)+" lira var.","5. haftada kaç lira olur?",sayiSik2(r,c,c-s,[c+s,c+1]),["4. haftayı bul, bir kez daha ekle.",(b+2*s)+" + "+s+" + "+s+" kaç eder?"],c+" lira"),[0,1,2,3,4].map(i=>b+s*i).join(", "))};

}catch(e){console.error("FIN3 parça 2_25.js",e)}
try{/* 2_26.js */
// 26 Nisan finali · otobüs yolcuları (C: Çöz→Kontrol et)
sahne2("n226Otobus",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,n=v.a+v.b;zemin(x,206,"#d8ecfb","#8d959c",166);x.fillStyle="#5fb58a";x.strokeStyle="#22314d";x.lineWidth=3;x.beginPath();x.roundRect(10,20,340,134,16);x.fill();x.stroke();[70,290].forEach(X=>{x.fillStyle="#22314d";x.beginPath();x.arc(X,155,16,0,7);x.fill();x.fillStyle="#c9d2da";x.beginPath();x.arc(X,155,7,0,7);x.fill()});for(let i=0;i<50;i++){const X=30+(i%10)*33.4,Y=40+Math.floor(i/10)*24,d=i<v.a,y=i<n;x.fillStyle=d?"#ffd98a":y?"#fff":"rgba(255,255,255,.3)";x.strokeStyle="#22314d";x.lineWidth=1.4;x.beginPath();x.roundRect(X-13,Y-9.5,26,19,4);x.fill();x.stroke();if(y){x.fillStyle=d?"#8a5a2b":"#2f74c4";x.beginPath();x.arc(X,Y-2,4.4,0,7);x.fill();x.beginPath();x.arc(X,Y+8,6.6,Math.PI,0);x.fill()}if(S.yard===2&&!S.coz[S.as]&&(S.as?!d&&y:!d&&y))isikKutu(x,X-13,Y-10,26,20,t,4)}etiket(x,v.a+" yolcu vardı, "+v.b+" bindi",180,186,260,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.nonla2=r=>{const D=Z.sec(r,[[37,6],[28,7],[36,8],[27,8]]),a=D[0],b=D[1],c=a+b;return FN("C","n226Otobus",{a,b},SK("Otobüste "+a+" yolcu vardı. Durakta "+b+" yolcu bindi.","Otobüste kaç yolcu oldu?",sayiSik2(r,c,c-10,[c-1,c+1]),["Önce onluğu tamamla, sonra artanı ekle.",a+" + "+(10-a%10)+" = "+(a+10-a%10)+". Yananlardan "+(b-10+a%10)+" yolcu kaldı."],c+" yolcu"),
  SK("Otobüste "+c+" yolcu var dedik.","Hangi işlemle kontrol ederiz?",bakariz(r,[c+" − "+b+" = "+a,c+" + "+b+" = "+(c+b),a+" − "+b+" = "+(a-b)]),["Yeni binenler inse kaç yolcu kalmalı?","Toplamdan yananları çıkar."],c+" − "+b+" = "+a),a+" + "+b+" = "+c+" yolcu")};

}catch(e){console.error("FIN3 parça 2_26.js",e)}
try{/* 2_27.js */
// 27 Nisan finali · asansör (A: Anla→Çöz)
sahne2("n227Asansor",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#d8ecfb","#a9a9a9",196);const n=v.k+3,h=172/n,X=94;x.fillStyle="#f0dcc0";x.strokeStyle="#5d3616";x.lineWidth=2.6;x.beginPath();x.rect(X-70,18,210,176);x.fill();x.stroke();for(let i=0;i<n;i++){const kat=v.a+1-i,Y=20+h*(i+.5),as=S.coz[1]?v.a-v.k:v.a,yz=i<2||(S.coz[1]&&kat===v.a-v.k);x.strokeStyle="#c9a97a";x.lineWidth=1.4;x.beginPath();x.moveTo(X-70,20+h*(i+1));x.lineTo(X+140,20+h*(i+1));x.stroke();Z.yazi(x,yz?kat+". kat":"·",X-32,Y,Math.min(18,h*.8),"#14264d");[0,1].forEach(k=>{x.fillStyle="#9fd3f5";x.fillRect(X+70+k*34,Y-h*.3,20,h*.6)});x.fillStyle=kat===as?"#ffd43b":"#dfe3e6";x.fillRect(X+16,Y-h*.42,32,h*.84);if(kat===as){x.strokeStyle="#a86f00";x.lineWidth=2;x.strokeRect(X+16,Y-h*.42,32,h*.84);Z.spr(x,"child",X+32,Y,h*.8)}if(S.yard===2&&!S.coz[S.as]&&(S.as?i>1&&i<v.k+2:i===1))isikKutu(x,X+13,Y-h*.48,38,h*.96,t,3)}etiket(x,v.k+" kat aşağı",293,60,104,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.ncik2=r=>{const a=Z.sec(r,[21,22,41,42]),k=Z.sec(r,[4,5]),c=a-k;return FN("A","n227Asansor",{a,k},SK("Batu "+a+". katta asansöre bindi, "+k+" kat aşağı inecek.","İnerken kat numaraları nasıl değişir?",bakariz(r,["Birer birer azalır","Birer birer artar","Hiç değişmez"]),["Aşağı inince sayılar büyür mü, küçülür mü?","Yanan kattan bir aşağıda hangi sayı var?"],"Birer birer azalır"),
  SK("Batu "+a+". kattan "+k+" kat aşağı indi.","Şimdi hangi katta?",sayiSik2(r,c,a+k,[c-1,c+1]),[Z.ek(a,"den")+" geriye "+k+" tane say.",(a-1)+", "+(a-2)+"… devam et."],c+". kat"),a+" − "+k+" = "+c)};

}catch(e){console.error("FIN3 parça 2_27.js",e)}
try{/* 2_28.js */
// 28 Nisan finali · çıkartma koleksiyonu (C: Çöz→Kontrol et)
sahne2("n228Koleksiyon",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fde8ee","#d9b98c",186);[[v.a,"Ali",14,"#2f74c4"],[v.b,"Su",188,"#b5305a"]].forEach((q,k)=>{x.fillStyle="#fffef8";x.strokeStyle=q[3];x.lineWidth=3;x.beginPath();x.roundRect(q[2],18,158,126,10);x.fill();x.stroke();Z.yazi(x,q[1]+": "+q[0],q[2]+79,36,20,q[3]);const o=Math.floor(q[0]/10),b=q[0]%10;for(let i=0;i<o;i++){x.fillStyle="#ffe08a";x.strokeStyle="#c98a12";x.lineWidth=2;x.beginPath();x.roundRect(q[2]+10+i*36,54,31,40,5);x.fill();x.stroke();Z.yazi(x,"10",q[2]+25.5+i*36,75,17,"#7a4a00")}for(let i=0;i<b;i++)Z.spr(x,"hr_glowing_star",q[2]+16+(i%9)*16,118,16);if(S.yard===2&&!S.coz[S.as])isikKutu(x,q[2]+5,S.as?50:106,148,S.as?48:26,t,6)});if(S.coz[0])etiket(x,"birlikte "+(v.a+v.b),180,166,150,30,{zemin:"#d8f3df",cizgi:"#22b573",k:2.6})}});
F3.nhik2=r=>{const D=Z.sec(r,[[27,15],[26,18],[35,17],[28,24]]),a=D[0],b=D[1],c=a+b;return FN("C","n228Koleksiyon",{a,b},SK("Ali'nin "+a+", Su'nun "+b+" yıldız çıkartması var.","İkisinin birlikte kaç çıkartması var?",sayiSik2(r,c,c-10,[c+1,c-1]),["Önce tekleri topla, 10'dan büyük mü?",a%10+" + "+b%10+" = "+(a%10+b%10)+". 10'unu onluklara ekle."],c+" çıkartma"),
  SK("Birlikte "+c+" çıkartma dedik.","Sonuç akla yatkın mı, nasıl anlarız?",bakariz(r,[Math.round(a/10)*10+" + "+Math.round(b/10)*10+", "+Z.ek(c,"e")+" yakın mı bakarız.","Yıldızların rengine bakarız.",a+" − "+b+" yaparız."]),["Sayıları en yakın onluğa yuvarla.","Yaklaşık toplam, sonuca yakın olmalı."],"Onluklarla tahmin ederiz"),a+" + "+b+" = "+c)};

}catch(e){console.error("FIN3 parça 2_28.js",e)}
try{/* 2_29.js */
// 29 Nisan finali · kitap fuarı (B: Planla→Çöz)
sahne2("n229Fuar",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#c98d4b",112);[["hr_blue_book",v.a,72],["hr_orange_book",v.b,180]].forEach((q,i)=>{Z.spr(x,q[0],q[2],58,72);etiket(x,q[1]+" TL",q[2],108,86,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});if(S.yard===2&&!S.coz[S.as]&&!S.as)isikKutu(x,q[2]-46,91,92,34,t,8)});ma1Oyun.CIZ.para(x,100,292,62,84);Z.yazi(x,"Lara'nın parası",290,97,15.6,"#14264d");if(S.coz[0])etiket(x,"kitaplar "+(v.a+v.b)+" TL",180,158,190,32,{zemin:"#d8f3df",cizgi:"#22b573",k:2.6});if(S.yard===2&&S.coz[0]&&!S.coz[1]){isikKutu(x,82,140,196,36,t,8);isikKutu(x,248,38,90,48,t,8)}}});
F3.n6par2=r=>{const D=Z.sec(r,[[45,30],[35,40],[25,45],[35,30]]),a=D[0],b=D[1],s=a+b,c=100-s;return FN("B","n229Fuar",{a,b},SK("Lara'nın 100 lirası var. Fuardan "+a+" ve "+b+" liralık iki kitap alacak.","Kalan parayı bulmak için önce ne yapmalı?",bakariz(r,["İki kitabın fiyatını toplamalı","Kitapların sayfalarını saymalı","İki fiyatın farkını bulmalı"]),["Önce kitaplara kaç lira verecek, onu bul.","Yanan iki fiyat birlikte ödenecek."],"Fiyatları toplarız"),
  SK("İki kitap "+s+" lira tuttu, Lara 100 lira verdi.","Lara'nın kaç lirası kalır?",sayiSik2(r,c,s,[c+5,c+10,c-5]),[Z.ek(s,"den")+" 100'e kadar say.","100 − "+s+" kaç eder?"],c+" lira"),"100 − "+s+" = "+c+" lira")};

}catch(e){console.error("FIN3 parça 2_29.js",e)}
try{/* 2_30.js */
// 30 Nisan finali · okul gezisi yolu (A: Anla→Çöz)
sahne2("n230Yol",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#d8ecfb","#9cc98a",70);x.strokeStyle="#6a7480";x.lineWidth=22;x.lineCap="round";x.beginPath();x.moveTo(34,132);x.lineTo(326,132);x.stroke();x.strokeStyle="#fff";x.lineWidth=2.4;x.setLineDash([12,10]);x.beginPath();x.moveTo(34,132);x.lineTo(326,132);x.stroke();x.setLineDash([]);Z.spr(x,"hr_school",40,88,58);Z.spr(x,"hr_playground_slide",180,92,50);Z.spr(x,"hr_tent",320,90,54);Z.spr(x,"hr_minibus",S.coz[1]?300:S.coz[0]?170:62,128,38);etiket(x,v.a+" km",108,164,84,30,{cizgi:"#2f74c4",k:2.4});etiket(x,v.b+" km",252,164,84,30,{cizgi:"#b5302b",k:2.4});if(S.yard===2&&!S.coz[S.as]){isikKutu(x,64,147,88,34,t,8);if(S.as)isikKutu(x,208,147,88,34,t,8)}}});
F3.nzih2=r=>{const D=Z.sec(r,[[34,23],[42,26],[36,21],[53,24]]),a=D[0],b=D[1],c=a+b;return FN("A","n230Yol",{a,b},SK("Gezi otobüsü okuldan parka, oradan kamp yerine gidecek. Yollar resimde yazıyor.","Okuldan parka kaç km?",sayiSik2(r,a,b,[a+10]),["Okul ile parkın arasındaki etiketi oku.","Yanan etikete bak."],a+" km"),
  SK("Okuldan parka "+a+" km, parktan kampa "+b+" km.","Otobüs toplam kaç km gider?",sayiSik2(r,c,a-b,[c+10,c-1]),["Önce onlukları, sonra birlikleri ekle.",a+" + "+Math.floor(b/10)*10+" = "+(a+Math.floor(b/10)*10)+", "+b%10+" daha ekle."],c+" km"),a+" + "+b+" = "+c+" km")};

}catch(e){console.error("FIN3 parça 2_30.js",e)}
try{/* 3_1.js */
// 1 Nisan finali · mutfak rafı (A)
sahne2("n31raf",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,200,"#fff4e0");[96,184].forEach(Y=>{x.fillStyle="#a8713b";x.fillRect(12,Y,336,7)});v.L.forEach(([k,s],i)=>{const X=64+i%3*116,Y=i<3?96:184;if(g&&!S.as&&s&&i===v.L.findIndex(q=>q[1]))isikKutu(x,X-38,Y-76,76,74,t);if(ac&&s){x.fillStyle="#d3f9d8";x.beginPath();x.roundRect(X-38,Y-76,76,75,8);x.fill()}Z.nesne(x,k,X,Y,64);if(g&&S.as&&!s)isikKutu(x,X-38,Y-76,76,74,t)})}});
F3.tnis3cisim=r=>{for(let i=0;i<6;i++)r();const n=2+(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%3,S_=Z.karis(r,["hr_canned_food","battery","hr_drum","hr_oil_drum"]).slice(0,n).map(k=>[k,1]),D=Z.karis(r,["hr_beverage_box","hr_closed_book","hr_package","hr_game_die"]).slice(0,6-n).map(k=>[k,0]);return FN("A","n31raf",{L:Z.karis(r,S_.concat(D))},
  SK("Evdeki rafta altı eşya var.","Kaç eşya silindire benziyor?",sayiSik2(r,n,6-n===n?n+2:6-n,[n+1,n-1,n+2]),["Silindirin altı ve üstü nasıldır?","Yanan eşya bir silindir. Benzerlerini say."],`${n} eşya`),
  SK("Eşyaları kutuya aralarında boşluk kalmadan dizmek istiyoruz.","Hangi eşyalar boşluksuz dizilir?",bakariz(r,["Bütün yüzleri düz olanlar","Yan yüzü eğri olanlar","Altı daire olanlar"]),["Yan yana koyunca hangi yüzler tam yapışır?","Yanan eşyaların yüzlerine bak."],"Bütün yüzleri düz olanlar"),`${n} silindir, ${6-n} düz yüzlü eşya`)};

}catch(e){console.error("FIN3 parça 3_1.js",e)}
try{/* 3_2.js */
// 2 Nisan finali · bahçe kapısı desteği (A)
sahne2("n32kapi",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),P=[[96,34],[264,34],[264,160],[96,160]],i0=v.L.indexOf("A"),kd=(i,j,c,w)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(P[i][0],P[i][1]);x.lineTo(P[j][0],P[j][1]);x.stroke()};zemin(x,200,"#dff0fb","#8fcf83",168);x.fillStyle="#d9a86a";x.fillRect(96,34,168,126);for(let i=0;i<=6;i++){x.fillStyle="#b98148";x.fillRect(94+i*28,34,5,126)}x.strokeStyle="#7a4a1c";x.lineWidth=7;x.strokeRect(96,34,168,126);
  if(ac)kd(i0,(i0+2)%4,"#e8590c",10);if(son)kd((i0+1)%4,(i0+3)%4,"#e8590c",10);P.forEach((q,i)=>{x.fillStyle=g&&!S.as&&i===i0||g&&S.as&&i%2!==i0%2?"#ffe066":"#fff";x.strokeStyle="#7a4a1c";x.lineWidth=2.6;x.beginPath();x.arc(q[0],q[1],17,0,TAU);x.fill();x.stroke();Z.yazi(x,v.L[i],q[0],q[1]+1,20,"#22314d")})}});
F3.tnis3kose=r=>{for(let i=0;i<6;i++)r();const s=Z.ri(r,0,3),yon=r()<.5,H="ABCD".split(""),L=[0,1,2,3].map(i=>H[((yon?i:4-i)+s)%4]);return FN("A","n32kapi",{L},
  SK("Dedem bahçe kapısını çapraz bir tahtayla sağlamlaştıracak.","Tahta hangi köşeler arasına konursa köşegen olur?",bakariz(r,["A ile C","A ile B","A ile D"]),["Köşegen yan yana olmayan köşeleri birleştirir.","Yanan köşenin tam karşısında hangi harf var?"],"A ile C"),
  SK("Kapıya A ile C arasında bir köşegen konuldu.","Kapıya kaç köşegen daha konabilir?",bakariz(r,["1","2","4"]),["Boşta kalan karşılıklı köşeler hangileri?","Yanan iki köşeyi birleştirmeyi dene."],"1 köşegen"),"Dikdörtgenin 2 köşegeni var")};

}catch(e){console.error("FIN3 parça 3_2.js",e)}
try{/* 3_3.js */
// 3 Nisan finali · bahçe planı (B)
sahne2("n33bahce",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X=i=>42+i*46,Y=j=>28+j*37;zemin(x,204,"#eaf7e4");for(let i=0;i<7;i++)for(let j=0;j<5;j++){x.fillStyle="#7a8a6a";x.beginPath();x.arc(X(i),Y(j),3.6,0,TAU);x.fill()}const A=[v.x0,v.y0],B=[v.x0+v.w,v.y0],C=[v.x0+v.w,v.y0+v.h],E=[v.x0,v.y0+v.h];if(ac){x.fillStyle="rgba(140,200,90,.5)";x.fillRect(X(A[0]),Y(A[1]),v.w*46,v.h*37)}x.strokeStyle="#8a5a2b";x.lineWidth=6;x.lineJoin="round";x.beginPath();x.moveTo(X(E[0]),Y(E[1]));x.lineTo(X(A[0]),Y(A[1]));x.lineTo(X(B[0]),Y(B[1]));if(ac){x.lineTo(X(C[0]),Y(C[1]));x.closePath()}x.stroke();
  if(!ac)v.K.forEach((q,i)=>{x.fillStyle="#fff";x.strokeStyle="#6a3fe0";x.lineWidth=2.6;x.beginPath();x.arc(X(q[0]),Y(q[1]),14,0,TAU);x.fill();x.stroke();Z.yazi(x,i+1,X(q[0]),Y(q[1])+1,19,"#6a3fe0")});if(g){if(!S.as){isikKutu(x,X(A[0])-8,Y(A[1])-8,v.w*46+16,16,t,6);isikKutu(x,X(A[0])-8,Y(A[1])-8,16,v.h*37+16,t,6)}else for(let i=0;i<v.w;i++){x.strokeStyle="#ffb020";x.lineWidth=5;x.beginPath();x.arc(X(A[0]+i+.5),Y(A[1])-2,14,Math.PI,0);x.stroke()}}}});
F3.tnis3nokta=r=>{for(let i=0;i<7;i++)r();const w=Z.ri(r,3,5),h=Z.ri(r,2,3),x0=Z.ri(r,0,6-w-1),y0=Z.ri(r,0,4-h),C=[x0+w,y0+h],K=Z.karis(r,[C,[C[0]-1,C[1]],y0+h<4&&r()<.5?[C[0],C[1]+1]:[C[0],C[1]-1]]),d=K.indexOf(C);return FN("B","n33bahce",{x0,y0,w,h,K},
  SK("Annem dikdörtgen bir çiçek bahçesi çiziyor. Bir köşesi eksik.","Son köşe hangi noktaya gelmeli?",{siklar:["1","2","3"],dogru:d},["Karşılıklı kenarlar aynı uzunlukta olmalı.","Yanan kenarlara bak. Karşılarına aynısını çiz."],`${d+1} numaralı nokta`),
  SK("Bahçe tamamlandı. İki nokta arası 1 metre.","Bahçenin uzun kenarı kaç metre?",sayiSik2(r,w,w+1,[w-1,w+2,h+w]),["Noktaları mı, aralıkları mı saymalıyız?","Yanan yayların her biri 1 metre."],`${w} metre`),`Uzun kenar ${w}, kısa kenar ${h} metre`)};

}catch(e){console.error("FIN3 parça 3_3.js",e)}
try{/* 3_4.js */
// 4 Nisan finali · termoslar (C)
sahne2("n34termos",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,200,"#fff4e0","#d9b27c",176);[["mavi",v.m,"#4dabf7"],["kırmızı",v.k,"#ff6b6b"]].forEach(([ad,n,c],i)=>{const X=46+i*180;if(!ma1Oyun.CIZ.spr(x,"mr_termos",X,112,130,{yon:"h",renk:i?"kirmizi":null})){x.fillStyle=c;x.strokeStyle="#33415c";x.lineWidth=2.6;x.beginPath();x.roundRect(X-24,72,48,104,[8,8,6,6]);x.fill();x.stroke();x.fillStyle="#e9ecef";x.beginPath();x.roundRect(X-17,50,34,24,5);x.fill();x.stroke()}Z.yazi(x,ad+" termos",X+38,24,18,"#1f3a6e");for(let j=0;j<n;j++){const XX=X+44+j%3*30,Y=176-Math.floor(j/3)*36;Z.nesne(x,"hr_hot_beverage",XX,Y,30)}if(g){const mn=Math.min(v.m,v.k),r=S.as?3:Math.ceil(n/3);isikKutu(x,X+27,176-Math.ceil(n/3)*36,96,Math.ceil(n/3)*36,t)}})}});
F3.tnis3raf=r=>{for(let i=0;i<8;i++)r();let m,k;do{m=4+(Math.floor(r()*97)+Math.floor(r()*89))%8;k=4+(Math.floor(r()*97)+Math.floor(r()*89))%8}while(Math.abs(m-k)<2||m===2*k||k===2*m||Math.abs(m-k)===Math.min(m,k));const f=Math.abs(m-k),w=m>k?"Mavi":"Kırmızı",z=m>k?"Kırmızı":"Mavi",bb=Math.max(m,k),mn=Math.min(m,k);return FN("C","n34termos",{m,k},
  SK("İki termosun çayı aynı bardaklara dolduruldu.","Hangi termos kaç bardak fazla alıyor?",bakariz(r,[`${w}, ${f} bardak`,`${z}, ${f} bardak`,`${w}, ${bb} bardak`]),["Bardaklar aynı. Hangi termostan daha çok bardak çıktı?","Yanan bardakları say, farkını bul."],`${w} termos, ${f} bardak`),
  SK(`${w} termos ${f} bardak fazla alıyor dedik. Kontrol edelim.`,"Hangi işlem büyük termosu verir?",bakariz(r,[`${mn} + ${f}`,`${bb} + ${f}`,`${mn} + ${bb}`]),["Az alan termosa farkı eklersek ne olur?","Yanan bardaklardan az olanıyla başla."],`${mn} + ${f} = ${bb}`),`${bb} − ${mn} = ${f} bardak`)};

}catch(e){console.error("FIN3 parça 3_4.js",e)}
try{/* 3_5.js */
// 5 Nisan finali · çorba tarifi (B)
sahne2("n35corba",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X=236,T=170,H=128,w=104;zemin(x,200,"#fff4e0","#d9b27c",172);Z.nesne(x,"e_1f372",66,172,96);etiket(x,"çorbaya 1 litre su",88,24,162,28,{px:PX,cizgi:"#6a3fe0",k:2.4});x.fillStyle="#fff";x.strokeStyle="#33415c";x.lineWidth=3;x.beginPath();x.roundRect(X-w/2,T-H,w,H,[4,4,12,12]);x.fill();x.save();x.clip();x.fillStyle="#4dabf7";x.fillRect(X-w/2,T-H*v.p/4,w,H*v.p/4);if(son){x.fillStyle="#8ce99a";x.fillRect(X-w/2,T-H,w,H*(4-v.p)/4)}x.restore();x.stroke();if(ac||g)for(let i=1;i<4;i++){x.strokeStyle="#c2255c";x.lineWidth=2;x.setLineDash([6,5]);x.beginPath();x.moveTo(X-w/2,T-H*i/4);x.lineTo(X+w/2,T-H*i/4);x.stroke();x.setLineDash([])}Z.yazi(x,"1 litre",X+w/2+32,T-H+4,PX,"#c2255c");if(g)isikKutu(x,X-w/2,S.as?T-H:T-H*v.p/4,w,S.as?H*(4-v.p)/4:H*v.p/4,t,5)}});
F3.tnis3kav=r=>{for(let i=0;i<6;i++)r();const u=(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%2,p=u?3:2,k=4-p,A=u?"yarım ve çeyrek":"iki kez çeyrek",AD={1:"Çeyrek litre",2:"Yarım litre",3:"Üç çeyrek litre"};return FN("B","n35corba",{p},
  SK(`Çorbaya 1 litre su gerekiyor. Kaba ${A} litre su kondu.`,"Eksik suyu nasıl buluruz?",bakariz(r,["Konan suları toplar, 1 litreden çıkarırız.","Konan suları toplar, 1 litre ekleriz.","Yalnız son konan suyu yazarız."]),["Kap 1 litre olunca duracağız. Ne kadar yer boş?","Yanan su kondu. Boş kalan yeri düşün."],"1 litreden çıkarırız"),
  SK(`Kapta toplam ${AD[p].toLocaleLowerCase("tr")} su var. 1 litre olması gerekiyor.`,"Daha ne kadar su konmalı?",bakariz(r,[AD[k]].concat([1,2,3].filter(q=>q!==k).map(q=>AD[q]))),["1 litrede kaç çeyrek var?","Yanan boşlukta kaç çeyrek var, say."],AD[k]),AD[k]+" daha konmalı")};

}catch(e){console.error("FIN3 parça 3_5.js",e)}
try{/* 3_6.js */
// 6 Nisan finali · yer karosu (A)
sahne2("n36karo",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),C=["#ffd8a8","#a5d8ff","#b2f2bb","#ffc9c9","#d0bfff"];zemin(x,200,"#f3ead9");for(let i=0;i<8;i++)for(let j=0;j<4;j++){x.strokeStyle="rgba(120,90,50,.2)";x.lineWidth=1.4;x.strokeRect(i*46-4,j*50,46,50)}
  v.L.forEach((n,i)=>{const X=54+i%4*84,Y=54+Math.floor(i/4)*92,dg=n===v.k;x.fillStyle=ac&&dg?"#ffe066":C[i%5];x.strokeStyle="#5d4a30";x.lineWidth=3;x.lineJoin="round";x.beginPath();for(let k=0;k<n;k++){const a=k/n*TAU-Math.PI/2+(n===4?Math.PI/4:0);x[k?"lineTo":"moveTo"](X+Math.cos(a)*33,Y+Math.sin(a)*33)}x.closePath();x.fill();x.stroke();if(g&&!S.as&&i===v.L.indexOf(v.k)||g&&S.as&&i===v.L.indexOf(v.k))for(let k=0;k<n;k++){const a=k/n*TAU-Math.PI/2+(n===4?Math.PI/4:0);Z.yazi(x,k+1,X+Math.cos(a)*(n<4?15:21),Y+Math.sin(a)*(n<4?15:21),17.2,"#c2410c")}})}});
F3.tnis3fide=r=>{for(let i=0;i<6;i++)r();const k=[3,4,5,6][(Math.floor(r()*97)+Math.floor(r()*89))%4],n=Z.ri(r,2,4),o=[3,4,5,6].filter(q=>q!==k),L=Z.karis(r,Array(n).fill(k).concat(Array.from({length:8-n},(_,i)=>o[i%3]))),AD={3:"üçgen",4:"kare",5:"beşgen",6:"altıgen"};return FN("A","n36karo",{L,k},
  SK("Banyonun zeminine sekiz karo dizildi.",`Karolardan kaçı ${AD[k]}?`,sayiSik2(r,n,n+2,[n+1,n-1,n+3]),[`${AD[k][0].toLocaleUpperCase("tr")+AD[k].slice(1)} kaç kenarlıdır?`,"Köşeleri sayılmış karoya bak. Aynısından kaç tane var?"],`${n} karo`),
  SK(`Zeminde ${n} ${AD[k]} karo var.`,`Bu ${n} karonun toplam kaç kenarı var?`,sayiSik2(r,n*k,n+k,[n*k+1,n*k-1,n*k+k]),["Bir karonun kaç kenarı var?",`Numaralı karoya bak. ${n} karo için çarp.`],`${n*k} kenar`),`${n} × ${k} = ${n*k} kenar`)};

}catch(e){console.error("FIN3 parça 3_6.js",e)}
try{/* 3_7.js */
// 7 Nisan finali · halı saçağı (C)
sahne2("n37hali",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),u=Math.min(230/v.w,120/v.h),W=v.w*u,H=v.h*u,X=180-W/2,Y=100-H/2;zemin(x,200,"#f3ead9");x.strokeStyle=ac?"#e8590c":"#b98a4a";x.lineWidth=2;for(let i=0;i<=W/7;i++){x.beginPath();x.moveTo(X+i*7,Y-9);x.lineTo(X+i*7,Y+H+9);x.stroke()}for(let i=0;i<=H/7;i++){x.beginPath();x.moveTo(X-9,Y+i*7);x.lineTo(X+W+9,Y+i*7);x.stroke()}x.fillStyle="#c2255c";x.fillRect(X,Y,W,H);x.strokeStyle="#ffe066";x.lineWidth=4;x.strokeRect(X+9,Y+9,W-18,H-18);x.fillStyle="#ffe066";x.beginPath();x.moveTo(180,Y+18);x.lineTo(180+W*.3,100);x.lineTo(180,Y+H-18);x.lineTo(180-W*.3,100);x.fill();
  Z.yazi(x,v.w+" m",180,Y-22,20,"#22314d");Z.yazi(x,v.h+" m",X-28,100,20,"#22314d");if(g||ac){Z.yazi(x,v.w+" m",180,Y+H+22,20,"#c2410c");Z.yazi(x,v.h+" m",X+W+30,100,20,"#c2410c")}if(g)isikKutu(x,X-6,Y-6,W+12,H+12,t,4)}});
F3.tnis3kar=r=>{for(let i=0;i<10;i++)r();let w,h;do{w=Z.ri(r,3,7);h=Z.ri(r,2,5)}while(w<=h);const C=2*(w+h);return FN("C","n37hali",{w,h},
  SK(`Halının kenarları ${w} metre ve ${h} metre. Çevresine saçak dikilecek.`,"Kaç metre saçak gerekir?",sayiSik2(r,C,w+h,[C+2,C-2,C+1,w*h]),["Saçak halının dört yanına da dikilir.","Yanan çevreyi dolaş, dört kenarı topla."],`${C} metre`),
  SK(`Saçak ${C} metre çıktı. Başka yoldan kontrol edelim.`,"Hangi işlem yine çevreyi verir?",bakariz(r,[`2 × ${w} + 2 × ${h}`,`${w} × ${h}`,`2 × ${w} + ${h}`]),["Uzun kenardan kaç tane, kısa kenardan kaç tane var?","Karşılıklı kenarları eşleştir."],`2 × ${w} + 2 × ${h} = ${C}`),`Çevre ${C} metre`)};

}catch(e){console.error("FIN3 parça 3_7.js",e)}
try{/* 3_8.js */
// 8 Nisan finali · yıldız haritası (A)
sahne2("n38yildiz",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,200,"#1b2250");for(let i=0;i<40;i++){x.fillStyle="rgba(255,255,255,.5)";x.fillRect((i*83)%360,(i*47)%200,1.6,1.6)}const P=v.P,n=P.length,k=ac?n:g?1:0;x.strokeStyle="#74c0fc";x.lineWidth=4;x.lineCap="round";x.beginPath();for(let i=0;i<k;i++){const q=P[i],w=P[(i+1)%n];x.moveTo(q[0],q[1]);x.lineTo(w[0],w[1])}x.stroke();P.forEach((q,i)=>{Z.spr(x,"hr_star",q[0],q[1],34);Z.yazi(x,i+1,q[0]+(q[0]>180?25:-25),q[1],20,"#fff")});if(g&&S.as)P.forEach(q=>isikKutu(x,q[0]-19,q[1]-19,38,38,t,19))}});
F3.tnis3saksi=r=>{for(let i=0;i<6;i++)r();const n=[4,5,6][(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%3],AD={4:"Dörtgen",5:"Beşgen",6:"Altıgen"},f=Z.ri(r,0,20)/20,P=Array.from({length:n},(_,i)=>{const a=i/n*TAU-Math.PI/2+f*.5,R=62+((i*7+Math.floor(f*9))%3)*8;return[Math.round(180+Math.cos(a)*R*1.6),Math.round(102+Math.sin(a)*R)]});return FN("A","n38yildiz",{P},
  SK(`Ada ${n} yıldızı sayı sırasıyla çizgiyle birleştirecek, sonra başa dönecek.`,"Hangi şekil oluşur?",bakariz(r,[AD[n]].concat([4,5,6].filter(q=>q!==n).map(q=>AD[q]))),["Son yıldızdan sonra çizgi nereye gidecek?","İlk çizgi hazır. Öbürlerini say."],AD[n]),
  SK(`${AD[n]} çizildi. Ada iki yıldız daha ekleyip yeniden birleştirdi.`,"Yeni şeklin kaç kenarı olur?",sayiSik2(r,n+2,n,[n+1,n+3]),["Her yıldız bir köşe olur.","Yanan yıldızları say, iki tane daha ekle."],`${n+2} kenar`),`${n} + 2 = ${n+2} kenar`)};

}catch(e){console.error("FIN3 parça 3_8.js",e)}
try{/* 3_9.js */
// 9 Nisan finali · kesilen kurabiye hamuru (A)
sahne2("n39hamur",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),n=v.n,X=180,Y=100,R=74,P=Array.from({length:n},(_,i)=>{const a=i/n*TAU-Math.PI/2+Math.PI/n;return[X+Math.cos(a)*R,Y+Math.sin(a)*R]});zemin(x,200,"#f3ead9");x.fillStyle="#e8c794";x.strokeStyle="#9c6b30";x.lineWidth=5;x.lineJoin="round";const yol=L=>{x.beginPath();L.forEach((q,i)=>x[i?"lineTo":"moveTo"](q[0],q[1]));x.closePath()};let L=P;if(ac){const a=P[0],o=P[n-1],b=P[1],k=.42,A=[a[0]+(o[0]-a[0])*k,a[1]+(o[1]-a[1])*k],B=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];if(son)L=[A,B].concat(P.slice(1));yol(L);x.fill();x.stroke();x.strokeStyle="#c2255c";x.lineWidth=4;x.setLineDash([7,5]);x.beginPath();x.moveTo(A[0]+(A[0]-B[0])*.25,A[1]+(A[1]-B[1])*.25);x.lineTo(B[0]+(B[0]-A[0])*.25,B[1]+(B[1]-A[1])*.25);x.stroke();x.setLineDash([]);if(g)isikKutu(x,a[0]-24,a[1]-24,48,48,t)}else{yol(P);x.fill();x.stroke()}
  if(g&&!S.as)P.forEach((p,i)=>{const q=P[(i+1)%n];Z.yazi(x,i+1,(p[0]+q[0])/2*.78+X*.22,(p[1]+q[1])/2*.78+Y*.22,19,"#c2410c")})}});
F3.tnis3bsek=r=>{for(let i=0;i<6;i++)r();const n=[3,8][(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%2],AD={3:"Üçgen",4:"Dörtgen",5:"Beşgen",6:"Altıgen",7:"Yedigen",8:"Sekizgen"};return FN("A","n39hamur",{n},
  SK("Annem kurabiye hamurunu şekildeki gibi kesti.","Hamur hangi biçimde?",bakariz(r,[n,n===3?4:7,n===3?5:6].map(q=>AD[q]+" biçiminde")),["Düz kenarları tek tek say.","Kenarlara numara kondu. Son numara kaç?"],AD[n]),
  SK("Can hamurun bir köşesini kesik çizgiden kesti.","Hamurun şimdi kaç kenarı var?",sayiSik2(r,n+1,n-1,[n,n+2]),["Köşe gidince yerine yeni bir kenar gelir.","Yanan köşeye bak. Eski kenarların hiçbiri tümüyle yok olmadı."],`${n+1} kenar`),`${n} kenar + 1 yeni kenar = ${n+1}`)};

}catch(e){console.error("FIN3 parça 3_9.js",e)}
try{/* 3_10.js */
// 10 Nisan finali · mahalle planı (B)
sahne2("n310plan",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),P=[[84,46],[276,46],[276,158],[84,158]],R=["hr_house","hr_school","hr_bus_stop","hr_fountain"];zemin(x,204,"#b9e09a");x.strokeStyle="#cfc8ba";x.lineWidth=20;x.strokeRect(84,46,192,112);x.strokeStyle="#fff";x.lineWidth=2;x.setLineDash([8,8]);x.strokeRect(84,46,192,112);x.setLineDash([]);const yl=(L,c)=>{x.strokeStyle=c;x.lineWidth=6;x.lineJoin="round";x.beginPath();L.forEach((i,k)=>x[k?"lineTo":"moveTo"](P[i][0],P[i][1]));x.stroke()};if(ac)yl([v.b,(v.b+1)%4,(v.b+2)%4],"#e8590c");if(g&&S.as)yl([v.b,(v.b+2)%4],"#6a3fe0");
  P.forEach((q,i)=>{const dx=i%3?42:-42;Z.spr(x,R[i],q[0]+dx,q[1]+4,40);const y=g&&!S.as&&(i===v.b||i===(v.b+1)%4||i===(v.b+2)%4);x.fillStyle=y?"#ffe066":"#fff";x.strokeStyle="#33415c";x.lineWidth=2.6;x.beginPath();x.arc(q[0],q[1],16,0,TAU);x.fill();x.stroke();Z.yazi(x,v.H[i],q[0],q[1]+1,20,"#22314d")})}});
F3.tnis3tab=r=>{for(let i=0;i<6;i++)r();const k=Z.ri(r,0,3),s=Z.sec(r,["ABCD","KLMN"]).split(""),H=s.slice(k).concat(s.slice(0,k)),b=Z.ri(r,0,3),h=i=>H[(b+i)%4];return FN("B","n310plan",{H,b},
  SK(`Can ${h(0)} köşesinde. ${h(1)} köşesinden geçip ${h(2)} köşesine gidecek.`,"Can hangi yolları kullanır?",bakariz(r,[`${h(0)}${h(1)} ve ${h(1)}${h(2)}`,`${h(0)}${h(3)} ve ${h(3)}${h(2)}`,`${h(1)}${h(2)} ve ${h(2)}${h(3)}`]),["Yolun adı iki ucundaki harflerdir.","Yanan üç köşeyi sırayla izle."],`${h(0)}${h(1)} ve ${h(1)}${h(2)}`),
  SK(`${h(0)} köşesinden ${h(2)} köşesine düz bir yol daha yapılacak.`,"Yeni yol şeklin nesi olur?",bakariz(r,["Köşegeni","Kenarı","Çevresi"]),["Bu iki köşe yan yana mı?","Mor çizgi şeklin içinden geçiyor."],"Köşegeni"),`${h(0)}${h(1)} kenar, ${h(0)}${h(2)} köşegen`)};

}catch(e){console.error("FIN3 parça 3_10.js",e)}
try{/* 3_11.js */
// 11 Nisan finali · terzi (A)
sahne2("n311terzi",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,196,"#fdeef4","#d9b27c",172);Z.nesne(x,"e_1f455",66,172,84);Z.nesne(x,"hr_scissors",318,172,46);x.fillStyle="#74c0fc";x.strokeStyle="#1c5fa8";x.lineWidth=2.4;x.fillRect(128,36,160,54);x.strokeRect(128,36,160,54);x.fillStyle="rgba(255,255,255,.35)";for(let i=0;i<5;i++)x.fillRect(136+i*32,36,10,54);x.fillStyle="#ffd43b";x.strokeStyle="#8a6a10";x.beginPath();x.rect(128,104,160,18);x.fill();x.stroke();for(let i=1;i<16;i++){x.fillStyle="#3b2a14";x.fillRect(128+i*10,104,1.4,i%5?7:12)}Z.yazi(x,ac?"2 m "+v.k+" cm":"kumaş",208,142,18.5,"#1f3a6e");if(g)S.as?isikKutu(x,140,128,136,28,t):isikKutu(x,124,100,168,26,t)}});
F3.tnis3arac=r=>{for(let i=0;i<7;i++)r();const k=(1+(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%9)*10,T=200+k;return FN("A","n311terzi",{k},
  SK("Terzi elbise dikmek için kumaşın boyunu ölçecek.","Terzi hangi aracı kullanmalı?",bakariz(r,["Bükülen şerit metre","Pergel","Terazi"]),["Kumaşın uzunluğu mu, kütlesi mi ölçülecek?","Yanan sarı araca bak. Üstünde çizgiler var."],"Şerit metre"),
  SK(`Kumaş 2 metre ${k} santimetre çıktı.`,"Kumaş kaç santimetredir?",sayiSik2(r,T,2+k,[T+10,T-10,T+100]),["1 metre kaç santimetre?","Yanan boyu düşün. İki metreyi santimetre yap, kalanı ekle."],`${T} santimetre`),`200 + ${k} = ${T} santimetre`)};

}catch(e){console.error("FIN3 parça 3_11.js",e)}
try{/* 3_12.js */
// 12 Nisan finali · kutu kaplama (B)
sahne2("n312kutu",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,200,"#fff4e0","#d9b27c",176);ma1Oyun.CIZ.cisim(x,v.c,96,172,v.c==="kup"?112:88);Z.yazi(x,v.ad,96,28,19,"#1f3a6e");const R=["#ff8787","#ff8787","#74c0fc","#74c0fc","#8ce99a","#8ce99a"],n=ac?6:g?2:0;for(let i=0;i<6;i++){const X=208+i%3*56,Y=52+Math.floor(i/3)*68,w=v.c==="kup"?42:i<2?30:46,h=v.c==="kup"?42:i<2?30:28;if(i<n){x.fillStyle=R[i];x.strokeStyle="#33415c";x.lineWidth=2;x.fillRect(X-w/2,Y-h/2,w,h);x.strokeRect(X-w/2,Y-h/2,w,h)}else{x.strokeStyle="#b9ae93";x.lineWidth=2;x.setLineDash([5,4]);x.strokeRect(X-20,Y-18,40,36);x.setLineDash([])}}if(ac)etiket(x,"bir yüz "+v.k+" süs",264,166,150,28,{px:PX,cizgi:"#c2255c",k:2.4});if(g)S.as?isikKutu(x,189,152,150,28,t):isikKutu(x,182,30,108,44,t)}});
F3.tnis3yuz=r=>{for(let i=0;i<6;i++)r();const c=(Math.floor(r()*97)+Math.floor(r()*89))%2?"kup":"dik",ad={kup:"Küp kutu",dik:"Dikdörtgen prizma kutu"}[c],k=Z.ri(r,2,5);return FN("B","n312kutu",{c,k,ad:{kup:"küp kutu",dik:"kutu"}[c]},
  SK(`${ad} renkli kâğıtla kaplanacak. Her yüze bir kâğıt gerekiyor.`,"Kaç kâğıt kesilmeli?",sayiSik2(r,6,4,[5,8,7]),["Alt ve üst yüzü de unutma.","İki yüz hazır. Karşılıklı kaç çift yüz var?"],"6 kâğıt"),
  SK(`6 yüzün her birine ${k} süs yapıştırılacak.`,"Toplam kaç süs gerekir?",sayiSik2(r,6*k,6+k,[6*k+k,6*k-k,6*k+1]),["Her yüzde aynı sayıda süs var.",`Yanan sayıyı 6 ile çarp.`],`${6*k} süs`),`6 × ${k} = ${6*k} süs`)};

}catch(e){console.error("FIN3 parça 3_12.js",e)}
try{/* 3_13.js */
// 13 Nisan finali · parkta koşu (C)
sahne2("n313kosu",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X=70,Y=40,W=214,H=112;zemin(x,200,"#a9d98a");x.strokeStyle="#e8835a";x.lineWidth=20;x.lineJoin="round";x.strokeRect(X,Y,W,H);x.strokeStyle="#fff";x.lineWidth=2;x.setLineDash([9,7]);x.strokeRect(X,Y,W,H);x.setLineDash([]);Z.spr(x,"hr_fountain",130,96,46);Z.spr(x,"hr_deciduous_tree",232,94,48);Z.spr(x,"girl",X+(ac?0:0),Y,34);Z.yazi(x,v.w+" m",180,18,19,"#22314d");Z.yazi(x,v.h+" m",334,96,19,"#22314d");Z.yazi(x,v.w+" m",180,178,19,"#22314d");Z.yazi(x,v.h+" m",34,96,19,"#22314d");if(g){if(S.as)etiket(x,"1 tur "+v.C+" m",180,60,130,28,{px:18,cizgi:"#ffb020",k:3.4});else isikKutu(x,X-13,Y-13,W+26,H+26,t)}}});
F3.tnis3yol=r=>{for(let i=0;i<6;i++)r();let w,h,n;do{w=Z.ri(r,4,9)*10;h=Z.ri(r,2,5)*10;n=Z.ri(r,2,3)}while(w<=h||2*(w+h)*n>600);const C=2*(w+h);return FN("C","n313kosu",{w,h,C},
  SK("Ada parkın çevresindeki yolda bir tur koştu.","Ada kaç metre koştu?",sayiSik2(r,C,w+h,[C+10,C-10,C+20,C-20]),["Bir turda dört kenardan da geçilir.","Yanan yolu izle, dört sayıyı topla."],`${C} metre`),
  SK(`Bir tur ${C} metre dedik. Kontrol edelim.`,"Hangi işlem aynı sonucu verir?",bakariz(r,[`${w} + ${h} + ${w} + ${h}`,`${w} + ${h}`,`${w} + ${h} + ${w}`]),["Koşarken kaç kenardan geçti?","Karşılıklı kenarlar eşit, dördü de toplanır."],"Dört kenarın toplamı"),`${w} + ${h} + ${w} + ${h} = ${C} metre`)};

}catch(e){console.error("FIN3 parça 3_13.js",e)}
try{/* 3_14.js */
// 14 Nisan finali · pencere camı (C)
sahne2("n314cam",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,196,"#fff4e0","#d9b27c",178);x.fillStyle="#a5d8ff";x.strokeStyle="#8a5a2b";x.lineWidth=8;x.fillRect(104,40,152,116);x.strokeRect(104,40,152,116);x.lineWidth=5;x.beginPath();x.moveTo(180,40);x.lineTo(180,156);x.moveTo(104,98);x.lineTo(256,98);x.stroke();Z.spr(x,"hr_potted_plant",300,146,54);const n=ac||g?v.k:0;for(let i=0;i<n;i++){const w=152/v.k;x.fillStyle="#ffa94d";x.strokeStyle="#5d3616";x.lineWidth=1.8;x.beginPath();x.roundRect(104+i*w+1,14,w-2,18,6);x.fill();x.stroke()}if(ac)Z.yazi(x,"1 karış = "+v.c+" cm",180,169,16.5,"#22314d");else Z.yazi(x,"pencerenin eni",180,169,18,"#1f3a6e");if(g)S.as?isikKutu(x,96,158,168,22,t):isikKutu(x,102,11,156,24,t,5)}});
F3.tnis3olc=r=>{for(let i=0;i<6;i++)r();const k=Z.ri(r,5,8),c=Z.sec(r,[12,15,20]),T=k*c;return FN("C","n314cam",{k,c},
  SK("Can pencerenin enini karışıyla ölçüyor.","Pencerenin eni kaç karış?",sayiSik2(r,k,k+2,[k+1,k-1,k-2]),["Karışlar uç uca dizilir.","Yanan karışları soldan sağa say."],`${k} karış`),
  SK(`Can'ın bir karışı ${c} santimetre. Pencere ${k} karış.`,"Metreyle ölçse kaç santimetre bulmalı?",sayiSik2(r,T,k+c,[T+c,T-c,T+10]),["Her karış aynı uzunlukta.",`${c} santimetreyi ${k} kez say.`],`${T} santimetre`),`${k} × ${c} = ${T} santimetre`)};

}catch(e){console.error("FIN3 parça 3_14.js",e)}
try{/* 3_15.js */
// 15 Nisan finali · geri dönüşüm şişeleri (A)
sahne2("n315sise",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),C=["#74c0fc","#ffa94d","#ffd43b","#ff8787","#da77f2"],w=344/v.L.length;zemin(x,200,"#eef7f0","#d9d2c3",156);v.L.forEach((q,i)=>{const X=8+(i+.5)*w,h=[0,54,72,0,84,0,94,0,106][q],b=[0,26,32,0,38,0,42,0,46][q],Y=158,az=q<4;x.fillStyle=ac&&az?"#51cf66":C[i%5];x.strokeStyle="#33415c";x.lineWidth=2.4;x.beginPath();x.moveTo(X-b*.24,Y-h);x.lineTo(X+b*.24,Y-h);x.lineTo(X+b*.24,Y-h*.8);x.lineTo(X+b/2,Y-h*.66);x.lineTo(X+b/2,Y);x.lineTo(X-b/2,Y);x.lineTo(X-b/2,Y-h*.66);x.lineTo(X-b*.24,Y-h*.8);x.closePath();x.fill();x.stroke();const T={1:"çeyrek L",2:"yarım L",4:"1 L",6:"1,5 L",8:"2 L"}[q];Z.yazi(x,T==="1,5 L"?"1 buçuk":T.split(" ")[0],X,172,PX,"#22314d");Z.yazi(x,"litre",X,190,PX,"#22314d");if(g&&(S.as?az:q===4))isikKutu(x,X-w/2+3,Y-h-8,w-6,h+10,t)});if(ac)etiket(x,"küçük şişeler: her biri 2 puan",180,18,280,28,{px:PX,cizgi:"#22b573",k:2.4})}});
F3.tnis3kant=r=>{for(let i=0;i<6;i++)r();const n=2+(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%2,A=n===2?[1,2]:Z.sec(r,[[1,2,2],[1,1,2]]),L=Z.karis(r,A.concat([4],n===2?[6,8]:[Z.sec(r,[6,8])]));return FN("A","n315sise",{L},
  SK("Okul geri dönüşüm için boş pet şişe topladı.","Kaç şişe 1 litreden az alıyor?",sayiSik2(r,n,5-n,[n+1,n-1,n+2]),["1 litrelik şişe, 1 litreden az sayılmaz.","Yanan 1 litrelik şişeden küçük olanları say."],`${n} şişe`),
  SK(`${n} küçük şişenin her biri 2 puan kazandırıyor.`,"Küçük şişelerden kaç puan gelir?",sayiSik2(r,2*n,n+2===2*n?n:n+2,[2*n+1,2*n-1,2*n+2]),["Her şişe için iki puan yaz.","Yanan şişeleri ikişer say."],`${2*n} puan`),`${n} × 2 = ${2*n} puan`)};

}catch(e){console.error("FIN3 parça 3_15.js",e)}
try{/* 3_16.js */
// 16 Nisan finali · mozaik tepsi (B)
sahne2("n316mozaik",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),u=46,X0=180-v.n*u/2,Y0=100-v.m*u/2;zemin(x,200,"#f3ead9");x.fillStyle="#8a5526";x.beginPath();x.roundRect(X0-12,Y0-12,v.n*u+24,v.m*u+24,10);x.fill();for(let i=0;i<v.n;i++)for(let j=0;j<v.m;j++){const X=X0+i*u,Y=Y0+j*u,bl=ac||g&&i+j===0;x.fillStyle="#fff";x.fillRect(X,Y,u,u);if(bl){[["#74c0fc",[[0,0],[1,0],[0,1]]],["#ffd43b",[[1,0],[1,1],[0,1]]]].forEach(([c,P])=>{x.fillStyle=c;x.beginPath();P.forEach((q,k)=>x[k?"lineTo":"moveTo"](X+q[0]*u,Y+q[1]*u));x.closePath();x.fill();x.strokeStyle="#33415c";x.lineWidth=1.6;x.stroke()})}x.strokeStyle="#33415c";x.lineWidth=2;x.strokeRect(X,Y,u,u)}if(g)isikKutu(x,S.as?X0:X0,Y0,S.as?v.n*u:u,S.as?v.m*u:u,t,4)}});
F3.tnis3sres=r=>{for(let i=0;i<8;i++)r();const [n,m]=[[3,2],[4,2],[5,2],[3,3],[4,3],[5,3]][(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%6],K=n*m;return FN("B","n316mozaik",{n,m},
  SK(`Tepside ${K} eş kare var. Can onları üçgen camlarla kaplayacak.`,"Kaç üçgen gerektiğini nasıl buluruz?",bakariz(r,["Kare sayısını 2 ile çarparız.","Kare sayısına 2 ekleriz.","Kare sayısını 2'ye böleriz."]),["Bir kareyi eğik çizgiyle ayırınca ne olur?","Yanan kareyi say. İçinde kaç üçgen var?"],"Kare sayısını 2 ile çarparız"),
  SK(`Her kareye iki üçgen cam yapıştırılacak. Tepside ${K} kare var.`,"Kaç üçgen cam gerekir?",sayiSik2(r,2*K,K+2,[2*K+1,2*K-1,2*K+2,2*K-2]),["Üçgenleri ikişer ikişer say.","Yanan karelerin hepsinde ikişer üçgen var."],`${2*K} üçgen`),`${K} × 2 = ${2*K} üçgen`)};

}catch(e){console.error("FIN3 parça 3_16.js",e)}
try{/* 3_17.js */
// 17 Nisan finali · araba yıkama (C)
sahne2("n317kova",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X=30,w=104,T=180,H=140;zemin(x,200,"#eef2fb","#b9b09c",180);const s=son?v.a-v.b:v.a;x.fillStyle="#fff";x.strokeStyle="#33415c";x.lineWidth=3;x.beginPath();x.moveTo(X,T-H-17);x.lineTo(X+w,T-H-17);x.lineTo(X+w-10,T);x.lineTo(X+10,T);x.closePath();x.fill();x.save();x.clip();x.fillStyle="#4dabf7";x.fillRect(X,T-H*s/v.mx,w,H);x.restore();x.stroke();for(let i=0;i<=v.mx/v.ad;i++){const q=i*v.ad,Y=T-H*q/v.mx,b=i%2===0;x.fillStyle="#22314d";x.fillRect(X+w-(b?30:18)-8,Y-1,b?30:18,2);if(b&&q)Z.yazi(x,q,X+w-54,Y,18,"#22314d")}Z.yazi(x,"litre",X+w/2,11,PX,"#22314d");Z.nesne(x,"hr_automobile",264,182,118);if(ac)etiket(x,"kullanılan "+v.b+" litre",250,40,190,30,{px:18,cizgi:"#c2255c",k:2.4});if(g)S.as?isikKutu(x,155,25,190,30,t):isikKutu(x,X-2,T-H*s/v.mx-13,w+4,26,t,6)}});
F3.tnis3sev=r=>{for(let i=0;i<6;i++)r();const ad=Z.sec(r,[2,5]),mx=ad*10,a=ad*(5+(Math.floor(r()*97)+Math.floor(r()*89))%5),b0=Z.ri(r,3,a-2),b=b0*2===a?b0+1:b0,K=a-b;return FN("C","n317kova",{ad,mx,a,b},
  SK("Babam araba yıkamak için fıçıya su doldurdu.","Fıçıda kaç litre su var?",sayiSik2(r,a,a/ad,[a+ad,a-ad,a+1,a-1]),["Çizgilerin arası kaç litre?","Yanan su yüzeyinin yanındaki sayılara bak."],`${a} litre`),
  SK(`Fıçıda ${a} litre su vardı, ${b} litresi kullanıldı. ${K} litre kaldı dedik.`,"Hangi işlem bunu doğrular?",bakariz(r,[`${K} + ${b} = ${a}`,`${a} + ${b} = ${a+b}`,`${a} + ${K} = ${a+K}`]),["Kalan su ile kullanılan suyu birleştirsek ne olur?","Yanan sayıyı kalan suya ekle."],`${K} + ${b} = ${a}`),`${a} − ${b} = ${K} litre`)};

}catch(e){console.error("FIN3 parça 3_17.js",e)}
try{/* 3_18.js */
// 18 Nisan finali · kule yapımı (A)
sahne2("n318kule",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),C=ma1Oyun.CIZ;zemin(x,204,"#eef7f0","#d9b27c",180);v.L.forEach((k,i)=>{const X=36+i*51;C.cisim(x,k,X,184,31);if(g&&!S.as&&k==="kure")isikKutu(x,X-22,146,44,44,t)});if(ac)for(let i=0;i<v.n;i++){C.cisim(x,"kup",300,176-i*30,38);}else{x.fillStyle="#7c5cff";x.strokeStyle="#33415c";x.lineWidth=2.4;x.beginPath();x.moveTo(272,184);x.quadraticCurveTo(274,142,300,140);x.quadraticCurveTo(326,142,328,184);x.closePath();x.fill();x.stroke();Z.nesne(x,"girl",300,146,58)}if(ac&&g)isikKutu(x,272,176-v.n*30-10,56,v.n*30+16,t);Z.yazi(x,ac?"küplerle kule":"kule malzemesi",ac?130:130,40,20,"#1f3a6e")}});
F3.tnis3bilm=r=>{for(let i=0;i<6;i++)r();const n=3+(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%3,k=Z.ri(r,2,5);return FN("A","n318kule",{n,L:Z.karis(r,["kure","kup","dik","sil","kare"])},
  SK("Ada cisimleri üst üste koyup kule yapacak.","Hangi cismin üstüne bir şey konamaz?",bakariz(r,["Kürenin","Küpün","Kare prizmanın"]),["Üstüne koymak için düz bir yüz gerekir.","Yanan cismin düz yüzü var mı?"],"Kürenin"),
  SK(`Ada ${n} küple kule yaptı. Bir küpün boyu ${k} santimetre.`,"Kule kaç santimetre oldu?",sayiSik2(r,n*k,n+k,[n*k+k,n*k-k,n*k+1]),["Küpler üst üste, boyları eklenir.",`Yanan ${n} küpü ${Z.ek(k,"er")} say.`],`${n*k} santimetre`),`${n} × ${k} = ${n*k} santimetre`)};

}catch(e){console.error("FIN3 parça 3_18.js",e)}
try{/* 3_19.js */
// 19 Nisan finali · fener iskeleti (B)
sahne2("n319fener",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),K=v.k,X=K?92:80,Y=172,w=K?92:104,h=K?92:0,d=44;zemin(x,204,"#1f2a4d","#3a4570",178);const V=K?[[X,Y],[X+w,Y],[X+w,Y-h],[X,Y-h],[X+d,Y-d*.6],[X+w+d,Y-d*.6],[X+w+d,Y-h-d*.6],[X+d,Y-h-d*.6]]:[[X,Y],[X+w,Y],[X+w/2,Y-86],[X+62,Y-36],[X+w+62,Y-36],[X+w/2+62,Y-122]],E=K?[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]:[[0,1],[1,2],[2,0],[3,4],[4,5],[5,3],[0,3],[1,4],[2,5]],gr=K?4:3;x.save();const G=x.createRadialGradient(X+w/2+20,Y-60,6,X+w/2+20,Y-60,80);G.addColorStop(0,"rgba(255,226,130,.75)");G.addColorStop(1,"rgba(255,210,90,0)");x.fillStyle=G;x.beginPath();x.arc(X+w/2+20,Y-60,80,0,TAU);x.fill();x.restore();E.forEach((q,i)=>{const s=Math.floor(i/gr);x.strokeStyle=(g&&!S.as||ac)?["#ff8787","#74c0fc","#8ce99a"][s]:"#ffe8b0";x.lineWidth=6;x.lineCap="round";x.beginPath();x.moveTo(V[q[0]][0],V[q[0]][1]);x.lineTo(V[q[1]][0],V[q[1]][1]);x.stroke()});V.forEach(q=>{x.fillStyle="#fff";x.beginPath();x.arc(q[0],q[1],5,0,TAU);x.fill()});if(ac){etiket(x,"1 çubuk",298,54,96,28,{px:18,cizgi:"#e08a00",k:2.4});etiket(x,v.c+" cm",298,86,96,28,{px:18,cizgi:"#e08a00",k:2.4})}if(g&&S.as)isikKutu(x,248,38,100,64,t)}});
F3.tnis3eks=r=>{for(let i=0;i<6;i++)r();const k=(Math.floor(r()*97)+Math.floor(r()*89))%2,n=k?12:9,c=Z.ri(r,3,9);return FN("B","n319fener",{k,c},
  SK(`Can ${k?"küp":"üçgen prizma"} biçiminde bir fener iskeleti yapıyor.`,"Kaç çubuk gerektiğini nasıl buluruz?",bakariz(r,["Ayrıtları gruplayıp sayarız.","Yalnız köşeleri sayarız.","Yalnız yüzleri sayarız."]),["Her çubuk iki köşeyi birleştirir.","Aynı renk çubuklar bir grup. Grupları topla."],"Ayrıtları gruplayıp sayarız"),
  SK(`İskelette ${n} çubuk var. Her çubuk ${c} santimetre.`,"Toplam kaç santimetre çubuk gerekir?",sayiSik2(r,n*c,n+c,[n*c+c,n*c-c,n*c+1]),["Çubukların hepsi aynı boyda.",`${c} santimetreyi ${n} kez say.`],`${n*c} santimetre`),`${n} × ${c} = ${n*c} santimetre`)};

}catch(e){console.error("FIN3 parça 3_19.js",e)}
try{/* 3_20.js */
// 20 Nisan finali · piknik ayranı (C)
sahne2("n320ayran",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),n=v.n,w=Math.min(50,330/n);zemin(x,200,"#dff0e2","#8fcf83",150);x.fillStyle="#ff8787";x.beginPath();x.moveTo(20,192);x.lineTo(60,122);x.lineTo(300,122);x.lineTo(340,192);x.closePath();x.fill();x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=7;for(let i=1;i<6;i++){x.beginPath();x.moveTo(60+i*40,122);x.lineTo(20+i*53,192);x.stroke()}for(let i=0;i<n;i++){const X=180+(i-(n-1)/2)*w;x.fillStyle="#fff";x.strokeStyle="#33415c";x.lineWidth=2.4;x.beginPath();x.moveTo(X-w*.36,86);x.lineTo(X+w*.36,86);x.lineTo(X+w*.28,150);x.lineTo(X-w*.28,150);x.closePath();x.fill();x.stroke();x.fillStyle="#d0ebff";x.fillRect(X-w*.32,100,w*.64,6);if((ac||g)&&i%2===0&&i<n-1)isikKutu(x,X-w*.44,78,w*1.88,80,t,8)}etiket(x,"her bardak yarım litre",180,34,220,30,{px:18,cizgi:"#6a3fe0",k:2.4});}});
F3.tnis3pay=r=>{for(let i=0;i<6;i++)r();const n=[4,5,6,7,8][(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%5],lt=v=>{const q=Math.floor(v/2);return v%2?q+" buçuk litre":q+" litre"};return FN("C","n320ayran",{n},
  SK(`Piknikte ${n} bardak ayran var. Her bardak yarım litre.`,"Toplam kaç litre ayran var?",bakariz(r,[lt(n),n+" litre",lt(n+2)]),["İki yarım litre kaç litre eder?","Yanan bardaklar ikişer ikişer 1 litre."],lt(n)),
  SK(`Bütün ayranı ${lt(n)} bulduk. Kontrol edelim.`,`Toplam neden ${n} litre olamaz?`,bakariz(r,["Her bardak 1 litreden az.","Bardakların hepsi eş.","Ayran bardaktan taşar."]),["Bir bardak 1 litre alsaydı toplam kaç litre olurdu?","Yanan iki bardak birlikte ancak 1 litre ediyor."],"Her bardak 1 litreden az"),`${n} yarım litre = ${lt(n)}`)};

}catch(e){console.error("FIN3 parça 3_20.js",e)}
try{/* 3_21.js */
// 21 Nisan finali · akvaryum (B)
sahne2("n321akv",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X=130,Y=172,w=196,h=124,o=son?1:v.b/v.a;zemin(x,200,"#eef2fb","#a8743a",174);x.fillStyle="#f4fbff";x.strokeStyle="#33415c";x.lineWidth=4;x.beginPath();x.rect(X,Y-h,w,h);x.fill();x.fillStyle="#74c0fc";x.fillRect(X+2,Y-(h-16)*o,w-4,(h-16)*o-2);x.fillStyle="#f1dca8";x.fillRect(X+2,Y-14,w-4,12);x.strokeRect(X,Y-h,w,h);x.strokeStyle="#c2255c";x.lineWidth=2.4;x.setLineDash([7,6]);x.beginPath();x.moveTo(X,Y-h+16);x.lineTo(X+w,Y-h+16);x.stroke();x.setLineDash([]);ma1Oyun.CIZ.spr(x,"hr_tropical_fish",X+70,Y-40,38);ma1Oyun.CIZ.spr(x,"hr_fish",X+140,Y-34,34);etiket(x,"dolunca "+v.a+" L",228,24,140,27,{px:18,cizgi:"#c2255c",k:2.4});etiket(x,"şimdi "+(son?v.a:v.b)+" L",66,60,108,28,{px:18,cizgi:"#2f74c4",k:2.4});Z.nesne(x,"hr_bucket",64,172,58);if(ac)etiket(x,"kova "+v.k+" L",66,96,108,28,{px:18,cizgi:"#495057",k:2.4});if(g)S.as?isikKutu(x,30,110,68,68,t):isikKutu(x,X-2,Y-h+14,w+4,(h-16)*(1-o)+4,t,4)}});
F3.tnis3faz=r=>{for(let i=0;i<6;i++)r();let k,n,b;do{k=Z.sec(r,[3,4,6]);n=9+(Math.floor(r()*97)+Math.floor(r()*89))%2;b=Z.ri(r,6,25)}while(k*n+b>84||k*n===b);const f=k*n,a=f+b;return FN("B","n321akv",{a,b,k},
  SK(`Akvaryum ${a} litre alıyor, içinde ${b} litre su var.`,"Eksik suyu nasıl buluruz?",bakariz(r,[`${Z.ek(a,"den")} ${Z.ek(b,"i")} çıkarırız.`,`${a} ile ${Z.ek(b,"i")} toplarız.`,`${Z.ek(a,"i")} 2'ye böleriz.`]),["Boş kalan yer ne kadar?","Yanan boşluk eksik suyu gösteriyor. Farkı düşün."],`${Z.ek(a,"den")} ${Z.ek(b,"i")} çıkarırız`),
  SK(`Akvaryuma ${f} litre su daha gerekiyor. Kova ${k} litrelik.`,"Kaç kova su eklenmeli?",sayiSik2(r,n,f-k,[n+1,n-1,n+2]),["Eksik suyun içinde kaç kova var?",`${Z.ek(k,"er")} sayarak ${Z.ek(f,"e")} ulaş.`],`${n} kova`),`${a} − ${b} = ${f}, ${f} ÷ ${k} = ${n} kova`)};

}catch(e){console.error("FIN3 parça 3_21.js",e)}
try{/* 3_22.js */
// 22 Nisan finali · süt bardakları (A)
sahne2("n322sut",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,200,"#eef2fb","#d9b27c",174);x.strokeStyle="#33415c";x.lineWidth=2.6;x.lineJoin="round";if(!ma1Oyun.CIZ.spr(x,"mr_sutKutu",62,116,126,{yon:"h"})){[["#fff",[[26,92],[76,92],[76,178],[26,178]]],["#d7e3f0",[[76,92],[98,82],[98,168],[76,178]]],["#74c0fc",[[26,92],[76,92],[70,66],[34,66]]],["#4a9be0",[[76,92],[98,82],[84,62],[70,66]]],["#e7f1fb",[[34,66],[70,66],[84,62],[84,52],[70,56],[34,56]]]].forEach(([c,P])=>{x.fillStyle=c;x.beginPath();P.forEach((q,i)=>x[i?"lineTo":"moveTo"](q[0],q[1]));x.closePath();x.fill();x.stroke()});x.fillStyle="#74c0fc";x.fillRect(28,150,47,27);}Z.yazi(x,"süt",62,142,21,"#fff");etiket(x,"süt "+v.L+" litre",70,30,122,29,{px:18,cizgi:"#6a3fe0",k:2.4});const n=ac?v.n:2,ko=v.n/2;for(let i=0;i<v.n;i++){const X=136+(i%ko)*29,Y=112+Math.floor(i/ko)*66,d=i<n;x.fillStyle=d?"#fff":"rgba(255,255,255,.35)";x.strokeStyle="#33415c";x.lineWidth=2.2;if(!d)x.setLineDash([4,4]);x.beginPath();x.moveTo(X-12,Y-44);x.lineTo(X+12,Y-44);x.lineTo(X+9,Y);x.lineTo(X-9,Y);x.closePath();if(d||g)x.fill();if(d||g)x.stroke();x.setLineDash([]);if(ac&&d){x.fillStyle="#cfe3f5";x.beginPath();x.moveTo(X-10.6,Y-34);x.lineTo(X+10.6,Y-34);x.lineTo(X+8.2,Y-2);x.lineTo(X-8.2,Y-2);x.closePath();x.fill()}}etiket(x,"bardak yarım litre",250,30,186,29,{px:18,cizgi:"#e08a00",k:2.4});if(g&&!S.as)isikKutu(x,121,62,59,56,t);if(ac&&g)isikKutu(x,121,62,ko*29+1,122,t)}});
F3.tnis3kova=r=>{for(let i=0;i<6;i++)r();const L=6+(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%3,n=L*2;let k;do k=2+(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%(n-3);while(n-k===k);return FN("A","n322sut",{L,n},
  SK(`Annem ${L} litre sütü yarım litrelik bardaklara dolduruyor.`,"Kaç bardak dolar?",sayiSik2(r,n,L,[n+1,n-1,n+2]),["Bir litreden kaç bardak çıkar?","Yanan iki bardak 1 litre. Her litre için iki bardak say."],`${n} bardak`),
  SK(`${n} bardak süt doldu. ${k} kişi birer bardak içti.`,"Kaç bardak süt kaldı?",sayiSik2(r,n-k,k,[n-k+1,n-k-1,n-k+2]),["İçilen bardakları ayır.",`Yanan bardaklardan ${k} tanesini çıkar.`],`${n-k} bardak`),`${L} litre = ${n} bardak, ${n} − ${k} = ${n-k}`)};

}catch(e){console.error("FIN3 parça 3_22.js",e)}
try{/* 3_23.js */
// 23 Nisan finali · bayram fenerleri (B)
sahne2("n323fener",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),C=ma1Oyun.CIZ;zemin(x,200,"#cfe9fb","#8fcf83",172);x.strokeStyle="#8a5a2b";x.lineWidth=3;x.beginPath();x.moveTo(0,26);x.quadraticCurveTo(180,46,360,26);x.stroke();C.bayrak(x,20,30,24);C.bayrak(x,304,30,24);for(let i=0;i<v.n;i++){const w=Math.min(74,230/v.n),X=180+(i-(v.n-1)/2)*w,s=w-24;x.strokeStyle="#8a5a2b";x.lineWidth=2;x.beginPath();x.moveTo(X,38);x.lineTo(X,74);x.stroke();C.cisim(x,"kup",X,74+s,s,{c:[["#ffd76a","#f3b52e","#c98a12"],["#ffb3c6","#ff8fab","#d9577a"],["#a5d8ff","#74c0fc","#2f7fc0"]][i%3]});if(g&&(S.as||i===0))isikKutu(x,X-s/2-6,70,s+12,s+10,t)}etiket(x,ac?"bir fenerde 8 köşe":"her köşeye 1 ponpon",180,162,200,30,{px:18,cizgi:"#c2255c",k:2.4})}});
F3.tnis3arik=r=>{for(let i=0;i<11;i++)r();const n=[3,4,5][(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%3];return FN("B","n323fener",{n},
  SK(`Sınıf bayram için ${n} küp fener yaptı. Her köşeye bir ponpon asılacak.`,"Gereken ponponları nasıl buluruz?",bakariz(r,["Bir fenerin köşelerini sayar, fener sayısıyla çarparız.","Bir fenerin yüzlerini sayar, fener sayısıyla çarparız.","Yalnız fenerleri sayarız."]),["Ponpon yüze mi, köşeye mi asılıyor?","Yanan fenerde kaç ponpon olur? Öbürleri de aynı."],"Köşeleri fener sayısıyla çarparız"),
  SK(`Bir fenerin 8 köşesi var. ${n} fener yapıldı.`,"Kaç ponpon gerekir?",sayiSik2(r,8*n,6*n,[8*n+8,8*n-8,8*n+1]),["Fenerlerin hepsi aynı.","Yanan her fener için 8 say."],`${8*n} ponpon`),`${n} × 8 = ${8*n} ponpon`)};

}catch(e){console.error("FIN3 parça 3_23.js",e)}
try{/* 3_24.js */
// 24 Nisan finali · oyun zarı (C)
sahne2("n324zar",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,200,"#eef2fb","#d9b27c",176);for(let i=0;i<v.n;i++){const w=Math.min(92,320/v.n),X=180+(i-(v.n-1)/2)*w;Z.nesne(x,"hr_game_die",X,176,w-16);if(g&&(S.as||i===0))isikKutu(x,X-w/2+4,176-w+10,w-8,w-8,t)}etiket(x,"her yüze 1 çıkartma",180,30,206,30,{px:18,cizgi:"#6a3fe0",k:2.4});if(ac)etiket(x,"1 zarda "+(son?6:"?")+" yüz",180,66,150,28,{px:18,cizgi:"#e08a00",k:2.4})}});
F3.tnis3toh=r=>{for(let i=0;i<9;i++)r();const n=2+(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%4,K=6*n;return FN("C","n324zar",{n},
  SK(`Ada ${n} büyük zarın her yüzüne bir çıkartma yapıştıracak.`,"Ada'ya kaç çıkartma gerekir?",sayiSik2(r,K,8*n,[K+6,K-6,K+1,4*n]),["Bir zarın kaç yüzü var? Alttakini de unutma.","Yanan zarın yüzlerini say, zar sayısıyla çarp."],`${K} çıkartma`),
  SK(`${n} zar için ${K} çıkartma bulduk. Kontrol edelim.`,"Hangi işlem bir zarın yüz sayısını verir?",bakariz(r,[`${K} ÷ ${n}`,`${K} − ${n}`,`${K} + ${n}`]),["Çıkartmaları zarlara eşit dağıtsak ne buluruz?","Çarpmayı bölmeyle geri çevir."],`${K} ÷ ${n} = 6`),`${n} × 6 = ${K} çıkartma`)};

}catch(e){console.error("FIN3 parça 3_24.js",e)}
try{/* 3_25.js */
// 25 Nisan finali · karton kutu bandı (B)
sahne2("n325bant",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X=30,Y=170,w=96,h=84,d=48,e=30,V=[[X,Y],[X+w,Y],[X+w,Y-h],[X,Y-h],[X+d,Y-e],[X+w+d,Y-e],[X+w+d,Y-h-e],[X+d,Y-h-e]];zemin(x,200,"#fbeed3","#cda878",178);[["#d9a86a",[0,1,2,3]],["#e8c794",[3,2,6,7]],["#b98148",[1,5,6,2]]].forEach(([c,P])=>{x.fillStyle=c;x.beginPath();P.forEach((n,k)=>x[k?"lineTo":"moveTo"](V[n][0],V[n][1]));x.closePath();x.fill();x.strokeStyle="#6b4320";x.lineWidth=2;x.stroke()});const L=[[3,2],[2,6],[6,7],[7,3]];L.forEach(([i,j],k)=>{const y=ac||g;x.strokeStyle=y?"#e8590c":"rgba(232,89,12,.0)";x.lineWidth=8;x.lineCap="round";x.beginPath();x.moveTo(V[i][0],V[i][1]);x.lineTo(V[j][0],V[j][1]);x.stroke()});etiket(x,"bir ayrıt "+v.a+" cm",278,60,144,30,{px:18,cizgi:"#6a3fe0",k:2.4});if(ac)etiket(x,"üst yüz 4 ayrıt",278,100,144,30,{px:PX,cizgi:"#e8590c",k:2.4});if(g&&S.as)isikKutu(x,206,45,144,30,t)}});
F3.tnis3ug=r=>{for(let i=0;i<6;i++)r();const a=[15,20,25,30,35][(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%5];return FN("B","n325bant",{a},
  SK("Küp kutunun yalnız üst yüzünün çevresine bant çekilecek.","Bant kaç ayrıttan geçer?",sayiSik2(r,4,12,[3,5,6]),["Üst yüz bir karedir.","Turuncu çizgileri say."],"4 ayrıt"),
  SK(`Bant 4 ayrıttan geçecek. Bir ayrıt ${a} santimetre.`,"Kaç santimetre bant gerekir?",sayiSik2(r,4*a,4+a,[4*a+5,4*a-5,4*a+a]),["Dört ayrıtın boyu da aynı.","Yanan sayıyı dört kez topla."],`${4*a} santimetre`),`4 × ${a} = ${4*a} santimetre`)};

}catch(e){console.error("FIN3 parça 3_25.js",e)}
try{/* 3_26.js */
// 26 Nisan finali · perde kumaşı (A)
sahne2("n326kumas",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),U=300/Math.max(v.o,v.h),k=(Y,n,c,s)=>{x.fillStyle=c;x.strokeStyle="#33415c";x.lineWidth=2.4;x.fillRect(28,Y,n*U,34);x.strokeRect(28,Y,n*U,34);x.strokeStyle="rgba(0,0,0,.25)";x.lineWidth=1.4;for(let i=1;i<n;i++){x.beginPath();x.moveTo(28+i*U,Y);x.lineTo(28+i*U,Y+9);x.stroke()}Z.yazi(x,s,180,Y-14,18,"#1f3a6e")};zemin(x,200,"#fdeef4");k(44,v.h,"#ffd8a8","tahmin "+v.h+" metre");k(118,v.o,"#a5d8ff","ölçüm "+v.o+" metre");if(g||ac){const mn=Math.min(v.h,v.o),mx=Math.max(v.h,v.o);isikKutu(x,28+mn*U,v.h>v.o?42:116,(mx-mn)*U,38,t,4)}if(ac)etiket(x,"1 metre "+v.f+" lira",180,178,170,29,{px:18,cizgi:"#c2255c",k:2.4})}});
F3.tnis3tah=r=>{for(let i=0;i<7;i++)r();let h,o,f;do{o=Z.ri(r,7,12);h=o+Z.sec(r,[-4,-3,-2,2,3,4]);f=Z.sec(r,[20,30,40,50])}while(h<5||Math.abs(o-h)*f>200);const k=Math.abs(o-h),c=h<o;return FN("A","n326kumas",{h,o,f},
  SK(`Annem perde için ${h} metre kumaş tahmin etti. Ölçünce ${o} metre çıktı.`,"Tahmin ölçümden ne kadar farklı?",bakariz(r,[`${k} metre ${c?"az":"çok"}`,`${k} metre ${c?"çok":"az"}`,`${h+o} metre ${c?"az":"çok"}`]),["İki kumaştan hangisi daha uzun?","Yanan parça aradaki fark. Metrelerini say."],`${k} metre ${c?"az":"çok"}`),
  SK(`Fark ${k} metre. Kumaşın metresi ${f} lira.`,"Bu fark kaç lira eder?",sayiSik2(r,k*f,k+f,[k*f+f,k*f-f,k*f+10]),["Farktaki her metre için aynı parayı say.",`${f} lirayı ${k} kez topla.`],`${k*f} lira`),`${k} × ${f} = ${k*f} lira`)};

}catch(e){console.error("FIN3 parça 3_26.js",e)}
try{/* 3_27.js */
// 27 Nisan finali · okul sahnesi (C)
sahne2("n327sahne",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X=70,W=220,Y=62,H=84;zemin(x,200,"#4a2f4f");x.fillStyle="#7a1f3d";x.fillRect(0,0,FW,18);for(let i=0;i<12;i++){x.beginPath();x.arc(15+i*30,18,15,0,Math.PI);x.fill()}x.fillStyle="#d9a86a";x.fillRect(X,Y,W,H);x.strokeStyle="rgba(120,75,30,.4)";x.lineWidth=1.4;for(let i=1;i<8;i++){x.beginPath();x.moveTo(X,Y+i*10.5);x.lineTo(X+W,Y+i*10.5);x.stroke()}x.strokeStyle="#ffd43b";x.lineWidth=5;x.strokeRect(X,Y,W,H);if(ac||g)for(let i=0;i<20;i++){const p=(i/20+t/900)%1*2*(W+H),q=p<W?[X+p,Y]:p<W+H?[X+W,Y+p-W]:p<2*W+H?[X+W-(p-W-H),Y+H]:[X,Y+H-(p-2*W-H)];x.fillStyle=i%2?"#fff":"#ff8787";x.beginPath();x.arc(q[0],q[1],5,0,TAU);x.fill()}Z.spr(x,"girl",150,102,42);Z.spr(x,"boy",210,102,42);Z.yazi(x,v.w+" m",180,43,18,"#fff");Z.yazi(x,v.h+" m",X+W+32,104,19,"#fff");if(g)isikKutu(x,X-6,Y-6,W+12,H+12,t);if(ac)etiket(x,"çevre "+v.C+" m",180,176,150,29,{px:18,cizgi:"#22b573",k:2.4})}});
F3.tnis3adim=r=>{for(let i=0;i<7;i++)r();const w=6+(Math.floor(r()*97)+Math.floor(r()*89))%5,h=Z.ri(r,3,5),C=2*(w+h);return FN("C","n327sahne",{w,h,C},
  SK(`Okul sahnesi ${w} metre uzun, ${h} metre geniş. Çevresine ışık dizilecek.`,"Kaç metre ışık gerekir?",sayiSik2(r,C,w+h,[C+2,C-2,C+1,C-1]),["Işıklar dört kenardan da geçer.","Yanan çevreyi dolaş, dört kenarı topla."],`${C} metre`),
  SK(`Işıklar için ${C} metre bulduk. Kontrol edelim.`,"Çevrenin yarısı hangi işlemle bulunur?",bakariz(r,[`${w} + ${h}`,`${w} × ${h}`,`${w} − ${h}`]),["Çevrede iki uzun, iki kısa kenar var. Yarısında ne olur?","Bir uzun, bir kısa kenarı birleştir."],`${w} + ${h} = ${w+h}`),`2 × ${w+h} = ${C} metre`)};

}catch(e){console.error("FIN3 parça 3_27.js",e)}
try{/* 3_28.js */
// 28 Nisan finali · kitap kaplama (A)
sahne2("n328kap",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),u=17,W=v.w*u,H=v.h*u,X=112-W/2,Y=100-H/2;zemin(x,200,"#eef2fb","#d9b27c",190);x.fillStyle="#4263eb";x.fillRect(X,Y,W,H);x.strokeStyle="#1f2f7a";x.lineWidth=3;x.strokeRect(X,Y,W,H);x.fillStyle="#fff";x.fillRect(X+W*.2,Y+H*.24,W*.6,H*.24);Z.yazi(x,"KİTAP",X+W/2,Y+H*.36+1,17.2,"#1f3a6e");const n=2*(v.w+v.h),m=ac?n:g?v.w:3;for(let i=0;i<m;i++){let p=i+.5,q,d;if(p<v.w){q=[X+p*u,Y-9];d=0}else if((p-=v.w)<v.h){q=[X+W+9,Y+p*u];d=1}else if((p-=v.h)<v.w){q=[X+W-p*u,Y+H+9];d=0}else{p-=v.w;q=[X-9,Y+H-p*u];d=1}x.save();x.translate(q[0],q[1]);if(d)x.rotate(Math.PI/2);x.strokeStyle="#e8590c";x.lineWidth=2.4;x.beginPath();x.roundRect(-7.5,-4,15,8,4);x.stroke();x.beginPath();x.moveTo(-4,0);x.lineTo(5,0);x.stroke();x.restore()}etiket(x,"üst kenar "+v.w+" ataş",276,50,152,29,{px:PX,cizgi:"#e8590c",k:2.4});etiket(x,"yan kenar "+v.h+" ataş",276,88,152,29,{px:PX,cizgi:"#e8590c",k:2.4});if(ac)etiket(x,"1 ataş "+v.k+" cm",276,140,152,29,{px:PX,cizgi:"#6a3fe0",k:2.4});if(g)S.as?isikKutu(x,200,125,152,30,t):(isikKutu(x,200,35,152,30,t),isikKutu(x,200,73,152,30,t))}});
F3.tnis3atas=r=>{for(let i=0;i<8;i++)r();const w=4+(Math.floor(r()*97)+Math.floor(r()*89))%3,h=w+Z.ri(r,1,3),k=Z.ri(r,3,4),n=2*(w+h);return FN("A","n328kap",{w,h,k},
  SK("Can kitabının çevresini ataşla ölçüyor. İki kenarı ölçtü.","Kitabın çevresi kaç ataş eder?",sayiSik2(r,n,w+h,[n+1,n-1,n+2,n-2]),["Karşılıklı kenarlar aynı uzunlukta.","Yanan iki sayıdan ikişer tane topla."],`${n} ataş`),
  SK(`Kitabın çevresi ${n} ataş. Bir ataş ${k} santimetre.`,"Çevre kaç santimetre eder?",sayiSik2(r,n*k,n+k,[n*k+k,n*k-k,n*k+1]),["Her ataş aynı uzunlukta.",`Yanan sayıyı ${n} kez say.`],`${n*k} santimetre`),`${n} × ${k} = ${n*k} santimetre`)};

}catch(e){console.error("FIN3 parça 3_28.js",e)}
try{/* 3_29.js */
// 29 Nisan finali · resim çerçevesi (B)
sahne2("n329cerceve",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),u=Math.min(150/v.w,112/v.h),W=v.w*u,H=v.h*u,X=126-W/2,Y=100-H/2;zemin(x,200,"#fbeed3");x.fillStyle="#cfe9fb";x.fillRect(X,Y,W,H);x.fillStyle="#8fcf83";x.fillRect(X,Y+H*.62,W,H*.38);Z.spr(x,"hr_house",126,100,Math.min(W,H)*.5);x.strokeStyle=ac?"#c98f52":"rgba(201,143,82,.45)";x.lineWidth=12;x.strokeRect(X,Y,W,H);Z.yazi(x,v.w+" cm",126,Y-22,18,"#22314d");Z.yazi(x,v.h+" cm",X+W+44,100,18,"#22314d");if(ac)etiket(x,"çıta "+v.L+" cm",290,164,124,29,{px:18,cizgi:"#e08a00",k:2.4});if(g){isikKutu(x,X-10,Y-10,W+20,H+20,t);if(S.as)isikKutu(x,228,149,124,30,t)}}});
F3.tnis3cit=r=>{for(let i=0;i<7;i++)r();let w,h,L;do{w=Z.ri(r,4,8)*5;h=Z.ri(r,3,6)*5;L=2*(w+h)+Z.sec(r,[10,15,25,30])}while(w<=h||L>180);const C=2*(w+h),k=L-C;return FN("B","n329cerceve",{w,h,L},
  SK("Resim için tahta çıtadan bir çerçeve yapılacak.","Kaç santimetre çıta gerektiğini nasıl buluruz?",bakariz(r,["Dört kenarın uzunluğunu toplarız.","Yalnız iki kenarı toplarız.","Uzun kenardan kısa kenarı çıkarırız."]),["Çerçeve resmin hangi kenarlarında olur?","Yanan çevreyi parmağınla dolaş."],"Dört kenarı toplarız"),
  SK(`Çerçeve için ${C} santimetre gerekiyor. Elimizde ${L} santimetrelik çıta var.`,"Kaç santimetre çıta artar?",sayiSik2(r,k,k+10,[k+5,k-5,k+1]),["Eldeki çıtadan gerekeni ayır.","Yanan sayıdan çerçevenin çevresini çıkar."],`${k} santimetre`),`${L} − ${C} = ${k} santimetre`)};

}catch(e){console.error("FIN3 parça 3_29.js",e)}
try{/* 3_30.js */
// 30 Nisan finali · masa kenar bandı (C)
sahne2("n330masa",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),u=Math.min(62,300/v.n),X=180-v.n*u/2,Y=74;zemin(x,200,"#eef7f0");for(let i=0;i<v.n;i++){x.fillStyle=i%2?"#ffd8a8":"#ffe8cc";x.fillRect(X+i*u,Y,u,u);x.strokeStyle="#8a5a2b";x.lineWidth=2;x.strokeRect(X+i*u,Y,u,u)}if(ac||g){x.strokeStyle="#e8590c";x.lineWidth=6;x.strokeRect(X,Y,v.n*u,u)}Z.yazi(x,v.n+" kare masa yan yana",180,34,20,"#1f3a6e");Z.yazi(x,"her masanın kenarı "+v.k+" metre",180,Y+u+30,18,"#5d3616");if(g){if(S.as)for(let i=1;i<v.n;i++)isikKutu(x,X+i*u-6,Y+5,12,u-10,t,5);else isikKutu(x,X-6,Y-6,v.n*u+12,u+12,t)}}});
F3.tnis3tas=r=>{for(let i=0;i<6;i++)r();const n=[6,7][(Math.floor(r()*97)+Math.floor(r()*89))%2],k=Z.ri(r,1,2),C=(2*n+2)*k;return FN("C","n330masa",{n,k},
  SK(`${n} kare masa yan yana dizildi. Dış kenarlarına koruyucu bant yapışacak.`,"Kaç metre bant gerekir?",sayiSik2(r,C,4*n*k,[C+k,C-k,C+2*k]),["Masaların birbirine değdiği yere bant gerekmez.","Yanan dış kenarları dolaşarak say."],`${C} metre`),
  SK(`Masalar için ${C} metre bant bulduk. Kontrol edelim.`,"Bant neden her masa için ayrı ayrı hesaplanmaz?",bakariz(r,["Bitişen kenarlar dışarıda kalmaz.","Masalar kare değildir.","Bant çok kısadır."]),["Masalar ayrıyken kaç kenar dışarıdaydı?","İki masanın arasındaki çizgiye bak."],"Bitişen kenarlar dışarıda kalmaz"),`${2*n+2} dış kenar, ${C} metre`)};

}catch(e){console.error("FIN3 parça 3_30.js",e)}
try{/* 4_1.js */
// 1 Nisan finali · kamp çadırı (A)
sahne2("n41cadir",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),u=Math.min(150/v.b,46),B=v.b*u,h=Math.sqrt(v.k*v.k-v.b*v.b/4)*u,s=Math.min(1,118/h),W=B*s,H=h*s,X=180,Y=168;zemin(x,200,"#cfe9fb","#93c870",150);Z.nesne(x,"hr_evergreen_tree",44,168,72);Z.nesne(x,"hr_deciduous_tree",322,168,66);x.fillStyle="#ffa94d";x.strokeStyle="#8a4a10";x.lineWidth=5;x.lineJoin="round";x.beginPath();x.moveTo(X-W/2,Y);x.lineTo(X,Y-H);x.lineTo(X+W/2,Y);x.closePath();x.fill();x.stroke();x.fillStyle="#8a4a10";x.beginPath();x.moveTo(X-W*.13,Y);x.lineTo(X,Y-H*.5);x.lineTo(X+W*.13,Y);x.fill();
  Z.yazi(x,v.k+" m",X-W/4-32,Y-H/2-8,20,"#22314d");Z.yazi(x,v.k+" m",X+W/4+32,Y-H/2-8,20,"#22314d");Z.yazi(x,v.b+" m",X,Y+17,20,"#22314d");if(g){isikKutu(x,X-W/4-58,Y-H/2-22,52,28,t);isikKutu(x,X+W/4+6,Y-H/2-22,52,28,t);if(S.as)isikKutu(x,X-26,Y+4,52,27,t)}}});
F3.tnis4ucgen=r=>{for(let i=0;i<6;i++)r();let k,b;do{k=Z.ri(r,3,6);b=Z.ri(r,2,7)}while(2*k+b>12||b===k||b>=2*k-1||b>k+2);const T=2*k+b;return FN("A","n41cadir",{k,b},
  SK("Çadırın ön yüzü üçgen biçiminde. Kenarları şekilde yazıyor.","Bu üçgen hangi türdendir?",bakariz(r,["İkizkenar","Eşkenar","Çeşitkenar"]),["Kenarların kaçı birbirine eşit?","Yanan iki kenarı karşılaştır."],"İkizkenar"),
  SK("Üçgenin bütün kenarlarına ışıklı şerit çekilecek.","Kaç metre şerit gerekir?",sayiSik2(r,T,k+b,[T+1,T-1,T+2,3*k]),["Şerit üç kenarı da dolaşır.","Yanan üç kenarı topla."],`${T} metre`),`${k} + ${k} + ${b} = ${T} metre`)};

}catch(e){console.error("FIN3 parça 4_1.js",e)}
try{/* 4_2.js */
// 2 Nisan finali · katlanmış kâğıt (B)
sahne2("n42kagit",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),u=30,X0=180,Y0=22;zemin(x,200,"#fff4e0","#d9b27c",186);const kar=(s,al)=>{x.save();x.globalAlpha=al;for(let i=0;i<4;i++)for(let j=0;j<5;j++){const X=s>0?X0+i*u:X0-(i+1)*u,Y=Y0+j*u;x.fillStyle="#fffef8";x.fillRect(X,Y,u,u);x.strokeStyle="#d8cfb8";x.lineWidth=1;x.strokeRect(X,Y,u,u)}v.L.forEach(([i,j])=>{const X=s>0?X0+i*u:X0-(i+1)*u;x.fillStyle="#7a5ab0";x.fillRect(X+1,Y0+j*u+1,u-2,u-2)});x.restore()};kar(-1,1);if(ac||g)kar(1,ac?1:.35);
  x.strokeStyle="#c2255c";x.lineWidth=4;x.setLineDash([8,6]);x.beginPath();x.moveTo(X0,12);x.lineTo(X0,180);x.stroke();x.setLineDash([]);if(!ac&&!g)Z.nesne(x,"hr_scissors",286,140,64);if(g)S.as?isikKutu(x,X0+2,Y0-2,u*4,u*5+4,t,5):isikKutu(x,X0-u*4-2,Y0-2,u*4,u*5+4,t,5)}});
F3.tnis4sim=r=>{for(let i=0;i<6;i++)r();const n=9+(Math.floor(r()*97)+Math.floor(r()*89))%2;let L;do{L=[[0,Z.ri(r,0,4)]];while(L.length<n){const p=Z.sec(r,L),q=Z.sec(r,[[p[0]+1,p[1]],[p[0]-1,p[1]],[p[0],p[1]+1],[p[0],p[1]-1]]);if(q[0]<0||q[0]>3||q[1]<0||q[1]>4||L.some(z=>z.join()===q.join()))continue;L.push(q)}}while(new Set(L.map(q=>q[0])).size<2);return FN("B","n42kagit",{L},
  SK(`Can kâğıdı ikiye katladı, bir yüzünden ${n} kare kesti. Kâğıdı açacak.`,"Öbür yarıda delikler nerede olur?",bakariz(r,["Katlama çizgisine aynı uzaklıkta","Katlama çizgisine daha yakın","Kâğıdın yalnız üst köşesinde"]),["Kâğıt katlıyken makas iki katı birden keser.","Yanan yarının eşini karşıda düşün."],"Çizgiye aynı uzaklıkta"),
  SK(`Can kâğıdı açtı. Bir yarıda ${n} kare delik vardı.`,"Açık kâğıtta toplam kaç kare delik var?",sayiSik2(r,2*n,n,[2*n+1,2*n-1,2*n+2,2*n-2]),["Öbür yarıda da aynı sayıda delik açıldı.","Yanan yarıdaki delikleri say, öbürüne ekle."],`${2*n} kare`),`${n} + ${n} = ${2*n} kare delik`)};

}catch(e){console.error("FIN3 parça 4_2.js",e)}
try{/* 4_3.js */
// 3 Nisan finali · park krokisi (A)
sahne2("n43park",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),P=[[96,44],[264,44],[264,160],[96,160]];zemin(x,204,"#a9d98a");x.fillStyle="#c8e8a8";x.fillRect(96,44,168,116);x.strokeStyle="#e8d3a0";x.lineWidth=14;x.strokeRect(96,44,168,116);const cz=(i,j,c)=>{x.strokeStyle=c;x.lineWidth=6;x.beginPath();x.moveTo(P[i][0],P[i][1]);x.lineTo(P[j][0],P[j][1]);x.stroke()};if(ac)cz(v.i,(v.i+1)%4,"#e8590c");if(son)cz(v.i,(v.i+2)%4,"#6a3fe0");Z.spr(x,"hr_fountain",180,102,54);P.forEach((q,i)=>{const X=q[0]+(i%3?28:-28),b=[i===v.i,i===(v.i+(S.as?2:1))%4];x.fillStyle=g&&(b[0]||b[1])?"#ffe066":"#fff";x.strokeStyle="#33415c";x.lineWidth=2.6;x.beginPath();x.arc(X,q[1],17,0,TAU);x.fill();x.stroke();Z.yazi(x,v.H[i],X,q[1]+1,20,"#22314d")})}});
F3.tnis4kh=r=>{for(let i=0;i<6;i++)r();const s=Z.sec(r,["KLMN","ABCD","PRST"]).split(""),k=Z.ri(r,0,3),H=s.slice(k).concat(s.slice(0,k)),i=Z.ri(r,0,3),a=H[i],b=H[(i+1)%4],c=H[(i+2)%4],d=H[(i+3)%4];return FN("A","n43park",{H,i},
  SK(`Parkın köşelerine harf verildi. Ada ${a} köşesinden ${b} köşesine kenardan yürüdü.`,"Ada hangi kenarda yürüdü?",bakariz(r,[a+b+" kenarı",a+c+" kenarı",c+d+" kenarı"]),["Yürüdüğü yolun iki ucunda hangi harfler var?","Yanan iki harfi yan yana yaz."],`${a+b} kenarı`),
  SK(`Can ${a} köşesinden ${c} köşesine parkın içinden geçti.`,"Can'ın yolu şeklin nesidir?",bakariz(r,["Köşegeni","Kenarı","Köşesi"]),["Bu iki köşe yan yana mı, karşılıklı mı?","Yanan iki harfi düz bir çizgiyle birleştir."],"Köşegeni"),`${a+b} kenar, ${a+c} köşegen`)};

}catch(e){console.error("FIN3 parça 4_3.js",e)}
try{/* 4_4.js */
// 4 Nisan finali · zar (C)
sahne2("n44zar",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),nk=(X,Y,n,u)=>{const P={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};x.fillStyle="#22314d";(P[n]||[]).forEach(q=>{x.beginPath();x.arc(X+q[0]*u*.26,Y+q[1]*u*.26,u*.085,0,TAU);x.fill()})},u=50,K=[[1,0,v.a[0]],[0,1,v.a[1]],[1,1,v.a[2]],[2,1,7-v.a[1]],[3,1,7-v.a[2]],[1,2,7-v.a[0]]];zemin(x,200,"#eef2fb");K.forEach(([i,j,n],k)=>{const X=80+i*u,Y=26+j*u,q=k===5;x.fillStyle=q&&!ac?"#fff3bf":ac&&(k===0||k===5)?"#d3f9d8":"#fff";x.strokeStyle="#33415c";x.lineWidth=2.6;x.fillRect(X,Y,u,u);x.strokeRect(X,Y,u,u);q&&!ac?Z.yazi(x,"?",X+u/2,Y+u/2+1,26,"#c2410c"):nk(X+u/2,Y+u/2,n,u)});if(g){isikKutu(x,80+u,26,u,u,t,4);if(S.as)isikKutu(x,80+u,26+2*u,u,u,t,4);}}});
F3.tnis4sut=r=>{for(let i=0;i<6;i++)r();let a;do a=[1,2,3].map(()=>Z.ri(r,1,6));while(new Set(a.map(q=>Math.min(q,7-q))).size<3);const n=7-a[0];return FN("C","n44zar",{a},
  SK("Zarın karşılıklı yüzlerindeki noktalar toplam 7 eder.","Soru işaretli yüzde kaç nokta var?",sayiSik2(r,n,a[0]===n?n+1:a[0],[n+1,n-1,n+2,n-2].filter(q=>q>0&&q<7)),["Bu yüzün karşısı hangisi? Zarı aklında katla.","Yanan yüz onun karşısı. Noktaları 7'ye tamamla."],`${n} nokta`),
  SK(`Karşılıklı iki yüzde ${a[0]} ve ${n} nokta bulduk.`,"Zarın altı yüzünde toplam kaç nokta olmalı?",sayiSik2(r,21,7,[18,24,14]),["Kaç çift karşılıklı yüz var?","Yanan çift 7 ediyor. Üç çifti topla."],"21 nokta"),`3 × 7 = 21 nokta`)};

}catch(e){console.error("FIN3 parça 4_4.js",e)}
try{/* 4_5.js */
// 5 Nisan finali · büyük harfler (A)
sahne2("n45harf",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,196,"#eef2fb");x.fillStyle="#2f5d50";x.strokeStyle="#8a5a2b";x.lineWidth=6;x.beginPath();x.roundRect(12,12,336,172,8);x.fill();x.stroke();v.L.forEach((h,i)=>{const X=70+i*110,sc=ac&&h===v.b;if(sc){x.fillStyle="rgba(255,224,102,.22)";x.fillRect(X-46,26,92,144)}Z.yazi(x,h,X,102,104,sc?"#ffe066":"#fff");if(g&&!S.as){x.strokeStyle="#ffb020";x.lineWidth=3;x.setLineDash([7,6]);x.beginPath();x.moveTo(X,30);x.lineTo(X,168);x.moveTo(X-44,98);x.lineTo(X+44,98);x.stroke();x.setLineDash([])}if(sc&&(son||g)){x.strokeStyle="#ff8787";x.lineWidth=3.4;x.setLineDash([7,6]);x.beginPath();x.moveTo(X,30);x.lineTo(X,168);x.stroke();x.setLineDash([])}})}});
F3.tnis4fsim=r=>{for(let i=0;i<7;i++)r();const y=Z.sec(r,["F","G","J","L","P","R"]),k=Z.sec(r,["H","I"]),b=Z.sec(r,["A","M","T","U","V","Y"]),L=Z.karis(r,[y,k,b]);return FN("A","n45harf",{L,b},
  SK("Öğretmen tahtaya üç büyük harf yazdı.","Hangi harfin simetri doğrusu yoktur?",{siklar:L.slice(),dogru:L.indexOf(y)},["Harfi ortadan katlayınca iki yarı aynı mı?","Kesik çizgilerin iki yanını karşılaştır."],`${y} harfi`),
  SK(`Şimdi yalnız ${b} harfine bakalım.`,`${b} harfinin kaç simetri doğrusu var?`,bakariz(r,["1","2","4"]),["Önce yukarıdan aşağı, sonra yandan yana katla.","Kesik çizgiden katla. Yandan yana katlasan da çakışır mı?"],"1 simetri doğrusu"),`${y} harfinin yok, ${b} harfinin 1 tane`)};

}catch(e){console.error("FIN3 parça 4_5.js",e)}
try{/* 4_6.js */
// 6 Nisan finali · vida ölçümü (C)
sahne2("n46vida",{H:190,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),U=4.9,X0=26,CY=98;zemin(x,190,"#f3ead9","#c98f52",176);x.fillStyle="#adb5bd";x.strokeStyle="#495057";x.lineWidth=2.4;x.beginPath();x.rect(X0,40,10,46);x.fill();x.stroke();x.beginPath();x.moveTo(X0+10,52);x.lineTo(X0+v.L*U-14,52);x.lineTo(X0+v.L*U,63);x.lineTo(X0+v.L*U-14,74);x.lineTo(X0+10,74);x.closePath();x.fill();x.stroke();for(let q=X0+20;q<X0+v.L*U-18;q+=9){x.beginPath();x.moveTo(q,52);x.lineTo(q+6,74);x.stroke()}x.strokeStyle="#c2255c";x.setLineDash([4,3]);x.beginPath();x.moveTo(X0+v.L*U,34);x.lineTo(X0+v.L*U,CY);x.stroke();x.setLineDash([]);
  x.fillStyle="#ffe08a";x.strokeStyle="#a87414";x.lineWidth=2;x.beginPath();x.roundRect(8,CY,344,56,5);x.fill();x.stroke();for(let m=0;m<=60;m++){x.fillStyle="#3b2a14";x.fillRect(X0+m*U-.7,CY,m%10?1.3:2.2,m%10===0?25:m%5===0?18:11);if(m%10===0)Z.yazi(x,m/10,X0+m*U,CY+39,19,"#3b2a14")}Z.yazi(x,"cm",338,CY+14,16.5,"#3b2a14");const c=Math.floor(v.L/10)*10;if(g)S.as?(isikKutu(x,X0,CY-2,c*U,30,t,4)):isikKutu(x,X0+c*U,CY-2,10*U,30,t,4);if(ac)Z.yazi(x,v.L+" mm",230,20,20,"#1f7a55")}});
F3.tnis4cet=r=>{for(let i=0;i<6;i++)r();let L;do L=Z.ri(r,23,57);while(L%10===0||L%10===5||L%10===Math.floor(L/10));const c=Math.floor(L/10),m=L%10;return FN("C","n46vida",{L},
  SK("Babam bir vidanın boyunu cetvelle ölçüyor.","Vidanın boyu kaç milimetre?",sayiSik2(r,L,c+m,[L+1,L-1,L+10,L-10]),["1 santimetre kaç milimetre eder?","Yanan bölümdeki küçük çizgileri say."],`${L} milimetre`),
  SK(`Vidayı ${L} milimetre bulduk. Kontrol edelim.`,"Bu boy başka nasıl yazılır?",bakariz(r,[`${c}\u00A0cm ${m}\u00A0mm`,`${m}\u00A0cm ${c}\u00A0mm`,`${L} cm`]),["Kaç tam santimetre geçtik?","Yanan bölüm tam santimetreler. Kalan çizgileri ekle."],`${c} cm ${m} mm`),`${L} mm = ${c} cm ${m} mm`)};

}catch(e){console.error("FIN3 parça 4_6.js",e)}
try{/* 4_7.js */
// 7 Nisan finali · nakış iplikleri (B)
sahne2("n47iplik",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),R=["#e03131","#1c7ed6","#2f9e44"];zemin(x,196,"#fff4e0");v.L.forEach(([ad,s,b],i)=>{const Y=38+i*56;ma1Oyun.CIZ.spr(x,"hr_yarn",40,Y,42,{renk:["kirmizi","mavi","yesil"][i]});x.strokeStyle=R[i];x.lineWidth=5;x.beginPath();const w=ac?60+b/v.mx*170:190;for(let q=0;q<=w;q+=6)x[q?"lineTo":"moveTo"](66+q,Y+16+Math.sin(q/9)*3);x.stroke();etiket(x,ad+": "+(ac?b+" cm":s),190,Y-8,200,28,{px:18,cizgi:R[i],k:2.4});if(g&&(S.as||s.includes("m")&&!s.endsWith("cm")||s.includes(" m ")))isikKutu(x,90,Y-22,200,28,t)})}});
F3.tnis4srl=r=>{for(let i=0;i<6;i++)r();let q;do{const m=Z.ri(r,2,4);q=[m*100+Z.ri(r,1,9)*5,m*100-Z.ri(r,1,9)*5,m*100+Z.ri(r,1,9)*5]}while(new Set(q).size<3);const mt=v=>Math.floor(v/100)+" m "+v%100+" cm",A=Z.karis(r,["Kırmızı","Mavi","Yeşil"].map((_,i)=>i)),N=["Kırmızı","Mavi","Yeşil"],T=[mt(q[0]),q[1]+" cm",q[2]+" cm"],L=[0,1,2].map(i=>[N[i],T[A[i]],q[A[i]]]),bb=Math.max(...q),d=L.findIndex(z=>z[2]===bb);return FN("B","n47iplik",{L,mx:bb},
  SK("Babaannemin üç nakış ipliği var. Boyları şekilde yazıyor.","En uzununu bulmak için önce ne yaparız?",bakariz(r,["Boyları aynı birime çeviririz.","Sayısı en büyük olanı seçeriz.","Bütün boyları toplarız."]),["Metre ile santimetre doğrudan karşılaştırılır mı?","Yanan boyu santimetre olarak düşün."],"Aynı birime çeviririz"),
  SK("Bütün boylar santimetre oldu.","En uzun iplik hangi renk?",{siklar:N,dogru:d},["Üç sayının yüzlüklerini, sonra onluklarını karşılaştır.","Yanan üç sayıdan en büyüğünü bul."],N[d]),`En uzun: ${N[d]}, ${bb} cm`)};

}catch(e){console.error("FIN3 parça 4_7.js",e)}
try{/* 4_8.js */
// 8 Nisan finali · fayans döşeme (A)
sahne2("n48fayans",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),u=30,X0=180-v.n*u/2,Y0=24;zemin(x,200,"#f3ead9");for(let i=0;i<v.n;i++)for(let j=0;j<v.m;j++){const D=j<v.d;x.fillStyle=D?((i+j)%2?"#74c0fc":"#a5d8ff"):"#fff";x.strokeStyle="#6b7680";x.lineWidth=1.4;if(!D&&!son)x.setLineDash([4,4]);if(D||son){if(!D)x.fillStyle="#b2f2bb";x.fillRect(X0+i*u,Y0+j*u,u,u)}x.strokeRect(X0+i*u,Y0+j*u,u,u);x.setLineDash([])}x.strokeStyle="#33415c";x.lineWidth=3.4;x.strokeRect(X0,Y0,v.n*u,v.m*u);Z.yazi(x,"hepsi eş kare fayans",180,190,17.2,"#5d3616");if(g)S.as?isikKutu(x,X0,Y0+v.d*u,v.n*u,(v.m-v.d)*u,t,4):(isikKutu(x,X0,Y0-2,v.n*u,6,t,3),isikKutu(x,X0-3,Y0,6,v.m*u,t,3))}});
F3.tnis4bsek=r=>{for(let i=0;i<6;i++)r();const h3=k=>(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%k,[m,n]=[[3,3],[4,7],[5,5],[3,6],[4,4],[5,8],[3,8],[5,9]][h3(8)],d=1+h3(m-1);const kr=n===m,K=n*(m-d);return FN("A","n48fayans",{n,m,d},
  SK("Mutfak duvarına eş kare fayanslar döşeniyor.","Döşenecek yerin biçimi hangisidir?",bakariz(r,[kr?"Kare":"Dikdörtgen",kr?"Dikdörtgen":"Kare","Üçgen"]),["Bir kenarda kaç fayans, öbür kenarda kaç fayans var?","Yanan iki kenardaki fayansları say."],kr?"Kare":"Dikdörtgen"),
  SK(`Fayansların ${d} sırası döşendi. Her sırada ${n} fayans var.`,"Kaç fayans daha gerekir?",sayiSik2(r,K,n*d===K?n*m:n*d,[K+1,K-1,K+n,K-2]),["Boş kalan sıraları say.","Yanan boşluktaki sıra sayısını bir sıradaki fayansla çarp."],`${K} fayans`),`${m-d} × ${n} = ${K} fayans`)};

}catch(e){console.error("FIN3 parça 4_8.js",e)}
try{/* 4_9.js */
// 9 Nisan finali · makas ağzı (A)
sahne2("n49makas",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),d=(ac?v.b:v.a)*Math.PI/360,X=130,Y=100,bic=(s)=>{const A=s*d;x.save();x.translate(X,Y);x.rotate(-A);x.fillStyle="#ced4da";x.strokeStyle="#495057";x.lineWidth=2.4;x.beginPath();x.moveTo(0,-7);x.lineTo(92,-2);x.lineTo(98,2);x.lineTo(0,7);x.closePath();x.fill();x.stroke();x.strokeStyle=s>0?"#e03131":"#1c7ed6";x.lineWidth=8;x.beginPath();x.moveTo(0,0);x.lineTo(-36,0);x.stroke();x.beginPath();x.arc(-52,0,16,0,TAU);x.stroke();x.restore()};zemin(x,196,"#eef2fb");bic(1);bic(-1);x.fillStyle="rgba(255,176,32,.45)";x.strokeStyle="#e8590c";x.lineWidth=2.4;x.beginPath();x.moveTo(X,Y);x.arc(X,Y,44,-d,d);x.closePath();x.fill();x.stroke();x.fillStyle="#fff";x.beginPath();x.arc(X,Y,7,0,TAU);x.fill();x.stroke();if(g){x.save();x.translate(X,Y);x.rotate(d);x.strokeStyle="#2b8a3e";x.lineWidth=3.4;x.setLineDash([6,5]);x.strokeRect(0,-70,70,70);x.setLineDash([]);x.restore();Z.yazi(x,"kare köşe",62,182,PX,"#2b8a3e")}}});
F3.tnis4atb=r=>{for(let i=0;i<6;i++)r();const dr=(Math.floor(r()*97)+Math.floor(r()*89))%2,a=dr?Z.sec(r,[40,50,60]):90,b=Z.sec(r,[115,125,135]);return FN("A","n49makas",{a,b},
  SK("Berber makasının ağzı şekildeki kadar açıldı.","Makasın ağzı hangi açıya benziyor?",bakariz(r,dr?["Dar açı","Dik açı","Geniş açı"]:["Dik açı","Dar açı","Geniş açı"]),["Açıyı bir kâğıdın köşesiyle karşılaştır.","Yeşil kare köşe açıdan büyük mü, onunla aynı mı?"],dr?"Dar açı":"Dik açı"),
  SK(dr?"Makas biraz daha açıldı, kare köşeyi de geçti.":"Makas biraz daha açıldı.","Makasın ağzı şimdi hangi açıdır?",bakariz(r,["Geniş açı","Dar açı","Dik açı"]),["Kare köşeden büyük açılara ne denir?","Açı büyüdü ama dümdüz olmadı."],"Geniş açı"),`Önce ${dr?"dar":"dik"} açı, sonra geniş açı`)};

}catch(e){console.error("FIN3 parça 4_9.js",e)}
try{/* 4_10.js */
// 10 Nisan finali · dükkân tabelası (B)
sahne2("n410tabela",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),W=200,H=88,X=80,Y=44;zemin(x,200,"#f3dfc4","#b9b09c",172);x.fillStyle="#2f5d50";x.fillRect(X,Y,W,H);const R=ac?["#ffd43b","#ff8787","#ffd43b","#ff8787"]:Array(4).fill("#8a5a2b"),P=[[X,Y],[X+W,Y],[X+W,Y+H],[X,Y+H]];for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4];x.strokeStyle=R[i];x.lineWidth=9;x.lineCap="round";x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}Z.yazi(x,"MANAV",180,88,38,"#fff");Z.spr(x,"hr_tomato",40,150,38);Z.spr(x,"hr_carrot",322,150,38);Z.yazi(x,v.a+" m",180,24,20,"#22314d");Z.yazi(x,v.b+" m",46,88,20,"#22314d");if(g){if(S.as)isikKutu(x,X-10,Y-10,W+20,H+20,t);else{isikKutu(x,X-6,Y-8,W+12,16,t,6);isikKutu(x,X-6,Y+H-8,W+12,16,t,6)}}}});
F3.tnis4tabl=r=>{for(let i=0;i<7;i++)r();let a,b;do{a=Z.ri(r,4,8);b=Z.ri(r,2,4)}while(a<=b);const T=2*(a+b);return FN("B","n410tabela",{a,b},
  SK("Manav dikdörtgen tabelasının çevresine ışık takacak. İki kenarı ölçtü.","Öbür iki kenarı yeniden ölçmeli mi?",bakariz(r,["Hayır, karşılıklı kenarlar eşit.","Evet, dört kenar da farklı.","Hayır, dört kenar da eşit."]),["Dikdörtgende hangi kenarlar aynı uzunlukta?","Yanan iki kenarı karşılaştır."],"Karşılıklı kenarlar eşit"),
  SK(`Tabelanın kenarları ${a} metre ve ${b} metre.`,"Kaç metre ışık gerekir?",sayiSik2(r,T,a+b,[T+2,T-2,T+1,T-1]),["Işık dört kenarı da dolaşır.","İki uzun, iki kısa kenarı topla."],`${T} metre`),`${a} + ${b} + ${a} + ${b} = ${T} metre`)};

}catch(e){console.error("FIN3 parça 4_10.js",e)}
try{/* 4_11.js */
// 11 Nisan finali · maske (C)
sahne2("n411maske",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X=180,Y=100;zemin(x,200,"#fdeef4");const yari=(m,al)=>{x.save();x.globalAlpha=al;x.translate(X,Y);x.scale(m,1);x.fillStyle="#ffd43b";x.strokeStyle="#8a5a10";x.lineWidth=3;x.beginPath();x.moveTo(0,-66);x.bezierCurveTo(70,-92,120,-66,112,-10);x.bezierCurveTo(104,44,54,78,0,72);x.closePath();x.fill();x.stroke();x.fillStyle="#fff";x.beginPath();x.ellipse(50,-14,22,15,0,0,TAU);x.fill();x.stroke();const C=["#e64980","#1c7ed6","#2f9e44"];for(let i=0;i<v.n;i++){x.fillStyle=C[i%3];x.beginPath();x.arc(28+i%3*26,32-Math.floor(i/3)*82+(i<3?0:0),9,0,TAU);x.fill();x.stroke()}x.restore()};yari(-1,1);if(ac)yari(1,1);else if(g)yari(1,.3);x.strokeStyle="#c2255c";x.lineWidth=4;x.setLineDash([8,6]);x.beginPath();x.moveTo(X,14);x.lineTo(X,186);x.stroke();x.setLineDash([]);if(g)isikKutu(x,S.as?X-118:X-118,24,S.as?236:118,152,t)}});
F3.tnis4lale=r=>{for(let i=0;i<9;i++)r();const n=3+(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%4;return FN("C","n411maske",{n},
  SK(`Ada maskenin sol yarısına ${n} benek boyadı. Maske simetrik olacak.`,"Bütün maskede kaç benek olur?",sayiSik2(r,2*n,n,[2*n+1,2*n-1,2*n+2]),["Sağ yarıda da aynı benekler olmalı.","Yanan yarıdaki benekleri say, iki katını al."],`${2*n} benek`),
  SK(`Maskede ${2*n} benek var. Simetrik mi, kontrol edelim.`,"Hangi iki benek birbirinin eşidir?",bakariz(r,["Çizgiye eşit uzaklıkta, aynı renk olanlar","Aynı yarıda yan yana duranlar","Renkleri farklı olanlar"]),["Maskeyi çizgiden katladığını düşün.","Karşılıklı benekler üst üste gelir mi?"],"Çizgiye eşit uzaklıktakiler"),`2 × ${n} = ${2*n} benek`)};

}catch(e){console.error("FIN3 parça 4_11.js",e)}
try{/* 4_12.js */
// 12 Nisan finali · sınıf eşyaları (A)
sahne2("n412sinif",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,200,"#fbeed3","#cda878",164);x.fillStyle="#2f5d50";x.strokeStyle="#a8743a";x.lineWidth=7;x.fillRect(76,20,150,82);x.strokeRect(76,20,150,82);v.L.forEach((n,i)=>{const X=104+i%3*47,Y=44+Math.floor(i/3)*36;x.strokeStyle="#fff";x.lineWidth=3;x.beginPath();if(!n)x.arc(X,Y,13,0,TAU);else for(let k=0;k<n;k++){const a=k/n*TAU-Math.PI/2+(n===4?Math.PI/4:0);x[k?"lineTo":"moveTo"](X+Math.cos(a)*15,Y+Math.sin(a)*15)}x.closePath();x.stroke();if(g&&S.as&&n===v.k)isikKutu(x,X-18,Y-18,36,36,t)});ma1Oyun.CIZ.spr(x,"hr_globe_showing_europe_africa",42,136,56);Z.nesne(x,"hr_books",290,164,60);Z.nesne(x,"hr_backpack",196,186,58);if(g&&!S.as)isikKutu(x,70,14,162,94,t)}});
F3.tnis4duz=r=>{for(let i=0;i<8;i++)r();const k=Z.sec(r,[3,4,5]),n=Z.ri(r,2,4),o=[0,3,4,5].filter(q=>q!==k),L=Z.karis(r,Array(n).fill(k).concat(Array.from({length:6-n},(_,i)=>o[i%3]))),AD={3:"üçgen",4:"kare",5:"beşgen"};return FN("A","n412sinif",{L,k},
  SK("Sınıfta tahta, küre, kitaplar ve çanta var.","Hangisinin yüzeyi düzleme örnektir?",bakariz(r,["Yazı tahtası","Dünya küresi","Dolu sırt çantası"]),["Düzlem dümdüzdür, eğrisi yoktur.","Yanan eşyanın yüzeyine elini sürdüğünü düşün."],"Yazı tahtası"),
  SK("Tahtaya düzlemsel şekiller çizilmiş.",`Tahtada kaç ${AD[k]} var?`,sayiSik2(r,n,6-n===n?n+2:6-n,[n+1,n-1,n+3]),[`${AD[k][0].toLocaleUpperCase("tr")+AD[k].slice(1)} kaç kenarlıdır?`,"Yanan şekilleri say."],`${n} ${AD[k]}`),`Tahta düzlem örneği, ${n} ${AD[k]}`)};

}catch(e){console.error("FIN3 parça 4_12.js",e)}
try{/* 4_13.js */
// 13 Nisan finali · bayrak süsü (C)
sahne2("n413sus",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),w=Math.min(78,336/v.n),h=Math.min(86,w*1.15);zemin(x,200,"#eef7f0");x.strokeStyle="#8a5a2b";x.lineWidth=4;x.beginPath();x.moveTo(6,34);x.quadraticCurveTo(180,54,354,34);x.stroke();const C=["#ff8787","#74c0fc","#ffd43b","#8ce99a","#da77f2"];for(let i=0;i<v.n;i++){const X=180+(i-(v.n-1)/2)*w,Y=43-Math.abs(X-180)*.045;x.fillStyle=C[i%5];x.strokeStyle="#33415c";x.lineWidth=2.4;x.lineJoin="round";x.beginPath();x.moveTo(X-w*.4,Y);x.lineTo(X+w*.4,Y);x.lineTo(X,Y+h);x.closePath();x.fill();x.stroke();if(g&&(S.as||i===0))isikKutu(x,X-w*.44,Y-5,w*.88,h+9,t)}
  etiket(x,"bir süs: "+v.a+" cm, "+v.a+" cm, "+v.b+" cm",180,164,290,30,{px:18,cizgi:"#c2255c",k:2.4});if(ac)Z.yazi(x,"bir süsün çevresi "+v.C+" cm",180,190,17.2,"#1f7a55")}});
F3.tnis4bayr=r=>{for(let i=0;i<7;i++)r();let a,b,n;do{a=Z.ri(r,8,15);b=Z.ri(r,5,12);n=Z.ri(r,4,6)}while(a<=b);const C=2*a+b;return FN("C","n413sus",{a,b,n,C},
  SK("Sınıf için eş üçgen süsler yapıldı. Bir süsün kenarları yazıyor.","Bir süsün çevresi kaç santimetre?",sayiSik2(r,C,a+b,[C+1,C-1,C+2,C-2]),["Üçgenin üç kenarı var. İkisi aynı uzunlukta.","Yanan süsün üç kenarını topla."],`${C} santimetre`),
  SK(`Bir süsün çevresi ${C} santimetre çıktı. Kontrol edelim.`,"Hangi işlem aynı sonucu verir?",bakariz(r,[`2 × ${a} + ${b}`,`${a} + 2 × ${b}`,`2 × ${a} + 2 × ${b}`]),["Hangi kenardan iki tane var?","Eş kenarları çarpmayla, öbürünü toplamayla ekle."],`2 × ${a} + ${b} = ${C}`),`${a} + ${a} + ${b} = ${C} cm`)};

}catch(e){console.error("FIN3 parça 4_13.js",e)}
try{/* 4_14.js */
// 14 Nisan finali · kapı boyu (B)
sahne2("n414kapi",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),U=.62,Y=182,h=v.k*U,b=v.b*U;zemin(x,200,"#fbeed3","#cda878",182);x.fillStyle="#b98148";x.strokeStyle="#5d3616";x.lineWidth=4;x.fillRect(200,Y-h,84,h);x.strokeRect(200,Y-h,84,h);x.fillStyle="#ffd43b";x.beginPath();x.arc(270,Y-h*.46,5,0,TAU);x.fill();x.fillStyle="#ffa94d";x.fillRect(100,Y-b,64,b);x.strokeRect(100,Y-b,64,b);Z.yazi(x,v.b+" cm",132,Y-b-14,18,"#c2410c");Z.yazi(x,"dolap",132,Y-b/2,16.5,"#5d3616");Z.yazi(x,son?v.k+" cm":"?",322,Y-h/2,20,"#22314d");if(ac||g){for(let i=0;i*v.b<v.k;i++){const y0=Y-i*b,hh=Math.min(b,h-i*b);x.strokeStyle="#e8590c";x.lineWidth=3;x.setLineDash([6,5]);x.strokeRect(206,y0-hh,72,hh);x.setLineDash([])}}if(g)isikKutu(x,S.as?200:96,S.as?Y-h:Y-b-2,S.as?84:72,S.as?h:b+4,t,5)}});
F3.tnis4tah=r=>{for(let i=0;i<6;i++)r();const b=Z.sec(r,[80,90,100]),k=b*2+Z.sec(r,[20,30,40]),T=k;return FN("B","n414kapi",{b,k},
  SK(`Kapının boyu bilinmiyor. Yanındaki dolap ${b} santimetre.`,"Kapının boyunu nasıl tahmin ederiz?",bakariz(r,["Kapıya kaç dolap sığdığını düşünürüz.","Kapının rengine bakarız.","Dolabın kaç rafı olduğunu sayarız."]),["Bildiğimiz bir uzunlukla karşılaştıralım.","Yanan dolabı kapının yanına üst üste koy."],"Kaç dolap sığdığını düşünürüz"),
  SK("Kapıya iki dolap sığdı, biraz da yer kaldı.","Kapı için en iyi tahmin hangisi?",bakariz(r,[String(T),String(b),String(T+b)]),["İki dolabın boyunu topla. Kapı ondan biraz uzun.","Yanan kapıda iki dolabın üstünde ne kadar yer kalmış?"],`${T} santimetre`),`2 × ${b} = ${2*b}, biraz fazlası ${T} cm`)};

}catch(e){console.error("FIN3 parça 4_14.js",e)}
try{/* 4_15.js */
// 15 Nisan finali · gezi defteri (A)
sahne2("n415gezi",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,200,"#f3dfc4");kagit(x,20,12,222,172);Z.yazi(x,"Gezi defterim",131,34,20,"#7a4a1c");v.L.forEach((s,i)=>{const Y=64+i*32,q=i===v.d;if(ac&&q){x.fillStyle="#d3f9d8";x.fillRect(28,Y-15,206,30)}Z.yazi(x,q&&ac?v.dz:s,131,Y,PX,q&&ac?"#1f7a55":"#22314d");if(g&&!S.as&&q)isikKutu(x,26,Y-16,210,32,t)});Z.nesne(x,"hr_backpack",298,182,76);if(ac){etiket(x,"gidiş "+v.km+" km",302,40,100,28,{px:PX,cizgi:"#e08a00",k:2.4});if(g)isikKutu(x,252,26,100,28,t)}}});
F3.tnis4bir=r=>{for(let i=0;i<6;i++)r();const km=Z.ri(r,12,38),D=Z.sec(r,[["Köprü 40 cm uzundu.","Köprü 40 m uzundu.",1],["Çantam 45 m genişti.","Çantam 45 cm genişti.",2],["Karınca 6 cm idi.","Karınca 6 mm idi.",3]]),K=[`Otobüsle ${km} km gittik.`,"Ağaç 11 m boyundaydı.","Kalemim 15 cm idi."],L=Z.karis(r,K.slice(0,D[2]===2?2:3).concat(D[2]===2?["Silgim 4 cm idi."]:[]).slice(0,3).concat([D[0]])),d=L.indexOf(D[0]);return FN("A","n415gezi",{L,d,dz:D[1],km},
  SK("Ada gezi defterine dört cümle yazdı. Birinin birimi yanlış.","Hangi satırdaki birim yanlış?",bakariz(r,[`${d+1}. satır`,`${(d+1)%4+1}. satır`,`${(d+2)%4+1}. satır`]),["Yazılan boyları gözünün önüne getir.","Yanan satırı oku. Böyle bir şey olur mu?"],`${d+1}. satır`),
  SK(`Otobüsle gidiş ${km} kilometreydi. Aynı yoldan döndüler.`,"Gidiş dönüş kaç metre eder?",bakariz(r,[`${2*km}\u00A0000`,`${km}\u00A0000`,`${2*km}00`]),["Önce gidiş dönüşü kilometreyle bul. 1 kilometre kaç metre?","Yanan yolu iki ile çarp, sonra 1000 ile çarp."],`${2*km}\u00A0000 metre`),`${2*km} km = ${2*km}\u00A0000 metre`)};

}catch(e){console.error("FIN3 parça 4_15.js",e)}
try{/* 4_16.js */
// 16 Nisan finali · hediye kutusu (B)
sahne2("n416hediye",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),u=40,N=v.N;zemin(x,200,"#fdeef4");N.forEach((q,i)=>{const X=20+q[0]*u,Y=40+q[1]*u,m=i===v.k;x.fillStyle=ac&&m?"#8ce99a":["#ff8787","#ffd43b","#74c0fc","#da77f2","#ffa94d","#8ce99a"][i];if(!ac&&m)x.fillStyle="#fff";x.strokeStyle="#33415c";x.lineWidth=2.4;if(m&&!ac)x.setLineDash([5,4]);x.beginPath();x.rect(X+1,Y+1,u-2,u-2);x.fill();x.stroke();x.setLineDash([]);if(m&&!ac&&!g)Z.yazi(x,"?",X+u/2,Y+u/2+1,24,"#c2410c");if(g&&!S.as)Z.yazi(x,m?"?":i+1-(i>v.k?1:0),X+u/2,Y+u/2+1,20,"#22314d")});Z.nesne(x,"hr_wrapped_gift",286,172,96);if(ac)etiket(x,"bir kenar "+v.a+" cm",270,38,150,29,{px:18,cizgi:"#c2255c",k:2.4});if(g&&S.as){const q=N[0];isikKutu(x,195,23,150,30,t)}}});
F3.tnis4akut=r=>{for(let i=0;i<10;i++)r();const N=Z.sec(r,[[[1,0],[0,1],[1,1],[2,1],[3,1],[1,2]],[[0,0],[0,1],[1,1],[2,1],[3,1],[2,2]],[[0,0],[0,1],[1,1],[2,1],[3,1],[3,2]]]),k=Z.sec(r,[0,4,5]),a=Z.ri(r,6,12);return FN("B","n416hediye",{N,k,a},
  SK("Küp hediye kutusunun açık hâlinde bir kare kopmuş.","Kutunun kapanması için ne gerekir?",bakariz(r,["Altı eş kare olmalı, üst üste gelmemeli.","Beş eş kare yeter.","Altı kare olmalı, yeri önemli değil."]),["Küpün kaç yüzü var?","Kareleri say. Soru işaretli yer boş kalırsa ne olur?"],"6 eş kare, üst üste gelmeden"),
  SK(`Kutunun bir karesinin kenarı ${a} santimetre.`,"Bir yüzün çevresine kaç santimetre kurdele gider?",sayiSik2(r,4*a,2*a,[4*a+2,4*a-2,4*a+4,a+4]),["Bir yüz karedir, dört kenarı eşittir.","Yanan sayıyı dört kez topla."],`${4*a} santimetre`),`4 × ${a} = ${4*a} santimetre`)};

}catch(e){console.error("FIN3 parça 4_16.js",e)}
try{/* 4_17.js */
// 17 Nisan finali · saat açısı (A)
sahne2("n417saat",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X=180,Y=100,h=ac?v.h2:v.h1;zemin(x,200,"#eef2fb");ma1Oyun.CIZ.saat(x,X,Y,80,h,0);const A=h*30*Math.PI/180,aB=Math.min(h,12-h)*30,bas=h<=6?-Math.PI/2:-Math.PI/2+A;x.fillStyle="rgba(255,176,32,.4)";x.beginPath();x.moveTo(X,Y);x.arc(X,Y,26,bas,bas+aB*Math.PI/180);x.closePath();x.fill();const E=[X+Math.sin(A)*98,Y-Math.cos(A)*98];[["O",X,Y],["A",X,15],["B",E[0],E[1]]].forEach(([s,a,b])=>{x.fillStyle="#fff";x.strokeStyle="#6a3fe0";x.lineWidth=2.4;x.beginPath();x.arc(a,b,13,0,TAU);x.fill();x.stroke();Z.yazi(x,s,a,b+1,18,"#6a3fe0")});if(g)S.as?isikKutu(x,X-30,Y-30,60,60,t):isikKutu(x,X-17,Y-17,34,34,t,17)}});
F3.tnis4aav=r=>{for(let i=0;i<7;i++)r();const h1=Z.sec(r,[1,2,10,11]),D=[[3,"Dik açı"],[4,"Geniş açı"],[8,"Geniş açı"],[9,"Dik açı"],[5,"Geniş açı"]],[h2,ad]=Z.sec(r,D);return FN("A","n417saat",{h1,h2},
  SK("Saatin iki ibresi bir açı oluşturuyor. Harfler şekilde yazıyor.","Bu açının adı hangisidir?",bakariz(r,["AOB açısı","OAB açısı","ABO açısı"]),["İki ibre hangi noktada birleşiyor?","Yanan harf köşede. Adın neresinde olmalı?"],"AOB açısı"),
  SK(`Saat ${h2}.00 oldu.`,"İbrelerin arasındaki açı hangi türdendir?",bakariz(r,[ad,"Dar açı",ad==="Dik açı"?"Geniş açı":"Dik açı"]),["Kare köşeyle karşılaştır.","Yanan açı kare köşeden küçük mü, büyük mü, eşit mi?"],ad),`AOB açısı, saat ${h2}.00'da ${ad.toLocaleLowerCase("tr")}`.replace(/(\d+)\.00'da/,(m,q)=>q+".00'"+({3:"te",4:"te",5:"te",8:"de",9:"da"})[q]))};

}catch(e){console.error("FIN3 parça 4_17.js",e)}
try{/* 4_18.js */
// 18 Nisan finali · okul bahçesi planı (B)
sahne2("n418oda",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),u=Math.min(30,168/v.h,206/v.w),X0=14,Y0=100-v.h*u/2;zemin(x,204,"#eef2fb");x.fillStyle="#fffef8";x.fillRect(X0,Y0,v.w*u,v.h*u);for(let i=0;i<=v.w;i++){x.strokeStyle="#c9d3e6";x.lineWidth=1.2;x.beginPath();x.moveTo(X0+i*u,Y0);x.lineTo(X0+i*u,Y0+v.h*u);x.stroke()}for(let j=0;j<=v.h;j++){x.beginPath();x.moveTo(X0,Y0+j*u);x.lineTo(X0+v.w*u,Y0+j*u);x.stroke()}x.fillStyle="#74c0fc";x.fillRect(X0,Y0,v.b*u,2*u);x.strokeStyle="#8a4a10";x.lineWidth=2.4;x.strokeRect(X0,Y0,v.b*u,2*u);Z.yazi(x,"havuz",X0+v.b*u/2,Y0+u,PX,"#5d3616");x.strokeStyle="#33415c";x.lineWidth=4;x.strokeRect(X0,Y0,v.w*u,v.h*u);const X1=X0+v.w*u+16;etiket(x,"1 kare = "+v.k+" m",Math.max(290,X1+60),40,118,28,{px:PX,cizgi:"#c2255c",k:2.4});Z.spr(x,"hr_school",290,110,54);if(ac)Z.yazi(x,v.w+" kare",X0+v.w*u/2,Y0+v.h*u+14,PX,"#1f7a55");if(g)S.as?isikKutu(x,Math.max(290,X1+60)-59,26,118,28,t):isikKutu(x,X0,Y0+v.h*u-8,v.w*u,14,t,4)}});
F3.tnis4plan=r=>{for(let i=0;i<8;i++)r();const k=Z.sec(r,[2,3]),w=5+(Math.floor(r()*97)+Math.floor(r()*89))%3,h=w-Z.ri(r,1,2),b=3;return FN("B","n418oda",{w,h,b,k},
  SK("Can okul bahçesinin planını çizdi.","Uzun kenarı plandan nasıl buluruz?",bakariz(r,["Kareleri sayar, bir karenin boyuyla çarparız.","Yalnız kareleri sayarız.","Kareleri sayar, bir karenin boyunu ekleriz."]),["Plandaki bir kare gerçekte kaç metre?","Yanan kenardaki kareleri say. Her biri aynı uzunlukta."],"Kareleri sayar, çarparız"),
  SK(`Uzun kenar planda ${w} kare. Bir kare ${k} metre.`,"Bahçenin uzun kenarı kaç metre?",sayiSik2(r,w*k,w+k,[w*k+k,w*k-k,w*k+1,h*k]),["Her kareyi metreyle say.",`Yanan sayıyı ${w} ile çarp.`],`${w*k} metre`),`${w} × ${k} = ${w*k} metre`)};

}catch(e){console.error("FIN3 parça 4_18.js",e)}
try{/* 4_19.js */
// 19 Nisan finali · kapı aralığı (C)
sahne2("n419kapi",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X=96,Y=168,R=132,u=v.d*Math.PI/180;zemin(x,200,"#fbeed3");x.fillStyle="#cda878";x.beginPath();x.moveTo(X,Y);x.arc(X,Y,R,0,-Math.PI/2,true);x.closePath();x.globalAlpha=.25;x.fill();x.globalAlpha=1;const n=ac||g?v.n:1;for(let i=0;i<n;i++){x.fillStyle=i%2?"#74c0fc":"#ffd43b";x.strokeStyle="#33415c";x.lineWidth=1.8;x.beginPath();x.moveTo(X,Y);x.arc(X,Y,92,-i*u,-(i+1)*u,true);x.closePath();x.fill();x.stroke()}x.lineCap="round";x.strokeStyle="#5d3616";x.lineWidth=9;x.beginPath();x.moveTo(20,Y);x.lineTo(X+R,Y);x.stroke();x.strokeStyle="#b98148";x.lineWidth=12;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(v.n*u)*R,Y-Math.sin(v.n*u)*R);x.stroke();Z.yazi(x,"kapı",52,Y-22,PX,"#5d3616");etiket(x,ac?"kare köşe "+v.m+" dilim":"sarı bir dilim",268,34,168,29,{px:PX,cizgi:"#e08a00",k:2.4});if(g&&S.as)isikKutu(x,184,19,168,30,t)}});
F3.tnis4dil=r=>{for(let i=0;i<6;i++)r();const d=Z.sec(r,[15,18]),m=90/d,n=2+(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%(m-2),k=m-n;return FN("C","n419kapi",{d,n,m},
  SK("Can kapının aralığını eş kâğıt dilimlerle ölçüyor.","Kapının aralığı kaç dilim?",sayiSik2(r,n,m,[n+1,n-1,n+2]),["İlk dilim hazır. Aynısından kaç tane daha sığar?","Dilimler renk renk dizildi. Hepsini say."],`${n} dilim`),
  SK(`Kapı ${n} dilim açık. Kare köşeye ${m} dilim sığıyor.`,"Kapı kare köşe kadar açılmış mı?",bakariz(r,[`Hayır, ${k} dilim eksik.`,"Evet, tam kare köşe.",`Hayır, ${k} dilim fazla.`]),["Kapının dilimi mi çok, kare köşenin dilimi mi?","Yanan sayıyla kapının dilimini karşılaştır."],`Hayır, ${k} dilim eksik`),`${m} − ${n} = ${k} dilim eksik`)};

}catch(e){console.error("FIN3 parça 4_19.js",e)}
try{/* 4_20.js */
// 20 Nisan finali · defter kutusu (A)
sahne2("n420raf",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,200,"#fbeed3");x.fillStyle="#a8713b";x.fillRect(20,30,200,10);x.fillRect(20,166,200,12);x.fillRect(20,30,10,148);x.fillRect(210,30,10,148);x.fillStyle="#f3e0bd";x.fillRect(30,40,180,126);const C=["#ff8787","#74c0fc","#ffd43b","#8ce99a","#da77f2","#ffa94d"],u=170/Math.max(v.n*v.k,v.R);for(let i=0;i<v.n;i++){x.fillStyle=C[i%6];x.strokeStyle="#33415c";x.lineWidth=1.6;x.beginPath();x.rect(32+i*v.k*u,72,v.k*u-1,94);x.fill();x.stroke()}etiket(x,"defter "+v.k+" mm",290,50,126,29,{px:PX,cizgi:"#6a3fe0",k:2.4});if(ac){etiket(x,"kutu "+v.R/10+" cm",290,90,126,29,{px:PX,cizgi:"#e08a00",k:2.4})}if(g)S.as?isikKutu(x,227,75,126,30,t):(isikKutu(x,227,35,126,30,t),isikKutu(x,31,70,v.n*v.k*u,98,t,4))}});
F3.tnis4gec=r=>{for(let i=0;i<6;i++)r();let n,k,R;do{n=Z.ri(r,4,6);k=Z.ri(r,12,25);R=Math.ceil((n*k+Z.ri(r,5,25))/10)*10}while(n*k%10===0||R-n*k===n*k);const T=n*k,f=R-T;return FN("A","n420raf",{n,k,R},
  SK(`Kutuda ${n} eş defter yan yana duruyor. Bir defterin kalınlığı ${k} milimetre.`,"Defterler kutuda kaç milimetre yer kaplar?",sayiSik2(r,T,n+k,[T+k,T-k,T+1,T-1]),["Defterler yan yana, kalınlıklar eklenir.",`Yanan ${n} defterin kalınlığını çarparak bul.`],`${T} milimetre`),
  SK(`Defterler ${T} milimetre yer kaplıyor. Kutu ${R/10} santimetre.`,"Kutuda kaç milimetre boş yer kalır?",sayiSik2(r,f,f+10,[f+1,f-1,f+2]),["Kutunun boyunu milimetre yap.",`Yanan sayıyı 10 ile çarp, ${T} çıkar.`],`${f} milimetre`),`${R} − ${T} = ${f} milimetre`)};

}catch(e){console.error("FIN3 parça 4_20.js",e)}
try{/* 4_21.js */
// 21 Nisan finali · boy ölçümü (B)
sahne2("n421boy",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),Y=182,U=1.05;zemin(x,200,"#eef2fb","#d9b27c",182);x.fillStyle="#ffe08a";x.strokeStyle="#a87414";x.lineWidth=2;x.fillRect(158,26,36,156);x.strokeRect(158,26,36,156);for(let i=0;i<=14;i++){x.fillStyle="#3b2a14";x.fillRect(158,Y-i*10.6,i%5?10:18,1.8)}Z.yazi(x,"1 m",212,Y-105,17,"#3b2a14");[["Ada",v.a,78,"girl"],["Can",v.b,276,"boy"]].forEach(([ad,b,X,k],i)=>{const h=b*U;if(!ma1Oyun.CIZ.spr(x,i?"mr_erkekA":"mr_kizA",X,Y-h/2,h,{yon:"h"})){x.fillStyle=i?"#74c0fc":"#ff8787";x.beginPath();x.roundRect(X-17,Y-h+34,34,h-34,9);x.fill();Z.spr(x,k,X,Y-h+22,44)}etiket(x,ad+" "+(ac?b+" cm":v.y[i]),X,18,140,28,{px:18,cizgi:i?"#2f74c4":"#c2255c",k:2.4});if(g)isikKutu(x,X-70,4,140,28,t)})}});
F3.tnis4mcm=r=>{for(let i=0;i<6;i++)r();let a,b;do{a=Z.ri(r,122,139);b=Z.ri(r,122,139)}while(Math.abs(a-b)<3);const mc=v=>"1 m "+v%100+" cm",f=Math.abs(a-b),w=a>b?"Ada":"Can",y=[mc(a),b+" cm"],bb=Math.max(a,b),mn=Math.min(a,b);return FN("B","n421boy",{a,b,y},
  SK("Okul doktoru iki çocuğun boyunu ölçtü.","Farkı bulmak için önce ne yaparız?",bakariz(r,["İki boyu da santimetreye çeviririz.","İki boyu toplarız.","Yalnız metreleri karşılaştırırız."]),["İki boy aynı birimle mi yazılmış?","Yanan iki etiketi oku. Birinde metre de var."],"İki boyu santimetreye çeviririz"),
  SK("İki boy da santimetre oldu.","Kim, kaç santimetre daha uzun?",bakariz(r,[`${w}, ${f} cm`,`${w==="Ada"?"Can":"Ada"}, ${f} cm`,`${w}, ${f+10} cm`]),["Büyük sayıdan küçük sayıyı çıkar.","Yanan iki sayının farkını bul."],`${w}, ${f} santimetre`),`${bb} − ${mn} = ${f} cm`)};

}catch(e){console.error("FIN3 parça 4_21.js",e)}
try{/* 4_22.js */
// 22 Nisan finali · yelpaze (C)
sahne2("n422yelpaze",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X=180,Y=180,R=138,n=v.n,A=i=>-(18+i*144/(n-1))*Math.PI/180;zemin(x,200,"#fdeef4");for(let i=0;i<n-1;i++){x.fillStyle=["#ffb3c6","#ffd6a5","#caffbf","#a5d8ff"][i%4];x.beginPath();x.moveTo(X,Y);x.arc(X,Y,R-10,A(i),A(i+1),true);x.closePath();x.fill();if(g&&!S.as){const m=(A(i)+A(i+1))/2;Z.yazi(x,i+1,X+Math.cos(m)*78,Y+Math.sin(m)*78,21,"#c2410c")}}for(let i=0;i<n;i++){x.strokeStyle="#8a4a10";x.lineWidth=6;x.lineCap="round";x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(A(i))*R,Y+Math.sin(A(i))*R);x.stroke()}if(ac){for(let i=0;i<(g?n-2:0);i++){x.strokeStyle="#e8590c";x.lineWidth=3.4;x.beginPath();x.arc(X,Y,34+i*16,A(i),A(i+2),true);x.stroke()}}x.fillStyle="#fff";x.strokeStyle="#8a4a10";x.lineWidth=3;x.beginPath();x.arc(X,Y,8,0,TAU);x.fill();x.stroke()}});
F3.tnis4asay=r=>{for(let i=0;i<6;i++)r();const n=4+(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%3,h=n*(n-1)/2;return FN("C","n422yelpaze",{n},
  SK(`Yelpazenin ${n} çubuğu var. Hepsi aynı noktada birleşiyor.`,"Yan yana çubukların arasında toplam kaç küçük açı var?",sayiSik2(r,n-1,n,[n-2,n+1]),["Çubukları değil, aralarını say.","Aralıklar numaralandı. Son numara kaç?"],`${n-1} açı`),
  SK(`${n} çubuğun arasında ${n-1} küçük açı bulduk. Kontrol edelim.`,"Yelpazede daha büyük açılar da var mı?",bakariz(r,["Evet, yan yana olmayan çubuklar da açı yapar.","Hayır, açı yalnız komşu çubuklar arasında olur.","Hayır, büyük olanlara açı denmez."]),["Birinci çubukla üçüncü çubuğu düşün.","Turuncu yaylar iki aralığı birden geçiyor."],"Evet, daha büyük açılar var"),`${n} çubuk, ${n-1} küçük açı`)};

}catch(e){console.error("FIN3 parça 4_22.js",e)}
try{/* 4_23.js */
// 23 Nisan finali · koli yığını (A)
sahne2("n423koli",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),u=32,X0=12,Y0=166;zemin(x,200,"#eef2fb","#c9b48a",166);const kt=(P,o)=>{x.beginPath();P.forEach((q,i)=>x[i?"lineTo":"moveTo"](q[0],q[1]));x.closePath();x.fillStyle=o;x.fill();x.strokeStyle="#6b4320";x.lineWidth=2;x.stroke()},d=15;for(let k=0;k<v.k;k++)for(let i=0;i<v.n;i++){const X=X0+i*u,Y=Y0-k*u;kt([[X,Y],[X+u,Y],[X+u,Y-u],[X,Y-u]],g&&!S.as&&k===0?"#ffe066":"#d9a86a")}for(let j=0;j<v.m;j++)for(let i=0;i<v.n;i++){const X=X0+i*u+j*d,Y=Y0-v.k*u-j*d*.7;kt([[X,Y],[X+u,Y],[X+u+d,Y-d*.7],[X+d,Y-d*.7]],"#e8c794")}for(let k=0;k<v.k;k++)for(let j=0;j<v.m;j++){const X=X0+v.n*u+j*d,Y=Y0-k*u-j*d*.7;kt([[X,Y],[X+d,Y-d*.7],[X+d,Y-u-d*.7],[X,Y-u]],g&&!S.as&&k===0?"#f3c94a":"#b98148")}etiket(x,"arkaya doğru "+v.m+" sıra",262,30,186,29,{px:PX,cizgi:"#6a3fe0",k:2.4});if(ac){etiket(x,"bir katta "+v.n*v.m,292,86,118,29,{px:PX,cizgi:"#22b573",k:2.4});etiket(x,v.k+" kat",292,124,118,29,{px:PX,cizgi:"#e08a00",k:2.4});if(g)isikKutu(x,231,70,122,70,t)}}});
F3.tnis4kule=r=>{for(let i=0;i<6;i++)r();let n,m,k;do{n=3+(Math.floor(r()*97)+Math.floor(r()*89))%2;m=Z.ri(r,2,3);k=Z.ri(r,2,3)}while(n*m===k*2);const K=n*m,T=K*k;return FN("A","n423koli",{n,m,k},
  SK("Depoda eş koliler boşluksuz dizilmiş. Bazıları arkada kalıyor.","En alt katta kaç koli var?",sayiSik2(r,K,n+m,[K+1,K-1,K+n]),["Önde kaç koli, arkaya doğru kaç sıra var?",`Yanan kat ${m} sıra. Her sırada ${n} koli.`],`${K} koli`),
  SK(`Bir katta ${K} koli var, yığın ${k} kat.`,"Yığında toplam kaç koli var?",sayiSik2(r,T,K+k,[T+K,T-K,T+1,T-1]),["Katların hepsi aynı sayıda koliden oluşuyor.","Yanan iki sayıyı çarp."],`${T} koli`),`${n} × ${m} × ${k} = ${T} koli`)};

}catch(e){console.error("FIN3 parça 4_23.js",e)}
try{/* 4_24.js */
// 24 Nisan finali · koşu parkuru (B)
sahne2("n424parkur",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,200,"#a9d98a");x.strokeStyle="#e8835a";x.lineWidth=26;x.beginPath();x.ellipse(118,104,86,58,0,0,TAU);x.stroke();x.strokeStyle="#fff";x.lineWidth=2;x.setLineDash([9,7]);x.beginPath();x.ellipse(118,104,86,58,0,0,TAU);x.stroke();x.setLineDash([]);Z.spr(x,"hr_fountain",118,104,48);Z.spr(x,"boy",32,104,34);etiket(x,"bir tur "+v.m+" m",286,50,130,30,{px:PX,cizgi:"#c2255c",k:2.4});etiket(x,"hedef "+v.h/1000+" km",286,92,130,30,{px:PX,cizgi:"#6a3fe0",k:2.4});if(ac)etiket(x,v.h+" m",286,134,130,30,{px:18,cizgi:"#22b573",k:2.4});if(g)S.as?(isikKutu(x,221,35,130,30,t),isikKutu(x,221,119,130,30,t)):isikKutu(x,221,77,130,30,t)}});
F3.tnis4km=r=>{for(let i=0;i<6;i++)r();const [h,m]=[[2000,400],[2000,500],[3000,500],[3000,600],[4000,800],[4000,500],[2000,250],[3000,300]][(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%8],n=h/m;return FN("B","n424parkur",{h,m},
  SK(`Can ${h/1000} kilometre koşacak. Parkurun bir turu ${m} metre.`,"Tur sayısını bulmak için önce ne yaparız?",bakariz(r,["Kilometreyi metreye çeviririz.","Kilometre ile metreyi toplarız.","Bir turu 1000 ile çarparız."]),["Hedefle turun birimi aynı mı?","Yanan sayıyı metreyle söyle."],"Kilometreyi metreye çeviririz"),
  SK(`Hedef ${h} metre, bir tur ${m} metre.`,"Can kaç tur koşmalı?",sayiSik2(r,n,h/1000===n?n+2:h/1000,[n+1,n-1,n+2]),["Turları üst üste ekle, hedefe ulaşınca dur.","Yanan iki sayıdan büyüğünü küçüğüne böl."],`${n} tur`),`${h} ÷ ${m} = ${n} tur`)};

}catch(e){console.error("FIN3 parça 4_24.js",e)}
try{/* 4_25.js */
// 25 Nisan finali · şezlong (C)
sahne2("n425sezlong",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X=150,Y=150,A=v.a*Math.PI/180;zemin(x,200,"#cfe9fb","#f1dca8",164);Z.spr(x,"hr_sun",36,34,44);x.lineCap="round";x.strokeStyle="#8a5a2b";x.lineWidth=7;[[X-56,0],[X+92,0]].forEach(q=>{x.beginPath();x.moveTo(q[0],Y);x.lineTo(q[0],Y+28);x.stroke()});x.strokeStyle="#ff6b6b";x.lineWidth=12;x.beginPath();x.moveTo(X-70,Y);x.lineTo(X+104,Y);x.stroke();x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(A)*106,Y-Math.sin(A)*106);x.stroke();x.fillStyle="rgba(255,176,32,.5)";x.beginPath();x.moveTo(X,Y);x.arc(X,Y,40,0,-A,true);x.closePath();x.fill();if(!ac||son)Z.yazi(x,v.a+"°",X+58+(v.a>70?6:12),Y-22,21,"#c2410c");else Z.yazi(x,v.a+"°",X+64,Y-22,21,"#c2410c");if(g||ac){const B=(v.a+v.e)*Math.PI/180;x.strokeStyle="#2f74c4";x.lineWidth=4;x.setLineDash([7,6]);x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(B)*106,Y-Math.sin(B)*106);x.stroke();x.setLineDash([])}etiket(x,v.e+" derece kalkacak",250,30,190,29,{px:18,cizgi:"#2f74c4",k:2.4});if(g)isikKutu(x,155,15,190,30,t)}});
F3.tnis4aci=r=>{for(let i=0;i<6;i++)r();let a,e;do{a=(6+(Math.floor(r()*97)+Math.floor(r()*89))%7)*5;e=(3+(Math.floor(r()*97)+Math.floor(r()*89))%5)*5}while(a+e>=90&&a+e<95||a===e);const T=a+e,ad=T<90?"Dar açı":"Geniş açı";return FN("C","n425sezlong",{a,e},
  SK(`Şezlongun sırtı ${a} derece açık. ${e} derece daha kaldırılacak.`,"Yeni açı kaç derece olur?",sayiSik2(r,T,a-e>0?a-e:T+20,[T+5,T-5,T+10]),["Açı büyüyecek mi, küçülecek mi?","Mavi çizgi yeni yer. Yanan sayıyı ekle."],`${T} derece`),
  SK(`Yeni açıyı ${T} derece bulduk. Şekille kontrol edelim.`,`${T} derece hangi açı türüdür?`,bakariz(r,[ad,ad==="Dar açı"?"Geniş açı":"Dar açı","Dik açı"]),["Dik açı 90 derecedir.","Mavi çizgiyi dimdik duran bir çizgiyle karşılaştır."],ad),`${a} + ${e} = ${T} derece`)};

}catch(e){console.error("FIN3 parça 4_25.js",e)}
try{/* 4_26.js */
// 26 Nisan finali · perde boyu (A)
sahne2("n426perde",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S);zemin(x,200,"#fbeed3","#cda878",184);const pP=ma1Oyun.CIZ.spr(x,"mr_pencereP",152,101,174,{yon:"w"});if(!pP){x.fillStyle="#a5d8ff";x.fillRect(92,34,120,108);x.strokeStyle="#8a5a2b";x.lineWidth=6;x.strokeRect(92,34,120,108);x.fillStyle="#8a5a2b";x.fillRect(66,20,172,8)}[[72,46],[186,46]].forEach(([X,w],i)=>{if(!pP){x.fillStyle="#da77f2";x.fillRect(X,26,w,148);x.fillStyle="rgba(90,20,110,.25)";for(let k=0;k<4;k++)x.fillRect(X+k*12+3,26,4,148)}if(g&&(S.as||i===0))isikKutu(x,X-3,24,w+6,152,t,6)});etiket(x,"boyu "+v.b,290,60,122,30,{px:16.5,cizgi:"#8a3fa8",k:2.4});if(ac)etiket(x,"kumaş "+v.k/100+" m",300,104,112,30,{px:PX,cizgi:"#e08a00",k:2.4});if(ac&&g)isikKutu(x,243,88,114,32,t)}});
F3.tnis4hes=r=>{for(let i=0;i<6;i++)r();const b=(29+(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%17)*5,T=2*b,k=Math.ceil((T+15)/100)*100,f=k-T,mt=Math.floor(b/100)+" m "+b%100+" cm";return FN("A","n426perde",{b:b+" cm",k},
  SK(`Pencereye iki eş perde dikilecek. Bir perde ${b} santimetre kumaş istiyor.`,"İki perdeye kaç santimetre kumaş gerekir?",sayiSik2(r,T,b+2,[T+10,T-10,T+5]),["İki perdenin boyu aynı.","Yanan perdeden iki tane var."],`${T} santimetre`),
  SK(`İki perde ${T} santimetre ediyor. ${k/100} metre kumaş alındı.`,"Kaç santimetre kumaş artar?",sayiSik2(r,f,f+100,[f+10,f-10,f+5]),["Alınan kumaşı santimetreye çevir.","Yanan sayıdan perdelere gideni çıkar."],`${f} santimetre`),`${k} − ${T} = ${f} cm`)};

}catch(e){console.error("FIN3 parça 4_26.js",e)}
try{/* 4_27.js */
// 27 Nisan finali · merdiven (B)
sahne2("n427merdiven",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X=96,Y=170,A=v.a*Math.PI/180;zemin(x,200,"#dff0fb","#b9b09c",172);x.lineCap="round";const E=[X+Math.cos(A)*150,Y-Math.sin(A)*150];x.fillStyle="#f3dfc4";x.strokeStyle="#8a5a2b";x.lineWidth=2;x.fillRect(E[0]+6,14,150,158);x.strokeRect(E[0]+6,14,150,158);[-5,5].forEach(k=>{x.strokeStyle="#8a5a2b";x.lineWidth=5;x.beginPath();x.moveTo(X+k*1.4,Y);x.lineTo(E[0]+k*1.4-4,E[1]);x.stroke()});for(let i=1;i<7;i++){const q=i/7,px=X+(E[0]-X)*q,py=Y+(E[1]-Y)*q;x.strokeStyle="#c98f52";x.lineWidth=5;x.beginPath();x.moveTo(px-8,py);x.lineTo(px+6,py);x.stroke()}x.strokeStyle="#495057";x.lineWidth=5;x.beginPath();x.moveTo(14,Y);x.lineTo(E[0]+6,Y);x.stroke();x.fillStyle="rgba(255,146,43,.55)";x.beginPath();x.moveTo(X,Y);x.arc(X,Y,34,0,-A,true);x.closePath();x.fill();x.fillStyle=ac||g?"rgba(77,171,247,.55)":"rgba(77,171,247,.3)";x.beginPath();x.moveTo(X,Y);x.arc(X,Y,44,-A,-Math.PI,true);x.closePath();x.fill();Z.yazi(x,v.a+"°",X+34,Y+17,19,"#c2410c");Z.yazi(x,son?(180-v.a)+"°":"?",X-42,Y-50,21,"#1864ab");if(g)isikKutu(x,16,Y-6,E[0]-14,12,t,6)}});
F3.tnis4eks=r=>{for(let i=0;i<7;i++)r();const a=[50,55,60,65,70,75][(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%6],k=180-a;return FN("B","n427merdiven",{a},
  SK(`Merdiven yerle ${a} derece açı yapıyor. Öbür yandaki açı bilinmiyor.`,"Bilinmeyen açıyı nasıl buluruz?",bakariz(r,[`${Z.ek(180,"den")} ${Z.ek(a,"i")} çıkarırız.`,`${Z.ek(90,"den")} ${Z.ek(a,"i")} çıkarırız.`,`${Z.ek(a,"i")} ikiyle çarparız.`]),["Yer dümdüz bir çizgi. Doğru açı kaç derece?","Yanan çizginin üstündeki iki açı birlikte doğru açı eder."],`180 − ${a}`),
  SK(`İki açı birlikte 180 derece. Biri ${a} derece.`,"Öbür açı kaç derece?",sayiSik2(r,k,Math.abs(90-a)||a,[k+10,k-10,k+5]),["Mavi açı dik açıdan büyük mü?",`${Z.ek(a,"e")} ne eklersek 180 olur?`],`${k} derece`),`180 − ${a} = ${k} derece`)};

}catch(e){console.error("FIN3 parça 4_27.js",e)}
try{/* 4_28.js */
// 28 Nisan finali · bahçe makası (C)
sahne2("n428makas",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X=158,Y=176,R=116,P=(d,q)=>[X+Math.cos(d*Math.PI/180)*q,Y-Math.sin(d*Math.PI/180)*q];zemin(x,200,"#eef7f0","#d9b27c",184);x.fillStyle="rgba(235,228,255,.8)";x.strokeStyle="#5b3fd6";x.lineWidth=2.2;x.beginPath();x.arc(X,Y,R,Math.PI,0);x.closePath();x.fill();x.stroke();for(let d=0;d<=180;d+=5){const L=d%30===0?16:d%10===0?11:7,A=P(d,R),B=P(d,R-L);x.strokeStyle="#33424e";x.lineWidth=d%30===0?2.2:1.2;x.beginPath();x.moveTo(A[0],A[1]);x.lineTo(B[0],B[1]);x.stroke();if(d%30===0){const q=P(d,R+15);Z.yazi(x,d,q[0]-(d===180?6:0),q[1]-(d%180===0?10:0),17.2,"#22314d")}}[[0,"#2f9e44"],[v.a,"#2f9e44"]].forEach(([d,c])=>{const e=P(d,R-3);x.strokeStyle="#1b4d2b";x.lineWidth=11;x.lineCap="round";x.beginPath();x.moveTo(X,Y);x.lineTo(e[0],e[1]);x.stroke();x.strokeStyle=c;x.lineWidth=7;x.stroke()});x.fillStyle="#fff";x.strokeStyle="#33415c";x.lineWidth=2.4;x.beginPath();x.arc(X,Y,7,0,TAU);x.fill();x.stroke();if(ac)etiket(x,"makas "+v.a+"°",300,40,100,30,{px:18,cizgi:"#22b573",k:2.4});if(g){const q=P(v.a,R-8);isikKutu(x,q[0]-16,q[1]-16,32,32,t,16)}}});
F3.tnis4ilet=r=>{for(let i=0;i<6;i++)r();const a=(5+(Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%11)*5;return FN("C","n428makas",{a},
  SK("Dedemin bahçe makası açıölçerin üstünde açık duruyor.","Makasın ağzı kaç derece açık?",sayiSik2(r,a,180-a,[a+5,a-5,a+10]),["Alt kol sıfırda. Üst kolu izle.","Yanan çizgiyi sıfırdan başlayarak oku."],`${a} derece`),
  SK(`Makası ${a} derece okuduk. Kontrol edelim.`,`Neden ${180-a} derece olamaz?`,bakariz(r,["Açı dar, 90'dan küçük olmalı.","Makasın iki kolu eşit uzunlukta.","Açıölçerde o sayı yazmaz."]),["Açı dik açıdan küçük mü?","Yanan çizgi 90'ın hangi yanında?"],"Dar açı 90'dan küçüktür"),`Makas ${a} derece açık`)};

}catch(e){console.error("FIN3 parça 4_28.js",e)}
try{/* 4_29.js */
// 29 Nisan finali · çerçeve (A)
sahne2("n429cerceve",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],g=yard2(S),W=150,H=108,X=78,Y=36;zemin(x,200,"#f6ecff");x.fillStyle="#c98f52";x.strokeStyle="#7a4a1c";x.lineWidth=2.4;x.fillRect(X,Y,W,H);x.strokeRect(X,Y,W,H);x.fillStyle="#d8f1ff";x.fillRect(X+14,Y+14,W-28,H-28);x.strokeRect(X+14,Y+14,W-28,H-28);Z.spr(x,"hr_tulip",X+W/2,Y+H/2,56);etiket(x,v.u+" cm",X+W/2,166,90,28,{px:18,cizgi:"#c2255c",k:2.4});etiket(x,v.k+" cm",40,Y+H/2,68,28,{px:18,cizgi:"#1c7ed6",k:2.4});if(g){x.strokeStyle="#ffb020";x.lineWidth=7;x.lineCap="round";x.beginPath();if(S.as)x.rect(X,Y,W,H);else{x.moveTo(X,Y);x.lineTo(X,Y+H);x.lineTo(X+W,Y+H)}x.stroke()}if(ac)etiket(x,v.u+" + "+v.k+" = "+(v.u+v.k)+" cm",180,17,150,28,{px:PX,cizgi:"#22b573",k:2.4})}});
F3.tnis4toh=r=>{for(let i=0;i<6;i++)r();const u=30+((Math.floor(r()*97)+Math.floor(r()*89))%7)*5,k=u-[5,10,15,12,8][(Math.floor(r()*83)+Math.floor(r()*79))%5],y=u+k,T=2*y;return FN("A","n429cerceve",{u,k},
  SK("Dikdörtgen çerçevenin dört kenarına ip yapıştırılacak.","Bir uzun, bir kısa kenar toplam kaç santimetre?",sayiSik2(r,y,u-k,[y+10,y-10,y+5]),["Yanındaki iki boyu oku.","Yanan iki kenarı topla."],`${y} santimetre`),
  SK(`Bir uzun, bir kısa kenar ${y} santimetre ediyor.`,"Bütün çerçeveye kaç santimetre ip gerekir?",sayiSik2(r,T,y+2,[T+10,T-10,y+u]),["Karşılıklı kenarlar eşit.","Yanan yolda aynı ikiliden iki tane var."],`${T} santimetre`),`2 × ${y} = ${T} cm`)};

}catch(e){console.error("FIN3 parça 4_29.js",e)}
try{/* 4_30.js */
// 30 Nisan finali · yürüyüş (B)
sahne2("n430yuruyus",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,ac=S.coz[0],son=S.coz[1],g=yard2(S),X0=30,W=300,E=X0+W*v.y/v.u,Y=128;zemin(x,200,"#dff2d0");x.fillStyle="#8fce6a";x.fillRect(0,Y,360,72);x.strokeStyle="#d9b27c";x.lineWidth=18;x.lineCap="round";x.beginPath();x.moveTo(X0,Y+14);x.lineTo(X0+W,Y+14);x.stroke();x.strokeStyle="#2f9e44";x.lineWidth=7;x.beginPath();x.moveTo(X0,Y+14);x.lineTo(E,Y+14);x.stroke();if(g||ac){x.strokeStyle="#e8590c";x.lineWidth=5;x.setLineDash([9,8]);x.beginPath();x.moveTo(E+10,Y+14);x.lineTo(X0+W,Y+14);x.stroke();x.setLineDash([])}Z.spr(x,"girl",E,Y-20,48);Z.spr(x,"hr_triangular_flag",X0+W,Y-14,38);etiket(x,"yolun tamamı "+v.u/1000+" km",180,28,190,30,{px:18,cizgi:"#6a3fe0",k:2.4});etiket(x,"yürüdü "+v.yt,104,178,176,29,{px:PX,cizgi:"#2f9e44",k:2.4});if(son)etiket(x,"kaldı "+v.kt,276,178,150,29,{px:PX,cizgi:"#e8590c",k:2.4});if(g&&!S.as)isikKutu(x,85,13,190,30,t)}});
F3.tnis4faz=r=>{for(let i=0;i<6;i++)r();const km=m=>(m>=1000?Math.floor(m/1000)+" km":"")+(m>=1000&&m%1000?" ":"")+(m%1000?m%1000+" m":""),u=(3+(Math.floor(r()*97)+Math.floor(r()*89))%3)*1000;let y;do y=1000+((Math.floor(r()*97)+Math.floor(r()*89)+Math.floor(r()*83))%14+1)*100;while(y===2000||y>u-400||u-y===y);const k=u-y;return FN("B","n430yuruyus",{u,y,yt:km(y),kt:km(k)},
  SK(`Yürüyüş yolu ${u/1000} kilometre. Ela ${km(y)} yürüdü.`,"Kalan yolu nasıl buluruz?",bakariz(r,["Yolun tamamından yürüdüğünü çıkarırız.","Yolun tamamına yürüdüğünü ekleriz.","Yürüdüğü yolu ikiye böleriz."]),["Kalan yol, bütün yoldan uzun olabilir mi?","Kesik çizgi, bütünün yürünmeyen bölümü."],"Bütünden yürüdüğünü çıkarırız"),
  SK(`Yolun tamamı ${u} metre. Ela ${y} metre yürüdü.`,"Geriye ne kadar yol kaldı?",bakariz(r,[km(k),km(k+1000),km(k>1100?k-1000:k+200)]),["Önce bütün kilometreleri düşün.","Yürüdüğüne ne eklersek yolun tamamı olur?"],km(k)),`${km(u)} − ${km(y)} = ${km(k)}`)};

}catch(e){console.error("FIN3 parça 4_30.js",e)}
try{/* 1_1.js */
// 1 Mayıs finali · alışveriş çantaları (A: Anla→Çöz)
sahne2("m5_11",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#d9b98c",168);const s=v.s;[[92,v.a,"sol"],[268,v.b,"sağ"]].forEach((q,i)=>{const Y=q[1]===v.a&&v.a>v.b||q[1]===v.b&&v.b>v.a?20:0;x.strokeStyle="#5d6b78";x.lineWidth=2.4;x.beginPath();x.moveTo(q[0],34+Y);x.lineTo(q[0]-52,118+Y);x.moveTo(q[0],34+Y);x.lineTo(q[0]+52,118+Y);x.stroke();for(let k=0;k<q[1];k++)Z.spr(x,"hr_red_apple",q[0]-30+(k%4)*20,104+Y-Math.floor(k/4)*20,24);x.fillStyle="#c9d2da";x.beginPath();x.roundRect(q[0]-58,118+Y,116,12,6);x.fill();x.stroke();if(S.yard===2&&!S.coz[S.as])isikKutu(x,q[0]-58,46+Y,116,86,t,8);if(S.coz[1])etiket(x,q[1]+" elma",q[0],160,90,28,{cizgi:"#b5302b",k:2.2})});const e=Math.sign(v.b-v.a)*20;x.strokeStyle="#e0a030";x.lineWidth=9;x.beginPath();x.moveTo(92,34+(e<0?20:0));x.lineTo(268,34+(e>0?20:0));x.stroke();x.fillStyle="#d9483b";x.beginPath();x.arc(180,44,9,0,7);x.fill()}});
F3.r1den1=r=>{const n=Z.ri(r,4,6),k=Z.ri(r,2,3),sg=r()<.5,a=sg?n:n+k,b=sg?n+k:n,ag=sg?"Sağ":"Sol",hf=sg?"Sol":"Sağ";return FN("A","m5_11",{a,b},SK("Manav terazinin iki kefesine eş elmalar koydu.","Hangi kefe daha ağır?",bakariz(r,[ag+" kefe",hf+" kefe","İkisi eşit"]),["Ağır olan kefe aşağı iner.","Yanan kefelerden hangisi daha aşağıda?"],ag+" kefe"),
  SK("Hafif kefede "+n+", ağır kefede "+(n+k)+" elma var.","Eşit olsun diye hafif kefeye kaç elma eklenmeli?",sayiSik2(r,k,n,[k-1,k+1]),[Z.ek(n,"den")+" "+Z.ek(n+k,"e")+" kadar say.","İki kefedeki elmaları karşılaştır."],k+" elma"),n+" + "+k+" = "+(n+k))};

}catch(e){console.error("FIN3 parça 1_1.js",e)}
try{/* 1_2.js */
// 2 Mayıs finali · merdiven (B: Planla→Çöz)
sahne2("m5_12",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fbeed3","#d9b98c",192);const n=v.n,g=300/n,h=150/n;for(let i=0;i<n;i++){const X=30+i*g,Y=192-(i+1)*h;x.fillStyle=i%2?"#e9c48f":"#c98d4b";x.strokeStyle="#6b431c";x.lineWidth=2;x.beginPath();x.rect(X,Y,g,192-Y);x.fill();x.stroke();if(S.coz[0]&&i%2)Z.yazi(x,S.coz[1]||i<4?String(i+1):"",X+g/2,Y+Math.min(16,h*.7+4),17,"#14264d");if(S.yard===2&&!S.coz[S.as]&&i%2&&(S.as||i<4))isikKutu(x,X+1,Y,g-2,26,t,3)}Z.spr(x,"hr_cat",S.coz[1]?30+n*g-g/2:16,S.coz[1]?26:175,29);etiket(x,"ikişer çıkıyor",96,24,150,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.duraksay=r=>{const n=Z.sec(r,[10,12,8]),c=n/2;return FN("B","m5_12",{n},SK("Kedi "+n+" basamaklı merdiveni ikişer ikişer zıplayarak çıkacak.","Kaç kez zıplayacağını nasıl buluruz?",bakariz(r,["2, 4, 6 diye "+Z.ek(n,"e")+" kadar sayarız.","1, 2, 3 diye basamakları sayarız.","Yalnız ilk basamağa bakarız."]),["Bir zıplayışta kaç basamak çıkıyor?","Yanan basamakların numarası kaç olur?"],"2'şer sayarız"),
  SK("2'şer sayıp "+Z.ek(n,"e")+" varacağız.","Kedi kaç kez zıplar?",sayiSik2(r,c,n,[c-1,c+1]),["Her sayı söyleyişinde bir parmak kaldır.","Yanan basamakları say."],c+" kez"),c+" kez 2 = "+n+" basamak")};

}catch(e){console.error("FIN3 parça 1_2.js",e)}
try{/* 1_3.js */
// 3 Mayıs finali · kütüphane kitabı (C: Çöz→Kontrol et)
sahne2("m5_13",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#d9b98c",186);Z.spr(x,"hr_books",42,34,48);etiket(x,"kitap yarın verilecek",214,32,220,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"].forEach((g,i)=>{const X=29+i*50.4,b=i===v.b,y=S.coz[0]&&i===v.b+1;x.fillStyle=b?"#ffe08a":y?"#d8f3df":"#fffef8";x.strokeStyle=b?"#e08a00":y?"#22b573":"#c9b38a";x.lineWidth=b||y?4:2;x.beginPath();x.roundRect(X-22,72,44,88,8);x.fill();x.stroke();Z.yazi(x,g,X,96,17.6,i>4?"#c2410c":"#14264d");if(b)etiket(x,"bugün",X-3,176,50,24,{px:14,cizgi:"#e08a00",k:2});if(y)etiket(x,"yarın",X+8,176,46,24,{px:14,cizgi:"#22b573",k:2});if(S.yard===2&&!S.coz[S.as]&&(i===v.b||i===v.b+1))isikKutu(x,X-20,76,40,80,t,6)})}});
F3.y6gun1=r=>{const G=["pazartesi","salı","çarşamba","perşembe","cuma","cumartesi","pazar"],b=Z.ri(r,0,3),y=G[b+1];return FN("C","m5_13",{b},SK("Bugün "+G[b]+". Nil kütüphane kitabını yarın verecek.","Kitabı hangi gün verecek?",bakariz(r,[y,G[b+2],G[b?b-1:6]].map(g=>buyuk(g)+" günü")),["Yarın, bugünden hemen sonraki gün.","Yanan iki güne sırayla bak."],buyuk(y)),
  SK("Nil kitabı "+y+" günü verecek dedik.","Doğru mu, nasıl kontrol ederiz?",bakariz(r,["Bir gün geri gidip bugüne geliyor muyuz diye bakarız.","Kitabın sayfalarını sayarız.","Pazar gününü beklemeliyiz."]),["Yarından bir gün geri gelince hangi gün olmalı?",buyuk(y)+" gününden önceki gün hangisi?"],"Bir gün geri gideriz"),"Bugün "+G[b]+", yarın "+y)};

}catch(e){console.error("FIN3 parça 1_3.js",e)}
try{/* 1_4.js */
// 4 Mayıs finali · sinema koltukları (A: Anla→Çöz)
sahne2("m5_14",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#3a2f5a","#7a2f3a",150);v.L.forEach((q,i)=>{const X=60+i*80;x.fillStyle="#d9483b";x.strokeStyle="#7a2413";x.lineWidth=2.4;x.beginPath();x.roundRect(X-32,92,64,76,[16,16,6,6]);x.fill();x.stroke();if(q!=="?"||S.coz[0])Z.spr(x,"child",X,98,52);const kim=q==="?"?(S.coz[0]?"Ece":"boş"):q;etiket(x,kim,X,150,58,28,{zemin:q==="?"?(S.coz[0]?"#d8f3df":"#fff"):"#fff3c4",cizgi:q==="?"?"#5b3fd6":"#e08a00",k:2.4});if(S.yard===2&&!S.coz[S.as]&&(S.as?i===v.b-1||i===v.b||i===v.b+1:q===v.ad))isikKutu(x,X-34,68,68,102,t,8)})}});
F3.y6kon1=r=>{const K=Z.karis(r,["Can","Ali","Su"]),b=Z.ri(r,1,2),L=K.slice();L.splice(b,0,"?");const sol=L[b-1],sag=L[b+1],ad=L[b-1];return FN("A","m5_14",{L,b,ad},SK("Dört arkadaş sinemada yan yana oturacak. Ece, "+sol+" ile "+sag+" arasında oturuyor.","Ece'nin iki yanında kimler var?",bakariz(r,[sol+" ve "+sag,sol+" ve "+K.find(k=>k!==sol&&k!==sag),sag+" ve "+K.find(k=>k!==sol&&k!==sag)]),["Arasında sözünden önce kimler yazıyor?","Yanan çocuğun sağındaki boş koltuğa bak."],sol+" ve "+sag),
  SK("Ece, "+sol+" ile "+sag+" arasına oturdu.","Resme bakınca "+sol+", Ece'nin hangi yanında?",bakariz(r,["Sol yanında","Sağ yanında","Arkasında"]),["Resimde Ece'nin koltuğunu bul.","Ekranın sol kenarına hangisi daha yakın?"],"Sol yanında"),sol+", Ece, "+sag)};

}catch(e){console.error("FIN3 parça 1_4.js",e)}
try{/* 1_5.js */
// 5 Mayıs finali · kalemler (B: Planla→Çöz)
sahne2("m5_15",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,C=["#e0553f","#2f74c4","#3f8f4a"];zemin(x,206,"#fbeed3","#d9b98c",12);v.L.forEach((h,i)=>{const Y=44+i*48,X0=S.coz[0]?84:84+v.k[i];x.fillStyle=C[i];x.strokeStyle="rgba(30,20,10,.55)";x.lineWidth=2;x.beginPath();x.rect(X0,Y-12,h,24);x.fill();x.stroke();x.fillStyle="#f6d9b0";x.beginPath();x.moveTo(X0+h,Y-12);x.lineTo(X0+h+18,Y);x.lineTo(X0+h,Y+12);x.closePath();x.fill();x.stroke();Z.yazi(x,v.ad[i],42,Y,18,C[i]);if(S.yard===2&&!S.coz[S.as])isikKutu(x,S.as?X0+h-6:X0-8,Y-15,S.as?28:16,30,t,6)});if(S.coz[0]){x.strokeStyle="#5d3616";x.lineWidth=3;x.beginPath();x.moveTo(82,22);x.lineTo(82,166);x.stroke()}etiket(x,"hangi kalem en uzun?",190,186,210,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.y8boy1=r=>{const L=karSik_(r,[120,150,185]),k=L.map(h=>h===120?96:h===150?58:0),ad=["kırmızı","mavi","yeşil"],i=L.indexOf(185);return FN("B","m5_15",{L,k,ad},SK("Masada üç kalem dağınık duruyor. En uzun kalemi bulacağız.","Kalemleri nasıl dizmeli?",bakariz(r,["Uçlarını aynı çizgiye getirmeli.","Renklerine göre dizmeli.","Üst üste yığmalı."]),["Boy ölçerken hepsi aynı yerden başlamalı.","Yanan uçlar aynı hizada mı?"],"Aynı çizgiden başlatmalı"),
  SK("Kalemlerin uçlarını aynı çizgiye getirdik.","En uzun kalem hangisi?",bakariz(r,[buyuk(ad[i]),buyuk(ad[(i+1)%3]),buyuk(ad[(i+2)%3])]),["Hangi kalem en ileriye uzanıyor?","Yanan uçlara bak."],buyuk(ad[i])),"En uzun "+ad[i]+" kalem")};

}catch(e){console.error("FIN3 parça 1_5.js",e)}
try{/* 1_6.js */
// 6 Mayıs finali · diş fırçalama (C: Çöz→Kontrol et)
sahne2("m5_16",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,R=["#ffd9a0","#6fc3ee","#f08a5a","#2a3868"],A=["sabah","öğle","akşam","gece"];zemin(x,206,"#e8f1fb","#d9b98c",194);A.forEach((s,i)=>{const X=8+i*87;x.fillStyle=R[i];x.strokeStyle="#5d6b78";x.lineWidth=2.4;x.beginPath();x.roundRect(X,20,83,120,10);x.fill();x.stroke();if(i<3)Z.spr(x,"hr_sun",X+[20,42,64][i],[74,46,78][i],34);else Z.spr(x,"hr_crescent_moon",X+46,54,32);etiket(x,s,X+41.5,160,78,28,{cizgi:"#5d6b78",k:2.2});if(i===0||(i===3&&S.coz[0]))Z.spr(x,"hr_toothbrush",X+42,112,38);if(S.yard===2&&!S.coz[S.as]&&(S.as||i===3||i===2))isikKutu(x,X+2,22,79,116,t,8)})}});
F3.y10gun1=r=>FN("C","m5_16",{},SK("Mert günde iki kez dişini fırçalar. Birini kahvaltıdan sonra, birini uyumadan önce.","Uyumadan önce günün hangi zamanı?",bakariz(r,["Gece","Öğle","Sabah"]),["Uyumadan önce gökyüzü nasıl olur?","Ay hangi pencerede?"],"Gece"),
  SK("Mert sabah ve gece fırçalar dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,["Günü sabahtan geceye sırayla düşünürüz.","Fırçanın rengine bakarız.","Yalnız öğleni düşünürüz."]),["Gün hangi zamanla başlar, hangisiyle biter?","Yanan pencereleri sırayla söyle."],"Günü sırayla düşünürüz"),"sabah ve gece: 2 kez");

}catch(e){console.error("FIN3 parça 1_6.js",e)}
try{/* 1_7.js */
// 7 Mayıs finali · doğum günü süsü (A: Anla→Çöz)
sahne2("m5_17",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,C=["#e0553f","#2f74c4","#ffc93c"],n=v.n;zemin(x,206,"#fde8ee","#d9b98c",192);x.strokeStyle="#6b5a7a";x.lineWidth=3;x.beginPath();x.moveTo(6,58);x.quadraticCurveTo(180,86,354,58);x.stroke();for(let i=0;i<=n;i++){const X=26+i*308/n,Y=60+Math.sin(i/n*Math.PI)*13,son=i===n;if(son&&!S.coz[1]){x.strokeStyle="#5b3fd6";x.setLineDash([5,4]);x.lineWidth=2.6;x.beginPath();x.moveTo(X-15,Y);x.lineTo(X+15,Y);x.lineTo(X,Y+44);x.closePath();x.stroke();x.setLineDash([]);Z.yazi(x,"?",X,Y+16,20,"#5b3fd6")}else{x.fillStyle=C[v.B[i%v.B.length]];x.strokeStyle="rgba(30,20,40,.45)";x.lineWidth=1.8;x.beginPath();x.moveTo(X-15,Y);x.lineTo(X+15,Y);x.lineTo(X,Y+44);x.closePath();x.fill();x.stroke()}if(S.yard===2&&!S.coz[S.as]&&(S.as?i>=n-v.B.length&&i<n:i<v.B.length))isikKutu(x,X-16,Y-6,32,54,t,5)}Z.spr(x,"hr_birthday_cake",180,152,60)}});
F3.y11cic1=r=>{const B=Z.sec(r,[[0,1,2],[0,1,1],[2,0,1]]),n=Z.sec(r,[8,7]),R=["kırmızı","mavi","sarı"],ad=B.map(k=>R[k]).join(", "),h=R[B[n%3]],c=[...new Set(R)];return FN("A","m5_17",{B,n},SK("Doğum günü için süsler bir kuralla asılıyor.","Hangi takım tekrar ediyor?",bakariz(r,[ad,R[B[1]]+", "+R[B[1]]+", "+R[B[0]]===ad?"mavi, kırmızı, kırmızı":R[B[1]]+", "+R[B[1]]+", "+R[B[0]],R[B[0]]+", "+R[B[0]]+", "+R[B[1]]]),["Baştan başla, renkleri sırayla söyle.","Yanan süsler bir takım."],ad),
  SK("Takım: "+ad+".","Sıradaki süs hangi renk?",bakariz(r,[buyuk(h)].concat(c.filter(k=>k!==h).map(buyuk))),["Son asılan süsün renginden devam et.","Son takım bitmiş mi, yarım mı? Baştan söyle."],buyuk(h)),"Sıradaki "+h)};

}catch(e){console.error("FIN3 parça 1_7.js",e)}
try{/* 1_8.js */
// 8 Mayıs finali · oyuncak kulesi (B: Planla→Çöz)
sahne2("m5_18",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fde8ee","#d9b98c",168);v.L.forEach((k,i)=>{const X=44+i*68;ma1Oyun.CIZ.cisim(x,k,X,166,k==="kup"?54:58);if(S.yard===2&&!S.coz[S.as]&&(S.as?k!=="kure":i===v.z))isikKutu(x,X-31,104,64,66,t,8)});etiket(x,"üst üste durur mu?",180,30,200,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.y12cis1=r=>{const k=Z.ri(r,2,3),L=Z.karis(r,Array(k).fill("kup").concat(["sil"]).concat(Array(4-k).fill("kure"))),n=k+1,z=L.indexOf("kure");return FN("B","m5_18",{L,z},SK("Mina oyuncaklarından kule yapacak. Kule yıkılmasın istiyor.","Önce hangi oyuncakları ayırmalı?",bakariz(r,["Yuvarlanıp düşenleri","Kırmızı olanları","En büyük olanı"]),["Bir topun üstüne başka oyuncak koyabilir misin?","Yanan oyuncak yerinde durur mu?"],"Yuvarlanıp düşenleri"),
  SK("Mina küreleri ayırdı. Öbür oyuncaklar üst üste durur.","Kule için kaç oyuncak kaldı?",sayiSik2(r,n,5,[n-1,n+1]),["Küre olmayanları say.","Yanan oyuncakları say."],n+" oyuncak"),"Kulede "+n+" oyuncak")};

}catch(e){console.error("FIN3 parça 1_8.js",e)}
try{/* 1_9.js */
// 9 Mayıs finali · pencere camı (C: Çöz→Kontrol et)
sahne2("m5_19",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#c98d4b",176);x.fillStyle="#f6d9b0";x.strokeStyle="#7a4a1c";x.lineWidth=5;x.beginPath();x.rect(34,24,128,128);x.fill();x.stroke();x.fillStyle="#bfe6f7";x.strokeStyle="#2f74a4";x.lineWidth=3;x.save();x.translate(98,88);x.beginPath();x.rect(-44,-44,88,88);x.fill();x.stroke();x.restore();etiket(x,"çerçeve",98,170,90,26,{cizgi:"#7a4a1c",k:2.2});x.save();x.translate(264,88);x.rotate(S.coz[1]?0:Math.PI/4);x.fillStyle="#bfe6f7";x.beginPath();x.rect(-42,-42,84,84);x.fill();x.stroke();x.restore();etiket(x,"yerdeki cam",264,170,120,26,{cizgi:"#2f74a4",k:2.2});if(S.yard===2&&!S.coz[S.as]){isikKutu(x,202,26,124,124,t,8);if(S.as)isikKutu(x,48,38,100,100,t,8)}}});
F3.sekil1=r=>FN("C","m5_19",{},SK("Yerdeki cam eğik duruyor. Dört kenarı eşit, dört köşesi var.","Bu cam hangi şekilde?",bakariz(r,["Kare","Üçgen","Daire"]),["Kenarlarını ve köşelerini say.","Başını biraz yana eğ, öyle bak."],"Kare"),
  SK("Cam kare dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,["Camı çevirir, çerçeveye oturur mu bakarız.","Camın rengine bakarız.","Camı ikiye böleriz."]),["Çerçevenin boşluğu da kare.","Şekil dönünce değişir mi?"],"Çevirip bakarız"),"Kare dönünce de kare");

}catch(e){console.error("FIN3 parça 1_9.js",e)}
try{/* 1_10.js */
// 10 Mayıs finali · öğle yemeği (A: Anla→Çöz)
sahne2("m5_110",{H:206,kutu:S=>S.v.L.map((v,i)=>[v,6+i*118,30,112,118]),ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e3f2ea","#c98d4b",192);v.L.forEach((q,i)=>{const X=62+i*118,s=S.vur===q&&!S.coz[S.as],d=S.coz[0]&&q===v.a||S.coz[1]&&q===v.h;ma1Oyun.CIZ.saat(x,X,88,50,Math.floor(q/2)%12||12,q%2?30:0);if(s||d){x.strokeStyle=d?"#22b573":"#6a3fe0";x.lineWidth=5;x.beginPath();x.arc(X,88,57,0,TAU);x.stroke()}if(S.yard===2&&!S.coz[S.as]&&(q===(S.as?v.h:v.a)||i===v.z))isikKutu(x,X-56,32,112,112,t,56)});etiket(x,"yemek yarım saat sonra",180,170,230,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.y11buc1=r=>{const s=Z.sec(r,[9,12]),a=2*s,h=a+1,y=a+2,L=karSik_(r,[a,h,y]),z=L.indexOf(y);return FN("A","m5_110",{a,h,L,z},TK("Saat şimdi "+s+".00. Yemek yarım saat sonra.","Şimdiki saati gösteren saate dokun.",a,[h,y],["Tam saatte uzun ibre nerede durur?","Yanan saatlerden birinde uzun ibre tam yerinde."],s+".00"),
  TK("Yemek yarım saat sonra yenecek.","Yemek saatini gösteren saate dokun.",h,[a,y],["Yarım saat sonra uzun ibre 6'ya gelir.","Yanan saatlerden birinde uzun ibre tam yerinde."],s+".30"),"Yemek "+s+".30")};

}catch(e){console.error("FIN3 parça 1_10.js",e)}
try{/* 1_11.js */
// 11 Mayıs finali · dondurma oyu (B: Planla→Çöz)
sahne2("m5_111",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fff","#d9b98c",200);const ad=["çilek","limon","kakao"],R=["#f7a6c4","#ffe066","#a8704a"];for(let i=0;i<=7;i++){x.strokeStyle="#e3e8ee";x.lineWidth=1.2;x.beginPath();x.moveTo(50,166-i*21);x.lineTo(340,166-i*21);x.stroke();if(i)Z.yazi(x,String(i),36,177-i*21,16,"#4a5a6a")}v.o.forEach((n,k)=>{const X=100+k*95;for(let i=0;i<n;i++){x.fillStyle=R[k];x.strokeStyle="rgba(40,30,30,.5)";x.lineWidth=1.6;x.beginPath();x.rect(X-26,166-(i+1)*21+1,52,19);x.fill();x.stroke()}Z.yazi(x,ad[k],X,184,18.5,"#14264d");if(S.yard===2&&!S.coz[S.as]&&(S.as?k===v.m||k===v.a:1))isikKutu(x,X-30,162-n*21,60,n*21+8,t,5)})}});
F3.y2gra1=r=>{const o=karSik_(r,[Z.ri(r,6,7),Z.ri(r,4,5),Z.ri(r,2,3)]),mx=Math.max(...o),mn=Math.min(...o),m=o.indexOf(mx),a=o.indexOf(mn),ad=["çilekli","limonlu","kakaolu"],c=mx-mn;return FN("B","m5_111",{o,m,a},SK("Sınıf en sevdiği dondurmayı seçti. En çok sevilen, en az sevilenden kaç oy fazla?","Hangi iki sütuna bakmalı?",bakariz(r,["En uzun ve en kısa sütuna","Yalnız en uzun sütuna","Ortadaki sütuna"]),["En çok hangi sütun, en az hangi sütun demek?","Yanan sütunların boylarını karşılaştır."],"En uzun ve en kısa"),
  SK(buyuk(ad[m])+" "+mx+" oy, "+ad[a]+" "+mn+" oy almış.","Aradaki fark kaç oy?",sayiSik2(r,c,mx,[c-1,c+1]),["Kısa sütunun bittiği yerden yukarı say.",Z.ek(mn,"den")+" "+Z.ek(mx,"e")+" kaç adım var?"],c+" oy"),mx+" − "+mn+" = "+c+" oy")};

}catch(e){console.error("FIN3 parça 1_11.js",e)}
try{/* 1_12.js */
// 12 Mayıs finali · çizgi film (C: Çöz→Kontrol et)
sahne2("m5_112",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8dcff","#c98d4b",176);x.fillStyle="#22314d";x.beginPath();x.roundRect(20,26,150,112,10);x.fill();x.fillStyle="#bfe6f7";x.beginPath();x.roundRect(30,36,130,92,6);x.fill();Z.spr(x,"hr_rocket",94,82,62);ma1Oyun.CIZ.saat(x,264,82,56,S.coz[0]?v.a+1:v.a,0);etiket(x,S.coz[0]?"bitiş":"başlangıç",264,158,112,28,{cizgi:"#5b3fd6",k:2.2});etiket(x,"1 saat sürüyor",95,158,150,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});if(S.yard===2&&!S.coz[S.as])isikKutu(x,204,22,120,120,t,60)}});
F3.y4saa1=r=>{const a=Z.ri(r,2,8),c=a+1;return FN("C","m5_112",{a},SK("Zeynep saat "+a+".00'"+Z.ek(a,"de").split("'")[1]+" çizgi film izlemeye başladı. Film 1 saat sürüyor.","Film kaçta biter?",bakariz(r,[c+".00",a+".00",(c+1)+".00"]),["Bir saat sonra kısa ibre nereye gelir?",Z.ek(a,"den")+" sonra hangi sayı var?"],c+".00"),
  SK("Film "+c+".00'"+Z.ek(c,"de").split("'")[1]+" bitti dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,["1 saat geri gidip başlangıca bakarız.","Filmin adına bakarız.","1 saat daha ekleriz."]),["Bitişten başlangıca dönersek ne buluruz?","Saati geri al: "+c+", "+a+"."],"1 saat geri gideriz"),a+".00 → "+c+".00")};

}catch(e){console.error("FIN3 parça 1_12.js",e)}
try{/* 1_13.js */
// 13 Mayıs finali · şemsiyeler (A: Anla→Çöz)
sahne2("m5_113",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#c3d2de","#8d959c",190);for(let i=0;i<v.c;i++){const X=30+i*300/(v.c-1);Z.spr(x,"child",X,82,40);if(S.coz[1]&&i<v.c)Z.spr(x,"hr_umbrella_with_rain_drops",X,44,40)}for(let i=0;i<v.s;i++){const X=30+i*300/(v.c-1);if(!S.coz[1])Z.spr(x,"hr_umbrella_with_rain_drops",X,148,42)}if(S.yard===2&&!S.coz[S.as])for(let i=S.as?v.s:0;i<v.c;i++)isikKutu(x,30+i*300/(v.c-1)-20,S.as?60:58,40,S.as?46:112,t,8);etiket(x,"çocuk "+v.c+", şemsiye "+v.s,180,186,220,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.y8esl1=r=>{const c=9,k=Z.sec(r,[2,4]),s=c-k;return FN("A","m5_113",{c,s},SK(c+" çocuk yağmurda dışarı çıkacak. Kapıda "+s+" şemsiye var.","Hangisi daha çok?",bakariz(r,["Çocuklar","Şemsiyeler","İkisi eşit"]),["Her çocuğu bir şemsiyeyle eşle.","Yanan sıralarda karşısı boş kalan var mı?"],"Çocuklar"),
  SK("Her çocuğa bir şemsiye verilecek.","Kaç şemsiye daha gerekir?",sayiSik2(r,k,s,[k-1,k+1]),["Şemsiyesiz kalan çocukları say.","Yanan çocukları say."],k+" şemsiye"),s+" + "+k+" = "+c)};

}catch(e){console.error("FIN3 parça 1_13.js",e)}
try{/* 1_14.js */
// 14 Mayıs finali · kitaplık karışı (B: Planla→Çöz)
sahne2("m5_114",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=300/v.n;zemin(x,206,"#fbeed3","#d9b98c",196);x.fillStyle="#b98148";x.strokeStyle="#6b431c";x.lineWidth=3;x.beginPath();x.rect(30,34,300,86);x.fill();x.stroke();x.fillStyle="#7a4a1c";x.fillRect(38,42,284,70);["hr_blue_book","hr_orange_book","hr_green_book","hr_closed_book"].forEach((b,i)=>[0,1].forEach(k=>Z.spr(x,b,60+i*33+k*140,78,42)));const n=S.coz[0]?v.n:1;for(let i=0;i<n;i++){const X=30+i*g;x.strokeStyle="#e08a00";x.lineWidth=4;x.beginPath();x.moveTo(X+3,142);x.quadraticCurveTo(X+g/2,126,X+g-3,142);x.stroke();x.fillStyle="#e08a00";[X+3,X+g-3].forEach(q=>{x.beginPath();x.arc(q,142,4,0,7);x.fill()});if(S.coz[1])Z.yazi(x,String(i+1),X+g/2,158,18,"#177a4e");if(S.yard===2&&!S.coz[S.as])isikKutu(x,X+2,122,g-4,28,t,6)}etiket(x,S.coz[0]?"karışlar uç uca":"bir karış",180,184,170,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.atasolc=r=>{const n=Z.sec(r,[6,9]);return FN("B","m5_114",{n},SK("Umut kitaplığın boyunu eliyle ölçecek. Cetveli yok.","Doğru ölçmek için ne yapmalı?",bakariz(r,["Hep aynı eliyle, karışları uç uca koymalı.","Karışların arasında boşluk bırakmalı.","Bir karış, bir adım kullanmalı."]),["Ölçerken boşluk kalırsa sonuç doğru olur mu?","Yanan karışın bittiği yerden devam et."],"Karışları uç uca koymalı"),
  SK("Umut karışlarını uç uca koydu.","Kitaplık kaç karış?",sayiSik2(r,n,n+2,[n-1,n+1]),["Turuncu yayları say.","Yanan karışları soldan başlayarak say."],n+" karış"),"Kitaplık "+n+" karış")};

}catch(e){console.error("FIN3 parça 1_14.js",e)}
try{/* 1_15.js */
// 15 Mayıs finali · koşu yarışı (C: Çöz→Kontrol)
const Y15=[["hr_rabbit","Tavşan"],["hr_turtle","Kaplumbağa"],["hr_dog","Köpek"],["hr_cat","Kedi"],["hr_duck","Ördek"],["hr_horse","At"]];
sahne2("m5_115",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,X=i=>44+(v.L.length-1-i)*58;zemin(x,206,"#bfe6f7","#a8d37a",70);x.fillStyle="#d98a5a";x.fillRect(0,96,360,70);x.strokeStyle="#fff";x.lineWidth=2.4;x.setLineDash([12,9]);x.beginPath();x.moveTo(0,131);x.lineTo(330,131);x.stroke();x.setLineDash([]);for(let k=0;k<14;k++){x.fillStyle=k%2?"#22314d":"#fff";x.fillRect(326,96+k*5,7,5);x.fillStyle=k%2?"#fff":"#22314d";x.fillRect(333,96+k*5,7,5)}etiket(x,"bitiş",322,80,62,26,{cizgi:"#c2410c",k:2.2});v.L.forEach((k,i)=>{Z.spr(x,Y15[k][0],X(i),126,44,{flip:true});if(S.coz[0]&&i===v.i)etiket(x,(i+1)+".",X(i),176,38,26,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})});if(S.yard===2&&!S.coz[S.as])v.L.forEach((k,i)=>{if(S.as?i<v.i:i<=v.i)isikKutu(x,X(i)-25,102,50,50,t,10)})}});
F3.y4kor1=r=>{const L=Z.karis(r,[0,1,2,3,4,5]).slice(0,5),i=Z.ri(r,2,3),ad=Y15[L[i]][1],n=i+1;return FN("C","m5_115",{L,i},SK("Beş hayvan yarışıyor. Bitişe en yakın olan birinci.",ad+" kaçıncı sırada?",bakariz(r,[n+". sırada",(n===3?2:3)+". sırada",(n===3?4:2)+". sırada"]),["Saymaya bitiş çizgisinden başla.","Yananları sağdan sola say."],n+". sırada"),
  SK(ad+" "+n+". sırada dedik. Önündekilerle kontrol edelim.",["Tavşanın","Kaplumbağanın","Köpeğin","Kedinin","Ördeğin","Atın"][L[i]]+" önünde kaç hayvan var?",sayiSik2(r,i,n,[i-1,5-i]),["Bitişe ondan daha yakın olanları say.","Yanan hayvanları say."],i+" hayvan"),"Önünde "+i+", kendisi "+n+".")};

}catch(e){console.error("FIN3 parça 1_15.js",e)}
try{/* 1_16.js */
// 16 Mayıs finali · dolaptaki bardaklar (A: Anla→Çöz)
sahne2("m5_116",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#f7e8cf","#c98d4b",196);x.fillStyle="#b98148";x.strokeStyle="#6b431c";x.lineWidth=3;x.beginPath();x.roundRect(14,30,332,140,8);x.fill();x.stroke();x.fillStyle="#f3dcb8";x.fillRect(24,40,150,120);const ac=S.coz[1],B=(X,Y)=>{x.fillStyle="#cfeaf8";x.strokeStyle="#3f7fa8";x.lineWidth=2;x.beginPath();x.moveTo(X-11,Y-16);x.lineTo(X+11,Y-16);x.lineTo(X+8,Y+14);x.lineTo(X-8,Y+14);x.closePath();x.fill();x.stroke()};x.fillStyle=ac?"#f3dcb8":"#d9a05a";x.fillRect(186,40,150,120);for(let i=0;i<v.g;i++)B(50+(i%4)*34,72+Math.floor(i/4)*52);if(ac)for(let i=0;i<v.n-v.g;i++)B(212+(i%4)*34,72+Math.floor(i/4)*52);else{x.fillStyle="#6b431c";x.beginPath();x.arc(198,100,5,0,TAU);x.fill()}etiket(x,"dolapta "+v.n+" bardak",180,16,190,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});if(S.yard===2&&!S.coz[S.as]){if(!S.as)isikKutu(x,60,2,240,28,t,8);else isikKutu(x,24,40,150,120,t,10)}}});
F3.y7bal1=r=>{const D=Z.sec(r,[[8,5],[9,4],[10,6]]),n=D[0],g=D[1],c=n-g;return FN("A","m5_116",{n,g},SK("Misafir dolabında "+n+" bardak var. Dolabın bir kapağı açık, bir kapağı kapalı.",n+" neyin sayısı?",bakariz(r,["Dolaptaki bütün bardakların","Yalnız görünen bardakların","Kapalı kapağın arkasındakilerin"]),["Dolabın üstündeki yazıyı oku.","Yanan yazı ne diyor?"],"Bütün bardaklar"),
  SK("Açık tarafta "+g+" bardak görünüyor.","Kapalı kapağın arkasında kaç bardak var?",sayiSik2(r,c,g,[c-1,c+1]),[Z.ek(g,"den")+" "+Z.ek(n,"e")+" kadar say.","Görünen bardakların üstüne kaç gelince "+n+" olur?"],c+" bardak"),g+" + "+c+" = "+n)};

}catch(e){console.error("FIN3 parça 1_16.js",e)}
try{/* 1_17.js */
// 17 Mayıs finali · dolmuş parası (B: Planla→Çöz)
sahne2("m5_117",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#bfe6f7","#8d959c",120);Z.spr(x,"hr_minibus",80,84,96);etiket(x,"dolmuş "+v.n+" TL",80,30,136,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});x.fillStyle="#fffef8";x.strokeStyle="#8a5a2b";x.lineWidth=2.6;x.beginPath();x.roundRect(160,40,190,150,10);x.fill();x.stroke();etiket(x,"cüzdan",255,34,86,26,{cizgi:"#8a5a2b",k:2.2});v.P.forEach((p,i)=>{const X=192+(i%4)*42,Y=84+Math.floor(i/4)*58;if(S.coz[1]&&p===1){x.save();x.shadowColor="#ffd43b";x.shadowBlur=14}m117para(x,p,X,Y);if(S.coz[1]&&p===1)x.restore();if(S.yard===2&&!S.coz[S.as]&&p===1)isikKutu(x,X-19,Y-19,38,38,t,19)})}});
function m117para(x,p,X,Y){if(p===1){x.fillStyle="#e9c15a";x.strokeStyle="#8a6a1c";x.lineWidth=2.4;x.beginPath();x.arc(X,Y,17,0,TAU);x.fill();x.stroke();x.fillStyle="#dfe5ea";x.beginPath();x.arc(X,Y,11.5,0,TAU);x.fill()}else{x.fillStyle="#d9c4ee";x.strokeStyle="#7d5aa6";x.lineWidth=2.2;x.beginPath();x.roundRect(X-20,Y-12,40,24,3);x.fill();x.stroke()}Z.yazi(x,p,X,Y+1,17,"#22314d")}
F3.kumbara=r=>{const n=Z.ri(r,4,6),b=Z.sec(r,[2,3].filter(k=>k+n<=8&&k!==n)),P=Z.karis(r,Array(n).fill(1).concat(Array(b).fill(5)));return FN("B","m5_117",{n,b,P},SK("Dolmuş "+n+" TL. Ela bütün parayı yalnız 1 TL'lerle ödemek istiyor.","Cüzdanda önce neyi saymalı?",bakariz(r,["1 TL'leri","5 TL'leri","Bütün paraları"]),["Yalnız 1 TL kullanacak.","Yanan paralar hangileri?"],"1 TL'leri"),
  SK("Ela 1 TL'leri tek tek sayıyor.","Cüzdanda kaç tane 1 TL var?",sayiSik2(r,n,n+b,[b,n-1]),["Yuvarlak paraları say.","Yanan paraları tek tek say."],n+" tane"),n+" tane 1 TL, dolmuşa yeter")};

}catch(e){console.error("FIN3 parça 1_17.js",e)}
try{/* 1_18.js */
// 18 Mayıs finali · park merdiveni (C: Çöz→Kontrol)
sahne2("m5_118",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,w=330/10,Y=k=>184-k*14,X=k=>16+(k-1)*w;zemin(x,206,"#bfe6f7","#a8d37a",184);for(let k=1;k<=10;k++){x.fillStyle=k%2?"#d9c4a0":"#cbb48c";x.strokeStyle="#8a6a3c";x.lineWidth=1.8;x.beginPath();x.rect(X(k),Y(k),w,184-Y(k));x.fill();x.stroke();Z.yazi(x,k,X(k)+w/2,Y(k)+(k<2?8:12),k<2?14:17,"#22314d")}const k=S.coz[0]?v.a+v.b:v.a;Z.spr(x,"hr_cat",X(k)+w/2,Y(k)-18,34);etiket(x,"kedi "+k+". basamakta",112,18,196,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});if(S.yard===2&&!S.coz[S.as])for(let j=v.a+1;j<=v.a+v.b;j++)isikKutu(x,X(j)+1,Y(j),w-2,22,t,4)}});
F3.y2apt1=r=>{const a=Z.ri(r,3,5),b=Z.ri(r,3,4),n=a+b;return FN("C","m5_118",{a,b},SK("Kedi merdivenin "+a+". basamağında. "+b+" basamak daha çıkıyor.","Kaçıncı basamağa gelir?",bakariz(r,[n+". basamağa",(n-1)+". basamağa",(n+1)+". basamağa"]),["Sonraki basamaktan saymaya başla.","Yanan basamakları tek tek say."],n+". basamak"),
  SK("Kontrol için "+n+". basamaktan "+b+" basamak geri inelim.","Hangi basamağa döneriz?",bakariz(r,[a+". basamağa",(a+1)+". basamağa",b===a?(a-1)+". basamağa":b+". basamağa"].map((s,j,A)=>A.indexOf(s)<j?(a+2)+". basamağa":s)),["Kedinin ilk yerine dönmeliyiz.",n+" − "+b+" kaç eder?"],a+". basamak"),a+" + "+b+" = "+n)};

}catch(e){console.error("FIN3 parça 1_18.js",e)}
try{/* 1_19.js */
// 19 Mayıs finali · elma paylaşma (A: Anla→Çöz)
sahne2("m5_119",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,u=S.coz[1]?Z.yum((t-S.coz[1])/30):0;zemin(x,206,"#fbe9d0","#d9a05a",150);for(let i=0;i<v.c;i++){const X=180+(i-(v.c-1)/2)*(330/v.c);Z.spr(x,"child",X,38,46)}const n=v.c/2,E=(X,Y)=>{x.fillStyle="#e2483d";x.strokeStyle="#8f1f1a";x.lineWidth=2.4;x.beginPath();x.arc(X,Y,26,0,TAU);x.fill();x.stroke();x.strokeStyle="#6b431c";x.lineWidth=4;x.beginPath();x.moveTo(X,Y-24);x.lineTo(X+3,Y-34);x.stroke();x.fillStyle="#5fa83c";x.beginPath();x.ellipse(X+11,Y-32,9,5,-.4,0,TAU);x.fill()};for(let i=0;i<n;i++){const X=180+(i-(n-1)/2)*96,Y=140;if(u<=0){E(X,Y);if(S.yard===2&&S.as){x.strokeStyle="#fff";x.lineWidth=3;x.setLineDash([6,5]);x.beginPath();x.moveTo(X,Y-26);x.lineTo(X,Y+26);x.stroke();x.setLineDash([])}}else[0,1].forEach(k=>{const G=180+(i*2+k-(v.c-1)/2)*(330/v.c),X1=X+(G-X)*u,Y1=Y+(104-Y)*u;x.save();x.translate(X1,Y1);x.beginPath();x.rect(k?0:-40,-40,40,80);x.clip();x.translate(0,0);E(0,0);x.restore();x.strokeStyle="#fff";x.lineWidth=3;x.beginPath();x.moveTo(X1,Y1-25);x.lineTo(X1,Y1+25);x.stroke()})}if(S.yard===2&&!S.coz[S.as]&&!S.as)for(let i=0;i<v.c;i++)isikKutu(x,180+(i-(v.c-1)/2)*(330/v.c)-24,14,48,48,t,24)}});
F3.y5ekm1=r=>{const n=Z.sec(r,[2,3]),c=n*2;return FN("A","m5_119",{c},SK(c+" çocuk elma yiyecek. Annesi elmaları ikiye bölüp her çocuğa yarım elma verecek.","Bir çocuk ne kadar elma yer?",bakariz(r,["Yarım elma","Bir bütün elma","İki bütün elma"]),["Cümleyi yeniden oku.","Her çocuğun payı elmanın bir yarısı."],"Yarım elma"),
  SK("Bir elmadan iki yarım çıkıyor.",c+" çocuk için kaç elma gerekir?",sayiSik2(r,n,c,[n+1,n===2?1:5]),["Bir elma kaç çocuğa yeter?","Çocukları ikişer ikişer eşle."],n+" elma"),n+" bütün = "+c+" yarım")};

}catch(e){console.error("FIN3 parça 1_19.js",e)}
try{/* 1_20.js */
// 20 Mayıs finali · fırın sayacı (B: Planla→Çöz)
sahne2("m5_120",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,n=S.coz[1]?v.a-v.k:v.a;zemin(x,206,"#f7e0c9","#c98d4b",186);x.fillStyle="#d5dbe0";x.strokeStyle="#5d6b78";x.lineWidth=3;x.beginPath();x.roundRect(28,24,196,160,12);x.fill();x.stroke();x.fillStyle="#3b2a22";x.beginPath();x.roundRect(44,72,164,96,8);x.fill();x.fillStyle="rgba(255,160,60,.35)";x.fillRect(48,76,156,88);for(let i=0;i<3;i++)Z.spr(x,"hr_cookie",78+i*48,124,40);x.fillStyle="#1f2a36";x.beginPath();x.roundRect(82,32,88,34,6);x.fill();Z.yazi(x,n,126,50,26,"#7dffa8");etiket(x,"dakika",262,50,72,26,{cizgi:"#5d6b78",k:2.2});for(let i=0;i<v.k;i++){const X=250+(i%3)*36,Y=110+Math.floor(i/3)*40;x.fillStyle=S.coz[1]?"#d8f3df":"#fff";x.strokeStyle="#e08a00";x.lineWidth=2.4;x.beginPath();x.arc(X,Y,15,0,TAU);x.fill();x.stroke();Z.yazi(x,S.yard===2&&S.as&&!S.coz[1]||S.coz[1]?v.a-i-1:"−1",X,Y+1,17,"#22314d")}if(S.yard===2&&!S.coz[S.as]&&!S.as)isikKutu(x,78,28,96,42,t,8)}});
F3.y7yay1=r=>{const a=Z.ri(r,10,12),k=Z.ri(r,3,4),n=a-k;return FN("B","m5_120",{a,k},SK("Fırının sayacı "+a+" dakikadan geriye sayıyor. "+k+" dakika geçecek.","Sayaçtaki sayıyı nasıl buluruz?",bakariz(r,["Geriye doğru "+k+" sayı sayarız.","İleri doğru "+k+" sayı sayarız.","Kurabiyeleri sayarız."]),["Sayaç her dakika büyür mü, küçülür mü?","Yanan sayaç "+Z.ek(a,"den")+" başlayıp azalıyor."],"Geriye sayarız"),
  SK(a+" yazan sayaç her dakika 1 azalıyor.",k+" dakika sonra kaç yazar?",sayiSik2(r,n,a+k>19?n+2:a+k,[n-1,n+1]),[Z.ek(a,"den")+" sonra "+(a-1)+" gelir. Devam et.","Yuvarlaklardaki son sayıya bak."],n+" yazar"),a+" − "+k+" = "+n)};

}catch(e){console.error("FIN3 parça 1_20.js",e)}
try{/* 1_21.js */
// 21 Mayıs finali · sulama kabı (C: Çöz→Kontrol)
sahne2("m5_121",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#bfe6f7","#a8d37a",110);const K=(X,n,ad,c)=>{x.fillStyle=c;x.strokeStyle="#22314d";x.lineWidth=2.8;x.beginPath();x.moveTo(X-34,64);x.lineTo(X+34,64);x.lineTo(X+28,122);x.lineTo(X-28,122);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(X+30,108);x.lineTo(X+56,72);x.stroke();x.beginPath();x.arc(X,62,24,Math.PI,0);x.stroke();etiket(x,ad,X,94,54,26,{cizgi:"#22314d",k:1.8});for(let i=0;i<n;i++){const gx=X+(i%4-1.5)*30,gy=146+Math.floor(i/4)*32;x.fillStyle="#9fd4f5";x.strokeStyle="#3f7fa8";x.lineWidth=2;x.beginPath();x.moveTo(gx-10,gy-12);x.lineTo(gx+10,gy-12);x.lineTo(gx+7,gy+12);x.lineTo(gx-7,gy+12);x.closePath();x.fill();x.stroke()}};K(94,v.a,"yeşil","#8fd884");K(262,v.b,"mor","#cdb4f0");etiket(x,"bir kap suyla dolan bardaklar",180,18,270,26,{cizgi:"#3f7fa8",k:1.8});if(S.yard===2&&!S.coz[S.as])[[94,v.a],[262,v.b]].forEach(q=>isikKutu(x,q[0]-64,130,128,q[1]>4?64:34,t,8))}});
F3.y9bar1=r=>{const D=Z.sec(r,[[6,4],[4,7],[5,8],[7,5]]),a=D[0],b=D[1],y=a>b,f=Math.abs(a-b),M=Math.max(a,b),m=Math.min(a,b);return FN("C","m5_121",{a,b},SK("Yeşil kaptaki su "+a+" bardak, mor kaptaki su "+b+" bardak dolduruyor.","Hangi sulama kabı daha çok su alır?",bakariz(r,[y?"Yeşil kap":"Mor kap",y?"Mor kap":"Yeşil kap","İkisi eşit"]),["Çok bardak dolduran kap çok su alır.",a+" ile "+b+" sayılarını karşılaştır."],y?"Yeşil kap":"Mor kap"),
  SK("Kontrol edelim: İki kabın bardaklarını bire bir eşleyelim.",(y?"Yeşil kap mor kaptan":"Mor kap yeşil kaptan")+" kaç bardak fazla su alır?",sayiSik2(r,f,m,[f+1,f===1?4:f-1]),[Z.ek(m,"den")+" "+Z.ek(M,"e")+" kadar say.","Yanan bardakları bire bir eşle, artanı say."],f+" bardak"),m+" + "+f+" = "+M)};

}catch(e){console.error("FIN3 parça 1_21.js",e)}
try{/* 1_22.js */
// 22 Mayıs finali · otoparkta boş yer (A: Anla→Çöz)
sahne2("m5_122",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#bfe6f7","#8d959c",36);for(let i=0;i<v.n;i++){const X=12+(i%6)*57,Y=44+Math.floor(i/6)*76;x.strokeStyle="#fff";x.lineWidth=3;x.strokeRect(X,Y,52,70);if(i<v.d)Z.spr(x,"hr_automobile",X+26,Y+36,44);else if(S.yard===2&&S.as&&!S.coz[1])isikKutu(x,X+3,Y+3,46,64,t,6);if(S.coz[1]&&i>=v.d)etiket(x,i-v.d+1,X+26,Y+36,32,28,{zemin:"#d8f3df",cizgi:"#22b573",k:2})}etiket(x,v.n+" arabalık park, "+v.d+" araba var",180,18,300,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});if(S.yard===2&&!S.coz[S.as]&&!S.as)isikKutu(x,26,2,308,32,t,8)}});
F3.otobus=r=>{const D=Z.sec(r,[[12,8],[12,7],[11,6]]),n=D[0],d=D[1],b=n-d;return FN("A","m5_122",{n,d},SK("Otopark "+n+" arabalık. İçeride "+d+" araba var.","Bu bilgiyle neyi bulabiliriz?",bakariz(r,["Kaç yerin boş olduğunu","Arabaların rengini","Otoparkın saatini"]),["Yazıda yer sayısı ve araba sayısı var.","Arabalar yerlerin bir kısmını doldurmuş."],"Boş yerleri"),
  SK("Her araba bir yer kaplıyor.","Kaç boş yer var?",sayiSik2(r,b,d,[b+1,b-1]),[Z.ek(d,"den")+" "+Z.ek(n,"e")+" kadar say.","Yanan boş yerleri say."],b+" yer"),n+" − "+d+" = "+b)};

}catch(e){console.error("FIN3 parça 1_22.js",e)}
try{/* 1_23.js */
// 23 Mayıs finali · boy çizgisi (B: Planla→Çöz)
sahne2("m5_123",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#dff0fb","#a8d37a",178);Z.spr(x,"hr_ferris_wheel",290,96,124);x.fillStyle="#fff";x.strokeStyle="#5d6b78";x.lineWidth=2.6;x.beginPath();x.rect(30,20,52,158);x.fill();x.stroke();for(let i=0;i<=20;i+=2){const Y=178-i*7.6;x.strokeStyle="#5d6b78";x.lineWidth=i%10?1.6:3;x.beginPath();x.moveTo(30,Y);x.lineTo(i%10?44:52,Y);x.stroke()}const L=n=>178-n*7.6;x.strokeStyle="#c2410c";x.lineWidth=4;x.beginPath();x.moveTo(30,L(v.s));x.lineTo(150,L(v.s));x.stroke();etiket(x,"sınır "+v.s,178,L(v.s),76,26,{zemin:"#ffe3cc",cizgi:"#c2410c",k:2.2});Z.spr(x,"hr_teddy_bear",116,178-v.b*3.8,v.b*7.6);etiket(x,"Pofu "+v.b,116,190,86,26,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});if(S.yard===2&&!S.coz[S.as]){isikKutu(x,137,L(v.s)-16,82,32,t,8);isikKutu(x,72,174,88,31,t,8)}}});
F3.y2vit1=r=>{const D=Z.sec(r,[[15,12],[14,11],[12,15]]),s=D[0],b=D[1],y=b>s;return FN("B","m5_123",{s,b},SK("Dönme dolaba boyu "+s+" küpten uzun olan oyuncaklar biniyor. Ayıcık Pofu "+b+" küp boyunda.","Pofu binebilir mi, nasıl anlarız?",bakariz(r,[b+" ile "+s+" sayısını karşılaştırırız.",b+" ile "+s+" sayısını toplarız.","Dolabın rengine bakarız."]),["Pofu'nun boyu sınırı geçmeli.","Yanan iki sayıya bak."],"Karşılaştırırız"),
  SK("Sınır "+s+", Pofu "+b+" küp.","Hangisi doğru?",bakariz(r,[y?"Pofu sınırdan uzun, biner.":"Pofu sınırdan kısa, binemez.",y?"Pofu sınırdan kısa, binemez.":"Pofu sınırdan uzun, biner.","Pofu ile sınır eşit."]),["Pofu'nun başı kırmızı çizgiyi geçiyor mu?",b+", "+Z.ek(s,"den")+" büyük mü?"],y?"Biner":"Binemez"),b+", "+Z.ek(s,"den")+(y?" büyük":" küçük"))};

}catch(e){console.error("FIN3 parça 1_23.js",e)}
try{/* 1_24.js */
// 24 Mayıs finali · kitap sayfaları değil, kitaplık (C: Çöz→Kontrol)
sahne2("m5_124",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,K=["hr_blue_book","hr_green_book","hr_orange_book","hr_closed_book"];zemin(x,206,"#f7e8cf","#c98d4b",192);x.fillStyle="#b98148";x.fillRect(16,96,328,9);x.fillRect(16,172,328,9);const n=S.coz[0]?v.a+v.b:v.a;for(let i=0;i<v.a+v.b;i++){const X=34+(i%8)*41,Y=74+Math.floor(i/8)*76;if(i<v.a||S.coz[0])Z.spr(x,K[i%4],X,Y,38);if(S.yard===2&&!S.coz[S.as]&&i>=v.a)isikKutu(x,X-20,Y-21,40,42,t,6)}etiket(x,S.coz[0]?"rafta "+v.a+" + "+v.b+" kitap":"rafta "+v.a+", kutuda "+v.b+" kitap",180,22,260,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.y1paz1=r=>{const D=Z.sec(r,[[9,3],[8,6],[9,7]]),a=D[0],b=D[1],n=a+b;return FN("C","m5_124",{a,b},SK("Sınıf rafında "+a+" kitap vardı. Öğretmen "+b+" kitap daha getirdi.","Rafta kaç kitap oldu?",sayiSik2(r,n,a-b,[n-1,n+1]),["Kitap geldi, sayı artar.",Z.ek(a,"den")+" sonra "+b+" tane say."],n+" kitap"),
  SK("Kontrol için gelen kitapları geri alalım.",n+" − "+b+" kaç eder?",sayiSik2(r,a,b===a-b?a+2:b,[a+1,a-1]),["Başta rafta kaç kitap vardı?","Yanan "+b+" kitabı çıkar, kalanı say."],a+" kitap"),a+" + "+b+" = "+n)};

}catch(e){console.error("FIN3 parça 1_24.js",e)}
try{/* 1_25.js */
// 25 Mayıs finali · kapı zilleri sıralı isim yerine: oyuncak kutuları (A: Anla→Çöz)
sahne2("m5_125",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f0fb","#c98d4b",176);const L=S.coz[1]?v.L.slice().sort((a,b)=>a-b):v.L;L.forEach((n,i)=>{const X=60+i*80,h=40+n*3.7;x.fillStyle=["#f6c9a0","#bfe3c4","#c9d8f7","#f7c6d2"][v.L.indexOf(n)];x.strokeStyle="#5d6b78";x.lineWidth=2.6;x.beginPath();x.roundRect(X-28,176-h,56,h,5);x.fill();x.stroke();Z.spr(x,"hr_teddy_bear",X,176-h-17,30);etiket(x,n,X,150,44,28,{cizgi:"#5d6b78",k:2});if(S.yard===2&&!S.coz[S.as]&&(S.as||n===Math.min(...v.L)||n===Math.max(...v.L)))isikKutu(x,X-26,134,52,32,t,8)});etiket(x,"kutularda kaç oyuncak var?",180,18,250,26,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.y9vag1=r=>{const s=Z.sec(r,[[8,11,14,17],[7,10,13,18],[9,12,15,19]]),L=Z.karis(r,s);return FN("A","m5_125",{L},SK("Kutularda "+L.join(", ")+" oyuncak var. Azdan çoğa dizilecek.","En başa hangi kutu gelmeli?",bakariz(r,["En az oyuncağı olan","En çok oyuncağı olan","En sağda duran"]),["Azdan çoğa derken önce az olan söylenir.","Yanan iki kutudan biri başa, biri sona gelir."],"En az olan"),
  SK("Kutuları azdan çoğa diziyoruz.","Hangi sıra doğru?",bakariz(r,[s.join(", "),s.slice().reverse().join(", "),[s[0],s[2],s[1],s[3]].join(", ")]),["Her sayı bir öncekinden büyük olmalı.","En küçük "+s[0]+". Sonra hangisi gelir?"],s.join(", ")),"Azdan çoğa: "+s.join(", "))};

}catch(e){console.error("FIN3 parça 1_25.js",e)}
try{/* 1_26.js */
// 26 Mayıs finali · eldivenler (B: Planla→Çöz)
sahne2("m5_126",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f0fb","#b9cfe0",190);x.strokeStyle="#8a5a2b";x.lineWidth=4;x.beginPath();x.moveTo(6,54);x.quadraticCurveTo(180,74,354,54);x.stroke();for(let i=0;i<v.k;i++){const g=340/v.k,X=10+(i+.5)*g,Y=64+Math.sin((i+.5)/v.k*Math.PI)*8;x.fillStyle="#d9a05a";x.fillRect(X-3,Y-10,6,16);Z.spr(x,"hr_gloves",X,Y+34,Math.min(58,g-8));if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-g/2+4,Y+2,g-8,62,t,10);if(S.coz[1]||(S.yard===2&&S.as&&i<2))etiket(x,(i+1)*2,X,152,38,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2})}etiket(x,v.k+" çift eldiven",180,24,170,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.y1bay1=r=>{const k=Z.sec(r,[4,5,7].concat([])),n=k*2;return FN("B","m5_126",{k},SK("İpte "+k+" çift eldiven asılı. Bir çiftte 2 eldiven var.","Eldivenleri en kolay nasıl sayarız?",bakariz(r,["2, 4, 6 diye ikişer sayarız.","5, 10, 15 diye beşer sayarız.","Yalnız ilk çifti sayarız."]),["Bir çift kaç eldiven?","Yanan her çiftte 2 eldiven var."],"İkişer sayarız"),
  SK("Her çift için 2 sayıyoruz.","İpte kaç eldiven var?",sayiSik2(r,n,k,[n-2,n+2]),["2, 4, 6 diye "+k+" kez say.","İlk iki çiftin altında yazan sayılardan devam et."],n+" eldiven"),k+" çift = "+n+" eldiven")};

}catch(e){console.error("FIN3 parça 1_26.js",e)}
try{/* 1_27.js */
// 27 Mayıs finali · yumurta kolisi (C: Çöz→Kontrol)
sahne2("m5_127",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,d=10-v.a,ok=S.coz[0];zemin(x,206,"#fdf1d8","#d9b98c",196);x.fillStyle="#c9b18c";x.strokeStyle="#6b5230";x.lineWidth=3;x.beginPath();x.roundRect(12,52,206,100,10);x.fill();x.stroke();for(let i=0;i<10;i++){const X=36+(i%5)*39,Y=78+Math.floor(i/5)*46;x.fillStyle="#a58a5e";x.beginPath();x.ellipse(X,Y+6,15,12,0,0,TAU);x.fill();if(i<v.a||ok)Z.spr(x,"hr_egg",X,Y,34);else if(S.yard===2&&!S.as)isikKutu(x,X-18,Y-18,36,38,t,18)}for(let i=ok?d:0;i<v.b;i++){const e=i-(ok?d:0);Z.spr(x,"hr_egg",252+(e%3)*36,78+Math.floor(e/3)*40,34)}etiket(x,"kolide "+(ok?10:v.a),115,28,120,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});etiket(x,"sepette "+(S.coz[1]?v.b-d:ok?"?":v.b),290,28,122,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});if(S.yard===2&&S.as&&!S.coz[1]){isikKutu(x,12,52,206,100,t,10);isikKutu(x,232,56,116,(Math.ceil((v.b-d)/3))*40+4,t,10)}}});
F3.y3oto1=r=>{const D=Z.sec(r,[[8,6],[9,5],[7,9]]),a=D[0],b=D[1],n=a+b,k=n-10;return FN("C","m5_127",{a,b},SK("Kolide "+a+", sepette "+b+" yumurta var. Koli 10 yumurtalık.","Toplam kaç yumurta var?",sayiSik2(r,n,10,[n-1,n+1]),["Önce koliyi sepetten tamamla.","Yanan boş yerleri doldur, kalanı 10'a ekle."],n+" yumurta"),
  SK("Koli doldu, 10 yumurta oldu. Kontrol edelim.","Sepette kaç yumurta kalmış olmalı?",sayiSik2(r,k,b,[k+1,k-1||k+2]),["Hepsi "+n+". 10'u kolide.","Yanan sepeti say."],k+" yumurta"),a+" + "+b+" = 10 + "+k+" = "+n)};

}catch(e){console.error("FIN3 parça 1_27.js",e)}
try{/* 1_28.js */
// 28 Mayıs finali · sinema koltukları (A: Anla→Çöz)
sahne2("m5_128",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#3a2f5c","#5b2f3a",120);x.fillStyle="#fff";x.fillRect(100,12,160,46);Z.yazi(x,"perde",180,36,17,"#22314d");for(let i=0;i<5;i++){const X=48+i*66,b=i===v.i,n=v.b+i*2;x.fillStyle=b&&!S.coz[1]?"#7a4a5a":"#c9405a";x.strokeStyle="#fff";x.lineWidth=2;x.beginPath();x.roundRect(X-25,84,50,56,[14,14,6,6]);x.fill();x.stroke();x.fillStyle="#8f2438";x.beginPath();x.roundRect(X-29,134,58,18,6);x.fill();etiket(x,b&&!S.coz[1]?"?":n,X,172,46,30,{zemin:b?"#fff0b8":"#fff",cizgi:b?"#5b3fd6":"#5d6b78",k:2.2});if(S.yard===2&&!S.coz[S.as]&&(S.as?Math.abs(i-v.i)===1:!b))isikKutu(x,X-27,154,54,36,t,8)}}});
F3.y3kap1=r=>{const b=Z.sec(r,[11,10,9]),i=Z.ri(r,2,3),n=b+i*2;return FN("A","m5_128",{b,i},SK("Sinemada koltuk numaraları bir kurala göre yazılmış. Birinin numarası silinmiş.","Numaralar nasıl gidiyor?",bakariz(r,["İkişer artıyor","Birer artıyor","Beşer artıyor"]),["Yan yana iki numarayı karşılaştır.",Z.ek(b,"den")+" "+Z.ek(b+2,"e")+" kaç arttı?"],"İkişer artıyor"),
  SK("Kural: Her koltukta 2 artıyor.","Silinen numara kaç?",sayiSik2(r,n,n+1,[n-1,n+3]),["Soldaki numaraya 2 ekle.","Yanan iki numaranın arasına hangisi girer?"],n+" numara"),(n-2)+", "+n+", "+(n+2))};

}catch(e){console.error("FIN3 parça 1_28.js",e)}
try{/* 1_29.js */
// 29 Mayıs finali · kalem kutuları (B: Planla→Çöz)
sahne2("m5_129",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fdf6e3","#c98d4b",190);const k=S.coz[0]?1:0;for(let i=0;i<v.n;i++){const kt=k&&i<10,X=kt?52+i*13:k?236+(i-10)%5*24:28+(i%10)*33,Y=kt?112:k?88+Math.floor((i-10)/5)*60:76+Math.floor(i/10)*70;Z.spr(x,"hr_crayon",X,Y,kt?26:34);if(S.yard===2&&!S.coz[S.as]&&(S.as?i>=10:i<10))isikKutu(x,X-15,Y-22,30,44,t,6)}if(k){x.strokeStyle="#5b3fd6";x.lineWidth=4;x.beginPath();x.roundRect(34,82,154,62,8);x.stroke();etiket(x,"10'luk kutu",110,164,116,26,{zemin:"#e8e0fa",cizgi:"#5b3fd6",k:2.2})}etiket(x,v.n+" boya kalemi",180,22,170,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.y5cic1=r=>{const n=Z.sec(r,[16,11]),b=n-10;return FN("B","m5_129",{n},SK("Masada "+n+" boya kalemi dağılmış. Kutulara 10'ar kalem sığıyor.","Kolay saymak için ne yapmalı?",bakariz(r,["10 kalemi bir kutuya koymalı.","Kalemleri rengine göre atmalı.","Yalnız kırmızıları saymalı."]),["Bir kutu 10 kalem alıyor.","Yanan 10 kalem bir kutuyu doldurur."],"10'luk kutu yapmalı"),
  SK("10 kalem kutuya girdi.","Dışarıda kaç kalem kaldı?",sayiSik2(r,b,10,[b+1,b-1]),[n+" sayısının birlikler basamağına bak.","Yanan kalemleri say."],b+" kalem"),"1 kutu "+b+" tek = "+n)};

}catch(e){console.error("FIN3 parça 1_29.js",e)}
try{/* 1_30.js */
// 30 Mayıs finali · kitap sayfası (C: Çöz→Kontrol)
sahne2("m5_130",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,n=S.coz[0]?v.s+v.k:v.s;zemin(x,206,"#e8f0fb","#c98d4b",180);Z.spr(x,"hr_open_book",96,100,128);etiket(x,"sayfa "+n,96,178,110,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});for(let i=0;i<v.k;i++){const X=206+(i%3)*50,Y=66+Math.floor(i/3)*56;x.fillStyle="#fffef8";x.strokeStyle="#5d6b78";x.lineWidth=2.2;x.beginPath();x.rect(X-19,Y-23,38,46);x.fill();x.stroke();Z.yazi(x,S.coz[0]||S.yard===2&&i<1?v.s+i+1:"+1",X,Y+1,17,"#22314d");if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-20,Y-24,40,48,t,5)}etiket(x,"okunacak "+v.k+" sayfa",256,24,176,28,{cizgi:"#5d6b78",k:2.2})}});
F3.y10sek1=r=>{const D=Z.sec(r,[[9,5],[8,4],[11,6]]),s=D[0],k=D[1],n=s+k;return FN("C","m5_130",{s,k},SK("Elif "+s+". sayfayı okudu. Bugün "+k+" sayfa daha okuyacak.","En son kaçıncı sayfayı okur?",sayiSik2(r,n,n-1,[n+1,s-k]),[Z.ek(s,"den")+" sonraki sayfadan saymaya başla.","İlk sayfanın numarası yazıldı. Sonrakileri say."],n+". sayfa"),
  SK("Kontrol: "+n+". sayfadan "+k+" sayfa geri gidelim.","Kaçıncı sayfaya geliriz?",sayiSik2(r,s,s+1,[s-1,k]),["Başladığımız yere dönmeliyiz.",n+" − "+k+" kaç eder?"],s+". sayfa"),s+" + "+k+" = "+n)};

}catch(e){console.error("FIN3 parça 1_30.js",e)}
try{/* 1_31.js */
// 31 Mayıs finali · davetiye (A: Anla→Çöz)
const YZF31={6:"altı",8:"sekiz",9:"dokuz",12:"on iki",13:"on üç",14:"on dört"};
sahne2("m5_131",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fde8ee","#d9b98c",196);x.fillStyle="#fffef8";x.strokeStyle="#c9486a";x.lineWidth=3;x.beginPath();x.roundRect(50,12,260,176,12);x.fill();x.stroke();Z.spr(x,"hr_balloon",82,52,46);Z.spr(x,"hr_birthday_cake",278,52,44);Z.yazi(x,"doğum günü",180,44,19,"#c9486a");Z.yazi(x,"davetiyesi",180,68,19,"#c9486a");Z.yazi(x,YZF31[v.g]+" Haziran günü",180,108,18.5,"#22314d");Z.yazi(x,"kapı numarası "+YZF31[v.k],180,150,18.5,"#22314d");if(S.yard===2&&!S.coz[S.as])isikKutu(x,64,S.as?132:90,232,36,t,8)}});
F3.y12oku1=r=>{const D=Z.sec(r,[[12,8],[14,6],[13,9]]),g=D[0],k=D[1];return FN("A","m5_131",{g,k},SK("Ada'ya bir davetiye geldi. Günü yazıyla yazılmış.","Doğum günü ayın kaçında?",sayiSik2(r,g,k,[g-10,g+7]),["Haziran yazan satırı oku.","“"+YZF31[g]+"” rakamla nasıl yazılır?"],g+" Haziran"),
  SK("Şimdi evi bulacağız. Kapı numarası da yazıyla.","Hangi kapıyı çalmalı?",sayiSik2(r,k,k+10,[g,k+1]),["Davetiyenin son satırını oku.","“"+YZF31[k]+"” tek rakamlı bir sayı."],k+" numara"),g+" Haziran, kapı "+k)};

}catch(e){console.error("FIN3 parça 1_31.js",e)}
try{/* 2_1.js */
// 1 Mayıs finali · oyun halısı (A: Anla→Çöz)
sahne2("m5_21",{H:206,kutu:S=>S.v.K.map((k,i)=>[i,34+(i%4)*74,12+Math.floor(i/4)*62,70,58]),ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#d9b98c",198);v.K.forEach((k,i)=>{const X=34+(i%4)*74,Y=12+Math.floor(i/4)*62,s=S.vur===i&&!S.coz[S.as],d=(S.coz[0]&&i===v.b)||(S.coz[1]&&i===v.h);x.fillStyle=d?"#d8f3df":(i+Math.floor(i/4))%2?"#fff8e8":"#e6f0dc";x.strokeStyle=d?"#22b573":s?"#6a3fe0":"#a8997a";x.lineWidth=d||s?4:1.8;x.beginPath();x.roundRect(X+1,Y+1,70,58,8);x.fill();x.stroke();if(k)Z.spr(x,k,X+36,Y+30,40);if(S.yard===2&&!S.coz[S.as]&&(i===(S.as?v.h:v.b)||i===v.z))isikKutu(x,X+3,Y+3,66,54,t,8)})}});
F3.yon2=r=>{const b=Z.sec(r,[0,1,4,5]),h=b+6,z=[10,11,8,9,2,3,6].filter(q=>q!==b&&q!==h)[Z.ri(r,0,2)],O=Z.karis(r,["hr_cat","hr_teddy_bear","hr_robot","hr_soccer_ball","hr_drum","hr_kite"].filter(k=>k!=="hr_drum")),K=Array(12).fill(null),AD={hr_cat:"kedi",hr_teddy_bear:"ayıcık",hr_robot:"robot",hr_soccer_ball:"top",hr_kite:"uçurtma"},BK={hr_cat:"Kedinin",hr_teddy_bear:"Ayıcığın",hr_robot:"Robotun",hr_soccer_ball:"Topun",hr_kite:"Uçurtmanın"};K[b]=O[0];K[h]=O[1];K[z]=O[2];const bos=[0,1,2,3,4,5,6,7,8,9,10,11].filter(i=>!K[i]);K[bos[Z.ri(r,0,bos.length-1)]]=O[3];return FN("A","m5_21",{K,b,h,z},TK("Halıda oyuncaklar karelerde duruyor. Yol "+BK[O[0]].toLocaleLowerCase("tr")+" karesinden başlıyor.","Başlangıç karesine dokun.",b,[h,z],["Önce "+AD[O[0]]+" nerede, onu bul.","Aradığın kare, yanan iki kareden biri."],buyuk(AD[O[0]])),
  TK("Buradan 2 kare sağa, 1 kare aşağı gidiyoruz.","Vardığımız kareye dokun.",h,[z,b],["Başladığın kareyi sayma, yandakinden başla.","Aradığın kare, yanan iki kareden biri."],buyuk(AD[O[1]])),"2 sağa, 1 aşağı: "+AD[O[1]])};

}catch(e){console.error("FIN3 parça 2_1.js",e)}
try{/* 2_2.js */
// 2 Mayıs finali · katlı kâğıt (B: Planla→Çöz)
sahne2("m5_22",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fbeed3","#c98d4b",20);const ac=S.coz[1],X=180,Y=100,w=78,hh=70;x.fillStyle="#fff";x.strokeStyle="#8a98a8";x.lineWidth=2.4;x.beginPath();x.rect(X,Y-hh,w,hh*2);if(ac)x.rect(X-w,Y-hh,w,hh*2);x.fill();x.stroke();x.fillStyle="#c98d4b";for(let i=0;i<v.n;i++){const yy=Y-46+i*(92/Math.max(1,v.n-1)),d=24+(i%2)*22;[1,-1].forEach(s=>{if(s<0&&!ac)return;x.beginPath();x.arc(X+s*d,yy,11,0,7);x.fill();x.strokeStyle="#8a5a2b";x.lineWidth=1.6;x.stroke()});if(S.yard===2&&!S.coz[S.as])isikKutu(x,X+d-15,yy-15,30,30,t,15)}x.strokeStyle="#d92d2d";x.lineWidth=4;x.setLineDash([8,6]);x.beginPath();x.moveTo(X,Y-hh-6);x.lineTo(X,Y+hh+6);x.stroke();x.setLineDash([]);etiket(x,ac?"açık kâğıt":"ortadan katlı",ac?300:92,ac?186:100,ac?110:130,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.simetri2=r=>{const n=Z.ri(r,3,5),c=2*n;return FN("B","m5_22",{n},SK("Ali kâğıdı ortadan katladı, "+n+" delik açtı. Kâğıdı açınca kaç delik görecek?","Bunu nasıl bulur?",bakariz(r,["Her deliğin öbür yarıda bir eşi olur.","Delikler açılınca kaybolur.","Yalnız bir delik çoğalır."]),["Kâğıt iki kat. Bir delik kaç kattan geçer?","Yanan her deliğin eşini düşün."],"Her deliğin bir eşi var"),
  SK("Her deliğin öbür yarıda bir eşi var. Katlı kâğıtta "+n+" delik görünüyor.","Açılınca kaç delik olur?",sayiSik2(r,c,n+1,[c-1,c+2,n]),[Z.ek(n,"in")+" iki katını düşün.",n+" + "+n+" kaç eder?"],c+" delik"),n+" + "+n+" = "+c+" delik")};

}catch(e){console.error("FIN3 parça 2_2.js",e)}
try{/* 2_3.js */
// 3 Mayıs finali · halı seçimi (C: Çöz→Kontrol et)
sahne2("m5_23",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fde8ee","#d9b98c",92);const KW=v.h*2.2;x.fillStyle="#c98d4b";x.strokeStyle="#6b4a24";x.lineWidth=3;x.beginPath();x.roundRect(70,8,220,94,6);x.fill();x.stroke();x.lineWidth=2.4;[78,183].forEach(X=>{x.fillStyle="#dda963";x.beginPath();x.roundRect(X,15,99,80,4);x.fill();x.stroke()});x.fillStyle="#6b4a24";[168,192].forEach(X=>{x.beginPath();x.arc(X,76,4.5,0,TAU);x.fill()});x.fillStyle="#c2476a";x.strokeStyle="#7a2440";x.lineWidth=3;x.beginPath();x.roundRect(180-KW/2,116,KW,48,4);x.fill();x.stroke();x.strokeStyle="#ffd98a";x.strokeRect(180-KW/2+9,124,KW-18,32);etiket(x,"dolap 1 metre",180,42,150,30,{cizgi:"#2f74c4",k:2.4});etiket(x,"kilim "+v.h+" santimetre",180,186,220,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});if(S.yard===2&&!S.coz[S.as]){if(S.as)isikKutu(x,72,170,216,33,t,8);isikKutu(x,106,26,148,33,t,8)}}});
F3.birimsec=r=>{const h=Z.sec(r,[80,90]),o=100;return FN("C","m5_23",{h,o},SK("Dolabın önü 1 metre uzunluğunda. Kilimin etiketinde "+h+" santimetre yazıyor.","1 metre kaç santimetredir?",sayiSik(r,100,[10,h]),["Bir metrelik cetvelde kaç santimetre var?","10 tane 10 santimetre yan yana gelirse 1 metre olur."],"100 santimetre"),
  SK("1 metre 100 santimetredir dedik.","Kilim dolabın önüne sığar mı, nasıl anlarız?",bakariz(r,[Z.ek(h,"in")+" 100'den küçük olduğuna bakarız.",Z.ek(h,"in")+" 1'den büyük olduğuna bakarız.","Kilimin rengine bakarız."]),["İki boyu aynı birimle karşılaştır.","Dolap 100 santimetre, kilim "+h+" santimetre."],"Santimetreleri karşılaştırırız"),"1 metre = 100 cm")};

}catch(e){console.error("FIN3 parça 2_3.js",e)}
try{/* 2_4.js */
// 4 Mayıs finali · tiyatro (A: Anla→Çöz)
sahne2("m5_24",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#4a2f5a","#7a4a2a",184);[["#b5302b",0],["#b5302b",300]].forEach(q=>{x.fillStyle=q[0];x.fillRect(q[1],0,60,184)});ma1Oyun.CIZ.saat(x,126,82,54,v.a,0);if(S.coz[1])ma1Oyun.CIZ.saat(x,238,82,50,v.a+v.k,0);else{x.fillStyle="#fff8e8";x.beginPath();x.arc(238,82,50,0,7);x.fill();Z.yazi(x,"?",238,84,44,"#6a3fe0")}etiket(x,"başlangıç",126,160,108,28,{cizgi:"#e08a00",k:2.2});etiket(x,"bitiş",238,160,80,28,{cizgi:"#e08a00",k:2.2});etiket(x,"oyun "+v.k+" saat",180,190,140,26,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});if(S.yard===2&&!S.coz[S.as])isikKutu(x,68,24,116,116,t,58)}});
F3.y1sat2=r=>{const a=Z.ri(r,4,8),k=2,c=a+k;return FN("A","m5_24",{a,k},SK("Tiyatro oyunu soldaki saatte başlıyor ve 2 saat sürüyor.","Oyun kaçta başlıyor?",bakariz(r,[a+".00",a+".30","12.00"]),["Kısa ibre hangi sayıyı gösteriyor?","Uzun ibre 12'de: tam saat."],a+".00"),
  SK("Oyun "+a+".00'"+Z.ek(a,"de").split("'")[1]+" başladı, 2 saat sürdü.","Oyun kaçta biter?",bakariz(r,[c+".00",(c-1)+".00",(c+1)+".00"]),["Bir saat sonra kaç olur, bir saat daha?","Kısa ibreyi iki sayı ilerlet."],c+".00"),a+".00 + 2 saat = "+c+".00")};

}catch(e){console.error("FIN3 parça 2_4.js",e)}
try{/* 2_5.js */
// 5 Mayıs finali · pide (B: Planla→Çöz)
sahne2("m5_25",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fbeed3","#c98d4b",16);const pd=(X,Y,R,n)=>{x.fillStyle="#e9b86a";x.strokeStyle="#8a5a1c";x.lineWidth=3;x.beginPath();x.arc(X,Y,R,0,7);x.fill();x.stroke();for(let k=0;k<10;k++){x.fillStyle="#fff3c4";x.beginPath();x.ellipse(X+Math.cos(k*2.4)*R*.6,Y+Math.sin(k*2.4)*R*.6,3.4,2,k,0,7);x.fill()}if(n){x.strokeStyle="#fff";x.lineWidth=4;x.beginPath();for(let k=0;k<n;k++){const A=k*2*Math.PI/n-Math.PI/2;x.moveTo(X,Y);x.lineTo(X+Math.cos(A)*R,Y+Math.sin(A)*R)}x.stroke()}};for(let i=0;i<v.n;i++){const X=180+(i-(v.n-1)/2)*112;pd(X,88,48,S.coz[0]?4:0);if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-52,36,104,104,t,52);if(S.coz[1])etiket(x,"4 kişi",X,154,70,28,{zemin:"#d8f3df",cizgi:"#22b573",k:2.2})}etiket(x,v.n+" pide, herkese çeyrek",180,188,230,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.y2pas2=r=>{const n=Z.sec(r,[2,3]),c=4*n;return FN("B","m5_25",{n},SK("Piknikte "+n+" pide var, herkese bir çeyrek verilecek.","Kaç kişiye yeteceğini nasıl buluruz?",bakariz(r,["Her pideyi 4 eş parçaya böler, parçaları sayarız.","Her pideyi 2 eş parçaya böler, parçaları sayarız.","Pideleri sayar, bırakırız."]),["Çeyrek, kaç eş parçadan biridir?","Yanan pideleri çeyreklere böl."],"4 eş parçaya böleriz"),
  SK("Her pideden 4 çeyrek çıkıyor, "+n+" pide var.","Pideler kaç kişiye yeter?",sayiSik2(r,c,n+4,[c-1,c+4,c-4]),["Çeyrekleri 4'er 4'er say.",Array(n).fill(4).join(" + ")+" kaç eder?"],c+" kişi"),n+" × 4 = "+c+" kişi")};

}catch(e){console.error("FIN3 parça 2_5.js",e)}
try{/* 2_6.js */
// 6 Mayıs finali · bardak kulesi (C: Çöz→Kontrol et)
sahne2("m5_26",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#c98d4b",168);const br=(X,Y,c)=>{x.fillStyle=c;x.strokeStyle="#7a2413";x.lineWidth=1.8;x.beginPath();x.moveTo(X-9,Y-22);x.lineTo(X+9,Y-22);x.lineTo(X+13,Y);x.lineTo(X-13,Y);x.closePath();x.fill();x.stroke()};const n=v.n,k=S.coz[0]?n:2;for(let s=0;s<n;s++){const ad=n-s;for(let i=0;i<ad;i++){const X=180+(i-(ad-1)/2)*30,Y=168-s*25,g=s<k;if(g)br(X,Y,["#f06a62","#ffb020","#5cc67f","#5fa8f5"][s]);else{x.strokeStyle="#9aa7b4";x.lineWidth=1.6;x.setLineDash([4,3]);x.beginPath();x.moveTo(X-9,Y-22);x.lineTo(X+9,Y-22);x.lineTo(X+13,Y);x.lineTo(X-13,Y);x.closePath();x.stroke();x.setLineDash([])}}if(S.yard===2&&!S.coz[S.as])isikKutu(x,180-ad*15-3,144-s*25,ad*30+6,24,t,5)}etiket(x,"her sırada 1 bardak az",180,188,230,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.y6kal2=r=>{const n=Z.sec(r,[3,5]),c=n*(n+1)/2,L=Array.from({length:n},(_,i)=>n-i);return FN("C","m5_26",{n},SK("Eda bardaklardan kule yapıyor. En altta "+n+" bardak var, her sırada 1 azalıyor.","Kulede kaç bardak olur?",sayiSik2(r,c,n+(n-1),[c-1,c+1]),["Her sıranın bardağını ayrı ayrı bul.",L.join(" + ")+" kaç eder?"],c+" bardak"),
  SK("Kulede "+c+" bardak olur dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,["Tepeden aşağı yeniden toplarız.","Yalnız en alt sırayı sayarız.","Bardakların rengine bakarız."]),["Toplamayı başka yerden başlatırsak sonuç değişir mi?","Yanan sıraları yukarıdan aşağı topla."],"Tepeden toplarız"),L.join(" + ")+" = "+c)};

}catch(e){console.error("FIN3 parça 2_6.js",e)}
try{/* 2_7.js */
// 7 Mayıs finali · doğum günü ayı (A: Anla→Çöz)
sahne2("m5_27",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,A=["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];zemin(x,206,"#e3f2ea","#d9b98c",192);A.forEach((s,i)=>{const X=10+(i%6)*57,Y=16+Math.floor(i/6)*62,d=i===v.d,h=S.coz[1]&&i===v.h;x.fillStyle=d?"#ffe08a":h?"#d8f3df":"#fffef8";x.strokeStyle=d?"#e08a00":h?"#22b573":"#a89c82";x.lineWidth=d||h?4:2;x.beginPath();x.roundRect(X,Y,54,56,8);x.fill();x.stroke();Z.yazi(x,s,X+27,Y+17,18.5,"#14264d");if(d)Z.spr(x,"hr_birthday_cake",X+27,Y+40,24);if(S.yard===2&&!S.coz[S.as]&&(S.as?i>v.d&&i<=v.h+(v.h<11?0:0):i===v.d))isikKutu(x,X+2,Y+2,50,52,t,7)});etiket(x,"tatil, doğum gününden "+v.k+" ay sonra",180,166,300,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.y10mev2=r=>{const A=["ocak","şubat","mart","nisan","mayıs","haziran","temmuz","ağustos","eylül","ekim","kasım","aralık"],d=Z.ri(r,1,6),k=Z.ri(r,3,4),h=d+k;return FN("A","m5_27",{d,k,h},SK("Takvimde pasta olan ay Deniz'in doğum günü.","Deniz hangi ayda doğmuş?",bakariz(r,[buyuk(A[d]),buyuk(A[d+1]),buyuk(A[d-1])]),["Pastayı takvimde bul.","Yanan karede hangi ayın kısaltması var?"],buyuk(A[d])),
  SK("Tatil, "+A[d]+" ayından "+k+" ay sonra.","Tatil hangi ayda?",bakariz(r,[buyuk(A[h]),buyuk(A[h-1]),buyuk(A[h+1])]),["Doğum günü ayını sayma, sonrakinden başla.","Yanan ayları say."],buyuk(A[h])),buyuk(A[d])+" + "+k+" ay = "+A[h])};

}catch(e){console.error("FIN3 parça 2_7.js",e)}
try{/* 2_8.js */
// 8 Mayıs finali · teneffüs (B: Planla→Çöz)
sahne2("m5_28",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e3f2ea","#c98d4b",182);[[92,0,"teneffüs başlar"],[268,1,"teneffüs biter"]].forEach((q,i)=>{if(!i||S.coz[1])ma1Oyun.CIZ.saat(x,q[0],82,58,v.a,i?v.d+15:v.d);else{x.fillStyle="#fff8e8";x.strokeStyle="#e0a030";x.lineWidth=5;x.beginPath();x.arc(q[0],82,56,0,7);x.fill();x.stroke();Z.yazi(x,"?",q[0],84,46,"#6a3fe0")}etiket(x,q[2],q[0],162,150,28,{cizgi:"#2f74c4",k:2.2})});Z.yazi(x,"15 dk",180,60,17.6,"#8a4a00");x.strokeStyle="#e08a00";x.lineWidth=4;x.beginPath();x.moveTo(160,80);x.lineTo(198,80);x.moveTo(190,72);x.lineTo(200,80);x.lineTo(190,88);x.stroke();if(S.yard===2&&!S.coz[S.as])isikKutu(x,30,20,124,124,t,62)}});
F3.y12cyr2=r=>{const a=Z.ri(r,9,11),d=Z.sec(r,[0,15,30]),y=v=>a+"."+String(v).padStart(2,"0");return FN("B","m5_28",{a,d},SK("Teneffüs saat "+y(d)+(d===15?"'te":"'da")+" başlıyor, 15 dakika sürüyor.","Biteceği saati bulmak için ne yapmalı?",bakariz(r,["Uzun ibreyi çeyrek tur ilerletmeli.","Uzun ibreyi yarım tur ilerletmeli.","Kısa ibreyi 15 sayı ilerletmeli."]),["Bir tam tur 60 dakika. 15 dakika turun ne kadarı?","Yanan saatte uzun ibre nereye gelecek?"],"Çeyrek tur ilerletmeli"),
  SK("Başlangıç "+y(d)+", süre 15 dakika.","Teneffüs kaçta biter?",bakariz(r,[y(d+15),d===30?(a+1)+".00":y(d+30),d===0?(a+1)+".00":a+".00"]),["Dakikaya 15 ekle.",d+" + 15 kaç eder?"],y(d+15)),y(d)+" + 15 dakika = "+y(d+15))};

}catch(e){console.error("FIN3 parça 2_8.js",e)}
try{/* 2_9.js */
// 9 Mayıs finali · kuş gözlemi (C: Çöz→Kontrol et)
sahne2("m5_29",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#d8ecfb","#9cc98a",184);x.fillStyle="#fffef8";x.strokeStyle="#7a4a1c";x.lineWidth=3;x.beginPath();x.roundRect(24,16,312,156,8);x.fill();x.stroke();[["hr_bird","kırmızı",v.a],["hr_duck","ördek",v.b],["hr_owl","baykuş",v.c]].forEach((q,k)=>{const Y=42+k*52;Z.spr(x,q[0],52,Y,38);Z.yazi(x,q[1],112,Y,18,"#14264d");ctl2(x,q[2],160,Y);if(S.coz[1]||(!k&&S.coz[0]))Z.yazi(x,String(q[2]),312,Y,22,"#177a4e");if(k<2){x.strokeStyle="#d8c49a";x.lineWidth=1.6;x.beginPath();x.moveTo(30,Y+26);x.lineTo(330,Y+26);x.stroke()}if(S.yard===2&&!S.coz[S.as]&&!k)isikKutu(x,150,Y-22,146,44,t,8)})}});
const ctl2=(x,n,X,Y)=>{x.strokeStyle="#22314d";x.lineWidth=3.4;x.lineCap="round";for(let i=0;i<n;i++){const g=Math.floor(i/5),j=i%5,x0=X+g*46;x.beginPath();if(j<4){x.moveTo(x0+j*9,Y-16);x.lineTo(x0+j*9,Y+16)}else{x.moveTo(x0-5,Y+13);x.lineTo(x0+32,Y-13)}x.stroke()}};
F3.y5kav2=r=>{const a=Z.ri(r,11,14),b=Z.ri(r,6,9),c=Z.ri(r,2,4);return FN("C","m5_29",{a,b,c},SK("Kuş gözlemcisi gördüğü kuşlara çetele tutmuş.","Kaç kırmızı kuş görmüş?",sayiSik2(r,a,a-5,[a+1,a-1]),["Kapalı demetler 5'er tane.","5, 10 diye say, sonra tek çizgileri ekle."],a+" kırmızı kuş"),
  SK(a+" kırmızı kuş dedik.","Hangi yolla kontrol ederiz?",bakariz(r,["5 + 5 + "+(a-10)+" = "+a+" eder mi?","Demetleri 4 sayıp toplarız.","Yalnız tek çizgileri sayarız."]),["Kırmızı kuş satırında kaç kapalı demet var?","İki demet ve "+(a-10)+" tek çizgi."],"5 + 5 + "+(a-10)),"5 + 5 + "+(a-10)+" = "+a)};

}catch(e){console.error("FIN3 parça 2_9.js",e)}
try{/* 2_10.js */
// 10 Mayıs finali · kitap türleri (A: Anla→Çöz)
sahne2("m5_210",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f1fb","#d9b98c",192);etiket(x,"bir kitap resmi = 3 kitap",180,20,240,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});["masal","bilim","şiir"].forEach((s,k)=>{const Y=62+k*46;x.fillStyle="#fffef8";x.strokeStyle="#a89c82";x.lineWidth=2;x.beginPath();x.roundRect(16,Y-20,328,42,6);x.fill();x.stroke();Z.yazi(x,s,54,Y+1,19,"#14264d");for(let i=0;i<v.L[k];i++)Z.spr(x,["hr_blue_book","hr_orange_book","hr_green_book"][k],112+i*36,Y+1,32);if(S.yard===2&&!S.coz[S.as]&&(S.as?k===v.k:!k))isikKutu(x,S.as?92:96,Y-18,S.as?246:34,38,t,7)})}});
F3.y11grf2=r=>{const L=karSik_(r,[Z.ri(r,5,6),Z.ri(r,3,4),2]),k=Z.ri(r,0,2),c=L[k]*3,ad=["masal","bilim","şiir"][k];return FN("A","m5_210",{L,k},SK("Sınıf kitaplığının grafiği var.","Bir kitap resmi kaç kitabı gösteriyor?",sayiSik2(r,3,1,[2,5]),["Grafiğin üstündeki açıklamayı oku.","Yanan bir resim kaç kitap demek?"],"3 kitap"),
  SK("Bir resim 3 kitabı gösteriyor.","Kitaplıkta kaç "+ad+" kitabı var?",sayiSik2(r,c,L[k],[c-3,c+3]),[buyuk(ad)+" satırındaki resimleri 3'er say.",L[k]+" resim var: 3, 6… devam et."],c+" kitap"),L[k]+" × 3 = "+c+" kitap")};

}catch(e){console.error("FIN3 parça 2_10.js",e)}
try{/* 2_11.js */
// 11 Mayıs finali · boya kalemleri (B: Planla→Çöz)
sahne2("m5_211",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fbeed3","#c98d4b",14);for(let i=0;i<v.t;i++){if(S.coz[1])break;Z.spr(x,"hr_crayon",30+(i%10)*33.4,36+Math.floor(i/10)*34,30)}const g=344/v.n;for(let k=0;k<v.n;k++){const X=8+g*(k+.5),w=Math.min(76,g-10);x.fillStyle="#5fa8f5";x.strokeStyle="#1d4d86";x.lineWidth=2.6;x.beginPath();x.roundRect(X-w/2,S.coz[1]?70:106,w,S.coz[1]?92:56,8);x.fill();x.stroke();if(S.coz[1])for(let i=0;i<v.t/v.n;i++)Z.spr(x,"hr_crayon",X-w/2+16+(i%Math.max(2,Math.floor(w/26)))*24,92+Math.floor(i/Math.max(2,Math.floor(w/26)))*30,26);if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-w/2-3,102,w+6,64,t,8)}etiket(x,v.t+" kalem, "+v.n+" kutu",180,184,210,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4})}});
F3.y3don2=r=>{const D=Z.sec(r,[[9,3],[6,3],[6,2]]),t=D[0],n=D[1],c=t/n;return FN("B","m5_211",{t,n},SK("Öğretmen "+t+" boya kalemini "+n+" kutuya eşit koyacak.","Bir kutudaki kalem sayısını hangi işlem bulur?",bakariz(r,[t+" ÷ "+n,t+" − "+n,t+" + "+n]),["Eşit paylaştırma hangi işlemle yapılır?","Yanan "+n+" kutuya kalemler eşit dağılacak."],t+" ÷ "+n),
  SK(t+" ÷ "+n+" işlemini yapacağız.","Her kutuya kaç kalem düşer?",sayiSik2(r,c,t-n,[c-1,c+1]),["Kalemleri kutulara birer birer dağıt.",n+" kere kaç "+t+" eder?"],c+" kalem"),t+" ÷ "+n+" = "+c+" kalem")};

}catch(e){console.error("FIN3 parça 2_11.js",e)}
try{/* 2_12.js */
// 12 Mayıs finali · kum kalıbı (C: Çöz→Kontrol et)
sahne2("m5_212",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#bfe6f7","#f0dca4",96);ma1Oyun.CIZ.cisim(x,v.c,92,150,88);x.fillStyle="#cfa964";x.strokeStyle="#8a6a34";x.lineWidth=2.6;if(S.coz[1]||S.coz[0]){x.beginPath();if(v.c==="sil")x.arc(256,116,42,0,7);else if(v.c==="kup")x.rect(218,78,76,76);else{x.moveTo(256,74);x.lineTo(302,152);x.lineTo(210,152);x.closePath()}x.fill();x.stroke()}else Z.yazi(x,"?",256,116,60,"#8a6a34");etiket(x,"kalıp",92,178,70,28,{cizgi:"#2f74c4",k:2.2});etiket(x,"kumdaki iz",256,178,120,28,{cizgi:"#8a6a34",k:2.2});if(S.yard===2&&!S.coz[S.as])isikKutu(x,42,58,100,98,t,8)}});
F3.y4san2=r=>{const D=Z.sec(r,[["sil","Silindir","daire","yuvarlak"],["kup","Küp","kare","kare"],["ucg","Üçgen prizma","üçgen","üçgen"]]);return FN("C","m5_212",{c:D[0]},SK(D[1]+" biçimindeki kalıbı alt yüzüyle kuma bastırıyoruz.".replace("alt",D[0]==="ucg"?"üçgen":"alt"),"Kumda hangi iz kalır?",bakariz(r,["Daire","Kare","Üçgen"].sort((a,b)=>(b.toLocaleLowerCase("tr")===D[2])-(a.toLocaleLowerCase("tr")===D[2]))),["Kuma değen yüzün biçimini düşün.","Yanan cismin o yüzü nasıl?"],buyuk(D[2])),
  SK("Kumda "+D[2]+" izi kalır dedik.","Doğru mu diye nasıl bakarız?",bakariz(r,["Kalıbı kâğıda koyup çevresini çizeriz.","Kalıbı suya atarız.","Kalıbın ağırlığını ölçeriz."]),["Yüzün biçimini kâğıtta nasıl görürüz?","Kalemle çevresinden dolaşınca ne çıkar?"],"Çevresini çizeriz"),D[1]+": "+D[2]+" izi")};

}catch(e){console.error("FIN3 parça 2_12.js",e)}
try{/* 2_13.js */
// 13 Mayıs finali · pazar alışverişi (A: Anla→Çöz)
sahne2("m5_213",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e3f2ea","#c98d4b",118);[["hr_tomato",v.a,68],["hr_potato",v.b,176]].forEach(q=>{Z.spr(x,q[0],q[2],62,66);etiket(x,q[1]+" TL",q[2],114,82,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});if(S.yard===2&&!S.coz[S.as]&&!S.as)isikKutu(x,q[2]-44,97,88,34,t,8)});ma1Oyun.CIZ.para(x,50,292,62,82);Z.yazi(x,"Annenin parası",288,104,15.4,"#14264d");if(S.coz[0])etiket(x,"tutar "+(v.a+v.b)+" TL",180,164,160,32,{zemin:"#d8f3df",cizgi:"#22b573",k:2.6});if(S.yard===2&&S.coz[0]&&!S.coz[1]){isikKutu(x,98,146,164,36,t,8);isikKutu(x,248,38,88,48,t,8)}}});
F3.parastu=r=>{const D=Z.sec(r,[[15,25],[25,20],[10,20]]),a=D[0],b=D[1],s=a+b,c=50-s;return FN("A","m5_213",{a,b},SK("Anne "+a+" liralık domates, "+b+" liralık patates aldı.","Kaç lira tuttu?",sayiSik2(r,s,Math.abs(a-b)||s+10,[s+5,s-5]),["İki fiyatı topla.","Yanan etiketleri oku, birleştir."],s+" lira"),
  SK("Alışveriş "+s+" lira tuttu, anne 50 lira verdi.","Para üstü kaç lira?",sayiSik2(r,c,s,[c+5,c+10,c-5].filter(n=>n>0)),[Z.ek(s,"den")+" 50'ye kadar say.","50 − "+s+" kaç eder?"],c+" lira"),"50 − "+s+" = "+c+" lira")};

}catch(e){console.error("FIN3 parça 2_13.js",e)}
try{/* 2_14.js */
// 14 Mayıs finali · kutu süsü (B: Planla→Çöz)
sahne2("m5_214",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,n=v.n,P=Array.from({length:n},(_,i)=>{const A=-Math.PI/2+i*2*Math.PI/n+(n===4?Math.PI/4:0);return[180+Math.cos(A)*72,92+Math.sin(A)*72]});zemin(x,206,"#fde8ee","#d9b98c",190);x.fillStyle="#fff3c4";x.strokeStyle="#e0a030";x.lineWidth=5;x.beginPath();P.forEach((q,i)=>x[i?"lineTo":"moveTo"](q[0],q[1]));x.closePath();x.fill();x.stroke();P.forEach((q,i)=>{if(S.coz[1]){Z.spr(x,"hr_star",q[0],q[1],30)}if(S.yard===2&&!S.coz[S.as])isikKutu(x,q[0]-15,q[1]-15,30,30,t,15)});etiket(x,"doğum günü tacı",180,184,170,28,{cizgi:"#e08a00",k:2.2})}});
F3.y10lev2=r=>{const n=Z.sec(r,[7,8]),ad=n===7?"yedigen":"sekizgen";return FN("B","m5_214",{n},SK("Ela "+ad+" tacının her köşesine bir yıldız yapıştıracak.","Kaç yıldız gerektiğini nasıl buluruz?",bakariz(r,["Tacın köşelerini sayarız.","Tacın rengine bakarız.","Yıldızların kollarını sayarız."]),["Yıldızlar nereye yapışacak?","Yanan yerler tacın neresi?"],"Köşeleri sayarız"),
  SK("Tacın köşelerini sayacağız.","Kaç yıldız gerekir?",sayiSik2(r,n,2*n,[n-1,n+1]),["Bir köşeden başla, dönerek say.","Yanan köşeleri say."],n+" yıldız"),buyuk(ad)+": "+n+" köşe, "+n+" yıldız")};

}catch(e){console.error("FIN3 parça 2_14.js",e)}
try{/* 2_15.js */
// 15 Mayıs finali · fidan boyları (C: Çöz→Kontrol)
sahne2("m5_215",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,o=2.3,G=180,F=(X,n,c)=>{x.fillStyle="#8a5a2b";x.fillRect(X-4,G-n*o,8,n*o);Z.spr(x,"hr_deciduous_tree",X,G-n*o-14,54);etiket(x,n+" cm",X,G+12,78,26,{zemin:"#fff",cizgi:c,k:2.2})};zemin(x,206,"#bfe6f7","#a8d37a",G);F(110,v.a,"#c2410c");F(266,v.b,"#2f74c4");x.strokeStyle="rgba(34,49,77,.55)";x.lineWidth=2;x.setLineDash([6,5]);[v.a,v.b].forEach(n=>{x.beginPath();x.moveTo(110,G-n*o);x.lineTo(266,G-n*o);x.stroke()});x.setLineDash([]);if(S.yard===2&&!S.coz[S.as])isikKutu(x,152,G-Math.max(v.a,v.b)*o,56,Math.abs(v.a-v.b)*o,t,6);if(S.coz[0])etiket(x,"fark "+Math.abs(v.a-v.b)+" cm",188,G-(v.a+v.b)/2*o,100,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.y12frk2=r=>{const D=Z.sec(r,[[45,30],[42,30],[48,35]]),a=D[0],b=D[1],f=a-b;return FN("C","m5_215",{a,b},SK("Efe'nin fidanı "+a+" cm, Ada'nın fidanı "+b+" cm oldu.","Efe'ninki kaç cm daha uzun?",sayiSik2(r,f,a+b,[f+2,f-2]),[Z.ek(b,"den")+" "+Z.ek(a,"e")+" kadar say.","Yanan parça, iki fidanın boy farkı."],f+" cm"),
  SK("Kısa fidana "+f+" cm ekleyerek kontrol edelim.",b+" + "+f+" kaç eder?",sayiSik2(r,a,a+f,[a+10,a-10]),["Uzun fidanın boyuna gelmeli.","Önce onlukları, sonra birlikleri topla."],a+" cm"),a+" − "+b+" = "+f+" cm")};

}catch(e){console.error("FIN3 parça 2_15.js",e)}
try{/* 2_16.js */
// 16 Mayıs finali · misafir masaları (A: Anla→Çöz)
sahne2("m5_216",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,m=v.n/v.k,u=S.coz[1]?Z.yum((t-S.coz[1])/34):0;zemin(x,206,"#f7e8cf","#c98d4b",110);for(let i=0;i<m*(u>0?1:0);i++){const X=180+(i-(m-1)/2)*(340/m);x.fillStyle="#b5703a";x.strokeStyle="#6b431c";x.lineWidth=2.4;x.beginPath();x.ellipse(X,156,30,15,0,0,TAU);x.fill();x.stroke()}for(let i=0;i<v.n;i++){const X0=36+(i%8)*41,Y0=62+Math.floor(i/8)*38,b=Math.floor(i/v.k),q=i%v.k,A=q*TAU/v.k-Math.PI/2+.4,X1=180+(b-(m-1)/2)*(340/m)+Math.cos(A)*28,Y1=154+Math.sin(A)*26;Z.spr(x,"child",X0+(X1-X0)*u,Y0+(Y1-Y0)*u,32-6*u)}if(u<=0){x.fillStyle="#b5703a";x.strokeStyle="#6b431c";x.lineWidth=2.4;x.beginPath();x.ellipse(180,170,34,16,0,0,TAU);x.fill();x.stroke();if(S.yard===2&&S.as)for(let i=0;i<v.k;i++)isikKutu(x,36+(i%8)*41-18,62+Math.floor(i/8)*38-18,36,36,t,18)}etiket(x,v.n+" misafir, masada "+v.k+" kişi",180,20,270,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});if(S.yard===2&&!S.coz[S.as]&&!S.as)isikKutu(x,42,4,276,32,t,8)}});
F3.y11klm2=r=>{const D=Z.sec(r,[[10,5],[8,4],[10,2]]),n=D[0],k=D[1],m=n/k;return FN("A","m5_216",{n,k},SK(n+" misafir gelecek. Her masaya "+k+" kişi oturacak.","Bu soru bizden neyi istiyor?",bakariz(r,["Masa sayısını","Misafir sayısını","Bir masadaki kişi sayısını"]),["Misafir sayısı ve bir masadaki kişi zaten yazıyor.","Yanan yazıda hangi sayı yok?"],"Masa sayısını"),
  SK("Misafirler "+Z.ek(k,"er")+" "+Z.ek(k,"er")+" oturacak.","Kaç masa gerekir?",sayiSik2(r,m,n-k===m?m+3:n-k,[m+1,m+2]),["Yananlar bir masa eder. Kalanları da grupla.",Z.ek(n,"den")+" "+Z.ek(k,"er")+" "+Z.ek(k,"er")+" çıkar."],m+" masa"),n+" ÷ "+k+" = "+m+" masa")};

}catch(e){console.error("FIN3 parça 2_16.js",e)}
try{/* 2_17.js */
// 17 Mayıs finali · paket kurdelesi (B: Planla→Çöz)
sahne2("m5_217",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,o=3,X0=30,u=S.coz[1]?Z.yum((t-S.coz[1])/30):0;zemin(x,206,"#fde8ee","#d9b98c",196);Z.spr(x,"hr_wrapped_gift",70,54,72);etiket(x,"pakete "+v.k+" cm",206,40,160,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});const b=(a,c,dx,r)=>{x.fillStyle=r;x.strokeStyle="#8f1f3a";x.lineWidth=2.4;x.beginPath();x.rect(X0+a*o+dx,112,(c-a)*o,26);x.fill();x.stroke()};b(0,v.k,0,u>0?"#8fd884":"#f06a8a");b(v.k,v.n,u*14,"#f06a8a");for(let c=0;c<=v.n;c+=10){x.strokeStyle="#5d4306";x.lineWidth=2;x.beginPath();x.moveTo(X0+c*o,142);x.lineTo(X0+c*o,152);x.stroke();if(!u)Z.yazi(x,c,X0+c*o,166,15.5,"#22314d")}etiket(x,"kurdele "+v.n+" cm",206,88,170,26,{cizgi:"#8f1f3a",k:2.2});if(S.yard===2&&!S.coz[S.as]){if(!S.as)isikKutu(x,122,24,168,32,t,8);else isikKutu(x,X0+v.k*o,108,(v.n-v.k)*o,34,t,6)}}});
F3.cetvelol=r=>{const D=Z.sec(r,[[90,40],[80,50],[70,40]]),n=D[0],k=D[1],c=n-k;return FN("B","m5_217",{n,k},SK("Elimizde "+n+" cm kurdele var. Pakete "+k+" cm'si kullanılacak.","Kalan kurdeleyi nasıl buluruz?",bakariz(r,["Kullanılanı bütünden çıkarırız.","İki sayıyı toplarız.","Paketin boyunu ölçeriz."]),["Kurdelenin bir parçası gidiyor.","Yanan parça kesilip pakete sarılacak."],"Çıkarırız"),
  SK(n+" cm'den "+k+" cm kesiyoruz.","Kaç cm kurdele kalır?",sayiSik2(r,c,n+k>100?c+20:n+k,[c+10,c-10]),[n/10+" onluktan "+k/10+" onluk çıkar.","Yanan parçayı 10'ar 10'ar say."],c+" cm"),n+" − "+k+" = "+c+" cm")};

}catch(e){console.error("FIN3 parça 2_17.js",e)}
try{/* 2_18.js */
// 18 Mayıs finali · halk oyunu eşleri (C: Çöz→Kontrol)
sahne2("m5_218",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,b=S.coz[0]?1:0;zemin(x,206,"#dfeefb","#d9b98c",60);for(let i=0;i<v.n;i++){const p=Math.floor(i/2),k=i%2,X=b?28+(p%5)*69+k*26:33+(i%8)*42,Y=b?92+Math.floor(p/5)*52:92+Math.floor(i/8)*52;if(b&&!k&&i+1<v.n){x.strokeStyle="#e08a00";x.lineWidth=4;x.beginPath();x.moveTo(X,Y+8);x.lineTo(X+26,Y+8);x.stroke()}Z.spr(x,"child",X,Y,34);if(b&&i===v.n-1&&v.n%2){x.strokeStyle="#c2410c";x.lineWidth=3;x.beginPath();x.arc(X,Y,21,0,TAU);x.stroke()}}etiket(x,v.n+" çocuk oyuna çıktı",180,24,210,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});if(S.yard===2&&!S.coz[S.as]&&!S.as)for(let p=0;p<Math.floor(v.n/2);p++){const i=p*2;isikKutu(x,33+(i%8)*42-19,92+Math.floor(i/8)*52-20,80,40,t,12)}}});
F3.y5ban2=r=>{const n=Z.sec(r,[11,13,15]),m=(n-1)/2;return FN("C","m5_218",{n},SK(n+" çocuk halk oyununa çıktı. Oyun ikişer kişiyle oynanıyor.","Eşi olmayan çocuk kalır mı?",bakariz(r,["Evet, bir çocuk kalır","Hayır, herkes eş bulur","Evet, iki çocuk kalır"]),["Sayının son rakamına bak: "+n%10+".","Çocukları ikişer ikişer eşle."],"Bir çocuk eşsiz"),
  SK("Kontrol edelim: Eşleri sayalım.","Kaç çift oldu?",sayiSik2(r,m,m+1,[m-1,n]),["El ele tutuşan ikilileri say.","2, 4, 6 diye say, kaç kez saydığına bak."],m+" çift"),m+" çift, 1 çocuk eşsiz")};

}catch(e){console.error("FIN3 parça 2_18.js",e)}
try{/* 2_19.js */
// 19 Mayıs finali · bilye paylaşımı (A: Anla→Çöz)
sahne2("m5_219",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,u=S.coz[1]?Z.yum((t-S.coz[1])/34):0;zemin(x,206,"#e8f0dc","#c9a86a",196);[["Can",84],["Ece",276]].forEach(q=>{Z.spr(x,"child",q[1],40,46);etiket(x,q[0],q[1],78,64,26,{cizgi:"#5d6b78",k:2});x.fillStyle="rgba(255,255,255,.75)";x.strokeStyle="#8a6a3c";x.lineWidth=2.4;x.beginPath();x.roundRect(q[1]-66,96,132,94,12);x.fill();x.stroke()});const n=v.n,h=n/2;for(let i=0;i<n;i++){const g=i<h?0:1,j=i%h,X0=39+(i%5)*22,Y0=112+Math.floor(i/5)*21,X1=[39,231][g]+(j%5)*22,Y1=112+Math.floor(j/5)*21,X=X0+(X1-X0)*u,Y=Y0+(Y1-Y0)*u;x.fillStyle=["#e0453f","#3f8fd9","#3aa856"][i%3];x.strokeStyle="#22314d";x.lineWidth=1.8;x.beginPath();x.arc(X,Y,8.6,0,TAU);x.fill();x.stroke();x.fillStyle="rgba(255,255,255,.7)";x.beginPath();x.arc(X-3,Y-3,2.4,0,TAU);x.fill()}if(S.yard===2&&!S.coz[S.as])isikKutu(x,S.as?20:212,S.as?98:98,S.as?128:128,90,t,10)}});
F3.y9kat2=r=>{const n=Z.sec(r,[14,16,20]),h=n/2;return FN("A","m5_219",{n},SK("Can'ın "+n+" bilyesi var. Yarısını Ece'ye verecek.","Yarısını vermek ne demek?",bakariz(r,["İki eşit gruba ayırıp birini vermek","Bilyelerin hepsini vermek","Yalnız bir bilye vermek"]),["Yarı demek, iki eşit parçadan biri demek.","Ece'nin kutusuna Can'ınki kadar bilye gelecek."],"İki eşit gruptan biri"),
  SK("Can "+n+" bilyenin yarısını verdi.","Can'da kaç bilye kalır?",sayiSik2(r,h,n-2,[h+1,h-1]),["Hangi sayının iki katı "+n+" eder?","Bilyeleri bir Can'a, bir Ece'ye diye ayır."],h+" bilye"),h+" + "+h+" = "+n)};

}catch(e){console.error("FIN3 parça 2_19.js",e)}
try{/* 2_20.js */
// 20 Mayıs finali · otobüse binenler (B: Planla→Çöz)
sahne2("m5_220",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#bfe6f7","#8d959c",120);Z.spr(x,"hr_bus",110,88,130,{flip:true});Z.spr(x,"hr_bus_stop",316,92,60);const K=[["önce",v.a],["binen",S.coz[1]?v.b:"?"],["şimdi",v.a+v.b]];K.forEach((q,i)=>{const X=70+i*110;etiket(x,q[0],X,146,76,26,{zemin:"#fff",cizgi:"#5d6b78",k:2});etiket(x,q[1],X,180,76,32,{zemin:i===1?"#fff0b8":"#fff3c4",cizgi:i===1?"#5b3fd6":"#e08a00",k:2.6});if(S.yard===2&&!S.coz[S.as]&&(S.as?i!==1:i===1))isikKutu(x,X-40,162,80,36,t,8)})}});
F3.r2tug2=r=>{const D=Z.sec(r,[[24,8],[26,7],[35,9]]),a=D[0],b=D[1],n=a+b;return FN("B","m5_220",{a,b},SK("Otobüste "+a+" yolcu vardı. Durakta binenler oldu, şimdi "+n+" yolcu var.","Kaç kişi bindiğini nasıl buluruz?",bakariz(r,[n+" − "+a+" işlemiyle",n+" + "+a+" işlemiyle","Duraktaki ağaçları sayarak"]),["Yolcu sayısı "+Z.ek(a,"den")+" "+Z.ek(n,"e")+" çıktı.","Soru işareti, iki sayı arasındaki farkı arıyor."],"Çıkarırız"),
  SK("Önce "+a+" yolcu vardı, şimdi "+n+" yolcu var.","Kaç kişi bindi?",sayiSik2(r,b,b+10,[b+1,b-1]),[Z.ek(a,"den")+" "+Z.ek(n,"e")+" kadar say.",a+" ile hangi sayı "+n+" eder?"],b+" kişi"),a+" + "+b+" = "+n)};

}catch(e){console.error("FIN3 parça 2_20.js",e)}
try{/* 2_21.js */
// 21 Mayıs finali · açık hava sandalyeleri (C: Çöz→Kontrol)
sahne2("m5_221",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=Math.min(58,230/v.k),X0=180-(v.k-1)*g/2;zemin(x,206,"#bfe6f7","#a8d37a",52);x.fillStyle="#d9b98c";x.fillRect(90,20,180,26);Z.yazi(x,"sahne",180,34,17,"#22314d");for(let i=0;i<v.s;i++){for(let j=0;j<v.k;j++)Z.spr(x,"hr_chair",X0+j*g,76+i*34,32);if(S.yard===2&&!S.coz[S.as]&&!S.as)isikKutu(x,X0-20,60+i*34,(v.k-1)*g+40,32,t,8)}if(S.yard===2&&S.as&&!S.coz[1])for(let j=0;j<v.k;j++)isikKutu(x,X0+j*g-18,60,36,v.s*34,t,8);if(S.coz[0])for(let i=0;i<v.s;i++)etiket(x,(i+1)*v.k,X0+(v.k-1)*g+46,76+i*34,38,26,{zemin:"#fff3c4",cizgi:"#e08a00",k:2})}});
F3.y1tri2=r=>{const D=Z.sec(r,[[3,4],[4,5],[4,3]]),s=D[0],k=D[1],n=s*k;return FN("C","m5_221",{s,k},SK("Parktaki gösteri için "+s+" sıra sandalye dizildi. Her sırada "+k+" sandalye var.","Kaç sandalye dizildi?",sayiSik2(r,n,s+k,[n-k,n+k]),[Z.ek(k,"er")+" "+Z.ek(k,"er")+" say, her sıra için bir kez.","Yanan her sırada "+k+" sandalye var."],n+" sandalye"),
  SK("Kontrol için bu kez yukarıdan aşağı sayalım.",k+" sütunda "+Z.ek(s,"er")+" sandalye, kaç eder?",sayiSik2(r,n,n-s,[n+s,n+1]),["Sandalyeler yerinden oynamadı.","Yanan sütunları "+Z.ek(s,"er")+" "+Z.ek(s,"er")+" say."],n+" sandalye"),s+" × "+k+" = "+k+" × "+s+" = "+n)};

}catch(e){console.error("FIN3 parça 2_21.js",e)}
try{/* 2_22.js */
// 22 Mayıs finali · kitap okuma çizelgesi (A: Anla→Çöz)
sahne2("m5_222",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,G=["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"];zemin(x,206,"#e8f0fb","#c98d4b",194);G.forEach((g,i)=>{const X=28+i*51;etiket(x,g,X,62,46,26,{zemin:"#ffe9a0",cizgi:"#8a6a1c",k:2});for(let w=0;w<v.h;w++){x.fillStyle="#fffef8";x.strokeStyle="#5d6b78";x.lineWidth=2;x.beginPath();x.roundRect(X-22,82+w*52,44,46,6);x.fill();x.stroke();if(S.coz[1])Z.yazi(x,(w*7+i+1)*v.s,X,82+w*52+24,17.5,"#22314d");else Z.spr(x,"hr_open_book",X,82+w*52+23,28);if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-23,81+w*52,46,48,t,6)}});etiket(x,v.h+" hafta, her gün "+v.s+" sayfa",180,24,250,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.y7tak2=r=>{const h=2,s=Z.sec(r,[1,2,5].slice(1)),g=h*7,n=g*s;return FN("A","m5_222",{h,s},SK("Can "+h+" hafta boyunca her gün "+s+" sayfa okuyacak.","Kaç gün okuyacak?",sayiSik2(r,g,h*5,[g-1,g+7]),["Bir haftada 7 gün var.","Yanan kutuların her biri bir gün."],g+" gün"),
  SK("Can "+g+" gün boyunca her gün "+s+" sayfa okuyacak.","Toplam kaç sayfa okur?",sayiSik2(r,n,g+s,[n-s,n+s]),[Z.ek(s,"er")+" "+Z.ek(s,"er")+" "+g+" kez say.","Önce 10 günü bul: "+10*s+". Sonra 4 günü ekle."],n+" sayfa"),h+" hafta = "+g+" gün, "+n+" sayfa")};

}catch(e){console.error("FIN3 parça 2_22.js",e)}
try{/* 2_23.js */
// 23 Mayıs finali · çiçek sulama (B: Planla→Çöz)
sahne2("m5_223",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,N=v.n*v.d;zemin(x,206,"#bfe6f7","#a8d37a",54);for(let i=0;i<N;i++){const X=26+(i%10)*34,Y=96+Math.floor(i/10)*62,s=(i+1)%v.d===0;Z.spr(x,s?"hr_sunflower":"hr_tulip",X,Y,s?38:28);if(s&&(S.coz[1]||S.yard===2&&S.as&&i<v.d*2))etiket(x,i+1,X,Y+32,32,24,{zemin:"#fff3c4",cizgi:"#e08a00",k:2});if(S.yard===2&&!S.coz[S.as]&&(S.as?s:i<v.d))isikKutu(x,X-17,Y-20,34,40,t,8)}etiket(x,"her "+v.d+". çiçek ayçiçeği",180,24,230,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.y8mer2=r=>{const D=Z.sec(r,[[4,4],[3,6],[5,4]]),d=D[0],n=D[1];return FN("B","m5_223",{d,n},SK("Bahçede çiçekler sırayla dizili. Her "+d+". çiçek ayçiçeği.","Ayçiçeklerinin yerini nasıl buluruz?",bakariz(r,[Z.ek(d,"er")+" "+Z.ek(d,"er")+" sayarız.","Birer birer hepsine bakarız.","Yalnız son çiçeğe bakarız."]),["Bir ayçiçeğinden sonrakine kaç adım var?","Yanan "+d+" çiçeğin sonuncusu ayçiçeği."],Z.ek(d,"er")+" sayarız"),
  SK("İlk ayçiçeği "+d+". sırada.",(n-1)+". ayçiçeği kaçıncı sırada?",sayiSik2(r,d*(n-1),d+n-1,[d*(n-1)-1,d*n]),[Z.ek(d,"er")+" say, "+(n-1)+" kez.","İlk ikisinin sırası yazıyor. Aynı kuralla devam et."],d*(n-1)+". sırada"),(n-1)+" × "+d+" = "+d*(n-1))};

}catch(e){console.error("FIN3 parça 2_23.js",e)}
try{/* 2_24.js */
// 24 Mayıs finali · tiyatro biletleri (C: Çöz→Kontrol)
sahne2("m5_224",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,on=Math.floor(v.n/10),b=v.n%10;zemin(x,206,"#f7e8cf","#8f2438",188);etiket(x,v.n+" bilet vardı, "+v.s+" bilet satıldı",180,20,310,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2});for(let i=0;i<on;i++){const X=40+i*50,g=S.coz[0]&&i>=on-Math.floor(v.s/10);x.save();if(g)x.globalAlpha=.22;x.fillStyle="#ffd98a";x.strokeStyle="#8a6a1c";x.lineWidth=2.4;x.beginPath();x.roundRect(X-21,54,42,106,5);x.fill();x.stroke();for(let k=1;k<10;k++){x.beginPath();x.moveTo(X-21,54+k*10.6);x.lineTo(X+21,54+k*10.6);x.lineWidth=1;x.stroke()}Z.yazi(x,"10",X,108,21,"#22314d");x.restore();if(S.yard===2&&!S.coz[S.as]&&(S.as?i<on-Math.floor(v.s/10):i>=on-Math.floor(v.s/10)))isikKutu(x,X-23,52,46,110,t,6)}for(let i=0;i<b;i++){const X=52+on*50+(i%2)*46,Y=66+Math.floor(i/2)*28,g=S.coz[0]&&i>=b-v.s%10;x.save();if(g)x.globalAlpha=.22;x.fillStyle="#ffd98a";x.strokeStyle="#8a6a1c";x.lineWidth=2;x.beginPath();x.roundRect(X-20,Y-10,40,20,4);x.fill();x.stroke();x.restore()}}});
F3.y2gez2=r=>{const D=Z.sec(r,[[48,25],[37,14],[46,23]]),n=D[0],s=D[1],k=n-s;return FN("C","m5_224",{n,s},SK("Gişede "+n+" bilet vardı, "+s+" bilet satıldı.","Kaç bilet kaldı?",sayiSik2(r,k,k+10,[k-1,k+1]),["Önce onlukları, sonra birlikleri çıkar.","Yanan desteler satıldı. Tek biletlerden de "+s%10+" çıkar."],k+" bilet"),
  SK("Kontrol edelim: Satılanla kalanı toplayalım.",s+" + "+k+" kaç eder?",sayiSik2(r,n,n-10,[n+10,n+1]),["Baştaki bilet sayısına dönmeliyiz.",Z.ek(s,"e")+" önce "+Math.floor(k/10)*10+", sonra "+k%10+" ekle."],n+" bilet"),n+" − "+s+" = "+k)};

}catch(e){console.error("FIN3 parça 2_24.js",e)}
try{/* 2_25.js */
// 25 Mayıs finali · okunan sayfalar (A: Anla→Çöz)
sahne2("m5_225",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e3f2ea","#c98d4b",190);[["Ela",v.a,"hr_blue_book",92],["Mert",v.b,"hr_orange_book",268]].forEach((q,i)=>{Z.spr(x,q[2],q[3],72,84);etiket(x,q[0],q[3],132,84,26,{cizgi:"#5d6b78",k:2});etiket(x,q[1]+" sayfa",q[3],166,112,32,{zemin:S.coz[1]&&q[1]>(i?v.a:v.b)?"#d8f3df":"#fff3c4",cizgi:S.coz[1]&&q[1]>(i?v.a:v.b)?"#22b573":"#e08a00",k:2.4});if(S.yard===2&&!S.coz[S.as])isikKutu(x,q[3]-58,148,116,36,t,8)})}});
F3.y9krs2=r=>{const D=Z.sec(r,[[58,63],[47,52],[69,71]]),y=r()<.5,a=y?D[0]:D[1],b=y?D[1]:D[0],A=a>b?"Ela":"Mert",B=a>b?"Mert":"Ela";return FN("A","m5_225",{a,b},SK("Ela "+a+", Mert "+b+" sayfa okudu. Kim daha çok okumuş?","Önce hangi basamağa bakmalıyız?",bakariz(r,["Onluklar basamağına","Birlikler basamağına","Sayfa resimlerine"]),["İki sayının da soldaki rakamına bak.","Büyüklüğü önce onluklar söyler."],"Onluklara"),
  SK(a+" ile "+b+" sayılarını karşılaştırıyoruz.","Kim daha çok sayfa okudu?",bakariz(r,[A,B,"İkisi eşit"]),["Onlukları karşılaştır: "+Math.floor(a/10)+" ve "+Math.floor(b/10)+".","Birliklere aldanma, onluğu büyük olan daha büyük."],A),Math.max(a,b)+", "+Z.ek(Math.min(a,b),"den")+" büyük")};

}catch(e){console.error("FIN3 parça 2_25.js",e)}
try{/* 2_26.js */
// 26 Mayıs finali · oyun puanı (B: Planla→Çöz)
sahne2("m5_226",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#dfeefb","#a8d37a",186);[["1. atış",v.a,64],["2. atış",v.b,180]].forEach(q=>{Z.spr(x,"hr_basketball",q[2],58,62);etiket(x,q[0],q[2],108,88,26,{cizgi:"#5d6b78",k:2});etiket(x,q[1]+" puan",q[2],144,96,32,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});if(S.yard===2&&!S.coz[S.as])isikKutu(x,q[2]-50,126,100,36,t,8)});Z.spr(x,"hr_trophy",300,64,70);etiket(x,"toplam",300,108,84,26,{cizgi:"#5d6b78",k:2});etiket(x,S.coz[1]?v.a+v.b:"?",300,144,76,34,{zemin:S.coz[1]?"#d8f3df":"#fff0b8",cizgi:S.coz[1]?"#22b573":"#5b3fd6",k:2.6})}});
F3.y3kol2=r=>{const D=Z.sec(r,[[36,28],[47,25],[29,34]]),a=D[0],b=D[1],n=a+b;return FN("B","m5_226",{a,b},SK("Arda ilk atışta "+a+", ikincide "+b+" puan aldı.","Toplam puanı nasıl buluruz?",bakariz(r,["İki puanı toplarız.","Büyükten küçüğü çıkarırız.","Yalnız ilk puana bakarız."]),["Toplam demek, hepsi bir arada demek.","Yanan iki puanı birleştireceğiz."],"Toplarız"),
  SK(a+" ile "+b+" puanı topluyoruz.","Arda'nın kaç puanı oldu?",sayiSik2(r,n,n-10,[n+10,n-1]),["Birlikler "+a%10+" + "+b%10+" = "+(a%10+b%10)+". Bir onluk eder.","Onluklar "+Math.floor(a/10)*10+" + "+Math.floor(b/10)*10+". Üstüne "+(a%10+b%10)+" ekle."],n+" puan"),a+" + "+b+" = "+n)};

}catch(e){console.error("FIN3 parça 2_26.js",e)}
try{/* 2_27.js */
// 27 Mayıs finali · yaklaşık alışveriş (C: Çöz→Kontrol)
sahne2("m5_227",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e3f2ea","#c98d4b",150);[["hr_books",v.a,88],["hr_backpack",v.b,272]].forEach(q=>{Z.spr(x,q[0],q[2],74,84);etiket(x,q[1]+" TL",q[2],140,96,32,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});if(S.coz[0])etiket(x,"yaklaşık "+Math.round(q[1]/10)*10,q[2],178,138,28,{zemin:"#d8f3df",cizgi:"#22b573",k:2.2});if(S.yard===2&&!S.coz[S.as])isikKutu(x,q[2]-(S.as?70:50),S.as?163:122,S.as?140:100,S.as?30:36,t,8)})}});
F3.y4met2=r=>{const D=Z.sec(r,[[28,41],[39,22],[18,52]]),a=D[0],b=D[1],A=Math.round(a/10)*10,B=Math.round(b/10)*10,n=A+B;return FN("C","m5_227",{a,b},SK("Kitap "+a+" TL, çanta "+b+" TL. İkisini en yakın onluğa yuvarla.","Yaklaşık kaç lira tutar?",sayiSik2(r,n,n-10,[n+10,n+20]),[a+" en yakın "+Z.ek(A,"e")+" gider.",a+" için "+A+", "+b+" için "+B+" al, topla."],"Yaklaşık "+n),
  SK("Yaklaşık "+n+" lira bulduk. Gerçek toplam "+(a+b)+" lira.","Tahminimiz iyi mi?",bakariz(r,["Evet, "+Math.abs(n-a-b)+" lira fark var, çok yakın.","Hayır, "+n+" ile "+(a+b)+" çok uzak.","Yuvarlama hiç işe yaramaz."]),[n+" ile "+(a+b)+" arasında kaç lira var?","Fark 10 liradan az ise tahmin yakındır."],"Çok yakın"),a+" + "+b+" yaklaşık "+n)};

}catch(e){console.error("FIN3 parça 2_27.js",e)}
try{/* 2_28.js */
// 28 Mayıs finali · boncuk desteleri (A: Anla→Çöz)
sahne2("m5_228",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fdf6e3","#c98d4b",192);const g=Math.min(38,250/(v.o+v.b/2));for(let i=0;i<v.o;i++){const X=30+i*32;x.strokeStyle="#5d6b78";x.lineWidth=2;x.beginPath();x.moveTo(X,44);x.lineTo(X,186);x.stroke();for(let k=0;k<10;k++){x.fillStyle=["#e0453f","#3f8fd9"][i%2];x.strokeStyle="#22314d";x.lineWidth=1.3;x.beginPath();x.arc(X,54+k*13.4,6.4,0,TAU);x.fill();x.stroke()}if(S.yard===2&&!S.coz[S.as]&&!S.as)isikKutu(x,X-13,42,26,146,t,6)}for(let i=0;i<v.b;i++){const X=56+v.o*32+(i%3)*28,Y=76+Math.floor(i/3)*30;x.fillStyle="#ffd23f";x.strokeStyle="#22314d";x.lineWidth=1.5;x.beginPath();x.arc(X,Y,8,0,TAU);x.fill();x.stroke();if(S.yard===2&&S.as&&!S.coz[1])isikKutu(x,X-12,Y-12,24,24,t,12)}etiket(x,v.o+" dizi, "+v.b+" tek boncuk",180,20,230,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.y6kit2=r=>{const D=Z.sec(r,[[5,4],[6,3],[4,7]]),o=D[0],b=D[1],n=o*10+b;return FN("A","m5_228",{o,b},SK("Nil boncukları 10'ar 10'ar ipe dizmiş. "+o+" dizi, "+b+" tek boncuk var.","Dizilerde kaç boncuk var?",sayiSik2(r,o*10,o,[o*10+10,o*10-10]),["Her dizide 10 boncuk var.","Yanan dizileri onar onar say."],o*10+" boncuk"),
  SK("Dizilerde "+o*10+" boncuk var, "+b+" tek boncuk daha var.","Toplam kaç boncuk var?",sayiSik2(r,n,o+b,[b*10+o,n+10]),[Z.ek(o*10,"den")+" sonra tekleri birer birer say.",o+" onluk "+b+" birlik hangi sayı?"],n+" boncuk"),o+" onluk "+b+" birlik = "+n)};

}catch(e){console.error("FIN3 parça 2_28.js",e)}
try{/* 2_29.js */
// 29 Mayıs finali · ayçiçeklerinin boy sırası (B: Planla→Çöz)
sahne2("m5_229",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,L=S.coz[1]?v.L.slice().sort((a,b)=>a[0]-b[0]):v.L;zemin(x,206,"#bfe6f7","#a8d37a",168);L.forEach((q,i)=>{const X=50+i*87,h=(q[0]-50)*1.7+16;x.fillStyle="#3aa856";x.strokeStyle="#22314d";x.lineWidth=2;x.beginPath();x.roundRect(X-5,168-h,10,h,4);x.fill();x.stroke();Z.spr(x,"hr_sunflower",X,168-h-14,46);etiket(x,q[1]+" "+q[0],X,186,84,28,{zemin:"#fff",cizgi:"#5d6b78",k:2});if(S.yard===2&&!S.coz[S.as])isikKutu(x,X-43,170,86,33,t,8)});etiket(x,"boylar santimetre ile yazıldı",180,16,270,26,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.y7kos2=r=>{const N=Z.karis(r,["Ada","Can","Efe","Nil"]),b=Z.sec(r,[[62,68,71,86],[59,65,79,84],[61,67,73,88]]),L=Z.karis(r,b.map((v,i)=>[v,N[i],i])),s=b.map((v,i)=>N[i]);return FN("B","m5_229",{L},SK("Dört arkadaşın ayçiçekleri büyüdü. Kısadan uzuna dizilecek, boyları yazıyor.","Sırayı nasıl buluruz?",bakariz(r,["Boy sayılarını küçükten büyüğe dizeriz.","İsimlerini harf sırasına dizeriz.","Boyları toplarız."]),["Kısa olanın sayısı küçük olur.","Yanan sayıları karşılaştır."],"Küçükten büyüğe"),
  SK("En kısadan en uzuna diziyoruz.","Hangi sıra doğru?",bakariz(r,[s.join(", "),s.slice().reverse().join(", "),[s[1],s[0],s[2],s[3]].join(", ")]),["En küçük sayı kimin? O en başa geçer.","En kısa "+s[0]+". Sonra kimin boyu geliyor?"],s.join(", ")),b.join(", ")+" sırayla")};

}catch(e){console.error("FIN3 parça 2_29.js",e)}
try{/* 2_30.js */
// 30 Mayıs finali · duvar takvimi değil, kumbara defteri (C: Çöz→Kontrol)
sahne2("m5_230",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#e8f0fb","#c98d4b",194);const G=["1. hafta","2. hafta","3. hafta","4. hafta"];G.forEach((g,i)=>{const X=48+i*88,n=i<3?v.a+i*10:S.coz[0]?v.a+30:"?";x.fillStyle="#fffef8";x.strokeStyle=i===3?"#5b3fd6":"#5d6b78";x.lineWidth=i===3?3.4:2.2;x.beginPath();x.roundRect(X-39,56,78,116,8);x.fill();x.stroke();Z.yazi(x,g,X,74,16,"#22314d");Z.spr(x,"hr_coin",X,106,34);Z.yazi(x,n+(i<3||S.coz[0]?" TL":""),X,146,20,"#8a3a08");if(i<3&&(S.coz[0]||S.yard===2))etiket(x,"+10",X+44,44,46,24,{zemin:"#fff3c4",cizgi:"#e08a00",k:2});if(S.yard===2&&!S.coz[S.as]&&(S.as?i>1:i===2||i===3))isikKutu(x,X-40,55,80,118,t,8)});etiket(x,"Nil'in kumbarası",180,14,170,24,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.y8dol2=r=>{const a=Z.sec(r,[24,35,46]),n=a+30;return FN("C","m5_230",{a},SK("Nil her hafta kumbarasına 10 lira atıyor. Üçüncü hafta "+(a+20)+" lirası oldu.","Dördüncü hafta kaç lirası olur?",sayiSik2(r,n,a+21,[n+10,n-9]),["Bir önceki haftanın 10 fazlasını bul.","Onluklar 1 artar, birlikler aynı kalır."],n+" lira"),
  SK("Kontrol edelim: "+n+" liranın 10 eksiğine bakalım.","Hangi haftanın parası çıkar?",bakariz(r,["Üçüncü haftanın","Birinci haftanın","İkinci haftanın"]),[n+" − 10 kaç eder?","Yanan iki kutunun sayılarını karşılaştır."],"Üçüncü hafta"),(a+20)+" + 10 = "+n)};

}catch(e){console.error("FIN3 parça 2_30.js",e)}
try{/* 2_31.js */
// 31 Mayıs finali · kumbaradan hediye (A: Anla→Çöz)
sahne2("m5_231",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t;zemin(x,206,"#fde8ee","#d9b98c",190);for(let i=0;i<v.n;i++){const X=46+(i%4)*62,Y=70+Math.floor(i/4)*46,g=S.coz[1]&&i>=v.n-v.h;x.save();if(g)x.globalAlpha=.22;ma1Oyun.CIZ.para(x,10,X,Y,56);x.restore();if(S.yard===2&&!S.coz[S.as]&&(S.as?i>=v.n-v.h:1))isikKutu(x,X-30,Y-19,60,38,t,6)}Z.spr(x,"hr_yo_yo",312,82,58);etiket(x,v.h*10+" TL",312,134,80,30,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.4});etiket(x,"kumbaradan çıkan paralar",150,22,236,28,{zemin:"#fff3c4",cizgi:"#e08a00",k:2.2})}});
F3.y12onl2=r=>{const D=Z.sec(r,[[8,3],[7,5],[9,2]]),n=D[0],h=D[1],k=n-h;return FN("A","m5_231",{n,h},SK("Umut'un kumbarasından "+n+" tane 10 TL çıktı.","Kaç lirası var?",sayiSik2(r,n*10,n,[n*10-10,n*10+10]),["Onar onar say.","Yanan her para 10 lira."],n*10+" lira"),
  SK("Umut "+n*10+" lirasıyla "+h*10+" liralık yoyo alacak.","Kaç lirası kalır?",sayiSik2(r,k*10,(n+h)*10>100?k*10+20:(n+h)*10,[k*10+10,k*10-10]),[n+" onluktan "+h+" onluk çıkar.","Yanan paralar yoyo için gidecek. Kalanı say."],k*10+" lira"),n*10+" − "+h*10+" = "+k*10)};

}catch(e){console.error("FIN3 parça 2_31.js",e)}
try{/* 3_1.js */
// 1 Mayıs finali · pankart harfleri (A)
sahne2("m35harf",{H:206,kutu:S=>S.v.L.map((q,i)=>[q[0],14+i*84,44,78,96]),ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,206,"#e8f3fb","#d3c3a3",176);x.fillStyle="#c92a2a";x.fillRect(6,22,348,130);x.strokeStyle="#7a4a22";x.lineWidth=6;x.beginPath();x.moveTo(6,16);x.lineTo(6,176);x.moveTo(354,16);x.lineTo(354,176);x.stroke();v.L.forEach((q,i)=>{const X=14+i*84,ev=v.d.includes(q[0]);x.fillStyle="#fff";x.beginPath();x.roundRect(X,44,78,96,8);x.fill();Z.yazi(x,q[0],X+39,94,70,"#22314d");if(S.isar.includes(q[0])||S.coz[0]&&ev)isarCer(x,S,X,44,78,96);if(S.coz[0]&&ev){x.strokeStyle="#e8590c";x.lineWidth=3;x.setLineDash([7,5]);x.beginPath();q[1]==="d"?(x.moveTo(X+39,48),x.lineTo(X+39,136)):(x.moveTo(X+5,92),x.lineTo(X+73,92));x.stroke();x.setLineDash([])}if(g&&ev)isikKutu(x,X-1,43,80,98,t)})}});
F3.simetri3=r=>{for(let i=0;i<6;i++)r();const D=Z.karis(r,["A","M","T","U","V"]),E=Z.karis(r,["B","C","E","K","D"]),F=Z.karis(r,["F","R","S","Z","G","P"]),L=Z.karis(r,[[D[0],"d"],[E[0],"y"],[F[0],0],[F[1],0]]),d=L.filter(q=>q[1]).map(q=>q[0]);return FN("A","m35harf",{L,d},
  AN("1 Mayıs pankartı için kâğıttan harfler kesildi.","Katlanınca iki yarısı üst üste gelen harfler hangileri?",d,[[D[0],F[0]],[D[0]],[E[0],F[1]]],["Harfi yandan katla, bir de yukarıdan aşağı katla.","Yanan harfleri ortadan katladığını düşün."],d.join(" ve ")),
  SK(`${d[0]} ve ${d[1]} simetrik. Bir harfin simetri çizgisi dikey, öbürününki yatay.`,"Dikey çizgiden katlanan harf hangisi?",karSik(r,[D[0],E[0],F[0]]),["Dikey çizgi yukarıdan aşağı iner. Sağ ve sol yarı aynı mı?","Yanan harfleri sağdan sola katla."],D[0]),`${D[0]} dikey, ${E[0]} yatay`)};

}catch(e){console.error("FIN3 parça 3_1.js",e)}
try{/* 3_2.js */
// 2 Mayıs finali · define haritası (B)
sahne2("m35define",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),u=38,X0=28,Y0=14,son=S.coz[1],V={r:[1,0],l:[-1,0],u:[0,-1],d:[0,1]},M=(i,j)=>[X0+i*u+u/2,Y0+j*u+u/2];zemin(x,206,"#f6e3b4");x.strokeStyle="#c9a86a";x.lineWidth=1.4;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(X0+i*u,Y0);x.lineTo(X0+i*u,Y0+4*u);x.stroke()}for(let j=0;j<=4;j++){x.beginPath();x.moveTo(X0,Y0+j*u);x.lineTo(X0+8*u,Y0+j*u);x.stroke()}
  let p=v.b.slice();const L=[p.slice()];for(let k=0;k<v.n;k++)v.k.forEach(q=>{p[0]+=V[q][0];p[1]+=V[q][1];L.push(p.slice())});const a=M(...v.b),b=M(...L[L.length-1]);if(S.coz[0]||g){x.strokeStyle=son?"#1f9d5b":"#e8590c";x.lineWidth=4;x.setLineDash([4,6]);x.beginPath();L.slice(0,S.coz[0]?99:v.k.length+1).forEach((q,i)=>{const m=M(...q);x[i?"lineTo":"moveTo"](m[0],m[1])});x.stroke();x.setLineDash([])}
  ma1Oyun.CIZ.spr(x,"zf_ada_ayakta",a[0],a[1],36);ma1Oyun.CIZ.spr(x,"hr_gem_stone",b[0],b[1],32);if(g)isikKutu(x,b[0]-20,b[1]-20,40,40,t);Z.yazi(x,"1 kare = 1 adım",180,188,18,"#6b4a1a")}});
F3.kodla3=r=>{for(let i=0;i<6;i++)r();const u=r()<.5,sg=r()<.5,d=u?"u":"d",a=2,n=3,k=sg?["r","r",d]:["l","l",d],b=[sg?Z.ri(r,0,1):Z.ri(r,6,7),u?3:0],Y=sg?"sağa":"sola",yk=u?"yukarı":"aşağı",dg=`2 ${Y}, 1 ${yk}`;return FN("B","m35define",{b,n,k},
  SK("Ada bahçedeki define oyununda taşa üç eşit parçada gidecek.","Hangi adımları üç kez tekrarlamalı?",bakariz(r,[dg,`1 ${Y}, 1 ${yk}`,`2 ${Y}, 1 ${u?"aşağı":"yukarı"}`]),["Taş kaç kare yanda? Bunu üç parçaya böl.","Yanan yol ilk parçayı gösteriyor. Kaç "+Y+", kaç "+yk+"?"],dg),
  SK(`Ada bu adımları üç kez tekrarladı: ${dg}.`,"Toplam kaç adım attı?",sayiSik2(r,9,6,[3,8,10,12]),["Bir parçada kaç adım var?","Turuncu yolu adım adım say."],"9 adım"),`3 × 3 = 9 adım`)};

}catch(e){console.error("FIN3 parça 3_2.js",e)}
try{/* 3_3.js */
// 3 Mayıs finali · bahçe karosu (C)
sahne2("m35karo",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),u=Math.min(40,300/v.a,168/v.b),X=180-v.a*u/2,Y=100-v.b*u/2;zemin(x,204,"#8cc65f");for(let i=0;i<14;i++){x.fillStyle="rgba(40,90,20,.25)";x.beginPath();x.ellipse(12+(i*83)%340,8+(i*47)%190,6,2.4,0,0,TAU);x.fill()}x.fillStyle="#b98d55";x.fillRect(X-6,Y-6,v.a*u+12,v.b*u+12);for(let j=0;j<v.b;j++)for(let i=0;i<v.a;i++){const dl=j<v.k||S.coz[0];x.fillStyle=dl?((i+j)%2?"#ffd8a8":"#ffc078"):"#e8d9b8";x.strokeStyle=dl?"#a65f1a":"#b79b6a";x.lineWidth=dl?2:1.3;x.fillRect(X+i*u,Y+j*u,u,u);x.strokeRect(X+i*u,Y+j*u,u,u)}if(g)isikKutu(x,X-3,Y+(S.as?0:v.k*u)-3,v.a*u+6,S.as?u+6:(v.b-v.k)*u+6,t,4)}});
F3.alankare=r=>{for(let i=0;i<6;i++)r();const a=Z.ri(r,5,8),b=Z.ri(r,3,5),k=Z.ri(r,1,b-2),d=a*(b-k);return FN("C","m35karo",{a,b,k},
  SK("Dedem bahçeye karo döşüyor. Turuncu sıralar tamam.","Bitirmek için kaç karo daha gerekir?",sayiSik2(r,d,a*b,[a*k,d-a,d+a,d+1,d-1].filter(q=>q!==a*b)),["Bir sırada kaç karo var? Kaç sıra boş?","Yanan sıraları say, bir sıradaki karoyla çarp."],`${d} karo`),
  SK(`${d} karo daha geldi. Dedem bütün alanı kontrol ediyor.`,"Hangi işlem bütün karoların sayısını verir?",bakariz(r,[`${b} × ${a}`,`${b} + ${a}`,`${b-k} × ${a}`]),["Kaç sıra var, her sırada kaç karo var?","Yanan sıra gibi kaç sıra var?"],`${b} × ${a} = ${a*b}`),`${b} × ${a} = ${a*b} karo`)};

}catch(e){console.error("FIN3 parça 3_3.js",e)}
try{/* 3_4.js */
// 4 Mayıs finali · kitap fuarı (A)
sahne2("m35fuar",{H:206,kutu:S=>S.v.L.map((q,i)=>["k"+i,10+i*86,30,82,116]),ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,206,"#e3edfb","#b98148",150);x.fillStyle="#c92a2a";for(let i=0;i<9;i++){x.fillStyle=i%2?"#fff":"#e03131";x.beginPath();x.moveTo(i*40,0);x.lineTo(i*40+40,0);x.lineTo(i*40+40,14);x.arc(i*40+20,14,20,0,Math.PI);x.fill()}const K=["hr_blue_book","hr_green_book","hr_orange_book","hr_closed_book"];v.L.forEach((q,i)=>{const X=10+i*86;ma1Oyun.CIZ.spr(x,K[i],X+41,82,60);etiket(x,q+" TL",X+41,132,72,28,{px:19,cizgi:"#7a4a22",k:2.4});if(S.isar.includes("k"+i))isarCer(x,S,X+1,44,80,106);if(g&&(S.as?v.d:v.d).includes(i))isikKutu(x,X,43,82,108,t)});etiket(x,"param "+v.b+" TL",180,180,170,32,{px:20,zemin:"#d3f9d8",cizgi:"#2f9e44",k:2.6})}});
F3.y5kir3=r=>{for(let i=0;i<6;i++)r();const f=(a,b)=>Z.ri(r,a/5,b/5)*5;let L,d,b,n;do{L=[f(35,60),f(35,60),f(65,95),f(65,95)];b=Z.sec(r,[100,120,130]);n=0;d=null;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(L[i]+L[j]<=b){n++;d=[i,j]}}while(n!==1||new Set(L).size<4||L[d[0]]+L[d[1]]===b);const p=Z.karis(r,[0,1,2,3]),M=p.map(i=>L[i]),dd=d.map(i=>p.indexOf(i)).sort(),t=L[d[0]]+L[d[1]];return FN("A","m35fuar",{L:M,d:dd,b},
  AN(`Ada kitap fuarında ${b} lirayla iki kitap alacak.`,"Parası hangi iki kitaba yeter? İşaretle.",dd.map(i=>"k"+i),[[0,1,2,3].filter(i=>!dd.includes(i)).map(i=>"k"+i),["k"+dd[0],"k"+[0,1,2,3].find(i=>!dd.includes(i))]],["İki fiyatın toplamı paradan çok olmamalı.","Yanan iki kitabın fiyatını topla."],dd.map(i=>M[i]+" TL").join(" ve ")),
  SK(`Ada ${M[dd[0]]} ve ${M[dd[1]]} liralık kitapları aldı.`,"Kaç lirası kaldı?",sayiSik2(r,b-t,b-t+10,[b-t+5,b-t-5,b-t+15].filter(q=>q>0)),["Önce iki kitap kaç lira tutuyor, bul.","Yanan iki fiyatı topla, paradan çıkar."],`${b-t} TL`),`${b} − ${t} = ${b-t} TL`)};

}catch(e){console.error("FIN3 parça 3_4.js",e)}
try{/* 3_5.js */
// 5 Mayıs finali · el feneri (B)
sahne2("m35fener",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),son=S.coz[1];zemin(x,200,"#26304f","#3b2f2a",168);const ip=(x0,y0,x1,y1,c)=>{x.strokeStyle=c;x.lineWidth=5;x.lineCap="round";x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke()};
  x.fillStyle="rgba(255,236,150,.25)";x.beginPath();x.moveTo(70,60);x.lineTo(352,34);x.lineTo(352,86);x.closePath();x.fill();ip(70,60,346,60,"#ffe066");x.fillStyle="#ffe066";x.beginPath();x.moveTo(356,60);x.lineTo(342,52);x.lineTo(342,68);x.fill();ma1Oyun.CIZ.spr(x,"e_1f526",48,60,50,{rot:v.sag?0:0});
  ip(90,136,270,136,"#e8c08a");[90,270].forEach(X=>{x.fillStyle="#c97a10";x.beginPath();x.arc(X,136,9,0,TAU);x.fill()});etiket(x,"fenerin ışığı",206,24,130,26,{px:17.3});etiket(x,"iki mandal arası ip",180,164,176,26,{px:17.3});if(g)isikKutu(x,S.as?78:24,S.as?120:36,S.as?206:326,S.as?32:50,t)}});
F3.y9dog3=r=>{for(let i=0;i<6;i++)r();const s=r()<.5;return FN("B","m35fener",{sag:s},
  SK("Elektrik kesildi. Ela feneri yaktı, ışık bir yöne gidiyor.","Türünü bulmak için ışığın neresine bakarız?",bakariz(r,["Başladığı ve bittiği yere","Rengine","Ne kadar parlak olduğuna"]),["Işın ile doğru parçasını birbirinden ne ayırır?","Yanan çizginin iki ucuna bak."],"Uçlarına bakarız"),
  s?SK("Fenerin ışığı bir noktadan başlıyor, hep ileri gidiyor.","Bu ışık hangisine benzer?",bakariz(r,["ışın","doğru parçası","doğru"]),["Kaç ucu belli?","Bir ucu var, öbür yanı sürüyor."],"ışın"):SK("Babası iki mandal arasına ip gerdi.","Gergin ip hangisine benzer?",bakariz(r,["doğru parçası","ışın","doğru"]),["İpin kaç ucu belli?","Yanan ipin iki ucu da mandalda duruyor."],"doğru parçası"),s?"Tek başlangıç: ışın":"İki uç: doğru parçası")};

}catch(e){console.error("FIN3 parça 3_5.js",e)}
try{/* 3_6.js */
// 6 Mayıs finali · ödünç kitaplar (C)
sahne2("m35odunc",{H:210,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),Y=n=>172-n/60*150;zemin(x,210,"#fbf4e6");for(let n=0;n<=60;n+=10){x.strokeStyle=n?"#d5c9ad":"#4a3214";x.lineWidth=n?1.3:3;x.beginPath();x.moveTo(48,Y(n));x.lineTo(344,Y(n));x.stroke();Z.yazi(x,n,28,Y(n),PX,"#4a3214")}v.L.forEach((n,i)=>{const X=66+i*96,c=["#ffa94d","#4dabf7","#69db7c"][i];x.fillStyle=c;x.strokeStyle="#4a3214";x.lineWidth=2.2;x.beginPath();x.rect(X,Y(n),62,172-Y(n));x.fill();x.stroke();Z.yazi(x,v.ad[i],X+31,191,18,"#4a3214");if(g&&(!S.as||i===v.a||i===v.b))isikKutu(x,X-3,Y(n)-3,68,178-Y(n),t,4)})}});
F3.y5bis3=r=>{for(let i=0;i<6;i++)r();const L=Z.karis(r,Z.sec(r,[[20,30,60],[10,40,60],[20,50,60],[30,40,60],[30,50,60],[20,40,50]])),ad=["masal","şiir","bilim"],s=[0,1,2].sort((p,q)=>L[q]-L[p]),a=s[0],b=s[2],f=L[a]-L[b],top=L.reduce((p,q)=>p+q,0);return FN("C","m35odunc",{L,ad,a,b},
  SK("Okul kütüphanesinden bir ayda ödünç alınan kitaplar.","Hepsi birlikte kaç kitap?",sayiSik2(r,top,top-10,[top+10,top+20,L[a]+L[b]]),["Üç sütunun ucundan yana, sayılara git.","Yanan sütunların sayılarını topla."],`${top} kitap`),
  SK(`Can ${ad[a]} ile ${ad[b]} kitaplarını karşılaştırdı.`,"Hangi işlem grafiğe uyuyor?",bakariz(r,[`${L[a]} − ${L[b]} = ${f}`,`${L[a]} − ${L[b]+10} = ${f-10}`,`${L[a]} − ${L[b]-5} = ${f+5}`]),[`${buyuk(ad[a])} ve ${ad[b]} sütunlarını oku.`,"Yanan iki sütunun sayıları işlemde olmalı."],`${f} fazla`),`Toplam ${top}, fark ${f}`)};

}catch(e){console.error("FIN3 parça 3_6.js",e)}
try{/* 3_7.js */
// 7 Mayıs finali · pizza dilimleri (A)
sahne2("m35pizza",{H:204,kutu:S=>S.v.L.map((q,i)=>["p"+i,8+i*118,16,112,142]),ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,204,"#fff1dc","#d9a566",168);v.L.forEach((n,i)=>{const X=64+i*118,Y=78,R=48;x.fillStyle="#fff";x.strokeStyle="#c9b38a";x.lineWidth=2;x.beginPath();x.arc(X,Y,R+7,0,TAU);x.fill();x.stroke();for(let k=0;k<n;k++){const a=-Math.PI/2+k*TAU/n,b=a+TAU/n;x.fillStyle=k?"#ffd43b":"#ff922b";x.strokeStyle="#a85a10";x.lineWidth=2.4;x.beginPath();x.moveTo(X,Y);x.arc(X,Y,R,a,b);x.closePath();x.fill();x.stroke()}Z.yazi(x,v.ad[i],X,150,19,"#4a3214");if(S.isar.includes("p"+i)||S.coz[0]&&i===v.d)isarCer(x,S,X-55,16,110,146);if(g&&(S.as?1:i===v.d))isikKutu(x,X-R-8,Y-R-8,2*R+16,2*R+16,t,50)})}});
F3.y2pas3=r=>{for(let i=0;i<6;i++)r();const s=Z.sec(r,[[3,6,8],[4,6,10],[3,5,8],[4,5,8]]),L=Z.karis(r,s),ad=["Ela","Can","Efe"],d=L.indexOf(Math.max(...L)),e=L.indexOf(Math.min(...L)),m=s[2];return FN("A","m35pizza",{L,ad,d},
  AN("Üç arkadaşın pizzaları eş büyüklükte. Turuncu dilimi yediler.","En küçük dilimi kim yedi? İşaretle.",["p"+d],[["p"+e],["p"+[0,1,2].find(i=>i!==d&&i!==e)]],["Hangi pizza daha çok parçaya bölünmüş?","Yanan pizzanın dilimine bak, öbürleriyle karşılaştır."],ad[d],{bir:1}),
  SK(`Dilimler 1/${s[0]}, 1/${s[1]} ve 1/${s[2]}.`,"Küçükten büyüğe doğru sıralama hangisi?",bakariz(r,[`1/${s[2]}, 1/${s[1]}, 1/${s[0]}`,`1/${s[0]}, 1/${s[1]}, 1/${s[2]}`,`1/${s[1]}, 1/${s[2]}, 1/${s[0]}`]),["Alttaki sayı büyüdükçe dilime ne oluyor?","Pizzaları en ince dilimden başlayarak sırala."],`1/${s[2]} en küçük`),`1/${s[2]} < 1/${s[1]} < 1/${s[0]}`)};

}catch(e){console.error("FIN3 parça 3_7.js",e)}
try{/* 3_8.js */
// 8 Mayıs finali · kahvaltı sütü (B)
sahne2("m35sut",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,196,"#eaf4ff","#c08a52",160);x.save();x.translate(4,-1);x.scale(.9,.9);x.strokeStyle="#33415c";x.lineWidth=2.6;x.lineJoin="round";if(!ma1Oyun.CIZ.spr(x,"mr_sutKutu",62,115,130,{yon:"h"})){[["#fff",[[26,92],[76,92],[76,178],[26,178]]],["#d7e3f0",[[76,92],[98,82],[98,168],[76,178]]],["#74c0fc",[[26,92],[76,92],[70,66],[34,66]]],["#4a9be0",[[76,92],[98,82],[84,62],[70,66]]],["#e7f1fb",[[34,66],[70,66],[84,62],[84,52],[70,56],[34,56]]]].forEach(([c,P])=>{x.fillStyle=c;x.beginPath();P.forEach((q,i)=>x[i?"lineTo":"moveTo"](q[0],q[1]));x.closePath();x.fill();x.stroke()});x.fillStyle="#74c0fc";x.fillRect(28,150,47,27);}Z.yazi(x,"süt",62,146,23,"#fff");x.restore();etiket(x,"süt: "+v.L+" litre",70,28,128,28,{px:19});for(let i=0;i<4;i++)ma1Oyun.CIZ.spr(x,"hr_glass",156+i*54,122,54);etiket(x,"bir bardak: çeyrek litre",237,60,226,28,{px:17.5});if(g)isikKutu(x,S.as?4:122,S.as?12:44,S.as?132:232,S.as?148:110,t)}});
F3.y4lim3=r=>{for(let i=0;i<6;i++)r();const L=Z.sec(r,[2,3]),b=L*4;return FN("B","m35sut",{L},
  SK(`Evde ${L} litre süt var. Her bardak çeyrek litre alıyor.`,"Kaç bardak dolacağını nasıl buluruz?",bakariz(r,[`1 litre 4 bardak eder, ${L} kez sayarız`,`${L} ile çeyreği yan yana yazarız`,`1 litre 2 bardak eder, ${L} kez sayarız`]),["1 litre kaç çeyrek litredir?","Dört çeyrek bardak birlikte 1 litre eder."],"1 litre = 4 bardak"),
  SK("Planı uygulayalım.",`${L} litre süt kaç bardağı doldurur?`,sayiSik2(r,b,L*2,[b+2,b+4,L+4].filter(q=>q!==b)),["Her litre için kaç bardak dolduğunu düşün.","Etikette kaç litre yazıyor? Her litre 4 bardak."],`${b} bardak`),`${L} × 4 = ${b} bardak`)};

}catch(e){console.error("FIN3 parça 3_8.js",e)}
try{/* 3_9.js */
// 9 Mayıs finali · kurdele parçaları (C)
sahne2("m35kurdele",{H:190,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,190,"#fdf0f6");v.L.forEach((n,i)=>{const Y=20+i*56,W=252;for(let k=0;k<n;k++){x.fillStyle=k?"#fbe3ee":["#e64980","#4263eb","#2b8a3e"][i];x.strokeStyle="#7a2e4d";x.lineWidth=2;x.beginPath();x.rect(94+k*W/n,Y,W/n,34);x.fill();x.stroke()}Z.yazi(x,v.ad[i],48,Y+17,18,"#4a2236");if(g&&(S.as?i===v.b||i===v.a:1))isikKutu(x,90,Y-4,W/n+8,42,t,5)})}});
F3.y12brm3=r=>{for(let i=0;i<6;i++)r();const s=Z.sec(r,[[2,4,8],[3,5,8],[2,5,7],[3,6,8]]),L=Z.karis(r,s),ad=["pembe","mavi","yeşil"],a=L.indexOf(s[0]),b=L.indexOf(s[2]),o=L.indexOf(s[1]);return FN("C","m35kurdele",{L,ad,a,b},
  SK("Üç kurdele eş uzunlukta. Her birinin bir parçası boyalı.","En uzun parça hangi kurdelede?",bakariz(r,[ad[a],ad[b],ad[o]]),["Hangi kurdele en az parçaya bölünmüş?","Boyalı parçaların uzunluğunu yan yana düşün."],`${ad[a]}, 1/${s[0]}`),
  SK(`Can: “${s[2]}, ${s[0]} sayısından büyük. Öyleyse 1/${s[2]} daha uzun.”`,"Can'a ne söylersin?",bakariz(r,["Çok parçaya bölününce her parça kısalır","Doğru, büyük sayı uzun parça demek","İki parça eşit uzunlukta"]),[`1/${s[2]} ve 1/${s[0]} parçalarını resimde bul.`,"Yanan iki parçayı karşılaştır."],"Çok parça, kısa parça"),`1/${s[0]} > 1/${s[2]}`)};

}catch(e){console.error("FIN3 parça 3_9.js",e)}
try{/* 3_10.js */
// 10 Mayıs finali · kütüphane defteri (A)
sahne2("m35kitdef",{H:190,kutu:()=>[0,1,2].flatMap(i=>[0,1].map(k=>["h"+i+k,190+k*84,44+i*46,80,42])),ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,190,"#f1ece0");["Çar","Per"].forEach((s,k)=>Z.yazi(x,s,230+k*84,24,18,"#14385c"));v.ad.forEach((s,i)=>{Z.yazi(x,s,98,65+i*46,18,"#22314d");[0,1].forEach(k=>{const id="h"+i+k;etiket(x,v.L[i][k],230+k*84,65+i*46,76,38,{px:22});if(S.isar.includes(id)||S.coz[0]&&v.D.includes(id))isarCer(x,S,190+k*84,44+i*46,80,42);if(g&&v.D.includes(id))isikKutu(x,190+k*84,44+i*46,80,42,t,8)})})}});
F3.y10kan3=r=>{for(let i=0;i<6;i++)r();const ri=(a,b)=>a+Math.floor(r()*(b-a+1)),ad=["masal kitabı","çizgi roman","bilim dergisi"],L=ad.map(()=>[ri(15,39),ri(15,39)]),i=ri(0,2);L[i][0]=ri(2,3)*10+ri(5,9);L[i][1]=ri(1,3)*10+ri(5,9);const D=["h"+i+0,"h"+i+1],t=L[i][0]+L[i][1],o=(i+1)%3;return FN("A","m35kitdef",{ad,L,D},
  AN("Kütüphaneden iki gün ödünç alınanlar.",`Kaç ${ad[i]} alındığını bulmak için gereken iki sayıyı işaretle.`,D,[["h"+i+0,"h"+o+0],["h"+o+0,"h"+o+1]],[`${buyuk(ad[i])} satırını bul.`,"Yanan iki kutu aynı satırda."],"Aynı satırdaki iki gün"),
  SK("İki günü birleştirelim.",`İki günde kaç ${ad[i]} ödünç alındı?`,sayiSik2(r,t,t-10,[t+1,t+10,t-1]),["Birlikleri topla, onluğu unutma.","Yanan iki sayıyı topla."],`${t}`),`${L[i][0]} + ${L[i][1]} = ${t}`)};

}catch(e){console.error("FIN3 parça 3_10.js",e)}
try{/* 3_11.js */
// 11 Mayıs finali · fotoğraf çerçevesi (B)
sahne2("m35cerceve",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),u=Math.min(24,220/v.a),w=v.a*u,h=v.b*u,X=164-w/2,Y=92-h/2;zemin(x,206,"#f4ecdc");x.fillStyle="#fff";x.strokeStyle="#a0622a";x.lineWidth=9;x.beginPath();x.rect(X,Y,w,h);x.fill();x.stroke();ma1Oyun.CIZ.spr(x,"hr_house_with_garden",164,92,Math.min(h*.8,90));etiket(x,v.a+" cm",164,Y+h+24,72,28,{px:20});etiket(x,v.b+" cm",Math.min(320,X+w+44),92,70,28,{px:20});if(g)isikKutu(x,X-8,Y-8,w+16,h+16,t,6)}});
F3.cit=r=>{for(let i=0;i<6;i++)r();const ri=(a,b)=>a+Math.floor(r()*(b-a+1)),b=ri(4,6),a=b+ri(3,5),p=2*(a+b);return FN("B","m35cerceve",{a,b},
  SK("Ela fotoğraf çerçevesinin çevresine kurdele yapıştıracak.","Kaç santimetre kurdele gerektiğini nasıl buluruz?",bakariz(r,["Dört kenarı toplarız","İki farklı kenarı bir kez toplarız","Uzun kenardan kısayı çıkarırız"]),["Kurdele çerçevenin kaç kenarından geçiyor?","Yanan çizgiyi baştan sona parmağınla izle."],"Dört kenarı toplarız"),
  SK("Karşılıklı kenarlar eş.","Kaç santimetre kurdele gerekir?",sayiSik2(r,p,a+b,[p+2,p-2,2*a+b]),["İki uzun, iki kısa kenar var.","Çerçevenin çevresini dolaşırken dört sayı topla."],`${p} cm`),`${a} + ${b} + ${a} + ${b} = ${p} cm`)};

}catch(e){console.error("FIN3 parça 3_11.js",e)}
try{/* 3_12.js */
// 12 Mayıs finali · kalem kutuları (C)
sahne2("m35kalemlik",{H:190,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,190,"#e7f5ef","#b98e63",156);etiket(x,v.n+" kalem",70,28,116,30,{px:20});ma1Oyun.CIZ.spr(x,"hr_pencil",66,96,70);for(let i=0;i<v.k;i++){const X=146+(i%3)*66,Y=48+Math.floor(i/3)*62;x.fillStyle="#4dabf7";x.strokeStyle="#1c5a8a";x.lineWidth=2.4;x.beginPath();x.roundRect(X,Y,58,44,8);x.fill();x.stroke();Z.yazi(x,"?",X+29,Y+23,22,"#fff")}etiket(x,v.k+" kutu",241,24,100,28,{px:19});if(g)isikKutu(x,S.as?8:140,S.as?10:42,S.as?124:204,S.as?36:114,t)}});
F3.y1kut3=r=>{for(let i=0;i<6;i++)r();const k=Z.sec(r,[3,4,5,6]),b=Z.sec(r,[7,8,9]),n=k*b;return FN("C","m35kalemlik",{n,k},
  SK(`${n} kalem ${k} kutuya eşit konacak.`,"Her kutuya kaç kalem düşer?",sayiSik2(r,b,b+1,[b-1,b+2,n-k].filter(q=>q>0)),["Kalemleri kutulara eşit paylaştır.",`${k} ile hangi sayının çarpımı ${n} eder?`],`${b} kalem`),
  SK("Sonucu kontrol edelim.","Hangi işlem doğru paylaştırdığımızı gösterir?",bakariz(r,[`${k} × ${b} = ${n}`,`${n} − ${b} = ${n-b}`,`${k} + ${b} = ${k+b}`]),["Kutuları boşaltsak kaç kalem çıkmalı?","Bölmeyi çarpmayla kontrol ederiz."],`${k} × ${b} = ${n}`),`${n} ÷ ${k} = ${b}`)};

}catch(e){console.error("FIN3 parça 3_12.js",e)}
try{/* 3_13.js */
// 13 Mayıs finali · köy yolu (A)
sahne2("m35koyyolu",{H:186,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),X=34,W=292;zemin(x,186,"#dff1fb","#a8d488",112);x.fillStyle="#6b7480";x.beginPath();x.rect(X,116,W,30);x.fill();for(let i=0;i<=v.m;i++){x.fillStyle="#fff";x.fillRect(X+i*W/v.m-2,116,4,30)}ma1Oyun.CIZ.spr(x,"hr_bicycle",X+W/v.m,98,46);ma1Oyun.CIZ.spr(x,"hr_house",X+6,84,48);ma1Oyun.CIZ.spr(x,"hr_school",X+W-4,82,52);etiket(x,"bütün yol "+v.n+" km",180,28,170,30,{px:19});if(g)isikKutu(x,X-8,S.as?110:110,S.as?W/v.m+16:W+16,42,t)}});
F3.y3bal3=r=>{for(let i=0;i<6;i++)r();const m=Z.sec(r,[3,4,5]),k=Z.sec(r,[4,6,7]),n=m*k;return FN("A","m35koyyolu",{n,m},
  SK("Can bisikletle okula gidiyor. Beyaz çizgiler yolu eş parçalara bölmüş.","Can yolun kaçta birini gitti?",bakariz(r,[`1/${m}`,`1/${m+1}`,`1/${m-1}`]),["Yol kaç eş parçaya bölünmüş?","Çizgileri değil, çizgilerin arasını say."],`1/${m}`),
  SK(`Bütün yol ${n} km.`,"Can kaç kilometre gitti?",sayiSik2(r,k,n-m,[k+1,k-1,k+2,m].filter(q=>q!==k)),[`${n} kilometreyi eş parçalara böl.`,"Yanan bir parça kaç kilometre?"],`${k} km`),`${n} ÷ ${m} = ${k} km`)};

}catch(e){console.error("FIN3 parça 3_13.js",e)}
try{/* 3_14.js */
// 14 Mayıs finali · karanfil vazoları (B)
sahne2("m35karanfil",{H:190,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),G=330/v.n;zemin(x,190,"#fff0f3","#b98148",152);for(let i=0;i<v.n;i++){const X=15+(i+.5)*G;for(let k=0;k<v.k;k++){const s=k%5,z=Math.floor(k/5),m=Math.min(5,v.k-z*5);ma1Oyun.CIZ.spr(x,"hr_tulip",X+(s-(m-1)/2)*G*.15,92-z*16,24)}x.fillStyle="#4dabf7";x.strokeStyle="#1c5a8a";x.lineWidth=2;x.beginPath();x.moveTo(X-15,100);x.lineTo(X+15,100);x.lineTo(X+11,152);x.lineTo(X-11,152);x.closePath();x.fill();x.stroke()}etiket(x,"her vazoda "+v.k+" çiçek",180,26,210,30,{px:19});if(g)isikKutu(x,S.as?10:70,S.as?62:8,S.as?340:220,S.as?96:36,t)}});
F3.y4diz3=r=>{for(let i=0;i<6;i++)r();const n=Z.sec(r,[4,6,7]),k=Z.sec(r,[5,8,9]),p=n*k;return FN("B","m35karanfil",{n,k},
  SK("Çiçekçi vazoları eşit doldurdu.","Bütün çiçekleri bulmak için ne yaparız?",bakariz(r,["Vazo sayısı ile bir vazodaki çiçeği çarparız","Vazo sayısı ile bir vazodaki çiçeği toplarız","Bir vazodaki çiçeği vazo sayısına böleriz"]),["Her vazoda aynı sayıda çiçek var.","Aynı sayıyı vazo sayısı kadar toplamak hangi işlem?"],"Çarparız"),
  SK("Planı uygulayalım.","Kaç çiçek var?",sayiSik2(r,p,n+k,[p+k,p-k,p+n]),["Vazoları say.","Bir vazodaki çiçek sayısı tabelada."],`${p} çiçek`),`${n} × ${k} = ${p} çiçek`)};

}catch(e){console.error("FIN3 parça 3_14.js",e)}
try{/* 3_15.js */
// 15 Mayıs finali · kule saati (C)
sahne2("m35kulesaat",{H:214,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),X=180,Y=106,R=94,N=["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"];zemin(x,214,"#dfeefb");x.fillStyle="#fffdf5";x.strokeStyle="#b97f12";x.lineWidth=7;x.beginPath();x.arc(X,Y,R,0,TAU);x.fill();x.stroke();N.forEach((n,i)=>{const a=i*TAU/12,q=i===v.n%12;Z.yazi(x,q&&!S.coz[0]?"?":n,X+Math.sin(a)*(R-20),Y-Math.cos(a)*(R-18),q?24:18,q?"#c2410c":"#22314d");if(g&&(S.as?i===0:q||i===(v.n+11)%12||i===(v.n+1)%12))isikKutu(x,X+Math.sin(a)*(R-20)-22,Y-Math.cos(a)*(R-18)-15,44,30,t,8)});const kol=(a,L,w,c)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap="round";x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.sin(a)*L,Y-Math.cos(a)*L);x.stroke()};kol(v.n*TAU/12,40,8,"#e8590c");kol(0,58,4,"#5b3fd6");x.fillStyle="#22314d";x.beginPath();x.arc(X,Y,6,0,TAU);x.fill()}});
F3.y6rom3=r=>{for(let i=0;i<6;i++)r();const N=["","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"],n=Z.sec(r,[4,6,9,11]),es={4:[6,5],6:[4,7],9:[11,8],11:[9,12]}[n];return FN("C","m35kulesaat",{n},
  SK("Kulenin saatinde bir sayı silinmiş. Kısa kol tam onu gösteriyor.","Silinen yere hangisi yazılmalı?",bakariz(r,[N[n],N[es[0]],N[es[1]]]),["Yanındaki iki sayıyı oku.","Silinen yer yanan iki sayının arasında."],`${N[n]} = ${n}`),
  SK("Can saati okudu.","Uzun kol XII üstünde. Saat kaç?",bakariz(r,[`${n}.00`,`${es[0]}.00`,`${n}.30`]),["Kısa kol hangi sayıda?","Uzun kol XII üstündeyse tam saattir."],`${n}.00`),`${N[n]} = ${n}, saat ${n}.00`)};

}catch(e){console.error("FIN3 parça 3_15.js",e)}
try{/* 3_16.js */
// 16 Mayıs finali · çadır (A)
sahne2("m35cadir",{H:204,kutu:()=>[],ciz(x,S){const t=S.t,g=yard2(S);zemin(x,204,"#dff1fb","#a8d488",164);const A=[70,164],B=[160,164],C=[115,56],d=[150,-26],q=(P,c)=>{x.fillStyle=c;x.strokeStyle="#7a3b10";x.lineWidth=3;x.lineJoin="round";x.beginPath();P.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill();x.stroke()},o=p=>[p[0]+d[0],p[1]+d[1]];q([C,o(C),o(B),B],"#ff922b");q([A,B,C],"#ffd8a8");x.fillStyle="#7a3b10";x.beginPath();x.moveTo(115,96);x.lineTo(134,163);x.lineTo(96,163);x.closePath();x.fill();if(S.v.cap)ma1Oyun.CIZ.spr(x,"hr_deciduous_tree",326,112,76);if(g){if(S.as)isikKutu(x,64,50,250,118,t);else{isikKutu(x,66,50,98,118,t)}}}});
F3.y9cis3=r=>{for(let i=0;i<6;i++)r();const s=r()<.5;return FN("A","m35cadir",{cap:r()<.5},
  SK("Kampta tabanı da bezle kapalı bir çadır kuruldu.","Çadır hangi cisme benziyor?",bakariz(r,["üçgen prizma","dikdörtgen prizma","silindir"]),["Çadırın kapısının olduğu yüz hangi şekil?","Önde ve arkada birer üçgen var."],"üçgen prizma"),
  s?SK("Her yüze ayrı bir bez dikilecek. Taban da dâhil.","Kaç parça bez gerekir?",sayiSik2(r,5,3,[6,4]),["Önce üçgen yüzleri, sonra dikdörtgenleri say.","Görünmeyen arka yüzü ve tabanı unutma."],"5 yüz"):SK("Her köşeye bir kazık bağı takılacak.","Çadırın kaç köşesi var?",sayiSik2(r,6,3,[5,8]),["Öndeki üçgenin köşelerini say.","Arkadaki üçgende de o kadar köşe var."],"6 köşe"),s?"2 üçgen + 3 dikdörtgen = 5 yüz":"3 + 3 = 6 köşe")};

}catch(e){console.error("FIN3 parça 3_16.js",e)}
try{/* 3_17.js */
// 17 Mayıs finali · tiyatro koltukları (B)
sahne2("m35koltuk",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),G=Math.min(34,320/v.k),h=Math.min(30,126/v.s);zemin(x,200,"#4a2440");x.fillStyle="#c9365a";x.fillRect(0,0,360,20);for(let i=0;i<v.s;i++)for(let j=0;j<v.k;j++){const X=180+(j-(v.k-1)/2)*G,Y=46+i*h;x.fillStyle="#ff8787";x.strokeStyle="#7a1f35";x.lineWidth=1.6;x.beginPath();x.roundRect(X-G*.38,Y-h*.38,G*.76,h*.76,4);x.fill();x.stroke()}etiket(x,"satılan bilet: "+v.d,180,180,180,28,{px:19});if(g)isikKutu(x,S.as?88:20,S.as?164:28,S.as?184:320,S.as?32:132,t)}});
F3.y12iki3=r=>{for(let i=0;i<6;i++)r();const s=Z.sec(r,[4,5]),k=Z.sec(r,[7,8,9]),n=s*k,b=Z.sec(r,[6,8,11]),d=n-b;return FN("B","m35koltuk",{s,k,d},
  SK(`Salonda ${s} sıra var, her sırada ${k} koltuk.`,"Boş koltukları bulmak için hangi yol doğru?",bakariz(r,["Önce çarp, sonra doluları çıkar","Önce topla, sonra doluları çıkar","Önce çarp, sonra doluları ekle"]),["Bütün koltukları nasıl çabuk bulursun?","Eşit sıralar var. Dolular boş sayılmaz."],"Çarp, sonra çıkar"),
  SK(`${d} bilet satıldı, herkes yerine oturdu.`,"Kaç koltuk boş?",sayiSik2(r,b,n-d+10,[b+1,b-1,b+2]),[`Önce ${s} × ${k} işlemini yap.`,"Bulduğundan yanan sayıyı çıkar."],`${b} boş koltuk`),`${n} − ${d} = ${b}`)};

}catch(e){console.error("FIN3 parça 3_17.js",e)}
try{/* 3_18.js */
// 18 Mayıs finali · iki okulun öğrencileri (C)
sahne2("m35okul",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,196,"#dff1fb","#a8d488",140);[0,1].forEach(i=>{const X=94+i*172;ma1Oyun.CIZ.spr(x,"hr_school",X,96,96);etiket(x,["Çınar Okulu","Deniz Okulu"][i],X,26,140,28,{px:18.5});etiket(x,v.L[i]+" öğrenci",X,168,144,32,{px:20});if(g&&(S.as||i===0||i===1))isikKutu(x,X-76,150,152,36,t)})}});
F3.lig3=r=>{for(let i=0;i<6;i++)r();const ri=(a,b)=>a+Math.floor(r()*(b-a+1)),a=ri(24,36)*10+ri(1,4),f=ri(11,18)*10+ri(5,8),b=a+f,ters=r()<.5,L=ters?[b,a]:[a,b],cok=ters?"Çınar":"Deniz";return FN("C","m35okul",{L},
  SK("İki okulun öğrenci sayıları tabelada.",`${cok} Okulu'nda kaç öğrenci fazla var?`,sayiSik2(r,f,f+10,[f-10,f+1,f+100]),["Karşılaştırmada büyük sayıdan küçüğü çıkarırız.","Yanan iki sayıyı basamak basamak çıkar."],`${f} öğrenci`),
  SK("Sonucu kontrol edelim.","Hangi işlem sonucun doğru olduğunu gösterir?",bakariz(r,[`${a} + ${f} = ${b}`,`${b} + ${f} = ${b+f}`,`${b} + ${a} = ${a+b}`]),["Çıkarmayı hangi işlemle kontrol ederiz?","Küçük sayıya farkı ekleyince büyük sayı çıkmalı."],`${a} + ${f} = ${b}`),`${b} − ${a} = ${f}`)};

}catch(e){console.error("FIN3 parça 3_18.js",e)}
try{/* 3_19.js */
// 19 Mayıs finali · bisiklet ve tekerlek (A)
sahne2("m35tekerlek",{H:180,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,180,"#e4f3fb","#b8bfc8",142);const G=Math.min(76,344/v.n);for(let i=0;i<v.n;i++)ma1Oyun.CIZ.spr(x,v.r,180+(i-(v.n-1)/2)*G,116,Math.min(68,G*.94));etiket(x,v.ad,180,26,250,30,{px:19});if(g)S.as?isikKutu(x,180-v.n*G/2,66,v.n*G,82,t):isikKutu(x,180-v.n*G/2,66,G,82,t)}});
F3.y3tek3=r=>{for(let i=0;i<6;i++)r();const q=Z.sec(r,[["hr_bicycle",2,"parktaki bisikletler",[6,7,8]],["hr_automobile",4,"törendeki arabalar",[5,6,7]]]),n=Z.sec(r,q[3]),k=q[1],p=n*k;return FN("A","m35tekerlek",{n,r:q[0],ad:q[2]},
  SK("19 Mayıs töreninden önce lastikler kontrol ediliyor.",k===2?"Bir bisikletin kaç tekerleği var?":"Bir arabanın yolda kaç tekerleği döner?",sayiSik2(r,k,k===2?3:2,[k+1,k+2]),["Resimdekinin öbür yanını da düşün.","Yanan araca bak, önünü ve arkasını say."],`${k} tekerlek`),
  SK(`Hepsinin tekerlekleri kontrol edilecek.`,"Toplam kaç tekerlek var?",sayiSik2(r,p,n+k,[p+k,p-k,p+1]),["Önce araçları say.","Her araçta aynı sayıda tekerlek var, çarp."],`${p} tekerlek`),`${n} × ${k} = ${p} tekerlek`)};

}catch(e){console.error("FIN3 parça 3_19.js",e)}
try{/* 3_20.js */
// 20 Mayıs finali · okul maçı (B)
sahne2("m35mac",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),yz=m=>Math.floor(m/60)+"."+String(m%60).padStart(2,"0");zemin(x,196,"#dff1fb","#8cc96b",96);ma1Oyun.CIZ.spr(x,"hr_soccer_ball",52,58,58);etiket(x,"maç başladı "+yz(v.b),224,34,216,32,{px:20});const P=[["1. yarı",20],["ara",v.ar],["2. yarı",20]];let X=20;const u=320/(40+v.ar);P.forEach((p,i)=>{const w=p[1]*u;x.fillStyle=i===1?"#ffe8a3":"#4dabf7";x.strokeStyle="#22314d";x.lineWidth=2.4;x.beginPath();x.rect(X,104,w,46);x.fill();x.stroke();Z.yazi(x,p[0],X+w/2,118,i===1?17:18,i===1?"#4a3214":"#0b2038");Z.yazi(x,p[1]+" dk",X+w/2,138,18,i===1?"#4a3214":"#0b2038");if(g&&(S.as||1))isikKutu(x,X+2,106,w-4,42,t,4);X+=w})}});
F3.y1yol3=r=>{for(let i=0;i<6;i++)r();const yz=m=>Math.floor(m/60)+"."+String(m%60).padStart(2,"0"),b=Z.sec(r,[13,14,15])*60+Z.sec(r,[0,5,10]),ar=Z.sec(r,[10,15]),d=40+ar;return FN("B","m35mac",{b,ar},
  SK("Okul maçında iki yarı ve bir ara var.","Maçın kaçta biteceğini nasıl buluruz?",bakariz(r,["Üç süreyi toplar, başlangıca ekleriz","Yalnız iki yarıyı başlangıca ekleriz","Üç süreyi başlangıçtan çıkarırız"]),["Ara sırasında da saat ilerler.","Yanan üç parçanın hepsi zaman alır."],"Üç süreyi toplarız"),
  SK(`İki yarı 20'şer dakika, ara ${ar} dakika.`,"Maç kaçta biter?",bakariz(r,[yz(b+d),yz(b+40),yz(b+d+10)]),[`20 + ${ar} + 20 kaç dakika?`,"Toplam dakikayı başlangıca ekle."],yz(b+d)),`${yz(b)} + ${d} dk = ${yz(b+d)}`)};

}catch(e){console.error("FIN3 parça 3_20.js",e)}
try{/* 3_21.js */
// 21 Mayıs finali · gezi çantası (C)
sahne2("m35canta",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,196,"#eef6e4","#b98148",162);ma1Oyun.CIZ.spr(x,"hr_backpack",60,100,98);etiket(x,"en çok 3 kg",68,26,122,28,{px:18.5});v.L.forEach((q,i)=>{const X=156+i*76;ma1Oyun.CIZ.spr(x,q[0],X,84,58);etiket(x,q[1],X,140,72,30,{px:18.5});if(g)isikKutu(x,X-36,S.as?122:50,72,S.as?36:108,t)})}});
F3.kutlehata=r=>{for(let i=0;i<6;i++)r();const k=Z.sec(r,[1,2]),a=Z.sec(r,[200,300,400]),b=Z.sec(r,[250,350,450]),s=a+b,L=[["hr_beverage_box",a+" g"],["hr_books",k+" kg"],["hr_sandwich",b+" g"]];return FN("C","m35canta",{L},
  SK("Ela gezi çantasını hazırlıyor.","Çantaya koyacakları birlikte ne kadar eder?",bakariz(r,[`${k} kg ${s} g`,`${k+s} g`,`${k+1} kg ${s} g`]),["Gramları gramlarla topla.",`${a} g ile ${b} g kaç gram eder?`],`${k} kg ${s} g`),
  SK("Çanta en çok 3 kilogram taşıyor.","Bu eşyalar çantaya fazla gelir mi?",bakariz(r,["Gelmez, 3 kilogramdan az","Gelir, 3 kilogramdan çok",`Gelir, çünkü ${s} sayısı 3'ten büyük`]),["1 kilogram kaç gramdır?",`${s} g, 1 kilogramdan az.`],"3 kilogramdan az"),`${k} kg + ${a} g + ${b} g = ${k} kg ${s} g`)};

}catch(e){console.error("FIN3 parça 3_21.js",e)}
try{/* 3_22.js */
// 22 Mayıs finali · kumbara (A)
sahne2("m35kumbara",{H:186,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,186,"#fff3dc","#b98148",150);if(!ma1Oyun.CIZ.spr(x,"mr_kediKum",66,102,116,{yon:"h"}))ma1Oyun.CIZ.spr(x,"hr_cat",66,96,92);x.fillStyle="#ffd43b";x.strokeStyle="#a98219";x.lineWidth=2.4;x.beginPath();x.arc(66,24,13,0,TAU);x.fill();x.stroke();Z.yazi(x,"TL",66,25,13,"#7a5a10");etiket(x,"kedi kumbara: "+v.a+" TL",238,42,236,32,{px:19});etiket(x,"top: 100 TL",250,96,150,32,{px:20});ma1Oyun.CIZ.spr(x,"hr_soccer_ball",330,136,46);if(g){isikKutu(x,117,23,242,38,t);isikKutu(x,172,78,156,36,t)}}});
F3.y11yuz3=r=>{for(let i=0;i<6;i++)r();const a=(2+Math.floor(r()*5))*10+2+Math.floor(r()*7),k=100-a,h=Z.sec(r,[5,10]);return FN("A","m35kumbara",{a},
  SK("Efe 100 liralık bir top için para biriktiriyor.","Bu soruda aranan ne?",bakariz(r,["100 lira olması için eksik para","Kumbaradaki para","Topun fiyatı"]),["Kumbaradaki para ve topun fiyatı zaten yazıyor.","Yanan iki sayı belli. Belli olmayan ne?"],"Eksik para"),
  SK("Eksik parayı bul.","Kaç lira daha gerekir?",sayiSik2(r,k,k+10,[k-1,k+1,k-10]),[`${a} sayısını önce sonraki onluğa tamamla.`,"Sonra 100'e kadar onar onar say."],`${k} TL`),`${a} + ${k} = 100`)};

}catch(e){console.error("FIN3 parça 3_22.js",e)}
try{/* 3_23.js */
// 23 Mayıs finali · yemekhane masaları (B)
sahne2("m35yemek",{H:190,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,190,"#eaf4ff","#c9b38a",150);const G=344/v.k;for(let i=0;i<v.k;i++){const X=8+(i+.5)*G,w=G-10;if(!ma1Oyun.CIZ.spr(x,"mr_masa",X,121,w,{yon:"w",sy:Math.max(1,62/(w*.5))})){x.fillStyle="#d9a566";x.strokeStyle="#7a4a1f";x.lineWidth=2.4;x.beginPath();x.roundRect(X-w/2,92,w,28,5);x.fill();x.stroke();x.fillStyle="#7a4a1f";x.fillRect(X-w/2+8,120,6,34);x.fillRect(X+w/2-14,120,6,34)}ma1Oyun.CIZ.spr(x,"hr_glass",X,86,28)}etiket(x,"her masada "+v.n+" öğrenci",180,32,240,32,{px:20});if(g)isikKutu(x,S.as?56:8,S.as?12:62,S.as?248:344,S.as?40:96,t)}});
F3.y2sin3=r=>{for(let i=0;i<6;i++)r();const n=Z.sec(r,[12,18,19]),k=Z.sec(r,[3,4,6]),b=n%10,p=n*k;return FN("B","m35yemek",{n,k},
  SK(`Yemekhanede ${k} masa var.`,`${n} × ${k} işlemini kolayca nasıl yaparız?`,bakariz(r,[`10 × ${k} ile ${b} × ${k} toplanır`,`10 × ${k} ile ${b} toplanır`,`${n} ile ${k} toplanır`]),[`${n} sayısını onluk ve birliğe ayır.`,`Her masada 10 öğrenci, bir de ${b} öğrenci düşün.`],"Onluk ve birliği ayrı çarp"),
  SK("Planı uygulayalım.","Yemekhanede kaç öğrenci var?",sayiSik2(r,p,10*k+b,[p+10,p-10,p+k]),["İki çarpımı da yap.",`10 × ${k} = ${10*k}. Üstüne ${b} × ${k} ekle.`],`${p} öğrenci`),`${10*k} + ${b*k} = ${p} öğrenci`)};

}catch(e){console.error("FIN3 parça 3_23.js",e)}
try{/* 3_24.js */
// 24 Mayıs finali · çikolata (C)
sahne2("m35cikolata",{H:190,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),u=Math.min(30,140/v.a,210/v.b),w=u*v.b,h=u*v.a,X=128-w/2,Y=92-h/2;zemin(x,190,"#fdeee2");for(let i=0;i<v.a;i++)for(let j=0;j<v.b;j++){x.fillStyle="#7b4425";x.strokeStyle="#4a2410";x.lineWidth=1.8;x.beginPath();x.roundRect(X+j*u+1,Y+i*u+1,u-2,u-2,4);x.fill();x.stroke();x.fillStyle="rgba(255,255,255,.14)";x.fillRect(X+j*u+6,Y+i*u+6,u-12,u*.24)}for(let i=0;i<v.k;i++)ma1Oyun.CIZ.spr(x,i%2?"girl":"boy",300+(i-(v.k-1)/2)*(v.k>2?112/v.k:50),64,v.k>2?112/v.k:46);etiket(x,v.k+" çocuk",300,120,104,30,{px:19});if(g)isikKutu(x,S.as?X-5:244,S.as?Y-5:34,S.as?w+10:112,S.as?h+10:108,t)}});
F3.y10elm3=r=>{for(let i=0;i<6;i++)r();const q=Z.sec(r,[[4,6,3],[4,7,2],[5,6,3],[5,4,2],[3,8,4]]),[a,b,k]=q,n=a*b,s=n/k;return FN("C","m35cikolata",{a,b,k},
  SK(`Çikolatada ${n} parça var, ${k} çocuk eşit paylaşacak.`,"Bir çocuğa kaç parça düşer?",sayiSik2(r,s,n-k,[s+1,s-1,s+2]),[`${n} sayısını ${k} eş gruba ayır.`,"Paylaşan çocukların sayısına bak."],`${s} parça`),
  SK("Bölmeyi çarpmayla kontrol edelim.","Hangisi doğru kontrol?",bakariz(r,[`${s} × ${k} = ${n}`,`${n} × ${k} = ${n*k}`,`${s} + ${k} = ${s+k}`]),["Çocukların parçalarını geri birleştir.",`${k} çocuğun her birinde ${s} parça var.`],`${s} × ${k} = ${n}`),`${n} ÷ ${k} = ${s}`)};

}catch(e){console.error("FIN3 parça 3_24.js",e)}
try{/* 3_25.js */
// 25 Mayıs finali · dans provası (A)
sahne2("m35dans",{H:180,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,180,"#f3e9fb","#b98bca",140);["zf_ada_ayakta","hr_person_standing_l"].forEach((k,i)=>ma1Oyun.CIZ.spr(x,k,48+i*52,96,84));etiket(x,"şarkı: "+v.s+" saniye",236,42,214,32,{px:20});etiket(x,"1 dakika = 60 saniye",236,96,214,32,{px:18.5});if(g){isikKutu(x,125,22,222,40,t);if(S.as||S.coz)isikKutu(x,125,76,222,40,t)}}});
F3.y7kro3=r=>{for(let i=0;i<6;i++)r();const s=Z.sec(r,[70,75,105,110]),k=s-60;return FN("A","m35dans",{s},
  SK(`Dans grubu ${s} saniyelik bir şarkıyla çalışıyor.`,"Şarkı 1 dakikadan uzun mu, kısa mı?",bakariz(r,["Uzun","Kısa","Eşit"]),["1 dakika kaç saniye?","Yanan iki sayıyı karşılaştır."],"Uzun"),
  SK("Şarkının süresi panoya yazılacak.","Panoya hangisi yazılmalı?",bakariz(r,[`1 dakika ${k} saniye`,`1 dakika ${s} saniye`,`${k} dakika 1 saniye`]),["60 saniyeyi ayır, 1 dakika yap.",`${s} saniyeden 60 çıkınca ne kalır?`],`1 dakika ${k} saniye`),`${s} sn = 1 dk ${k} sn`)};

}catch(e){console.error("FIN3 parça 3_25.js",e)}
try{/* 3_26.js */
// 26 Mayıs finali · kalem desteleri (B)
sahne2("m35deste",{H:180,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),G=66;zemin(x,180,"#eef4ff","#b98148",140);for(let i=0;i<v.n;i++){const st=i<5?0:1,sn=st?v.n-5:Math.min(5,v.n),X=180+(i-st*5-(sn-1)/2)*G,Y=74+st*46;for(let k=0;k<3;k++)ma1Oyun.CIZ.spr(x,"hr_pencil",X-6+k*6,Y,40);x.fillStyle="#e64980";x.fillRect(X-14,Y-3,30,7)}etiket(x,"1 deste = 10 kalem",180,24,220,32,{px:20});if(g)isikKutu(x,S.as?66:10,S.as?4:46,S.as?228:340,S.as?40:100,t)}});
F3.y7fid3=r=>{for(let i=0;i<6;i++)r();const n=Z.sec(r,[6,7,8,9]),p=n*10;return FN("B","m35deste",{n},
  SK("Kırtasiyeci desteleri dizdi.","Toplam kalemi bulmanın en kısa yolu hangisi?",bakariz(r,["Deste sayısını 10 ile çarpmak","Deste sayısına 10 eklemek","Deste sayısını 10'a bölmek"]),["Her destede aynı sayıda kalem var.",`${n} tane 10'u toplamak hangi işlem?`],"10 ile çarpmak"),
  SK("Planı uygulayalım.","Kaç kalem var?",sayiSik2(r,p,n+10,[p+10,p-10,n*100]),["Desteleri say.","Bulduğun sayının sağına bir sıfır gelir."],`${p} kalem`),`${n} × 10 = ${p} kalem`)};

}catch(e){console.error("FIN3 parça 3_26.js",e)}
try{/* 3_27.js */
// 27 Mayıs finali · ziyaretçi sayacı (C)
sahne2("m35sayac",{H:180,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),D=String(v.n);zemin(x,180,"#e8eef8");etiket(x,"müze ziyaretçi sayacı",180,30,232,30,{px:18.5});[0,1,2].forEach(i=>{const X=82+i*70;x.fillStyle="#22314d";x.strokeStyle="#0b1220";x.lineWidth=3;x.beginPath();x.roundRect(X,62,58,66,8);x.fill();x.stroke();Z.yazi(x,D[i],X+29,96,40,"#ffd43b");Z.yazi(x,["yüzler","onlar","birler"][i],X+29,146,17,"#22314d");if(g&&(S.as||i===1))isikKutu(x,X-4,58,66,74,t)})}});
F3.y8bas3=r=>{for(let i=0;i<6;i++)r();const K=Z.karis(r,[2,3,4,5,6,7,8]),[a,b,c]=K,n=a*100+b*10+c;return FN("C","m35sayac",{n},
  SK("Müzeye bugün gelenler sayaçta yazıyor.",`${b} rakamının basamak değeri kaç?`,bakariz(r,[`${b*10}`,`${b}`,`${b*100}`]),[`${b} hangi basamakta duruyor?`,"Onlar basamağındaki rakam kaç onluk demek?"],`${b*10}`),
  SK("Can sayıyı parçalara ayırdı.","Hangisi doğru ayrılmış?",bakariz(r,[`${a*100} + ${b*10} + ${c}`,`${a*100} + ${b} + ${c}`,`${a} + ${b} + ${c}`]),["Parçaları topla, sayaçtaki sayı çıkmalı.","Her rakamı basamağının değeriyle oku."],`${n}`),`${n} = ${a*100} + ${b*10} + ${c}`)};

}catch(e){console.error("FIN3 parça 3_27.js",e)}
try{/* 3_28.js */
// 28 Mayıs finali · perde (A)
sahne2("m35perde",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,200,"#f4ecfb");if(!ma1Oyun.CIZ.spr(x,"mr_pencereP",98,98,170,{yon:"w"})){x.fillStyle="#cfe8fb";x.strokeStyle="#8a5a2b";x.lineWidth=6;x.beginPath();x.rect(40,40,120,130);x.fill();x.stroke();x.beginPath();x.moveTo(100,40);x.lineTo(100,170);x.stroke();x.fillStyle="#7a4a1f";x.fillRect(20,20,160,8);for(let i=0;i<4;i++){x.fillStyle=i%2?"#f783ac":"#faa2c1";x.fillRect(24+i*12,28,12,150)}}etiket(x,"pencere "+v.p+" cm",268,56,164,32,{px:19});etiket(x,"kumaş "+v.m+" m",268,120,164,32,{px:19});if(g){isikKutu(x,182,36,172,40,t);isikKutu(x,182,100,172,40,t)}}});
F3.y8kur3=r=>{for(let i=0;i<6;i++)r();const m=Z.sec(r,[2,3]),k=Z.sec(r,[20,30,40]),p=m*100-k;return FN("A","m35perde",{m,p},
  SK("Annesi pencereye perde dikecek.","İki ölçüyü karşılaştırmak için önce ne yapmalı?",bakariz(r,["Metreyi santimetreye çevirmeli","İki sayıyı hemen toplamalı","Santimetreyi 10'a bölmeli"]),["Ölçülerin birimleri aynı mı?","Yanan iki ölçü aynı birimle yazılmalı."],"Aynı birime çevirmeli"),
  SK("Perde pencereyle aynı boyda olacak.","Kaç santimetre kumaş artar?",sayiSik2(r,k,k+10,[k-10,k+100,k+20]),[`${m} metre kaç santimetre eder?`,`${m*100} santimetreden ${p} santimetre çıkar.`],`${k} cm`),`${m*100} − ${p} = ${k} cm`)};

}catch(e){console.error("FIN3 parça 3_28.js",e)}
try{/* 3_29.js */
// 29 Mayıs finali · otobüs seferleri (B)
sahne2("m35sefer",{H:180,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,180,"#e4f1fb","#98a2ad",138);ma1Oyun.CIZ.spr(x,"hr_bus",54,116,70);ma1Oyun.CIZ.spr(x,"hr_bus_stop",326,120,52);etiket(x,"sefer saatleri",180,26,170,28,{px:18.5});v.L.forEach((s,i)=>{etiket(x,s,56+i*83,66,76,32,{px:20});if(g&&(S.as||i<3))isikKutu(x,56+i*83-41,47,82,38,t,8)})}});
F3.y11pos3=r=>{for(let i=0;i<6;i++)r();const h=Z.sec(r,[8,9,10]),k=Z.sec(r,[15,20]),yz=m=>Math.floor(m/60)+"."+String(m%60).padStart(2,"0"),b=h*60,L=[0,1,2].map(i=>yz(b+i*k)).concat("?");return FN("B","m35sefer",{L},
  SK("Durakta dördüncü seferin saati silinmiş.","Onu bulmak için önce ne yaparız?",bakariz(r,["Seferler arasında kaç dakika olduğunu buluruz","Üç saati toplarız","Son saatin aynısını yazarız"]),["Saatler bir kurala göre ilerliyor.","Yanan saatlerin ikisi arasında kaç dakika var?"],"Aradaki dakikayı buluruz"),
  SK("Kural hep aynı.","Dördüncü sefer saat kaçta?",bakariz(r,[yz(b+3*k),yz(b+2*k+10),yz(b+3*k+10)].filter((v,i,a)=>a.indexOf(v)===i)),[`Her sefer ${k} dakika sonra geliyor.`,`${L[2]} saatine ${k} dakika ekle.`],yz(b+3*k)),`Kural: ${k} dakika, ${yz(b+3*k)}`)};

}catch(e){console.error("FIN3 parça 3_29.js",e)}
try{/* 3_30.js */
// 30 Mayıs finali · iki şehir arası (C)
sahne2("m35sehir",{H:180,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,180,"#dff1fb","#a8d488",96);x.fillStyle="#6b7480";x.fillRect(0,116,360,30);x.strokeStyle="#ffe066";x.lineWidth=2.4;x.setLineDash([14,10]);x.beginPath();x.moveTo(0,131);x.lineTo(360,131);x.stroke();x.setLineDash([]);ma1Oyun.CIZ.spr(x,"hr_house_with_garden",40,78,60);ma1Oyun.CIZ.spr(x,"hr_house",322,78,60);ma1Oyun.CIZ.spr(x,"hr_automobile",180,120,48);etiket(x,v.a+" km",120,56,96,32,{px:21});etiket(x,v.b+" km",238,56,96,32,{px:21});ma1Oyun.CIZ.spr(x,"hr_round_pushpin",180,56,30);if(g){isikKutu(x,68,36,104,40,t);isikKutu(x,186,36,104,40,t)}}});
F3.y6tah3=r=>{for(let i=0;i<6;i++)r();const A=Z.sec(r,[200,300]),B=Z.sec(r,[100,400]),a=A-(12+Math.floor(r()*28)),b=B+11+Math.floor(r()*28),t=A+B;return FN("C","m35sehir",{a,b},
  SK("Aile molaya kadar ve moladan sonra bu kadar yol gitti.","Yol yaklaşık kaç kilometre? Yüzlüğe yuvarla.",sayiSik2(r,t,t+100,[t-100,t+200]),["Her yolu ayrı ayrı yuvarla.","Yanan sayılar hangi yüzlüğe yakın?"],`${t} km`),
  SK("Tam sonucu da bulalım.","Hangi sonuç tahminine yakın ve doğru?",bakariz(r,[`${a} + ${b} = ${a+b}`,`${a} + ${b} = ${a+b+100}`,`${a} + ${b} = ${a+b-100}`]),[`Tahminin ${t}. Hangisi ona yakın?`,"Birlik, onluk, yüzlük sırasıyla yeniden topla."],`${a+b} km`),`${A} + ${B} = ${t}, tam sonuç ${a+b}`)};

}catch(e){console.error("FIN3 parça 3_30.js",e)}
try{/* 3_31.js */
// 31 Mayıs finali · yıl sonu gösterisi (A)
sahne2("m35yilsonu",{H:180,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,180,"#fdf0e2");for(let i=0;i<5;i++){const X=22+i*64,gn=29+i;x.fillStyle=gn>31?"#d0ebff":"#fff";x.strokeStyle=i===2?"#e8590c":"#8a5a2b";x.lineWidth=i===2?4:2;x.beginPath();x.roundRect(X,70,58,60,7);x.fill();x.stroke();Z.yazi(x,gn>31?gn-31:gn,X+29,92,24,"#22314d");Z.yazi(x,gn>31?"Haz":"May",X+29,116,17,gn>31?"#1864ab":"#a8401c");if(g&&(S.as?i>2:i===2||i===3))isikKutu(x,X-3,67,64,66,t,8)}etiket(x,"bugün 31 Mayıs, gösteri "+v.k+" gün sonra",180,34,340,32,{px:18})}});
F3.y12tkv3=r=>{for(let i=0;i<6;i++)r();const k=Z.sec(r,[6,8,9,11]);return FN("A","m35yilsonu",{k},
  SK("Okulun yıl sonu gösterisine az kaldı.","Gösteri hangi ayda olacak?",bakariz(r,["Haziran","Mayıs","Temmuz"]),["31 Mayıs'tan sonraki gün hangi ayda?","Yanan günlere bak, ay nerede değişiyor?"],"Haziran"),
  SK("Şimdi tam tarihi bulalım.",`Gösteri ne zaman?`,bakariz(r,[`${k} Haziran`,`${k-1} Haziran`,`${k+1} Haziran`]),["Mayıs bugün bitiyor.","Yarın 1 Haziran, yani 1 gün sonra."],`${k} Haziran`),`31 Mayıs + ${k} gün = ${k} Haziran`)};

}catch(e){console.error("FIN3 parça 3_31.js",e)}
try{/* 4_1.js */
// 1 Mayıs finali · halı saha (A)
sahne2("m45halisaha",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),u=Math.min(24,230/v.a),w=v.a*u,h=v.b*u,X=150-w/2,Y=88-h/2;zemin(x,196,"#e9f3e4");x.fillStyle="#6db36d";x.fillRect(X,Y,w,h);x.strokeStyle="#fff";x.lineWidth=4;x.strokeRect(X,Y,w,h);x.beginPath();x.moveTo(X+w/2,Y);x.lineTo(X+w/2,Y+h);x.stroke();x.beginPath();x.arc(X+w/2,Y+h/2,Math.min(24,h*.22),0,TAU);x.stroke();etiket(x,v.a+"0 m",150,Y+h+24,80,28,{px:20});etiket(x,v.b+"0 m",Math.min(312,X+w+46),88,76,28,{px:20});if(g)isikKutu(x,X-6,Y-6,w+12,h+12,t,6)}});
F3.y1ala4=r=>{for(let i=0;i<6;i++)r();const [a,b]=Z.sec(r,[[4,2],[5,3],[6,4],[7,4],[4,3]]),c=20*(a+b),al=a*b*100;return FN("A","m45halisaha",{a,b},
  SK("Halı sahanın dört yanına ağ gerilecek.","Kaç metre ağ gerektiğini bulmak için ne gerekir?",bakariz(r,["Sahanın çevresi","Sahanın alanı","Yalnız uzun kenar"]),["Ağ sahanın üstünü mü kaplıyor, kenarını mı dolaşıyor?","Yanan çizgiyi baştan sona izle."],"Çevresi"),
  SK("Karşılıklı kenarlar eş.","Kaç metre ağ gerekir?",sayiSik2(r,c,10*(a+b),[c+20,c-20,al]),["Bir uzun, bir kısa kenarı topla.","Bulduğun toplamı ikiye katla."],`${c} m`),`2 × ${10*(a+b)} = ${c} m`)};

}catch(e){console.error("FIN3 parça 4_1.js",e)}
try{/* 4_2.js */
// 2 Mayıs finali · makas (B)
sahne2("m45makas",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,196,"#eef2fb");[v.a,v.b].forEach((A,i)=>{const X=92+i*176,Y=104,h=A*Math.PI/360;const kol=(s)=>{x.save();x.translate(X,Y);x.rotate(s*h);x.fillStyle="#ced4da";x.strokeStyle="#495057";x.lineWidth=2.4;x.beginPath();x.moveTo(-3,s*-7);x.lineTo(66,0);x.lineTo(-3,s*5);x.closePath();x.fill();x.stroke();x.strokeStyle=i?"#1971c2":"#e8590c";x.lineWidth=7;x.beginPath();x.arc(-40,0,13,0,TAU);x.stroke();x.beginPath();x.moveTo(-28,0);x.lineTo(0,0);x.stroke();x.restore()};kol(1);kol(-1);x.fillStyle="#22314d";x.beginPath();x.arc(X,Y,5,0,TAU);x.fill();etiket(x,i?"açık makas":"az açık makas",X,24,i?112:142,28,{px:18});if(g&&(S.as||1)){x.fillStyle="rgba(255,176,32,.4)";x.beginPath();x.moveTo(X,Y);x.arc(X,Y,34,-h,h);x.closePath();x.fill()}})}});
F3.y7vin4=r=>{for(let i=0;i<6;i++)r();const a=Z.sec(r,[40,50]),b=Z.sec(r,[110,120]);return FN("B","m45makas",{a,b},
  SK("Berber makasını açıp kapatıyor. Uçlar arasında açı oluşuyor.","Açının türünü bulmak için neyle karşılaştırırız?",bakariz(r,["Dik açıyla","Makasın boyuyla","Makasın rengiyle"]),["Dar ve geniş açıyı ayıran açı hangisi?","Kâğıdın köşesini iki kolun arasına koyduğunu düşün."],"Dik açıyla"),
  SK("İki makasın açılarını karşılaştır.","Açık makasın kolları arasındaki açı hangi tür?",bakariz(r,["geniş açı","dar açı","dik açı"]),["Yanan açı kâğıt köşesinden büyük mü?","Dik açıyı geçen, yarım dönüşe varmayan açı."],"geniş açı"),"90 dereceyi geçiyor: geniş açı")};

}catch(e){console.error("FIN3 parça 4_2.js",e)}
try{/* 4_3.js */
// 3 Mayıs finali · su şişesi (C)
sahne2("m45sise",{H:204,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,204,"#e8f4fb","#b98148",176);const X=60,Y=34,w=78,h=138;x.fillStyle="#fff";x.fillRect(X,Y,w,h);x.fillStyle="#74c0fc";x.fillRect(X,Y+h-h*v.k/v.n,w,h*v.k/v.n);x.strokeStyle="#1c5a8a";x.lineWidth=3.4;x.beginPath();x.roundRect(X,Y,w,h,6);x.stroke();x.fillStyle="#1c5a8a";x.fillRect(X+20,Y-14,38,13);x.lineWidth=2.2;for(let i=1;i<v.n;i++){const y=Y+h-h*i/v.n;x.beginPath();x.moveTo(X,y);x.lineTo(X+22,y);x.stroke()}etiket(x,"dolu şişe 1 litre",256,58,178,32,{px:19});etiket(x,"çizgiler eş aralıklı",256,116,190,32,{px:18.5});if(g)S.as?isikKutu(x,X-5,Y+h-h*v.k/v.n-4,w+10,h*v.k/v.n+8,t,6):isikKutu(x,X-5,Y-5,w+10,h+10,t,6)}});
F3.y12ksd4=r=>{for(let i=0;i<6;i++)r();const [k,n]=Z.sec(r,[[3,5],[2,5],[5,8],[3,8],[5,6]]);return FN("C","m45sise",{k,n},
  SK("Can şişesine su doldurdu.","Şişede kaç litre su var?",bakariz(r,[`${k}/${n} litre`,`${k}/${n+1} litre`,`${n}/${k} litre`]),["Çizgileri değil, aralarındaki boşlukları say.",`Şişe ${n} eş parça. Kaçı dolu?`],`${k}/${n} litre`),
  SK("Can: “Şişenin yarısından çoğu dolu.”","Can haklı mı?",bakariz(r,2*k>n?["Haklı, dolu parça boş parçadan çok","Haksız, boş parça daha çok","Bilemeyiz, çizgi eksik"]:["Haksız, boş parça daha çok","Haklı, dolu parça boş parçadan çok","Bilemeyiz, çizgi eksik"]),["Dolu ve boş parçaları karşılaştır.",`Dolu ${k}, boş ${n-k} parça.`],2*k>n?"Haklı":"Haksız"),`${n} parçanın ${k} tanesi: ${k}/${n}`)};

}catch(e){console.error("FIN3 parça 4_3.js",e)}
try{/* 4_4.js */
// 4 Mayıs finali · trafik üçgeni (A)
sahne2("m45trafik",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),X=120,Y=164,a=74;zemin(x,196,"#e6eef6","#98a2ad",170);x.fillStyle="#fff";x.strokeStyle="#e03131";x.lineWidth=13;x.lineJoin="round";x.beginPath();x.moveTo(X-a,Y);x.lineTo(X+a,Y);x.lineTo(X,Y-a*1.73);x.closePath();x.fill();x.stroke();ma1Oyun.CIZ.spr(x,"hr_person_walking_l",X,Y-44,52);etiket(x,"her kenar "+v.k+" cm",276,64,150,32,{px:18});if(g)isikKutu(x,X-a-6,Y-a*1.73-14,a*2+12,a*1.73+26,t,6)}});
F3.y5cat4=r=>{for(let i=0;i<6;i++)r();const k=Z.sec(r,[60,70,80,90]),c=3*k;return FN("A","m45trafik",{k},
  SK("Yaya geçidi levhasının üç kenarı da eş.","Bu levha hangi üçgene örnek?",bakariz(r,["eşkenar üçgen","ikizkenar üçgen","çeşitkenar üçgen"]),["Kaç kenarı birbirine eş?","Üç kenarı da aynı uzunlukta olan üçgeni düşün."],"eşkenar üçgen"),
  SK("Levhanın kenarına parlak şerit yapışacak.","Kaç santimetre şerit gerekir?",sayiSik2(r,c,2*k,[c+k,c-10,c+10]),["Şerit kaç kenarı dolaşıyor?",`${k} santimetreyi 3 kez topla.`],`${c} cm`),`3 × ${k} = ${c} cm`)};

}catch(e){console.error("FIN3 parça 4_4.js",e)}
try{/* 4_5.js */
// 5 Mayıs finali · kilim (B)
sahne2("m45kilim",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),u=22,X=48,Y=24;zemin(x,200,"#f7efe4");x.fillStyle="#b02a4a";x.fillRect(X-8,Y-8,12*u+16,7*u+16);for(let i=0;i<7;i++)for(let j=0;j<12;j++){const q=j<6?j:11-j,bos=j>5&&!S.coz[1];x.fillStyle=bos?"#fbe9ee":v.D[i][q]?"#ffd43b":"#b02a4a";x.fillRect(X+j*u+1,Y+i*u+1,u-2,u-2)}x.strokeStyle="#22314d";x.lineWidth=3.4;x.setLineDash([9,6]);x.beginPath();x.moveTo(X+6*u,Y-14);x.lineTo(X+6*u,Y+7*u+14);x.stroke();x.setLineDash([]);if(g)S.as?isikKutu(x,X-4,Y-4,6*u+4,7*u+8,t,4):isikKutu(x,X+6*u-12,Y-12,24,7*u+24,t,4)}});
F3.y9sim4=r=>{for(let i=0;i<6;i++)r();const n=Z.sec(r,[9,11,12,13]),D=Array.from({length:7},()=>Array(6).fill(0));let k=0;while(k<n){const i=Math.floor(r()*7),j=Math.floor(r()*6);if(!D[i][j]){D[i][j]=1;k++}}return FN("B","m45kilim",{D},
  SK("Nine kilimin sol yarısını dokudu. Kilim simetrik olacak.","Sağ yarıyı dokumak için neye bakmalı?",bakariz(r,["Her karenin çizgiye uzaklığına","Yalnız sarı karelerin sayısına","Sol yarının aynısını yana kaydırmaya"]),["Kilimi çizgiden katladığını düşün.","Yanan çizgi iki yarı için ayna gibidir."],"Çizgiye uzaklığa"),
  SK(`Sol yarıda ${n} sarı kare var.`,"Bütün kilimde kaç sarı kare olacak?",sayiSik2(r,2*n,n,[2*n-1,2*n+1,2*n+2]),["Sağ yarıda da aynı sayıda sarı kare olur.",`${n} sayısını iki katına çıkar.`],`${2*n} sarı kare`),`${n} + ${n} = ${2*n} sarı kare`)};

}catch(e){console.error("FIN3 parça 4_5.js",e)}
try{/* 4_6.js */
// 6 Mayıs finali · ekmek dilimleri (C)
sahne2("m45ekmek",{H:180,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,180,"#fff4e0","#b98148",146);for(let i=0;i<Math.ceil(v.k/v.n);i++)for(let j=0;j<v.n;j++){const X=26+i*108+j*88/v.n,w=88/v.n,d=i*v.n+j<v.k;x.fillStyle=d?"#e8a95a":"#fbeed8";x.strokeStyle="#8a5a2b";x.lineWidth=2;x.beginPath();x.roundRect(X,66,w,60,3);x.fill();x.stroke();if(g&&(!S.as||i<Math.floor(v.k/v.n))&&!j)isikKutu(x,X-4,60,96,72,t,6)}etiket(x,"her ekmek "+v.n+" eş dilim",180,28,226,32,{px:19})}});
F3.y7pid4=r=>{for(let i=0;i<6;i++)r();const [k,n]=Z.sec(r,[[7,3],[9,4],[11,4],[8,3],[5,2],[7,2]].filter(q=>q[0]/q[1]<=3)),t=Math.floor(k/n),d=k%n;return FN("C","m45ekmek",{k,n},
  SK("Kahvaltı için koyu renkli dilimler kesildi.","Kesilen dilimler kaç ekmek eder?",bakariz(r,[`${t} tam ${d}/${n}`,`${t+1} tam ${d}/${n}`,`${t} tam ${d}/${n+1}`]),["Bütünüyle koyu olan kaç ekmek var?","Son ekmekte kaç dilim koyu?"],`${t} tam ${d}/${n}`),
  SK("Can sonucu bileşik kesirle yazdı.","Hangisi doğru yazılmış?",bakariz(r,[`${k}/${n}`,`${n}/${k}`,`${t+d}/${n}`]),["Bütün koyu dilimleri say.",`Bir ekmek ${n} dilim. Paydada ${n} olmalı.`],`${k}/${n}`),`${t} tam ${d}/${n} = ${k}/${n}`)};

}catch(e){console.error("FIN3 parça 4_6.js",e)}
try{/* 4_7.js */
// 7 Mayıs finali · yumurta kolileri (A)
sahne2("m45koli",{H:186,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,186,"#fdf3e0","#b98148",152);ma1Oyun.CIZ.spr(x,"e_1f9fa",74,104,84);[0,1,2].forEach(i=>ma1Oyun.CIZ.spr(x,"hr_egg",54+i*20,82,28));etiket(x,v.N+" yumurta",74,34,128,32,{px:20});x.fillStyle="#c9a27a";x.strokeStyle="#7a4a1f";x.lineWidth=2.6;x.beginPath();x.roundRect(194,64,144,76,8);x.fill();x.stroke();for(let i=0;i<v.K;i++){x.fillStyle="#fff6e4";x.beginPath();x.ellipse(194+(i%(v.K/2)+.5)*144/(v.K/2),84+Math.floor(i/(v.K/2))*36,144/v.K-3,14,0,0,TAU);x.fill();x.stroke()}etiket(x,"koli "+v.K+" gözlü",266,34,140,32,{px:20});if(g){isikKutu(x,8,16,132,38,t);isikKutu(x,194,16,144,38,t)}}});
F3.y10tak4=r=>{for(let i=0;i<6;i++)r();const [N,K]=Z.sec(r,[[32,6],[40,6],[45,10],[37,10],[27,6],[53,10]]),b=Math.floor(N/K),k=N%K;return FN("A","m45koli",{N,K},
  SK("Bütün yumurtalar kolilere konacak.","Hangi bilgiler gerekli?",bakariz(r,["Yumurta sayısı ve kolinin göz sayısı","Yalnız yumurta sayısı","Kolinin rengi ve göz sayısı"]),["Paylaştırmak için hangi iki sayı gerekir?","Yanan iki tabelayı oku."],"İki sayı gerekli"),
  SK("Hiç yumurta açıkta kalmayacak.","En az kaç koli gerekir?",sayiSik2(r,b+1,b,[b+2,b-1,k]),[`${N} yumurtayı ${K} gözlü kolilere böl.`,`${b} koli dolar, ${k} yumurta artar. Onlar nereye?`],`${b+1} koli`),`${N} ÷ ${K} = ${b}, kalan ${k}: ${b+1} koli`)};

}catch(e){console.error("FIN3 parça 4_7.js",e)}
try{/* 4_8.js */
// 8 Mayıs finali · tatil planı (B)
sahne2("m45tatil",{H:180,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,180,"#dff1fb","#f0d9a8",120);ma1Oyun.CIZ.spr(x,"hr_beach_with_umbrella",60,104,84);etiket(x,"köyde "+v.a+" hafta",240,42,200,32,{px:20});etiket(x,"denizde "+v.b+" gün",240,96,200,32,{px:20});if(g){isikKutu(x,136,22,208,40,t);if(S.as)isikKutu(x,136,76,208,40,t)}}});
F3.y2tak4=r=>{for(let i=0;i<6;i++)r();const a=Z.sec(r,[2,3,4]),b=Z.sec(r,[5,6,8]),n=a*7+b;return FN("B","m45tatil",{a,b},
  SK("Aile önce köye, sonra denize gidecek.","Tatilin kaç gün süreceğini nasıl buluruz?",bakariz(r,["Haftaları güne çevirip toplarız",`${a} ile ${b} sayısını hemen toplarız`,"Günleri haftadan çıkarırız"]),["İki sürenin birimi aynı mı?","Yanan sürede birim hafta. Önce onu güne çevir."],"Haftayı güne çeviririz"),
  SK("Planı uygulayalım.","Tatil toplam kaç gün?",sayiSik2(r,n,a+b,[n-7,n+7,n+1]),[`${a} hafta kaç gündür?`,`${a} × 7 işlemine ${b} ekle.`],`${n} gün`),`${a} × 7 + ${b} = ${n} gün`)};

}catch(e){console.error("FIN3 parça 4_8.js",e)}
try{/* 4_9.js */
// 9 Mayıs finali · tren yolculuğu (C)
sahne2("m45tren",{H:186,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,186,"#dff1fb","#a8d488",120);x.strokeStyle="#7a5a3a";x.lineWidth=4;x.beginPath();x.moveTo(0,150);x.lineTo(360,150);x.stroke();for(let i=0;i<18;i++){x.fillStyle="#7a5a3a";x.fillRect(4+i*21,148,10,9)}ma1Oyun.CIZ.spr(x,"locomotive",56,122,62);ma1Oyun.CIZ.spr(x,"hr_railway_car",118,122,60);etiket(x,"kalkış "+v.b,96,36,150,32,{px:20});etiket(x,"varış "+v.e,272,36,150,32,{px:20});if(g){isikKutu(x,16,16,160,40,t);isikKutu(x,192,16,160,40,t)}}});
F3.y4prg4=r=>{for(let i=0;i<6;i++)r();const yz=m=>Math.floor(m/60)+"."+String(m%60).padStart(2,"0"),b=Z.sec(r,[9,10,11])*60+Z.sec(r,[40,45,50]),s=60+Z.sec(r,[25,30,35]),sr=m=>`${Math.floor(m/60)} saat ${m%60} dakika`;return FN("C","m45tren",{b:yz(b),e:yz(b+s)},
  SK("Trenin kalkış ve varış saati tabelada.","Yolculuk ne kadar sürer?",bakariz(r,[sr(s),sr(s+60),sr(s+10)]),["Kalkıştan sonraki saat başına kaç dakika var?","Saat başından sonra tam saatleri, sonra dakikaları say."],sr(s)),
  SK("Can sonucu kontrol ediyor.","Hangi yol sonucun doğru olduğunu gösterir?",bakariz(r,["Kalkışa süreyi ekleyip varışı bulmak","Varışa süreyi ekleyip kalkışı bulmak","Kalkış ile varışı toplamak"]),["Süreyi hangi saatin üstüne koyarız?",`${yz(b)} saatine ${sr(s)} ekleyip varışa bak.`],"Kalkış + süre = varış"),`${yz(b)} + ${sr(s)} = ${yz(b+s)}`)};

}catch(e){console.error("FIN3 parça 4_9.js",e)}
try{/* 4_10.js */
// 10 Mayıs finali · çikolata payları (A)
sahne2("m45cikpay",{H:196,kutu:S=>[0,1,2].map(i=>["c"+i,6,14+i*58,348,54]),ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,196,"#fdeee2");v.L.forEach((k,i)=>{const Y=20+i*58,W=250;Z.yazi(x,v.ad[i],44,Y+21,19,"#4a2410");for(let j=0;j<v.n;j++){const X=92+j*W/v.n;x.fillStyle=j<k?"#7b4425":"#f3dcc6";x.strokeStyle="#4a2410";x.lineWidth=1.8;x.beginPath();x.roundRect(X+1,Y,W/v.n-2,42,4);x.fill();x.stroke()}if(S.isar.includes("c"+i)||S.coz[0]&&i===v.d)isarCer(x,S,8,Y-6,342,54);if(g&&(S.as||1))isikKutu(x,90,Y-3,W*k/v.n+3,48,t,5)})}});
F3.y4fid4=r=>{for(let i=0;i<6;i++)r();const n=Z.sec(r,[6,8,9]),L=Z.karis(r,Z.karis(r,[1,2,3,4,5].filter(q=>q<n)).slice(0,3)),ad=["Ela","Can","Efe"],d=L.indexOf(Math.max(...L)),e=L.indexOf(Math.min(...L)),o=[0,1,2].find(i=>i!==d&&i!==e),s=[...L].sort((a,b)=>a-b).map(k=>`${k}/${n}`);return FN("A","m45cikpay",{L,n,ad,d},
  AN("Çikolatalar eş büyüklükte. Koyu parçalar yenmiş.","En çok yiyen kim? Satırına dokun.",["c"+d],[["c"+e],["c"+o]],["Her satırdaki koyu parçaları say.","Yanan parçaların uzunluğunu karşılaştır."],ad[d],{bir:1}),
  SK(`Her çikolata ${n} eş parça.`,"Yenen kısımlar küçükten büyüğe nasıl sıralanır?",bakariz(r,[s.join(", "),[s[2],s[1],s[0]].join(", "),[s[1],s[0],s[2]].join(", ")]),["Paydalar aynı. Hangi sayıya bakmalı?","Payı en küçük olandan başla."],s[0]+" en küçük"),`${s.join(" < ")}`)};

}catch(e){console.error("FIN3 parça 4_10.js",e)}
try{/* 4_11.js */
// 11 Mayıs finali · kitabın sayfaları (B)
sahne2("m45sayfa",{H:180,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),W=316;zemin(x,180,"#eef3fb","#b98148",150);ma1Oyun.CIZ.spr(x,"hr_open_book",58,46,70);etiket(x,"kitap "+v.n+" sayfa",232,42,190,32,{px:20});for(let i=0;i<v.q;i++){x.fillStyle=i<v.p?"#74c0fc":"#fff";x.strokeStyle="#22314d";x.lineWidth=2.4;x.beginPath();x.rect(22+i*W/v.q,92,W/v.q,42);x.fill();x.stroke()}if(g)isikKutu(x,19,88,S.as?W*v.p/v.q+6:W/v.q+6,50,t,5)}});
F3.y9pen4=r=>{for(let i=0;i<6;i++)r();const [p,q]=Z.sec(r,[[2,3],[3,4],[2,5],[3,5]]),b=Z.sec(r,[20,30,40]),n=q*b,c=p*b;return FN("B","m45sayfa",{n,p,q},
  SK(`Ela kitabın ${p}/${q} kadarını okudu.`,"Okuduğu sayfayı nasıl buluruz?",bakariz(r,[`${n} sayısını ${q} ile böler, ${p} ile çarparız`,`${n} sayısını ${p} ile böler, ${q} ile çarparız`,`${n} sayısından ${p} ile ${q} çıkarırız`]),[`Şerit ${q} eş parça. Bir parça kaç sayfa?`,"Önce yanan bir parçayı bul, sonra boyalı parçaları say."],`÷ ${q}, × ${p}`),
  SK("Planı uygulayalım.","Ela kaç sayfa okudu?",sayiSik2(r,c,b,[c+b,c+10,c-10].filter(z=>z!==b)),[`${n} ÷ ${q} kaç eder?`,`Bir parça ${b} sayfa. ${p} parça okundu.`],`${c} sayfa`),`${n} ÷ ${q} × ${p} = ${c} sayfa`)};

}catch(e){console.error("FIN3 parça 4_11.js",e)}
try{/* 4_12.js */
// 12 Mayıs finali · mutfak fayansı (C)
sahne2("m45fayans",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),u=Math.min(26,250/v.a),X=30,Y=26;zemin(x,196,"#eef4f7");for(let j=0;j<v.b;j++)for(let i=0;i<v.a;i++){x.fillStyle=(i+j)%2?"#a5d8ff":"#e7f5ff";x.strokeStyle="#4a7ea8";x.lineWidth=1.4;x.beginPath();x.rect(X+i*u,Y+j*u,u,u);x.fill();x.stroke()}x.fillStyle="#b98148";x.fillRect(282,146,70,9);ma1Oyun.CIZ.spr(x,"hr_teapot",316,120,60);if(g)S.as?isikKutu(x,X-4,Y-4,v.a*u+8,v.b*u+8,t,5):(isikKutu(x,X-3,Y-3,v.a*u+6,u+6,t,5),isikKutu(x,X-3,Y-3,u+6,v.b*u+6,t,5))}});
F3.alan4=r=>{for(let i=0;i<6;i++)r();const a=Z.sec(r,[7,8,9]),b=Z.sec(r,[4,5,6]),n=a*b;return FN("C","m45fayans",{a,b},
  SK("Mutfak duvarına kare fayanslar yapıştırıldı.","Duvarda kaç fayans var?",sayiSik2(r,n,2*(a+b),[n+a,n-b,n+b].filter(q=>q!==2*(a+b))),["Bir sırada kaç fayans var?","Yanan sıradaki ve sütundaki sayıları çarp."],`${n} fayans`),
  SK("Can: “Kenarları topladım, alan o eder.”","Can'a ne söylersin?",bakariz(r,["Kenarların toplamı çevredir, alan değildir","Haklı, ikisi aynı şey","Alanı bulmak için kenarları çıkar"]),["Alan, yüzeyi kaplayan karelerin sayısıdır.","Yanan yerin hepsi alan, dışındaki çizgi çevre."],"Alan ile çevre ayrı"),`${a} × ${b} = ${n} fayans`)};

}catch(e){console.error("FIN3 parça 4_12.js",e)}
try{/* 4_13.js */
// 13 Mayıs finali · masa örtüsü (A)
sahne2("m45ortu",{H:190,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,190,"#f8efe2");x.fillStyle="#ffc9d9";x.strokeStyle="#c2255c";x.lineWidth=4;x.beginPath();x.rect(54,44,170,96);x.fill();x.stroke();for(let i=0;i<5;i++)for(let j=0;j<3;j++){x.fillStyle="#fff";x.beginPath();x.arc(74+i*32,60+j*32,5,0,TAU);x.fill()}etiket(x,v.a+" cm",139,162,84,30,{px:20});etiket(x,"? cm",268,92,72,30,{px:20,renk:"#c2410c"});etiket(x,"dantel "+v.c+" cm",139,20,170,30,{px:19});if(g){isikKutu(x,52,3,174,34,t);if(S.as)isikKutu(x,95,145,88,34,t)}}});
F3.stad4=r=>{for(let i=0;i<6;i++)r();const a=Z.sec(r,[140,150,160,180]),b=Z.sec(r,[90,100,120]),c=2*(a+b);return FN("A","m45ortu",{a,c},
  SK(`Dikdörtgen örtünün dört yanına ${c} santimetre dantel dikildi.`,"Bu soruda verilen dantel uzunluğu neyi gösterir?",bakariz(r,["Örtünün çevresini","Örtünün alanını","Örtünün uzun kenarını"]),["Dantel örtünün neresine dikilir?","Dantel dört kenarı dolaşıyor."],"Çevresini"),
  SK(`Uzun kenar ${a} santimetre.`,"Kısa kenar kaç santimetre?",sayiSik2(r,b,c-a,[b+10,b-10,b+20]),[`Çevrenin yarısı ${a+b} santimetre.`,`${a+b} santimetreden uzun kenarı çıkar.`],`${b} cm`),`${a+b} − ${a} = ${b} cm`)};

}catch(e){console.error("FIN3 parça 4_13.js",e)}
try{/* 4_14.js */
// 14 Mayıs finali · harçlık birikimi (B)
sahne2("m45birik",{H:186,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,186,"#fff6df","#b98148",158);v.L.forEach((q,i)=>{const X=50+i*87;x.fillStyle="#fff";x.strokeStyle="#a98219";x.lineWidth=2.4;x.beginPath();x.roundRect(X-38,30,76,110,8);x.fill();x.stroke();Z.yazi(x,(i+1)+". hafta",X,48,17,"#6b5a1a");ma1Oyun.CIZ.spr(x,"hr_money_bag",X,82,44);Z.yazi(x,q+(q==="?"?"":" TL"),X,122,18,q==="?"?"#c2410c":"#22314d");if(g&&(S.as||i<2))isikKutu(x,X-41,27,82,116,t,8)})}});
F3.y8oru4=r=>{for(let i=0;i<6;i++)r();const a=Z.sec(r,[20,30,40]),k=Z.sec(r,[15,25,35]),n=a+3*k;return FN("B","m45birik",{L:[a,a+k,a+2*k,"?"]},
  SK("Efe her hafta kumbarasındaki parayı yazıyor.","Dördüncü haftayı bulmak için ne yapmalı?",bakariz(r,["İki haftanın farkını bulup eklemeli","Üç haftanın parasını toplamalı","İlk haftayı dörtle çarpmalı"]),["Para her hafta aynı miktarda artıyor.","Yanan iki haftanın farkı kaç?"],"Farkı bulup eklemeli"),
  SK("Kuralı uygula.","Dördüncü hafta kaç lira olur?",sayiSik2(r,n,a+2*k+10,[n+k,n-5,n+10]),["İkinci haftadan birinciyi çıkar.",`Her hafta ${k} lira artıyor. ${a+2*k} liraya ekle.`],`${n} TL`),`Kural: ${k} artıyor, ${n} TL`)};

}catch(e){console.error("FIN3 parça 4_14.js",e)}
try{/* 4_15.js */
// 15 Mayıs finali · boya kutusu (C)
sahne2("m45boya",{H:190,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),X=54,Y=36,w=84,h=126;zemin(x,190,"#eef3fb","#b98148",164);x.fillStyle="#fff";x.fillRect(X,Y,w,h);x.fillStyle="#4dabf7";x.fillRect(X,Y+h-h*v.a/v.n,w,h*v.a/v.n);for(let i=1;i<v.n;i++){x.strokeStyle="#1c5a8a";x.lineWidth=1.8;x.beginPath();x.moveTo(X,Y+h*i/v.n);x.lineTo(X+w,Y+h*i/v.n);x.stroke()}x.lineWidth=3.6;x.strokeRect(X,Y,w,h);x.strokeStyle="#495057";x.beginPath();x.arc(X+w/2,Y+2,34,Math.PI,0);x.stroke();etiket(x,`kutuda ${v.a}/${v.n}`,252,64,160,34,{px:20});etiket(x,`harcanan ${v.b}/${v.n}`,252,122,170,34,{px:20});if(g){isikKutu(x,170,44,164,42,t);isikKutu(x,164,102,176,42,t)}}});
F3.y1kes4=r=>{for(let i=0;i<6;i++)r();const [a,b,n]=Z.sec(r,[[7,3,8],[5,2,6],[7,4,9],[9,2,10],[8,3,9]]),k=a-b;return FN("C","m45boya",{a,b,n},
  SK(`Boya kutusunun ${a}/${n} kadarı dolu. ${b}/${n} kadarı harcandı.`,"Kutunun ne kadarı dolu kaldı?",bakariz(r,[`${k}/${n}`,`${a+b}/${n}`,`${k+1}/${n}`]),["Harcanınca boya azalır mı, çoğalır mı?","Paydalar aynı. Üstteki sayıları çıkar."],`${k}/${n}`),
  SK("Can sonucu kontrol ediyor.","Hangi işlem sonucu doğrular?",bakariz(r,[`${k}/${n} + ${b}/${n} = ${a}/${n}`,`${a}/${n} + ${b}/${n} = ${a+b}/${n}`,`${k}/${n} + ${a}/${n} = ${k+a}/${n}`]),["Harcananı geri koyarsak ilk miktar çıkmalı.","Kalan ile harcananı topla."],`${k}/${n} + ${b}/${n}`),`${a}/${n} − ${b}/${n} = ${k}/${n}`)};

}catch(e){console.error("FIN3 parça 4_15.js",e)}
try{/* 4_16.js */
// 16 Mayıs finali · uçak yolculuğu (A)
sahne2("m45ucak",{H:186,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,186,"#cfe8f9","#eaf6fd",150);ma1Oyun.CIZ.spr(x,"hr_cloud",44,142,46);ma1Oyun.CIZ.spr(x,"hr_cloud",316,136,42);if(!ma1Oyun.CIZ.spr(x,"mr_ucak",180,146,142,{yon:"w"})){x.save();x.translate(180,142);x.strokeStyle="#1c4b73";x.lineWidth=2.2;x.lineJoin="round";x.fillStyle="#4dabf7";x.beginPath();x.moveTo(-56,-6);x.lineTo(-68,-28);x.lineTo(-54,-28);x.lineTo(-36,-6);x.closePath();x.fill();x.stroke();x.fillStyle="#fff";x.beginPath();x.ellipse(0,0,62,13,0,0,TAU);x.fill();x.stroke();x.fillStyle="#4dabf7";x.beginPath();x.moveTo(8,3);x.lineTo(-30,26);x.lineTo(-16,27);x.lineTo(28,4);x.closePath();x.fill();x.stroke();x.fillStyle="#1c4b73";for(let i=0;i<6;i++){x.beginPath();x.arc(-26+i*12,-4,2.6,0,TAU);x.fill()}x.beginPath();x.arc(48,-4,4,0,TAU);x.fill();x.restore()}x.fillStyle="#fffdf5";x.strokeStyle="#1c4b73";x.lineWidth=2.6;x.beginPath();x.roundRect(40,16,280,96,10);x.fill();x.stroke();[["uçuş","kalkış","varış"],["İzmir",v.b,v.e],["Trabzon",v.b2,v.e2]].forEach((L,i)=>L.forEach((s,k)=>Z.yazi(x,s,86+k*92,34+i*30,i?20:17.4,i?"#22314d":"#1c4b73")));if(g)S.as?isikKutu(x,134,50,180,28,t,6):isikKutu(x,44,50,272,28,t,6)}});
F3.y6tar4=r=>{for(let i=0;i<6;i++)r();const yz=m=>Math.floor(m/60)+"."+String(m%60).padStart(2,"0"),b=Z.sec(r,[9,10,14])*60+Z.sec(r,[15,20,30]),s=Z.sec(r,[70,75,80]),b2=b+45,s2=s+25,sr=m=>`${Math.floor(m/60)} saat ${m%60} dakika`;return FN("A","m45ucak",{b:yz(b),e:yz(b+s),b2:yz(b2),e2:yz(b2+s2)},
  SK("Dedesi İzmir'e uçacak. Torunu uçuş süresini merak ediyor.","Hangi satır ve hangi bilgiler gerekli?",bakariz(r,["İzmir satırındaki kalkış ve varış","Trabzon satırındaki kalkış ve varış","İki uçuşun yalnız kalkışları"]),["Dede nereye uçuyor?","Yanan satırdaki iki saati oku."],"İzmir satırı"),
  SK("Kalkıştan varışa kadar say.","İzmir uçuşu ne kadar sürer?",bakariz(r,[sr(s),sr(s2),sr(s+10===s2?s+20:s+10)]),["Önce bir sonraki saat başına kadar say.","Varış saatine kadar kalan dakikaları ekle."],sr(s)),`${yz(b)} – ${yz(b+s)}: ${sr(s)}`)};

}catch(e){console.error("FIN3 parça 4_16.js",e)}
try{/* 4_17.js */
// 17 Mayıs finali · okuma grafiği (B)
sahne2("m45okuma",{H:206,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),Y=n=>168-n/50*140,R=["#ffa94d","#4263eb"];zemin(x,206,"#f4f1fb");for(let n=0;n<=50;n+=10){x.strokeStyle=n?"#d6cfe8":"#22314d";x.lineWidth=n?1.2:3;x.beginPath();x.moveTo(44,Y(n));x.lineTo(270,Y(n));x.stroke();Z.yazi(x,n,26,Y(n),17,"#22314d")}v.L.forEach((q,i)=>{const X=66+i*46+Math.floor(i/2)*16;x.fillStyle=R[i%2];x.strokeStyle="#22314d";x.lineWidth=1.8;x.beginPath();x.rect(X,Y(q),40,168-Y(q));x.fill();x.stroke();if(g&&(S.as||i%2===0))isikKutu(x,X-2,Y(q)-2,44,172-Y(q),t,4)});Z.yazi(x,"Mart",109,188,18,"#22314d");Z.yazi(x,"Nisan",217,188,18,"#22314d");["Ela","Can"].forEach((s,i)=>{x.fillStyle=R[i];x.fillRect(288,60+i*34,18,18);Z.yazi(x,s,330,70+i*34,18,"#22314d")})}});
F3.y11sut4=r=>{for(let i=0;i<6;i++)r();const s=Z.karis(r,[10,20,30,40,50]),L=[s[0],s[1],s[2],s[3]],e=L[0]+L[2],c=L[1]+L[3];if(e===c)L[3]=s[4];const E=L[0]+L[2],C=L[1]+L[3],f=Math.abs(E-C),a=E>C?"Ela":"Can";return FN("B","m45okuma",{L},
  SK("Ela ile Can iki ayda okudukları sayfaları grafiğe işledi.","Kimin daha çok okuduğunu nasıl buluruz?",bakariz(r,["Her çocuğun iki ayını ayrı ayrı toplarız","Yalnız en uzun sütuna bakarız","Mart ayındaki iki sütunu toplarız"]),["Her çocuğun rengi farklı.","Aynı renkli iki sütunu birlikte düşün."],"Aynı renkleri toplarız"),
  SK("Planı uygulayalım.",`${a} kaç sayfa fazla okudu?`,sayiSik2(r,f,f+10,[f+20,f-10,f+5].filter(q=>q>0)),["Turuncu sütunları, sonra mavi sütunları topla.",`Ela ${E}, Can ${C} sayfa.`],`${f} sayfa`),`${Math.max(E,C)} − ${Math.min(E,C)} = ${f} sayfa`)};

}catch(e){console.error("FIN3 parça 4_17.js",e)}
try{/* 4_18.js */
// 18 Mayıs finali · havuz kenarı (C)
sahne2("m45havuz",{H:196,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),X=60,Y=36,w=190,h=108;zemin(x,196,"#e9dcc2");x.fillStyle="#4dabf7";x.strokeStyle="#fff";x.lineWidth=7;x.beginPath();x.rect(X,Y,w,h);x.fill();x.stroke();x.strokeStyle="rgba(255,255,255,.6)";x.lineWidth=2;for(let i=1;i<4;i++){x.beginPath();x.moveTo(X+8,Y+i*27);x.lineTo(X+w-8,Y+i*27);x.stroke()}etiket(x,v.a+" m",155,170,80,30,{px:20});etiket(x,v.b+" m",294,90,76,30,{px:20});ma1Oyun.CIZ.spr(x,"hr_person_swimming",150,88,54);if(g)isikKutu(x,X-6,Y-6,w+12,h+12,t,6)}});
F3.cevre4=r=>{for(let i=0;i<6;i++)r();const [a,b]=Z.sec(r,[[25,10],[20,12],[25,15],[18,12]]),c=2*(a+b);return FN("C","m45havuz",{a,b},
  SK("Havuzun kenarına korkuluk yapılacak.","Kaç metre korkuluk gerekir?",sayiSik2(r,c,a+b,[c+10,c-10,c+2]),["Korkuluk kaç kenardan geçer?","Bir uzun, bir kısa kenarı topla, iki katını al."],`${c} m`),
  SK("Sonucu başka yoldan kontrol edelim.","Hangi işlem aynı sonucu verir?",bakariz(r,[`${a} + ${b} + ${a} + ${b}`,`${a} + ${b} + ${b}`,`${a} × ${b}`]),["Havuzun çevresini köşeden köşeye dolaş.","Karşılıklı kenarlar eş. Dört kenar var."],`Dört kenarın toplamı`),`2 × ${a+b} = ${c} m`)};

}catch(e){console.error("FIN3 parça 4_18.js",e)}
try{/* 4_19.js */
// 19 Mayıs finali · tören duvarı (A)
sahne2("m45toren",{H:186,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),W=320,w=W/v.n;zemin(x,186,"#dff1fb","#b8bfc8",150);for(let i=0;i<v.n;i++){x.fillStyle=i<v.a?"#ffa94d":i<v.a+v.b?"#69db7c":"#fff";x.strokeStyle="#5a4a3a";x.lineWidth=2;x.beginPath();x.rect(20+i*w,62,w,82);x.fill();x.stroke()}etiket(x,"turuncu: Ela   yeşil: Can",180,30,262,30,{px:18});if(g){isikKutu(x,17,58,w*v.a+5,90,t,5);if(S.as)isikKutu(x,20+w*v.a-1,58,w*v.b+4,90,t,5)}}});
F3.y5duv4=r=>{for(let i=0;i<6;i++)r();const [a,b,n]=Z.sec(r,[[3,2,8],[4,2,9],[2,5,10],[3,4,10],[4,3,9]]),k=n-a-b;return FN("A","m45toren",{a,b,n},
  SK("Ela ile Can 19 Mayıs için okul duvarını boyuyor.",`Ela duvarın kaçta kaçını boyadı?`,bakariz(r,[`${a}/${n}`,`${a}/${n-a}`,`${b}/${n}`]),["Duvar kaç eş parçaya bölünmüş?","Turuncu parçaları say, bütün parçaların üstüne yaz."],`${a}/${n}`),
  SK("İkisinin boyadığı yeri birleştir.","Duvarın ne kadarı boyasız kaldı?",bakariz(r,[`${k}/${n}`,`${a+b}/${n}`,`${k+1}/${n}`]),[`İkisi birlikte ${a+b} parça boyadı.`,`${n} parçadan ${a+b} parçayı çıkar.`],`${k}/${n}`),`1 − ${a+b}/${n} = ${k}/${n}`)};

}catch(e){console.error("FIN3 parça 4_19.js",e)}
try{/* 4_20.js */
// 20 Mayıs finali · tören sırası (B)
sahne2("m45sira",{H:200,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,200,"#dff1fb","#a8d488",58);for(let i=0;i<v.k;i++){const Y=72+i*27;for(let j=0;j<8;j++)ma1Oyun.CIZ.spr(x,"hr_person_standing_l",40+j*28,Y,25);x.fillStyle="#22314d";for(let q=0;q<3;q++){x.beginPath();x.arc(258+q*9,Y+4,2.6,0,7);x.fill()}Z.yazi(x,"?",302,Y,22,"#c2410c")}etiket(x,v.N+" öğrenci, "+v.k+" eşit sıra",180,28,270,32,{px:20});if(g)isikKutu(x,S.as?22:42,S.as?56:8,S.as?316:276,S.as?27*v.k+6:40,t)}});
F3.y3sim4=r=>{for(let i=0;i<6;i++)r();const [N,k]=Z.sec(r,[[96,3],[56,4],[70,5],[64,4],[81,3]]),b=N/k;return FN("B","m45sira",{N,k},
  SK("Törende öğrenciler eşit sıralara dizilecek.","Bir sıradaki öğrenci sayısını nasıl buluruz?",bakariz(r,[`${N} sayısını ${k} ile böleriz`,`${N} ile ${k} sayısını çarparız`,`${N} sayısından ${k} çıkarırız`]),["Eşit paylaştırma hangi işlem?","Yanan bilgide bütün öğrenciler ve sıra sayısı var."],`${N} ÷ ${k}`),
  SK("Planı uygulayalım.","Bir sırada kaç öğrenci olur?",sayiSik2(r,b,N-k,[b+1,b-1,b+10,b-2]),["Önce onlukları, sonra kalanı böl.",`${k} × 10 = ${k*10}. Geriye ${N-k*10} kalır.`],`${b} öğrenci`),`${N} ÷ ${k} = ${b}`)};

}catch(e){console.error("FIN3 parça 4_20.js",e)}
try{/* 4_21.js */
// 21 Mayıs finali · sinema koltuğu (C)
sahne2("m45sinema",{H:190,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S),O=[150,140],A_=S.as?v.n:v.a,a=A_*Math.PI/180;zemin(x,190,"#efe7f7","#8a6fa8",166);x.lineCap="round";x.strokeStyle="#c2255c";x.lineWidth=22;x.beginPath();x.moveTo(O[0]+96,O[1]);x.lineTo(...O);x.lineTo(O[0]+Math.cos(a)*100,O[1]-Math.sin(a)*100);x.stroke();x.fillStyle="#495057";x.fillRect(168,150,10,18);x.fillRect(226,150,10,18);x.fillStyle="rgba(255,212,59,.55)";x.beginPath();x.moveTo(...O);x.arc(O[0],O[1],46,-a,0);x.closePath();x.fill();etiket(x,A_+" derece",250,60,132,32,{px:20});if(g)isikKutu(x,98,86,104,62,t)}});
F3.y12ilt4=r=>{for(let i=0;i<6;i++)r();const a=Z.sec(r,[100,105,110]),b=Z.sec(r,[20,25,30]),n=a+b;return FN("C","m45sinema",{a,n},
  SK(`Koltuğun sırtı ${a} derece açık. Efe onu ${b} derece daha yatırdı.`,"Açı kaç derece oldu?",sayiSik2(r,n,a-b,[n+10,n-10,n+5]),["Koltuk yatınca açı büyür mü, küçülür mü?",`${a} dereceye ${b} derece ekle.`],`${n} derece`),
  SK("Efe sonucu kontrol ediyor.","Yeni açı hangi tür?",bakariz(r,["geniş açı","dar açı","dik açı"]),["90 dereceyle karşılaştır.",`${n} derece, 90 ile 180 arasında.`],"geniş açı"),`${a} + ${b} = ${n} derece`)};

}catch(e){console.error("FIN3 parça 4_21.js",e)}
try{/* 4_22.js */
// 22 Mayıs finali · kurdele (A)
sahne2("m45kurd",{H:176,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,176,"#fdf0f6");x.fillStyle="#e64980";x.strokeStyle="#7a2e4d";x.lineWidth=2.4;x.beginPath();x.rect(24,84,312,34);x.fill();x.stroke();x.fillStyle="rgba(255,255,255,.35)";x.fillRect(24,92,312,7);etiket(x,"kurdele "+v.m+" m",110,42,150,32,{px:20});etiket(x,"bir fiyonk "+v.f+" cm",262,146,180,32,{px:19});{const i=1;x.strokeStyle="#fff";x.lineWidth=2;x.setLineDash([5,4]);x.beginPath();x.moveTo(24+312*v.f/v.m/100,84);x.lineTo(24+312*v.f/v.m/100,118);x.stroke();x.setLineDash([])}if(g){isikKutu(x,33,24,154,38,t);isikKutu(x,170,128,184,38,t)}}});
F3.uzunluk4=r=>{for(let i=0;i<6;i++)r();const [m,f]=Z.sec(r,[[2,40],[3,50],[2,25],[4,80],[3,60]]),n=m*100/f;return FN("A","m45kurd",{m,f},
  SK("Kurdeleden eş fiyonklar kesilecek.","Hesaba başlamadan önce neyi fark etmeli?",bakariz(r,["İki ölçünün birimi farklı","Kurdelenin rengi pembe","Fiyonklar kurdeleden uzun"]),["Bir ölçü metre, öbürü ne?","Yanan iki etiketin birimlerini oku."],"Birimler farklı"),
  SK("Metreyi santimetreye çevir.","Kaç fiyonk çıkar?",sayiSik2(r,n,m*10,[n+1,n-1,n+2]),[`${m} metre ${m*100} santimetre.`,`${m*100} içinde kaç tane ${f} var?`],`${n} fiyonk`),`${m*100} ÷ ${f} = ${n} fiyonk`)};

}catch(e){console.error("FIN3 parça 4_22.js",e)}
try{/* 4_23.js */
// 23 Mayıs finali · kitap kolileri (B)
sahne2("m45kitkol",{H:180,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,180,"#eef3fb","#b98148",146);{const kl=v.a>15?9:8,sr=Math.ceil(v.a/kl);for(let i=0;i<v.a;i++)ma1Oyun.CIZ.spr(x,"hr_package",26+(i%kl)*27,(sr>2?84:98)+Math.floor(i/kl)*29,27)}ma1Oyun.CIZ.spr(x,"hr_books",310,112,62);etiket(x,v.a+" koli",92,46,116,34,{px:21});etiket(x,"her kolide "+v.b+" kitap",250,46,190,34,{px:19});if(g){isikKutu(x,33,26,118,42,t);isikKutu(x,153,26,194,42,t)}}});
F3.y2sin4=r=>{for(let i=0;i<6;i++)r();const [a,b]=Z.sec(r,[[15,12],[25,14],[22,13],[18,15],[24,12]]),n=a*b,o=Math.floor(b/10)*10,k=b%10;return FN("B","m45kitkol",{a,b},
  SK("Okula kitap kolileri geldi.","Bütün kitapları nasıl kolayca hesaplarız?",bakariz(r,[`${a} × ${o} ile ${a} × ${k} toplanır`,`${a} × ${o} ile ${k} toplanır`,`${a} ile ${b} toplanır`]),[`${b} sayısını onluk ve birliğe ayır.`,`Her koliden önce ${o}, sonra ${k} kitap aldığını düşün.`],`${a} × ${o} + ${a} × ${k}`),
  SK("Planı uygulayalım.","Okula kaç kitap geldi?",sayiSik2(r,n,a*o+k,[n+a,n-a,n+10]),[`${a} × ${o} = ${a*o}.`,`Üstüne ${a} × ${k} = ${a*k} ekle.`],`${n} kitap`),`${a*o} + ${a*k} = ${n} kitap`)};

}catch(e){console.error("FIN3 parça 4_23.js",e)}
try{/* 4_24.js */
// 24 Mayıs finali · ilçe nüfusu (C)
sahne2("m45ilce",{H:180,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,180,"#dff1fb","#a8d488",132);[60,180,300].forEach((X,i)=>ma1Oyun.CIZ.spr(x,["hr_house","hr_school","hr_house_with_garden"][i],X,112,64));x.fillStyle="#1864ab";x.strokeStyle="#0b3a66";x.lineWidth=3;x.beginPath();x.roundRect(70,14,220,56,8);x.fill();x.stroke();Z.yazi(x,"İLÇE NÜFUSU",180,30,17,"#d0ebff");Z.yazi(x,v.s,180,53,26,"#fff");if(g)isikKutu(x,S.as?66:110,S.as?10:38,S.as?228:140,S.as?64:32,t)}});
F3.y10yuv4=r=>{for(let i=0;i<6;i++)r();const b=(12+Math.floor(r()*70))*1000,ek=r()<.5?100*(5+Math.floor(r()*4))+20+Math.floor(r()*60):100*(1+Math.floor(r()*4))+20+Math.floor(r()*60),n=b+ek,s=q=>String(q).replace(/\B(?=(\d{3})+$)/g," "),y=ek>=500?b+1000:b,z=ek>=500?b:b+1000;return FN("C","m45ilce",{s:s(n)},
  SK("İlçenin girişinde nüfus yazıyor.","Nüfus en yakın binliğe yuvarlanınca kaç olur?",bakariz(r,[s(y),s(z),s(Math.floor((n+50)/100)*100)]),["Binler basamağının sağındaki rakama bak.","O rakam 5 ya da büyükse binlik bir artar."],s(y)),
  SK("Can yuvarlamayı kontrol ediyor.",`Nüfus ${s(y)} sayısına neden daha yakın?`,bakariz(r,[`Son üç rakam ${ek>=500?"500 ya da daha çok":"500'den az"}`,"Son rakam çift olduğu için","Sayı beş basamaklı olduğu için"]),["İki binliğin tam ortası neresi?",`Son üç rakam ${ek}. Ortadaki 500 ile karşılaştır.`],`${ek} ile 500 karşılaştırılır`),`${s(n)} → ${s(y)}`)};

}catch(e){console.error("FIN3 parça 4_24.js",e)}
try{/* 4_25.js */
// 25 Mayıs finali · doğa yürüyüşü (A)
sahne2("m45yuruyus",{H:180,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,180,"#dff1fb","#9fd081",112);x.strokeStyle="#c9a66b";x.lineWidth=12;x.lineCap="round";x.beginPath();x.moveTo(24,150);x.quadraticCurveTo(180,96,336,150);x.stroke();ma1Oyun.CIZ.spr(x,"hr_person_walking_l",150,104,50);ma1Oyun.CIZ.spr(x,"hr_tent",326,122,54);ma1Oyun.CIZ.spr(x,"hr_deciduous_tree",40,110,58);etiket(x,"bütün yol "+v.k+" km",96,30,166,32,{px:20});etiket(x,"yürünen "+v.y+" m",266,30,164,32,{px:19});if(g){isikKutu(x,10,11,172,38,t);isikKutu(x,182,11,168,38,t)}}});
F3.mesafe=r=>{for(let i=0;i<6;i++)r();const [k,y]=Z.sec(r,[[3,1800],[4,2300],[2,1250],[3,1650]]),n=k*1000-y,s=v=>`${Math.floor(v/1000)?Math.floor(v/1000)+" km ":""}${v%1000} m`;return FN("A","m45yuruyus",{k,y},
  SK("Aile çadıra yürüyor. Çadıra ne kadar yol kaldı?","Bu soruda aranan ne?",bakariz(r,["Çadıra kalan yol","Bütün yol","Yürüyüş kaç dakika sürer"]),["Bütün yol ve yürünen yol tabelada.","İkisi arasındaki fark neyi gösterir?"],"Kalan yol"),
  SK("Kilometreyi metreye çevir.","Çadıra ne kadar yol kaldı?",bakariz(r,[s(n),s(n+1000),s(n+100)]),[`${k} kilometre ${k*1000} metre.`,`${k*1000} metreden ${y} metre çıkar.`],s(n)),`${k*1000} − ${y} = ${n} m`)};

}catch(e){console.error("FIN3 parça 4_25.js",e)}
try{/* 4_26.js */
// 26 Mayıs finali · bozuk para (B)
sahne2("m45bozuk",{H:180,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,180,"#eaf6ef","#b98148",146);for(let i=0;i<v.g;i++)ma1Oyun.CIZ.para(x,v.b,180+(i-(v.g-1)/2)*(300/v.g),58+(i%2)*6,Math.min(92,300/v.g-6));etiket(x,v.g+" tane "+v.b+" TL",180,124,200,32,{px:20});if(g)isikKutu(x,S.as?76:14,S.as?104:22,S.as?208:332,S.as?40:76,t)}});
F3.y12bin4=r=>{for(let i=0;i<6;i++)r();const b=Z.sec(r,[10,100]),g=b===100?Z.sec(r,[3,4]):Z.sec(r,[4,5]),k=10,n=g*b,c=n/k;return FN("B","m45bozuk",{g,b},
  SK(`Kasadaki ${g} tane ${b} lira, 10 kişiye eşit paylaştırılacak.`,"Hangi iki adım gerekli?",bakariz(r,[`${b} ile çarp, sonra 10'a böl`,`${b} ile çarp, sonra 10 ile çarp`,`${b} sayısına böl, sonra 10 ekle`]),["Önce kasadaki bütün parayı bul.","Eşit paylaşmak hangi işlem?"],"Çarp, sonra böl"),
  SK("Planı uygulayalım.","Bir kişiye kaç lira düşer?",sayiSik2(r,c,n,[c+10,c+1,c*2]),[`${g} × ${b} = ${n} lira.`,"10'a bölerken sondan bir sıfır gider."],`${c} TL`),`${g} × ${b} ÷ 10 = ${c} TL`)};

}catch(e){console.error("FIN3 parça 4_26.js",e)}
try{/* 4_27.js */
// 27 Mayıs finali · meyve suyu (C)
sahne2("m45msuyu",{H:186,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,186,"#fff4e0","#b98148",152);ma1Oyun.CIZ.spr(x,"hr_beverage_box",62,106,92);etiket(x,"kutu "+v.k+" L",62,30,110,30,{px:20});for(let i=0;i<4;i++)ma1Oyun.CIZ.spr(x,"hr_cup_with_straw",160+i*54,112,58);etiket(x,"bir bardak "+v.b+" mL",240,44,196,32,{px:19});if(g){isikKutu(x,4,12,116,36,t);isikKutu(x,139,25,202,38,t)}}});
F3.y6dep4=r=>{for(let i=0;i<6;i++)r();const [k,b]=Z.sec(r,[[1,200],[1,250],[2,250],[2,200]]),n=k*1000/b;return FN("C","m45msuyu",{k,b},
  SK("Misafirlere meyve suyu konacak.","Bir kutudan kaç bardak dolar?",sayiSik2(r,n,k*10===n?n+5:k*10,[n+1,n-1,n+2]),[`${k} litre kaç mililitre?`,`${k*1000} içinde kaç tane ${b} var?`],`${n} bardak`),
  SK("Ela sonucu kontrol ediyor.","Hangi işlem doğru kontrol?",bakariz(r,[`${n} × ${b} = ${k*1000}`,`${n} + ${b} = ${n+b}`,`${k*1000} − ${b} = ${k*1000-b}`]),["Bütün bardakları kutuya geri boşalttığını düşün.","Bardak sayısı ile bir bardağın ölçüsünü çarp."],`${n} × ${b} = ${k*1000} mL`),`${k*1000} ÷ ${b} = ${n} bardak`)};

}catch(e){console.error("FIN3 parça 4_27.js",e)}
try{/* 4_28.js */
// 28 Mayıs finali · okul çantası (A)
sahne2("m45okcanta",{H:186,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,186,"#eef6e4","#b98148",152);ma1Oyun.CIZ.spr(x,"hr_backpack",56,104,88);etiket(x,"boş çanta "+v.a+" g",90,30,164,30,{px:18.5});[["hr_books",v.b+" kg"],["hr_beverage_box",v.c+" g"]].forEach((q,i)=>{ma1Oyun.CIZ.spr(x,q[0],190+i*106,78,58);etiket(x,q[1],190+i*106,134,88,30,{px:20})});if(g){isikKutu(x,6,12,168,36,t);[0,1].forEach(i=>isikKutu(x,143+i*106,116,94,36,t))}}});
F3.y8kar4=r=>{for(let i=0;i<6;i++)r();const [a,b,c]=Z.sec(r,[[600,2,500],[700,2,400],[800,1,350],[650,2,450]]),s=a+c,n=b*1000+s,y=v=>`${Math.floor(v/1000)} kg ${v%1000} g`;return FN("A","m45okcanta",{a,b,c},
  SK("Efe çantasına kitaplarını ve meyve suyunu koydu.","Dolu çantanın kütlesi için hangi bilgiler gerekli?",bakariz(r,["Çanta, kitaplar ve kutunun kütlesi","Yalnız kitapların kütlesi","Çantanın kütlesi ve rengi"]),["Dolu çantada neler var?","Yanan üç etiketin hepsi toplanacak."],"Üç kütle gerekli"),
  SK("Birimleri ayırarak topla.","Dolu çanta ne kadar gelir?",bakariz(r,s%1000?[y(n),y(n-1000),y(n+100)]:[`${n/1000} kg`,y(n+100),y(n-900)]),[`Gramları topla: ${a} + ${c} = ${s}.`,"1000 gram olursa 1 kilogram ekle."],s%1000?y(n):`${n/1000} kg`),`${b*1000} + ${a} + ${c} = ${n} g`)};

}catch(e){console.error("FIN3 parça 4_28.js",e)}
try{/* 4_29.js */
// 29 Mayıs finali · müze ziyareti (B)
sahne2("m45muze",{H:186,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,186,"#f1ece0","#c9b38a",156);ma1Oyun.CIZ.spr(x,"e_1f3db",60,104,92);etiket(x,"nisan "+v.a,232,46,200,34,{px:21});etiket(x,"mayıs "+v.b,232,104,200,34,{px:21});if(g){isikKutu(x,128,26,208,42,t);isikKutu(x,128,84,208,42,t)}}});
F3.y2sey4=r=>{for(let i=0;i<6;i++)r();const s=q=>q<10000?String(q):String(q).replace(/\B(?=(\d{3})+$)/g," "),a=(11+Math.floor(r()*8))*1000+350+Math.floor(r()*40)*10,f=(2+Math.floor(r()*4))*1000+780+Math.floor(r()*12)*10,b=a+f;return FN("B","m45muze",{a:s(a),b:s(b)},
  SK("Müze iki ayın ziyaretçilerini yazmış.","Mayıs ayında ne kadar artış olduğunu nasıl buluruz?",bakariz(r,["Mayıstan nisanı çıkarırız","İki ayı toplarız","Nisanı ikiye böleriz"]),["Artış, iki sayı arasındaki farktır.","Hangi ay daha kalabalık? Yanan sayıları karşılaştır."],"Mayıs − nisan"),
  SK("Planı uygulayalım.","Mayısta kaç ziyaretçi fazla geldi?",bakariz(r,[s(f),s(f+1000),s(f-100)]),["Birlikten başlayarak basamak basamak çıkar.","Yetmeyen basamakta soldan bir tane boz."],s(f)),`${s(b)} − ${s(a)} = ${s(f)}`)};

}catch(e){console.error("FIN3 parça 4_29.js",e)}
try{/* 4_30.js */
// 30 Mayıs finali · kütüphane rafı (C)
sahne2("m45raf",{H:190,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,190,"#f4ecdf","#b98148",164);ma1Oyun.CIZ.spr(x,"hr_books",56,104,88);[["sabah rafta",v.a],["ödünç alınan",v.b],["geri gelen",v.c]].forEach((q,i)=>{etiket(x,q[0],186,34+i*50,142,34,{px:18.5});etiket(x,q[1],306,34+i*50,76,34,{px:21});if(g)isikKutu(x,112,14+i*50,236,40,t)})}});
F3.y3hat4=r=>{for(let i=0;i<6;i++)r();const ri=(a,b)=>a+Math.floor(r()*(b-a+1)),a=ri(24,38)*10+ri(1,8),b=ri(85,130),c=ri(32,64),n=a-b+c;return FN("C","m45raf",{a,b,c},
  SK("Kütüphanede gün boyunca kitaplar gidip geldi.","Akşam rafta kaç kitap var?",sayiSik2(r,n,a-b-c,[n+10,n-10,n+2]),["Ödünç alınınca raf azalır, geri gelince artar.",`Önce ${a} − ${b}, sonra + ${c}.`],`${n} kitap`),
  SK("Can sonucu akşamdan sabaha doğru kontrol ediyor.","Hangi işlem doğru kontrol?",bakariz(r,[`${n} − ${c} + ${b} = ${a}`,`${n} + ${c} + ${b} = ${n+c+b}`,`${n} − ${c} − ${b} = ${n-c-b}`]),["Geriye giderken eklenen çıkar, çıkan eklenir.","Sonunda sabahki sayıya varmalısın."],`Sabaha dönünce ${a}`),`${a} − ${b} + ${c} = ${n} kitap`)};

}catch(e){console.error("FIN3 parça 4_30.js",e)}
try{/* 4_31.js */
// 31 Mayıs finali · kitap fuarı (A)
sahne2("m45fuar",{H:180,kutu:()=>[],ciz(x,S){const v=S.v,t=S.t,g=yard2(S);zemin(x,180,"#fff1dc","#b98148",146);ma1Oyun.CIZ.spr(x,"hr_books",50,112,62);ma1Oyun.CIZ.spr(x,"hr_open_book",310,116,58);x.fillStyle="#22314d";x.beginPath();x.roundRect(66,20,228,70,10);x.fill();Z.yazi(x,"fuara gelenler",180,38,17.6,"#cfe0ff");Z.yazi(x,v.s,180,68,30,"#ffd43b");if(g)isikKutu(x,S.as?62:110,S.as?16:50,S.as?236:68,S.as?78:36,t)}});
F3.y11bol4=r=>{for(let i=0;i<6;i++)r();const K=Z.karis(r,[1,2,3,4,5,6,7,8,9]),bin=K[0]*100+K[1]*10+K[2],bir=K[3]*100+K[4]*10+K[5],n=bin*1000+bir;return FN("A","m45fuar",{s:`${bin} ${bir}`},
  SK("Yıl boyunca kitap fuarına gelenler panoda.","Binler bölüğündeki sayı hangisi?",sayiSik2(r,bin,bir,[K[2],K[0]*10+K[1],bin+10]),["Panodaki sayı boşlukla iki bölüğe ayrılmış.","Soldaki üç basamak hangi bölük?"],`${bin}`),
  SK("Fuara 1000 kişi daha geldi.","Panoda ne yazmalı?",bakariz(r,[`${bin+1} ${bir}`,bir<900?`${bin} ${bir+100}`:`${bin} ${bir-100}`,`${bin+10} ${bir}`]),["1000 kişi hangi bölüğü değiştirir?","Binler bölüğü bir artar, birler bölüğü aynı kalır."],`${bin+1} ${bir}`),`${bin} ${bir} + 1000 = ${bin+1} ${bir}`)};

}catch(e){console.error("FIN3 parça 4_31.js",e)}
// kanca: yalnız Mart günleri ve üreteci olan oyunlar; tür final2/tur.json'dan
const finUret=(g,ds,id)=>{window.__fy=+String(ds).slice(0,4)||0;let u=F3[id](Z.rng(ds+"|"+g+"|"+id+"|fin3"),+g);
  // Nisan'dan sonra: final o günün bir turunu yinelemesin
  if(((window.__ayi||{})[id]||3)>3&&u&&window.ma1Oyun&&ma1Oyun.OYUN[id]&&ma1Oyun.ayniCevap){try{const T=ma1Oyun.turlar(String(ds),id),pn=v=>T.reduce((n,f)=>{const q=ma1Oyun.ayniCevap(f.ansTxt,v.ozet);return n+(q>1?5:q)},0);let en=pn(u);for(let k=1;en&&k<14;k++){const v=F3[id](Z.rng(ds+"|"+g+"|"+id+"|fin3|"+k),+g),n=pn(v);if(n<en){u=v;en=n}}}catch(e){}}return u};
window.__mf3=(g,ds,id)=>F3[id]?finUret(g,ds,id):null;
if(typeof dailyFacts2==="function"){const _d=dailyFacts2;dailyFacts2=function(g,ds,id){const out=_d.apply(this,arguments);try{if(+String(ds).slice(5,7)!==((window.__ayi||{})[id]||3)||!F3[id]||!Array.isArray(out)||out.length<5)return out;const u=finUret(g,ds,id);if(!u||!SAHNE[u.kalip])return out;
  out[4]={q:u.baglam+" "+u.asama[0].soru,a:"zb2fin-0",t:"Sözel problem",lvl:"F",fin:true,hint:u.asama[0].yardim[0],ansTxt:u.ozet,_zb2fin:u,celebMs:2600}}catch(e){console.error("FIN3 kanca",e)}return out}}
}catch(e){console.error("FIN3",e)}})();
