/* AYIN GEOMETRİSİ · Geo-doku (Prof. Dr. Sinan OLKUN'un oyunundan). Takvim günlerinden ayrı kart, ay sonunda açılır. 30.12.2026 */
(function(){try{
const AD={ucgen:["üçgen","Üçgenler"],kare:["kare","Kareler"],cember:["çember","Çemberler"],dikdortgen:["dikdörtgen","Dikdörtgenler"],daire:["daire","Daireler"],dortgen:["dörtgen","Dörtgenler",4],besgen:["beşgen","Beşgenler",5],altigen:["altıgen","Altıgenler",6],sekizgen:["sekizgen","Sekizgenler",8],ucgen3:["üçgen","Üçgenler",3]};
const BOYA={kirmizi:["kırmızı","Kırmızılar","#d62839"],mavi:["mavi","Maviler","#1971c2"],sari:["sarı","Sarılar","#dd9f00"],siyah:["siyah","Siyahlar","#2b2a3d"]};
const RENK={ucgen:"#e8590c",kare:"#2b8a3e",cember:"#1971c2",dikdortgen:"#c2255c",daire:"#5f3dc4",dortgen:"#2b8a3e",besgen:"#1971c2",altigen:"#c2255c",sekizgen:"#5f3dc4",ucgen3:"#e8590c"},MOR="#5f3dc4";
const bas=t=>t[0].toLocaleUpperCase("tr")+t.slice(1);
// ---- şekiller: 100x100 kutuda, içi boş çizgi. Aynı şekil büyük, küçük ve dönük gelir
const dik=(w,h,a)=>`<rect x="${50-w/2}" y="${50-h/2}" width="${w}" height="${h}" rx="1" transform="rotate(${a} 50 50)"/>`;
const SEK={ucgen:['<path d="M50 14L90 82H10Z"/>','<path d="M14 24L88 34L36 86Z"/>','<path d="M22 12V86H78Z"/>','<path d="M8 32V74H92Z"/>'],
 kare:[dik(42,42,0),dik(56,56,45),dik(70,70,0),dik(54,54,20)],
 cember:[24,42,34,28].map(r=>`<circle cx="50" cy="50" r="${r}"/>`),
 dikdortgen:[dik(38,68,0),dik(72,34,40),dik(84,46,0),dik(66,28,-52)],daire:[34,22,42,28].map(r=>`<circle cx="50" cy="50" r="${r}" fill="currentColor"/>`)};
const cok=(n,r,a)=>`<path d="M${[...Array(n).keys()].map(i=>{const q=(a+i*360/n)*Math.PI/180;return(50+r*Math.sin(q)).toFixed(1)+" "+(50-r*Math.cos(q)).toFixed(1)}).join("L")}Z"/>`,yol=p=>`<path d="M${p}Z"/>`;
Object.assign(SEK,{ucgen3:SEK.ucgen,dortgen:[dik(54,54,0),yol("30 24L70 24L90 78L10 78"),dik(78,40,-24),yol("30 26L92 26L70 76L8 76")],besgen:[cok(5,42,0),yol("50 12L86 44L86 86L14 86L14 44"),cok(5,31,22),yol("16 24L66 14L90 50L62 86L20 76")],altigen:[cok(6,42,30),cok(6,30,0),yol("26 28L74 28L94 50L74 72L26 72L6 50"),yol("38 12L78 22L88 58L62 88L24 78L12 40")],sekizgen:[cok(8,43,22.5),cok(8,30,0),yol("32 28L68 28L92 40L92 60L68 72L32 72L8 60L8 40"),cok(8,37,8)]});
const svg=(k,n)=>`<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="6.5" stroke-linejoin="round">${SEK[k][n]}</g></svg>`;
// ---- turlar. tip: sutun (sütun adı üstte), satir (ok sağda), tek (her satır ve sütunda bir tane)
const latin=(K,D)=>D.map(r=>r.map(i=>K[i]));
const K4=["ucgen","kare","cember","dikdortgen"],K3=["ucgen","cember","kare"],K3b=["kare","dikdortgen","cember"];
const kur=(S,C)=>S.map((r,y)=>r.map((k,x)=>C?{k,r:C[y][x]}:{k})),duz=(K,R)=>[...Array(R).keys()].map(()=>K),sat=K=>K.map(k=>K.map(()=>k));
const L4=[[0,1,2,3],[1,0,3,2],[2,3,0,1],[3,2,1,0]],M4=[[0,1,2,3],[2,3,0,1],[3,2,1,0],[1,0,3,2]],L3=[[0,1,2],[1,2,0],[2,0,1]],M3=[[0,2,1],[1,0,2],[2,1,0]];
const K2=["ucgen","kare","cember","daire"],K2b=["dikdortgen","daire","kare","cember"],K3a=["ucgen3","dortgen","besgen","altigen"],K3c=["dortgen","besgen","altigen","sekizgen"],B4=["kirmizi","mavi","sari","siyah"];
const TEK="Her satırda ve her sütunda her şekilden yalnız bir tane olsun.",ALT="Altın çerçeveli şekiller yerinde kalır.";
const OYUN={
"1-1":{ay:"Ocak",acilis:"2027-01-31",alt:"Geo-doku: şekilleri tanı, yerine koy",kagit:K4,turlar:[
 {tip:"sutun",K:K4,coz:kur(duz(K4,4)),hazir:[0,1,2,3],q:"Şekilleri ait oldukları sütuna taşı.",soz:"Önce şekle, sonra boş kutuya dokun.",ornek:"tasi"},
 {tip:"satir",K:K3,coz:kur(sat(K3)),hazir:[],q:"9 şekli okların gösterdiği satırlara yerleştir. Her satırda aynı şekil olsun.",soz:"Okun üstündeki adı oku, o şekli bul."},
 {tip:"tek",K:K3,coz:kur(latin(K3,[[0,1,2],[2,0,1],[1,2,0]])),hazir:[0,1,2],q:TEK,soz:ALT,ornek:"tek"},
 {tip:"tek",K:K3b,coz:kur(latin(K3b,[[1,2,0],[0,1,2],[2,0,1]])),hazir:[4],q:"Bu kez dikdörtgen de var. Yine her satırda ve her sütunda her şekilden bir tane olsun.",soz:"Kare mi, dikdörtgen mi? Kenarlarına bak."}]},
"2-1":{ay:"Ocak",acilis:"2027-01-31",alt:"Geo-doku: çember ile daireyi ayırt et",kagit:K2,turlar:[
 {tip:"sutun",K:K2,coz:kur(duz(K2,4)),hazir:[0,1,2,3],q:"Şekilleri ait oldukları sütuna taşı. Çemberin içi boş, dairenin içi doludur.",soz:"Önce şekle, sonra boş kutuya dokun.",ornek:"tasi"},
 {tip:"satir",K:K2b,coz:kur(sat(K2b)),hazir:[0,5,10,15],q:"Şekilleri okların gösterdiği satırlara yerleştir. Her satırda aynı şekil olsun.",soz:"Okun üstündeki adı oku, o şekli bul."},
 {tip:"tek",K:K2,coz:kur(latin(K2,L4)),hazir:[0,1,2,3,4,7,9,14],q:TEK,soz:ALT,ornek:"tek"},
 {tip:"tek",K:K2b,coz:kur(latin(K2b,M4)),hazir:[1,4,10,15],q:"Şekilleri kutulara yerleştir. Her satırda ve her sütunda her şekilden yalnız bir tane olsun.",soz:"Önce en çok şekli olan satıra bak."}]},
"3-1":{ay:"Ocak",acilis:"2027-01-31",alt:"Geo-doku: kenarları say, adını bul",kagit:K3a,kenar:1,turlar:[
 {tip:"sutun",K:K3a,coz:kur(duz(K3a,4)),hazir:[0,1,2,3],q:"Her şeklin kenarlarını say, ait olduğu sütuna taşı.",soz:"Önce şekle, sonra boş kutuya dokun.",ornek:"tasi"},
 {tip:"satir",K:K3c,coz:kur(sat(K3c)),hazir:[0,5,10,15],q:"Sekizgen de geldi! Şekilleri okların gösterdiği satırlara yerleştir.",soz:"Kenarları say, oktaki adı bul."},
 {tip:"tek",K:K3a,coz:kur(latin(K3a,L4)),hazir:[0,1,2,3,4,7,9,14],q:TEK,soz:ALT,ornek:"tek"},
 {tip:"tek",K:K3c,coz:kur(latin(K3c,M4)),hazir:[1,4,10,15],q:"Şekilleri kutulara yerleştir. Her satırda ve her sütunda her şekilden yalnız bir tane olsun.",soz:"Karıştırırsan kenarları yeniden say."}]},
"4-1":{ay:"Ocak",acilis:"2027-01-31",alt:"Geo-doku: hem şekle hem renge bak",kagit:K4,boya:B4,turlar:[
 {tip:"ikili",K:K4,B:B4,coz:kur(duz(K4,4),B4.map(b=>B4.map(()=>b))),hazir:[0,5,10,15],q:"Her şekli kendi sütununa ve kendi renginin satırına koy.",soz:"Önce şekle, sonra boş kutuya dokun.",ornek:"tasi"},
 {tip:"tek",K:K3,B:["kirmizi","mavi","sari"],coz:kur(latin(K3,L3),latin(["kirmizi","mavi","sari"],M3)),hazir:[0,1,2],q:"Her satırda ve her sütunda şekiller de renkler de birbirinden farklı olsun.",soz:ALT,ornek:"renk"},
 {tip:"tek",K:K4,B:B4,coz:kur(latin(K4,L4),latin(B4,M4)),hazir:[0,1,2,3,4,7,9,14],q:"Şimdi 4 şekil ve 4 renk var. Her satırda ve her sütunda şekiller de renkler de farklı olsun.",soz:"Satırda hangi şekil ve hangi renk eksik?"},
 {tip:"tek",K:K4,B:B4,coz:kur(latin(K4,M4),latin(B4,L4)),hazir:[0,3,5,6,12],q:"Şekilleri kutulara yerleştir. Her satırda ve her sütunda şekiller de renkler de farklı olsun.",soz:"Önce en çok şekli olan satıra bak."}]}};
for(const o of Object.values(OYUN))o.turlar.forEach(T=>{T.R=T.coz.length;T.C=T.coz[0].length;T.ust=T.tip==="sutun"?T.K.map(k=>AD[k]):T.tip==="ikili"?T.K.map(k=>[AD[k][0],bas(AD[k][0])]):[];T.sag=T.tip==="satir"?T.K.map(k=>AD[k]):T.tip==="ikili"?T.B.map(b=>[BOYA[b][0],bas(BOYA[b][0])]):[]});
const KARIS=[7,2,10,5,0,8,3,11,6,1,9,4];
const css=`#geo{position:fixed;left:0;right:0;bottom:0;top:0;z-index:9990;display:flex;flex-direction:column;background:#f3f0fa;color:#2b2a3d;font-family:var(--body);user-select:none;-webkit-user-select:none;touch-action:none;overflow:hidden}
#geo button{font-family:inherit;touch-action:manipulation}
#geo .gu{display:flex;align-items:center;gap:8px;padding:calc(6px + env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) 6px max(12px,env(safe-area-inset-left,0px))}
#geo .gu b{flex:1;font:600 calc(var(--u)*1.05)/1.1 var(--display);background:#ebe5ff;border-radius:999px;padding:.5em .8em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#geo .gc{border:2px solid #ddd6f3;background:#fff;color:#5f3dc4;font-weight:800;font-size:calc(var(--u)*.92);border-radius:14px;min-height:44px;padding:0 .9em}
#geo .gad{display:flex;gap:6px;padding:0 12px 6px}#geo .gad i{flex:1;height:7px;border-radius:9px;background:#e0dcee;transition:background .4s}#geo .gad i.b{background:#3dbb8a}#geo .gad i.s{background:#7c5cff}
#geo .gq{display:flex;align-items:center;gap:10px;background:#fff;margin:0 12px;padding:.5em .8em;border-radius:18px 18px 0 0;font:600 calc(var(--u)*1.12)/1.22 var(--display);min-height:3.2em}
#geo .gq span{flex:1;text-wrap:pretty}#geo .gses{flex:none;width:46px;height:46px;border-radius:50%;border:2px solid #ddd6f3;background:#fff;font-size:21px;padding:0;line-height:1}
#geo .gs{position:relative;flex:1;min-height:0;margin:0 12px;overflow:hidden;background:linear-gradient(#74d0f0,#2f86c1);}
#geo .gb{display:flex;justify-content:center;gap:12px;background:#fff;margin:0 12px calc(8px + env(safe-area-inset-bottom,0px));padding:7px 12px;border-radius:0 0 18px 18px}
#geo .gb button{min-height:48px;min-width:8.2em;border-radius:15px;border:2px solid #ddd6f3;background:#fff;color:#5f3dc4;font-weight:800;font-size:calc(var(--u)*1.02)}#geo .gb .gt{background:#7c5cff;border-color:#7c5cff;color:#fff}
#geo .gs>*{position:absolute}#geo .orb{display:none;align-items:center;gap:12px}#geo .orb b{font:600 calc(var(--u)*1.15)/1 var(--display);color:#5f3dc4}#geo.orn .gb>button{display:none}#geo.orn .orb{display:flex}
#geo .kb{border-radius:50%;border:2px solid rgba(255,255,255,.55);animation:geoK linear infinite;pointer-events:none}
@keyframes geoK{from{transform:translateY(0)}to{transform:translateY(-120vh)}}
#geo .kum{left:0;right:0;bottom:0;background:linear-gradient(#f0dcae,#dcbd7f);border-top:4px solid #f7e8c4}
#geo .tah{background:#c9ecfa;border:3px solid #fff;border-radius:18px;box-shadow:0 5px 0 rgba(20,60,110,.25)}
#geo .kt{border-radius:12px;background:#fff;box-shadow:inset 0 0 0 2px #9ed3ea;transition:background .25s,box-shadow .25s}
#geo .kt.hz{box-shadow:inset 0 0 0 3px #f2b705;background:#fffaf0}#geo .kt.bek{background:#f1ecff;box-shadow:inset 0 0 0 3px #b9a5ff}#geo .kt.uz{background:#d9ccff;box-shadow:inset 0 0 0 4px #7c5cff}
#geo .kt.yan{background:#fff0e0;box-shadow:inset 0 0 0 4px #ff7a1a}#geo .kt.ok{background:#e2f7ea;box-shadow:inset 0 0 0 3px #3dbb8a}
#geo .bnd{border-radius:16px;border:4px solid #ff9f1a;background:rgba(255,190,60,.22);pointer-events:none;transition:all .45s ease;z-index:3}
#geo .ba{display:flex;align-items:center;justify-content:center;font:600 14px/1 var(--display);color:#23405e;background:#fff;border-radius:9px;white-space:nowrap;transition:background .3s,color .3s,transform .3s}
#geo .ba span{display:inline-block;text-align:center}#geo .ba small{display:block;font-size:.84em;font-weight:600;line-height:1.05;color:#5f3dc4}#geo .ba.v small{color:#fff}#geo.rk .tep{background:rgba(255,255,255,.86)}#geo.rk .p.sc:not(.kn) svg,#geo.rk .p.sr svg{filter:drop-shadow(0 0 3px #7c5cff)}#geo .okk{clip-path:polygon(0 50%,17% 0,17% 14%,100% 14%,100% 86%,17% 86%,17% 100%);border-radius:0;background:#fff3c4}
#geo .ba.v{background:#7c5cff;color:#fff;transform:scale(1.06)}
#geo .tep{background:rgba(10,40,75,.3);border-radius:18px}
#geo .p{padding:0;border:0;background:none;color:${MOR};left:0;top:0;z-index:4;cursor:grab;transition:transform .42s cubic-bezier(.3,1.25,.5,1),width .3s,height .3s,color .4s;-webkit-tap-highlight-color:transparent;touch-action:none}
#geo .p svg{display:block;width:100%;height:100%;pointer-events:none;animation:geoS 2.6s ease-in-out infinite}
#geo:not(.rk) .p.t{color:#fff}#geo .p.kn svg{animation:none}#geo .p.sc{z-index:7}#geo:not(.rk) .p.sc{color:#ffe066}#geo:not(.rk) .p.kn.sc{color:#ff7a1a}#geo .p.sc svg{animation:geoB .7s ease-in-out infinite}
#geo .p.sr{transition:none;z-index:9}#geo:not(.rk) .p.sr{color:#ffe066}
#geo .p.yan svg{animation:geoT .42s ease 2}#geo:not(.rk) .p.yan{color:#e8590c}
#geo .p.se svg{animation:geoZ .7s ease}
@keyframes geoS{0%,100%{transform:translateY(-2%) rotate(-1.5deg)}50%{transform:translateY(3%) rotate(1.5deg)}}
@keyframes geoB{0%,100%{transform:scale(1.02)}50%{transform:scale(1.14)}}
@keyframes geoT{0%,100%{transform:none}25%{transform:translateX(-7%) rotate(-5deg)}75%{transform:translateX(7%) rotate(5deg)}}
@keyframes geoZ{0%,100%{transform:none}40%{transform:translateY(-14%) scale(1.12)}}
#geo .el{z-index:12;pointer-events:none;transition:transform .7s ease;filter:drop-shadow(0 3px 3px rgba(0,0,0,.3));left:0;top:0}
#geo .okt{pointer-events:none}#geo .okt svg{width:100%;height:100%;overflow:visible}#geo .okt.hop{animation:geoZ .6s ease 4}
#geo .bal{background:#fff;border:2px solid #d9cff7;border-radius:15px;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:800;line-height:1.15;padding:.35em .7em;text-wrap:balance}
#geo .bal:before{content:"";position:absolute;left:-10px;top:50%;margin-top:-7px;border:7px solid transparent;border-right-color:#fff;border-left:0}
#geo .son{inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u)*.7);background:#f3f0fa;padding:12px;text-align:center}
#geo .son .so{width:min(30vh,190px);height:min(30vh,190px)}#geo .son .so svg{width:100%;height:100%}
#geo .son h2{font-size:calc(var(--u)*1.7)}#geo .son .yl{font-size:calc(var(--u)*2.2);letter-spacing:.1em}#geo .son .yl i{font-style:normal;display:inline-block;animation:geoZ .7s ease both}#geo .son .yl i.y{filter:grayscale(1);opacity:.35}
#geo .son div.dg{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}#geo .son button{min-height:50px;border-radius:15px;padding:0 1.2em;font-weight:800;font-size:calc(var(--u)*1.02);border:2px solid #ddd6f3;background:#fff;color:#5f3dc4}#geo .son button.gt{background:#7c5cff;color:#fff;border-color:#7c5cff}
@media(max-height:480px) and (orientation:landscape){#geo{display:grid;grid-template-columns:1fr minmax(190px,27%);grid-template-rows:auto auto 1fr auto;column-gap:8px;padding:6px max(8px,env(safe-area-inset-right,0px)) 6px max(8px,env(safe-area-inset-left,0px))}#geo .gs{grid-column:1;grid-row:1/5;margin:0;border-radius:16px}#geo .gu{grid-column:2;padding:0 0 5px}#geo .gu b{display:none}#geo .gc{flex:1}#geo .gad{grid-column:2;padding:0 0 6px}#geo .gq{grid-column:2;margin:0;flex-direction:column;justify-content:center;text-align:center;padding:6px;overflow:hidden}#geo .gq span{flex:none}#geo .gb{grid-column:2;margin:0;flex-direction:column;gap:6px;padding:6px}#geo .gb button{min-height:44px}#geo .orb{flex-direction:column}#geo .son{grid-column:1/3}}
@media(prefers-reduced-motion:reduce){#geo .p svg,#geo .kb{animation:none!important}}
.geo-kart{display:flex;align-items:center;gap:14px;width:100%;padding:14px 16px;border:0;border-radius:20px;text-align:left;color:#fff;cursor:pointer;background:linear-gradient(135deg,#7c5cff,#5f3dc4);box-shadow:0 6px 16px rgba(95,61,196,.3);font:600 1.2rem/1.2 var(--display)}
.geo-kart small{display:block;font:700 .86rem/1.3 var(--body);margin-top:3px}.geo-kart svg{width:58px;height:58px;flex:none}.geo-kart.kl{background:#e6e1f4;color:#4a4663;box-shadow:none;cursor:default}
#geo-kagit{display:none}@media print{@page{size:A4 portrait;margin:10mm}body.geo-bas>*:not(#geo-kagit){display:none!important}body.geo-bas #geo-kagit{display:block;color:#111;font-family:var(--body);font-size:12.5pt}
#geo-kagit h1{font-size:17pt}#geo-kagit p{margin:1.5mm 0}#geo-kagit .iz{display:grid;grid-template-columns:repeat(4,32mm);width:128mm;margin:2mm auto}#geo-kagit .iz>*{height:32mm;border:.35mm solid #444;margin:0 -.35mm -.35mm 0;display:flex;align-items:center;justify-content:center;color:#111}#geo-kagit .iz.ad>*{height:8mm;border:0;font-weight:800}#geo-kagit .iz.k>*{border-style:dashed}#geo-kagit .iz svg{width:27mm;height:27mm}#geo-kagit .iz>*{position:relative}#geo-kagit .iz i{position:absolute;right:1.2mm;bottom:.6mm;font:700 8pt var(--body);color:#111}#geo-kagit .iz.ad>*{font-size:10.5pt;white-space:nowrap}#geo-kagit .sf{break-before:page}}`;
const say=(t,z)=>{try{if(typeof TTS!=="undefined")TTS.speak(t,z)}catch(e){}},sus=()=>{try{TTS.cancel()}catch(e){}},cal=k=>{try{sfx[k]()}catch(e){}};
let G=null;
const yil=()=>{const s=document.createElement("style");s.id="geo-stil";s.textContent=css;document.head.appendChild(s)};
function ac(g,ay){const O=OYUN[g+"-"+ay];if(!O)return;kapat();if(!document.getElementById("geo-stil"))yil();sus();
 const e=document.createElement("div");e.id="geo";e.innerHTML=`<div class="gu"><b>📐 Ayın Geometrisi</b><button class="gc" type="button">Haritaya dön</button></div><div class="gad">${O.turlar.map(()=>"<i></i>").join("")}</div><div class="gq"><span></span><button class="gses" type="button" aria-label="Soruyu dinle">🔊</button></div><div class="gs"></div><div class="gb"><button type="button" class="gg">↩ Geri al</button><button type="button" class="gt">Tamam</button><div class="orb"><b>Örneği izle</b><button type="button" class="gt gec">Hadi başla ▶</button></div></div>`;
 document.body.appendChild(e);document.documentElement.style.overflow="hidden";
 G={e,O,g,ay,i:0,yildiz:[],no:0,q:s=>e.querySelector(s)};
 G.q(".gc").onclick=kapat;G.q(".gses").onclick=()=>say(G.q(".gq span").textContent,true);G.q(".gg").onclick=()=>{ornekBit();if(G.kilit||!G.gec.length)return;G.yer=G.gec.pop();G.sec=null;temiz();cal("pop");diz()};G.q(".gt").onclick=tamam;G.q(".gec").onclick=ornekBit;
 G.ro=new ResizeObserver(()=>{if(G)diz(true)});G.ro.observe(e);G.ro.observe(G.q(".gs"));
 e.addEventListener("pointerdown",ev=>{if(G&&G.orn&&!ev.target.closest(".gu,.gses")){ornekBit();ev.stopPropagation();ev.preventDefault()}},true);
 tur(0)}
function kapat(){if(!G)return;G.no++;sus();G.ro.disconnect();G.e.remove();document.documentElement.style.overflow="";G=null}
const bekle=(ms,no)=>new Promise((r,x)=>setTimeout(()=>G&&G.no===no?r():x("dur"),ms));
function tur(i){G.no++;G.e.classList.remove("orn");G.i=i;const T=G.T=G.O.turlar[i],S=G.q(".gs");G.kilit=false;G.sec=null;G.gec=[];G.yanlis=0;G.orn=null;G.son=null;
 [...G.e.querySelectorAll(".gad i")].forEach((n,k)=>n.className=k<i?"b":k===i?"s":"");G.q(".gq span").textContent=T.q;
 const say_={},hepsi=[];T.coz.forEach((r,y)=>r.forEach(({k,r:b},x)=>{const c=y*T.C+x;say_[k]=(say_[k]==null?-1:say_[k])+1;hepsi.push({k,r:b,n:say_[k]%4,ev:c})}));G.e.classList.toggle("rk",!!T.B);
 const haz=hepsi.filter(p=>T.hazir.includes(p.ev)),bos=hepsi.filter(p=>!T.hazir.includes(p.ev)),sira=KARIS.filter(n=>n<bos.length);
 G.P=haz.map(p=>Object.assign(p,{hz:1})).concat(sira.map(n=>bos[n]));G.yer=G.P.map(p=>p.hz?p.ev:-1);
 S.innerHTML=Array.from({length:7},(_,k)=>`<i class="kb" style="left:${6+k*14}%;bottom:-${20+k*9%50}px;width:${8+k*5%12}px;height:${8+k*5%12}px;animation-duration:${11+k*3%8}s;animation-delay:-${k*2.3}s"></i>`).join("")+`<div class="kum"></div><div class="tep"></div><div class="tah"></div>`+
  T.ust.concat(T.sag).map((a,i)=>`<div class="ba ${i>=T.ust.length?"okk":""}"><span>${a[1]}${a[2]?`<small>${a[2]} kenar</small>`:""}</span></div>`).join("")+Array.from({length:T.R*T.C},(_,c)=>`<div class="kt${T.hazir.includes(c)?" hz":""}" data-c="${c}"></div>`).join("")+
  G.P.map((p,k)=>`<button type="button" class="p" data-p="${k}" aria-label="${(p.r?BOYA[p.r][0]+" ":"")+AD[p.k][0]}"${p.r?` style="color:${BOYA[p.r][2]}"`:""}>${svg(p.k,p.n)}</button>`).join("")+`<div class="okt"></div><div class="bal"></div>`;
 G.p=[...S.querySelectorAll(".p")];G.kt=[...S.querySelectorAll(".kt")];G.ba=[...S.querySelectorAll(".ba")];G.bu=G.ba.slice(0,T.ust.length);G.bs=G.ba.slice(T.ust.length);
 G.p.forEach((n,k)=>tut(n,k));G.kt.forEach((n,c)=>n.onclick=()=>kutu(c));okti("happy");soz(T.soz);diz(true);say(T.q);if(T.ornek)ornek(T.ornek)}
const okti=m=>{try{G.q(".okt").innerHTML=mascot(m)}catch(e){}};
const soz=t=>{G.q(".bal").textContent=t;balSig()};
function balSig(){const b=G.q(".bal");if(!b)return;let f=G.u*1.02;b.style.fontSize=f+"px";while(f>11&&(b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1)){f-=.5;b.style.fontSize=f+"px"}}
// ---- yerleşim: dar ekranda tahta üstte, tepsi altta; geniş ekranda tahta solda, tepsi ve Okti sağda
function diz(hizli){if(!G||!G.T)return;const cub=document.getElementById("ocakbar")||document.getElementById("finbar"),cr=cub&&cub.getBoundingClientRect();G.e.style.top=(cr?Math.max(0,cr.bottom):0)+"px";
 const eW=G.e.clientWidth,eH=G.e.clientHeight;G.u=Math.max(15,Math.min(30,Math.min(eW/24,eH/36)));if(eW>eH*1.15)G.u=Math.max(15,Math.min(34,eH/27));G.e.style.setProperty("--u",G.u+"px");
 const S=G.q(".gs"),W=S.clientWidth,H=S.clientHeight,T=G.T,yat=W>H*1.12,n=G.P.filter(p=>!p.hz).length,put=(x,X,Y,w,h)=>{x.style.left=X+"px";x.style.top=Y+"px";x.style.width=w+"px";x.style.height=h+"px"};if(W<50||H<50)return;
 const alt=yat&&H<400;const ob=alt?Math.max(46,H*.15):yat?Math.max(64,Math.min(170,H*.26)):Math.max(52,Math.min(130,H*.145)),pay=Math.max(5,H*.012),m=yat?Math.max(10,W*.012):8;
 let cw,ch,bx,by,tx,ty,tw,th,tk,ts,sat=T.sag.length>0,kn=G.O.kenar,bs=T.ust.length?Math.max(kn?36:24,G.u*(kn?2.5:1.7)):0;
 const g=4,ic=8;
 if(yat){const aw=W*(sat?.62:.56)-2*m,ah=H-(alt?ob:0)-2*m-bs-2*ic;const okw=sat?(T.B?Math.max(84,G.u*5.6):Math.max(110,G.u*7.2)):0;ch=Math.min(ah/T.R,(aw-okw-2*ic)/T.C);cw=Math.min(ch*(bs?1.8:1.3),(aw-okw-2*ic)/T.C);G.okw=okw;
  const bw=cw*T.C+2*ic;bx=Math.max(m,(W*(sat?.62:.56)-bw-okw)/2);by=(H-(alt?ob:0)-(ch*T.R+2*ic+bs))/2+bs;tx=bx+bw+okw+m*1.5;tw=W-tx-m;ty=m;th=H-ob-2*m-pay}
 else{const okw=G.okw=sat?(T.B?Math.max(72,Math.min(180,G.u*4.9)):Math.max(96,Math.min(230,G.u*6.6))):0,aw=W-2*m-okw-2*ic,sr=n>6&&W<560?2:n>9?2:1,ah=H-ob-bs-2*ic-3*pay-4;ch=ah/(T.R+sr*.86);ch=Math.min(ch,aw/T.C*1.02);cw=Math.min(aw/T.C,ch*1.38);if(cw<ch)ch=Math.max(cw,Math.min(ch,cw*1.02));
  const bw=cw*T.C+2*ic,bh=ch*T.R+2*ic;const kal=H-ob-bs-bh;th=Math.min(kal-3*pay,sr*ch*1.02+10);tx=m;tw=W-2*m;const bo=(kal-th)/3;bx=(W-bw-okw)/2;by=bo+bs;ty=by+bh+bo}
 let en=0;for(let r=1;r<=n;r++){const c=Math.ceil(n/r),z=Math.min((tw-10)/c,(th-8)/r);if(z>en){en=z;tk=c}}ts=Math.min(en,Math.min(cw,ch)*1.02);const tr=Math.ceil(n/tk);
 if(yat){const h=Math.min(th,tr*ts*1.16+14);ty+=(th-h)/2;th=h}
 put(G.q(".tah"),bx-3,by-3,cw*T.C+2*ic+6,ch*T.R+2*ic+6);put(G.q(".tep"),tx,ty,tw,th);G.q(".kum").style.height=ob*.62+"px";
 G.hc=c=>({x:bx+ic+(c%T.C)*cw+cw/2,y:by+ic+Math.floor(c/T.C)*ch+ch/2});
 G.kt.forEach((k,c)=>{const q=G.hc(c);put(k,q.x-cw/2+g/2,q.y-ch/2+g/2,cw-g,ch-g)});
 G.bs.forEach((b,k)=>{put(b,bx+cw*T.C+2*ic+6,by+ic+k*ch+ch*(kn?.14:.22),G.okw-8,ch*(kn?.72:.56));b.style.paddingLeft=G.okw*.13+"px"});G.bu.forEach((b,k)=>put(b,bx+ic+k*cw+1.5,by-bs-1,cw-3,bs-5));
 const sig=(L,f,gen)=>{if(!L.length)return;const hep=z=>L.forEach(b=>b.style.fontSize=z+"px");hep(f);while(f>10&&L.some(b=>b.firstChild.offsetWidth*(b.textContent.length>11&&!kn?.82:1)>gen)){f-=.5;hep(f)}L.forEach(b=>{const z=b.firstChild;z.style.transform=z.offsetWidth>gen?`scaleX(${(gen/z.offsetWidth).toFixed(3)})`:""})};
 sig(G.bs,Math.min(ch*(kn?.26:.3),G.u*1.25),(G.okw-8)*.8-6);sig(G.bu,Math.min(bs*(kn?.42:.7),G.u*1.25),cw-(T.B?4:9));
 const ps=Math.min(cw,ch)*.86,ts2=ts*.92;let s=-1;const bosY=G.P.map(p=>p.hz?null:++s);
 G.olc={ps,ts:ts2};
 G.p.forEach((el,k)=>{const c=G.yer[k];let q,z;if(c>=0){q=G.hc(c);z=ps}else{const j=bosY[k],r=Math.floor(j/tk),say2=r===tr-1?n-tk*(tr-1):tk,gx=tw/tk;q={x:tx+tw/2+((j%tk)-(say2-1)/2)*Math.min(gx,ts*1.25),y:ty+th*(r+.5)/tr};z=ts2}
  if(G.surk===k)return;el.classList.toggle("t",c<0);el.classList.toggle("kn",c>=0);el.classList.toggle("sc",G.sec===k);yerles(el,q.x,q.y,z,hizli)});
 G.kt.forEach((k,c)=>k.classList.toggle("bek",G.sec!=null&&!G.P.some((p,j)=>p.hz&&G.yer[j]===c)&&!G.yer.includes(c)));
 const ox=yat&&!alt?tx:m,ow=ob*1.02,o=G.q(".okt"),b=G.q(".bal");put(o,ox,H-ob-2,ow,ob);const bh=Math.min(ob*.74,G.u*3.4),bgen=Math.min((yat&&!alt?tx+tw:W-m)-ox-ow-14,G.u*(alt?34:24));put(b,ox+ow+10,H-ob*.5-bh/2-3,bgen,bh);balSig();const bo=W+"x"+H;if(G.orn&&G.boy&&G.boy!==bo&&hizli&&performance.now()-G.ot>500)ornekBit();G.boy=bo}
function yerles(el,x,y,z,hizli){if(hizli)el.style.transition="none";el.style.width=el.style.height=z+"px";el.style.transform=`translate(${x-z/2}px,${y-z/2}px)`;if(hizli){void el.offsetWidth;el.style.transition=""}}
const temiz=()=>{G.e.querySelectorAll(".yan").forEach(n=>n.classList.remove("yan"));const b=G.q(".bnd");if(b)b.remove()};
const kaydet=()=>{G.gec.push(G.yer.slice());if(G.gec.length>40)G.gec.shift()};
function koy(k,c){const T=G.T;if(c>=0&&G.P.some((p,j)=>p.hz&&G.yer[j]===c)){soz("Altın çerçeveli şekil yerinde kalır.");cal("step");G.sec=null;diz();return}
 temiz();kaydet();const eski=G.yer[k],o=c>=0?G.yer.indexOf(c):-1;if(o>=0&&o!==k)G.yer[o]=eski;G.yer[k]=c;G.sec=null;cal("pop");soz(G.yer.includes(-1)?T.soz:"Hepsi yerleşti. Hazırsan Tamam'a bas.");diz()}
function kutu(c){if(G.kilit||G.orn)return;if(G.sec!=null)koy(G.sec,c);else if(!G.yer.includes(c)){soz("Önce bir şekle dokun.");cal("step")}}
function sec(k){if(G.kilit)return;if(G.P[k].hz){if(G.sec!=null){koy(G.sec,G.yer[k]);return}soz("Altın çerçeveli şekil yerinde kalır.");return}
 if(G.sec!=null&&G.sec!==k&&G.yer[k]>=0){koy(G.sec,G.yer[k]);return}temiz();G.sec=G.sec===k?null:k;cal("step");if(G.sec!=null)soz("Şimdi boş bir kutuya dokun.");else soz(G.T.soz);diz()}
function tut(el,k){let b=null;el.addEventListener("pointerdown",e=>{if(G.kilit||G.orn)return;b={x:e.clientX,y:e.clientY,s:0};try{el.setPointerCapture(e.pointerId)}catch(_){}});
 el.addEventListener("pointermove",e=>{if(!b||G.P[k].hz||G.kilit)return;if(!b.s&&Math.hypot(e.clientX-b.x,e.clientY-b.y)>9){b.s=1;G.surk=k;temiz();G.sec=null;el.classList.add("sr")}
  if(b.s){const r=G.q(".gs").getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,z=G.olc.ps*1.08;yerles(el,x,y-z*.15,z);b.c=bul(x,y);G.kt.forEach((q,c)=>q.classList.toggle("uz",c===b.c))}});
 const bit=e=>{if(!b)return;const w=b;b=null;if(w.s){G.surk=null;el.classList.remove("sr");G.kt.forEach(q=>q.classList.remove("uz"));const c=e.type==="pointercancel"?null:w.c;if(c!=null&&c!==G.yer[k])koy(k,c);else if(c==null&&G.yer[k]>=0&&e.type!=="pointercancel")koy(k,-1);else diz()}else if(e.type==="pointerup")sec(k)};
 el.addEventListener("pointerup",bit);el.addEventListener("pointercancel",bit);el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();if(!G.orn)sec(k)}})}
