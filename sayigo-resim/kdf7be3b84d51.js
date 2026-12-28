/* =====================================================================================
   SÖZEL FİNAL (23 Aralık 2026, Barış + kullanıcı kararı)
   - 5. tur (final) kısa bir sözel problemdir: küçük hikâye + tek koşul + o günün becerisi.
   - 4 turu ilk denemede doğru yapan (game.score===4) İKİ ADIMLI finali görür; diğerleri TEK ADIM.
   - İki adım ayrı ayrı gelir: önce 1. soru, cevaplayınca 2. soru. Sayılar 3.–4. turu aşmaz, MEB sınırı korunur.
   - Yönerge: 1–2. sınıf ≤15, 3–4. sınıf ≤20 kelime (adım başına).
   - Kapsam SOZEL_KAPSAM; bir oyunun üreteci yoksa eski (sade) final aynen oynanır.
   ===================================================================================== */
;(function(){
const SOZEL_KAPSAM=window.SOZEL_KAPSAM||{"01":[1,2,3,4]};
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),sec=a=>a[Math.floor(Math.random()*a.length)];
const karis=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const LIM={1:20,2:100,3:1000,4:999999};
function secenek(a,g,n){if(typeof a!=="number")return null;const s=new Set([a]);const d=a<=20?[1,2,-1,-2,3]:a<=100?[1,2,10,-1,-10]:[10,100,-10,-100,1];let t=0;while(s.size<(n||3)&&t<60){t++;const v=a+sec(d);if(v>=0&&v<=LIM[g])s.add(v)}return karis([...s])}
// ---------- üreteçler: (g, facts) => {sp, tek:{q,s,a,sec}, iki:[{q,s,a,sec},{q,s,a,sec}]}
//   q: üstte görünen hikâye (kısa), s: kartta büyük yazan soru, a: cevap, sec: seçenekler (sayı ya da yazı)
const SZ=window.SOZEL_URET=window.SOZEL_URET||{};
// 1 Ocak · Kabarcık Ritmi (geriye/ileri sayma)
SZ.kabarcik=g=>{const lim=g===1?20:100,b=g===1?ri(9,lim):ri(40,95),ad=g===1?1:sec([1,10]);
  return{sp:"baloncuk",
   tek:{q:`Okti'nin ${b} kabarcığı var.`,s:`${ad} kabarcık patladı. Kaç kabarcık kaldı?`,a:b-ad,sec:secenek(b-ad,g),gorsel:{tur:"sil",sp:"baloncuk",n:b,k:ad}},
   iki:[{q:`Okti'nin ${b} kabarcığı var.`,s:`${ad} kabarcık patladı. Kaç kabarcık kaldı?`,a:b-ad,sec:secenek(b-ad,g),gorsel:{tur:"sil",sp:"baloncuk",n:b,k:ad}},
        {q:`Şimdi ${b-ad} kabarcık var.`,s:`${ad} kabarcık daha patladı. Kaç kabarcık kaldı?`,a:b-2*ad,sec:secenek(b-2*ad,g),gorsel:{tur:"sil",sp:"baloncuk",n:b-ad,k:ad}}]}};
// 2 Ocak · Deniz Kabuğu Ayna (simetri)
SZ.dkatla=g=>{const n=ri(2,g===1?5:8),yon=sec(["solunda","sağında"]),ters=yon==="solunda"?"Sağda":"Solda";
  return{sp:"e_1f41a",
   tek:{q:`Aynanın ${yon} bir kırmızı kabuk var.`,s:"Kabuğun aynadaki görüntüsü hangi tarafta?",a:ters,sec:["Solda","Sağda"],gorsel:{tur:"ayna",sp:"e_1f41a",n:1,sol:yon==="solunda"}},
   iki:[{q:`Aynanın solunda ${n} kabuk var.`,s:"Aynada kaç kabuk görünür?",a:n,sec:secenek(n,g),gorsel:{tur:"ayna",sp:"e_1f41a",n,sol:true}},
        {q:`Aynanın ${yon} bir kırmızı kabuk var.`,s:"Kabuğun aynadaki görüntüsü hangi tarafta?",a:ters,sec:["Solda","Sağda"],gorsel:{tur:"ayna",sp:"e_1f41a",n:1,sol:yon==="solunda"}}]}};
// 3 Ocak · Mercan Tepsisi (ipucuyla yerleştirme)
SZ.mtep1=g=>{const C=["balık","yengeç","yıldız"];const o=karis([1,2,3]);const [b,y,z]=o;
  return{sp:"e_1f980",
   tek:{q:`Üç kare var. Balık ${b}. karede.`,s:`Yengeç ${z}. karede değil. Yengeç kaçıncı karede?`,a:y,sec:[1,2,3].filter(k=>k!==b),gorsel:{tur:"kare",dolu:{[b]:"e_1f41f"},yok:{[z]:"e_1f980"}}},
   iki:[{q:`Üç kare var. Balık ${b}. karede.`,s:`Yıldız ${y}. karede değil. Yıldız kaçıncı karede?`,a:z,sec:[1,2,3].filter(k=>k!==b),gorsel:{tur:"kare",dolu:{[b]:"e_1f41f"},yok:{[y]:"e_2b50"}}},
        {q:`Balık ${b}., yıldız ${z}. karede.`,s:"Yengeç boş kareye geçti. Yengeç kaçıncı karede?",a:y,sec:[1,2,3],gorsel:{tur:"kare",dolu:{[b]:"e_1f41f",[z]:"e_2b50"}}}]}};
// tek, parlak sabun kabarcığı (Fluent "kabarcıklar" simgesinde 3 kabarcık var; sayarken karışır)
function balonCiz(x,cx,cy,w){const r=w*.44;x.save();const g=x.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r);g.addColorStop(0,"rgba(255,255,255,.95)");g.addColorStop(.35,"rgba(200,235,255,.55)");g.addColorStop(.8,"rgba(150,190,255,.45)");g.addColorStop(1,"rgba(190,140,255,.75)");
  x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.strokeStyle="rgba(120,110,230,.55)";x.lineWidth=Math.max(1.5,r*.08);x.stroke();x.fillStyle="rgba(255,255,255,.9)";x.beginPath();x.ellipse(cx-r*.38,cy-r*.42,r*.22,r*.13,-.7,0,7);x.fill();x.restore()}
