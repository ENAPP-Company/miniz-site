/* =====================================================================================
   AJAN 2 KATMANI · tarama_zb2.js · 24 Aralık 2026
   BÖLÜM 1  zb2 KİTİ: "problemde geçen her şey ekranda görünür" için ortak çizim altyapısı
            (deniz sahnesi, kum zemin, Fluent 3D nesne, onluk-birlik blokları, tepsi, sayı doğrusu, terazi, Okti, sahne motoru)
   BÖLÜM 2  Resimli final (Barış abinin Polya kalıbı: iki aşama, üç tür A/B/C). Üç örnek: mtep2 (A), dhata (B), ddalga (C).
            Bayrak: window.zb2FinalAcik (varsayılan true; yalnız Z.FIN içinde üreteci olan oyunlarda final değişir, öbür günler eski hâliyle kalır)
   BÖLÜM 3  Ocak 3. ve 4. sınıf oyunlarının (ilk 4 tur) çerçeveye göre düzeltmeleri
   Kurallar: bütün global adlar zb2 ile başlar; her bölüm try/catch içinde; hata olursa eski oyun aynen çalışır.
   ===================================================================================== */
;(function(){
if(window.zb2Yuklu)return;window.zb2Yuklu=1;
if(typeof window.zb2FinalAcik==="undefined")window.zb2FinalAcik=true;
const Z=window.zb2={surum:"24.12-1",_bb:{},hata:[]};
const zHata=(ad,e)=>{try{Z.hata.push(ad+": "+(e&&e.message||e));console.error("ZB2 HATA "+ad,e)}catch(_){}};

/* ============================== BÖLÜM 1 · KİT ============================== */
try{
const TAU=Math.PI*2;
Z.ri=(r,a,b)=>a+Math.floor(r()*(b-a+1));
Z.sec=(r,a)=>a[Math.floor(r()*a.length)];
Z.karis=(r,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
Z.rngS=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
Z.rng=s=>{try{if(typeof rng==="function"&&typeof seedOf==="function")return rng(seedOf(String(s)))}catch(_){}return Z.rngS(s)};
Z.sinir=(v,a,b)=>Math.max(a,Math.min(b,v));
Z.yum=u=>{u=Z.sinir(u,0,1);return 1-Math.pow(1-u,3)};            // yumuşak varış
Z.vur=(p,b,pay)=>{pay=pay||0;return p.x>=b.x-pay&&p.x<=b.x+b.w+pay&&p.y>=b.y-pay&&p.y<=b.y+b.h+pay};
Z.ocak=(g)=>{try{const d=String((typeof game!=="undefined"&&game&&game.date)||"");return d.slice(5,7)==="01"&&(g==null||+store.grade===g)}catch(e){return false}};
// Türkçe sayı ekleri: Z.ek(3,"e") → "3'e"; "de","den","i","in","er","le"
Z.sayiOku=n=>{n=Math.abs(n);const U=["","bir","iki","üç","dört","beş","altı","yedi","sekiz","dokuz"],O=["","on","yirmi","otuz","kırk","elli","altmış","yetmiş","seksen","doksan"];if(n===0)return"sıfır";if(n%10)return U[n%10];if(n%100)return O[(n%100)/10];if(n%1000)return"yüz";if(n%1000000)return"bin";return"milyon"};
Z.ek=(n,k)=>{const w=Z.sayiOku(n),unl=[...w].filter(c=>"aeıioöuü".includes(c)),v=unl[unl.length-1],kalin="aıou".includes(v),son=w.slice(-1),sesli="aeıioöuü".includes(son),sert="çfhkpsşt".includes(son);
  const a=kalin?"a":"e",i=kalin?("ou".includes(v)?"u":"ı"):("öü".includes(v)?"ü":"i");let e="";
  if(k==="e")e=(sesli?"y":"")+a;else if(k==="de")e=(sert?"t":"d")+a;else if(k==="den")e=(sert?"t":"d")+a+"n";else if(k==="er")e=(sesli?"ş":"")+a+"r";else if(k==="i")e=(sesli?"y":"")+i;else if(k==="in")e=(sesli?"n":"")+i+"n";else if(k==="le")e=(sesli?"y":"")+"l"+a;
  return n+"'"+e};
Z.kelime=s=>String(s||"").trim().split(/\s+/).filter(Boolean).length;
Z.binlik=n=>{const s=String(Math.abs(n));return(n<0?"−":"")+(s.length>4?s.replace(/\B(?=(\d{3})+(?!\d))/g," "):s)};

// ---------- Fluent 3D nesne ----------
Z.im=k=>{try{const i=window.SPR&&SPR.IM[k];return i&&i.complete&&i.naturalWidth?i:null}catch(e){return null}};
// görselin saydam olmayan kutusu (0–1 oranları); bir kez ölçülür
Z.bb=k=>{if(Z._bb[k])return Z._bb[k];const im=Z.im(k);if(!im)return null;try{const n=64,cv=document.createElement("canvas");cv.width=n;cv.height=n;const y=cv.getContext("2d",{willReadFrequently:true});y.drawImage(im,0,0,n,n);const d=y.getImageData(0,0,n,n).data;let l=n,t=n,r=-1,b=-1;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(d[(j*n+i)*4+3]>40){if(i<l)l=i;if(i>r)r=i;if(j<t)t=j;if(j>b)b=j}
    return Z._bb[k]=r<0?{l:0,t:0,r:1,b:1}:{l:l/n,t:t/n,r:(r+1)/n,b:(b+1)/n}}catch(e){return Z._bb[k]={l:.04,t:.04,r:.96,b:.96}}};
Z.golge=(x,cx,gy,w,h)=>{x.save();x.fillStyle="rgba(20,50,90,.22)";x.beginPath();x.ellipse(cx,gy+1,Math.max(4,w*.42),Math.max(2.5,(h||w)*.07),0,0,TAU);x.fill();x.restore()};
// nesne zeminde durur: görünen alt kenarı gy'de, görünen boyu h. Dönen değer: görünen genişlik
Z.nesne=(x,k,cx,gy,h,o)=>{o=o||{};const im=Z.im(k);if(!im)return 0;const B=Z.bb(k)||{l:0,t:0,r:1,b:1},vw=B.r-B.l,vh=B.b-B.t,s=h/(vh*im.naturalHeight),iw=im.naturalWidth*s,ih=im.naturalHeight*s,w=vw*iw;
  if(window._OR&&!window._ORx)window._OR.push([k,Math.round(h)]);
  if(o.golge!==false)Z.golge(x,cx,o.golgeY!=null?o.golgeY:gy,w,h);
  x.save();if(o.alpha!=null)x.globalAlpha*=o.alpha;x.translate(cx,gy+(o.dy||0));if(o.rot)x.rotate(o.rot);if(o.flip)x.scale(-1,1);x.drawImage(o.src||im,-(B.l+vw/2)*iw,-B.b*ih,iw,ih);x.restore();return w};
// nesne bir kutunun ortasında: görünen kısmı kutu×kutu kareye sığar
Z.spr=(x,k,cx,cy,kutu,o)=>{o=o||{};const im=Z.im(k);if(!im)return false;const B=Z.bb(k)||{l:0,t:0,r:1,b:1},vw=(B.r-B.l)*im.naturalWidth,vh=(B.b-B.t)*im.naturalHeight,s=Math.min(kutu/vw,kutu/vh),iw=im.naturalWidth*s,ih=im.naturalHeight*s;
  if(window._OR&&!window._ORx)window._OR.push([k,Math.round(vh*s)]);
  x.save();if(o.alpha!=null)x.globalAlpha*=o.alpha;x.translate(cx,cy);if(o.rot)x.rotate(o.rot);if(o.flip)x.scale(-1,1);if(o.olcek)x.scale(o.olcek,o.olcek);x.drawImage(o.src||im,-(B.l+(B.r-B.l)/2)*iw,-(B.t+(B.b-B.t)/2)*ih,iw,ih);x.restore();return true};
// renkli canlı: Mercan Tepsisi'ndeki sarı / kırmızı / mor canlılarla aynı boyama (piksel piksel; canvas filter yok)
Z.BOYA={sari:{h:47/360,sm:1.5,sa:.2,lm:.7,la:.23},kirmizi:{h:3/360,sm:1.15,sa:.08,lm:.9,la:.04},mor:{h:270/360,sm:1.1,sa:.05,lm:.86,la:.04}};Z._boya={};
Z.boyali=(k,ad)=>{const key=k+"|"+ad;if(Z._boya[key])return Z._boya[key];const im=Z.im(k),T=Z.BOYA[ad];if(!im||!T)return null;try{const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const y=c.getContext("2d",{willReadFrequently:true});y.drawImage(im,0,0);const D=y.getImageData(0,0,c.width,c.height),d=D.data;
  for(let i=0;i<d.length;i+=4){if(d[i+3]<6)continue;const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l0=(mx+mn)/2;let s0=0;if(mx!==mn){const dd=mx-mn;s0=l0>.5?dd/(2-mx-mn):dd/(mx+mn)}
    const s=Z.sinir(s0*T.sm+(s0>.12?T.sa:0),0,1),l=Z.sinir(l0*T.lm+T.la,0,1),q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=h=>{if(h<0)h+=1;if(h>1)h-=1;return h<1/6?p+(q-p)*6*h:h<1/2?q:h<2/3?p+(q-p)*(2/3-h)*6:p};
    d[i]=Math.round(f(T.h+1/3)*255);d[i+1]=Math.round(f(T.h)*255);d[i+2]=Math.round(f(T.h-1/3)*255)}
  y.putImageData(D,0,0);return Z._boya[key]=c}catch(e){return null}};

// ---------- yazı ----------
Z.font=(px,kalin)=>`${kalin||800} ${px}px Nunito, sans-serif`;
Z.yazi=(x,t,cx,cy,px,renk,o)=>{o=o||{};t=String(t);x.save();let p=px;x.font=o.baloo?`700 ${p}px Baloo2, Nunito, sans-serif`:Z.font(p,o.kalin);if(o.max)while(p>10&&x.measureText(t).width>o.max){p--;x.font=o.baloo?`700 ${p}px Baloo2, Nunito, sans-serif`:Z.font(p,o.kalin)}
  x.textAlign=o.hiza||"center";x.textBaseline="middle";if(o.kenar){x.lineWidth=o.kenarW||3;x.strokeStyle=o.kenar;x.lineJoin="round";x.strokeText(t,cx,cy)}x.fillStyle=renk||"#2b2a33";x.fillText(t,cx,cy+1);const w=x.measureText(t).width;x.restore();return w};
// beyaz hap içinde yazı; tuvalden taşmaz
Z.hap=(x,t,cx,cy,px,o)=>{o=o||{};t=String(t);px=Math.max(12,px||14);x.save();x.font=Z.font(px);const W=(x.canvas&&x.canvas._W)||360,pd=o.pd!=null?o.pd:10;let w=x.measureText(t).width+pd*2;while(w>W-10&&px>11){px--;x.font=Z.font(px);w=x.measureText(t).width+pd*2}
  const h=px*1.75,X=Z.sinir(cx-w/2,5,W-5-w);x.fillStyle=o.zemin||"rgba(255,255,255,.96)";x.beginPath();x.roundRect(X,cy-h/2,w,h,h/2);x.fill();if(o.cizgi!==null){x.strokeStyle=o.cizgi||"rgba(60,50,120,.18)";x.lineWidth=o.cizgiW||1.2;x.stroke()}
  x.fillStyle=o.renk||"#2b2a33";x.textAlign="center";x.textBaseline="middle";x.fillText(t,X+w/2,cy+1);x.restore();return{x:X,y:cy-h/2,w,h}};

// ---------- sahne: deniz, kum, panel ----------
Z.deniz=(x,W,H,t,o)=>{o=o||{};const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,o.ust||"#63c8ee");g.addColorStop(1,o.alt||"#1d74b6");x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle="rgba(255,255,255,.075)";for(let i=0;i<4;i++){const bx=40+i*W/4+Math.sin(t/90+i)*6;x.beginPath();x.moveTo(bx,0);x.lineTo(bx+34,0);x.lineTo(bx-18,H);x.lineTo(bx-58,H);x.fill()}
  if(o.kabarcik!==false){x.strokeStyle="rgba(255,255,255,.5)";x.lineWidth=1.2;for(let i=0;i<7;i++){const bx=(i*97+23)%W+Math.sin(t/30+i)*4,by=H-((t*.45+i*71)%(H+24));x.beginPath();x.arc(bx,by,2+(i%3),0,TAU);x.stroke()}}};
// kum zemin: y'den aşağısı kum; üst kenarı hafif dalgalı
Z.kum=(x,W,y,H,o)=>{o=o||{};x.save();const g=x.createLinearGradient(0,y,0,H);g.addColorStop(0,o.ust||"#f3e0ae");g.addColorStop(1,o.alt||"#dcbd80");x.fillStyle=g;x.beginPath();x.moveTo(0,y+5);for(let px=0;px<=W;px+=45)x.quadraticCurveTo(px+22,y-3,px+45,y+5);x.lineTo(W,H);x.lineTo(0,H);x.closePath();x.fill();
  if(o.cakil!==false){x.fillStyle="rgba(150,110,60,.25)";[[.12,.3,3],[.58,.55,3.5],[.83,.25,3],[.34,.8,2.6],[.93,.75,2.5],[.7,.9,2.2]].forEach(([u,v,r])=>{const py=y+10+v*(H-y-14);if(py<H-3){x.beginPath();x.ellipse(u*W,py,r*1.6,r,0,0,TAU);x.fill()}})}x.restore()};
Z.panel=(x,X,Y,w,h,o)=>{o=o||{};x.save();x.fillStyle=o.zemin||"rgba(255,255,255,.2)";x.beginPath();x.roundRect(X,Y,w,h,o.r!=null?o.r:14);x.fill();if(o.cizgi){x.strokeStyle=o.cizgi;x.lineWidth=o.cizgiW||1.5;if(o.kesik)x.setLineDash(o.kesik);x.stroke()}x.restore()};
Z.halka=(x,b,renk,w)=>{x.save();x.strokeStyle=renk||"#ffd85c";x.lineWidth=w||3.5;x.beginPath();x.roundRect(b.x-3,b.y-3,b.w+6,b.h+6,10);x.stroke();x.restore()};
Z.carpi=(x,cx,cy,r,renk,w)=>{x.save();x.strokeStyle=renk||"#ef4b4b";x.lineWidth=w||5;x.lineCap="round";x.beginPath();x.moveTo(cx-r,cy-r);x.lineTo(cx+r,cy+r);x.moveTo(cx+r,cy-r);x.lineTo(cx-r,cy+r);x.stroke();x.restore()};
Z.ok=(x,x0,y0,x1,y1,renk,w)=>{const a=Math.atan2(y1-y0,x1-x0),u=(w||3)*2.6;x.save();x.strokeStyle=renk||"#fff";x.fillStyle=renk||"#fff";x.lineWidth=w||3;x.lineCap="round";x.beginPath();x.moveTo(x0,y0);x.lineTo(x1-Math.cos(a)*u*.8,y1-Math.sin(a)*u*.8);x.stroke();x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-Math.cos(a-.5)*u*1.5,y1-Math.sin(a-.5)*u*1.5);x.lineTo(x1-Math.cos(a+.5)*u*1.5,y1-Math.sin(a+.5)*u*1.5);x.closePath();x.fill();x.restore()};

// ---------- mercan tepsisi: n kareli sıra (ya da R×C); kare kutularını döndürür ----------
Z.tepsiKare=(X,Y,cs,C,R)=>{const K=[];for(let j=0;j<(R||1);j++)for(let i=0;i<C;i++)K.push({x:X+i*cs,y:Y+j*cs,w:cs,h:cs});return K};
Z.tepsi=(x,X,Y,cs,C,R,o)=>{o=o||{};R=R||1;const w=C*cs,h=R*cs;x.save();x.fillStyle="rgba(10,40,80,.25)";x.beginPath();x.roundRect(X-8,Y-4,w+16,h+14,14);x.fill();x.fillStyle=o.renk||"#f28c7a";x.beginPath();x.roundRect(X-8,Y-8,w+16,h+14,14);x.fill();x.strokeStyle=o.kenar||"#c9604f";x.lineWidth=o.kenarW||2;x.stroke();
  for(let j=0;j<R;j++)for(let i=0;i<C;i++){x.fillStyle=(i+j)%2?"#fff3ea":"#ffe4d8";x.beginPath();x.roundRect(X+i*cs+2,Y+j*cs+2,cs-4,cs-4,6);x.fill()}x.restore()};

// ---------- onluk-birlik blokları (ölçü aracı; elle çizilir) ----------
Z.BLOK={b:["#ffd166","#c9962a"],o:["#5ad1a8","#2c9a76"],y:["#6fb1ee","#3878bd"],bin:["#f497b6","#c95f86"]};
// tek blok: tip "b" (u×u küp), "o" (10 birim çubuk; dikey), "oy" (yatay çubuk), "y" (10×10 levha)
Z.blok=(x,tip,X,Y,u,o)=>{o=o||{};const key=tip==="oy"?"o":tip,R=o.renk||Z.BLOK[key]||Z.BLOK.b;const w=tip==="b"?u:tip==="o"?u:tip==="oy"?u*10:u*10,h=tip==="b"?u:tip==="o"?u*10:tip==="oy"?u:u*10;x.save();if(o.alpha!=null)x.globalAlpha*=o.alpha;
  x.fillStyle=R[0];x.strokeStyle=R[1];x.lineWidth=Math.max(1,u*.09);x.beginPath();x.roundRect(X,Y,w,h,Math.min(4,u*.22));x.fill();x.stroke();x.lineWidth=Math.max(.7,u*.06);x.globalAlpha*=.75;x.beginPath();
  if(tip==="o")for(let i=1;i<10;i++){x.moveTo(X+1,Y+i*u);x.lineTo(X+w-1,Y+i*u)}
  if(tip==="oy")for(let i=1;i<10;i++){x.moveTo(X+i*u,Y+1);x.lineTo(X+i*u,Y+h-1)}
  if(tip==="y")for(let i=1;i<10;i++){x.moveTo(X+1,Y+i*u);x.lineTo(X+w-1,Y+i*u);x.moveTo(X+i*u,Y+1);x.lineTo(X+i*u,Y+h-1)}
  x.stroke();x.restore();return{x:X,y:Y,w,h}};
// n sayısını kutuya blokla dizer: yüzlükler (levha), onluklar (dikey çubuk), birlikler (küp; beşerli iki sütun). Dönen: {u, k:[{tip,x,y,w,h}], gen, yuk}
// o.u: birim boyu (verilmezse kutuya sığan en büyük), o.ciz=false ise yalnız yerleşim hesaplanır, o.enCokU: üst sınır
Z.miktarYer=(n,o)=>{o=o||{};const y=Math.floor(n/100),on=Math.floor(n%100/10),b=n%10,ara=o.ara!=null?o.ara:.5;
  // birim cinsinden genişlik: yüzlük 10, onluk 1, birlik sütunu 1; aralar "ara"
  const gy=y?y*10+(y-1)*ara:0,go=on?on+(on-1)*ara:0,bs=b>5?2:b?1:0,gb=bs?bs+(bs-1)*ara:0,grp=[gy,go,gb].filter(v=>v>0),gen=grp.reduce((a,v)=>a+v,0)+Math.max(0,grp.length-1)*1.4,yuk=(y||on)?10:Math.min(5,b);
  return{y,on,b,gen,yuk,gy,go,gb,ara,bs}};
Z.miktar=(x,n,X,Y,w,h,o)=>{o=o||{};const L=Z.miktarYer(n,o);let u=o.u||Math.min(w/Math.max(1,L.gen),h/Math.max(1,L.yuk));if(o.enCokU)u=Math.min(u,o.enCokU);const gen=L.gen*u,yuk=L.yuk*u;let px=X+(o.sol?0:(w-gen)/2);const ty=Y+(o.ust?0:(h-yuk))/(o.ust?1:(o.orta?2:1)),alt=ty+yuk,K=[];
  const ciz=o.ciz!==false;
  for(let i=0;i<L.y;i++){const r={tip:"y",x:px,y:alt-10*u,w:10*u,h:10*u};K.push(r);if(ciz)Z.blok(x,"y",r.x,r.y,u,o.blok);px+=10*u+L.ara*u}
  if(L.y)px+=(1.4-L.ara)*u;
  for(let i=0;i<L.on;i++){const r={tip:"o",x:px,y:alt-10*u,w:u,h:10*u};K.push(r);if(ciz)Z.blok(x,"o",r.x,r.y,u,o.blok);px+=u+L.ara*u}
  if(L.on)px+=(1.4-L.ara)*u;
  for(let i=0;i<L.b;i++){const kol=Math.floor(i/5),sat=i%5,r={tip:"b",x:px+kol*(1+L.ara)*u,y:alt-(sat+1)*u-sat*u*.12,w:u,h:u};K.push(r);if(ciz)Z.blok(x,"b",r.x,r.y,u,o.blok)}
  return{u,k:K,gen,yuk,x:X+(o.sol?0:(w-gen)/2),y:ty}};

// ---------- sayı doğrusu ----------
// o: {lo,hi,adim (küçük çentik), buyuk (büyük çentik), etiket: v=>yazı|null, renk, px}
Z.dogru=(x,X0,X1,Y,o)=>{o=o||{};const lo=o.lo,hi=o.hi,P=v=>X0+(v-lo)/(hi-lo)*(X1-X0),renk=o.renk||"#fff";x.save();x.strokeStyle=renk;x.lineCap="round";x.lineWidth=o.kalin||3;x.beginPath();x.moveTo(X0-(o.tasma||0),Y);x.lineTo(X1+(o.tasma||0),Y);x.stroke();
  if(o.adim)for(let v=lo;v<=hi+1e-9;v+=o.adim){const B=o.buyuk&&Math.abs(v/o.buyuk-Math.round(v/o.buyuk))<1e-9;x.lineWidth=B?3:1.6;x.beginPath();x.moveTo(P(v),Y-(B?9:5));x.lineTo(P(v),Y+(B?9:5));x.stroke()}
  x.restore();
  if(o.etiket){const adm=o.etiketAdim||o.buyuk||o.adim;for(let v=lo;v<=hi+1e-9;v+=adm){const t=o.etiket(v);if(t!=null&&t!=="")Z.hap(x,t,P(v),Y+(o.etiketDy||22),o.px||13,{pd:6,cizgi:null,zemin:o.etiketZemin||"rgba(255,255,255,.95)"})}}
  return P};
// zıplama yayı: xa'dan xb'ye; yukarı kavis, ok ucu, üstünde isteğe bağlı yazı
Z.yay=(x,xa,xb,Y,o)=>{o=o||{};const h=o.h||Math.min(34,10+Math.abs(xb-xa)*.35),mx=(xa+xb)/2,renk=o.renk||"#ffd85c";x.save();x.strokeStyle=renk;x.fillStyle=renk;x.lineWidth=o.kalin||2.6;x.lineCap="round";if(o.kesik)x.setLineDash(o.kesik);x.beginPath();x.moveTo(xa,Y-4);x.quadraticCurveTo(mx,Y-4-h*2,xb,Y-4);x.stroke();x.setLineDash([]);
  const yon=xb>=xa?1:-1;x.beginPath();x.moveTo(xb,Y-3);x.lineTo(xb-yon*9,Y-7);x.lineTo(xb-yon*3,Y-13);x.closePath();x.fill();x.restore();if(o.yazi)Z.yazi(x,o.yazi,mx,Y-10-h,o.px||12,o.yaziRenk||"#fff",{kenar:"rgba(10,40,80,.55)"})};

// ---------- terazi: egim radyan (artı: sol kefe aşağı). Kefe merkezlerini döndürür ----------
Z.terazi=(x,cx,ust,w,egim,gy,o)=>{o=o||{};const kol=w/2,ip=o.ip||46,kr=o.kefe||44;x.save();
  // ayak ve direk (zeminde durur)
  x.fillStyle="#6d7a90";x.beginPath();x.roundRect(cx-34,gy-9,68,10,5);x.fill();x.fillStyle="#8fa0b8";x.fillRect(cx-4,ust,8,gy-ust-6);
  const ax=cx-Math.cos(egim)*kol,ay=ust-Math.sin(-egim)*kol,bx=cx+Math.cos(egim)*kol,by=ust+Math.sin(-egim)*kol;
  x.strokeStyle="#7c879a";x.lineWidth=6;x.lineCap="round";x.beginPath();x.moveTo(ax,ay);x.lineTo(bx,by);x.stroke();x.fillStyle="#f6b93b";x.beginPath();x.arc(cx,ust,7,0,TAU);x.fill();
  const kefe=(px,py)=>{const ky=py+ip;x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=1.6;x.beginPath();x.moveTo(px,py);x.lineTo(px-kr*.8,ky);x.moveTo(px,py);x.lineTo(px+kr*.8,ky);x.stroke();x.fillStyle="#e9eef6";x.strokeStyle="#9aa8bd";x.lineWidth=1.5;x.beginPath();x.moveTo(px-kr,ky);x.quadraticCurveTo(px,ky+16,px+kr,ky);x.closePath();x.fill();x.stroke();return{x:px,y:ky}};
  const sol=kefe(ax,ay),sag=kefe(bx,by);x.restore();return{sol,sag,kr}};

// ---------- Okti ve konuşma balonu ----------
Z.balon=(x,W,ax,ay,t,o)=>{o=o||{};t=String(t);x.save();const px=o.px||13;x.font=Z.font(px);const sol=o.yon==="sol",maxW=Math.max(90,Math.min(o.max||W,sol?ax-18:W-ax-18));const ws=t.split(" ");const L=[""];
  ws.forEach(w=>{const son=L[L.length-1],dene=son?son+" "+w:w;if(x.measureText(dene).width+22<=maxW||!son)L[L.length-1]=dene;else L.push(w)});
  const bw=Math.min(maxW,Math.max(...L.map(s=>x.measureText(s).width))+22),lh=px+4,bh=L.length*lh+10;let bx=sol?ax-10-bw:ax+10;bx=Z.sinir(bx,6,W-6-bw);const H=(x.canvas&&x.canvas._H)||9999;const by=Z.sinir(ay-bh/2,4,H-4-bh);
  x.fillStyle="#fff";x.strokeStyle="#d8cff5";x.lineWidth=1.5;x.beginPath();x.roundRect(bx,by,bw,bh,12);x.fill();x.stroke();
  const sx=sol?bx+bw:bx,ty=Z.sinir(ay,by+9,by+bh-9);x.beginPath();x.moveTo(sx,ty-6);x.lineTo(sx+(sol?9:-9),ty+2);x.lineTo(sx,ty+6);x.closePath();x.fillStyle="#fff";x.fill();
  x.fillStyle="#2b2a33";x.textAlign="center";x.textBaseline="middle";L.forEach((s,i)=>x.fillText(s,bx+bw/2,by+5+lh/2+i*lh+1));x.restore();return{x:bx,y:by,w:bw,h:bh}};
Z.okti=(x,W,cx,gy,w,o)=>{o=o||{};if(window._OR&&!window._ORx)window._OR.push(["okti",Math.round(w)]);const hop=o.hop?-Math.abs(Math.sin(o.hop/7))*7:0;Z.golge(x,cx,gy,w*.85,w*.6);
  try{if(window.oktiCanvas)oktiCanvas(x,cx,gy-w*.45+hop,w,o.mood||"happy",!!o.flip,[])}catch(e){}
  if(o.soz)return Z.balon(x,W,cx+(o.flip?-w*.42:w*.42),gy-w*.5+hop,o.soz,{yon:o.flip?"sol":"sag",max:o.max,px:o.px});return null};
// sahnenin altında Okti: söz sırası = doğru cevap → geçici söz (S.soz) → yanlıştan sonra → olağan yönerge
Z.sozSec=(S,o)=>{if(S.locked)return o.ok||"Harika!";if(S.soz&&S.t-S.soz.t<(S.soz.sure||190))return S.soz.m;if(S.t-S.badT<190&&o.yanlis)return o.yanlis;return typeof o.soz==="function"?o.soz(S):o.soz};
Z.oktiAlt=(x,A,S,o)=>{o=o||{};const w=o.w||56,cx=o.x||w*.62+6,gy=o.gy||A.H-10;return Z.okti(x,A.W,cx,gy,w,{mood:S.locked?"wow":(S.t-S.badT<190?"think":"happy"),hop:S.locked?S.t-S.okT:0,soz:Z.sozSec(S,o),max:o.max})};

// ---------- sahne motoru: tuval + işaretçi + alt çubuk. Kendiliğinden kabul etmez; karar yalnız A.dogru()/A.yanlis() ile ----------
// spec: {W,H,bg(x,W,H,t), init(f,S,A), down/move/up(p,S,A), draw(x,S,A)}
Z.motor=spec=>function(area){
  const W=spec.W||360,H=spec.H||392;const{c,x}=makeCanvas(area,W,H);c.noTheme=true;c.style.touchAction="none";
  const bar=document.createElement("div");bar.className="tiles-row";bar.style.marginTop="10px";area.appendChild(bar);
  const S={f:null,t:0,locked:false,parts:[],badT:-1e9,okT:0,soz:null};
  const A={W,H,x,c,bar,S,spec,
    btn(txt,fn,cls){return jBtn(bar,txt,()=>{if(S.locked)return;try{fn()}catch(e){zHata("dugme",e)}},cls===undefined?"ghost":cls)},
    soz(m,sure){S.soz={m,t:S.t,sure:sure||190}},
    dogru(){if(S.locked)return;S.locked=true;S.okT=S.t;try{sfx.goal()}catch(_){}try{confetti(S.parts,W/2,H*.45,30)}catch(_){}judge(S.f.a)},
    yanlis(v){if(S.locked)return;S.badT=S.t;judge(v===undefined?{}:v)}};
  A.done=A.dogru;A.fail=A.yanlis;window._kS=S;window._kA=A;window._kSpec=spec;
  game.round=f=>{S.f=f;S.locked=false;S.parts=[];S.soz=null;S.badT=-1e9;S.okT=0;S.t0=S.t;bar.innerHTML="";bar.className="tiles-row";try{spec.init(f,S,A)}catch(e){zHata("init",e)}};
  let raf=0,bas=false;
  const pd=e=>{if(!S.f)return;bas=true;try{c.setPointerCapture(e.pointerId)}catch(_){}try{spec.down&&spec.down(c.pt(e),S,A)}catch(er){zHata("down",er)}};
  const pm=e=>{if(bas&&S.f&&spec.move)try{spec.move(c.pt(e),S,A)}catch(er){zHata("move",er)}};
  const pu=e=>{if(!bas)return;bas=false;if(S.f&&spec.up)try{spec.up(c.pt(e),S,A)}catch(er){zHata("up",er)}};
  c.addEventListener("pointerdown",pd);c.addEventListener("pointermove",pm);c.addEventListener("pointerup",pu);c.addEventListener("pointercancel",pu);
  let cizHata=0;
  function dongu(){S.t++;if(S.f&&c.isConnected){try{(spec.bg||Z.deniz)(x,W,H,S.t);spec.draw(x,S,A);drawParts(x,S.parts)}catch(e){if(cizHata++<3)zHata("draw",e)}}raf=requestAnimationFrame(dongu)}
  dongu();
  return()=>{cancelAnimationFrame(raf);c.removeEventListener("pointerdown",pd);c.removeEventListener("pointermove",pm);c.removeEventListener("pointerup",pu);c.removeEventListener("pointercancel",pu)}};
// sorunun yazısını değiştir (Final turu rozeti korunur)
Z.soruYaz=(f,t)=>{f.q=t;try{const q=document.getElementById("q");if(!q||!(game&&game.facts&&game.facts[game.i]===f))return;const fp=q.querySelector(".fin-pill");q.textContent=t;if(fp)q.prepend(fp,document.createElement("br"))}catch(e){}};
}catch(e){zHata("kit",e)}

/* ============================== BÖLÜM 2 · RESİMLİ FİNAL (Barış abinin Polya kalıbı) ==============================
   Düzen: iki sekme (etkin aşama koyu) → sahne → tek satır bağlam → kalın soru → üç şık (sayılar yan yana, cümleler alt alta).
   Bütün çocuklar iki aşamayı görür. Her aşamada: ilk yanlışta ipucu + sahne nedenini gösterir, ikinci yanlışta doğrusu gösterilir ve geçilir.
   Üreteç: Z.FIN[id](sınıf, r, tür) → {tur, kalip, baglam, veri, asama:[{soru,siklar,dogru,ipucu,aciklama,cevapTxt},{…}], ozet}
   Sahne:  SAHNE[kalip] = {kur(S), olay(S), ciz(x,S,A)}   S.as: aşama, S.coz[i]: aşamanın çözüldüğü an, S.olay: {tip,as,i,t,soz} */
try{
const TAU=Math.PI*2,FW=360,FH=206,KUMY=152;
Z.FIN=Z.FIN||{};Z.FIN_AD={A:["Anla","Çöz"],B:["Planla","Çöz"],C:["Çöz","Kontrol et"]};
// tür ataması: güne ve sınıfa bağlı sabit; ayda dengeli; aynı tür en çok 3 kez art arda
Z.finTurler=(ya,g)=>{const gun=new Date(+ya.slice(0,4),+ya.slice(5,7),0).getDate(),r=Z.rngS("zb2tur|"+ya+"|"+g+"|37");for(let d=0;d<200;d++){const a=[];for(let i=0;i<gun;i++)a.push("ABC"[i%3]);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}let ok=true;for(let i=3;i<a.length;i++)if(a[i]===a[i-1]&&a[i]===a[i-2]&&a[i]===a[i-3]){ok=false;break}if(ok)return a}return null};
Z.finTur=(ds,g)=>{const a=Z.finTurler(String(ds).slice(0,7),+g);return a?a[+String(ds).slice(8,10)-1]:"A"};
const lerp=(a,b,u)=>a+(b-a)*u;
const SAHNE=Z.SAHNE={};
const oktiSoz=(x,S,max)=>Z.okti(x,FW,26,FH-4,42,{mood:S.locked?"wow":(S.olay&&S.olay.tip==="yanlis"?"think":"happy"),hop:S.locked?S.t-S.okT:0,soz:S.olay&&S.olay.soz,max:max||250});

/* ---------- A · Mercan Tepsisi: tepsi + ipucu kartları (biri gereksiz) ---------- */
if(!Z.BOYA.turuncu)Object.assign(Z.BOYA,{turuncu:{h:28/360,sm:1.3,sa:.1,lm:.85,la:.08},yesil:{h:150/360,sm:1.1,sa:.05,lm:.82,la:.05},mavi:{h:208/360,sm:1.15,sa:.06,lm:.9,la:.05}});
const TUR_AD={hr_fish:["balık","balığı"],hr_crab:["yengeç","yengeci"],hr_jellyfish:["denizanası","denizanasını"]},RENK_AD={sari:"sarı",kirmizi:"kırmızı",mor:"mor",yesil:"yeşil",mavi:"mavi",turuncu:"turuncu"};
const can=(x,c,cx,cy,s,o)=>Z.spr(x,c.k,cx,cy,s,Object.assign({src:Z.boyali(c.k,c.r)},o||{}));
SAHNE.ipucu={
  olay(S){const v=S.v,o=S.olay,A1=S.u.asama[1];
    if(o.tip==="yanlis"&&o.as===0){o.kart=v.fazla;const c=v.bek[v.kartlar[v.fazla].kim];o.soz=`${v.fazla+1}. kart ${RENK_AD[c.r]} ${TUR_AD[c.k][1]} anlatıyor.`}
    else if(o.tip==="yanlis"){o.kare=+A1.siklar[o.i];o.kart=v.kartlar.findIndex(q=>q.kim===v.sor&&q.x===o.kare);o.soz="Kırmızı çerçeveli karta bir daha bak."}
    else if(o.as===0)o.soz=(o.tip==="dogru"?"Evet! ":"")+"Bu iki kart "+(v.akv?"kırmızı balığı":"yengeci")+" anlatıyor.";
    else o.soz=o.tip==="dogru"?(v.akv?"Akvaryum hazır!":"Tepsi hazır!"):(v.akv?"Kırmızı balığın yeri burası.":"Yengecin yeri burası.")},
  ciz(x,S){const v=S.v,t=S.t,o=S.olay,cs=44,TX=18,TY=62;if(v.akv){x.save();x.fillStyle="#fdf1d8";x.fillRect(0,0,FW,FH);x.fillStyle="#c99a63";x.fillRect(0,KUMY,FW,FH-KUMY);x.fillStyle="#a97b47";x.fillRect(0,KUMY,FW,3);x.restore();Z.nesne(x,"hr_person_standing_l",318,FH-4,74)}else Z.kum(x,FW,KUMY,FH);
    const hucre=k=>({x:TX+((k-1)%3)*cs,y:TY+Math.floor((k-1)/3)*cs});
    // ipucu kartları
    v.kartlar.forEach((q,i)=>{const X=6+i*116,Y=4,w=108,h=46,c=v.bek[q.kim],kirm=o&&o.tip==="yanlis"&&o.kart===i,sal=kirm&&t-o.t<40?Math.sin((t-o.t)*.9)*3:0,sol=S.coz[0]&&i===v.fazla;
      x.save();x.translate(sal,0);if(sol)x.globalAlpha=.38;x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.roundRect(X+1,Y+3,w,h,9);x.fill();x.fillStyle="#fffdf5";x.beginPath();x.roundRect(X,Y,w,h,9);x.fill();
      x.strokeStyle=kirm?"#ef4b4b":(S.coz[0]&&!sol?"#22b573":"#c9b98a");x.lineWidth=kirm||(S.coz[0]&&!sol)?3:1.5;x.stroke();
      x.fillStyle="#7c4dff";x.beginPath();x.arc(X+12,Y+12,9,0,TAU);x.fill();Z.yazi(x,i+1,X+12,Y+12,12,"#fff");
      can(x,c,X+40,Y+26,30);
      const m=13,gx=X+w-8-3*m,gy=Y+10;for(let k=1;k<=6;k++){const cx=gx+((k-1)%3)*m,cy=gy+Math.floor((k-1)/3)*m;x.fillStyle="#fff";x.fillRect(cx,cy,m,m);x.strokeStyle="#7d8796";x.lineWidth=1;x.strokeRect(cx+.5,cy+.5,m-1,m-1);if(k===q.x)Z.carpi(x,cx+m/2,cy+m/2,3.6,"#e5484d",2)}
      x.restore()});
    // açıklama: çarpı = burada değil
    {const cx=262,cy=66;x.save();x.font=Z.font(12);const tw=x.measureText("burada değil").width,w=tw+34;x.fillStyle="rgba(10,40,80,.5)";x.beginPath();x.roundRect(cx-w/2,cy-10,w,20,10);x.fill();Z.carpi(x,cx-w/2+13,cy,4,"#ff6b6b",2.2);x.fillStyle="#fff";x.textAlign="left";x.textBaseline="middle";x.fillText("burada değil",cx-w/2+23,cy+1);x.restore()}
    // tepsi (kareler numaralı)
    const bitti=S.coz[1]&&t-S.coz[1]>84;
    if(v.akv){x.save();x.fillStyle="#8a5a2b";x.beginPath();x.roundRect(TX-14,TY+2*cs+6,3*cs+28,8,3);x.fill();x.fillStyle="#5d7f9a";x.beginPath();x.roundRect(TX-6,TY-6,3*cs+12,2*cs+12,8);x.fill();if(bitti){x.strokeStyle="#22b573";x.lineWidth=4;x.stroke()}
      for(let k=1;k<=6;k++){const b=hucre(k),g=x.createLinearGradient(0,b.y,0,b.y+cs);g.addColorStop(0,"#d9f4ff");g.addColorStop(1,"#8fd3f4");x.fillStyle=g;x.beginPath();x.roundRect(b.x+2,b.y+2,cs-4,cs-4,5);x.fill();x.fillStyle="#e8d7a6";x.fillRect(b.x+3,b.y+cs-8,cs-6,5)}x.restore()}
    else Z.tepsi(x,TX,TY,cs,3,2,bitti?{kenar:"#22b573",kenarW:4}:null);
    for(let k=1;k<=6;k++){const b=hucre(k);Z.yazi(x,k,b.x+10,b.y+11,12,v.akv?"#1f4f8f":"#c9604f")}
    v.yerli.forEach((c,i)=>{const b=hucre(c.kare),zip=bitti?-Math.abs(Math.sin((t-S.coz[1])/7+i))*4:Math.sin(t/26+i*2)*1.2;can(x,c,b.x+cs/2+3,b.y+cs/2+3+zip,30)});
    if(o&&o.tip==="yanlis"&&o.as===1&&t-o.t>20){const b=hucre(o.kare);Z.carpi(x,b.x+cs/2,b.y+cs/2,cs*.28)}
    // bekleyen canlılar
    v.bek.forEach((c,i)=>{const hx=200+i*58,hy=104;let px=hx,py=hy,s=36,yerde=false;
      if(S.coz[1]){const sira=i===v.sor?0:(i<v.sor?i+1:i),e=t-S.coz[1]-sira*26-(sira?8:0),u=Z.yum(e/24),b=hucre(v.son[i]);px=lerp(hx,b.x+cs/2+3,u);py=lerp(hy,b.y+cs/2+3,u)-Math.sin(u*Math.PI)*18;s=lerp(36,30,u);yerde=u>=1;if(yerde&&bitti)py-=Math.abs(Math.sin((t-S.coz[1])/7+i+3))*4}
      else if(o&&o.tip==="yanlis"&&o.as===1&&i===v.sor){const e=t-o.t,b=hucre(o.kare),u=e<22?Z.yum(e/22):e<70?1:e<92?1-Z.yum((e-70)/22):0;px=lerp(hx,b.x+cs/2+3,u);py=lerp(hy,b.y+cs/2+3,u)-Math.sin(u*Math.PI)*18+(e>=22&&e<70?Math.sin(e*.9)*2:0)}
      else px+=Math.sin(t/22+i*1.7)*(i===v.sor&&S.coz[0]?0:3);
      if(!yerde&&px===hx||(!S.coz[1]&&Math.abs(px-hx)<4)){Z.panel(x,hx-25,hy-25,50,50,{zemin:"rgba(255,255,255,.22)",r:10});if(i===v.sor&&S.coz[0]&&!S.coz[1])Z.halka(x,{x:hx-25,y:hy-25,w:50,h:50})}
      can(x,c,px,py,s)});
    if(S.coz[0]&&!S.coz[1]){const hx=200+v.sor*58;Z.hap(x,"?",hx+20,82,13,{pd:7,zemin:"#ffd85c",cizgi:null})}
    oktiSoz(x,S,270)}};
// günlük hayat (Ocak teması deniz): akvaryum mağazası — bölmeli akvaryum, altı renkli balık
Z.finAkvaryum=(g,r)=>{const u=Z.finTepsi(g,r),v=u.veri,R=Z.karis(r,["sari","mor","yesil","mavi","turuncu"]);let n=0;const boya=c=>({k:"hr_fish",r:(c.k==="hr_crab"&&c.r==="kirmizi")?"kirmizi":R[n++],kare:c.kare});
  v.yerli=v.yerli.map(boya);v.bek=v.bek.map(boya);v.akv=1;u.baglam="Sıra kırmızı balıkta. Her bölmede tek balık olur.";const a=u.asama;
  a[0].soru="Kırmızı balığın yeri için hangi ipuçları gerekli?";a[0].aciklama=a[0].aciklama.replace("yengeci","kırmızı balığı");a[1].soru="Kırmızı balık kaçıncı bölmeye girmeli?";a[1].ipucu="Çarpı, oraya giremez demek. Kırmızı balığın iki kartına da bak.";a[1].aciklama=a[1].aciklama.replace(/kareyi/,"bölmeyi").replace("Yengeç","Kırmızı balık").replace("kareye","bölmeye");u.ozet=u.ozet.replace("yengeç","balık").replace("karede","bölmede");return u};
Z.FIN.mtep2=(g,r)=>window.zb2FinalGunluk===false?Z.finTepsi(g,r):Z.finAkvaryum(g,r);
Z.finTepsi=(g,r)=>{const tum=[];["hr_fish","hr_crab","hr_jellyfish"].forEach(k=>["sari","kirmizi"].forEach(c=>tum.push({k,r:c})));
  const oteki=Z.karis(r,tum.filter(c=>!(c.k==="hr_crab"&&c.r==="kirmizi"))),bek2=oteki.filter(c=>c.k!=="hr_crab").slice(0,2),yer=oteki.filter(c=>!bek2.includes(c));
  const kar=Z.karis(r,[1,2,3,4,5,6]),bos=kar.slice(3).sort((a,b)=>a-b);const yerli=yer.map((c,i)=>({k:c.k,r:c.r,kare:kar[i]}));
  const c=Z.sec(r,bos),el=bos.filter(k=>k!==c),ea=Z.sec(r,el),eb=el.find(k=>k!==ea);
  const sor=Z.ri(r,0,2),bek=[];let n=0;for(let i=0;i<3;i++)bek.push(i===sor?{k:"hr_crab",r:"kirmizi"}:bek2[n++]);const d1=[0,1,2].filter(i=>i!==sor)[0],d2=[0,1,2].filter(i=>i!==sor)[1];
  const kartlar=Z.karis(r,[{kim:sor,x:el[0]},{kim:sor,x:el[1]},{kim:d1,x:ea}]),fazla=kartlar.findIndex(q=>q.kim!==sor),ger=[0,1,2].filter(i=>i!==fazla),cift=[[0,1],[0,2],[1,2]];
  const son={};son[sor]=c;son[d1]=eb;son[d2]=ea;
  return{tur:"A",kalip:"ipucu",baglam:"Sıra kırmızı yengeçte. Her karede tek canlı olur.",veri:{yerli,bek,sor,kartlar,fazla,cevap:c,bos,son},
    asama:[{soru:"Yengecin yeri için hangi ipuçları gerekli?",siklar:["1 ve 2","1 ve 3","2 ve 3"],dogru:cift.findIndex(p=>p[0]===ger[0]&&p[1]===ger[1]),ipucu:"Sorulan canlı hangisi? Onu anlatan kartları bul.",aciklama:`${ger[0]+1}. ve ${ger[1]+1}. kart yengeci anlatıyor.`,cevapTxt:`${ger[0]+1} ve ${ger[1]+1} numaralı ipuçları`},
           {soru:"Kırmızı yengeç kaçıncı kareye girmeli?",siklar:bos.map(String),dogru:bos.indexOf(c),ipucu:"Çarpı, oraya giremez demek. Yengecin iki kartına da bak.",aciklama:`Kartlar ${el[0]}. ve ${el[1]}. kareyi eledi. Yengeç ${c}. kareye girer.`}],
    ozet:`Kırmızı yengeç ${c}. karede`}};

/* ---------- B · Dalgıcın Defteri: iki dalışın incileri + kese (onluk dizi, tek inci) ---------- */
Z._inciIm={};
Z.inci=(x,cx,cy,r)=>{const k=Math.round(r*10);let cv=Z._inciIm[k];if(!cv){const n=Math.ceil(r*6)+8;cv=document.createElement("canvas");cv.width=cv.height=n;const y=cv.getContext("2d"),R=n/2-3,c=n/2,g=y.createRadialGradient(c-R*.35,c-R*.4,R*.1,c,c,R);g.addColorStop(0,"#fff");g.addColorStop(.6,"#eef2fb");g.addColorStop(1,"#c3cfe8");y.fillStyle=g;y.beginPath();y.arc(c,c,R,0,TAU);y.fill();y.strokeStyle="rgba(80,95,140,.65)";y.lineWidth=Math.max(2,R*.14);y.stroke();Z._inciIm[k]=cv}
  const d=2*r*cv.width/(cv.width-6);x.drawImage(cv,cx-d/2,cy-d/2,d,d)};
Z.inciDizi=(x,cx,ust,r)=>{x.save();x.strokeStyle="rgba(110,80,50,.85)";x.lineWidth=1.2;x.beginPath();x.moveTo(cx,ust-3);x.lineTo(cx,ust+20*r);x.stroke();x.restore();for(let i=0;i<10;i++)Z.inci(x,cx,ust+r+i*2*r,r)};
Z.tahta=(x,B)=>{x.save();x.fillStyle="rgba(10,40,80,.22)";x.beginPath();x.roundRect(B.x+1,B.y+3,B.w,B.h,10);x.fill();const g=x.createLinearGradient(0,B.y,0,B.y+B.h);g.addColorStop(0,"#a9743f");g.addColorStop(1,"#8a5a2b");x.fillStyle=g;x.beginPath();x.roundRect(B.x,B.y,B.w,B.h,10);x.fill();x.strokeStyle="#6e4520";x.lineWidth=1.5;x.stroke();x.restore()};
const IR=6.3,IW=26.5,ID=[{x:6,y:40,w:90,h:108},{x:100,y:40,w:90,h:108},{x:194,y:40,w:160,h:108}];
// onluk: 2×5 inci, çerçeveli (bir bakışta on); (X,Y) sol üst köşe
Z.inciOn=(x,X,Y,r)=>{x.save();x.fillStyle="rgba(255,255,255,.16)";x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=1.2;x.beginPath();x.roundRect(X-1.5,Y-1.5,4*r+3,10*r+3,5);x.fill();x.stroke();x.restore();for(let k=0;k<10;k++)Z.inci(x,X+r+(k%2)*2*r,Y+r+Math.floor(k/2)*2*r,r)};
SAHNE.inci={
  kur(S){const v=S.v,KS=ID[2],n=v.kap/10,x0=KS.x+(KS.w-n*IW)/2+.6,top=KS.y+22,I=[];let s=0,l=0;const T=Math.floor(v.a/10)+Math.floor(v.b/10);
    [v.a,v.b].forEach((q,bi)=>{const B=ID[bi],t=Math.floor(q/10),e=q%10;for(let i=0;i<t;i++)I.push({d:1,sx:B.x+5+i*27,sy:B.y+6,tx:x0+s*IW,ty:top,b:bi}),s++;
      for(let j=0;j<e;j++)I.push({d:0,sx:B.x+13+(j%5)*13.4+IR,sy:B.y+82+Math.floor(j/5)*13.4,tx:x0+T*IW+IR+(l%2)*2*IR,ty:top+IR+Math.floor(l/2)*2*IR,b:bi}),l++});
    S.inc=I;S.kes={n,x0,top,T,L:l}},
  olay(S){const v=S.v,o=S.olay,a0=S.u.asama[0];
    if(o.tip==="yanlis"&&o.as===0){o.yol=a0.yollar[o.i];o.soz=o.yol==="cikar"?"Çıkarırsak inci azalır. Oysa hepsi keseye girecek.":`Kese şimdi boş. ${v.kap}, alabileceği inci sayısı.`}
    else if(o.tip==="yanlis")o.soz="Boş kalan yerleri say.";
    else if(o.as===0)o.soz=o.tip==="dogru"?"Evet! Önce incileri toplarız.":"Önce incileri toplarız.";
    else o.soz=o.tip==="dogru"?`Kesede ${v.cevap} incilik yer kaldı!`:"Boş yerleri birlikte sayalım."},
  ciz(x,S){const v=S.v,t=S.t,o=S.olay,K=S.kes;Z.kum(x,FW,KUMY,FH);
    x.save();x.fillStyle="rgba(10,40,80,.2)";x.beginPath();x.roundRect(7,8,348,27,6);x.fill();x.fillStyle="#fffef8";x.beginPath();x.roundRect(6,6,348,27,6);x.fill();x.strokeStyle="#c9d6ea";x.lineWidth=1;x.beginPath();x.moveTo(98,9);x.lineTo(98,30);x.moveTo(192,9);x.lineTo(192,30);x.stroke();
    x.fillStyle="#8a94a8";for(let i=0;i<17;i++){x.beginPath();x.arc(17+i*20.4,6,2.4,0,TAU);x.fill()}x.restore();
    [`1. dalış: ${v.a}`,`2. dalış: ${v.b}`,`Kese: ${v.kap} inci sığar`].forEach((s,i)=>Z.yazi(x,s,ID[i].x+ID[i].w/2,21,13,"#1f3a6e",{max:ID[i].w-6}));
    ID.forEach(B=>Z.tahta(x,B));
    let u=0;if(S.coz[1])u=Z.yum((t-S.coz[1])/40);else if(o&&o.tip==="yanlis"&&o.as===1){const e=t-o.t;u=e<40?Z.yum(e/40):e<200?1:e<236?1-Z.yum((e-200)/36):0}
    const yuva=i=>{x.beginPath();x.roundRect(K.x0+i*IW-1.5,K.top-1.5,4*IR+3,10*IR+3,5);x.stroke()};
    x.save();x.strokeStyle="rgba(255,255,255,.6)";x.setLineDash([3,3]);x.lineWidth=1.2;for(let i=0;i<K.n;i++)yuva(i);x.restore();
    if(o&&o.tip==="yanlis"&&o.as===0&&o.yol==="kapekle"&&t-o.t<160&&Math.floor((t-o.t)/12)%2===0){x.save();x.strokeStyle="#ffd85c";x.lineWidth=3;x.beginPath();x.roundRect(ID[2].x+3,ID[2].y+3,ID[2].w-6,ID[2].h-6,8);x.stroke();x.restore()}
    if(u>=1){const yesil=!!S.coz[1];x.save();x.globalAlpha=.55+.45*Math.sin(t/7);x.strokeStyle=yesil?"#7dffb0":"#ffd85c";x.lineWidth=2.2;
      if(K.L>0)for(let j=K.L;j<10;j++){x.beginPath();x.arc(K.x0+K.T*IW+IR+(j%2)*2*IR,K.top+IR+Math.floor(j/2)*2*IR,IR-1,0,TAU);x.stroke()}
      for(let i=K.T+(K.L>0?1:0);i<K.n;i++)yuva(i);x.restore();
      if(yesil&&t-S.coz[1]>50)Z.hap(x,v.cevap+" boş yer",ID[2].x+ID[2].w/2,ID[2].y+ID[2].h-11,12,{pd:7})}
    const sol=o&&o.tip==="yanlis"&&o.as===0&&o.yol==="cikar"&&t-o.t<150?(.35+.3*Math.abs(Math.sin((t-o.t)/10))):1;
    S.inc.forEach(q=>{const px=lerp(q.sx,q.tx,u),py=lerp(q.sy,q.ty,u);x.save();if(q.b===0&&sol<1)x.globalAlpha=sol;if(q.d)Z.inciOn(x,px,py,IR);else Z.inci(x,px,py,IR);x.restore()});
    if(S.coz[0]&&u<.05){const nb=1+.08*Math.sin(t/9);x.save();x.strokeStyle="#ffd85c";x.lineWidth=3;x.beginPath();x.roundRect(3,37,190,114,12);x.stroke();x.translate(98,94);x.scale(nb,nb);x.fillStyle="#ffd85c";x.beginPath();x.arc(0,0,11,0,TAU);x.fill();x.strokeStyle="#7a5a00";x.lineCap="round";x.beginPath();x.moveTo(-5,0);x.lineTo(5,0);x.moveTo(0,-5);x.lineTo(0,5);x.stroke();x.restore()}
    oktiSoz(x,S,280)}};
/* B (yeni): Ajan 1'in Dalgıcın Defteri sahnesiyle aynı dünya: gözlüklü yüzücü, tekne, kese (para torbası), altın destesi (10) ve tek altın, sandıkta yuvalar */
Z._deste={};
Z.deste=(x,cx,cy,al,sp)=>{sp=sp||"hr_coin";const im=Z.im(sp);if(!im)return;if(!Z._deste[sp]){const c=document.createElement("canvas");c.width=52;c.height=176;const y=c.getContext("2d");for(let k=0;k<10;k++)y.drawImage(im,0,176-34-k*15.6,52,34);Z._deste[sp]=c}x.save();if(al!=null)x.globalAlpha*=al;x.drawImage(Z._deste[sp],cx-6.5,cy-22,13,44);x.restore()};
const AY=[58,104],SY=150,AX0=44;
SAHNE.altin={
  kur(S){const v=S.v,n=v.kap/10,sx0=150,I=[];let s=0,l=0;const T=Math.floor(v.a/10)+Math.floor(v.b/10);
    [v.a,v.b].forEach((q,bi)=>{const t=Math.floor(q/10),e=q%10;for(let i=0;i<t;i++)I.push({d:1,sx:AX0+i*16,sy:AY[bi],tx:sx0+s*17,ty:SY,b:bi}),s++;for(let k=0;k<e;k++)I.push({d:0,sx:AX0+t*16+8+k*21,sy:AY[bi],tx:sx0+T*17,ty:SY+19.6-l*4.36,b:bi}),l++});
    if(v.tema){const say=[0,0],tn=[0,0],bn=[0,0];I.forEach(q=>{const t0=Math.floor((q.b?v.b:v.a)/10);if(q.d){q.sx=AX0+8+tn[q.b]++*27}else{const k=bn[q.b]++;q.sx=AX0+8+t0*27+8+(k%4)*23;q.sy=AY[q.b]+(k<4?-11:11)}})}
    S.alt=I;S.san={n,sx0,T,L:l}},
  olay(S){const v=S.v,o=S.olay,a0=S.u.asama[0];
    const M=v.tema;if(M){if(o.tip==="yanlis"&&o.as===0){o.yol=a0.yollar[o.i];o.soz=o.yol==="cikar"?"Çıkarırsak yolcu azalır. Oysa hepsi vapura binecek.":`Vapur şimdi boş. ${v.kap}, koltuk sayısı.`}else if(o.tip==="yanlis")o.soz="Boş kalan yerleri say.";else if(o.as===0)o.soz=(o.tip==="dogru"?"Evet! ":"")+"Önce biletleri toplarız.";else o.soz=o.tip==="dogru"?`Vapurda ${v.cevap} kişilik yer kaldı!`:"Boş yerleri birlikte sayalım.";return}
    if(o.tip==="yanlis"&&o.as===0){o.yol=a0.yollar[o.i];o.soz=o.yol==="cikar"?"Çıkarırsak altın azalır. Oysa hepsi sandığa girecek.":`Sandık şimdi boş. ${v.kap}, alabileceği altın sayısı.`}
    else if(o.tip==="yanlis")o.soz="Boş kalan yuvaları say.";
    else if(o.as===0)o.soz=o.tip==="dogru"?"Evet! Önce altınları toplarız.":"Önce altınları toplarız.";
    else o.soz=o.tip==="dogru"?`Sandıkta ${v.cevap} altınlık yer kaldı!`:"Boş yuvaları birlikte sayalım."},
  ciz(x,S){const v=S.v,t=S.t,o=S.olay,K=S.san,M=v.tema;
    if(M){x.save();x.fillStyle="#bfe9fb";x.fillRect(0,0,FW,FH);x.fillStyle="#3aa0d8";x.fillRect(0,170,FW,FH-170);x.fillStyle="#b98a55";x.fillRect(0,172,FW,10);x.restore()}
    if(!M){x.save();x.fillStyle="rgba(255,255,255,.35)";x.fillRect(0,0,FW,24);x.strokeStyle="#8a6a3a";x.lineWidth=2;x.beginPath();x.moveTo(322,24);x.lineTo(322,SY-26);x.stroke();x.restore();
    Z.spr(x,"hr_person_swimming",262,17+Math.sin(t/20)*1.2,30);Z.spr(x,"e_1f6e5",322,15+Math.sin(t/24)*1.2,32);
    Z.kum(x,FW,180,FH)}
    let u=0;if(S.coz[1])u=Z.yum((t-S.coz[1])/40);else if(o&&o.tip==="yanlis"&&o.as===1){const e=t-o.t;u=e<40?Z.yum(e/40):e<200?1:e<236?1-Z.yum((e-200)/36):0}
    // keseler
    [v.a,v.b].forEach((q,bi)=>{Z.panel(x,6,AY[bi]-23,240,46,{zemin:"rgba(255,255,255,.2)",r:10});Z.spr(x,M?M.torba:"hr_money_bag",22,AY[bi],30);Z.hap(x,(bi+1)+(M?". iskele: ":". kese: ")+q,300,AY[bi],13,{pd:8})});
    if(S.coz[0]&&u<.05){x.save();x.strokeStyle="#ffd85c";x.lineWidth=3;x.beginPath();x.roundRect(3,AY[0]-26,246,98,12);x.stroke();const nb=1+.08*Math.sin(t/9);x.translate(232,81);x.scale(nb,nb);x.fillStyle="#ffd85c";x.beginPath();x.arc(0,0,11,0,TAU);x.fill();x.strokeStyle="#7a5a00";x.lineCap="round";x.beginPath();x.moveTo(-5,0);x.lineTo(5,0);x.moveTo(0,-5);x.lineTo(0,5);x.stroke();x.restore()}
    // sandık ve yuvaları
    const SB={x:56,y:SY-27,w:298,h:54};x.save();x.fillStyle="rgba(10,40,80,.22)";x.beginPath();x.roundRect(SB.x+1,SB.y+3,SB.w,SB.h,9);x.fill();const g=x.createLinearGradient(0,SB.y,0,SB.y+SB.h);g.addColorStop(0,M?"#ffffff":"#d3a165");g.addColorStop(1,M?"#eef4fb":"#b57c40");x.fillStyle=g;x.beginPath();x.roundRect(SB.x,SB.y,SB.w,SB.h,9);x.fill();x.strokeStyle=M?"#1f4f8f":"#6e4520";x.lineWidth=2;x.stroke();x.restore();
    if(M){Z.spr(x,M.gemi,28,SY-12,44);Z.yazi(x,"Vapur",100,SY-9,13,"#1f4f8f");Z.yazi(x,v.kap+" koltuk",100,SY+9,12,"#1f4f8f")}else{Z.yazi(x,"Sandık",102,SY-9,13,"#4a2c0a");Z.yazi(x,v.kap+" altın alır",102,SY+9,12,"#4a2c0a")}
    const yuva=(i,renk,w)=>{x.save();x.setLineDash(renk?[]:[3,3]);x.strokeStyle=renk||"rgba(90,60,20,.75)";x.lineWidth=w||1.6;x.fillStyle="rgba(255,255,255,.28)";x.beginPath();x.roundRect(K.sx0+i*17-7.5,SY-23,15,46,4);x.fill();x.stroke();x.restore()};
    for(let i=0;i<K.n;i++)yuva(i);
    if(o&&o.tip==="yanlis"&&o.as===0&&o.yol==="kapekle"&&t-o.t<160&&Math.floor((t-o.t)/12)%2===0)Z.halka(x,SB,"#ffd85c",3);
    if(u>=1){const renk=S.coz[1]?"#2fd27c":"#ffb020";x.save();x.globalAlpha=.6+.4*Math.sin(t/7);for(let i=K.T+(K.L>0?1:0);i<K.n;i++)yuva(i,renk,2.6);
      if(K.L>0){x.strokeStyle=renk;x.lineWidth=2.4;x.beginPath();x.roundRect(K.sx0+K.T*17-7.5,SY-23,15,46-K.L*4.36-2,4);x.stroke()}x.restore();
      if(S.coz[1]&&t-S.coz[1]>50)Z.hap(x,v.cevap+" boş yer",K.sx0+K.n*17+34,SY,12,{pd:7})}
    const sol=o&&o.tip==="yanlis"&&o.as===0&&o.yol==="cikar"&&t-o.t<150?(.35+.3*Math.abs(Math.sin((t-o.t)/10))):1;
    S.alt.forEach(q=>{const px=lerp(q.sx,q.tx,u),py=lerp(q.sy,q.ty,u),al=q.b===0&&sol<1?sol:null;const bs=M?M.birim:"hr_coin";if(M&&u<.45){const a2=(al==null?1:al)*(1-u/.45);if(q.d){Z.spr(x,bs,px,py,28,{alpha:a2});x.save();x.globalAlpha=a2;Z.hap(x,"10",px+5,py+11,10,{pd:3});x.restore()}else Z.spr(x,bs,px,py,23,{alpha:a2});return}
      if(q.d)Z.deste(x,px,py,al,bs);else{const s=lerp(20,13,u);x.save();x.translate(px,py);x.scale(1,lerp(1,.55,u));Z.spr(x,bs,0,0,s,{alpha:al});x.restore()}});
    oktiSoz(x,S,290)}};
// günlük hayat: vapur ve iskele — iki iskelede satılan biletler (10'luk deste + tek bilet), vapurun alabildiği yolcu
Z.finVapur=(g,r)=>{const u=Z.finSandik(g,r),v=u.veri,a=u.asama;v.tema={birim:"e_1f3ab",torba:"hr_triangular_flag",gemi:"e_1f6a2"};u.baglam="İki iskelede bilet alan yolcular vapura binecek.";
  a[0].siklar=a[0].siklar.map(s=>s.replace("İki kesenin altınlarını","İki iskelenin biletlerini"));a[0].ipucu="Bütün yolcular vapura binecek. Önce kaç yolcu olduğunu bulmalıyız.";a[0].aciklama="Önce iki iskelenin biletlerini toplarız.";a[0].cevapTxt="önce iki iskelenin biletlerini toplarız";
  a[1].soru="Vapurda kaç kişilik boş yer kalır?";a[1].ipucu="Önce iki iskeleyi topla. Sonra vapurun alabildiği sayıdan çıkar.";a[1].aciklama=a[1].aciklama.replace("Sandıkta","Vapurda").replace("altınlık","kişilik");return u};
/* ---------- B (günlük hayat) · Balıkçı tezgâhı: iki teknenin balıkları (onluk buz kasası 2×5 + tek balıklar), tezgâhta 10'luk yuvalar ---------- */
const TZ={AY:[22,64],X0:62,KW:64,KH:29,SX:150,SY:104,yuva:s=>({x:150+(s%3)*66,y:104+Math.floor(s/3)*31}),goz:k=>({x:8.2+(k%5)*11.9,y:8+Math.floor(k/5)*13})};
const tzKasa=(x,X,Y,n,o)=>{o=o||{};x.save();if(o.al!=null)x.globalAlpha*=o.al;x.fillStyle=o.bos?"rgba(255,255,255,.3)":"#dff3fb";x.strokeStyle=o.renk||(o.bos?"rgba(80,50,15,.8)":"#3b7ea6");x.lineWidth=o.w||1.6;if(o.bos&&!o.renk)x.setLineDash([3,3]);x.beginPath();x.roundRect(X,Y,TZ.KW,TZ.KH,5);x.fill();x.stroke();x.setLineDash([]);
  for(let k=0;k<10;k++){const g=TZ.goz(k);if(k<n)Z.spr(x,"hr_fish",X+g.x,Y+g.y,13);else if(o.goz){x.strokeStyle=o.renk||"rgba(80,50,15,.6)";x.lineWidth=1.2;x.beginPath();x.ellipse(X+g.x,Y+g.y,4.6,3.6,0,0,TAU);x.stroke()}}x.restore()};
SAHNE.tezgah={
  kur(S){const v=S.v,I=[];let s=0,l=0;const T=Math.floor(v.a/10)+Math.floor(v.b/10);
    [v.a,v.b].forEach((q,bi)=>{const tn=Math.floor(q/10),e=q%10,cy=TZ.AY[bi];for(let i=0;i<tn;i++){const y=TZ.yuva(s++);I.push({d:1,sx:TZ.X0+i*66,sy:cy-14.5,tx:y.x,ty:y.y,b:bi})}
      for(let k=0;k<e;k++){const y=TZ.yuva(T),g=TZ.goz(l++);I.push({d:0,sx:TZ.X0+tn*66+12+(k%4)*20,sy:cy+(e<=4?0:k<4?-10:10),tx:y.x+g.x,ty:y.y+g.y,b:bi})}});
    S.alt=I;S.san={n:v.kap/10,T,L:l}},
  olay(S){const v=S.v,o=S.olay,a0=S.u.asama[0];
    if(o.tip==="yanlis"&&o.as===0){o.yol=a0.yollar[o.i];o.soz=o.yol==="cikar"?"Çıkarırsak balık azalır. Hepsi konacak.":`Tezgâh şimdi boş. ${v.kap} balıklık yeri var.`}
    else if(o.tip==="yanlis")o.soz="Boş kalan yerleri say.";
    else if(o.as===0)o.soz=(o.tip==="dogru"?"Evet! ":"")+"Önce balıkları toplarız.";
    else o.soz=o.tip==="dogru"?`Tezgâhta ${v.cevap} balıklık yer kaldı!`:"Boş yerleri birlikte sayalım."},
  ciz(x,S){const v=S.v,t=S.t,o=S.olay,K=S.san;
    let u=0;if(S.coz[1])u=Z.yum((t-S.coz[1])/40);else if(o&&o.tip==="yanlis"&&o.as===1){const e=t-o.t;u=e<40?Z.yum(e/40):e<200?1:e<236?1-Z.yum((e-200)/36):0}
    // rıhtım zemini ve iki tekne şeridi (tekne suda, balıklar iskele tahtasında)
    x.save();x.fillStyle="#f3ead8";x.fillRect(0,0,FW,FH);x.fillStyle="#d8c7a3";x.fillRect(0,196,FW,FH-196);
    [v.a,v.b].forEach((q,bi)=>{const cy=TZ.AY[bi];x.fillStyle="#9fdcf5";x.beginPath();x.roundRect(4,cy-20,352,40,10);x.fill();x.fillStyle="#b98a55";x.beginPath();x.roundRect(58,cy+15,294,5,2);x.fill()});x.restore();
    [v.a,v.b].forEach((q,bi)=>{const cy=TZ.AY[bi];Z.spr(x,bi?"e_1f6e5":"hr_sailboat",30,cy-8+Math.sin(t/22+bi)*1,24);Z.hap(x,q+" balık",30,cy+11,12,{pd:3})});
    if(S.coz[0]&&u<.05){x.save();x.strokeStyle="#ffb020";x.lineWidth=3;x.beginPath();x.roundRect(2,TZ.AY[0]-22,356,86,12);x.stroke();const nb=1+.08*Math.sin(t/9);x.translate(344,43);x.scale(nb,nb);x.fillStyle="#ffd85c";x.beginPath();x.arc(0,0,11,0,TAU);x.fill();x.strokeStyle="#7a5a00";x.lineCap="round";x.beginPath();x.moveTo(-5,0);x.lineTo(5,0);x.moveTo(0,-5);x.lineTo(0,5);x.stroke();x.restore()}
    // tezgâh: ahşap tabla, ayaklar, başlık, yuvalar
    const SB={x:144,y:86,w:210,h:84};x.save();x.fillStyle="#8a5a2b";x.fillRect(154,170,8,28);x.fillRect(336,170,8,28);x.fillRect(154,182,190,4);const g=x.createLinearGradient(0,SB.y,0,SB.y+SB.h);g.addColorStop(0,"#d3a165");g.addColorStop(1,"#b57c40");x.fillStyle=g;x.beginPath();x.roundRect(SB.x,SB.y,SB.w,SB.h,8);x.fill();x.strokeStyle="#6e4520";x.lineWidth=2;x.stroke();x.restore();
    Z.yazi(x,"Tezgâh: "+v.kap+" balıklık yer",SB.x+SB.w/2,95,12,"#fff",{kenar:"#5a3410"});
    if(o&&o.tip==="yanlis"&&o.as===0&&o.yol==="kapekle"&&t-o.t<160&&Math.floor((t-o.t)/12)%2===0)Z.halka(x,SB,"#ffd85c",3);
    const son=u>=1,renk=son?(S.coz[1]?"#18a058":"#ff8a00"):null,nab=son?.65+.35*Math.sin(t/7):1;
    for(let i=0;i<K.n;i++){const y=TZ.yuva(i),bos=i>=K.T+(K.L>0?1:0),kismi=i===K.T&&K.L>0;tzKasa(x,y.x,y.y,0,{bos:1,goz:son&&(bos||kismi),renk:son&&(bos||kismi)?renk:null,w:son&&(bos||kismi)?2.6:1.6,al:son&&bos?nab:1})}
    if(S.coz[1]&&t-S.coz[1]>50)Z.hap(x,v.cevap+" boş yer",92,112,13,{pd:7});
    const sol=o&&o.tip==="yanlis"&&o.as===0&&o.yol==="cikar"&&t-o.t<150?(.35+.3*Math.abs(Math.sin((t-o.t)/10))):1;
    Z.nesne(x,"hr_person_standing_l",112,202,70);
    S.alt.forEach(q=>{const px=lerp(q.sx,q.tx,u),py=lerp(q.sy,q.ty,u),al=q.b===0&&sol<1?sol:null;if(q.d)tzKasa(x,px,py,10,{al});else Z.spr(x,"hr_fish",px,py,lerp(20,13,u),al!=null?{alpha:al}:null)});
    Z.okti(x,FW,34,FH-4,42,{mood:S.locked?"wow":(S.olay&&S.olay.tip==="yanlis"?"think":"happy"),hop:S.locked?S.t-S.okT:0});if(S.olay&&S.olay.soz)Z.hap(x,S.olay.soz,252,186,11.5,{pd:6})}};
Z.finTezgah=(g,r)=>{const u=Z.finSandik(g,r),a=u.asama;u.kalip="tezgah";u.baglam="Balıkçı iki teknenin balıklarını tezgâha dizecek.";
  a[0].siklar=a[0].siklar.map(s=>s.replace("İki kesenin altınlarını","İki teknenin balıklarını"));a[0].ipucu="Bütün balıklar tezgâha konacak. Önce kaç balık olduğunu bulmalıyız.";a[0].aciklama="Önce iki teknenin balıklarını toplarız.";a[0].cevapTxt="önce iki teknenin balıklarını toplarız";
  a[1].soru="Tezgâhta kaç balıklık boş yer kalır?";a[1].ipucu="Önce iki tekneyi topla. Sonra tezgâhın alabildiği sayıdan çıkar.";a[1].aciklama=a[1].aciklama.replace("Sandıkta","Tezgâhta").replace("altınlık","balıklık");return u};
Z.FIN.dhata=(g,r)=>window.zb2FinalGunluk===false?Z.finSandik(g,r):window.zb2FinalGunluk==="vapur"?Z.finVapur(g,r):Z.finTezgah(g,r);
Z.finSandik=(g,r)=>{let a,b,kap,c;for(let i=0;i<300;i++){a=Z.ri(r,21,37);b=Z.ri(r,11,Math.min(28,a-5));kap=Z.sec(r,[50,60]);c=kap-a-b;if(a%10===0||b%10===0||a%10+b%10>9||a%10>8||c<6||c>35)continue;if(new Set([c,a+b,kap-a]).size<3)continue;break}
  const yol=Z.karis(r,[["topla","İki kesenin altınlarını toplarız."],["cikar",`${Z.ek(a,"den")} ${Z.ek(b,"i")} çıkarırız.`],["kapekle",`${kap} ile ${Z.ek(a,"i")} toplarız.`]]),yan=Z.karis(r,[c+10,kap-a,a+b].concat(c>12?[c-10,c-10]:[])).filter((q,i,A)=>q!==c&&A.indexOf(q)===i).slice(0,2),say=[c].concat(yan).sort((p,q)=>p-q);
  return{tur:"B",kalip:"altin",baglam:"Dalgıç iki kese altını sandığa koyacak.",veri:{a,b,kap,cevap:c},
    asama:[{soru:"Kalan boş yeri bulmak için önce ne yapmalıyız?",siklar:yol.map(y=>y[1]),yollar:yol.map(y=>y[0]),dogru:yol.findIndex(y=>y[0]==="topla"),ipucu:"Bütün altınlar sandığa girecek. Önce kaç altın olduğunu bulmalıyız.",aciklama:"Önce iki kesenin altınlarını toplarız.",cevapTxt:"önce iki kesenin altınlarını toplarız"},
           {soru:"Sandıkta kaç altınlık boş yer kalır?",siklar:say.map(String),dogru:say.indexOf(c),ipucu:"Önce iki keseyi topla. Sonra sandığın alabileceği sayıdan çıkar.",aciklama:`${a} + ${b} = ${a+b}. Sandıkta ${kap} − ${a+b} = ${c} altınlık yer kalır.`}],
    ozet:`${a} + ${b} = ${a+b}, ${kap} − ${a+b} = ${c}`}};

/* ---------- C · Dalga Örüntüsü: sayılı dalgalar, yengeç eşit adımlarla kayaya gider ---------- */
SAHNE.dalga={
  olay(S){const v=S.v,o=S.olay,a0=S.u.asama[0],a1=S.u.asama[1],mx=v.seq[4];
    if(o.tip==="yanlis"&&o.as===0){o.deger=+a0.siklar[o.i];o.soz="Artışlar eşit olmadı."}
    else if(o.tip==="yanlis"){o.yol=a1.yollar[o.i];o.soz=o.yol==="enbuyuk"?`En büyük sayı ${mx}. Bu, kuralı göstermez.`:"Hepsi iki basamaklı. Bu, kuralı göstermez."}
    else if(o.as===0)o.soz=o.tip==="dogru"?"Sayı yerine oturdu!":`Boş ${v.plaj?"tabelaya":"dalgaya"} ${v.seq[v.bos]} gelir.`;
    else o.soz=o.tip==="dogru"?(v.plaj?"Artış hep aynı: yengeç kovaya ulaştı!":"Artış hep aynı: yengeç kayaya ulaştı!"):"Artışa bakarız: hep aynı."},
  ciz(x,S){const v=S.v,t=S.t,o=S.olay,px=i=>34+i*62,TY=v.plaj?96:58,TW=48,TH=32;if(v.plaj){x.save();x.fillStyle="#bfe9fb";x.fillRect(0,0,FW,FH);x.fillStyle="#3aa0d8";x.fillRect(0,34,FW,30);x.restore();Z.kum(x,FW,58,FH)}else Z.kum(x,FW,KUMY+4,FH);
    const yan0=o&&o.tip==="yanlis"&&o.as===0&&t-o.t<260,deg=i=>i===v.bos?(S.coz[0]?v.seq[i]:yan0?o.deger:null):v.seq[i];
    for(let i=0;i<5;i++){const sal=Math.sin(t/20+i)*1.5,cx=px(i);
      if(v.plaj){Z.spr(x,"e_26f1",cx,TY-34,56);x.save();x.fillStyle="#8a5a2b";x.fillRect(cx-2,TY+TH,4,14);x.restore()}else{x.save();x.fillStyle="#bfe9fb";x.beginPath();x.moveTo(cx-34,TY+TH+22);x.quadraticCurveTo(cx-16,TY+TH-2+sal,cx,TY+TH+2+sal);x.quadraticCurveTo(cx+16,TY+TH-2+sal,cx+34,TY+TH+22);x.closePath();x.fill();x.restore()}
      const bos=i===v.bos&&!S.coz[0],d=deg(i),hal=o&&o.tip==="yanlis"&&o.as===1&&t-o.t<200&&(o.yol==="ikibas"||i===4);
      x.save();x.fillStyle=bos?"rgba(255,255,255,.35)":"#fff";x.strokeStyle=bos?"#ffd85c":"#9cc7f0";x.lineWidth=bos?2.5:2;if(bos)x.setLineDash([5,4]);x.beginPath();x.roundRect(cx-TW/2,TY+sal,TW,TH,10);x.fill();x.stroke();x.restore();
      Z.yazi(x,d==null?"?":d,cx,TY+TH/2+sal,17,d==null?"#ffe27a":bos?"#ff9f43":"#1f4f8f");
      if(hal)Z.halka(x,{x:cx-TW/2,y:TY+sal,w:TW,h:TH},"#ffd85c",3)}
    // artış yayları
    const e1=S.coz[1]?t-S.coz[1]:-1;
    for(let j=0;j<4;j++){let goster=false,renk="#fff",yz="";if(e1>=0&&e1>=(j+1)*24){goster=true;yz="+"+v.d}else if(yan0&&t-o.t>14){const a=deg(j),b=deg(j+1);goster=true;yz="+"+(b-a);if(b-a!==v.d)renk="#ffb347"}
      if(goster)Z.yay(x,px(j),px(j+1),TY+2,{h:9,renk,yazi:yz,px:13,yaziRenk:renk})}
    // kaya ve yengeç
    Z.nesne(x,v.plaj?"hr_bucket":"hr_rock",326,FH-6,38);
    let cx=px(0),cy=TY+2;if(e1>=0){const k=Math.min(5,Math.floor(e1/24)),f=Z.sinir((e1-k*24)/24,0,1);if(k<4){cx=lerp(px(k),px(k+1),f);cy=TY+2-Math.sin(f*Math.PI)*16}else if(k===4){cx=lerp(px(4),326,f);cy=lerp(TY+2,FH-40,f)-Math.sin(f*Math.PI)*14}else{cx=326;cy=FH-40-Math.abs(Math.sin(e1/7))*5}}
    else cx+=Math.sin(t/24)*2;
    Z.nesne(x,"hr_crab",cx,cy,26,{golge:false});
    oktiSoz(x,S,250)}};
// günlük hayat: plajdaki şemsiye numaraları
Z.finPlaj=(g,r)=>{const u=Z.finDalga(g,r),a=u.asama;u.veri.plaj=1;u.baglam="Plajdaki şemsiyeler bir kurala göre numaralanmış.";a[0].soru="Boş tabelaya hangi sayı yazılmalı?";a[0].ipucu="İki komşu şemsiyenin farkına bak. Boş tabelada da aynı fark olmalı.";a[0].aciklama=a[0].aciklama.replace("Her dalgada","Her şemsiyede").replace("Boş dalgaya","Boş tabelaya");a[0].cevapTxt=a[0].cevapTxt.replace("dalgaya","tabelaya");
  a[1].siklar=a[1].siklar.map(s=>s.replace("Dalgadan dalgaya","Şemsiyeden şemsiyeye"));return u};
Z.FIN.ddalga=(g,r)=>window.zb2FinalGunluk===false?Z.finDalga(g,r):Z.finPlaj(g,r);
Z.finDalga=(g,r)=>{const d=Z.sec(r,[3,4,5]),b0=Z.ri(r,21,58),seq=[0,1,2,3,4].map(i=>b0+i*d),bos=Z.ri(r,1,3),ans=seq[bos],prev=seq[bos-1];
  const ad=Z.karis(r,[prev+1,prev+2,ans-1,ans+1,ans+2,ans+1].filter((q,i,A)=>q!==ans&&!seq.includes(q)&&A.indexOf(q)===i)).slice(0,2),say=[ans].concat(ad).sort((p,q)=>p-q);
  const yol=Z.karis(r,[["artis","Dalgadan dalgaya artış aynı mı diye bakarız."],["enbuyuk","En büyük sayı mı diye bakarız."],["ikibas","Sayı iki basamaklı mı diye bakarız."]]);
  return{tur:"C",kalip:"dalga",baglam:"Dalgalardaki sayılar bir kurala göre dizilmiş.",veri:{seq,bos,d},
    asama:[{soru:"Boş dalgaya hangi sayı gelmeli?",siklar:say.map(String),dogru:say.indexOf(ans),ipucu:"İki komşu dalganın farkına bak. Boş dalgada da aynı fark olmalı.",aciklama:`Her dalgada ${d} artıyor. Boş dalgaya ${ans} gelir.`,cevapTxt:`boş dalgaya ${ans} gelir`},
           {soru:"Doğru olduğunu nasıl anlarız?",siklar:yol.map(y=>y[1]),yollar:yol.map(y=>y[0]),dogru:yol.findIndex(y=>y[0]==="artis"),ipucu:"Kural neydi? Kuralın sürdüğünü gösteren yolu seç.",aciklama:"Artış hep aynıysa kural sürüyor demektir."}],
    ozet:`${seq.join(", ")}: hep ${d} artıyor`}};

/* ---------- final kartı: sekmeler + sahne + bağlam + soru + şıklar ---------- */
function finStil(){if(document.getElementById("zb2-fin-stil"))return;const s=document.createElement("style");s.id="zb2-fin-stil";s.textContent=`
body.zb2-fin #screen-play .banner{align-items:center;padding-top:8px;padding-bottom:8px}
body.zb2-fin #screen-play .banner>div:first-child{flex:1;min-width:0}
body.zb2-fin #screen-play .banner-side{flex-direction:row;align-items:center;gap:6px}
#zb2sekme{display:flex;gap:6px}
#zb2sekme>span{flex:1;text-align:center;padding:9px 4px;border-radius:12px;background:#e6defc;color:#6b4fd8;font:800 15px/1.1 Nunito,sans-serif;white-space:nowrap}
#zb2sekme>span.on{background:#6a3fe0;color:#fff}
#zb2fin{padding:0 12px 10px;text-align:left;width:100%;box-sizing:border-box}
#zb2fin .zb2-baglam{margin:7px 0 1px;font:600 13.5px/1.3 Nunito,sans-serif;color:#55506e}
#zb2fin .zb2-soru{margin:0 0 8px;font:700 17px/1.25 var(--display);color:#1f1b3a}
#zb2fin .zb2-sik{display:flex;gap:8px;width:100%}
#zb2fin .zb2-sik.alt{flex-direction:column;gap:6px}
#zb2fin .zb2-sik .zb2-opt{flex:1;min-width:0;min-height:48px;margin:0;padding:6px 8px;border:2.5px solid #7c4dff;background:#fff;color:#5a32d6;border-radius:14px;font:800 20px/1.1 Nunito,sans-serif}
#zb2fin .zb2-sik.alt .zb2-opt{min-height:42px;padding:8px 12px;text-align:left;font:700 15px/1.2 Nunito,sans-serif;color:#2b2a4a}
#zb2fin .zb2-sik .zb2-opt.den{border-style:dashed;border-color:#b9b2d6;color:#8d87a8;background:#f6f4fc}
#zb2fin .zb2-sik .zb2-opt.dog{background:#22b573;border-color:#168a55;color:#fff}`;document.head.appendChild(s)}
Z.finBaslat=function(f){const u=f._zb2fin,area=document.getElementById("area"),K=SAHNE[u.kalip];finStil();
  try{if(typeof cleanup==="function")cleanup()}catch(e){}
  const temizle=Z.motor({W:FW,H:FH,init(){},draw(x,S,A){K.ciz(x,S,A)}})(area),A=window._kA,S=A.S;A.bar.style.display="none";
  document.body.classList.add("zb2-fin");game._zb2Fin=true;cleanup=()=>{try{temizle()}catch(e){}document.body.classList.remove("zb2-fin")};
  const kap=document.createElement("div");kap.id="zb2fin";kap.innerHTML='<p class="zb2-baglam"></p><p class="zb2-soru"></p><div class="zb2-sik"></div>';area.appendChild(kap);kap.querySelector(".zb2-baglam").textContent=u.baglam;
  const AD=Z.FIN_AD[u.tur]||Z.FIN_AD.A,son=u.asama.length-1;let yanlisVar=false;
  const benim=()=>typeof game!=="undefined"&&game&&game.facts&&game.facts[game.i]===f;
  const sekme=()=>{const q=document.getElementById("q");if(q)q.innerHTML='<span id="zb2sekme">'+AD.map((s,i)=>'<span class="'+(i===S.as?"on":"")+'">'+s+"</span>").join("")+"</span>"};
  const asama=i=>{S.as=i;S.olay=null;const a=u.asama[i],uzun=a.siklar.some(s=>String(s).length>9),dug=[];let deneme=0,bitti=false;
    f._zb2as=i;f.hint=a.ipucu;f.a="zb2fin-"+i;if(i<son)f.stepTxt=a.cevapTxt||String(a.siklar[a.dogru]);else{delete f.stepTxt;f.ansTxt=u.ozet}
    f.q=u.baglam+" "+a.soru+(uzun?" "+a.siklar.join(" "):"");
    sekme();kap.querySelector(".zb2-soru").textContent=a.soru;const sk=kap.querySelector(".zb2-sik");sk.innerHTML="";sk.className="zb2-sik"+(uzun?" alt":"");
    const olay=(tip,j)=>{S.olay={tip,as:i,i:j,t:S.t};try{K.olay&&K.olay(S)}catch(e){zHata("olay",e)}};
    const ilerle=ms=>{const my=game;setTimeout(()=>{if(game!==my||!benim())return;setMsg("","");game.tries=yanlisVar?1:0;asama(i+1);try{fitStage(false)}catch(_){}},ms)};
    const karar=j=>{if(bitti||!benim())return;
      if(j===a.dogru){bitti=true;dug[j].classList.add("dog");S.coz[i]=S.t;olay("dogru",j);
        if(i<son){try{sfx.goal()}catch(_){}try{window.TKLT&&TKLT.ac()}catch(_){}setMsg("Doğru! Şimdi 2. aşama: "+AD[i+1]+".","good");ilerle(a.sure||1900)}
        else{S.locked=true;S.okT=S.t;try{sfx.goal()}catch(_){}try{confetti(S.parts,FW/2,70,26)}catch(_){}judge(f.a)}}
      else{deneme++;yanlisVar=true;dug[j].classList.add("den");S.badT=S.t;
        if(deneme<2){olay("yanlis",j);judge({});dug.forEach(b=>{b.dataset.tkltLock="1"})}
        else{bitti=true;dug[a.dogru].classList.add("dog");S.coz[i]=S.t;olay("goster",a.dogru);const acik="Doğrusu: "+(a.aciklama||a.siklar[a.dogru]);
          if(i<son){try{sfx.pop()}catch(_){}try{window.TKLT&&TKLT.ac()}catch(_){}setMsg(acik,"hint");ilerle(a.gosterSure||3600)}
          else{S.locked=true;S.okT=S.t;const _sm=setMsg;setMsg=function(){return _sm.call(this,acik,"good")};try{judge(f.a)}finally{setMsg=_sm}}}}};
    a.siklar.forEach((s,j)=>{const b=document.createElement("button");b.type="button";b.className="zb2-opt";b.textContent=String(s);b.onclick=()=>{if(game.kilit)return;karar(j)};sk.appendChild(b);dug.push(b)})};
  game.round=ff=>{if(!ff||!ff._zb2fin)return;S.f=ff;S.u=u;S.v=u.veri;S.locked=false;S.parts=[];S.coz=[0,0];S.badT=-1e9;S.olay=null;try{K.kur&&K.kur(S)}catch(e){zHata("kur",e)}asama(0)};
  game.round(f)};
// kancalar: yalnız bayrak açıkken ve üreteci olan oyunlarda; öbür günlerin finali eski hâliyle kalır
Z.FIN_SINIF={mtep2:2,dhata:2,ddalga:2};
if(typeof dailyFacts2==="function"&&!window.zb2DF){window.zb2DF=1;const _d=dailyFacts2;
  dailyFacts2=function(g,ds,id){const out=_d.apply(this,arguments);try{if(window.zb2FinalAcik===false||String(ds).slice(5,7)!=="01"||!Z.FIN[id]||(Z.FIN_SINIF[id]&&Z.FIN_SINIF[id]!==+g)||!Array.isArray(out)||out.length<5)return out;
    const u=Z.FIN[id](+g,Z.rng(ds+"|"+g+"|"+id+"|zb2fin"),Z.finTur(ds,g));if(!u||!SAHNE[u.kalip])return out;
    out[4]={q:u.baglam+" "+u.asama[0].soru,a:"zb2fin-0",t:"Sözel problem",lvl:"F",fin:true,hint:u.asama[0].ipucu,ansTxt:u.ozet,_zb2fin:u,celebMs:2600}}catch(e){zHata("final df",e)}return out}}
if(typeof nextRound==="function"&&!window.zb2NR){window.zb2NR=1;const _n=nextRound;
  nextRound=function(){let fin=false;try{const f=game&&game.facts&&game.facts[game.i];
      if(f&&f._zb2fin){fin=true;game.round=ff=>Z.finBaslat(ff)}
      else if(game&&game._zb2Fin){game._zb2Fin=false;try{if(typeof cleanup==="function")cleanup()}catch(e){}cleanup=ENGINES[game.g.id](document.getElementById("area"))}}catch(e){zHata("final nr",e)}
    const r=_n.apply(this,arguments);
    if(fin)try{const q=document.getElementById("q"),fp=q&&q.querySelector(".fin-pill");if(fp){if(fp.nextSibling&&fp.nextSibling.tagName==="BR")fp.nextSibling.remove();fp.remove()}}catch(e){}
    return r}}
}catch(e){zHata("final",e)}


})();