function bul(x,y){let en=null,m=1e9;G.kt.forEach((k,c)=>{const q=G.hc(c),dx=Math.abs(x-q.x),dy=Math.abs(y-q.y);if(dx<k.offsetWidth*.62&&dy<k.offsetHeight*.62&&dx+dy<m){m=dx+dy;en=c}});return en}
// ---- denetim
const tur_=c=>{const j=G.yer.indexOf(c);return j<0?null:G.P[j].k};
const boya_=c=>{const j=G.yer.indexOf(c);return j<0?null:G.P[j].r},ist=c=>G.T.coz[Math.floor(c/G.T.C)][c%G.T.C],uyar=(p,c)=>{const q=ist(c);return p.k===q.k&&(!q.r||p.r===q.r)};
function hata(){const T=G.T;if(T.tip!=="tek"){for(let c=0;c<T.R*T.C;c++){const q=ist(c),k=tur_(c);if(k!==q.k)return{L:[c],n:"sekil"};if(q.r&&boya_(c)!==q.r)return{L:[c],n:"renk"}}return null}
 for(const [K,f,n] of [[T.K,tur_,"sekil"],[T.B||[],boya_,"renk"]])for(let ek=0;ek<2;ek++)for(let a=0;a<(ek?T.C:T.R);a++){const C=[...Array(ek?T.R:T.C).keys()].map(b=>ek?b*T.C+a:a*T.C+b);for(const k of K){const L=C.filter(c=>f(c)===k);if(L.length>1)return{L,C,ek,k,n}}}return null}