function spCiz(x,k,cx,cy,w){if(k==="baloncuk"){balonCiz(x,cx,cy,w);return}try{window.SPR&&SPR.d(x,k,cx,cy,w)}catch(_){}}
// ---------- görsel ipucu (yalnız 1. sınıf, sayı ≤ 20): yanlış cevaptan sonra kartta belirir
function gorselCiz(cv,G){const x=cv.getContext("2d"),W=cv.width,H=cv.height,t0=performance.now();const sp=(k,cx,cy,w)=>spCiz(x,k,cx,cy,w);
  const kare=()=>{x.clearRect(0,0,W,H);if(G.tur==="sil"){const n=G.n,k=G.k,col=Math.min(10,n),row=Math.ceil(n/col),w=Math.min(W/(col+.6),H/(row+.4)),ox=(W-col*w)/2+w/2,oy=(H-row*w)/2+w/2,el=(performance.now()-t0)/1000;
      for(let i=0;i<n;i++){const cx=ox+(i%col)*w,cy=oy+Math.floor(i/col)*w,son=i>=n-k;if(son&&el>.9){const a=Math.max(0,1-(el-.9)/.5);if(a>0){x.globalAlpha=a;sp(G.sp,cx,cy,w*.86*(1+(1-a)*.6));x.globalAlpha=1}x.strokeStyle="#ff4d6d";x.lineWidth=3;x.setLineDash([4,4]);x.beginPath();x.arc(cx,cy,w*.4,0,7);x.stroke();x.setLineDash([])}else sp(G.sp,cx,cy,w*.86)}
      return el<1.6}
    if(G.tur==="ayna"){x.fillStyle="#cfe6ff";x.fillRect(W/2-4,8,8,H-16);x.fillStyle="#9cc7f0";x.fillRect(W/2-1,8,2,H-16);const n=G.n,w=Math.min(130,(W/2-30)/(Math.max(n,1)+.4));
      for(let i=0;i<n;i++){const d=(i+.7)*w,lx=W/2-14-d,rx=W/2+14+d;x.globalAlpha=G.sol?1:.35;sp(G.sp,lx,H/2,w*.9);x.globalAlpha=G.sol?.35:1;sp(G.sp,rx,H/2,w*.9);x.globalAlpha=1}return false}
    if(G.tur==="kare"){const w=Math.min(150,(W-40)/3),ox=(W-3*w-16)/2;for(let i=1;i<=3;i++){const X=ox+(i-1)*(w+8),Y=H/2-w/2;x.fillStyle="#fff";x.strokeStyle="#b9a6ff";x.lineWidth=4;x.beginPath();x.roundRect(X,Y,w,w,16);x.fill();x.stroke();
        x.fillStyle="#7c4dff";x.font="800 24px system-ui";x.textAlign="center";x.fillText(i+".",X+22,Y+30);const d=G.dolu&&G.dolu[i],y=G.yok&&G.yok[i];if(d)sp(d,X+w/2,Y+w/2+8,w*.6);if(y){x.globalAlpha=.4;sp(y,X+w/2,Y+w/2+8,w*.5);x.globalAlpha=1;x.strokeStyle="#ff4d6d";x.lineWidth=6;x.beginPath();x.moveTo(X+18,Y+18);x.lineTo(X+w-18,Y+w-18);x.moveTo(X+w-18,Y+18);x.lineTo(X+18,Y+w-18);x.stroke()}}return false}
    return false};
  const dongu=()=>{if(!cv.isConnected)return;if(kare())requestAnimationFrame(dongu)};dongu()}
// ---------- arayüz
function stil(){if(document.getElementById("sozel-stil"))return;const s=document.createElement("style");s.id="sozel-stil";s.textContent=`
#sozel{padding:14px 12px 6px;text-align:center}
#sozel .sz-kart{background:linear-gradient(180deg,#f3efff,#fff);border:2px solid #e4dcff;border-radius:22px;padding:14px 12px 16px;box-shadow:0 6px 18px rgba(80,50,160,.08)}
#sozel .sz-ust{display:flex;align-items:center;justify-content:center;gap:8px;font:800 13px system-ui;color:#7c4dff;letter-spacing:.04em;text-transform:uppercase;margin-bottom:6px}
#sozel .sz-adim{display:inline-flex;gap:5px}#sozel .sz-adim i{width:22px;height:6px;border-radius:9px;background:#ddd3ff}#sozel .sz-adim i.on{background:#7c4dff}
#sozel canvas{width:88px;height:88px;display:block;margin:2px auto 6px}
#sozel .sz-s{font:800 21px/1.3 inherit;color:#2a1f5c;margin:4px 6px 14px}
#sozel .sz-sec{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
#sozel .sz-sec button{min-width:84px;min-height:64px;padding:8px 16px;border:0;border-radius:18px;background:#7c4dff;color:#fff;font:900 26px system-ui;cursor:pointer;box-shadow:0 4px 0 #5a32d6}
#sozel .sz-sec button.yan{background:#cfc8e6;box-shadow:none;color:#fff}
#sozel .sz-sec button.dog{background:#22b573;box-shadow:0 4px 0 #168a55}`;document.head.appendChild(s)}
function kur(area,f,adimNo,adimTop,s,sp,bitince){stil();[...area.children].forEach(ch=>{if(ch.id!=="sozel"&&!ch.dataset.szGizli){ch.dataset.szGizli=ch.style.display||"-";ch.style.display="none"}});let e=area.querySelector("#sozel");if(!e){e=document.createElement("div");e.id="sozel";area.appendChild(e)}
  e.innerHTML=`<div class="sz-kart"><div class="sz-ust">${adimTop>1?`<span>${adimNo}. adım</span><span class="sz-adim">${Array.from({length:adimTop},(_,i)=>`<i class="${i<adimNo?"on":""}"></i>`).join("")}</span>`:"Son soru"}</div><canvas width="176" height="176"></canvas><div class="sz-s"></div><div class="sz-sec"></div></div>`;
  e._kilit=0;e._gorsel=0;e.querySelector(".sz-s").textContent=s.s;const cv=e.querySelector("canvas");try{spCiz(cv.getContext("2d"),sp,88,88,150)}catch(_){}
  const kut=e.querySelector(".sz-sec");(s.sec||[s.a]).forEach(v=>{const b=document.createElement("button");b.textContent=String(v);b.onclick=()=>{if(b.classList.contains("yan")||e._kilit)return;
    if(v===s.a){b.classList.add("dog");e._kilit=1;bitince()}else{b.classList.add("yan");try{sfx.bad()}catch(_){}game.tries++;const G=s.gorsel,lim=G&&G.n?G.n<=20:true;if(G&&store.grade===1&&lim&&!e._gorsel){e._gorsel=1;cv.width=600;cv.height=G.tur==="sil"?Math.min(260,90+Math.ceil(G.n/10)*60):200;cv.style.width="100%";cv.style.height="auto";gorselCiz(cv,G);setMsg("🔎 Resme bak, bir daha dene.","hint")}else setMsg("🔎 Bir daha oku: "+s.s,"hint")}};kut.appendChild(b)})}
function oyna(){const f=game.facts[4],u=f._sozel;const area=document.getElementById("area");const iki=game.score>=4;f._sozelIki=iki;const P=iki?u.iki:[u.tek];
  const adim=i=>{const s=P[i];$("#q").textContent=s.q;setMsg("","");kur(area,f,i+1,P.length,s,u.sp,()=>{if(i<P.length-1){setMsg("Doğru! Şimdi 2. adım.","good");setTimeout(()=>{if(game&&game.facts[4]===f)adim(i+1)},1100)}else{f.a=s.a;f.ansTxt=String(s.a);const t=game.tries;game.tries=Math.max(0,t-1);judge(s.a)}})};
  adim(0)}
// ---------- kanca: final turunda motor yerine sözel kart
if(typeof dailyFacts2==="function"&&!window._sozelDF){window._sozelDF=1;const _d=dailyFacts2;
 dailyFacts2=function(g,ds,id){const out=_d.apply(this,arguments);try{const ay=String(ds).slice(5,7),gg=+g;if(!(SOZEL_KAPSAM[ay]&&SOZEL_KAPSAM[ay].includes(gg))||!SZ[id]||!Array.isArray(out)||out.length<5)return out;
   const u=SZ[id](gg,out);if(!u)return out;const f={q:u.tek.q,a:u.tek.a,t:"Sözel problem",lvl:"F",fin:true,hint:"Soruyu yavaşça bir daha oku.",_sozel:u,celebMs:1800};out[4]=f}catch(e){console.error("TARAMA HATA sozel",e)}return out}}
if(typeof nextRound==="function"&&!window._sozelNR){window._sozelNR=1;const _n=nextRound;
 nextRound=function(){try{const f=game&&game.facts&&game.facts[game.i];if(f&&f._sozel){game.tries=0;game.r0=Date.now();$("#progress").innerHTML=game.facts.map((_,i)=>`<span class="${i<game.i?'ok':i===game.i?'cur':''}"></span>`).join("");oyna();fitStage&&fitStage(true);return}}catch(e){console.error("TARAMA HATA sozel nr",e)}
   const a=document.getElementById("sozel");if(a){const ar=a.parentElement;a.remove();if(ar)[...ar.children].forEach(ch=>{if(ch.dataset.szGizli){ch.style.display=ch.dataset.szGizli==="-"?"":ch.dataset.szGizli;delete ch.dataset.szGizli}})}return _n.apply(this,arguments)}}
window._sozel={SZ,oyna};
})();

/* =====================================================================================
   SÖZEL FİNAL · OCAK AYININ TAMAMI (24 Aralık 2026)
   Her gün, her sınıf: 4 turu ilk denemede doğru yapan İKİ ADIMLI, diğerleri TEK ADIMLI sözel final.
   Adım = kısa hikâye (q) + soru (s). 1–2. sınıf ≤15, 3–4. sınıf ≤20 kelime. MEB sayı sınırı korunur.
   ===================================================================================== */