const adi=(n,k)=>n==="renk"?BOYA[k][0]+" şekil":AD[k][0];
const YER=["","","iki","üç","dört"];
function tamam(){ornekBit();if(G.kilit)return;G.sec=null;temiz();if(G.yer.includes(-1)){soz(G.yer.every((c,k)=>c<0||G.P[k].hz)?"Önce şekilleri kutulara yerleştir.":"Yerleşmeyen şekil kaldı. Hepsini yerleştir.");diz();return}
 diz();const h=hata();if(!h){kutla();return}G.yanlis++;cal("bad");okti("think");const T=G.T;h.L.forEach(c=>{G.kt[c].classList.add("yan");G.p[G.yer.indexOf(c)].classList.add("yan")});
 let m;if(T.tip==="tek"){band(h.C,h.ek);m=`Bu ${h.ek?"sütunda":"satırda"} ${YER[h.L.length]} tane ${adi(h.n,h.k)} var. Birinin yerini değiştir.`}
 else{const k=tur_(h.L[0]),b=boya_(h.L[0]),A=AD[k],kes=(b&&h.n==="renk")?1:0;m=G.yanlis<2?(kes?"Turuncu kutudaki şeklin rengine bak. Satırı doğru mu?":G.O.kenar?"Turuncu kutudaki şeklin kenarlarını say. Kaç kenarı var?":k==="cember"||k==="daire"?(G.g===1?"Turuncu kutudaki şekle bak. Köşesi var mı?":"Turuncu kutudaki şeklin içi boş mu, dolu mu?"):"Turuncu kutudaki şekle bak. Kenarları nasıl?"):kes?`Turuncu kutuda ${BOYA[b][0]} bir şekil var. Onu ${BOYA[b][0]} satırına götür.`:`Turuncu kutuda ${A[2]?A[2]+" kenarlı bir şekil var, adı "+A[0]:A[0]+" var"}. Onu ${T.B?A[0]:A[1].toLocaleLowerCase("tr")} ${T.tip==="satir"?"satırına":"sütununa"} götür.`}
 if(G.yanlis>=3){yardim();return}soz(m);say(m)}