;(function(){
const SZ=window.SOZEL_URET=window.SOZEL_URET||{};
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),sec=a=>a[Math.floor(Math.random()*a.length)];
const karis=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const LIM={1:20,2:100,3:1000,4:999999};
const TRW=n=>{n=Math.abs(n);const U=["","bir","iki","üç","dört","beş","altı","yedi","sekiz","dokuz"],O=["","on","yirmi","otuz","kırk","elli","altmış","yetmiş","seksen","doksan"];if(n===0)return"sıfır";if(n%10)return U[n%10];if(n%100)return O[(n%100)/10];if(n%1000)return"yüz";if(n%1000000)return"bin";return"milyon"};
const K=(n,k)=>{const w=TRW(n),v=[...w].filter(c=>"aeıioöuü".includes(c)).pop(),back="aıou".includes(v),son=w.slice(-1),sesli="aeıioöuü".includes(son),sert="çfhkpsşt".includes(son);const a=back?"a":"e";
  let e="";if(k==="e")e=(sesli?"y":"")+a;else if(k==="de")e=(sert?"t":"d")+a;else if(k==="den")e=(sert?"t":"d")+a+"n";else if(k==="er")e=(sesli?"ş":"")+a+"r";else if(k==="in"){const i=back?(("ou".includes(v))?"u":"ı"):(("öü".includes(v))?"ü":"i");e=(sesli?"n":"")+i+"n"}return n+"'"+e};
function secN(a,g,ad){const s=new Set([a]);const d=ad||(a<=20?[1,2,-1,-2,3]:a<=100?[1,2,10,-1,-10]:a<=1000?[10,100,-10,-100,1]:[100,1000,-100,-1000,10]);let t=0;while(s.size<3&&t<80){t++;const v=a+sec(d);if(v>=0&&v<=LIM[g])s.add(v)}return karis([...s])}
const S=(g,q,s,a,se)=>({q,s,a,sec:se||(typeof a==="number"?secN(a,g):[a])});
const T=(tek,iki,sp)=>({sp:sp||"e_1f419",tek,iki});
const kayit=(ad,fn)=>{[1,2,3,4].forEach(g=>{SZ[ad+g]=(gg,o)=>fn(gg,o)})};
// sınıfa göre ölçek
const B=(g,a1,a2,a3,a4)=>[0,a1,a2,a3,a4][g];

// ---------- ORTAK OYUNLAR (her sınıfta var) ----------
kayit("omer",g=>{const [n,a,b]=B(g,[ri(12,18),ri(3,5),ri(2,4)],[ri(50,90),ri(12,25),ri(10,20)],[ri(400,900),ri(100,200),ri(50,150)],[ri(3000,9000),ri(500,1500),ri(300,900)]);
  const s1=S(g,`Merdivende ${n} basamak var. Okti ${a} basamak çıktı.`,"Kaç basamak kaldı?",n-a);
  return T(s1,[s1,S(g,`${n-a} basamak kaldı. Okti ${b} basamak daha çıktı.`,"Şimdi kaç basamak kaldı?",n-a-b)],"e_1fa9c")});
kayit("aile",g=>{const d=B(g,1,2,5,25),b=B(g,ri(1,6),ri(2,20),ri(5,60),ri(25,200)),k=ri(3,5);const v=i=>b+(i-1)*d;
  const q=d===1?`Yavrular ${K(b,"den")} başlayıp birer artıyor.`:`Yavrular ${K(b,"den")} başlayıp ${K(d,"er")} artıyor.`;
  const s1=S(g,q,`${k}. yavrunun numarası kaç?`,v(k));
  return T(s1,[s1,S(g,`${k}. yavrunun numarası ${v(k)}.`,`${k+2}. yavrunun numarası kaç?`,v(k+2))])});
kayit("bbal",g=>{const L=B(g,20,99,999,9999);let n;do{n=[ri(2,L),ri(2,L),ri(2,L)]}while(new Set(n).size<3);const mx=Math.max(...n),mn=Math.min(...n);
  const s1=S(g,`Balıklarda ${n[0]}, ${n[1]} ve ${n[2]} yazıyor.`,"En büyük balıkta hangi sayı var?",mx,karis(n.slice()));
  return T(s1,[s1,S(g,`En büyük balık ${mx}, en küçük balık ${mn}.`,"Aralarındaki fark kaç?",mx-mn)],"e_1f41f")});
kayit("bhar",g=>{const N=B(g,6,8,9,9),h=ri(2,N-3),k=ri(1,Math.min(3,N-h-1)),y=ri(1,Math.min(2,h+k-1));
  const s1=S(g,`Hazine ${h}. sütunda.`,`Gemi ${k} sütun sağında. Gemi kaçıncı sütunda?`,h+k);
  return T(s1,[s1,S(g,`Gemi ${h+k}. sütunda.`,`Yengeç gemiden ${y} sütun solda. Yengeç kaçıncı sütunda?`,h+k-y)],"e_1f5fa")});
kayit("agla",g=>{const [n,c,m]=B(g,[ri(10,18),ri(3,6),ri(1,3)],[ri(40,90),ri(10,25),ri(5,12)],[ri(200,800),ri(50,150),ri(20,60)],[ri(1500,8000),ri(300,900),ri(100,300)]);
  const s1=S(g,`Ağda ${n} balık var. ${c} tanesi çizgili.`,"Kaç balık çizgisiz?",n-c);
  return T(s1,[s1,S(g,`${n-c} çizgisiz balığın ${m} tanesi mavi.`,"Kaçı mavi değil?",n-c-m)],"e_1f41f")});
kayit("halat",g=>{const R=karis(["Sarı","Mavi","Kırmızı"]);const [ust,orta,alt]=R;
  const s1=S(g,`${ust} halat ${orta.toLocaleLowerCase("tr")} halatın, ${orta.toLocaleLowerCase("tr")} halat ${alt.toLocaleLowerCase("tr")} halatın üstünde.`,"En üstteki halat hangisi?",ust,karis(R));
  return T(s1,[s1,S(g,`${ust} halatı kaldırdın.`,"Şimdi en üstte hangi halat var?",orta,karis([orta,alt]))],"e_1faa2")});
kayit("ypus",g=>{if(g===1){const s1=S(g,"Okti adaya bakıyor. Balina sağında, yengeç solunda.","Okti sağa dönerse neye bakar?","Balina",["Balina","Yengeç"]);
    return T(s1,[s1,S(g,"Okti şimdi balinaya bakıyor.","Sola dönerse neye bakar?","Ada",["Ada","Balina","Yengeç"])],"e_1f9ed")}
  const Y=["Kuzey","Doğu","Güney","Batı"],i=ri(0,3),d1=sec([1,3]),d2=sec([1,3]),ad=d=>d===1?"sağa":"sola";
  const YE=["kuzeye","doğuya","güneye","batıya"];const s1=S(g,`Tekne ${YE[i]} bakıyor.`,`Tekne ${ad(d1)} dönerse hangi yöne bakar?`,Y[(i+d1)%4],karis(Y.slice()));
  return T(s1,[s1,S(g,`Tekne şimdi ${YE[(i+d1)%4]} bakıyor.`,`Bir kez daha ${ad(d2)} dönerse hangi yöne bakar?`,Y[(i+d1+d2)%4],karis(Y.slice()))],"e_1f9ed")});
kayit("ksif",g=>{const [a,b]=B(g,[ri(2,9),ri(2,9)],[ri(2,8)*10,ri(11,19)],[ri(3,9),ri(3,9)],[ri(12,40),ri(3,9)]);
  if(g<=2){const x=Math.max(a,b),y=Math.min(a,b);const s1=S(g,`Şifrede A ${x}, B ${y} demek.`,"A + B kaç eder?",x+y);
    return T(s1,[s1,S(g,`A ${x}, B ${y}.`,"A − B kaç eder?",x-y)],"e_1f511")}
  const s1=S(g,`Şifrede A ${a}, B ${b} demek.`,"A × B kaç eder?",a*b);
  return T(s1,[s1,S(g,`A × B = ${a*b}.`,`Bu sayıya ${g===3?a:b} eklersen kaç olur?`,a*b+(g===3?a:b))],"e_1f511")});
const cubuk=(g)=>{const [a,b]=B(g,[ri(2,9),ri(2,9)],[ri(12,45),ri(11,40)],[ri(3,9),ri(3,9)],[ri(12,30),ri(3,9)]);const op=g<=2?"+":"×",r=g<=2?a+b:a*b,yan=r-sec([1,2]);
  const s1=S(g,`Kumda ${a} ${op} ${b} = ${yan} yazıyor. İşlem yanlış.`,"Doğru sonuç kaç olmalı?",r);
  return T(s1,[s1,S(g,`Doğru sonuç ${r}.`,`Kumdaki ${yan} sonucu kaç eksik?`,r-yan)],"e_1fab5")};
kayit("scub",cubuk);SZ.toca1cubuk=g=>cubuk(1);
kayit("pbal",g=>{const [s0,d]=B(g,[ri(1,6),ri(2,4)],[ri(10,40),sec([10,5])],[ri(20,90),sec([100,50])],[ri(200,900),sec([1000,500])]);
  const s1=S(g,`Balon balığında ${s0} yazıyor. +${d} düğmesine bastın.`,"Şimdi kaç yazıyor?",s0+d);
  return T(s1,[s1,S(g,`Balıkta ${s0+d} yazıyor.`,`+${d} düğmesine bir kez daha bastın. Kaç yazar?`,s0+2*d)],"e_1f421")});
kayit("mask",g=>{const [k,b]=B(g,[ri(2,6),ri(1,8)],[ri(10,40),ri(5,30)],[ri(12,90),ri(10,99)],[ri(120,900),ri(100,999)]);
  const s1=S(g,`Kabuk + kabuk = ${2*k}.`,"Bir kabuk hangi sayıyı saklıyor?",k);
  return T(s1,[s1,S(g,`Kabuk ${k} saklıyor. Kabuk + balık = ${k+b}.`,"Balık hangi sayıyı saklıyor?",b)],"e_1f41a")});
kayit("kgemi",g=>{if(g<=2){const [a,b,c]=B(g,[ri(4,9),ri(3,8),ri(2,4)],[ri(20,45),ri(10,40),ri(10,20)]);const s1=S(g,`Gemide önde ${a}, arkada ${b} konteyner var.`,"Toplam kaç konteyner var?",a+b);
    return T(s1,[s1,S(g,`Gemide ${a+b} konteyner var. ${c} konteyner indi.`,"Kaç konteyner kaldı?",a+b-c)],"e_1f6a2")}
  const [r,c,k]=B(g,0,0,[ri(3,9),ri(3,9),ri(2,3)],[ri(12,25),ri(6,9),ri(2,4)]);
  const s1=S(g,`Gemide ${r} sıra konteyner var. Her sırada ${c} konteyner var.`,"Toplam kaç konteyner var?",r*c);
  return T(s1,[s1,S(g,`Gemide ${r*c} konteyner var. ${k} sıra indirildi.`,"Gemide kaç konteyner kaldı?",(r-k)*c)],"e_1f6a2")});
kayit("iskel",g=>{if(g===1){const n=ri(3,8);const s1=S(g,`İskelede ${n} aralık var. Her aralığın iki ucunda direk var.`,"Kaç direk var?",n+1);
    return T(s1,[s1,S(g,`İskeleye ${2} aralık daha eklendi.`,"Şimdi kaç direk var?",n+3)],"e_1f309")}
  const [d,n]=B(g,0,[sec([2,5]),ri(3,8)],[sec([5,10]),ri(4,9)],[sec([25,50]),ri(6,12)]),L=d*n;
  const s1=S(g,`İskele ${L} metre. Direkler ${K(d,"er")} metre arayla dikilecek.`,"Kaç aralık olur?",n);
  return T(s1,[s1,S(g,`İskelede ${n} aralık var. Baştan sona direk dikilecek.`,"Kaç direk gerekir?",n+1)],"e_1f309")});
kayit("tdal",g=>{const [son,a,b]=B(g,[ri(8,15),ri(2,4),ri(2,4)],[ri(40,80),ri(10,20),ri(5,15)],[ri(300,700),ri(100,200),ri(50,150)],[ri(3000,7000),ri(500,1500),ri(200,900)]);
  const s1=S(g,`Okti en son ${a} yukarı çıktı ve ${K(son,"e")} geldi.`,"Ondan önce kaçtaydı?",son-a);
  return T(s1,[s1,S(g,`Önceki sayı ${son-a}. Ondan önce Okti ${b} aşağı inmişti.`,"Okti kaçtan başladı?",son-a+b)],"e_1f419")});
kayit("fkod",g=>{const [U,uz,ks]=B(g,[5,ri(1,2),ri(1,4)],[10,ri(2,8),ri(1,9)],[100,ri(2,8),ri(2,9)],[1000,ri(2,8),ri(2,9)]);const kk=g>=3?(g===3?10:100):1;
  const s1=S(g,`Uzun ışık ${U}, kısa ışık ${kk} demek.`,`${uz} uzun, ${ks} kısa ışık kaç eder?`,uz*U+ks*kk);
  return T(s1,[s1,S(g,`Fener ${uz*U+ks*kk} gönderdi.`,`Bir uzun ışık daha yaktı. Şimdi kaç?`,(uz+1)*U+ks*kk)],"e_1f4a1")});
const MT=SZ.mtep1;kayit("mtep",g=>MT(g));
const hata=(g)=>{let a,b,op,r;if(g===2){a=ri(21,49);b=ri(11,39);op="+";r=a+b}else if(g===3){a=ri(3,9);b=ri(3,9);op="×";r=a*b}else{b=ri(3,9);r=ri(12,90);a=b*r;op="÷"}const yan=r+sec([1,-1,2,10,-10].filter(v=>r+v>0));
  const s1=S(g,`Defterde ${a} ${op} ${b} = ${yan} yazıyor.`,"Doğru sonuç kaç?",r);
  return T(s1,[s1,S(g,`Doğru sonuç ${r}, defterde ${yan} yazıyor.`,"Aradaki fark kaç?",Math.abs(r-yan))],"e_1f4d3")};
SZ.dhata=g=>hata(2);SZ.dhata3=g=>hata(3);SZ.dhata4=g=>hata(4);
const yunus=(g)=>{if(g===2){const a=ri(20,50),b=ri(11,29),c=ri(10,20);const s1=S(g,`Yunus önce ${a} metre, sonra ${b} metre yüzdü.`,"Toplam kaç metre yüzdü?",a+b);
    return T(s1,[s1,S(g,`Yunus ${a+b} metre yüzdü. ${c} metre daha yüzdü.`,"Şimdi toplam kaç metre?",a+b+c)],"e_1f42c")}
  if(g===3){const n=ri(3,8),m=ri(4,9);const s1=S(g,`Yunus ${n} şamandıra geçti. Şamandıralar arası ${m} metre.`,"Yunus kaç metre yüzdü?",n*m);
    return T(s1,[s1,S(g,`Yunus ${n*m} metre yüzdü. 2 şamandıra daha geçti.`,"Şimdi toplam kaç metre?",(n+2)*m)],"e_1f42c")}
  const b=ri(3,9),q=ri(12,60),t=b*q;const s1=S(g,`Yunus ${t} metreyi ${b} eşit parçada yüzdü.`,"Bir parça kaç metre?",q);
  return T(s1,[s1,S(g,`Bir parça ${q} metre.`,"Yunus 2 parça daha yüzerse toplam kaç metre olur?",t+2*q)],"e_1f42c")};
SZ.dyunus2=g=>yunus(2);SZ.dyunus3=g=>yunus(3);SZ.dyunus4=g=>yunus(4);

// ---------- 1. SINIF ----------
SZ.denge=g=>{const a=ri(5,12),b=ri(2,a-2);const s1=S(1,`Sol kefede ${a} kabuk, sağ kefede ${b} kabuk var.`,"Hangi kefe daha ağır?","Sol",["Sol","Sağ"]);
  return T(s1,[s1,S(1,`Solda ${a}, sağda ${b} kabuk var.`,"Denge için sağa kaç kabuk eklemeli?",a-b)],"e_2696")};
SZ.boy=g=>{const m=ri(6,12),t=ri(2,m-2);const s1=S(1,`Mavi balık ${m} kabuk, turuncu balık ${t} kabuk boyunda.`,"Hangi balık daha uzun?","Mavi",["Mavi","Turuncu"]);
  return T(s1,[s1,S(1,`Mavi ${m}, turuncu ${t} kabuk boyunda.`,"Mavi balık kaç kabuk daha uzun?",m-t)],"e_1f41f")};
SZ.dboya=g=>{const b=sec([2,5]),n=b===5?3:ri(3,4);const s1=S(1,`Okti ${K(b,"den")} başlayıp ${K(b,"er")} sayarak mercan boyadı.`,`${n}. boyadığı sayı kaç?`,b*n);
  return T(s1,[s1,S(1,`${n}. sayı ${b*n}.`,"Bir sonraki boyayacağı sayı kaç?",b*(n+1))],"e_1fab8")};
SZ.olcu=g=>{const n=ri(4,8);const s1=S(1,`Balık ${n} kabuk boyunda.`,"Balığın yanına 2 kabuk daha dizersen kaç kabuk olur?",n+2);
  return T(s1,[s1,S(1,`Yosun ${n+2} kabuk boyunda, balık ${n} kabuk.`,"Yosun balıktan kaç kabuk uzun?",2)],"e_1f41a")};
SZ.dsudoku=g=>{const C=karis(["Balık","Yengeç","Kabuk"]);const s1=S(1,`Satırda ${C[0].toLocaleLowerCase("tr")} ve ${C[1].toLocaleLowerCase("tr")} var. Her canlı bir kez olmalı.`,"Boş kareye ne gelir?",C[2],karis(C));
  return T(s1,[s1,S(1,`Sütunda ${C[2].toLocaleLowerCase("tr")} ve ${C[0].toLocaleLowerCase("tr")} var.`,"Boş kareye ne gelir?",C[1],karis(C))],"e_1f980")};
SZ.dyaris=g=>{const n=ri(8,18);const s1=S(1,`Yunus ${n} numaralı şamandırada.`,`Bir önceki şamandıra kaç numara?`,n-1);
  return T(s1,[s1,S(1,`Yunus ${K(n-1,"e")} geri döndü.`,"Bir önceki şamandıra kaç numara?",n-2)],"e_1f42c")};
SZ.balikagi=g=>{const a=ri(3,8),b=ri(2,6),c=ri(2,4);const s1=S(1,`Ağda ${a} balık var. ${b} balık daha yakalandı.`,"Ağda kaç balık var?",a+b);
  return T(s1,[s1,S(1,`Ağda ${a+b} balık var. ${c} balık kaçtı.`,"Ağda kaç balık kaldı?",a+b-c)],"e_1f41f")};
SZ.dboy=g=>{const a=ri(4,9),b=ri(2,6);const s1=S(1,`Yosun ${a} küp boyunda. ${b} küp uzadı.`,"Yosun şimdi kaç küp?",a+b);
  return T(s1,[s1,S(1,`Yosun ${a+b} küp. Yanındaki yosun ${a} küp.`,"Aradaki fark kaç küp?",b)],"e_1f33f")};
SZ.dterazi=g=>{const a=ri(5,10),b=ri(2,a-2);const s1=S(1,`Solda ${a}, sağda ${b} kabuk var.`,"Denge için sağa kaç kabuk eklemeli?",a-b);
  return T(s1,[s1,S(1,`Terazi dengede. İki kefede ${K(a,"er")} kabuk var.`,"Toplam kaç kabuk var?",2*a)],"e_2696")};
SZ.toca1geri=g=>{const n=ri(10,18),k=ri(2,4),m=ri(2,3);const s1=S(1,`Yengeç ${n} numaralı direkte. ${k} direk geri gitti.`,"Kaçıncı direkte?",n-k);
  return T(s1,[s1,S(1,`Yengeç ${K(n-k,"de")}. ${m} direk daha geri gitti.`,"Kaçıncı direkte?",n-k-m)],"e_1f980")};
SZ.dhazine=g=>{const o=ri(1,1),b=ri(1,9),s=10+b;const s1=S(1,`Sandıktaki sayıda 1 onluk ${b} birlik var.`,"Sandıktaki sayı kaç?",s);
  return T(s1,[s1,S(1,`Sayı ${s}. Okti 1 birlik daha ekledi.`,"Yeni sayı kaç?",s+1)],"e_1f9f0")};
SZ.balikboy=g=>{let n;do{n=[ri(3,12),ri(3,12),ri(3,12)]}while(new Set(n).size<3);const so=n.slice().sort((a,b)=>a-b);
  const s1=S(1,`Balıklar ${n[0]}, ${n[1]} ve ${n[2]} kabuk boyunda.`,"En kısa balık kaç kabuk?",so[0],karis(n.slice()));
  return T(s1,[s1,S(1,`Kısadan uzuna sıraladık. İlk balık ${so[0]}.`,"Ortadaki balık kaç kabuk?",so[1],karis(n.slice()))],"e_1f41f")};
SZ.esles=g=>{const a=ri(3,9),b=ri(2,8);const s1=S(1,`Kartta ${a} + ${b} yazıyor.`,"Bu işlem hangi sonuçla eşlenir?",a+b);
  return T(s1,[s1,S(1,`${a} + ${b} = ${a+b}.`,`${a+b} − ${b} kaç eder?`,a)],"e_1f9e9")};


// ---------- 2. SINIF ----------
SZ.ddalga=g=>{const d=sec([2,5,10]),b=ri(1,Math.floor((99-4*d)/d))*d;const s1=S(2,`Dalgalarda ${b}, ${b+d}, ${b+2*d} yazıyor.`,"Sıradaki sayı kaç?",b+3*d);
  return T(s1,[s1,S(2,`Dördüncü dalga ${b+3*d}.`,"Beşinci dalga kaç?",b+4*d)],"e_1f30a")};
SZ.dcetvel=g=>{const a=ri(12,40),b=ri(5,20);const s1=S(2,`Okti ${a} santimetrelik ip gerdi.`,`${b} santimetre daha uzattı. İp kaç santimetre?`,a+b);
  return T(s1,[s1,S(2,`İp ${a+b} santimetre. ${b} santimetre kesildi.`,"İp kaç santimetre kaldı?",a)],"e_1f4cf")};
SZ.dsaat=g=>{const h=ri(1,9);const s1=S(2,`Dalış saat ${K(h,"de")} başladı. 1 saat sürdü.`,"Dalış saat kaçta bitti?",h+1,karis([h,h+1,h+2]));
  return T(s1,[s1,S(2,`Dalış ${K(h+1,"de")} bitti. Mola 1 saat sürdü.`,"Mola saat kaçta bitti?",h+2,karis([h+1,h+2,h+3]))],"e_23f0")};
SZ.aile=g=>{const a=ri(20,50),b=ri(11,40);const s1=S(2,`Üçgende ${a}, ${b} ve ${a+b} var.`,`${a} + ${b} kaç eder?`,a+b);
  return T(s1,[s1,S(2,`${a} + ${b} = ${a+b}.`,`${a+b} − ${a} kaç eder?`,b)],"e_1f53a")};
SZ.incikutu=g=>{const k=sec([2,3,4,5]),n=ri(3,9);const s1=S(2,`${k*n} inci ${k} kutuya eşit konacak.`,"Her kutuya kaç inci düşer?",n);
  return T(s1,[s1,S(2,`Her kutuda ${n} inci var. Bir kutu daha dolduruldu.`,"Şimdi toplam kaç inci var?",n*(k+1))],"e_1f9aa")};
SZ.inci=g=>{const d=ri(2,7),t=ri(1,9);const s1=S(2,`${d} dizi inci ve ${t} tek inci var. Bir dizi 10 inci.`,"Kaç inci var?",d*10+t);
  return T(s1,[s1,S(2,`${d*10+t} inci var. 1 dizi hediye edildi.`,"Kaç inci kaldı?",d*10+t-10)],"e_1f9aa")};
SZ.dalgic=g=>{const a=ri(10,40),b=ri(10,30),c=ri(5,15);const s1=S(2,`Dalgıç ${a} metrede. ${b} metre daha indi.`,"Dalgıç kaç metrede?",a+b);
  return T(s1,[s1,S(2,`Dalgıç ${a+b} metrede. ${c} metre yükseldi.`,"Şimdi kaç metrede?",a+b-c)],"e_1f93f")};
SZ.yunus=g=>{const a=ri(12,49),o=ri(1,4)*10,b=ri(1,5);const s1=S(2,`Yunus ${a} sayısında. ${o} ileri zıpladı.`,"Hangi sayıya kondu?",a+o);
  return T(s1,[s1,S(2,`Yunus ${a+o} sayısında. ${b} ileri zıpladı.`,"Hangi sayıya kondu?",a+o+b)],"e_1f42c")};
SZ.yengec=g=>hata(2);
SZ.dhafiza=g=>{const k=ri(2,5),n=ri(2,5);const s1=S(2,`${k} mercanda ${K(n,"er")} kabuk var.`,"Toplam kaç kabuk var?",k*n);
  return T(s1,[s1,S(2,`${k*n} kabuk var. Bir mercana ${n} kabuk daha kondu.`,"Toplam kaç kabuk oldu?",k*n+n)],"e_1fab8")};
SZ.yunustf=g=>{const a=ri(20,50),b=ri(10,30),d=sec([0,1]),r=a+b+(d?0:10);const s1=S(2,`Yunus "${a} + ${b} = ${r}" diyor.`,"Doğru mu, yanlış mı?",d?"Doğru":"Yanlış",["Doğru","Yanlış"]);
  return T(s1,[s1,S(2,`${a} + ${b} işleminin doğru sonucunu bul.`,"Bu sonucun 10 fazlası kaç?",a+b+10)],"e_1f42c")};
SZ.dsandik=g=>{const o=ri(2,8),b=ri(0,9);const s1=S(2,`Sandıktaki sayıda ${o} onluk ${b} birlik var.`,"Sandıktaki sayı kaç?",o*10+b);
  return T(s1,[s1,S(2,`Sayı ${o*10+b}. Okti 1 onluk daha ekledi.`,"Yeni sayı kaç?",o*10+b+10)],"e_1f9f0")};
SZ.araba=g=>{const a=ri(20,80);const s1=S(2,`Mavi araba ${a} numara. Kırmızı araba ondan 10 fazla.`,"Kırmızı araba kaç numara?",a+10);
  return T(s1,[s1,S(2,`Kırmızı ${a+10}. Sarı araba kırmızıdan 1 eksik.`,"Sarı araba kaç numara?",a+9)],"e_1f3ce")};

// ---------- 3. SINIF ----------
SZ.dizi=g=>{const r=ri(3,9),c=ri(3,9);const s1=S(3,`Ahtapotlar ${r} sıra dizildi. Her sırada ${c} ahtapot var.`,"Kaç ahtapot var?",r*c);
  return T(s1,[s1,S(3,`${r*c} ahtapot var. Bir sıra daha eklendi.`,"Şimdi kaç ahtapot var?",(r+1)*c)],"e_1f419")};
SZ.akvaryum=g=>{const k=ri(3,9),n=ri(3,9),x=ri(2,5);const s1=S(3,`${k*n} balık ${k} akvaryuma eşit paylaştırılacak.`,"Her akvaryuma kaç balık düşer?",n);
  return T(s1,[s1,S(3,`Her akvaryumda ${n} balık var. Birine ${x} balık daha kondu.`,"Toplam kaç balık oldu?",k*n+x)],"e_1f420")};
SZ.dcboya=g=>{const k=sec([3,4,6,7,8,9]),n=ri(3,6);const s1=S(3,`Okti ${K(k,"in")} katlarını boyuyor: ${k}, ${2*k}, ${3*k}.`,`${n+1}. boyadığı sayı kaç?`,(n+1)*k);
  return T(s1,[s1,S(3,`${n+1}. sayı ${(n+1)*k}.`,"Bir sonraki kat kaç?",(n+2)*k)],"e_1fab8")};
SZ.blok=g=>{const y=ri(1,8),o=ri(0,9),b=ri(0,9);const s1=S(3,`${y} yüzlük, ${o} onluk, ${b} birlik blok var.`,"Bloklar hangi sayıyı gösteriyor?",y*100+o*10+b);
  return T(s1,[s1,S(3,`Sayı ${y*100+o*10+b}. 1 yüzlük blok daha eklendi.`,"Yeni sayı kaç?",(y+1)*100+o*10+b)],"e_1f9f1")};
SZ.labirent=g=>{const a=ri(3,8),b=ri(2,6),c=ri(2,6);const s1=S(3,`Okti ${a} kare ileri, sonra ${b} kare sağa gitti.`,"Toplam kaç kare yürüdü?",a+b);
  return T(s1,[s1,S(3,`Okti ${a+b} kare yürüdü. Kapıya ${c} kare daha var.`,"Kapıya varınca toplam kaç kare yürümüş olur?",a+b+c)],"e_1f6aa")};
SZ.balinatf=g=>{const a=ri(3,9),b=ri(3,9),d=sec([0,1]),r=a*b+(d?0:sec([a,-a]));const s1=S(3,`Balina "${a} × ${b} = ${r}" diyor.`,"Doğru mu, yanlış mı?",d?"Doğru":"Yanlış",["Doğru","Yanlış"]);
  return T(s1,[s1,S(3,`${a} × ${b} işleminin doğru sonucunu bul.`,"Bu sonucun 2 katı kaç?",2*a*b)],"e_1f40b")};
SZ.dcozum=g=>{const y=ri(1,9),o=ri(1,8),b=ri(1,9),n=y*100+o*10+b;const s1=S(3,`Kabarcıkta ${n} yazıyor.`,`${n} = ${y*100} + ? + ${b}. Soru işareti kaç?`,o*10);
  return T(s1,[s1,S(3,`${n} sayısına bak.`,"Onlar basamağındaki rakam 1 artarsa sayı kaç olur?",n+10)],"e_1fae7")};
SZ.dkasa=g=>{const y=ri(2,9),o=ri(0,9),b=ri(0,9);const s1=S(3,`Kasadaki sayı ${y} yüzlük, ${o} onluk ve ${b} birlikten oluşuyor.`,"Kasadaki sayı kaç?",y*100+o*10+b);
  return T(s1,[s1,S(3,`Sayı ${y*100+o*10+b}.`,"Bu sayının 100 eksiği kaç?",(y-1)*100+o*10+b)],"e_1f9f0")};
SZ.denizalti=g=>{const a=ri(20,90),b=ri(10,50),c=ri(10,Math.min(40,a+b-5));const s1=S(3,`Denizaltı ${a} metre doğuya, sonra ${b} metre doğuya gitti.`,"Toplam kaç metre gitti?",a+b);
  return T(s1,[s1,S(3,`Denizaltı ${a+b} metre gitti. ${c} metre geri döndü.`,"Başlangıçtan kaç metre uzakta?",a+b-c)],"e_1f6a2")};
SZ.dtahmin=g=>{const a=ri(21,69),b=ri(21,29);const ya=Math.round(a/10)*10,yb=Math.round(b/10)*10;const s1=S(3,`${a} + ${b} işlemini onluğa yuvarlayarak tahmin et.`,"Tahmini sonuç kaç?",ya+yb,karis([ya+yb,ya+yb+10,ya+yb-10]));
  return T(s1,[s1,S(3,`Tahmin ${ya+yb}.`,`Tam sonuç ${a} + ${b} kaç?`,a+b)],"e_1fae7")};
SZ.mercanes=g=>{const a=ri(3,9),b=ri(3,9);const s1=S(3,`Kartta ${a*b} ÷ ${a} yazıyor.`,"Sonuç kaç?",b);
  return T(s1,[s1,S(3,`${a*b} ÷ ${a} = ${b}.`,`${b} × ${a} kaç eder?`,a*b)],"e_1fab8")};
SZ.veral=g=>{const a=ri(3,6)*100-ri(1,3),b=ri(1,3)*100;const d=Math.ceil(a/100)*100-a;const s1=S(3,`${a} sayısını yuvarlak yapmak istiyoruz.`,`Kaç eklersek en yakın yüzlük olur?`,d);
  return T(s1,[s1,S(3,`${a} + ${d} = ${a+d}.`,`Şimdi ${a+d} + ${b} kaç eder?`,a+d+b)],"e_1f309")};
SZ.sonar=g=>{const a=ri(3,8)*100+ri(1,8)*10+sec([1,2,3,6,7,8]),r=Math.round(a/100)*100;const s1=S(3,`Sonar ${a} metre ölçtü.`,"En yakın yüzlüğe yuvarlarsan kaç olur?",r,karis([r,r+100,r-100]));
  return T(s1,[s1,S(3,`${a} metre, yaklaşık ${r} metre.`,"En yakın onluğa yuvarlarsan kaç olur?",Math.round(a/10)*10)],"e_1f4e1")};

// ---------- 4. SINIF ----------
SZ.mercankesir=g=>{const p=sec([4,5,6,8,10]),k=ri(1,p-2),e=ri(1,p-k-1);const s1=S(4,`Mercan ${p} eş parçaya bölündü. ${k} parçası boyandı.`,"Boyalı kısım kaçta kaç?",`${k}/${p}`,karis([`${k}/${p}`,`${p}/${k}`,`${k}/${p+1}`]));
  return T(s1,[s1,S(4,`${k}/${p} boyalı. ${e} parça daha boyandı.`,"Şimdi boyalı kısım kaçta kaç?",`${k+e}/${p}`,karis([`${k+e}/${p}`,`${k+e}/${2*p}`,`${k}/${p+e}`]))],"e_1fab8")};
SZ.dkesir=g=>{const a=sec([[1,2],[1,3],[2,3],[1,4],[3,4]]),k=sec([2,3]);const s1=S(4,`Sol kefede ${a[0]}/${a[1]} var.`,`Hangisi buna denktir?`,`${a[0]*k}/${a[1]*k}`,karis([`${a[0]*k}/${a[1]*k}`,`${a[0]+k}/${a[1]+k}`,`${a[0]*k}/${a[1]}`]));
  return T(s1,[s1,S(4,`${a[0]}/${a[1]} = ${a[0]*k}/${a[1]*k}.`,`${a[0]}/${a[1]} = ?/${a[1]*(k+1)}. Soru işareti kaç?`,a[0]*(k+1))],"e_2696")};
SZ.dalan=g=>{const u=ri(4,9),k=ri(2,u-1);const s1=S(4,`Bahçe dikdörtgen: uzun kenar ${u}, kısa kenar ${k} birim.`,"Alanı kaç birimkare?",u*k);
  return T(s1,[s1,S(4,`Kenarlar ${u} ve ${k} birim.`,"Bahçenin çevresi kaç birim?",2*(u+k))],"e_1fab8")};
SZ.hazinek=g=>{const a=ri(120,480),b=ri(110,390),y=ri(1,4)*50;const s1=S(4,`Haritada ilk yol ${a} adım, ikinci yol ${b} adım.`,"Toplam kaç adım?",a+b);
  return T(s1,[s1,S(4,`Toplam ${a+b} adım. ${y} adımı yürüdün.`,"Kaç adım kaldı?",a+b-y)],"e_1f5fa")};
SZ.dboya4=g=>{const b=sec([3,4,6,9]),k=ri(12,30);const s1=S(4,`${b*k} sayısı ${K(b,"e")} tam bölünür mü?`,"Bölüm kaç?",k);
  return T(s1,[s1,S(4,`${b*k} ÷ ${b} = ${k}.`,`${b*k+1} sayısı ${K(b,"e")} bölününce kalan kaç?`,1,karis([0,1,b-1]))],"e_1fab8")};
SZ.dkasa4=g=>{const s=[ri(1,9),ri(1,9),ri(1,9),ri(1,9)],n=s[0]*1000+s[1]*100+s[2]*10+s[3];const s1=S(4,`Kasadaki sayı: ${s[0]} binlik, ${s[1]} yüzlük, ${s[2]} onluk, ${s[3]} birlik.`,"Sayı kaç?",n);
  return T(s1,[s1,S(4,`Sayı ${n}.`,"Bu sayının 1000 fazlası kaç?",n+1000)],"e_1f9f0")};
SZ.esit=g=>{const a=ri(120,480),b=ri(110,390),c=ri(100,a+b-100);const s1=S(4,`Solda ${a} + ${b} var.`,"Sol tarafın değeri kaç?",a+b);
  return T(s1,[s1,S(4,`Sol taraf ${a+b}. Sağda ${c} + ? var.`,"Denge için soru işareti kaç?",a+b-c)],"e_2696")};
SZ.balikci=g=>{const b=sec([3,4,5]),q=ri(11,40)*10;const s1=S(4,`Balıkçı ${b*q} balığı ${b} kasaya eşit böldü.`,"Her kasaya kaç balık düştü?",q);
  return T(s1,[s1,S(4,`Her kasada ${q} balık var. 1 kasa satıldı.`,"Kaç balık kaldı?",q*(b-1))],"e_1f3a3")};
SZ.dtahmin4=g=>{const a=ri(2,8)*10+sec([1,2,3,4,6,7,8,9]),b=ri(3,9);const ya=Math.round(a/10)*10;const s1=S(4,`${a} × ${b} işleminde ${a} sayısını onluğa yuvarla.`,"Tahmini sonuç kaç?",ya*b,karis([ya*b,ya*b+10*b,ya*b-10*b]));
  return T(s1,[s1,S(4,`Tahmin ${ya*b}.`,`Tam sonuç ${a} × ${b} kaç?`,a*b)],"e_1fae7")};
SZ.fenertf=g=>{const b=ri(3,9),q=ri(5,12),k=ri(1,b-2),t=b*q+k,d=sec([0,1]);const kk=d?k:(k+1)%b;const s1=S(4,`Fener "${t} ÷ ${b}: bölüm ${q}, kalan ${kk}" diyor.`,"Doğru mu, yanlış mı?",d?"Doğru":"Yanlış",["Doğru","Yanlış"]);
  return T(s1,[s1,d?S(4,`${t} ÷ ${b}: bölüm ${q}, kalan ${k}.`,`Bölünen ${t+1} olursa kalan kaç olur?`,k+1):S(4,`${t} ÷ ${b} işleminde bölüm ${q}.`,"Doğru kalan kaç?",k)],"e_1f4a1")};
SZ.dcozum4=g=>{const s=[ri(1,9),ri(1,9),ri(1,9),ri(1,9),ri(1,9)],n=+s.join("");const s1=S(4,`Hazinede ${n} altın var.`,"Binler basamağındaki rakamın basamak değeri kaç?",s[1]*1000,karis([s[1]*1000,s[1]*100,s[1]]));
  return T(s1,[s1,S(4,`${n} sayısına bak.`,"Yüzler basamağındaki rakamın basamak değeri kaç?",s[2]*100,karis([s[2]*100,s[2]*10,s[2]*1000]))],"e_1f4b0")};
SZ.sagla=g=>{const b=ri(3,9),q=ri(10,40),k=ri(1,b-1);const s1=S(4,`Bölen ${b}, bölüm ${q}, kalan ${k}.`,"Bölünen kaç?",b*q+k);
  return T(s1,[S(4,`Bölen ${b}, bölüm ${q}.`,`${b} × ${q} kaç eder?`,b*q),S(4,`${b} × ${q} = ${b*q}. Kalan ${k}.`,"Bölünen kaç?",b*q+k)],"e_2699")};
SZ.kalan=g=>{const b=ri(3,9),q=ri(4,12),k=ri(1,b-1);const s1=S(4,`${b*q+k} balık var. Her kovaya ${b} balık sığıyor.`,"Kaç kova dolar?",q);
  return T(s1,[s1,S(4,`${q} kova doldu.`,"Kaç balık kovaya giremez?",k)],"e_1f41f")};

window._sozelOcakSay=Object.keys(SZ).length;
})();