// üçüncü yanlışta Okti bir şekli doğru yerine götürür, kalanı çocuk yapar
async function yardim(){const no=++G.no,T=G.T;G.kilit=true;const m="Birini ben yerine koyayım. Kalanını sen düzelt.";soz(m);say(m);try{await bekle(1500,no);const pr=c=>G.P[G.yer.indexOf(c)],c=[...Array(T.R*T.C).keys()].find(c=>!uyar(pr(c),c)),j=c==null?-1:G.P.findIndex((p,i)=>!p.hz&&uyar(p,c)&&!uyar(p,G.yer[i]));
  if(c!=null&&j>=0){temiz();kaydet();const o=G.yer.indexOf(c);G.yer[o]=G.yer[j];G.yer[j]=c;cal("pop");diz();G.kt[c].classList.add("ok");await bekle(900,no);G.kt[c].classList.remove("ok")}G.kilit=false;okti("happy");soz(hata()?"Şimdi kalanını sen düzelt.":"Şimdi hepsi tamam. Tamam'a bas.")}catch(e){}}
function band(C,ek){let b=G.q(".bnd");const T=G.T;if(!b){b=document.createElement("div");b.className="bnd";G.q(".gs").appendChild(b)}const k=G.kt[C[0]],l=G.kt[C[C.length-1]];b.style.left=k.offsetLeft-5+"px";b.style.top=k.offsetTop-5+"px";b.style.width=l.offsetLeft+l.offsetWidth-k.offsetLeft+10+"px";b.style.height=l.offsetTop+l.offsetHeight-k.offsetTop+10+"px";return b}
async function kutla(){const no=++G.no,T=G.T;G.kilit=true;G.yildiz[G.i]=G.yanlis===0;okti("wow");G.q(".okt").classList.add("hop");
 const m=T.tip==="ikili"?"Şekiller de renkler de yerinde!":T.B?"Şekiller de renkler de hep farklı!":T.tip==="sutun"?"Bütün şekiller kendi sütununda!":T.tip==="satir"?"Her satırda aynı şekil var!":"Her satırda ve her sütunda birer tane!";soz(m);cal("goal");say(m);
 try{const gez=async(ek)=>{for(let a=0;a<(ek?T.C:T.R);a++){const C=[...Array(ek?T.R:T.C).keys()].map(b=>ek?b*T.C+a:a*T.C+b);band(C,ek);const ba=(ek?G.bu:G.bs)[a];if(ba)ba.classList.add("v");C.forEach((c,z)=>{G.kt[c].classList.add("ok");const p=G.p[G.yer.indexOf(c)];if(!T.B)p.style.color=RENK[tur_(c)];p.classList.remove("se");void p.offsetWidth;p.classList.add("se")});cal("step");await bekle(620,no)}};
  if(T.tip!=="sutun")await gez(0);if(T.tip!=="satir")await gez(1);const b=G.q(".bnd");if(b)b.remove();await bekle(1100,no);if(G.i+1<G.O.turlar.length)tur(G.i+1);else bitti()}catch(e){}}
function bitti(){G.no++;[...G.e.querySelectorAll(".gad i")].forEach(n=>n.className="b");const y=G.yildiz.filter(Boolean).length;try{store.geo=store.geo||{};const a=G.g+"-"+G.ay;store.geo[a]=Math.max(store.geo[a]||0,y);save()}catch(e){}
 const d=document.createElement("div");d.className="son";let o="";try{o=mascot("wow")}catch(e){}d.innerHTML=`<div class="so">${o}</div><h2>Şekil ustası oldun!</h2><div class="yl">${G.O.turlar.map((_,k)=>`<i class="${k<y?"":"y"}" style="animation-delay:${k*.18}s">⭐</i>`).join("")}</div><div class="dg"><button type="button" class="gt">Haritaya dön</button><button type="button" class="yn">Yeniden oyna</button><button type="button" class="yz">🖨️ Kesip oynanan kâğıt</button></div>`;
 G.e.appendChild(d);d.style.position="absolute";d.querySelector(".gt").onclick=kapat;d.querySelector(".yn").onclick=()=>{d.remove();G.yildiz=[];tur(0)};d.querySelector(".yz").onclick=yazdir;cal("goal");say("Şekil ustası oldun!");try{kart()}catch(e){}}
// ---- örnek animasyonları; dokununca geçilir
function ornekBit(){if(!G||!G.orn)return;const o=G.orn;G.orn=null;G.e.classList.remove("orn");G.no++;G.yer=o;G.e.querySelectorAll(".el,.et,.bnd").forEach(n=>n.remove());G.kt.forEach(k=>k.classList.remove("uz","yan","ok"));G.ba.forEach(b=>b.classList.remove("v"));G.p.forEach(p=>p.classList.remove("yan"));soz(G.T.soz);diz()}
async function ornek(tip){const no=G.no,T=G.T,S=G.q(".gs");G.orn=G.yer.slice();G.ot=performance.now();G.e.classList.add("orn");const el=document.createElement("div");el.className="el";el.textContent="👆";el.style.fontSize=G.u*2.3+"px";el.style.transform=`translate(${S.clientWidth*.7}px,${S.clientHeight*.8}px)`;S.append(el);
 const git=(x,y)=>{el.style.transform=`translate(${x-G.u*.6}px,${y+G.u*.5}px)`},sm=k=>{const p=G.p[k].getBoundingClientRect(),r=S.getBoundingClientRect();return[p.left-r.left+p.width/2,p.top-r.top+p.height/2]};
 const goster=async(k,c)=>{await bekle(250,no);git(...sm(k));await bekle(800,no);G.sec=k;cal("step");diz();await bekle(420,no);const q=G.hc(c);git(q.x,q.y);G.kt[c].classList.add("uz");await bekle(800,no);G.sec=null;G.kt[c].classList.remove("uz");G.yer[k]=c;cal("pop");diz();el.style.transform=`translate(${S.clientWidth*.8}px,${S.clientHeight*.82}px)`;await bekle(650,no)};
 try{if(tip==="tasi"){const bos=[...Array(T.R*T.C).keys()].filter(c=>!T.hazir.includes(c)),c=bos.find(c=>T.B?c%T.C===0:G.g===2?c%T.C===3:c%T.C===0),k=G.P.findIndex(p=>!p.hz&&uyar(p,c)),A=AD[G.P[k].k],b=G.P[k].r;soz(b?`Bu şekil ${BOYA[b][0]} bir ${A[0]}.`:A[2]?`Kenarları sayalım: ${A[2]} kenar. Bu bir ${A[0]}.`:G.g===2?"İçi dolu. Bu bir daire.":`Bu şekil bir ${A[0]}.`);await goster(k,c);G.bu[c%T.C].classList.add("v");if(b)G.bs[Math.floor(c/T.C)].classList.add("v");G.kt[c].classList.add("ok");soz(b?`${bas(A[0])} sütununa, ${BOYA[b][0]} satırına koyduk.`:`Onu ${A[1].toLocaleLowerCase("tr")} sütununa koyduk.`);await bekle(2100,no)}
 else{el.style.opacity=0;await bekle(300,no);soz("Yan yana kutulara satır denir.");const SA=[...Array(T.C).keys()],SU=[...Array(T.R).keys()].map(r=>r*T.C);band(SA,0);await bekle(2300,no);soz("Alt alta kutulara sütun denir.");band(SU,1);await bekle(2300,no);G.q(".bnd").remove();el.style.opacity=1;
  const carp=async(n,fa)=>{for(let c=0;c<T.R*T.C;c++){if(T.hazir.includes(c))continue;for(let ek=1;ek>=0;ek--){const C=ek?SU.map(q=>q+c%T.C):SA.map(q=>q+Math.floor(c/T.C)*T.C),h=C.filter(q=>T.hazir.includes(q));for(const q of h){const g=ist(q),k=G.P.findIndex(p=>!p.hz&&(n==="renk"?p.r===g.r&&p.k!==g.k:p.k===g.k));if(k<0)continue;
     soz(n==="renk"?`${bas(BOYA[g.r][0])} ${AD[G.P[k].k][0]} buraya gelir mi?`:fa?`${bas(AD[g.k][0])} buraya gelir mi?`:"");await goster(k,c);band(C,ek);[q,c].forEach(z=>{G.kt[z].classList.add("yan");G.p[G.yer.indexOf(z)].classList.add("yan")});cal("bad");soz(`Olmadı! Bu ${ek?"sütunda":"satırda"} iki tane ${n==="renk"?BOYA[g.r][0]:AD[g.k][0]} var.`);await bekle(2600,no);return}}}};
  await carp("sekil",1);if(tip==="renk"){G.e.querySelectorAll(".yan").forEach(n=>n.classList.remove("yan"));const b=G.q(".bnd");if(b)b.remove();G.yer=G.orn.slice();diz();el.style.opacity=1;await carp("renk",1)}}
 if(G&&G.no===no)ornekBit()}catch(e){}}
// ---- kesip oynanan kâğıt
function yazdir(){let k=document.getElementById("geo-kagit");if(k)k.remove();k=document.createElement("div");k.id="geo-kagit";const O=G?G.O:OYUN[(+store.grade||1)+"-1"],K=O.kagit,B=O.boya,ad=s=>AD[s][1]+(AD[s][2]?"<br>"+AD[s][2]+" kenar":""),kr=[0,1,2,3].map(n=>K.map(s=>`<div${B?` style="color:${BOYA[B[n]][2]}"`:""}>${svg(s,n)}${B?`<i>${BOYA[B[n]][0]}</i>`:""}</div>`).join("")).join(""),bs='<div></div>'.repeat(16),SR=["Birinci","ikinci","üçüncü","dördüncü"];
 k.innerHTML=`<h1>Geo-doku: Şekilleri tanıyalım</h1><p>Prof. Dr. Sinan OLKUN'un oyunundan</p><p><b>1.</b> Şekillere ve adlarına bakın. <b>2.</b> Sayfayı kartona yapıştırın. <b>3.</b> Bir büyükle birlikte kartları kesik çizgilerden kesin, sonra karıştırın.</p><div class="iz ad">${K.map(s=>`<div>${ad(s)}</div>`).join("")}</div><div class="iz k">${kr}</div><div class="sf"></div><h1>Oyun tahtası</h1><p><b>1. oyun:</b> ${K.map((s,i)=>SR[i]+" satıra "+AD[s][1].toLocaleLowerCase("tr").replace(/ler$/,"leri").replace(/lar$/,"ları")).join(", ")} yerleştir.</p><p><b>2. oyun:</b> 16 şekli öyle yerleştir ki her satırda ve her sütunda her şekilden yalnız bir tane olsun.${B?" Renkler de aynı satırda ve aynı sütunda tekrar etmesin.":""}</p><div class="iz">${bs}</div>`;
 document.body.appendChild(k);document.body.classList.add("geo-bas");const son=()=>{document.body.classList.remove("geo-bas");removeEventListener("afterprint",son)};addEventListener("afterprint",son);setTimeout(()=>window.print(),80)}
// ---- ana ekrandaki kart: ay haritasının altında
function kart(){const harita=document.getElementById("map"),yer=harita&&harita.closest(".card");if(!yer)return;let k=document.getElementById("geo-kart");const a=(+store.grade||0)+"-"+VM,O=OYUN[a];if(!O){if(k)k.remove();return}if(!document.getElementById("geo-stil"))yil();
 if(!k){k=document.createElement("button");k.type="button";k.id="geo-kart";yer.after(k)}const acik=store.full||todayStr>=O.acilis,y=store.geo&&store.geo[a];k.className="geo-kart"+(acik?"":" kl");
 const [,m,d]=O.acilis.split("-");k.innerHTML=`<svg viewBox="0 0 100 100"><g fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round"><path d="M27 10L46 44H8Z"/><rect x="58" y="12" width="32" height="32"/><circle cx="27" cy="73" r="17"/><rect x="54" y="62" width="40" height="22"/></g></svg><span style="flex:1">Ayın Geometrisi<small>${acik?(y!=null?"⭐".repeat(y)+" Yeniden oynayabilirsin":O.alt):"🔒 "+(+d)+" "+O.ay+"'ta açılıyor"}</small></span>`;k.onclick=()=>{if(acik)ac(+store.grade,VM)}}
if(typeof renderHome==="function"){const e=renderHome;renderHome=function(){const r=e.apply(this,arguments);try{kart()}catch(x){console.error("geo kart",x)}return r}}
if(typeof startPlay==="function"){const e=startPlay;startPlay=function(){kapat();return e.apply(this,arguments)}}
window.SAYIGO_GEO={ac,kapat,yazdir,OYUN,get G(){return G}};
try{const h=document.getElementById("screen-home");if(h&&!h.hidden)kart()}catch(e){}
}catch(e){console.error("GEO",e)}})();
