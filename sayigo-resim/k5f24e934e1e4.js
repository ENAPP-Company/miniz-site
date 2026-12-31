/* Pekiştirme soruları: SAYIGO_SORU[tür][sınıf] = 10 kalıp. Tür: r rakamsal, g görsel, y yazısal, b bilişsel. Kalıp(R) → {q,v,a,y,i} */
;(function(){"use strict";
const {Y,kut,cz,saat,kesSek,st,INK,RK,IK}=KAGIT2.y,F=KAGIT2.F,P=window.SAYIGO_SORU={};
const EK={gen:{1:"in",2:"nin",3:"ün",4:"ün",5:"in",6:"nın",7:"nin",8:"in",9:"un",10:"un",20:"nin",30:"un",40:"ın",50:"nin",60:"ın",70:"in",80:"in",90:"ın",100:"ün",1000:"in"},den:{1:"den",2:"den",3:"ten",4:"ten",5:"ten",6:"dan",7:"den",8:"den",9:"dan",10:"dan",20:"den",30:"dan",40:"tan",50:"den",60:"tan",70:"ten",80:"den",90:"dan",100:"den",1000:"den"},e:{1:"e",2:"ye",3:"e",4:"e",5:"e",6:"ya",7:"ye",8:"e",9:"a",10:"a",20:"ye",30:"a",40:"a",50:"ye",60:"a",70:"e",80:"e",90:"a",100:"e",1000:"e"},de:{1:"de",2:"de",3:"te",4:"te",5:"te",6:"da",7:"de",8:"de",9:"da",10:"da",11:"de",12:"de"}};
const sonu=n=>n%10||(n%100?n%100:n%1000?100:1000),ek=(n,t)=>fm(n)+"'"+EK[t][sonu(n)];
const fm=n=>typeof n==="number"&&n>=10000?String(n).replace(/(\d)(?=(\d{3})$)/,"$1 "):String(n);
/* sayı cevabı: yanlışlar verilen farklardan ilk uygun ikisi */
const S=(q,a,d,i,v,mx)=>{const y=[];d.concat([1,-1,2,-2,3,10]).forEach(k=>{const x=a+k;if(y.length<2&&x>=0&&x!==a&&!y.includes(x)&&(!mx||x<=mx))y.push(x)});return{q,a:fm(a),y:y.map(fm),i,v}};
const T=(q,a,y,i,v)=>({q,a:String(a),y:y.map(String).slice(0,2),i,v});
const kar=(R,L)=>{L=L.slice();for(let i=L.length-1;i>0;i--){const j=R(0,i);[L[i],L[j]]=[L[j],L[i]]}return L},sec=(R,L)=>L[R(0,L.length-1)];
const ik=(ad,x,y,s,r)=>`<g transform="translate(${x} ${y}) scale(${s/40})">${IK[ad](RK[(r||0)%RK.length])}</g>`;
const C=[["balik","balık"],["kabuk","kabuk"],["yildiz","yıldız"],["yengec","yengeç"],["kova","kova"],["tekne","tekne"]];
const H="ABCDEF",AD=[["Ada","Ada'dan"],["Can","Can'dan"],["Elif","Elif'ten"],["Mert","Mert'ten"]];
const ok=(x1,y1,x2,y2)=>{const a=Math.atan2(y2-y1,x2-x1)*180/Math.PI;return cz(x1,y1,x2,y2,{k:4,c:"#e0651f"})+`<path transform="translate(${x2} ${y2}) rotate(${a})" d="M6 0L-10-8V8Z" fill="#e0651f"/>`};
const izg=(c,r,u,x,y,ya)=>{let s="";for(let j=0;j<r;j++)for(let i=0;i<c;i++)s+=kut(x+(i+.5)*u,y+(j+.5)*u,u,u,{r:0,k:1.6});if(ya){for(let i=0;i<c;i++)s+=Y(H[i],x+(i+.5)*u,y+r*u+13,15);for(let j=0;j<r;j++)s+=Y(ya[j],x-9-String(ya[j]).length*4,y+(r-j-.5)*u,14)}return s};
const nok=(n,x,y,c,r,f)=>{let s="";for(let i=0;i<n;i++)s+=`<circle cx="${x+(i%c)*r*2.35}" cy="${y+Math.floor(i/c)*r*2.35}" r="${r}" ${st(f||"#ffc35c",1.3)}/>`;return s};
const blok=(n,x)=>{const h=Math.floor(n/100),t=Math.floor(n%100/10),b=n%10;let s="";for(let i=0;i<h;i++){const X=x+i*62;s+=`<rect x="${X}" y="55" width="54" height="54" ${st("#ffe9bd",1.6)}/>`;for(let k=1;k<10;k++)s+=cz(X+k*5.4,55,X+k*5.4,109,{k:.6})+cz(X,55+k*5.4,X+54,55+k*5.4,{k:.6})}x+=h*62+(h?6:0);for(let i=0;i<t;i++){const X=x+i*13;s+=`<rect x="${X}" y="55" width="8" height="54" ${st("#8fd0f0",1.4)}/>`;for(let k=1;k<10;k++)s+=cz(X,55+k*5.4,X+8,55+k*5.4,{k:.7})}x+=t*13+(t?8:0);return s+nok(b,x+6,62,3,6,"#ff9e7a")};
const blokW=n=>{const h=Math.floor(n/100),t=Math.floor(n%100/10),b=n%10;return h*62+(h?6:0)+t*13+(t?8:0)+Math.min(3,b)*14};
const ip=(R,n)=>{const A=kar(R,[-38,-8,24,58]).slice(0,n),L=A.map((a,i)=>({a,h:""})),s0=[];L.map((q,i)=>i).sort((p,q)=>L[p].a-L[q].a).forEach((k,i)=>L[k].h=H[i]);let s="";L.forEach((q,i)=>{const c=Math.cos(q.a*Math.PI/180),d=Math.sin(q.a*Math.PI/180),l=Math.min(120,68/Math.max(.1,Math.abs(d))),kx=(i-(n-1)/2)*10;s+=`<g stroke-linecap="round"><path d="M${180+kx-c*l} ${86-d*l}L${180+kx+c*l} ${86+d*l}" stroke="${INK}" stroke-width="18"/><path d="M${180+kx-c*l} ${86-d*l}L${180+kx+c*l} ${86+d*l}" stroke="${RK[i]}" stroke-width="14"/></g>`+`<circle cx="${180+kx+c*l}" cy="${86+d*l}" r="11" ${st("#fff",1.6)}/>`+Y(q.h,180+kx+c*l,86+d*l,14)});return{s,L:L.map(q=>q.h).reverse()}};
const kup=(R,c,r,m,mn,mx)=>{for(let k=0;k<400;k++){const h=[];for(let j=0;j<r;j++){h.push([]);for(let i=0;i<c;i++)h[j].push(R(j+i>2?0:1,Math.min(m,i?h[j][i-1]:m,j?h[j-1][i]:m)))}const n=F.kupSay(h);if(n>=mn&&n<=mx&&h[0][0]>1)return h}return[[2,1],[1,1]]};
const grafik=(L,ad,b)=>{const m=Math.max(...L),u=108/Math.ceil(m/b);let s="";for(let k=0;k<=Math.ceil(m/b);k++)s+=cz(60,132-k*u,320,132-k*u,{k:k?.8:2.4,c:k?"#9aa3b5":INK})+Y(k*b,42,132-k*u,13);L.forEach((n,i)=>s+=`<rect x="${82+i*62}" y="${132-n/b*u}" width="36" height="${n/b*u}" ${st(RK[i],1.8)}/>`+Y(ad[i],100+i*62,149,14));return s};
const cet=(a,b,n)=>F.cetvel(a,b,n)(180,86,330,120);
const yolu=(R,g)=>0;

P.r={
1:[R=>{const n=R(8,18);return S(`${ek(n,"den")} sonra hangi sayı gelir?`,n+1,[-2,1],"Birer birer ileri say.",0,20)},
 R=>{const n=R(9,20);return S(`${ek(n,"den")} önce hangi sayı gelir?`,n-1,[2,-1],"Birer birer geriye say.",0,20)},
 R=>{const a=R(5,12),b=R(2,4);return S(`${ek(a,"gen")} ${b} fazlası kaçtır?`,a+b,[-1,1],`${ek(a,"den")} başla, ${b} adım ileri say.`)},
 R=>{const a=R(9,18),b=R(2,4);return S(`${ek(a,"gen")} ${b} eksiği kaçtır?`,a-b,[1,-1],`${ek(a,"den")} başla, ${b} adım geri say.`)},
 R=>{const a=R(1,5)*2;return S(`${a}, ${a+2}, ${a+4}, ? Sıradaki sayı kaç?`,a+6,[-1,2],"Her adımda kaç arttığına bak.")},
 R=>S("5, 10, 15, ? Sıradaki sayı kaç?",20,[-4,-2],"Beşer beşer say.",0,20),
 R=>{const b=R(2,9);return S(`1 onluk ${b} birlik hangi sayıdır?`,10+b,[-9,1],"1 onluk 10 eder. Birlikleri üstüne say.",0,20)},
 R=>{const L=kar(R,[R(5,9),R(10,14),R(15,20)]);const m=Math.max(...L);return T("En büyük sayı hangisi?",m,L.filter(x=>x!==m),"Sayarken en son söylenen sayı en büyüktür.")},
 R=>{const a=R(4,9),b=R(3,9);return S(`${a} ile ${b} birlikte kaç eder?`,a+b,[-1,1],"Büyük sayıdan başla, öbürü kadar ileri say.",0,20)},
 R=>{const a=R(3,8);return S(`${ek(a,"e")} kaç eklersek 10 olur?`,10-a,[1,-1],`${ek(a,"den")} 10'a kadar say, adımlarını bul.`)}],
2:[R=>{const a=R(2,5)*10+R(4,9),b=R(1,3)*10+R(6,9);return S(`${a} + ${b} = ?`,a+b,[-10,1],"Önce onlukları, sonra birlikleri topla.",0,100)},
 R=>{const a=R(5,9)*10+R(1,4),b=R(1,3)*10+R(5,9);return S(`${a} − ${b} = ?`,a-b,[10,-1],"Önce onlukları çıkar, sonra birlikleri geri say.")},
 R=>{const a=R(2,7)*10+R(1,9);return S(`${ek(a,"gen")} 20 fazlası kaçtır?`,a+20,[-10,-18],"Onar onar iki adım ileri say.",0,100)},
 R=>{const o=R(3,8),b=R(1,2);return S(`${o} onluk ${b} birlik hangi sayıdır?`,o*10+b,[b*10+o-o*10-b,10],"Onlukları onar onar say.")},
 R=>{const a=R(3,12)*5;return S(`${a}, ${a+5}, ${a+10}, ? Sıradaki sayı kaç?`,a+15,[-4,5],"Her adımda kaç arttığına bak.")},
 R=>{const a=R(6,9)*10+R(1,9);return S(`${a}, ${a-10}, ${a-20}, ? Sıradaki sayı kaç?`,a-30,[10,-1],"Sayılar onar onar azalıyor.")},
 R=>{const o=R(3,8)*10,e=R(2,8);return S(`${o-e} + ? = ${o}`,e,[1,-1],`${ek(o-e,"den")} ${ek(o,"e")} kadar say.`)},
 R=>{const a=R(3,6);return S(`${a} + ${a} + ${a} + ${a} = ?`,4*a,[-a,a],`${a} sayısını dört kez ekle.`)},
 R=>{const o=R(4,8),L=[o*10+2,o*10+8,(o-1)*10+9];return T("En büyük sayı hangisi?",L[1],kar(R,[L[0],L[2]]),"Önce onluklara, eşitse birliklere bak.")},
 R=>{const a=R(12,30);return S(`${ek(a,"gen")} iki katı kaçtır?`,2*a,[-2,10],`${a} ile ${ek(a,"e")} topla.`.replace(/(\d+) ile (\S+) topla\./,"$1 sayısını kendisiyle topla."))}],
3:[R=>{const a=R(2,5)*100+R(3,8)*10+R(5,9),b=R(1,3)*100+R(3,6)*10+R(5,9);return S(`${a} + ${b} = ?`,a+b,[-10,-100],"Birliklerden başla, eldeyi unutma.")},
 R=>{const a=R(5,9)*100+R(1,4)*10+R(1,4),b=R(1,4)*100+R(5,8)*10+R(5,9);return S(`${a} − ${b} = ?`,a-b,[100,10],"Birliklerden başla, gerekirse onluk boz.")},
 R=>{const a=R(6,9),b=R(3,8);return S(`${a} × ${b} = ?`,a*b,[a,-b],`${a} × ${b-1} işleminden yararlan.`)},
 R=>{const a=R(3,9),b=R(4,9);return S(`${a*b} ÷ ${a} = ?`,b,[1,-1],`${a} ile hangi sayının çarpımı ${a*b} eder?`)},
 R=>{const a=R(4,8),b=R(3,8),k=R(1,a-1);return S(`${a*b+k} ÷ ${a} işleminde kalan kaçtır?`,k,[1,a-k],`${ek(a,"gen")} katlarını say, ${ek(a*b+k,"e")} yaklaş.`)},
 R=>{const y=R(2,8),o=y===7?5:7,b=sec(R,[1,2,3,4,6].filter(q=>q!==y));return T(`${y*100+o*10+b} sayısında ${ek(o,"gen")} değeri kaçtır?`,o*10,[o,o*100],"Rakamın hangi basamakta olduğuna bak.")},
 R=>{const o=R(12,88),b=sec(R,[2,3,4,6,7,8]),n=o*10+b,a=b<5?o*10:o*10+10;return S(`${n} hangi onluğa daha yakındır?`,a,[b<5?10:-10,b<5?-10:10],"Birler basamağı 5'ten küçükse alttaki onluğa yakındır.")},
 R=>{const a=R(3,9),b=R(4,9);return S(`${a} × ? = ${a*b}`,b,[-1,1],`${a*b} sayısını ${ek(a,"e")} böl.`)},
 R=>{const a=R(1,5)*100+50,d=R(1,3)*50;return S(`${a}, ${a+d}, ${a+2*d}, ? Sıradaki sayı kaç?`,a+3*d,[-50+(d===50?-50:0),-10],"İki komşu sayının farkını bul.")},
 R=>{const y=R(2,8),b=R(2,9);return S(`${y} yüzlük ${b} birlik hangi sayıdır?`,y*100+b,[b*10-b,y*10+b-y*100-b],"Hiç onluk yoksa ortaya 0 yazılır.")}],
4:[R=>{const a=R(23,48),b=R(12,18);return S(`${a} × ${b} = ?`,a*b,[-a,10],`Önce 10 ile, sonra ${b-10} ile çarp, topla.`)},
 R=>{const b=R(3,8),c=R(24,96);return S(`${b*c} ÷ ${b} = ?`,c,[10,-1],"Bulduğun sonucu bölenle çarpıp denetle.")},
 R=>{const n=R(3,8)*1000+R(1,8)*100+R(1,9)*10+R(1,9);return S(`${ek(n,"gen")} 1000 fazlası kaçtır?`,n+1000,[-900,-990],"Yalnız binler basamağı değişir.")},
 R=>{const p=sec(R,[3,4,5,6]),k=R(3,9),a=R(2,p-1);return S(`${ek(p*k,"gen")} ${a}/${p}'${{3:"ü",4:"ü",5:"i",6:"sı"}[p]} kaçtır?`.replace(/'(ü|i|sı) kaçtır/,()=>"'"+PAY[a]+" kaçtır"),a*k,[k,-k],`Önce ${ek(p,"e")} böl, sonra ${a} ile çarp.`)},
 R=>{const a=R(6,9),b=R(12,30),k=R(1,a-1);return S(`${a*b+k} ÷ ${a} işleminde kalan kaçtır?`,k,[1,a-k],"Bölümü bölenle çarp, sayıdan çıkar.")},
 R=>{const on=R(1,8),bi=on===4?6:4,n=on*10000+bi*1000+R(1,3)*100+50+R(1,3);return T(`${fm(n)} sayısında ${ek(bi,"gen")} değeri kaçtır?`,bi*1000,[bi*100,bi],"Rakamın hangi basamakta olduğuna bak.")},
 R=>{const o=R(3,8),b=sec(R,[8,9]),c=R(4,8);return S(`${o*10+b} × ${c} yaklaşık kaçtır? Önce onluğa yuvarla.`,(o+1)*10*c,[-10*c,100],`${o*10+b} yerine ${(o+1)*10} al.`)},
 R=>{const p=sec(R,[7,8,9,11]),a=R(1,3),b=R(2,p-a-1);return T(`${a}/${p} + ${b}/${p} = ?`,`${a+b}/${p}`,[`${a+b}/${2*p}`,`${a+b+1}/${p}`],"Payda aynı kalır, paylar toplanır.")},
 R=>{const a=R(3,6),x=R(7,12),c=R(4,9);return S(`${a} × ? + ${c} = ${a*x+c}`,x,[1,-1],`Önce ${c} çıkar, sonra ${ek(a,"e")} böl.`)},
 R=>{const n=R(2,7)*1000,L=[n+905,n+950,n+590];return T("En büyük sayı hangisi?",L[1],kar(R,[L[0],L[2]]),"Soldaki basamaktan başlayarak karşılaştır.")}]};
const PAY={1:"i",2:"si",3:"ü",4:"ü",5:"i",6:"sı",7:"si",8:"i",9:"u"};

P.y={
1:[R=>{const a=R(5,10),b=R(3,6);return S(`Ada'nın ${a} balonu var. ${b} balon daha aldı. Kaç balonu oldu?`,a+b,[-1,1],`${ek(a,"den")} başla, ${b} ileri say.`,0,20)},
 R=>{const a=R(9,15),b=R(2,5);return S(`Can'ın ${a} cevizi vardı. ${b} tanesini yedi. Kaç ceviz kaldı?`,a-b,[1,-1],"Yenenleri geriye doğru say.")},
 R=>{const a=R(4,8);return S(`Tabakta ${a} elma var. 10 olması için kaç elma gerekir?`,10-a,[1,-1],"10'a kadar say.")},
 R=>{const a=R(9,14),b=R(4,7);return S(`Elif ${a}, Mert ${b} kabuk topladı. Elif kaç kabuk fazla topladı?`,a-b,[1,-1],"Birer birer eşleştir, artanı say.")},
 R=>{const a=R(6,11),b=R(3,6);return S(`Otobüste ${a} kişi vardı. ${b} kişi bindi, kimse inmedi. Kaç kişi oldu?`,a+b,[-1,1],"Binenleri ekle.",0,20)},
 R=>{const t=R(9,15),a=R(4,7);return S(`Sepette ${t} meyve var. ${a} tanesi armut, kalanı elma. Kaç elma var?`,t-a,[1,-1],"Armutları ayır, kalanı say.")},
 R=>{const n=R(3,8);return S(`Bir bisikletin 2 tekerleği var. ${n} bisiklette kaç tekerlek olur?`,2*n,[-2,2],"İkişer ikişer say.",0,20)},
 R=>{const a=R(8,12),b=R(2,5);return S(`Ada ${a} yaşında. Kardeşi ondan ${b} yaş küçük. Kardeşi kaç yaşında?`,a-b,[1,-1],"Küçük olan için geriye say.")},
 R=>{const a=R(6,14);return S(`Kutuda ${a} kalem vardı. Can 3 kalem koydu, 1 kalem aldı. Kaç kalem oldu?`,a+2,[1,-1],"Önce konanı ekle, sonra alınanı çıkar.",0,20)},
 R=>{const a=R(4,8),b=R(4,7);return S(`Masada ${a} tabak, ${b} bardak, 3 kaşık var. Tabaklar ve bardaklar birlikte kaç tane?`,a+b,[3,-1],"Kaşıkları sayma.",0,20)}],
2:[R=>{const a=R(3,5)*10+R(4,9),b=R(1,3)*10+R(6,9);return S(`Limanda ${a} tekne vardı. ${b} tekne daha geldi. Kaç tekne oldu?`,a+b,[-10,1],"Gelenleri ekle.",0,100)},
 R=>{const a=R(6,9)*10+R(1,4),b=R(1,3)*10+R(5,9);return S(`Kumbarada ${a} lira vardı. Can ${b} lira harcadı. Kaç lira kaldı?`,a-b,[10,-1],"Harcananı çıkar.")},
 R=>{const a=R(5,8)*10+R(5,9),b=R(2,4)*10+R(1,4);return S(`Ada ${a}, Mert ${b} sayfa okudu. Ada kaç sayfa fazla okudu?`,a-b,[10,1],"Çok olandan az olanı çıkar.")},
 R=>{const a=R(3,5)*10,b=R(11,19),c=R(5,9);return S(`Otobüste ${a} yolcu vardı. ${b} yolcu indi, ${c} yolcu bindi. Kaç yolcu oldu?`,a-b+c,[-c,1],"Önce ineni çıkar, sonra bineni ekle.")},
 R=>{const n=R(3,9);return S(`${n} kutunun her birinde 5 kalem var. Hepsi kaç kalem?`,5*n,[-5,5],"Beşer beşer say.")},
 R=>{const k=R(2,4),b=R(3,5);return S(`${k*b} simit ${k} çocuğa eşit paylaştırıldı. Bir çocuğa kaç simit düştü?`,b,[1,-1],"Birer birer dağıt.")},
 R=>{const a=R(12,38);return S(`Elif'in ${a} boncuğu var. 50 boncuk istiyor. Kaç boncuk daha gerekir?`,50-a,[10,-1],"50'ye kadar say.")},
 R=>{const h=R(2,7),k=R(2,3);return S(`Film saat ${ek(h,"de")} başladı, ${k} saat sürdü. Film saat kaçta bitti?`,h+k,[-1,1],"Saatleri ileri say.")},
 R=>{const a=R(12,17),b=R(11,16);return S(`Sınıfta ${a} kız, ${b} erkek ve 1 öğretmen var. Kaç öğrenci var?`,a+b,[1,-1],"Öğretmen öğrenci değildir.")},
 R=>{const b=R(12,28),c=R(15,40);return S(`Can ${b} kart verdi, ${c} kartı kaldı. Baştan kaç kartı vardı?`,b+c,[-10,1],"Verdiklerini geri ekle.")}],
3:[R=>{const a=R(1,4)*100+R(3,8)*10+R(5,9),b=R(2,4)*100+R(3,8)*10+R(5,9);return S(`Müzeyi cumartesi ${a}, pazar ${b} kişi gezdi. İki günde kaç kişi gezdi?`,a+b,[-10,-100],"İki günü topla.")},
 R=>{const a=R(5,9)*100+R(1,4)*10,b=R(1,4)*100+R(5,9)*10+5;return S(`Depoda ${a} koli vardı. ${b} koli gönderildi. Kaç koli kaldı?`,a-b,[100,10],"Gideni çıkar.")},
 R=>{const a=R(6,9),n=R(4,9);return S(`Bir kolide ${a} şişe var. ${n} kolide kaç şişe olur?`,a*n,[-a,n],"Eşit gruplar için çarp.")},
 R=>{const k=R(4,8),b=R(5,9);return S(`${k*b} kitap ${k} rafa eşit dizildi. Bir rafta kaç kitap var?`,b,[1,-1],"Eşit paylaşmak için böl.")},
 R=>{const a=R(12,18),n=R(3,5);return S(`Ada tanesi ${a} liradan ${n} defter aldı, 100 lira verdi. Kaç lira para üstü alır?`,100-a*n,[10,-10],"Önce defterlerin tutarını bul.")},
 R=>{const b=R(4,9),k=R(1,5);return S(`${6*b+k} yumurta 6'lı kutulara konuyor. Kaç yumurta açıkta kalır?`,k,[1,b],"Kutuları doldur, artanı bul.")},
 R=>{const a=R(20,34)*10,b=R(12,19)*10;return S(`Yol 900 metre. Can ${a} metre, sonra ${b} metre yürüdü. Kaç metre kaldı?`,900-a-b,[b,100],"Yürüdüklerini topla, yoldan çıkar.")},
 R=>{const a=R(14,30)*10,b=R(3,9)*10;return S(`Elif ${a} puan aldı. Mert ondan ${b} puan az aldı. İkisinin toplam puanı kaç?`,2*a-b,[-a,b],"Önce Mert'in puanını bul.")},
 R=>{const b=R(5,9),k=R(1,3);return S(`${4*b+k} çocuk 4 kişilik teknelere binecek. Kimse kalmasın. Kaç tekne gerekir?`,b+1,[-1,1],"Artan çocuklara da bir tekne gerekir.")},
 R=>{const n=R(4,9),a=R(6,9);return S(`Bahçede ${n} sıra ağaç var. Her sırada ${a} ağaç, aralarında 3 metre var. Kaç ağaç var?`,n*a,[3,-n],"Metreyi kullanmana gerek yok.")}],
4:[R=>{const a=R(12,28)*10+5,n=R(6,9);return S(`Fabrika günde ${a} oyuncak üretiyor. ${n} günde kaç oyuncak üretir?`,a*n,[-a,100],"Günlük sayıyı gün sayısıyla çarp.")},
 R=>{const k=R(5,9),b=R(32,48);return S(`${k*b} öğrenci ${k} otobüse eşit bindi. Bir otobüste kaç öğrenci var?`,b,[10,-1],"Eşit paylaşmak için böl.")},
 R=>{const a=R(20,45)*10,b=R(12,28),n=R(3,6);return S(`Ada ${a} liraya çanta, tanesi ${b} liradan ${n} kalem aldı. Kaç lira ödedi?`,a+b*n,[-b,b-b*n],"Önce kalemlerin tutarını bul.")},
 R=>{const k=R(18,45);return S(`Kitap ${4*k} sayfa. Elif kitabın 3/4'ünü okudu. Kaç sayfa okudu?`,3*k,[-2*k,k],"Önce 4'e böl, sonra 3 ile çarp.")},
 R=>{const k=R(24,60);return S(`Depoda ${5*k} litre su vardı. Suyun 2/5'si kullanıldı. Kaç litre kaldı?`,3*k,[-k,k],"Önce kullanılanı bul, sonra çıkar.")},
 R=>{const b=R(6,12),k=R(3,28);return S(`${30*b+k} balık 30'luk kasalara konacak. Hepsi için kaç kasa gerekir?`,b+1,[-1,1],"Artan balıklara da bir kasa gerekir.")},
 R=>{const a=R(24,48),b=R(12,22);return S(`Bahçenin uzun kenarı ${a}, kısa kenarı ${b} metre. Çevresine kaç metre tel gerekir?`,2*(a+b),[-a-b,b],"Dört kenarı da topla.")},
 R=>{const a=R(24,68)*100+50,b=R(12,48)*10,c=R(3,11)*10;return S(`Köyde ${a} kişi yaşıyordu. ${b} kişi geldi, ${c} kişi gitti. Kaç kişi oldu?`,a+b-c,[c,2*c],"Geleni ekle, gideni çıkar.")},
 R=>{const n=R(6,15),b=R(11,23);return S(`${n} kutunun her birinde 24 elma var. ${b} elma çürük çıktı. Kaç sağlam elma var?`,24*n-b,[b,-24],"Önce bütün elmaları bul.")},
 R=>{const m=R(35,90);return S(`Can'ın parası Mert'in parasının 3 katı. İkisinin toplam ${4*m} lirası var. Mert'in kaç lirası var?`,m,[2*m,10],"Toplam, Mert'in parasının 4 katıdır.")}]};

const ucad=(R,n)=>kar(R,AD).slice(0,n);
P.b={
1:[R=>{const L=kar(R,C).slice(0,3),D=sec(R,[[0,1],[0,0,1],[0,1,1]]),n=R(5,6),s=[...Array(n)].map((_,i)=>D[i%D.length]),a=D[n%D.length];return T("Desen böyle sürüyor. Soru işaretine hangisi gelir?",L[a][1],[L[1-a][1],L[2][1]],"Deseni baştan sesli söyle.",s.map((k,i)=>ik(L[k][0],34+i*48,86,40,k)).join("")+kut(34+n*48,86,40,44)+Y("?",34+n*48,86,24))},
 R=>{const a=R(1,3),o=[1,2,3].filter(x=>x!==a);return T(`İnci ${o[0]}. kutuda değil, ${o[1]}. kutuda da değil. Hangi kutuda?`,`${a}. kutuda`,o.map(x=>x+". kutuda"),"Olamayacak kutuları ele.",[1,2,3].map(i=>ik("sandik",80+i*50+(i-2)*30,80,56)+Y(i,80+i*50+(i-2)*30,128,18)).join(""))},
 R=>{const u=ucad(R,3);return T(`${u[0][0]}, ${u[1][1]} uzun. ${u[1][0]}, ${u[2][1]} uzun. En uzun kim?`,u[0][0],[u[1][0],u[2][0]],"Üçünü kısadan uzuna sırala.")},
 R=>{const t=R(8,15),g=R(3,6);return S(`Hepsi ${t} balık. ${g} balık görünüyor. Kaç balık saklı?`,t-g,[1,-1],"Görünenden başla, hepsine kadar say.")},
 R=>{const n=R(4,8);return S(`Düz sırada ${n} direk var. Direklerin arasında kaç aralık olur?`,n-1,[1,-1],"Parmaklarını direk say, aralarına bak.")},
 R=>{const b=R(3,9),k=R(2,5);return S(`${k} ileri gittim, ${ek(b+k,"e")} geldim. Hangi sayıdan başladım?`,b,[1,2*k],`${ek(b+k,"den")} ${k} geri git.`,0,20)},
 R=>{const a=R(1,4)*2,L=[a,a+2,a+4,a+6],k=R(1,2),y=L[k]+1,G=L.slice();G[k]=y;return T(`İkişer sayılıyor: ${G.join(", ")}. Yanlış olan sayı hangisi?`,y,[G[0],G[3]],"Her adımda 2 artmalı.")},
 R=>{const n=R(4,9);return S(`Can sırada baştan ${n}. kişi. Önünde kaç kişi var?`,n-1,[1,-1],"Can'ı sayma.")},
 R=>{const a=R(6,9),b=a+R(3,4),d=R(a+1,b-1);return T(`Hangi sayı ${ek(a,"den")} büyük, ${ek(b,"den")} küçüktür?`,d,[a-1,b+1],"İki kurala da uymalı.")},
 R=>{const b=R(2,6),k=R(2,5);return S(`Okti ${b}. basamakta. ${k} basamak daha çıkıyor. Kaçıncı basamağa varır?`,b+k,[-1,1],"Durduğu basamağı sayma.")}],
2:[R=>{const L=kar(R,C).slice(0,3),D=sec(R,[[0,1,2],[0,0,1,2],[0,1,1,2]]),n=7,s=[...Array(n)].map((_,i)=>D[i%D.length]),a=D[n%D.length];return T("Desen böyle sürüyor. Soru işaretine hangisi gelir?",L[a][1],[0,1,2].filter(k=>k!==a).map(k=>L[k][1]),"Desenin nerede yeniden başladığını bul.",s.map((k,i)=>ik(L[k][0],26+i*44,86,36,k)).join("")+kut(26+n*44,86,36,40)+Y("?",26+n*44,86,22))},
 R=>{const u=ucad(R,3);return T(`Üç çocuk yan yana. ${u[0][0]} en solda, ${u[1][0]} ortada değil. Ortada kim var?`,u[2][0],[u[0][0],u[1][0]],"Önce yeri belli olanı koy.")},
 R=>{const u=ucad(R,3);return T(`${u[0][0]}, ${u[1][1]} kısa. ${u[2][0]}, ${u[1][1]} uzun. En uzun kim?`,u[2][0],[u[0][0],u[1][0]],"Üçünü kısadan uzuna sırala.")},
 R=>{const a=R(6,25);return S(`★ + ★ = ${2*a}. ★ kaçtır?`,a,[a,1],"İki yıldız da aynı sayı.")},
 R=>{const n=R(5,9);return S(`Yuvarlak havuzun çevresinde ${n} direk var. Direklerin arasında kaç aralık olur?`,n,[-1,1],"Yuvarlakta son direk ilk direğe komşudur.")},
 R=>{const b=R(2,6)*10+R(1,9);return S(`Sayıma 20 ekledim, ${b+20} oldu. Sayım kaçtı?`,b,[10,-10],"Eklenen 20'yi geri çıkar.",0,100)},
 R=>{const a=R(2,9)*5,L=[a,a+5,a+10,a+15],k=R(1,2),G=L.slice();G[k]+=2;return T(`Beşer sayılıyor: ${G.join(", ")}. Yanlış olan sayı hangisi?`,G[k],[G[0],G[3]],"Her adımda 5 artmalı.")},
 R=>{const t=R(12,20),n=R(4,8);return S(`Sırada ${t} kişi var. Can baştan ${n}. kişi. Arkasında kaç kişi var?`,t-n,[1,-1],"Can'ı ve önündekileri çıkar.")},
 R=>{const a=R(4,7)*10;return T(`Hangi sayı hem çift hem ${ek(a,"den")} büyüktür?`,a+6,[a+7,a-4],"İki kurala da uymalı.")},
 R=>{const a=R(3,12);return S(`${a} sayısına 10 ekle, sonra iki katını al. Kaç olur?`,(a+10)*2,[-10,10],"Kuralları sırayla uygula.")}],
3:[R=>{const L=kar(R,C).slice(0,3),n=R(8,14),a=(n-1)%3;return T(`Desen hep böyle sürüyor. ${n}. sırada ne olur?`,L[a][1],[0,1,2].filter(k=>k!==a).map(k=>L[k][1]),"Her 3 sırada bir desen yeniden başlar.",[0,1,2,0,1,2].map((k,i)=>ik(L[k][0],38+i*52,78,42,k)+Y(i+1+".",38+i*52,120,15)).join("")+Y("…",344,78,24))},
 R=>{const u=ucad(R,4);return T(`Yarışta ${u[0][0]}, ${u[1][1]} önce; ${u[1][0]}, ${u[2][1]} önce geldi. ${u[3][0]} birinci oldu. İkinci kim?`,u[0][0],[u[1][0],u[2][0]],"Önce birinciyi yaz, sonra ötekileri sırala.")},
 R=>{const u=ucad(R,3);return T(`${u[0][0]}, ${u[1][1]} ağır. ${u[2][0]}, ${u[1][1]} hafif. En hafif kim?`,u[2][0],[u[0][0],u[1][0]],"Üçünü hafiften ağıra sırala.")},
 R=>{const a=R(4,9),b=R(3,9);return S(`★ × ${a} = ${a*b}. ★ kaçtır?`,b,[1,-1],`${a*b} sayısını ${ek(a,"e")} böl.`)},
 R=>{const n=R(5,9),k=R(2,3);return S(`Düz yolda ${n} direk var. Her aralığa ${k} tahta konuyor. Kaç tahta gerekir?`,(n-1)*k,[k,-1],"Önce aralık sayısını bul.")},
 R=>{const b=R(3,9),c=R(2,9);return S(`Sayımı 3 ile çarptım, ${c} ekledim, ${3*b+c} oldu. Sayım kaçtı?`,b,[c,1],"Sondan başla: önce ekleneni çıkar.")},
 R=>{const d=R(3,8),a=d*R(2,4),k=R(1,2),G=[a,a+d,a+2*d,a+3*d];G[k]+=1;return T(`Kural aynı sayıyı eklemek: ${G.join(", ")}. Yanlış olan sayı hangisi?`,G[k],[G[0],G[3]],`Her adımda ${d} artmalı.`)},
 R=>{const a=R(4,8),b=R(5,9);return S(`Can sırada baştan ${a}., sondan ${b}. kişi. Sırada kaç kişi var?`,a+b-1,[1,-1],"Can iki kez sayılmasın.")},
 R=>{const k=R(3,6),n=6*k;return T(`Hangi sayı hem çift hem 3'ün katıdır?`,n,[n+2,n+3],"İki kurala da uymalı.")},
 R=>{const a=R(2,4),b=R(3,5);return S(`${a} şapka ve ${b} atkı var. Bir şapkayla bir atkı kaç farklı biçimde seçilir?`,a*b,[a+b-a*b,1],"Her şapkayı bütün atkılarla eşleştir.")}],
4:[R=>{const L=kar(R,C).slice(0,4),n=R(18,35),a=(n-1)%4;return T(`Desen hep böyle sürüyor. ${n}. sırada ne olur?`,L[a][1],[0,1,2,3].filter(k=>k!==a).map(k=>L[k][1]),`Desen 4'lü. ${ek(n,"e")} yakın 4'ün katını bul.`,[0,1,2,3,0,1].map((k,i)=>ik(L[k][0],38+i*52,78,42,k)+Y(i+1+".",38+i*52,120,15)).join("")+Y("…",344,78,24))},
 R=>{const u=ucad(R,4);return T(`Dört çocuk yan yana. ${u[0][0]} en solda. ${u[1][0]}, ${u[0][0]} ile ${({Ada:"Ada'nın",Can:"Can'ın",Elif:"Elif'in",Mert:"Mert'in"})[u[2][0]]} arasında. ${u[3][0]} en sağda. Soldan üçüncü kim?`,u[2][0],[u[1][0],u[3][0]],"Dört yer çiz, belli olanları yaz.")},
 R=>{const u=ucad(R,4);return T(`${u[0][0]}, ${u[1][1]} uzun. ${u[2][0]}, ${u[0][1]} uzun. ${u[3][0]}, ${u[1][1]} kısa. En kısa kim?`,u[3][0],[u[1][0],u[0][0]],"Dördünü kısadan uzuna sırala.")},
 R=>{const a=R(3,6),b=R(6,12),c=R(3,9);return S(`${a} × ★ + ${c} = ${a*b+c}. ★ kaçtır?`,b,[1,c],`Önce ${c} çıkar, sonra ${ek(a,"e")} böl.`)},
 R=>{const d=sec(R,[4,5,6,8]),n=R(6,11);return S(`${d*n} metrelik düz yola baştan sona ${d} metrede bir direk dikiliyor. Kaç direk gerekir?`,n+1,[-1,1],"Direk sayısı aralık sayısından 1 fazladır.")},
 R=>{const b=R(12,40)*2,c=R(11,40);return S(`Sayımı 2'ye böldüm, ${c} ekledim, ${b/2+c} oldu. Sayım kaçtı?`,b,[-b/2,c],"Sondan başla: önce ekleneni çıkar.")},
 R=>{const a=R(3,6),G=[a,2*a,4*a,8*a],k=R(1,2);G[k]+=2;return T(`Her sayı öncekinin iki katı olmalı: ${G.join(", ")}. Yanlış olan sayı hangisi?`,G[k],[G[0],G[3]],"Baştan ikiye katlayarak ilerle.")},
 R=>{const a=R(12,28),n=R(12,25);return S(`Can kitabın ${a}. sayfasından ${a+n-1}. sayfasına kadar okudu. Bu iki sayfa dahil kaç sayfa okudu?`,n,[-1,1],"İlk sayfayı da say.")},
 R=>{const k=R(4,9),n=12*k;return T(`Hangi sayı hem 3'e hem 4'e kalansız bölünür?`,n,[n+3+(k%4===3?0:0),n+4],"İki kurala da uymalı.")},
 R=>{const Yn=["kuzey","doğu","güney","batı"],s=R(0,3),d=sec(R,[1,2]),e=3-d,a=(s+3)%4;return T(`${["Kuzeye","Doğuya","Güneye","Batıya"][s]} bakıyorsun. Saat yönünde ${d*90}, sonra ${e*90} derece dön. Hangi yöne bakarsın?`,Yn[a],[Yn[(a+2)%4],Yn[s]],"Her 90 derece bir çeyrek dönüştür.")}]};

const yer=(R,c,r,u,ya,q)=>{const L=kar(R,C).slice(0,3),K=kar(R,[...Array(c*r).keys()]).slice(0,3),x=180-c*u/2+8,y=8,ad=k=>H[k%c]+ya[Math.floor(k/c)],a=ad(K[0]),z=[...new Set([H[Math.floor(K[0]/c)%c]+ya[K[0]%c%r],ad(K[1]),ad(K[2])])].filter(t=>t!==a);const e={"yıldız":"Yıldız","balık":"Balık","kabuk":"Kabuk","yengeç":"Yengeç",kova:"Kova",tekne:"Tekne"}[L[0][1]];return T(`${e} hangi karede?`,a,z,"Önce alttaki harfe, sonra yandaki sayıya bak.",izg(c,r,u,x,y,ya)+K.map((k,i)=>ik(L[i][0],x+(k%c+.5)*u,y+(r-Math.floor(k/c)-.5)*u,u*.8,i)).join(""))};
const kupS=(R,c,r,m,a,b)=>{const h=kup(R,c,r,m,a,b),n=F.kupSay(h);return S("Bu yapıda kaç küp var?",n,[-1,1],"Üstteki küpün altında da küp vardır.",F.kup(h,30)(180,85,300,160))};
const kutuE=(R,c,r,m)=>{const T0=c*r*m,h=kup(R,c,r,m,T0-6,T0-2),n=T0-F.kupSay(h);return S(`${T0} küplük dolu bir kutu için kaç küp daha gerekir?`,n,[1,-1],"Önce var olan küpleri say.",F.kup(h,30)(180,85,300,160))};
const ipS=(R,n,sira)=>{const p=ip(R,n);return sira?T("En üstteki ip alınıyor. Sonra hangi ip en üstte kalır?",p.L[1],[p.L[0],p.L[2]],"İplerin kesiştiği yere bak.",p.s):T("En üstteki ip hangisi?",p.L[0],p.L.slice(1,3),"Üstünden başka ip geçmeyeni bul.",p.s)};
const cub=(R,L,yaz)=>L.map((n,i)=>{const y=34+i*50;let s=Y(H[i],24,y,20);for(let k=0;k<n;k++)s+=`<rect x="${46+k*22}" y="${y-13}" width="22" height="26" ${st(RK[i],1.6)}/>`;return s}).join("");
const grfS=(R,b,mx)=>{const ad=["Pzt","Sal","Çar","Per"],L=kar(R,[...Array(mx).keys()].map(x=>x+1)).slice(0,4).map(x=>x*b),i=R(0,3);let j=R(0,3);if(j===i)j=(j+1)%4;const[p,q]=L[i]>L[j]?[i,j]:[j,i],U={Pzt:["pazartesi","pazartesiden"],Sal:["salı","salıdan"],Çar:["çarşamba","çarşambadan"],Per:["perşembe","perşembeden"]},B=t=>t[0].toLocaleUpperCase("tr")+t.slice(1);return S(`${B(U[ad[p]][0])} günü, ${U[ad[q]][1]} kaç simit fazla satıldı?`,L[p]-L[q],[b,-b],"İki sütunun boyunu oku, farkını bul.",grafik(L,ad,b))};
const saatS=(R,m)=>{const d=sec(R,m);let h=R(1,11);if(d===15&&(h===2||h===3)||d===45&&(h===8||h===9))h=h>5?h-3:h+3;const ad=(x,k)=>k===0?`saat ${x}`:k===30?`${x} buçuk`:k===15?`${EK2[x]} çeyrek geçiyor`:`${EK3[x+1]} çeyrek var`;const L=[0,15,30,45];return T("Saat kaçı gösteriyor?",ad(h,d),[ad(h+1>11?1:h+1,d),ad(h,d===0?30:d===30?0:60-d)],"Kısa kol saati, uzun kol dakikayı gösterir.",saat(180,85,78,h,d))};
const EK2={1:"1'i",2:"2'yi",3:"3'ü",4:"4'ü",5:"5'i",6:"6'yı",7:"7'yi",8:"8'i",9:"9'u",10:"10'u",11:"11'i",12:"12'yi"},EK3={1:"1'e",2:"2'ye",3:"3'e",4:"4'e",5:"5'e",6:"6'ya",7:"7'ye",8:"8'e",9:"9'a",10:"10'a",11:"11'e",12:"12'ye"};
const dik=(c,r,u)=>{const x=180-c*u/2,y=82-r*u/2;return izg(c,r,u,x,y)+`<rect x="${x}" y="${y}" width="${c*u}" height="${r*u}" fill="none" stroke="#e0651f" stroke-width="4"/>`};
const dogru=(R,a,b,k,p)=>{let s=cz(24,96,336,96,{k:3});for(let i=0;i<=10;i++)s+=cz(30+i*30,i%10?90:84,30+i*30,i%10?102:108,{k:2});return s+Y(a,30,124,16)+Y(b,330,124,16)+ik("balik",30+p*30,58,30)+cz(30+p*30,72,30+p*30,86,{k:2.4,c:"#e0651f"})};
P.g={
1:[R=>{const n=R(11,18),q=sec(R,C.slice(0,3));return S(`Resimde kaç ${q[1]} var?`,n,[-1,1],"Saydığına parmağınla dokun.",[...Array(n)].map((_,i)=>ik(q[0],54+(i%6)*50,34+Math.floor(i/6)*50,36,0)).join(""),20)},
 R=>yer(R,4,3,44,[1,2,3]),
 R=>{const L=kar(R,[R(4,6),R(7,9),R(10,12)]),m=Math.max(...L);return T("En uzun çubuk hangisi?",H[L.indexOf(m)],[0,1,2].filter(i=>L[i]!==m).map(i=>H[i]),"Kareleri say ya da uçlarına bak.",cub(R,L))},
 R=>kupS(R,2,2,2,4,7),
 R=>{const e=sec(R,[1,-1]),L=kar(R,C).slice(0,2),a=e>0?0:1,y=[76+(e>0?20:-20),76+(e>0?-20:20)];return T("Hangisi daha ağır?",L[a][1],[L[1-a][1],"İkisi eşit"],"Ağır olan kefe aşağı iner.",`<path d="M180 88L156 150H204Z" ${st("#e3b27a")}/>`+cz(70,y[0]+12,290,y[1]+12,{k:7,c:"#8a5526"})+ik(L[0][0],82,y[0]-14,46,0)+ik(L[1][0],278,y[1]-14,46,1))},
 R=>ipS(R,3),
 R=>{const n=R(3,8);return S("Çerçevede kaç kare boş?",10-n,[1,-1],"Dolu kareleri değil, boşları say.",izg(5,2,56,40,28)+[...Array(n)].map((_,i)=>ik("inci",40+(i%5+.5)*56,28+(Math.floor(i/5)+.5)*56,40)).join(""))},
 R=>{const n=R(6,12);let s="";for(let k=0;k<n;k++)s+=`<rect x="${180-n*13+k*26}" y="70" width="26" height="30" ${st(RK[1],1.8)}/>`;return S("Çubuk kaç kare boyunda?",n,[-1,1],"Kareleri baştan sona say.",s)},
 R=>{const L=kar(R,C).slice(0,3),sg=R(0,1),IY={"balık":"Balığın","kabuk":"Kabuğun","yıldız":"Yıldızın","yengeç":"Yengecin",kova:"Kovanın",tekne:"Teknenin"};return T(`${IY[L[1][1]]} ${sg?"sağında":"solunda"} hangisi var?`,L[sg?2:0][1],[L[sg?0:2][1],L[1][1]],"Resme bakarken kendi sağını ve solunu düşün.",L.map((q,i)=>ik(q[0],80+i*100,85,64,i)).join(""))},
 R=>{const L=kar(R,[R(4,5),R(6,7),R(8,9)]),m=Math.max(...L);return T("En çok balık hangi grupta?",H[L.indexOf(m)],[0,1,2].filter(i=>L[i]!==m).map(i=>H[i]),"Grupları tek tek say.",L.map((n,i)=>kut(62+i*118,72,110,116,{r:12,k:1.8})+[...Array(n)].map((_,k)=>ik("balik",30+i*118+(k%3)*32,36+Math.floor(k/3)*36,28,i)).join("")+Y(H[i],62+i*118,150,18)).join(""))}],
2:[R=>{const n=R(2,5)*10+R(2,8);return S("Resimdeki sayı kaç? Bir çubuk 10 eder.",n,[-10,1],"Önce çubukları onar onar say.",blok(n,180-blokW(n)/2))},
 R=>yer(R,5,4,34,[1,2,3,4]),
 R=>{const n=R(4,9);return S("Balığın boyu kaç santimetre?",n,[1,-1],"0'dan balığın bittiği yere kadar oku.",cet(0,n,10))},
 R=>kupS(R,2,2,3,6,10),
 R=>saatS(R,[0,30]),
 R=>ipS(R,4),
 R=>{const g=R(3,4),n=R(3,5);return S("Hepsi kaç inci?",g*n,[-n,n],"Bir gruptakini say, grup sayısı kadar topla.",[...Array(g)].map((_,i)=>{const x=180+(i-(g-1)/2)*84;return`<ellipse cx="${x}" cy="85" rx="38" ry="46" ${st("#eef8fd",1.8)}/>`+[...Array(n)].map((_,k)=>ik("inci",x+(k%2?13:-13)*(k===n-1&&n%2?0:1),60+Math.floor(k/2)*25,24)).join("")}).join(""))},
 R=>{const a=R(2,4),n=R(3,6);return S("Balığın boyu kaç santimetre?",n,[a,1],`Balık ${ek(a,"den")} başlıyor. Aradaki aralıkları say.`,cet(a,a+n,10))},
 R=>{const Yn=["yukarı","sağa","aşağı","sola"],s=R(0,3),sg=sec(R,[1,3]),a=(s+sg)%4,D=[[0,-1],[1,0],[0,1],[-1,0]][s];return T(`Ok ${sg===1?"sağına":"soluna"} dönerse nereye bakar?`,Yn[a],[Yn[(a+2)%4],Yn[s]],"Kâğıdı okun baktığı yöne çevirip dene.",ok(180-D[0]*50,85-D[1]*50,180+D[0]*50,85+D[1]*50))},
 R=>{const a=R(3,5),b=R(1,3),u=36,x=72,y=12;return S("Balık sandığa kaç kare gidiyor?",a+b,[1,-1],"Durduğu kareyi sayma.",izg(6,4,u,x,y)+cz(x+u/2,y+3.5*u,x+(a+.5)*u,y+3.5*u,{k:4,c:"#e0651f"})+cz(x+(a+.5)*u,y+3.5*u,x+(a+.5)*u,y+(3.5-b)*u,{k:4,c:"#e0651f"})+ik("balik",x+u/2,y+3.5*u,30)+ik("sandik",x+(a+.5)*u,y+(3.5-b)*u,28))}],
3:[R=>{const n=R(1,2)*100+R(1,5)*10+R(2,8);return S("Resimdeki sayı kaç? Büyük kare 100, çubuk 10 eder.",n,[-10,10],"Önce yüzlükleri, sonra onlukları say.",blok(n,180-blokW(n)/2))},
 R=>yer(R,5,4,34,[10,20,30,40]),
 R=>{const r=R(3,5),c=R(6,9),w=13;return S("Noktaların hepsi kaç?",r*c,[-c,r],"Bir sıradakini say, sıra sayısıyla çarp.",nok(r*c,180-(c-1)*w*1.175,85-(r-1)*w*1.175,c,w))},
 R=>kupS(R,3,2,3,8,13),R=>kutuE(R,2,2,3),R=>ipS(R,3,1),
 R=>{const c=R(4,8),r=R(2,4);return S("Her karenin kenarı 1 birim. Şeklin çevresi kaç birim?",2*(c+r),[-c-r,c*r-2*(c+r)||3],"Turuncu çizgiyi birim birim say.",dik(c,r,30))},
 R=>{const p=R(2,8);return S("Balık hangi sayının üstünde?",p*10,[10,p-p*10],"0 ile 100 arasında 10 aralık var.",dogru(R,0,100,10,p))},
 R=>saatS(R,[15,45]),R=>grfS(R,10,7)],
4:[R=>{const q=sec(R,[5,6,8,10]),p=R(2,q-2);return T("Boyalı kısım bütünün kaçta kaçı?",`${p}/${q}`,[`${p}/${q-p}`,`${q-p}/${q}`,`${p+1}/${q}`,`${p-1}/${q}`].filter((x,i,L)=>x!==`${p}/${q}`&&L.indexOf(x)===i),"Bütün parçaları alta, boyalıları üste yaz.",kesSek(180,85,300,70,p,q,"",0))},
 R=>{const q=sec(R,[4,5,6,8]),p=R(2,q-1),L=kar(R,[p,p-1,p+1>q?p-2:p+1]),i=L.indexOf(p);return T(`Hangi şeridin ${p}/${q}'${PAY[p]} boyalı?`,H[i],[0,1,2].filter(k=>k!==i).map(k=>H[k]),"Boyalı parçaları say.",L.map((n,k)=>Y(H[k],30,32+k*54,20)+kesSek(200,32+k*54,280,38,n,q,"",k)).join(""))},
 R=>{const c=R(5,9),r=R(3,5);return S("Şeklin alanı kaç karedir?",c*r,[-c,2*(c+r)-c*r||c],"Bir sıradaki kareyi sıra sayısıyla çarp.",dik(c,r,28))},
 R=>{const c=R(4,8),r=R(3,5);return S("Her karenin kenarı 5 metre. Şeklin çevresi kaç metre?",10*(c+r),[-8*(c+r),-5*(c+r)],"Önce kaç birim olduğunu bul.",dik(c,r,28))},
 R=>kupS(R,3,3,3,12,19),R=>kutuE(R,3,2,3),
 R=>{const t=R(0,2),d=[R(3,6)*10,90,R(11,15)*10][t],a=d*Math.PI/180;return T("Bu açı hangi tür açıdır?",["dar açı","dik açı","geniş açı"][t],[0,1,2].filter(k=>k!==t).map(k=>["dar açı","dik açı","geniş açı"][k]),"Kâğıdın köşesiyle karşılaştır. Köşe dik açıdır.",cz(150,140,290,140,{k:5})+cz(150,140,150+Math.cos(a)*(d>90?130:125),140-Math.sin(a)*125,{k:5}))},
 R=>grfS(R,50,7),
 R=>{const p=R(2,8);return S("Balık hangi sayının üstünde?",p*100,[100,-100],"0 ile 1000 arasında 10 aralık var.",dogru(R,0,1000,100,p))},
 R=>yer(R,6,4,34,[50,100,150,200])]};
const takS=(I)=>{const u=42,v=28,X=33;let s=["Pt","Sa","Ça","Pe","Cu","Ct","Pz"].map((g,i)=>Y(g,X+(i+.5)*u,18,13)).join("");for(let d=1;d<29;d++){const i=(d-1)%7,j=Math.floor((d-1)/7);s+=kut(X+(i+.5)*u,44+j*v+0,u,v,{r:0,k:1.4,f:I.includes(d)?"#ffd98a":"#fff"})+Y(d,X+(i+.5)*u,44+j*v,15)}return s};
/* ŞUBAT kalıpları: P2[tür][sınıf] = 10 kalıp */
const P2=P.subat={};
const DN=(ad,x,y,s,r)=>ik(ad,x,y,s,r),diz3=(ad,r,c,x,y,u,k)=>{let s="";for(let i=0;i<r;i++)for(let j=0;j<c;j++)s+=DN(ad,x+j*u,y+i*u,u*.86,k);return s},ort=(ad,r,c,u,k)=>diz3(ad,r,c,180-(c-1)*u/2,85-(r-1)*u/2,u,k),yigin=(ad,n,x,y,C,u,k)=>{let s="";for(let i=0;i<n;i++)s+=DN(ad,x+(i%C)*u,y+Math.floor(i/C)*u,u*.86,k);return s};
const KS=(p,q,x,y,f)=>Y(p,x,y-(f||22)*.62,f||22)+cz(x-16,y,x+16,y,{k:2.4})+Y(q,x,y+(f||22)*.68,f||22),k_=(p,q)=>p+"/"+q;
const sayiD=(a,b,ad,x,isk,poz)=>{let s=cz(20,100,340,100,{k:3});const n=(b-a)/ad,X=i=>30+i*300/n;for(let i=0;i<=n;i++)s+=cz(X(i),92,X(i),108,{k:2})+(!isk||isk(i)?Y(a+i*ad,X(i),124,n>12?12.5:15):"");return s+(poz==null?"":DN(x,X(poz),68,40,3))};
const ISIM=["Ada","Can","Elif","Mert"];
P2.r={
1:[R=>{const a=R(5,9),b=R(11-a,9);return S(`${a} + ${b} = ?`,a+b,[1,-1],"Önce 10'a tamamla, kalanı ekle.",0,20)},
 R=>{const a=R(11,17),b=R(a-9,9);return S(`${a} − ${b} = ?`,a-b,[1,-1],"Önce 10'a kadar in, sonra kalanı çıkar.",0,20)},
 R=>{const a=R(3,9),t=R(a+3,Math.min(18,a+9));return S(`${a} + ? = ${t}`,t-a,[1,-1],`${ek(a,"den")} ${ek(t,"e")} kadar say.`,0,20)},
 R=>{const a=2*R(1,5);return S(`İkişer say: ${a}, ${a+2}, ${a+4}, ?`,a+6,[-1,1],"Her adımda 2 ekle.",0,20)},
 R=>{const a=R(1,9);return S(`Toplam 10 olsun: ${a} + ? = 10`,10-a,[1,-1],"On parmağını aç, "+a+" tanesini kapat.",0,10)},
 R=>{const a=R(4,8),b=R(2,6),t=a+b,c=R(1,3);return S(`${a} + ${b} = ${t-c} + ?`,c,[1,2],"İki yan aynı olmalı. Önce sol yanı topla.",0,20)},
 R=>{const a=R(6,12),b=R(2,5),e=R(0,1);return T(`${a} ? ${b} = ${e?a+b:a-b} Hangi işaret gelir?`,e?"+":"−",[e?"−":"+","="],"Sonuç ilk sayıdan büyük mü, küçük mü?")},
 R=>{const a=2*R(6,10);return S(`İkişer geriye say: ${a}, ${a-2}, ${a-4}, ?`,a-6,[1,-1],"Her adımda 2 çıkar.",0,20)},
 R=>{const a=R(5,9),b=R(4,8),c=R(2,4);return S(`${a} + ${b} − ${c} = ?`,a+b-c,[1,c],"Soldan başla. İlk sonucu aklında tut.",0,20)},
 R=>{const L=kar(R,[[6,7],[5,4],[9,6]]);const t=q=>q[0]+q[1],m=L.slice().sort((p,q)=>t(q)-t(p));return T("Hangi toplama en büyük sonucu verir?",m[0].join(" + "),[m[1].join(" + "),m[2].join(" + ")],"Üçünü de topla, sonra karşılaştır.")}],
2:[R=>{const a=R(3,9),b=R(2,5);return S(`${a} × ${b} = ?`,a*b,[b,-b],`${b} sayısını ${a} kez topla.`,0,100)},
 R=>{const b=R(2,5),a=R(2,Math.floor(20/b));return S(`${a*b} ÷ ${b} = ?`,a,[1,-1],`${b} ile kaçı çarparsan ${a*b} eder?`,0,20)},
 R=>{const b=R(2,5),a=R(3,8);return S(`? × ${b} = ${a*b}`,a,[1,-1],`${b} ile kaçı çarparsan ${a*b} eder?`,0,20)},
 R=>{const b=R(3,5),a=R(2,6)*b;return S(`Sayılar hep ${b} artıyor: ${a}, ${a+b}, ${a+2*b}, ?`,a+3*b,[1,-1],"Son sayıya "+b+" ekle.",0,100)},
 R=>{const a=R(2,5),b=R(2,5),c=R(1,a*b-1);return S(`${a} × ${b} = ${c} + ?`,a*b-c,[1,2],"Önce çarpımı bul.",0,100)},
 R=>{const a=R(2,5),b=R(3,5),c=R(2,9);return S(`${a} × ${b} + ${c} = ?`,a*b+c,[-c,b],"Önce çarp, sonra ekle.",0,100)},
 R=>{const n=R(3,5),b=R(2,5);return S(Array(n).fill(b).join(" + ")+" = ? × "+b,n,[1,-1],"Kaç tane "+b+" toplandığını say.",0,20)},
 R=>{const a=R(3,5),b=R(3,5),z=R(0,1);return T(`${a} ? ${b} = ${z?a*b:a+b} Hangi işaret gelir?`,z?"×":"+",[z?"+":"×","−"],"Sayıları hem topla hem çarp. Hangisi uyuyor?")},
 R=>{const b=R(3,5),a=R(7,9)*b;return S(`Sayılar hep ${b} azalıyor: ${a}, ${a-b}, ${a-2*b}, ?`,a-3*b,[1,-1],"Son sayıdan "+b+" çıkar.",0,100)},
 R=>{const a=R(3,5),b=R(4,5),x=a*b;return T("Hangi çarpma en büyük sonucu verir?",`${a+1} × ${b}`,[`${a} × ${b-1}`,`${a} × ${b}`],"Üçünün de sonucunu bul.")}],
3:[R=>{const a=R(6,9),b=R(6,9);return S(`${a} × ${b} = ?`,a*b,[a,-b],"Bildiğin yakın bir çarpmadan başla.",0,1000)},
 R=>{const b=R(3,6),a=R(12,Math.floor(96/b));return S(`${a*b} ÷ ${b} = ?`,a,[1,-1],"Önce onlukları, sonra birlikleri böl.",0,1000)},
 R=>{const b=R(4,9),a=R(4,9),k=R(1,b-1);return S(`${a*b+k} sayısı ${ek(b,"e")} bölününce kalan kaç?`,k,[1,-1],`${ek(b,"gen")} katlarını say, sayıya en yakınını bul.`,0,99)},
 R=>{const a=R(12,48);return S(`${a} × 10 = ?`,a*10,[a*90,-a*9],"10 ile çarpınca sayının sağına bir sıfır gelir.",0,1000)},
 R=>{const a=R(3,9);return S(`${a} × 100 = ?`,a*100,[-a*90,100],"100 ile çarpınca sağa iki sıfır gelir.",0,1000)},
 R=>{const s=R(2,8)*50,d=sec(R,[15,25,40]);return S(`Sayılar hep ${d} artıyor: ${s}, ${s+d}, ${s+2*d}, ?`,s+3*d,[10,-5],"Son sayıya "+d+" ekle.",0,1000)},
 R=>{const a=R(3,6),b=R(4,8),c=sec(R,[2,3].filter(q=>a*b%q===0))||1;return c===1?S(`${a} × ${b} = ?`,a*b,[a,-b],"Bir çarpanı sırayla say.",0,1000):S(`${a} × ${b} = ${c} × ?`,a*b/c,[1,2],"Önce sol yanı bul.",0,1000)},
 R=>{const a=R(120,380),b=R(110,390);return S(`${a} + ? = ${a+b}`,b,[10,-10],"Sonuçtan bildiğin sayıyı çıkar.",0,1000)},
 R=>{const a=R(11,24);return S(`${a} × 5 = ?`,a*5,[5,-5],"10 ile çarpıp yarısını al.",0,1000)},
 R=>{const b=R(6,9),a=R(5,9);return S(`? × ${b} = ${a*b}`,a,[1,-1],`${ek(b,"gen")} katlarını say.`,0,99)}],
4:[R=>{const q=R(7,12),a=R(1,3),b=R(2,q-a-1);return T(`${a}/${q} + ${b}/${q} = ?`,k_(a+b,q),[k_(a+b,2*q),k_(a+b-1,q)],"Paydalar aynı. Yalnız payları topla.")},
 R=>{const q=R(7,12),a=R(4,q-1),b=R(1,a-2);return T(`${a}/${q} − ${b}/${q} = ?`,k_(a-b,q),[k_(a+b>q?a:a+b,q),k_(a-b+1,q)],"Payda değişmez. Payları çıkar.")},
 R=>{const q=R(3,6),b=R(4,9);return S(`${ek(q*b,"gen")} 1/${q} kadarı kaçtır?`,b,[1,q],`Hepsini ${q} eş gruba ayır, birini al.`)},
 R=>{const q=R(4,8),p=R(2,3),b=R(3,8);return S(`${q*b} sayısının ${p}/${q} kadarı kaç?`,p*b,[b,-b],"Önce paydaya böl, sonra payla çarp.")},
 R=>{const q=R(6,10),a=R(2,q-3);return T(`${a}/${q} + ? = 1 bütün`,k_(q-a,q),[k_(q-a-1===a?q-a+1:q-a-1,q),k_(a===q-a?q-a+2:a,q)],`1 bütün ${q}/${q} demektir.`)},
 R=>{const q=R(5,9),L=kar(R,[1,2,3,4,5].filter(k=>k<q)).slice(0,3).sort((a,b)=>b-a);return T("Hangi kesir en büyük?",k_(L[0],q),[k_(L[1],q),k_(L[2],q)],"Paydalar aynı. Payı büyük olan büyüktür.")},
 R=>{const L=kar(R,[2,3,4,5,6,8,10]).slice(0,3).sort((a,b)=>a-b);return T("Hangi birim kesir en büyük?","1/"+L[0],["1/"+L[1],"1/"+L[2]],"Bütün az parçaya bölünürse bir parça büyük olur.")},
 R=>{const q=R(3,7),t=R(1,3),p=R(1,q-1);return T(`${t*q+p}/${q} hangi tam sayılı kesirdir?`,`${t} tam ${p}/${q}`,[`${t+1} tam ${p}/${q}`,p===t||t>=q?`${t} tam ${p===1?2:p-1}/${q}`:`${p} tam ${t}/${q}`],`${q}/${q}, 1 bütün eder. İçinde kaç bütün var?`)},
 R=>{const q=R(8,12),a=R(4,6),b=R(1,2),c=R(1,2);return T(`${a}/${q} + ${b}/${q} − ${c}/${q} = ?`,k_(a+b-c,q),[k_(a+b+c,q),k_(a+b-c+1===a+b+c?a+b-c-1:a+b-c+1,q)],"Soldan başla, yalnız paylarla işlem yap.")},
 R=>{const b=R(3,9),q=R(3,6);return S(`Bir sayının 1/${q} kadarı ${b}. Sayı kaç?`,b*q,[q,-b],`Bir grup ${b}, toplam ${q} grup var.`)}]};
P2.g={
1:[R=>{const a=R(4,8),b=R(3,6);return S("Hepsi kaç yumurta?",a+b,[1,-1],"Soldakileri say, sağdakilerle devam et.",yigin("yumurta",a,40,50,4,36,3)+cz(190,24,190,146,{k:2})+yigin("yumurta",b,222,50,4,36,1),20)},
 R=>{const n=R(3,5),k=R(3,5),s=kar(R,["ucgen","kare","daire","ucgen2","dikd","ucgen4","kare","daire"].slice(0,8));const u=["ucgen","ucgen2","ucgen3","ucgen4","ucgen"].slice(0,n),d=["kare","daire","dikd","yamuk","besgen"].slice(0,k),L=kar(R,u.concat(d));return S("Kaç üçgen var?",n,[1,-1],"Üç kenarı olan şekilleri say. Ters duranlar da üçgendir.",L.map((q,i)=>DN(q,50+(i%5)*65,50+Math.floor(i/5)*70,48,i)).join(""),20)},
 R=>{const a=R(6,9),b=R(2,5);return S("Üstteki satırda kaç elma fazla?",a-b,[1,-1],"Altta karşılığı olmayan elmaları say.",[a,b].map((n,j)=>DN("dino",28,48+j*72,40,j?4:3)+yigin("elma",n,72,48+j*72,10,31,2)).join(""),20)},
 R=>{const a=R(1,6),b=R(1,6);return S("Dominoda kaç nokta var?",a+b,[1,-1],"Bir yarıyı söyle, ötekini üstüne say.",[a,b].map((n,j)=>kut(130+j*100,85,100,100,{r:10,f:"#fff8ea"})+({1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]})[n].map(q=>`<circle cx="${130+j*100+q[0]*27}" cy="${85+q[1]*27}" r="8.5" fill="${INK}"/>`).join("")).join(""),20)},
 R=>{const n=R(4,8);return S("İkişer say. Kaç kemik var?",2*n,[2,-2],"2, 4, 6 diye çiftleri say.",Array.from({length:n},(_,i)=>DN("kemik",44+(i%4)*82,42+Math.floor(i/4)*82,28,0)+DN("kemik",78+(i%4)*82,42+Math.floor(i/4)*82,28,0)).join(""),20)},
 R=>{const n=R(2,9);return S("10 yumurta olması için kaç yumurta daha gerekir?",10-n,[1,-1],"Boş kareleri say.",Array.from({length:10},(_,i)=>kut(76+(i%5)*52,58+Math.floor(i/5)*52,52,52,{r:0})+(i<n?DN("yumurta",76+(i%5)*52,58+Math.floor(i/5)*52,40,3):"")).join(""),10)},
 R=>{const L=kar(R,[5,7,9,11]).slice(0,3),a=L.map((n,i)=>[n,"ABC"[i]]).sort((p,q)=>q[0]-p[0]);return T("Hangi çubuk en uzun?",a[0][1],[a[1][1],a[2][1]],"Çubukların küplerini say.",L.map((n,j)=>Y("ABC"[j],24,38+j*48,20)+Array.from({length:n},(_,i)=>`<rect x="${46+i*27}" y="${24+j*48}" width="27" height="28" ${st(RK[j],1.6)}/>`).join("")).join(""))},
 R=>{const t=R(8,14),g=R(3,6);return S(`Hepsi ${t} dino. Ağacın arkasında kaç dino saklı?`,t-g,[1,-1],`${ek(g,"den")} ${ek(t,"e")} kadar say.`,yigin("dino",g,40,56,3,54,3)+DN("agac",270,85,130,0),20)},
 R=>{const p=R(2,9);return S("Dino hangi sayının üstünde?",p,[1,-1],"Dinonun altındaki çizgiyi say.",sayiD(0,10,1,"dino",i=>i%5===0,p),20)},
 R=>{const a=R(3,6),b=R(2,4);return S("Dino zıplayarak hangi sayıya varır?",a+b,[1,-1],"Yayları takip et.",sayiD(0,12,1,"dino",i=>i<=a,a)+Array.from({length:b},(_,i)=>`<path d="M${30+(a+i)*25} 88Q${42.5+(a+i)*25} 62 ${55+(a+i)*25} 88" fill="none" stroke="#e0651f" stroke-width="3"/>`).join(""),20)}],
2:[R=>{const r=R(2,4),c=R(3,5);return S("Kaç yumurta var?",r*c,[c,-c],"Bir sırayı say, sıra sayısıyla çarp.",ort("yumurta",r,c,38,3),100)},
 R=>{const r=R(2,4),c=R(2,5);return T("Resme uyan çarpma hangisi?",`${r} × ${c}`,[`${r} × ${c===5?c-1:c+1}`,`${r+1} × ${c}`],"Önce sıraları, sonra bir sıradakileri say.",ort("ucgen",r,c,38,1))},
 R=>{const g=R(2,4),n=R(2,5);return S("Yuvalarda hepsi kaç yumurta?",g*n,[n,-n],"Bir yuvayı say, yuva sayısıyla çarp.",Array.from({length:g},(_,i)=>{const X=180+(i-(g-1)/2)*84;return`<ellipse cx="${X}" cy="85" rx="39" ry="50" ${st("#fff",2)}/>`+yigin("yumurta",n,X-(n>1?12:0),n>4?60:70,2,25,i)}).join(""),100)},
 R=>{const n=R(3,6);return S("Her elma 2 dino demek. Kaç dino var?",2*n,[-n,2],"Elmaları ikişer say.",DN("dino",34,85,52,3)+yigin("elma",n,88,85,8,42,2),100)},
 R=>{const n=R(3,5),k=R(2,4);return S(`Yumurtalar ${k} yuvaya eşit konacak. Bir yuvaya kaç yumurta düşer?`,n,[1,-1],"Sırayla birer birer dağıtmayı düşün.",ort("yumurta",k,n,34,1),20)},
 R=>{const u=R(3,5),n=R(3,5);return S(`Her çubuk ${u} metre. Hepsi kaç metre?`,u*n,[u,-u],"Çubuk sayısıyla bir çubuğun boyunu çarp.",Array.from({length:n},(_,i)=>`<rect x="${30+i*300/n}" y="64" width="${300/n}" height="42" ${st(RK[i%5],2)}/>`+Y(u,30+(i+.5)*300/n,85,20)).join(""),100)},
 R=>{const a=R(2,6);return S("Dino hangi sayının üstünde?",a*5,[1,-1],"Sayılar beşer artıyor.",sayiD(0,40,5,"dino",i=>i%2===0&&i!==a,a),100)},
 R=>{const w=R(0,2),g=R(3,14);return S(`Şubat'ın ${g}. gününden 1 hafta sonra ayın kaçı olur?`,g+7,[1,3],"Takvimde bir alt sıraya in.",takS([g]),28)},
 R=>{const n=R(3,5);return S("Bir dinonun 4 ayağı var. Resimdeki dinoların kaç ayağı var?",4*n,[4,-4],"4, 8, 12 diye say.",Array.from({length:n},(_,i)=>DN("dino",180+(i-(n-1)/2)*66,85,62,i)).join(""),100)},
 R=>{const r=R(3,4),c=R(4,5),e=R(1,3);return S("Duvardan birkaç üçgen düştü. Kaç üçgen kaldı?",r*c-e,[1,e],"Önce hepsini çarparak bul, sonra boşları çıkar.",Array.from({length:r*c},(_,i)=>{const X=180+(i%c-(c-1)/2)*40,V=85+(Math.floor(i/c)-(r-1)/2)*38;return i<e?kut(X,V,30,28,{d:"4 4",k:1.4,c:"#8d9ab3"}):DN("ucgen",X,V,34,3)}).join(""),100)}],
3:[R=>{const r=R(3,4),c=R(6,8);return S("Kaç fosil var?",r*c,[c,-r],"Bir sırayı say, sıra sayısıyla çarp.",ort("fosil",r,c,36,1),1000)},
 R=>{const n=R(3,7);return S("Her elma 5 dino demek. Kaç dino var?",5*n,[-4*n,5],"Elmaları beşer say.",DN("dino",34,85,52,3)+yigin("elma",n,88,85,8,38,2),1000)},
 R=>{const u=R(6,14),n=R(4,8);return S(`Bir ayak ${u} cm. Dinonun boyu kaç cm?`,u*n,[u,-u],"Ayak sayısıyla bir ayağın boyunu çarp.",DN("dino",180,50,92,1)+Array.from({length:n},(_,i)=>`<rect x="${40+i*280/n}" y="112" width="${280/n}" height="34" ${st("#fff1d6",1.8)}/>`+DN("ayakizi",40+(i+.5)*280/n,129,22,2)).join(""),1000)},
 R=>{const r=R(2,3),c=R(4,6);return S("Her karo 2 üçgen. Duvarda kaç üçgen var?",2*r*c,[-r*c,2],"Önce karoları say, sonra 2 ile çarp.",Array.from({length:r*c},(_,i)=>{const X=180+(i%c-c/2)*46,V=85+(Math.floor(i/c)-r/2)*46;return`<path d="M${X} ${V}h46v46h-46Z" ${st(RK[i%5],1.6)}/><path d="M${X} ${V}l46 46h-46Z" ${st("#fff",1.6)}/>`}).join(""),1000)},
 R=>{const k=R(3,4),n=k*R(3,4)+R(1,k-1);return S(`Yumurtalar ${ek(k,"e")}li gruplanıyor. Kaç yumurta artar?`.replace(/'(e|a|ye|ya)li/,"'erli").replace("4'erli","4'erli").replace("3'erli","3'erli"),n%k,[1,2],`${k} yumurtalık gruplar yap, kalanı say.`,yigin("yumurta",n,60,46,8,34,3),99)},
 R=>{const a=R(2,9);return S("Dino hangi sayının üstünde?",a*25,[25,-5],"Sayılar 25'er artıyor.",sayiD(0,250,25,"dino",i=>i%4===0&&i!==a,a),1000)},
 R=>{const g=R(2,8),h=2,k=R(1,4);return S(`Şubat'ın ${g}. gününden 2 hafta ${k} gün sonra ayın kaçı olur?`,g+14+k,[1,-k],"İki sıra aşağı in, sonra günleri say.",takS([g]),28)},
 R=>{const a=R(3,6),b=R(4,8);return S("Terazi dengede. Sağdaki her kutuda kaç yumurta var?",b,[1,-1],"Sol yanı sağdaki kutu sayısına böl.",cz(60,110,300,110,{k:6})+`<path d="M180 112l-22 40h44Z" ${st("#e3b27a")}/>`+kut(112,82,84,48,{f:"#fff1d6"})+Y(a*b,112,82,24)+Array.from({length:a},(_,i)=>kut(208+(i%3)*36,92-Math.floor(i/3)*36,32,32,{f:"#eef8fd"})+Y("?",208+(i%3)*36,92-Math.floor(i/3)*36,18)).join(""),1000)},
 R=>{const a=R(3,6),b=R(5,9);return T("Boş kareye hangi sayı gelir?",a*b,[a*b+a,a*b-b],"Soldaki sayıyla üstteki sayıyı çarp.",[["×",b-1,b,b+1],[a,a*(b-1),"?",a*(b+1)]].map((L,j)=>L.map((q,i)=>kut(84+i*64,60+j*50,64,50,{r:0,f:!i||!j?"#e9e3fb":"#fff"})+Y(q,84+i*64,60+j*50,20)).join("")).join(""))},
 R=>{const n=R(2,4),t=n*2;return S("2 T-Rex ile birkaç uzun boyunlu var. T-Rex 2, uzun boyunlu 4 ayaklı. Kaç ayak var?",4+4*n,[2,-4],"İki türün ayaklarını ayrı bul, topla.",DN("trex",50,85,60,2)+DN("trex",110,85,60,2)+Array.from({length:n},(_,i)=>DN("dino",176+i*50,85,50,3)).join(""),1000)}],
4:[R=>{const q=R(5,10),p=R(2,q-1);return T("Boyalı kısım hangi kesirdir?",k_(p,q),[k_(q-p===p?p-1:q-p,q),k_(p,q+1)],"Payda bütün parçaları, pay boyalı parçaları gösterir.",kesSek(180,85,300,60,p,q,"",R(0,4)))},
 R=>{const q=R(4,8),p=R(1,q-1);return T("Pizzanın kaçta kaçı boyalı?",k_(p,q),[k_(p,q+1),k_(p+1>q-1?p-1||p+2:p+1,q)],"Önce bütün dilimleri say.",kesSek(180,85,140,140,p,q,"daire",R(0,4)))},
 R=>{const q=R(5,10),p=R(1,q-1);return T("Dino 0 ile 1 arasında hangi kesirde?",k_(p,q),[k_(p,q+1),k_(p+1>q-1?p-1||p+2:p+1,q)],"0 ile 1 arası kaç eş parça? Dinoya kadar kaç parça var?",cz(20,100,340,100,{k:3})+Array.from({length:q+1},(_,i)=>cz(30+i*300/q,i%q?92:86,30+i*300/q,i%q?108:114,{k:2.4})).join("")+Y("0",30,130,18)+Y("1",330,130,18)+DN("dino",30+p*300/q,66,42,3))},
 R=>{const q=R(6,10),a=R(2,3),b=R(1,q-a-2);return T("İki renkle boyalı kısım toplam kaçta kaç?",k_(a+b,q),[k_(a,q),k_([a,a+b].includes(q-a-b)?a+b+1:q-a-b,q)],"İki renkteki parçaları birlikte say.",Array.from({length:q},(_,i)=>`<rect x="${30+i*300/q}" y="58" width="${300/q}" height="54" ${st(i<a?RK[0]:i<a+b?RK[1]:"#fff",2)}/>`).join(""))},
 R=>{const q=R(6,10),p=R(2,q-2);return T("Boyanmayan kısım kaçta kaç?",k_(q-p,q),[k_(p===q-p?p+1:p,q),k_(q-p,q+1)],"Beyaz parçaları say.",kesSek(180,85,300,60,p,q,"",R(0,4)))},
 R=>{const q=R(3,5),n=q*R(3,4),p=R(1,q-1);return S(`Yumurtaların ${p}/${q} kadarı kaç yumurta?`,n/q*p,[1,-1],`Yumurtaları ${q} eş gruba ayır, ${p} grubu say.`,yigin("yumurta",n,180-(n/q-1)*16-0,85-(q-1)*15,n/q,31,3))},
 R=>{const L=kar(R,[2,3,4,6,8]).slice(0,3),a=L.map((q,i)=>[q,"ABC"[i]]).sort((x,y)=>x[0]-y[0]);return T("Şeritler eş boyda. En büyük boyalı parça hangisinde?",a[0][1],[a[1][1],a[2][1]],"Az parçaya bölünen şeritte bir parça daha büyüktür.",L.map((q,j)=>Y("ABC"[j],24,38+j*48,20)+kesSek(195,38+j*48,290,34,1,q,"",j)).join(""))},
 R=>{const q=R(3,5),p=R(1,q-1);return T("Boyalı kısım hangi tam sayılı kesirdir?",`1 tam ${p}/${q}`,[`2 tam ${p}/${q}`,`1 tam ${p}/${q+1}`],"Birinci şekil tamamen boyalı: 1 bütün.",kesSek(98,85,130,130,q,q,"daire",0)+kesSek(262,85,130,130,p,q,"daire",0))},
 R=>{const q=R(4,6),n=q*q>25?15:q*3,p=R(2,q-1),t=q*3;return S(`Üçgenlerin ${p}/${q} kadarı boyanacak. Kaç üçgen boyanır?`,p*3,[3,-3],`Her sırada ${q} üçgen var. ${q} sütundan ${p} sütun.`,ort("ucgen",3,q,40,4).replace(new RegExp(RK[4],"g"),"#fff"))},
 R=>{const q=R(5,9),L=kar(R,[...Array(q-1)].map((_,i)=>i+1)).slice(0,3),a=L.map((p,i)=>[p,"ABC"[i]]).sort((x,y)=>y[0]-x[0]);return T("Hangi dino 1'e en yakın?",a[0][1],[a[1][1],a[2][1]],"Bir bütüne en az parçası kalan dino en yakındır.",cz(20,110,340,110,{k:3})+Array.from({length:q+1},(_,i)=>cz(30+i*300/q,103,30+i*300/q,117,{k:2.2})).join("")+Y("0",30,136,18)+Y("1",330,136,18)+L.map((p,i)=>DN("dino",30+p*300/q,82,32,i)+Y("ABC"[i],30+p*300/q,54,18)).join(""))}]};
P2.y={
1:[R=>{const a=R(5,9),b=R(3,8);return S(`Dino önce ${a}, sonra ${b} adım attı. Hepsi kaç adım?`,a+b,[1,-1],"Birlikte soruluyor: topla.",0,20)},
 R=>{const a=R(10,17),b=R(3,7);return S(`Yuvada ${a} yumurta vardı. ${b} tanesi çatladı. Kaç yumurta kaldı?`,a-b,[1,b],"Azaldı: çıkar.",0,20)},
 R=>{const t=R(10,15),a=R(4,8);return S(`Dino ${t} elma istiyor. Sepetinde ${a} elma var. Kaç elma daha gerekir?`,t-a,[1,-1],`${ek(a,"den")} ${ek(t,"e")} kadar say.`,0,20)},
 R=>{const a=R(6,9),b=R(2,5);return S(`Ada ${a}, Can ondan ${b} fazla kemik buldu. Can kaç kemik buldu?`,a+b,[-b,1],"Fazla dediği için ekle.",0,20)},
 R=>{const a=R(9,15),b=R(3,8);return S(`${a} yeşil, ${b} mor dino var. Yeşiller kaç fazla?`,a-b,[b,1],"Fark soruluyor: çıkar.",0,20)},
 R=>{const n=R(3,8);return S(`Her dino 2 yumurta taşıyor. ${n} dino kaç yumurta taşır?`,2*n,[-n,2],"İkişer say.",0,20)},
 R=>{const a=R(6,9),b=R(3,5),c=R(2,4);return S(`Yuvada ${a} yumurta vardı. ${b} geldi, ${c} çatladı. Şimdi kaç yumurta var?`,a+b-c,[c,1],"Önce ekle, sonra çıkar.",0,20)},
 R=>{const a=R(4,9),t=R(a+3,17);return S(`Kutuda birkaç fosil vardı. ${a} fosil daha konunca ${t} oldu. Başta kaç fosil vardı?`,t-a,[1,a],"Sondan başa dön: eklenen fosilleri çıkar.",0,20)},
 R=>{const a=R(5,8);return S(`Örtünün altında ${a} yumurta var. Dışarıda 4 yumurta sıralı. Son yumurta kaçıncı?`,a+4,[1,-1],`${ek(a,"den")} sonra 4 sayı daha say.`,0,20)},
 R=>{const n=3*R(2,5);return S(`${n} fosil 3 sandığa eşit ayrıldı. Bir sandıkta kaç fosil var?`,n/3,[1,-1],"Birer birer dağıtmayı düşün.",0,20)}],
2:[R=>{const a=R(3,6),b=R(2,5);return S(`${a} yuvada ${b}'${({2:"şer",3:"er",4:"er",5:"er"})[b]} yumurta var. Hepsi kaç yumurta?`,a*b,[b,-b],"Eşit gruplar: çarp.",0,100)},
 R=>{const b=R(2,5),a=R(2,Math.floor(20/b));return S(`${a*b} yaprak ${b} dinoya eşit paylaştırıldı. Bir dinoya kaç yaprak düştü?`,a,[1,-1],"Eşit paylaşma: böl.",0,20)},
 R=>{const a=R(2,5),b=R(3,5),c=R(3,9);return S(`${a} sırada ${b}'${b===3?"er":"er"} yumurta vardı. ${c} yumurta daha geldi. Kaç yumurta oldu?`,a*b+c,[-c,b],"Önce çarp, sonra ekle.",0,100)},
 R=>{const n=R(3,8);return S(`Çalının arkasında ${4*n} ayak görünüyor. Her dinonun 4 ayağı var. Kaç dino saklı?`,n,[1,-1],"Dörder dörder say.",0,20)},
 R=>{const a=R(3,5),b=R(4,5),c=R(2,6);return S(`${a} rafta ${b}'${"er"} fosil vardı. ${c} fosil satıldı. Kaç fosil kaldı?`,a*b-c,[c,1],"Önce hepsini bul, sonra çıkar.",0,100)},
 R=>{const a=R(3,12);return S(`Yavru dino ${a} Şubat'ta doğdu. 2 hafta sonra yürüdü. Ayın kaçında yürüdü?`,a+14,[-7,1],"2 hafta 14 gündür.",0,28)},
 R=>{const u=R(3,5),n=R(4,8);return S(`Dino her atlayışta ${u} taş ilerliyor. ${n} atlayışta kaç taş ilerler?`,u*n,[u,-u],"Atlayış sayısıyla çarp.",0,100)},
 R=>{const a=R(24,48),b=R(13,35);return S(`Sol kulede ${a} ve ${b} boyunda iki taş var. Kulenin boyu kaç?`,a+b,[10,-10],"Onluklarla başla.",0,100)},
 R=>{const n=R(3,9);return S(`Grafikte bir elma 2 dino demek. ${n} elma kaç dino demek?`,2*n,[-n,2],"İkişer say.",0,100)},
 R=>{const k=R(2,4),n=k*R(3,5);return S(`${n+2} yumurtanın 2 tanesi annede kaldı, kalanı ${k} dino eşit taşıdı. Dino başına kaç yumurta?`,n/k,[1,-1],"Önce 2 çıkar, sonra böl.",0,20)}],
3:[R=>{const a=R(12,18),b=R(4,7);return S(`${b} kutuda ${a} fosil var, hepsi eşit. Toplam kaç fosil?`.replace(`${b} kutuda ${a} fosil var, hepsi eşit.`,`${b} kutu var, her kutuda ${a} fosil var.`),a*b,[a,-b],"Eşit gruplar: çarp.",0,1000)},
 R=>{const b=R(3,6),a=R(12,Math.floor(96/b));return S(`${a*b} yaprak ${b} dinoya eşit paylaştırıldı. Bir dinoya kaç yaprak düştü?`,a,[1,-2],"Eşit paylaşma: böl.",0,1000)},
 R=>{const a=R(3,6),f=R(8,14),i=R(5,15);return S(`Bir bilet ${f} TL. ${a} bilet alındı, ${i} TL indirim yapıldı. Kaç TL ödenir?`,a*f-i,[i,-f],"Önce biletlerin tutarını bul, sonra indirimi çıkar.",0,1000)},
 R=>{const p=100,h=R(32,78);return S(`Can ${h} TL harcadı, 100 TL verdi. Para üstü kaç TL?`,100-h,[10,-10],"100'e kadar tamamla.",0,1000)},
 R=>{const b=R(5,8),a=R(5,9),k=R(1,b-1);return S(`${a*b+k} fosil ${ek(b,"e").replace(/'.*/,"")} fosillik kutulara konuyor. Kaç fosil artar?`,k,[1,2],"Böl ve kalana bak.",0,99)},
 R=>{const s=R(4,6),a=R(18,24),c=R(15,40);return S(`${s} sepette ${a} elma var, her sepet eşit. Sonra ${c} elma geldi. Hepsi kaç elma?`.replace(`${s} sepette ${a} elma var, her sepet eşit.`,`${s} sepet var, her sepette ${a} elma var.`),s*a+c,[-c,a],"Önce çarp, sonra ekle.",0,1000)},
 R=>{const a=R(1,8),g=R(8,18);return S(`Dino ${a} Şubat'ta yola çıktı, ${g} gün sonra döndü. Ayın kaçında döndü?`,a+g,[1,-1],"Çıktığı günün üstüne gün sayısını ekle.",0,28)},
 R=>{const u=R(3,6),t=R(1,4);return S(`${u} uzun boyunlu, ${t} T-Rex var. Uzun boyunlu 4, T-Rex 2 ayaklı. Kaç ayak var?`,4*u+2*t,[2,-4],"İki türü ayrı hesapla, topla.",0,1000)},
 R=>{const n=R(12,24);return S(`Grafikte bir sepet 5 dinoya yetiyor. ${5*n>95?90:5*n} dino için kaç sepet gerekir?`,(5*n>95?90:5*n)/5,[1,-1],"Dino sayısını 5'e böl.",0,1000)},
 R=>{const a=R(110,260),b=R(90,180),c=R(40,80);return S(`Depoda ${a} yumurta vardı. ${b} geldi, ${c} gitti. Kaç yumurta oldu?`,a+b-c,[2*c,10],"Önce ekle, sonra çıkar.",0,1000)}],
4:[R=>{const q=R(3,6),b=R(4,9);return S(`Sürüde ${q*b} dino var. 1/${q} kadarı saklandı. Kaç dino saklandı?`,b,[1,q],`Sürüyü ${q} eş gruba ayır.`)},
 R=>{const q=R(4,6),p=R(2,3),b=R(4,8);return S(`${q*b} yumurtanın ${p}/${q} kadarı çatladı. Kaç yumurta çatladı?`,p*b,[b,-b],"Paydaya böl, payla çarp.")},
 R=>{const q=R(4,6),p=R(2,3),b=R(4,8);return S(`${q*b} fosilin ${p}/${q} kadarı satıldı. Kaç fosil kaldı?`,(q-p)*b,[p*b===(q-p)*b?b:p*b-(q-p)*b,b],"Önce satılanı bul, sonra çıkar.")},
 R=>{const q=R(8,12),a=R(2,4),b=R(2,3);return T(`Pastanın ${a}/${q} kadarını Ada, ${b}/${q} kadarını Can yedi. Birlikte ne kadar yediler?`,k_(a+b,q),[k_(a+b,2*q),k_(q-a-b===a+b?a+b+1:q-a-b,q)],"Paydalar aynı, payları topla.")},
 R=>{const q=R(8,12),a=R(5,7),b=R(1,3);return T(`Şişede ${a}/${q} su vardı. Dino ${b}/${q} su içti. Ne kadar su kaldı?`,k_(a-b,q),[k_(a+b>=q?a-b+1:a+b,q),k_(a-b,q-1)],"Payda değişmez, payları çıkar.")},
 R=>{const q=R(5,9),p=R(2,q-2);return T(`Yolun ${p}/${q} kadarını yürüdü. Ne kadar yolu kaldı?`,k_(q-p,q),[k_(p===q-p?p+1:p,q),k_(q-p,q+1)],`Bütün yol ${q}/${q}.`)},
 R=>{const u=sec(R,[2,4]),p=u===4?R(1,3):1;return S(`Şubat 28 gün. Dino ayın ${p}/${u} kadarında kamp yaptı. Kaç gün kamp yaptı?`,28/u*p,[7,-1],"28'i paydaya böl, payla çarp.")},
 R=>{const q=R(6,10),L=kar(R,[1,2,3,4,5]).slice(0,3),A=kar(R,ISIM.slice(0,3)),a=L.map((p,i)=>[p,A[i]]).sort((x,y)=>y[0]-x[0]);return T(`${A.map((n,i)=>`${n} yolun ${L[i]}/${q}`).join(", ")} kadarını koştu. Kim önde?`,a[0][1],[a[1][1],a[2][1]],"Paydalar aynı. Payı büyük olan öndedir.")},
 R=>{const q=R(3,5),b=R(5,9);return S(`Bir kutudaki elmaların 1/${q} kadarı ${b} elma. Kutuda kaç elma var?`,q*b,[q,-b],`Bir grup ${b} elma, ${q} grup var.`)},
 R=>{const a=R(2,4),b=R(1,2),c=R(1,2),q=R(9,12);return T(`Tepside pastanın ${a}/${q} kadarı vardı. ${b}/${q} geldi, ${c}/${q} yendi. Şimdi ne kadar var?`,k_(a+b-c,q),[k_(a+b+c,q),k_(a+b-c+1===a+b+c?a+b-c-1||a+b+c+1:a+b-c+1,q)],"Önce ekle, sonra çıkar. Payda değişmez.")}]};
const ORU=(R,L,i,ac,sz)=>{const n=L.length,q=Array.from({length:7},(_,k)=>L[k%n]);return[q,L[7%n]]};
P2.b={
1:[R=>{const A=kar(R,[["yaprak","yaprak"],["yumurta","yumurta"],["kemik","kemik"]]),L=[A[0],A[0],A[1]],k=R(5,7);return T("Sıra hep aynı tekrar ediyor. Boş yere ne gelir?",L[k%3][1],[...new Set(A.map(q=>q[1]))].filter(q=>q!==L[k%3][1]),"Tekrar eden parçayı baştan söyle.",Array.from({length:k+1},(_,i)=>i===k?kut(24+i*44,85,38,38,{d:"4 4"}):DN(L[i%3][0],24+i*44,85,38,i%3===2?3:0)).join(""))},
 R=>{const a=R(2,6),d=R(1,2);const L=[0,1,2,3].map(i=>a+i*2),k=R(1,2),w=L.slice();w[k]+=1;return T(`İkişer sayılıyor: ${w.join(", ")}. Hangi sayı yanlış?`,w[k],w.filter((_,i)=>i!==k&&i),"Her sayı bir öncekinden 2 fazla olmalı.")},
 R=>{const n=R(12,17);return S(`Bir sayı ${ek(n-2,"den")} büyük, ${ek(n+1,"den")} küçük. ${n-1} değil. Sayı kaç?`,n,[-1,1],"Uyan sayıları yaz, uymayanı çiz.",0,20)},
 R=>{const t=R(5,8)*2,a=t/2;return T(`${t} sayısını iki eşit parçaya ayır.`,`${a} ve ${a}`,[`${a-1} ve ${a+2}`,`${a+1} ve ${a}`],"İki parça aynı olmalı ve birlikte "+t+" etmeli.")},
 R=>{const a=R(1,4),m=R(6,9),b=2*m-a;return S(`İki kurbağa ${a}. ve ${b}. yapraktan birbirine doğru birer zıplıyor. Hangi yaprakta buluşurlar?`,m,[1,-1],"Bir adım biri, bir adım öteki ilerlesin.",0,20)},
 R=>{const a=R(6,9),b=R(3,5),c=R(2,4),y=a+b-c;return S(`Dino ${a} ile yola çıktı. Köprülerde + ${b} ve − ${c} yazıyor. Kaç ile varır?`,y,[1,c],"Köprüleri sırayla geç.",0,20)},
 R=>{const L=kar(R,[["6 + 5 = 12",0],["7 + 4 = 11",1],["9 + 3 = 12",1]]);return T("Hangi işlem yanlış?",L.find(q=>!q[1])[0],L.filter(q=>q[1]).map(q=>q[0]),"Üçünü de yeniden topla.")},
 R=>{const s=R(8,14),d=R(2,4);return S(`Dino ${d} taş ileri gitti ve ${s}. taşa vardı. Hangi taştan başladı?`,s-d,[1,2*d],"Varış taşından geriye say.",0,20)},
 R=>{const A=kar(R,ISIM.slice(0,3));return T(`${A[0]}, ${AD.find(q=>q[0]===A[1])[1]} uzun. ${A[1]}, ${AD.find(q=>q[0]===A[2])[1]} uzun. En kısa kim?`,A[2],[A[0],A[1]],"Üçünü uzundan kısaya sırala.")},
 R=>{const u=R(12,15),a=R(3,5);return S(`Üst rafta ${u}, alt rafta ${u-2*a} fosil var. Eşitlemek için kaç fosil alta taşınır?`,a,[1,a],"Fazla olan fosillerin yarısını taşı.",0,20)}],
2:[R=>{const s=R(2,5),b=R(3,5),L=[0,1,2,3].map(i=>s*b+i*b),k=R(1,2),w=L.slice();w[k]+=1;return T(`Sayılar hep ${b} artıyor: ${w.join(", ")}. Hangi sayı yanlış?`,w[k],w.filter((_,i)=>i!==k&&i),`Her sayıya ${b} ekleyerek kontrol et.`)},
 R=>{const n=R(3,9)*5;return S(`Bir sayı 5'er sayınca söylenir. ${ek(n-5,"den")} büyük, ${ek(n+4,"den")} küçük. Sayı kaç?`,n,[1,-2],"5'er say ve araya bak.",0,100)},
 R=>{const a=R(2,5),b=R(3,5),c=R(2,a*b-2);return S(`Dino ${b} ile yola çıktı. Köprülerde × ${a} ve − ${c} yazıyor. Kaç ile varır?`,a*b-c,[c,1],"Köprüleri sırayla geç.",0,100)},
 R=>{const A=kar(R,[["yaprak","yaprak"],["yumurta","yumurta"],["kemik","kemik"]]),L=[A[0],A[1],A[1],A[2]],k=R(5,7);return T("Sıra hep aynı tekrar ediyor. Boş yere ne gelir?",L[k%4][1],A.map(q=>q[1]).filter(q=>q!==L[k%4][1]),"Tekrar eden dörtlüyü bul.",Array.from({length:k+1},(_,i)=>i===k?kut(24+i*44,85,38,38,{d:"4 4"}):DN(L[i%4][0],24+i*44,85,38,0)).join(""))},
 R=>{const h=[["2'şer",2],["3'er",3],["5'er",5]],t=[14,21,25][R(0,2)],d=h.filter(q=>t%q[1]===0);return T(`Dino 0'dan eşit atlayıp tam ${t} sayısına basacak. Kaçar atlamalı?`,d[0][0],h.filter(q=>t%q[1]).map(q=>q[0]),"Sayarken o sayıya basıyor musun, dene.")},
 R=>{const a=R(15,30),b=R(12,25),x=R(2,5);return S(`Sol yan: ${a} + ${b}. Sağ yan: ${a+x} + ?. İki yan eşit olsun.`,b-x,[x,1],"Sağdaki ilk sayı kaç büyüdü? Öteki o kadar küçülmeli.",0,100)},
 R=>{const s=R(18,30),b=R(3,5);return S(`Dino ${b}'${b===3?"er":"er"} üç atlayış yaptı ve ${s}. taşa vardı. Hangi taştan başladı?`,s-3*b,[b,1],"Varış taşından geriye say.",0,100)},
 R=>{const L=kar(R,[["4 × 5 = 20",1],["3 × 4 = 14",0],["5 × 3 = 15",1]]);return T("Hangi işlem yanlış?",L.find(q=>!q[1])[0],L.filter(q=>q[1]).map(q=>q[0]),"Üçünü de yeniden çarp.")},
 R=>{const n=12;return T("12 yumurta eşit gruplara ayrılacak. Hangisi olmaz?","5'erli gruplar",kar(R,["3'erli gruplar","4'erli gruplar","2'şerli gruplar"]).slice(0,2),"Artan yumurta kalan grubu ara.")},
 R=>{const g=R(2,9);return S(`Dino ${g} Şubat'ta ve sonra her 5 günde bir yüzüyor. 3. yüzüşü ayın kaçında?`,g+10,[-5,5],"İlk yüzüş 1. yüzüştür. 5 gün, sonra 5 gün daha.",0,28)}],
3:[R=>{const s=R(2,6)*10,d=[15,25,40][R(0,2)],L=[0,1,2,3].map(i=>s+i*d),k=R(1,2),w=L.slice();w[k]+=5;return T(`Sayılar hep ${d} artıyor: ${w.join(", ")}. Hangi sayı yanlış?`,w[k],w.filter((_,i)=>i!==k&&i),`Her sayıya ${d} ekleyerek kontrol et.`)},
 R=>{const b=R(2,6),t=R(1,4),h=b+t;return S(`${h} baş, ${4*b+2*t} ayak var. Uzun boyunlu 4, T-Rex 2 ayaklı. Kaç uzun boyunlu var?`,b,[1,-1],"Hepsini 2 ayaklı say. Artan ayakları ikişer dağıt.",0,99)},
 R=>{const a=R(4,8),b=R(3,6),c=R(5,15);return S(`Dino ${a} ile yola çıktı. Köprülerde × ${b} ve + ${c} yazıyor. Kaç ile varır?`,a*b+c,[-c,b],"Köprüleri sırayla geç.",0,1000)},
 R=>{const b=R(3,6),a=R(5,9),c=R(10,30);return S(`Bir sayıyı ${b} ile çarpıp ${c} ekledim, ${a*b+c} oldu. Sayı kaçtı?`,a,[1,-1],"Tersine git: önce çıkar, sonra böl.",0,1000)},
 R=>{const x=R(2,3),y=x*2;return S(`Mavi dino ${x+2} günde bir, kırmızı dino ${2*(x+2)} günde bir yüzüyor. Bugün birlikte yüzdüler. Kaç gün sonra yine birlikte yüzerler?`,2*(x+2),[-(x+2),1],"İkisinin de günlerini say, ilk ortak günü bul.",0,99)},
 R=>{const n=sec(R,[21,22,23,25,26,27,29]),k=n%4;return S(`${n} yumurta 4 dinoya eşit dağıtılacak. Hiç artmaması için en az kaç yumurta ayrılmalı?`,k,[1,2],"4'e böl, kalana bak.",0,99)},
 R=>{const a=R(6,9),b=R(4,6);return T(`Sonucu ${a*b} sayısından büyük olan hangisi?`,`${a} × ${b+1}`,[`${a-1} × ${b}`,`${a} × ${b-1}`],`${a} × ${b} ile karşılaştır.`)},
 R=>{const u=R(14,24);return S(`Kâğıt iki kez ortadan katlandı. Üstte ${u} adım görünüyor. Bütün yol kaç adım?`,4*u,[-2*u,4],"İki kez katlanınca 4 kat olur.",0,1000)},
 R=>{const L=kar(R,[["84 ÷ 4 = 21",1],["72 ÷ 3 = 26",0],["65 ÷ 5 = 13",1]]);return T("Hangi işlem yanlış?",L.find(q=>!q[1])[0],L.filter(q=>q[1]).map(q=>q[0]),"Sonucu bölenle çarparak kontrol et.")},
 R=>{const a=R(3,5),L=[a,a*2,a*4,a*8];return S(`Her sayı öncekinin 2 katı: ${L.slice(0,3).join(", ")}, ?`,L[3],[-a,2],"Son sayıyı 2 ile çarp.",0,1000)}],
4:[R=>{const q=R(9,15),a=R(1,3),d=2;return T(`Kesirler hep 2/${q} artıyor: ${[0,1,2].map(i=>k_(a+i*d,q)).join(", ")}, ?`,k_(a+6,q),[k_(a+5,q),k_(a+7,q)],"Yalnız paya 2 ekle.")},
 R=>{const q=R(7,11),p=R(3,q-2);return T(`Paydam ${q}. Payım ${ek(p-1,"den")} büyük, ${ek(p+1,"den")} küçük. Hangi kesirim?`,k_(p,q),[k_(p+1,q),k_(q,p)],"Alttaki sayı payda, üstteki pay.")},
 R=>{const q=R(9,14),a=R(4,6),b=R(2,3),c=R(1,3);return T(`Dino ${a}/${q} ile yola çıktı. Köprülerde + ${b}/${q} ve − ${c}/${q} yazıyor. Hangi kesirle varır?`,k_(a+b-c,q),[k_(a+b,q),k_(a+b-c===a?a-1:a,q)],"Köprüleri sırayla geç.")},
 R=>{const q=R(5,8),t=R(q+1,2*q-1);return T("Hangi kesir 1 bütünden büyük?",k_(t,q),[k_(q-1,q),k_(q,q)],"Payı paydasından büyük olan 1'i geçer.")},
 R=>{const L=kar(R,[3,5,7,9]).slice(0,3).sort((a,b)=>b-a);return T("Birim kesirler küçükten büyüğe nasıl sıralanır?",L.map(q=>"1/"+q).join(", "),[L.slice().reverse().map(q=>"1/"+q).join(", "),[L[1],L[0],L[2]].map(q=>"1/"+q).join(", ")],"Paydası büyük olan birim kesir küçüktür.")},
 R=>{const q=R(8,12),b=R(2,3),s=R(5,7);return T(`Bir kesre ${b}/${q} ekledim, ${s}/${q} oldu. Başta hangi kesir vardı?`,k_(s-b,q),[k_(s+b>q?s:s+b,q),k_(s-b+1,q)],"Tersine git: çıkar.")},
 R=>{const n=12*R(2,3);return T(`${n} sayısının hangi kesri en büyük?`,"3/4 kadarı",["1/2 kadarı","1/3 kadarı"],"Üçünün de kaç ettiğini bul.")},
 R=>{const q=R(7,11),L=kar(R,[[`3/${q} + 2/${q} = 5/${q}`,1],[`4/${q} + 2/${q} = 6/${2*q}`,0],[`6/${q} − 1/${q} = 5/${q}`,1]]);return T("Hangi işlem yanlış?",L.find(z=>!z[1])[0],L.filter(z=>z[1]).map(z=>z[0]),"Toplarken ve çıkarırken payda değişmez.")},
 R=>{const q=R(4,6),b=R(3,6);return S(`${q*b} dinonun 1/${q} kadarı kalacak, ötekiler gidecek. Kaç dino gider?`,(q-1)*b,[b,-b],"Kalanı bul, hepsinden çıkar.")},
 R=>{const a=R(5,8),L=kar(R,ISIM.slice(0,3));return T(`Bitişe ${L[0]} 1/${a}, ${L[1]} 1/${a-2}, ${L[2]} 1/${a-3} yol kala. Kim bitişe en yakın?`,L[0],[L[1],L[2]],"En az yolu kalan en yakındır. Paydası büyük birim kesir küçüktür.")}]};
/* MART kalıpları: P3[tür][sınıf] = 10 kalıp (çiftlik teması) */
const P3=P.mart={};
const yk=(h,m)=>h+"."+String(m).padStart(2,"0"),saatle=t=>yk(Math.floor(t/60)%24,t%60),sd=t=>(t>=60?Math.floor(t/60)+" saat"+(t%60?" ":""):"")+(t%60?t%60+" dakika":"");
const pp=(L,y)=>F.para(L,54)(180,y||85,330,120),ct=n=>F.cetele(n)(180,85,300,60),tk3=(L)=>F.aytk(31,0,L)(180,85,300,164);
const sut=(L,a,s)=>KAGIT2.Z.sut({x:20,y:4,w:320,h:160},L,a,s),dilim=(q,p,x,r)=>kesSek(x||180,85,r||140,r||140,p,q,"daire",0);
const ogr=(g,n,ad,k)=>Array.from({length:g},(_,i)=>{const X=180+(i-(g-1)/2)*Math.min(84,330/g),W=Math.min(80,326/g);return`<rect x="${X-W/2}" y="${38}" width="${W}" height="94" rx="12" ${st("#fff",1.8)}/>`+yigin(ad,n,X-(n>1?(Math.min(n,2)-1)*W*.21:0),n>4?56:n>2?68:85,2,Math.min(30,W*.42),k||0)}).join("");
const buda=n=>n+"'"+({1:"er",2:"şer",3:"er",4:"er",5:"er",6:"şar",7:"şer",8:"er",9:"ar",10:"ar"})[n],GA=["pazartesi","salı","çarşamba","perşembe","cuma","cumartesi","pazar"],AYA=["ocak","şubat","mart","nisan","mayıs","haziran","temmuz","ağustos","eylül","ekim","kasım","aralık"];
P3.r={
1:[R=>{const a=R(11,18),b=R(3,7);return S(`${a} − ${b} = ?`,a-b,[1,-1],"Geriye doğru birer say.",0,20)},
 R=>{const a=R(6,9),b=R(4,8);return S(`${a} + ${b} = ?`,a+b,[1,-1],"Önce 10'a tamamla, kalanı ekle.",0,20)},
 R=>{const a=R(3,9);return S(`${a} + ? = 10`,10-a,[1,-1],"10 parmağını düşün.",0,10)},
 R=>{const a=R(1,2)*5;return S(`Beşer say: ${a===5?"5, 10, 15":"0, 5, 10"}, ?`,a===5?20:15,[-1,-4],"Her adımda 5 ekle.",0,20)},
 R=>{const a=R(7,9),b=R(2,5);return S(`${a}, ${ek(b,"den")} kaç fazla?`,a-b,[1,a],"Büyükten küçüğü çıkar.",0,20)},
 R=>{const b=R(3,9);return S(`1 onluk ${b} birlik hangi sayıdır?`,10+b,[-9,1],"10'un üstüne birlikleri say.",0,20)},
 R=>{const n=R(7,18);return S(`${ek(n-1,"den")} büyük, ${ek(n+1,"den")} küçük sayı hangisi?`,n,[-1,1],"İki sayının arasına bak.",0,20)},
 R=>{const a=R(5,9);return S(`${a} − ${a} = ?`,0,[a,1],"Hepsi giderse geriye ne kalır?",0,20)},
 R=>{const a=R(3,6),b=R(3,6),c=R(2,a+1);return S(`${a} + ${b} = ${c} + ?`,a+b-c,[1,-1],"Önce sol yanı topla.",0,20)},
 R=>{const L=kar(R,[8,11,14,17,19,6]).slice(0,3),m=Math.max(...L);return T("Hangi sayı en büyük?",m,L.filter(x=>x!==m),"Onluğu olan sayıya önce bak.")}],
2:[R=>{const L=kar(R,[5,10,20,50]).slice(0,3),t=L.reduce((a,b)=>a+b);return S(`${L.join(" TL + ")} TL kaç lira?`,t,[5,-5],"Büyük paradan başla.",0,100)},
 R=>{const n=R(2,4);return S(`${n} hafta kaç gündür?`,n*7,[-7,n],"Bir hafta 7 gün. Yedişer say.",0,100)},
 R=>{const n=R(3,10);return S(`${ek(2*n,"gen")} yarısı kaçtır?`,n,[1,-1],"İki eşit gruba ayır.",0,20)},
 R=>{const n=R(2,8);return S(`${2*n} yarım kaç bütün eder?`,n,[n,1],"İki yarım bir bütün.",0,20)},
 R=>{const n=sec(R,[20,50,100]);return S(`${n} TL kaç tane 10 TL eder?`,n/10,[1,-1],"Onar onar say.",0,20)},
 R=>{const h=R(1,10);return T(`Saat ${yk(h,0)}. Yarım saat sonra saat kaç olur?`,yk(h,30),[yk(h+1,0),yk(h+1,30)],"Yarım saat 30 dakikadır.")},
 R=>{const h=R(1,8),k=R(2,3);return T(`Saat ${yk(h,0)}. ${k} saat sonra saat kaç olur?`,yk(h+k,0),[yk(h+k+1,0),yk(h,30)],`${ek(h,"den")} sonra ${k} sayı say.`)},
 R=>{const d=R(1,6),h=R(1,2);return S(`${h} hafta ${d} gün kaç gündür?`,7*h+d,[-d,1],"Haftaları güne çevir, günleri ekle.",0,100)},
 R=>{const n=R(1,3);return S(`100 kuruşa kaç tane ${n===1?10:n===2?25:50} kuruş gerekir?`,n===1?10:n===2?4:2,[1,3],"100 olana kadar say.",0,20)},
 R=>{const a=R(3,9)*10-5,b=100-a;return S(`${a} TL + ? TL = 100 TL`,b,[10,-10],"100'e kadar tamamla.",0,100)}],
3:[R=>{const a=R(6,9),b=R(6,9);return S(`${a*b} ÷ ${a} = ?`,b,[1,-1],`${a} kere kaç ${a*b} eder?`,0,99)},
 R=>{const a=R(13,24),b=R(3,5);return S(`${a} × ${b} = ?`,a*b,[-b*10,b],"Onluğu ve birliği ayrı çarp, topla.",0,1000)},
 R=>{const b=R(4,8),a=R(3,9),k=R(1,b-1);return S(`${a*b+k} ÷ ${b} işleminde kalan kaç?`,k,[1,2],`${ek(b,"gen")} katlarından en yakınını bul.`,0,99)},
 R=>{const a=R(11,60);return S(`${a*10} ÷ 10 = ?`,a,[a*9,1],"10'a bölünce sondaki bir sıfır gider.",0,1000)},
 R=>{const a=R(4,8),b=sec(R,[2,4,6]);return S(`${a} × ${b} = ${2*a} × ?`,b/2,[1,2],"Bir çarpan 2 katına çıkınca öteki yarıya iner.",0,99)},
 R=>{const a=R(3,6),k=R(4,9);return S(`${ek(a,"gen")} ${k} katı kaçtır?`,a*k,[a,-k],`${k} tane ${a} topla.`,0,1000)},
 R=>{const a=R(3,9);return S(`${a} × 2 × 5 = ?`,a*10,[a*-3,a],"Önce 2 ile 5'i çarp.",0,1000)},
 R=>{const b=R(3,4),t=R(1,2),o=R(1,Math.floor(9/b));const n=b*(10*o+t);return S(`${n} ÷ ${b} = ?`,10*o+t,[10,1],"Önce onlukları, sonra birlikleri böl.",0,1000)},
 R=>{const a=R(3,8),b=sec(R,[28,29,31,32]);return S(`${a} × ${b} yaklaşık kaçtır?`,a*30,[a*10,-a*10],`${ek(b,"gen")} en yakın onluğu 30.`,0,1000)},
 R=>{const a=R(5,9),b=R(3,6);return S(`${b} tane ${ek(a,"gen")} toplamı kaçtır?`,a*b,[a,-b],`${b} × ${a} işlemini yap.`,0,1000)}],
4:[R=>{const h=R(1,3),d=R(1,11)*5;return S(`${h} saat ${d} dakika kaç dakikadır?`,h*60+d,[h*40,-10],"Bir saat 60 dakikadır.")},
 R=>{const t=R(13,35)*5;return t%60?T(`${t} dakika ne kadardır?`,sd(t),[sd(t+20===120?t+25:t+20),sd(t-10===60?t-5:t-10)],"60'ları ayır, kalanı yaz."):T(`${t} dakika kaç saattir?`,t/60+" saat",[t/60+1+" saat",t/60+2+" saat"],"60'ar say.")},
 R=>{const h=R(2,6),d=R(1,6);return S(`${h} hafta ${d} gün kaç gündür?`,7*h+d,[7,-d],"7 ile çarp, günleri ekle.")},
 R=>{const h=R(2,5);return S(`${h} gün kaç saattir?`,24*h,[-24,10],"Bir gün 24 saat.")},
 R=>{const m=R(1,4),s=R(1,11)*5;return S(`${m} dakika ${s} saniye kaç saniyedir?`,60*m+s,[m*40,-s],"Bir dakika 60 saniye.")},
 R=>{const a=R(8,14)*60+R(1,11)*5,s=R(5,11)*5;return T(`Saat ${ek2(saatle(a),"den")} ${s} dakika sonra saat kaç olur?`,saatle(a+s),[saatle(a+s+10),saatle(a+s-15)],"Önce tam saate kadar, sonra kalanı ekle.")},
 R=>{const a=R(9,15)*60+R(1,11)*5,s=R(4,11)*5;return T(`Bir iş ${saatle(a)} saatinde bitti, ${s} dakika sürdü. Ne zaman başladı?`,saatle(a-s),[saatle(a-s+10),saatle(a+s)],"Bitişten geriye git.")},
 R=>{const p=sec(R,[[4,1],[4,3],[6,1],[3,2],[5,2],[10,3]]);return S(`1 saatin ${p[1]}/${p[0]} kadarı kaç dakikadır?`,60/p[0]*p[1],[60/p[0],-5],`60'ı ${ek(p[0],"e")} böl, ${p[1]} ile çarp.`)},
 R=>{const g=R(1,28),m=R(1,12),z=n=>String(n).padStart(2,"0"),q=m===12?11:m+1;return T(`${g} ${AYA[m-1].replace(/^i/,"İ").replace(/^./,c=>c.toLocaleUpperCase("tr"))} 2027 sayıyla nasıl yazılır?`,`${z(g)}.${z(m)}.2027`,[`${z(g)}.${z(q)}.2027`,`${z(g===28?27:g+1)}.${z(m)}.2027`],"Önce gün, sonra ayın sırası, en son yıl.")},
 R=>{const y=2024+4*R(0,3);return T("Hangi yıl artık yıldır?",y,[y+1,y+2],"Son iki basamağı 4'e böl. Kalansızsa artık yıl.")}]};
P3.g={
1:[R=>{const a=R(5,9),b=R(2,a-2);return S("Üstte kaç kuzu fazla?",a-b,[1,-1],"Eşi olmayan kuzuları say.",[a,b].map((n,j)=>yigin("kuzu",n,34,48+j*72,10,34,0)).join(""),20)},
 R=>{const n=R(2,9);return S("Koli dolsun diye kaç yumurta gerekir?",10-n,[1,-1],"Boş yerleri say.",Array.from({length:10},(_,i)=>kut(76+(i%5)*52,58+Math.floor(i/5)*52,52,52,{r:0})+(i<n?DN("yumurtab",76+(i%5)*52,58+Math.floor(i/5)*52,40,0):"")).join(""),10)},
 R=>{const n=R(6,18);return S("Çetelede kaç var?",n,[1,-1],"Demetleri beşer, kalanı birer say.",ct(n),20)},
 R=>{const a=R(4,8),b=R(3,6);return S("Hepsi kaç civciv?",a+b,[1,-1],"Soldakileri say, sağdakilerle devam et.",yigin("civciv",a,40,50,4,36,0)+cz(190,24,190,146,{k:2})+yigin("civciv",b,222,50,4,36,0),20)},
 R=>{const n=R(3,8);return S("Kurdele kaç ataç boyunda?",n,[1,-1],"Ataçları uç uca say.",`<rect x="30" y="44" width="${n*36}" height="28" rx="4" ${st("#ff9e7a",2)}/>`+Array.from({length:n},(_,i)=>`<rect x="${32+i*36}" y="96" width="32" height="18" rx="9" ${st("#cfe8f7",2)}/>`).join(""),20)},
 R=>{const n=R(1,9);return S("Bir çubuk 10 küp. Hangi sayı?",10+n,[1,-9],"Çubuk 10, küpleri üstüne say.",Array.from({length:10},(_,i)=>kut(90,22+i*14,14,14,{r:0,k:1.3,f:"#8fd0f0"})).join("")+Array.from({length:n},(_,i)=>kut(160+(i%3)*34,50+Math.floor(i/3)*34,22,22,{r:3,k:1.6,f:"#ffc35c"})).join(""),20)},
 R=>{const n=R(6,9),k=R(2,n-1),d=n+1-k;return S("Tavşan sırada baştan kaçıncı?",k,[d===k?2:d-k,1],"Baştan birer say.",Array.from({length:n},(_,i)=>i===k-1?DN("tavsan",34+i*36,85,36,0):kut(34+i*36,85,28,34,{f:"#eef8fd",k:1.6})).join("")+Y("baş",34,130,15),20)},
 R=>{const a=R(1,2),L=kar(R,[["üçgen",`<path d="M180 25L250 140H110Z" ${st("#ff9e7a",2.4)}/>`,"Üç köşesi var."],["kare",`<rect x="125" y="30" width="110" height="110" ${st("#a5dba0",2.4)}/>`,"Dört kenarı da eşit."],["daire",`<circle cx="180" cy="85" r="60" ${st("#8fd0f0",2.4)}/>`,"Köşesi yok."],["dikdörtgen",`<rect x="90" y="50" width="180" height="76" ${st("#ffc35c",2.4)}/>`,"İki kenarı uzun, iki kenarı kısa."]]);return T("Bu şeklin adı ne?",L[0][0],[L[1][0],L[2][0]],L[0][2],L[0][1])},
 R=>{const a=R(3,6),b=R(2,4);return S("Kuzu ileri zıplıyor. Hangi sayıya varır?",a+b,[1,-1],"Yayları takip et.",sayiD(0,12,1,"kuzu",i=>i<=a,a)+Array.from({length:b},(_,i)=>`<path d="M${30+(a+i)*25} 88Q${42.5+(a+i)*25} 62 ${55+(a+i)*25} 88" fill="none" stroke="#e0651f" stroke-width="3"/>`).join(""),20)},
 R=>{const n=R(3,7);return S("Her tavuğun 2 ayağı var. Hepsi kaç ayak?",2*n,[2,-n],"İkişer say.",yigin("tavuk",n,180-(Math.min(n,4)-1)*36,n>4?50:85,4,72,0).replace(/scale\(([\d.]+)\)/g,(m,k)=>`scale(${Math.min(+k,1.35)})`),20)}],
2:[R=>{const h=R(1,11),m=sec(R,[0,30]);return T("Saat kaç?",yk(h,m),[yk(h===11?10:h+1,m),yk(h,m?0:30)],"Kısa kol saati, uzun kol dakikayı gösterir.",saat(180,85,78,h,m))},
 R=>{const L=kar(R,[50,20,10,10,5]).slice(0,3).sort((a,b)=>b-a),t=L.reduce((a,b)=>a+b);return S("Kaç lira var?",t,[5,-10],"Büyük paradan başlayıp ekle.",pp(L),100)},
 R=>{const g=R(1,20);return S("Boyalı günden 1 hafta sonra ayın kaçı olur?",g+7,[1,-1],"Bir alt satıra in.",tk3([g]),31)},
 R=>{const g=R(1,28);return T("Boyalı gün haftanın hangi günü?",GA[(g-1)%7],[GA[g%7],GA[(g+4)%7]],"Sütunun başındaki güne bak.",tk3([g]))},
 R=>{const q=sec(R,[2,4]);return T("Boyalı parça bütünün ne kadarı?",q===2?"yarım":"çeyrek",[q===2?"çeyrek":"yarım","bütün"],"Bütün kaç eş parçaya ayrılmış?",dilim(q,1))},
 R=>{const n=R(2,4);return S("Bu yarımlar kaç bütün eder?",n,[n,1],"İki yarımı yan yana getir.",F.butun(0,2*n)(180,85,330,90),20)},
 R=>{const n=R(3,8);return S("Marulların yarısı kaç marul?",n,[n,1],"İki satır eşit. Birini say.",[0,1].map(j=>yigin("marul",n,180-(n-1)*19,58+j*54,n,38,0)).join(""),20)},
 R=>{const n=R(8,19);return S("Çetelede kaç var?",n,[1,-5],"Demetleri beşer say.",ct(n),100)},
 R=>{const h=R(1,10);return T("Yarım saat sonra saat kaç olur?",yk(h,30),[yk(h+1,0),yk(h+1,30)],"Uzun kol yarım tur döner.",saat(180,85,78,h,0))},
 R=>{const n=R(2,4);return S("Toplam kaç kuruş?",n*25,[-25,-5],"25, 50, 75 diye say.",pp(Array(n).fill("25")),100)}],
3:[R=>{const r=R(3,4),c=R(6,8);return S("Kaç balya var?",r*c,[c,-r],"Bir sırayı say, sıra sayısıyla çarp.",ort("balya",r,c,38,0),1000)},
 R=>{const g=R(3,4),n=R(3,6);return S("Kümeslerde hepsi kaç tavuk var?",g*n,[n,-g],"Bir kümesi say, küme sayısıyla çarp.",ogr(g,n,"tavuk"),1000)},
 R=>{const k=sec(R,[3,4]),n=k*R(3,4)+R(1,k-1);return S(`Yumurtalar ${k}'erli gruplanıyor. Kaç yumurta artar?`,n%k,[1,2],`${k} yumurtalık gruplar yap, kalanı say.`,yigin("yumurtab",n,60,46,8,34,0),99)},
 R=>{const n=R(3,8);return S("Her kasada 10 elma var. Hepsi kaç elma?",10*n,[-9*n,10],"Kasaları onar say.",yigin("kasa",n,180-(Math.min(n,4)-1)*36,n>4?56:85,4,72,0).replace(/scale\(([\d.]+)\)/g,(m,k)=>`scale(${Math.min(+k,1.1)})`),1000)},
 R=>{const n=R(4,7),u=R(6,9);return S(`Her çit parçası ${u} metre. Çit kaç metre?`,n*u,[u,-u],"Direkleri değil, parçaları say.",[62,102].map(y=>`<rect x="24" y="${y}" width="312" height="12" ${st("#f1dcae",1.6)}/>`).join("")+Array.from({length:n+1},(_,i)=>`<rect x="${17+i*312/n}" y="44" width="14" height="86" rx="3" ${st("#e3b27a",1.8)}/>`).join(""),1000)},
 R=>{const a=R(3,5),x=R(2,4);return S("Mavi kareler 10 sütun. Hepsi kaç kare?",a*(10+x),[-a*x,a],"Maviyi ve sarıyı ayrı çarp, topla.",Array.from({length:a*(10+x)},(_,i)=>{const C=10+x,X=180+(i%C-(C-1)/2)*22,V=85+(Math.floor(i/C)-(a-1)/2)*22;return`<rect x="${X-11}" y="${V-11}" width="22" height="22" ${st(i%C<10?"#cfe8f7":"#ffd98a",1.3)}/>`}).join(""),1000)},
 R=>{const a=R(3,6),b=R(4,8);return S("Terazi dengede. Sağdaki her kutu kaç?",b,[1,-1],"Sol yanı sağdaki kutu sayısına böl.",cz(60,110,300,110,{k:6})+`<path d="M180 112l-22 40h44Z" ${st("#e3b27a")}/>`+kut(112,82,84,48,{f:"#fff1d6"})+Y(a*b,112,82,24)+Array.from({length:a},(_,i)=>kut(208+(i%3)*36,92-Math.floor(i/3)*34,34,32,{f:"#cfe8f7"})+Y("?",208+(i%3)*36,92-Math.floor(i/3)*34,18)).join(""),99)},
 R=>{const g=R(1,10);return S("Boyalı günden 3 hafta sonra ayın kaçı olur?",g+21,[-7,1],"Üç satır aşağı in.",tk3([g]),31)},
 R=>{const k=R(2,4),t=R(2,4);return S("Kuzu ve tavukların kaç ayağı var?",4*k+2*t,[2,-2],"Kuzuları dörder, tavukları ikişer say.",Array.from({length:k},(_,i)=>DN("kuzu",180+(i-(k-1)/2)*66,46,54,0)).join("")+Array.from({length:t},(_,i)=>DN("tavuk",180+(i-(t-1)/2)*60,122,48,0)).join(""),1000)},
 R=>{const u=R(3,4),n=u*R(3,4)+R(1,u-1);return S(`Kurdele ${u}'er karelik kesiliyor. Kaç tam parça çıkar?`,Math.floor(n/u),[1,-1],`${u} karede bir çizgi düşün.`,Array.from({length:n},(_,i)=>`<rect x="${180-n*10+i*20}" y="65" width="20" height="40" ${st("#cbb8f5",1.6)}/>`).join(""),99)}],
4:[R=>{const L=kar(R,[10,20,30,40,50]).slice(0,4),A=["koyun","inek","keçi","at"],k=R(0,3);return S(`Grafikte kaç ${A[k]} var?`,L[k],[10,-10],"Sütunun ucundan yana, sayıya git.",sut(A.map((a,i)=>[a,L[i]]),10,50))},
 R=>{const L=kar(R,[5,10,15,20,25,30]).slice(0,3),A=["elma","armut","ayva"],m=Math.max(...L),n=Math.min(...L);return S("En çok ile en az arasındaki fark kaç?",m-n,[5,-5],"İki sütunun ucunu oku, çıkar.",sut(A.map((a,i)=>[a,L[i]]),5,30))},
 R=>{const n=R(12,24);return S("Çetelede kaç var?",n,[1,-5],"Demetleri beşer say.",ct(n))},
 R=>{const n=R(2,5),h=R(0,1),k=sec(R,[10,20]);return S(`Bir daire ${k} çiçek. Hepsi kaç çiçek?`,n*k+h*k/2,[k/2,-k],"Yarım daire yarısı kadardır.",F.butun(n,h)(180,85,330,80))},
 R=>{const h=R(1,10),m=R(1,11)*5;return T("Saat kaç?",yk(h,m),[yk(h===10?9:h+1,m),yk(h,m===30?35:60-m)],"Kısa kol saati, uzun kol dakikayı gösterir.",saat(180,85,78,h,m))},
 R=>{const p=sec(R,[[4,1],[4,3],[6,1],[3,1],[3,2],[6,5]]);return S("Bütün daire 60 dakika. Boyalı kısım kaç dakika?",60/p[0]*p[1],[5,-5],"Bir parçanın kaç dakika olduğunu bul.",dilim(p[0],p[1]))},
 R=>{const a=R(1,4)*5,b=R(1,4)*5,c=R(1,4)*5,d=b+5*R(1,2);return S("Salı günü iki kümes kaç yumurta verdi?",c+d,[5,-5],"Salının iki sütununu topla.",sut([["Pazartesi",[a,b]],["Salı",[c,d]]],5,30))},
 R=>{const g=R(4,20),n=R(5,9);return S(`Boyalı günden ${n} gün sonra ayın kaçı olur?`,g+n,[1,-1],"Bir hafta için bir satır in, kalanı say.",tk3([g]))},
 R=>{const a=R(2,3),b=R(2,3);return S("Ağaç şemasında kaç farklı kıyafet var?",a*b,[1,a+b===a*b?2:a+b-a*b],"En alttaki dalları say.",KAGIT2.Z.agac({x:8,y:4,w:344,h:162},"kazak ve şapka",Array.from({length:a},(_,i)=>["kazak "+(i+1),Array.from({length:b},(_,j)=>String(j+1))])))},
 R=>{const L=kar(R,[3,4,5,6,7,8]).slice(0,3),t=sec(R,[24,26,28,30]),x=t-L[0]-L[1]-L[2];return S("Sıklık tablosunda boş kutu kaç?",x,[1,-1],"Toplamdan bilinenleri çıkar.",[["futbol",L[0]],["yüzme",L[1]],["koşu",L[2]],["satranç","?"],["toplam",t]].map(([a,b],i)=>kut(130,18+i*33,140,33,{r:0,f:i===4?"#e9e3fb":"#fff",k:1.6})+kut(240,18+i*33,80,33,{r:0,f:i===4?"#e9e3fb":"#fff",k:1.6})+Y(a,130,18+i*33,16)+Y(b,240,18+i*33,17)).join(""))}]};
P3.y={
1:[R=>{const a=R(9,16),b=R(3,6);return S(`Ağılda ${a} kuzu vardı. ${b} kuzu çıktı. Kaç kuzu kaldı?`,a-b,[1,b],"Çıkan kuzuları geriye say.",0,20)},
 R=>{const a=R(6,9),b=R(3,6);return S(`Kümeste ${a} civciv vardı. ${b} civciv daha geldi. Kaç civciv oldu?`,a+b,[1,-1],"Geldi: ekle.",0,20)},
 R=>{const a=R(8,12),b=R(3,6);return S(`Ada'nın ${a}, Can'ın ${b} lokumu var. Ada'nın kaç fazla?`,a-b,[1,b],"Fark soruluyor: çıkar.",0,20)},
 R=>{const a=2*R(4,7),b=2*R(1,2);return S(`Bir tabakta ${a}, ötekinde ${a-2*b} düğme var. Kaç düğme taşınınca eşit olur?`,b,[b,1],"Birer birer taşı, her seferinde karşılaştır.",0,20)},
 R=>{const a=R(3,7);return S(`${a} çocuk var. Her çocuğun 2 eli var. Kaç el var?`,2*a,[-a,2],"İkişer say.",0,20)},
 R=>{const a=R(5,8),b=R(3,5),c=R(2,4);return S(`Kümeste ${a} tavuk vardı. ${b} girdi, ${c} çıktı. Şimdi kaç tavuk var?`,a+b-c,[c,1],"Önce ekle, sonra çıkar.",0,20)},
 R=>{const t=R(12,18),a=R(7,10);return S(`Kutuda ve cepte ${t} düğme var. Kutuda ${a} düğme var. Cepte kaç?`,t-a,[1,-1],`${ek(a,"den")} ${ek(t,"e")} kadar say.`,0,20)},
 R=>{const g=R(3,12),n=R(2,5);return S(`Bugün ayın ${g}. günü. ${n} gün sonra ayın kaçı olur?`,g+n,[-1,1],"Yarından başlayıp say.",0,20)},
 R=>{const n=R(3,6),m=R(2,5);return S(`Kuyrukta Ela'nın önünde ${n}, arkasında ${m} çocuk var. Kuyrukta kaç çocuk var?`,n+m+1,[-1,1],"Ela'yı da saymayı unutma.",0,20)},
 R=>{const n=R(2,5);return S(`${2*n} yumurta 2 sepete eşit kondu. Bir sepette kaç yumurta var?`,n,[1,n],"Birer birer dağıt.",0,20)}],
2:[R=>{const a=R(3,6)*5,b=R(2,5)*5;return S(`Defter ${a}, kalem ${b} lira. İkisi kaç lira?`,a+b,[5,-5],"İki fiyatı topla.",0,100)},
 R=>{const a=R(3,8)*5+R(1,4);return S(`Kitap ${a} lira. 50 lira veren kaç lira para üstü alır?`,50-a,[1,10],`${ek(a,"den")} 50'ye kadar say.`,0,100)},
 R=>{const h=R(8,10),k=R(2,3);return T(`Gezi ${ek2(yk(h,0))} başladı, ${k} saat sürdü. Ne zaman bitti?`,yk(h+k,0),[yk(h+k-1,0),yk(h+k,30)],"Başlangıca süreyi ekle.")},
 R=>{const g=R(2,14);return S(`Kamp ${g} Mart'ta başladı, 2 hafta sürdü. Ayın kaçında bitti?`,g+14,[-7,1],"2 hafta 14 gündür.",0,31)},
 R=>{const n=R(3,9);return S(`Her çocuğa yarım ekmek verildi. ${2*n} çocuğa kaç ekmek gerekir?`,n,[n,1],"Bir ekmek iki çocuğa yeter.",0,20)},
 R=>{const L=kar(R,[["Diş fırçalamak","2 dakika",["2 saat","2 gün"]],["Bir gece uyumak","9 saat",["9 dakika","9 gün"]],["Okul gezisi","1 gün",["1 dakika","1 ay"]],["Bir ders","40 dakika",["40 saat","40 gün"]]])[0];return T(`${L[0]} yaklaşık ne kadar sürer?`,L[1],L[2],"Gün içinde ne kadar vakit aldığını düşün.")},
 R=>{const h=R(1,3)*2,m=R(6,10);return S(`Sepette ${2*m} havuç vardı. Yarısını tavşan yedi. Kaç havuç kaldı?`,m,[1,m],"Yarısı gitti, yarısı kaldı.",0,20)},
 R=>{const a=R(6,8),e=R(1,2);return T(`Ali ${ek2(yk(a,30))}, Ece ${ek2(yk(a+e,0))}, Mert ${ek2(yk(a,0))} uyandı. En önce kim uyandı?`,"Mert",["Ali","Ece"],"En küçük saati bul.")},
 R=>{const n=R(3,6);return S(`Bir bilet 10 lira. ${n} bilet kaç lira?`,10*n,[10,-10],"Onar say.",0,100)},
 R=>{const n=R(2,4),a=R(1,3);return S(`Sincap her gün 1 elma yiyor. ${n} haftada kaç elma yer?`,7*n,[-7,n],"Her hafta 7 gün.",0,100)}],
3:[R=>{const b=R(4,8),a=R(5,9);return S(`${a*b} yumurta ${b} koliye eşit kondu. Bir koliye kaç yumurta kondu?`,a,[1,-1],"Eşit paylaşma: böl.",0,99)},
 R=>{const b=R(4,8),a=R(4,8),k=R(1,b-1);return S(`${a*b+k} yumurta ${b} yumurtalık kolilere kondu. Kaç yumurta arttı?`,k,[1,2],"Böl, kalana bak.",0,99)},
 R=>{const a=R(3,5),b=R(14,19),c=R(8,20);return S(`${a} inek ${ek(b,"e").replace(/'.*/,"")}'${({14:"er",15:"er",16:"şar",17:"şer",18:"er",19:"ar"})[b]} litre süt verdi. ${c} litresi satıldı. Kaç litre kaldı?`,a*b-c,[c,10],"Önce çarp, sonra çıkar.",0,1000)},
 R=>{const y=R(7,9),a=R(4,8),b=R(5,9);return S(`${y} yaşındaki Ela ${a} sepete ${buda(b)} elma koydu. Kaç elma koydu?`,a*b,[b,-a],"Yaş gerekmez. Sepetle elmayı çarp.",0,1000)},
 R=>{const a=R(7,9),k=R(4,5);return S(`Can ${a} yaşında. Dedesi onun ${2*k} katı yaşında. Dedesi kaç yaşında?`,a*2*k,[a,-a],"Kat: çarp.",0,1000)},
 R=>{const k=R(4,7),t=R(3,6);return S(`Avluda ${4*k+2*t} ayak var. ${k} kuzu var, kalanlar tavuk. Kaç tavuk var?`,t,[1,t],"Kuzuların ayağını çıkar, kalanı ikişer say.",0,99)},
 R=>{const n=R(6,9),f=R(4,8)*10;return S(`${n*8} kişi 8 kişilik minibüslere bindi. Kaç minibüs doldu?`,n,[1,-1],"Kişi sayısını 8'e böl.",0,99)},
 R=>{const n=R(5,12);return S(`Fidanlar ${10}'arlı kasalarda. ${n*10+40} fidanın 40'ı dikildi. Kaç kasa kaldı?`,n,[4,-1],"Önce dikilenleri çıkar, sonra 10'a böl.",0,1000)},
 R=>{const a=R(3,6),b=R(4,7),c=a*b;return S(`${a} masada ${buda(b)} çocuk oturuyor. Her çocuğa 2 lokum. Kaç lokum gerekir?`,2*c,[-c,2],"Çocukları bul, sonra 2 ile çarp.",0,1000)},
 R=>{const u=R(3,6),n=R(4,8),r=R(1,u-1);return S(`${u*n+r} metre kurdele ${u} metrelik parçalara kesildi. Kaç tam parça çıktı?`,n,[1,-1],"Kurdeleyi parçanın boyuna böl.",0,99)}],
4:[R=>{const a=R(4,9)*5,b=R(4,8)*5;return T(`Postacı önce ${a}, sonra ${b} dakika yürüdü. Hepsi ne kadar sürdü?`,sd(a+b),[sd(a+b+10),sd(a+b-5)],"Topla, 60'ı geçerse saati ayır.")},
 R=>{const h=R(13,17),m=R(6,11)*5,s=R(3,7)*5,t=h*60+m;return T(`Film ${ek2(saatle(t))} başladı, 1 saat ${s} dakika sürdü. Ne zaman bitti?`,saatle(t+60+s),[saatle(t+s),saatle(t+70+s)],"Önce 1 saat, sonra dakikaları ekle.")},
 R=>{const h=R(21,23),m=R(0,5)*10,s=R(5,7);const t=(24-h)*60-m+s*60;return T(`Kamyon ${ek2(yk(h,m))} çıktı, ${ek2(yk(s,0))} vardı. Yol ne kadar sürdü?`,sd(t),[sd(t+60),sd(t-30)],"Önce gece yarısına kadar, sonra sabaha kadar.")},
 R=>{const g=R(17,28),n=R(1,9);return S(`Tohum ${g} Mart'ta ekildi, ${n} Nisan'da çıktı. Kaç gün geçti?`,31-g+n,[1,-1],"Mart 31 gün. Mart'ı bitir, nisanı ekle.")},
 R=>{const a=R(3,5),b=R(2,4),c=R(1,4)*50,k=R(20,40)*10;return S(`${a*b} çocuk 40'ar lira verdi. Otobüse ${a*b*40-c} lira ödendi. Kaç lira arttı?`,c,[50,10],"Önce toplanan parayı bul.")},
 R=>{const a=R(3,6),b=R(3,6);return S(`${a+b} hayvanın ${a} tanesi koyun, kalanı kaz. Hepsinin kaç ayağı var?`,4*a+2*b,[2*b,-2],"Koyunları 4, kazları 2 ile çarp.")},
 R=>{const a=R(3,5),b=R(4,7),z=sec(R,[3,4]);return S(`Ali ${a} günde bir, Ece ${2*a} günde bir nöbetçi. Bugün birlikteler. Kaç gün sonra yine birlikte olurlar?`,2*a,[-a,1],"İkisinin de günlerini say, ilk ortağı bul.")},
 R=>{const m=R(1,2),s=R(1,5)*10,f=R(1,3)*5;return S(`Ela ${m} dakika ${s} saniyede, Mert ${60*m+s-f} saniyede bitirdi. Mert kaç saniye önce bitirdi?`,f,[5,10],"Ela'nın süresini saniyeye çevir.")},
 R=>{const a=R(2,4),b=R(2,3),c=2;return S(`${a} çorba, ${b} yemek, 2 tatlı var. Birer tane seçilirse kaç farklı menü olur?`,a*b*c,[a+b+c===a*b*c?1:a+b+c-a*b*c,2],"Seçenek sayılarını çarp.")},
 R=>{const t=R(24,30),a=R(8,11),b=R(5,7);return S(`${t} öğrencinin ${a} tanesi futbolu, ${b} tanesi yüzmeyi, kalanı koşuyu seçti. Koşuyu kaç kişi seçti?`,t-a-b,[1,b],"İki sayıyı topla, hepsinden çıkar.")}]};
P3.b={
1:[R=>{const a=[["kırmızı","#f06a62"],["mavi","#5fa8f5"],["sarı","#ffc83d"]],A=kar(R,a),L=[A[0],A[1],A[1]],k=R(5,7);return T("Boncuklar hep aynı tekrar ediyor. Sıradaki hangi renk?",L[k%3][0],a.map(q=>q[0]).filter(q=>q!==L[k%3][0]),"Tekrar eden parçayı baştan söyle.",cz(6,85,354,85,{k:2})+Array.from({length:k+1},(_,i)=>i===k?kut(26+i*44,85,38,38,{d:"4 4"}):`<circle cx="${26+i*44}" cy="85" r="18" ${st(L[i%3][1],2)}/>`).join(""))},
 R=>{const k=R(1,2),w=[5,10,15,20];w[k]+=k===1?1:-1;return T(`Beşer sayılıyor: ${w.join(", ")}. Hangi sayı yanlış?`,w[k],w.filter((_,i)=>i!==k).slice(0,2),"Her sayı bir öncekinden 5 fazla olmalı.")},
 R=>{const n=R(5,15);return S(`${ek(n-1,"den")} 1 fazla, ${ek(n+1,"den")} 1 az. Hangi sayı?`,n,[1,-1],"İki sayının tam ortasına bak.",0,20)},
 R=>{const A=kar(R,["ayı","top","araba"]);return T(`${A[0].replace(/^a/,"A").replace(/^t/,"T")} en solda. ${A[1].replace(/^a/,"A").replace(/^t/,"T")} en sağda. Ortada ne var?`,A[2],[A[0],A[1]],"Üç yer çiz, ikisini doldur.")},
 R=>{const a=R(6,9),d=R(1,2);return T(`${a} + ${10-a} ile hangisi eşit?`,`${a-d} + ${10-a+d}`,[`${a-d} + ${10-a}`,`${a} + ${11-a}`],"İki yanın toplamı aynı olmalı.")},
 R=>{const s=R(8,14),d=R(2,4);return S(`Traktör ${d} adım geri gitti, ${s-d} sayısına geldi. Hangi sayıdaydı?`,s,[-2*d,1],"Geri gidişi geri al: ileri say.",0,20)},
 R=>{const L=kar(R,[["8 + 5 = 12",0],["9 + 2 = 11",1],["6 + 6 = 12",1]]);return T("Hangi işlem yanlış?",L.find(q=>!q[1])[0],L.filter(q=>q[1]).map(q=>q[0]),"Üçünü de yeniden topla.")},
 R=>{const h=R(1,5)*2;return T(`Evler ${h}, ${h+2}, ${h+4} diye gidiyor. Sıradaki ev kaç numara?`,h+6,[h+5,h+7],"Numaralar ikişer artıyor.")},
 R=>{const A=kar(R,ISIM.slice(0,3));return T(`Kuyrukta ${A[0]} önde. ${A[1]} en arkada. ${A[2]} nerede?`,"ortada",["en önde","en arkada"],"Üç kişiyi sıraya diz.")},
 R=>{const a=R(3,7);return S(`İki tabakta eşit düğme var. Hepsi ${2*a}. Bir tabakta kaç düğme var?`,a,[1,a],"Aynı iki sayı birlikte hepsini yapmalı.",0,20)}],
2:[R=>{const m=R(0,11);return T(`${AYA[m].replace(/^i/,"İ").replace(/^./,c=>c.toLocaleUpperCase("tr"))} ayından sonra hangi ay gelir?`,AYA[(m+1)%12],[AYA[(m+2)%12],AYA[(m+11)%12]],"Ayları sırayla söyle.")},
 R=>{const g=R(0,6);return T(`Dün ${GA[g]} ise yarın hangi gün?`,GA[(g+2)%7],[GA[(g+1)%7],GA[(g+3)%7]],"Önce bugünü bul.")},
 R=>{const g=R(0,6);return T(`Bugün ${GA[g]}. 7 gün sonra hangi gün olur?`,GA[g],[GA[(g+1)%7],GA[(g+6)%7]],"7 gün bir haftadır.")},
 R=>{const L=[["kış",["aralık","ocak","şubat"]],["ilkbahar",["mart","nisan","mayıs"]],["yaz",["haziran","temmuz","ağustos"]],["sonbahar",["eylül","ekim","kasım"]]],k=R(0,3);return T(`Hangi ay ${L[k][0]} mevsimindedir?`,L[k][1][R(0,2)],[L[(k+1)%4][1][R(0,2)],L[(k+2)%4][1][R(0,2)]],"Mevsimin üç ayını say.")},
 R=>{const h=R(1,5),L=[0,30,60,90].map(t=>yk(h+Math.floor(t/60),t%60)),k=R(1,2),w=L.slice();w[k]=k===1?yk(h,40):yk(h+1,20);return T(`Yarımşar saat ilerliyor: ${w.join(", ")}. Hangisi yanlış?`,w[k],[w[0],w[3]],"Her adımda 30 dakika geçmeli.")},
 R=>{const t=sec(R,[30,40,50]);return T(`${t} lira hangi paralarla tam ödenir?`,t===30?"20 + 10":t===40?"20 + 20":"20 + 20 + 10",[t===30?"20 + 5":"20 + 10",t===50?"20 + 20 + 5":"50 + 10"],"Paraları tek tek topla.")},
 R=>{const n=R(2,5);return S(`${2*n+1} yarım elma var. İkişer birleşince kaç yarım artar?`,1,[1,-1],"Yarımları ikişer eşleştir.",0,20)},
 R=>{const n=R(4,9);return S(`Bir sayının yarısı ${n}. Bu sayı kaç?`,2*n,[-n,2],"Yarısını iki kez al.",0,100)},
 R=>{const L=kar(R,[["2 hafta = 14 gün",1],["1 yıl = 10 ay",0],["1 gün = 24 saat",1]]);return T("Hangisi yanlış?",L.find(q=>!q[1])[0],L.filter(q=>q[1]).map(q=>q[0]),"Ayları tek tek say.")},
 R=>{const A=kar(R,["Ali","Ece","Mert"]),h=R(1,3);return T(`${A[0]} ${ek2(yk(h+1,0))}, ${A[1]} ondan yarım saat önce geldi. ${A[2]} ${ek2(yk(h+2,0))} geldi. İlk kim geldi?`,A[1],[A[0],A[2]],"Üç saati yan yana yaz.")}],
3:[R=>{const a=R(5,9),b=R(3,8),c=[3,5,7][R(0,2)];return T("Hangi çarpımın sonucu tek sayıdır?",`${c} × 9`,[`${a} × 2`,`6 × ${b}`],"Çarpanlardan biri çiftse sonuç çift olur.")},
 R=>{const b=R(3,6),a=R(4,9),c=R(5,20);return S(`Bir sayıyı ${ek(b,"e")} böldüm, ${a} çıktı. Sayı kaçtı?`,a*b,[b,-a],"Tersine git: çarp.",0,1000)},
 R=>{const L=kar(R,[["6 × 8 = 48",1],["7 × 6 = 43",0],["9 × 5 = 45",1]]);return T("Hangi işlem yanlış?",L.find(q=>!q[1])[0],L.filter(q=>q[1]).map(q=>q[0]),"Üçünü de bölerek sağla.")},
 R=>{const a=R(2,4),k=R(2,3),t=k*(a+1);return S(`Traktör ${a} ileri, sola dön, 1 ileri komutlarını ${k} kez yaptı. Kaç kare gitti?`,t,[k,-1],"Dönüşte kare değişmez. Bir turu bul, çarp.",0,99)},
 R=>{const y=["yukarı","sağa","aşağı","sola"],d=R(0,3),s=R(0,1);return T(`Ok ${y[d]} bakıyor, ${s?"sağa":"sola"} döndü. Şimdi hangi yöne bakıyor?`,y[(d+(s?1:3))%4],[y[(d+(s?3:1))%4],y[(d+2)%4]],"Ayağa kalk, sen de dön.")},
 R=>{const a=R(3,5),b=a+1;return S(`${buda(a)} ve ${buda(b)} sayarken ikisinde de söylenen ilk sayı kaç?`,a*b,[-a,b],"İki saymayı alt alta yaz.",0,99)},
 R=>{const s=R(3,7),b=R(5,9),L=[0,1,2,3].map(i=>s*b+i*b),k=R(1,2),w=L.slice();w[k]+=2;return T(`Sayılar hep ${b} artıyor: ${w.join(", ")}. Hangi sayı yanlış?`,w[k],w.filter((_,i)=>i!==k&&i),`Her sayıya ${b} ekle.`)},
 R=>{const a=R(6,9),b=R(4,7);return T(`${a} × ${b} işlemine hangisi eşittir?`,`${b} × ${a}`,[`${a} + ${b}`,`${a+1} × ${b}`],"Çarpanlar yer değiştirince sonuç değişmez.")},
 R=>{const a=R(3,8),b=R(3,5),c=R(4,12);return S(`Sayıyı ${ek(b,"e")} böldüm, ${c} çıkardım, ${a} kaldı. Sayı kaçtı?`,(a+c)*b,[-b,b],"Sondan başa git: ekle, sonra çarp.",0,1000)},
 R=>{const b=R(4,7),a=R(4,8),n=a*b,y=[8,9,11,13,10].filter(x=>n%x);return T(`${n} yumurta eşit gruplanacak. Hangi grup sayısında yumurta artmaz?`,b,[y[0],y[1]],"Hangisine bölünce kalan 0?")}],
4:[R=>{const y=2024+4*R(1,5);return T(`${y-4} artık yıl. Ondan sonraki artık yıl hangisi?`,y,[y-2,y+1],"Artık yıl dört yılda bir gelir.")},
 R=>{const L=kar(R,[["90 dakika = 1 saat 30 dakika",1],["2 hafta = 15 gün",0],["120 saniye = 2 dakika",1]]);return T("Hangisi yanlış?",L.find(q=>!q[1])[0],L.filter(q=>q[1]).map(q=>q[0]),"Üçünü de küçük birime çevir.")},
 R=>{const g=R(0,6),n=R(8,12);return T(`Bugün ${GA[g]}. ${n} gün sonra hangi gün olur?`,GA[(g+n)%7],[GA[(g+n+1)%7],GA[(g+n+6)%7]],"7 günü at, kalanı say.")},
 R=>{const a=R(2,5)*20,L=kar(R,[[`${a} saniye`,a],[`${Math.floor(a/60)+1} dakika 30 saniye`,(Math.floor(a/60)+1)*60+30],["3 dakika",180]]);const m=L.slice().sort((p,q)=>p[1]-q[1]);return T("En kısa süre hangisi?",m[0][0],[m[1][0],m[2][0]],"Hepsini saniyeye çevir.")},
 R=>{const h=R(9,11),d=R(3,8)*5,e=d+R(1,3)*5;return T(`İki yemek ${ek2(yk(h,0))} hazır olacak. Çorba ${d}, pilav ${e} dakika pişiyor. Hangisi önce başlar?`,"pilav",["çorba","ikisi aynı anda"],"Uzun süren önce başlamalı.")},
 R=>{const g=R(2,5),k=R(3,5);return S(`Nöbet ${g} Mart'ta başladı, ${k} günde bir. 4. nöbet ayın kaçında?`,g+3*k,[k,-k],"İlk gün 1. nöbettir. Üç kez ekle.")},
 R=>{const a=R(3,6)*5;return T(`Grafikte eksen 5'er artıyor. ${a} sayısı kaçıncı çizgidedir?`,a/5+".",[a/5+1+".",a/5-1+"."],"5, 10, 15 diye çizgileri say.")},
 R=>{return T("Grafik kasaların kilosunu gösteriyor. Hangi soru grafikle cevaplanır?","En ağır kasa hangisi?",kar(R,["Kasalar kaç lira?","Kasaları kim taşıdı?","Kasalar ne renk?"]).slice(0,2),"Grafikte yalnız kilo yazar.")},
 R=>{const n=R(5,9),t=n*30;return S(`Kum saati 30 saniyede boşalıyor. ${Math.floor(t/60)+" dakika"+(t%60?" 30 saniye":"")} için kaç kez boşalır?`,n,[1,-1],"Süreyi saniyeye çevir, 30'a böl.")},
 R=>{const a=R(2,4),b=R(2,4);return S(`Kazak ile şapkadan ${a*b} kıyafet oldu. ${a} kazak var. Kaç şapka var?`,b,[1,-1],"Kıyafet sayısını kazak sayısına böl.")}]};
function ek2(t,h){const p=t.split("."),n=+p[1]||+p[0],q=n%10||n;return t+"'"+(({1:"de",2:"de",3:"te",4:"te",5:"te",6:"da",7:"de",8:"de",9:"da",10:"da",20:"de",30:"da",40:"ta",50:"de"})[q]||"da")+(h==="den"?"n":"")}
/*AY-BAS*/
/* NİSAN kalıpları: P4[tür][sınıf] = 10 kalıp (nehir, park, bahçe teması) */
const P4=P.nisan={r:{},g:{},y:{},b:{}};
const sekN=(ad,x,y,r)=>({"üçgen":`<path d="M${x} ${y-r}L${x+r} ${y+r*.8}H${x-r}Z" ${st("#ff9e7a",2.4)}/>`,"kare":`<rect x="${x-r*.9}" y="${y-r*.9}" width="${r*1.8}" height="${r*1.8}" ${st("#8fd0f0",2.4)}/>`,"dikdörtgen":`<rect x="${x-r*1.4}" y="${y-r*.7}" width="${r*2.8}" height="${r*1.4}" ${st("#ffc35c",2.4)}/>`,"daire":`<circle cx="${x}" cy="${y}" r="${r}" ${st("#a5dba0",2.4)}/>`,"beşgen":`<path d="M${[0,1,2,3,4].map(i=>(x+Math.sin(i*1.2566)*r).toFixed(1)+" "+(y-Math.cos(i*1.2566)*r).toFixed(1)).join("L")}Z" ${st("#cbb8f5",2.4)}/>`,"altıgen":`<path d="M${[0,1,2,3,4,5].map(i=>(x+Math.cos(i*1.0472)*r).toFixed(1)+" "+(y+Math.sin(i*1.0472)*r).toFixed(1)).join("L")}Z" ${st("#ffd98a",2.4)}/>`})[ad];
const cubN=n=>{const t=Math.floor(n/10),b=n%10;return Array.from({length:t*10},(_,i)=>kut(60+Math.floor(i/10)*24,22+(i%10)*14,14,14,{r:0,k:1.3,f:"#8fd0f0"})).join("")+Array.from({length:b},(_,i)=>kut(90+t*24+(i%3)*30,50+Math.floor(i/3)*32,20,20,{r:3,k:1.6,f:"#ffc35c"})).join("")};
const topN=(n,x,y,c,r,f)=>nok(n,x,y,c,r||11,f);
P4.r[1]=[R=>{const a=R(4,9),b=R(2,a-1);return S(`${a} + ${b} = ${b} + ?`,a,[1,-1],"Sayıların yeri değişti, toplam aynı.",0,20)},
 R=>{const a=R(5,9),b=R(3,7);return S(`${a} + ${b} = ?`,a+b,[1,-1],"Önce 10'a tamamla, kalanı ekle.",0,20)},
 R=>{const a=R(1,9);return S(`${a} ile hangi sayı 10 eder?`,10-a,[1,-1],"10 parmağını düşün.",0,10)},
 R=>{const a=R(4,9);return S(`${a} + ${a} = ?`,2*a,[1,-1],"Aynı sayıyı iki kez say.",0,20)},
 R=>{const a=R(11,18),b=R(3,6);return S(`${a} − ${b} = ?`,a-b,[1,-1],"Geriye doğru birer say.",0,20)},
 R=>{const a=R(4,9),b=R(3,9);return S(`${a} + ? = ${a+b}`,b,[1,-1],`${ek(a,"den")} ${ek(a+b,"e")} kadar say.`,0,20)},
 R=>{const n=R(12,19);return S(`${n} sayısında kaç birlik var?`,n%10,[-n%10+1,1],"Sağdaki rakama bak.",0,20)},
 R=>{const a=R(1,6)*2;return S(`İkişer say: ${a}, ${a+2}, ${a+4}, ?`,a+6,[-1,1],"Her adımda 2 ekle.",0,20)},
 R=>{const a=R(9,15),b=a-R(2,5);return S(`${a}, ${ek(b,"den")} kaç fazla?`,a-b,[1,-1],"Küçükten büyüğe say.",0,20)},
 R=>{const n=sec(R,[4,6,9,11,14,16,19]),h=Math.round(n/5)*5;return S(`${n}, hangi sayıya daha yakın?`,h,h===20?[-5,-10]:[5,h===5?10:-5],"Sayı doğrusunda adımları say.",0,20)}];
P4.g[1]=[R=>{const a=R(6,9),b=R(2,a-2);return S("Üstte kaç balık fazla?",a-b,[1,-1],"Eşi olmayan balıkları say.",[a,b].map((n,j)=>yigin("balik",n,34,48+j*72,10,34,j)).join(""),20)},
 R=>{const L=kar(R,["üçgen","kare","dikdörtgen","daire"]),I={"üçgen":"Üç köşesi var.",kare:"Dört kenarı da eşit.","dikdörtgen":"İki kenarı uzun, iki kenarı kısa.",daire:"Köşesi yok."};return T("Bu şeklin adı ne?",L[0],[L[1],L[2]],I[L[0]],sekN(L[0],180,85,58))},
 R=>{const n=R(1,9);return S("Bir çubuk 10 küp. Hangi sayı?",10+n,[1,-9],"Çubuk 10, küpleri üstüne say.",cubN(10+n),20)},
 R=>{const n=R(4,8);return S("Kalem kaç küp boyunda?",n,[1,-1],"Küpleri uçtan uca say.",`<rect x="30" y="44" width="${n*36}" height="26" rx="8" ${st("#ff9e7a",2)}/>`+Array.from({length:n},(_,i)=>kut(48+i*36,104,36,28,{r:2,k:1.6,f:"#cfe8f7"})).join(""),20)},
 R=>{const n=R(6,8),k=R(2,n-1),d=n+1-k;return S("Balık baştan kaçıncı sırada?",k,[d===k?2:d-k,1],"Baştan birer say.",Array.from({length:n},(_,i)=>DN(i===k-1?"balik":"kova",44+i*40,82,34,i===k-1?1:0)).join("")+Y("baş",44,130,15),20)},
 R=>{const b=R(1,3),y=2*R(1,2);return S("Hepsi kaç bütün kek eder?",b+y/2,[y/2,1],"İki yarımı birleştir.",F.butun(b,y)(180,85,330,80),20)},
 R=>{const L=kar(R,[[5,1,1],[5,5,1],[10,1,1],[10,5],[5,1,1,1],[10,5,1]])[0],t=L.reduce((a,b)=>a+b);return S("Kaç lira var?",t,[1,-1],"Büyük paradan başlayıp say.",pp(L),20)},
 R=>{const n=R(5,9),g=R(2,n-2);return S(`Hepsi ${n} top. Kayanın arkasında kaç top var?`,n-g,[1,g===n-g?-1:2*g-n],"Görünenden hepsine kadar say.",topN(g,50,70,4,13)+`<path d="M210 130Q205 60 260 44Q325 50 326 130Z" ${st("#dfe4ec",2.4)}/>`+Y("?",268,94,30),20)},
 R=>{const n=R(7,13);return n%2?S("İkişer eşle. Kaç çift olur?",(n-1)/2,[1,n-(n-1)/2],"İki iki ayır, çiftleri say.",topN(n,60,56,7,13),20):S("İkişer eşle. Kaç çift olur?",n/2,[1,n/2],"İki iki ayır, çiftleri say.",topN(n,60,56,7,13),20)},
 R=>{const a=R(2,6),b=R(2,5);return S("Tavşan ileri gidiyor. Hangi sayıda durur?",a+b,[1,-1],"Yayları tek tek say.",sayiD(0,12,1,"tavsan",i=>i<=a,a)+Array.from({length:b},(_,i)=>`<path d="M${30+(a+i)*25} 88Q${42.5+(a+i)*25} 62 ${55+(a+i)*25} 88" fill="none" stroke="#e0651f" stroke-width="3"/>`).join(""),20)}];
P4.y[1]=[R=>{const a=R(4,9),b=R(3,7);return S(`Salda ${a} yolcu vardı. ${b} yolcu daha bindi. Kaç yolcu oldu?`,a+b,[1,-1],"Bindi: ekle.",0,20)},
 R=>{const a=R(12,18),b=R(3,6);return S(`Bahçede ${a} lale vardı. ${b} lale kesildi. Kaç lale kaldı?`,a-b,[1,b],"Kesilenleri geriye say.",0,20)},
 R=>{const a=R(8,12),b=R(3,6);return S(`Ali ${a}, Su ${b} yaşında. Ali kaç yaş büyük?`,a-b,[1,b],"Fark soruluyor: çıkar.",0,20)},
 R=>{const t=R(11,16),a=R(5,8);return S(`Otobüste ${a} yolcu vardı. Durakta binenlerle ${t} oldu. Kaç kişi bindi?`,t-a,[1,-1],`${ek(a,"den")} ${ek(t,"e")} kadar say.`,0,20)},
 R=>{const n=R(3,9);return S(`Her sala 2 sincap biniyor. ${2*n} sincap için kaç sal gerekir?`,n,[1,n],"Sincapları ikişer ayır.",0,20)},
 R=>{const a=R(3,7),b=2*R(1,2);return S(`Can'ın poşetinde ${a}, Ada'nınkinde ${a+b} elma var. Can'a kaç elma eklenirse eşit olur?`,b,[1,-1],"Azdan çoğa kadar say.",0,20)},
 R=>{const a=sec(R,[5,10]),b=R(1,4),v=sec(R,[a+b+1,a+b+3,a+b+5]);return S(`Ela'nın ${a+b} lirası var. Çiçek ${v} lira. Kaç lira eksik?`,v-a-b,[1,a],"Elindeki paradan fiyata kadar say.",0,20)},
 R=>{const a=R(3,6),b=R(2,4),c=R(1,3);return S(`Dolaba ${a} çocuk bindi, ${b} çocuk daha bindi, ${c} çocuk indi. Kaç çocuk var?`,a+b-c,[c,1],"Önce ekle, sonra çıkar.",0,20)},
 R=>{const n=R(2,8);return S(`Çardakta 10 yer var. ${n} çocuk oturuyor. Kaç yer boş?`,10-n,[1,-1],`${ek(n,"den")} 10'a kadar say.`,0,20)},
 R=>{const a=R(4,8);return S(`Anne iki tabağa eşit çilek koydu. Birinde ${a} çilek var. Hepsi kaç çilek?`,2*a,[1,-a],"Aynı sayıyı iki kez topla.",0,20)}];
P4.b[1]=[R=>{const a=[["sarı","#ffc83d"],["mavi","#5fa8f5"],["yeşil","#7ccf8a"]],A=kar(R,a),L=sec(R,[[A[0],A[1],A[1]],[A[0],A[1],A[2]],[A[0],A[0],A[1]]]),k=R(5,7);return T("Lambalar hep aynı tekrar ediyor. Sıradaki hangi renk?",L[k%3][0],a.map(q=>q[0]).filter(q=>q!==L[k%3][0]),"Tekrar eden parçayı baştan söyle.",cz(6,60,354,60,{k:2})+Array.from({length:k+1},(_,i)=>i===k?kut(26+i*44,84,38,38,{d:"4 4"}):cz(26+i*44,60,26+i*44,70,{k:2})+`<circle cx="${26+i*44}" cy="86" r="17" ${st(L[i%3][1],2)}/>`).join(""))},
 R=>{const L=kar(R,[["top",0],["kitap",1],["kutu",1]]);return T("Hangisi rampadan yuvarlanır?","top",["kitap","kutu"],"Köşesi olmayanı bul.")},
 R=>{const w=[2,4,6,8,10],k=R(1,3);w[k]+=sec(R,[1,-1]);return T(`İkişer sayılıyor: ${w.join(", ")}. Hangi sayı yanlış?`,w[k],w.filter((_,i)=>i!==k).slice(0,2),"Her sayı bir öncekinden 2 fazla olmalı.")},
 R=>{const a=R(6,9),d=R(1,3);return T(`${a} + ${d} ile hangisi eşit?`,`${d} + ${a}`,[`${a} + ${d+1}`,`${a+1} + ${d+1}`],"Sayıların yeri değişince toplam değişmez.")},
 R=>{const a=R(3,6),b=R(2,a-1),L=kar(R,[[`${a} + ${b} = ${a+b}`,1],[`${a+b} − ${a} = ${b}`,1],[`${a+b} + ${a} = ${b}`,0]]);return T(`${a}, ${b} ve ${a+b} bir aile. Hangi işlem yanlış?`,L.find(q=>!q[1])[0],L.filter(q=>q[1]).map(q=>q[0]),"En büyük sayı bütündür.")},
 R=>{const n=R(3,6),m=R(2,4);return S(`Kova baştan ${n}., sondan ${m}. sırada. Kaç kova var?`,n+m-1,[1,-1],"O kovayı iki kez sayma.",0,20)},
 R=>{const a=R(5,9);return S(`İki uç eşit: ${a} = ${a-3} + ?`,3,[1,-1],"Sağ yan da aynı sayı olmalı.",0,20)},
 R=>{const n=R(6,17),k=n%2;return T(`${n} çocuk ikişer eşleşiyor. Eşsiz kalan olur mu?`,k?"evet, 1 çocuk":"hayır",[k?"hayır":"evet, 1 çocuk","evet, 2 çocuk"],"İkişer ayır, artana bak.")},
 R=>{const DEN={Ada:"Ada'dan",Can:"Can'dan",Elif:"Elif'ten"},A=kar(R,ISIM.slice(0,3));return T(`${A[0]}, ${DEN[A[1]]} uzun. ${A[1]}, ${DEN[A[2]]} uzun. En kısa kim?`,A[2],[A[0],A[1]],"Üç kişiyi boy sırasına diz.")},
 R=>{const n=R(11,18);return S(`${n} yapmak için bir 10'luk taş ve kaç tek taş gerekir?`,n-10,[1,-1],"Önce 10'u koy, kalanı say.",0,20)}];
P4.r[2]=[R=>{const a=R(2,6)*10+R(5,9),b=R(1,3)*10+R(5,9);return a+b>100?S(`38 + 25 = ?`,63,[-10,1],"Birlikler 10'u geçerse onluk 1 artar.",0,100):S(`${a} + ${b} = ?`,a+b,[-10,1],"Birlikler 10'u geçerse onluk 1 artar.",0,100)},
 R=>{const a=R(3,8)*10+R(1,4),b=R(5,9);return S(`${a} − ${b} = ?`,a-b,[10,1],"Önce onluğa in, kalanı çıkar.",0,100)},
 R=>{const a=R(2,6)*10+R(1,9),o=R(1,3)*10;return S(`${a} + ${o-1} = ?`,a+o-1,[1,-10],`${o} ekle, 1 geri gel.`,0,100)},
 R=>{const b=sec(R,[2,3,4,5]),k=R(2,5);return S(`${b*k} ÷ ${b} = ?`,k,[1,-1],`${b*k} içinde kaç tane ${b} var, say.`,0,30)},
 R=>{const a=R(2,5),b=sec(R,[2,3,4,5]);return S(`${a} × ${b} = ?`,a*b,[b,-1],`${a} tane ${b} topla.`,0,40)},
 R=>{const n=R(6,10);return S(`${ek(n,"gen")} iki katı kaçtır?`,2*n,[2,-n],"Kendisiyle topla.",0,100)},
 R=>{const a=R(12,30),d=sec(R,[5,10]);return S(`${a}, ${a+d}, ${a+2*d}, ? Sıradaki kaç?`,a+3*d,[-d,1],"Her adımda kaç artıyor, bak.",0,100)},
 R=>{const a=R(2,7)*10,b=100-a;return S(`${a} + ? = 100`,b,[10,-10],"Onar onar 100'e say.",0,100)},
 R=>{const L=kar(R,[R(3,4)*10+R(6,9),R(6,7)*10+R(1,4),R(5,5)*10+R(0,9)]),m=Math.max(...L);return T("Hangi sayı en büyük?",m,L.filter(x=>x!==m),"Önce onluklara bak.")},
 R=>{const t=R(6,9)*10,a=R(2,4)*10+5;return S(`${a} + ? = ${t}`,t-a,[10,-10],`${ek(a,"den")} ${ek(t,"e")} kadar say.`,0,100)}];
P4.g[2]=[R=>{const h=R(1,11);return T("Saat kaç?",yk(h,0),[yk(h===11?10:h+1,0),yk(12,h*5===60?0:h*5)],"Kısa ibrenin gösterdiği sayıyı oku.",saat(180,85,78,h,0))},
 R=>{const a=R(0,3),b=a+R(4,6);return S("Balık kaç santimetre?",b-a,[a||1,-1],"0'dan başlamıyorsa aradaki boşlukları say.",cet(a,b,10),20)},
 R=>{const p=R(1,3);return T("Çarkın ne kadarı boyalı?",["çeyreği","yarısı","üç çeyreği"][p-1],["çeyreği","yarısı","üç çeyreği"].filter((_,i)=>i!==p-1),"Dört eş parça var. Bir parça çeyrektir.",dilim(4,p))},
 R=>{const g=R(3,5),n=R(2,4);return S("Her gölde eşit ördek var. Hepsi kaç ördek?",g*n,[n,-n],"Bir gölü say, göl sayısıyla çarp.",ogr(g,n,"ordek"),40)},
 R=>{const L=kar(R,[["üçgen",3],["kare",4],["beşgen",5],["altıgen",6]])[0];return S("Bu adanın kaç köşesi var?",L[1],[1,-1],"Köşelere birer nokta koyarak say.",sekN(L[0],180,85,64),20)},
 R=>{const n=R(23,59);return S("Bir çubuk 10 küp. Hangi sayı?",n,[10,-1],"Çubukları onar, küpleri birer say.",cubN(n),100)},
 R=>{const L=kar(R,[[50,20,5],[50,10,5],[20,20,10],[20,10,5],[50,20,10]])[0],t=L.reduce((a,b)=>a+b);return S("Kaç lira var?",t,[5,-10],"Büyük paradan başlayıp ekle.",pp(L),100)},
 R=>{const g=R(1,20);return S("Boyalı günden 1 hafta sonra ayın kaçı olur?",g+7,[1,-1],"Bir alt satıra in.",F.aytk(30,3,[g])(180,85,300,164),30)},
 R=>{const a=R(1,4)*10,b=R(3,5)*10;return S("Arı onar uçuyor. Hangi sayıya konar?",a+b,[10,-10],"Her yay 10 adım.",cz(16,110,346,110,{k:2.4})+Array.from({length:11},(_,i)=>cz(24+i*31,104,24+i*31,116,{k:2})+Y(i*10,24+i*31,130,13)).join("")+Array.from({length:b/10},(_,i)=>`<path d="M${24+(a/10+i)*31} 104Q${39.5+(a/10+i)*31} 66 ${55+(a/10+i)*31} 104" fill="none" stroke="#e0651f" stroke-width="3"/>`).join(""),100)},
 R=>{const a=R(3,8),b=R(2,6),t=sec(R,[18,20]);return S("Tabloda boş kutu kaç?",t-a-b,[1,-1],"Toplamdan bilinenleri çıkar.",[["ördek",a],["balık",b],["kurbağa","?"],["toplam",t]].map(([p,q],i)=>kut(130,30+i*36,140,36,{r:0,f:i===3?"#e9e3fb":"#fff",k:1.6})+kut(240,30+i*36,80,36,{r:0,f:i===3?"#e9e3fb":"#fff",k:1.6})+Y(p,130,30+i*36,16)+Y(q,240,30+i*36,17)).join(""),20)}];
P4.y[2]=[R=>{const a=R(3,5)*10,b=R(1,2)*10+5;return S(`Bahçede ${a} kırmızı, ${b} beyaz balon var. Eşit olsun diye kaç beyaz gerekir?`,a-b,[10,-5],"Azdan çoğa kadar say.",0,100)},
 R=>{const n=R(2,5),k=sec(R,[2,3,4,5]);return S(`${n*k} sandık ${k} sala eşit yüklendi. Bir salda kaç sandık var?`,n,[1,-1],"Birer birer dağıt.",0,30)},
 R=>{const h=R(3,8),k=R(2,3);return T(`Nöbet ${ek2(yk(h,0))} başladı, ${k} saat sürdü. Ne zaman bitti?`,yk(h+k,0),[yk(h+k+1,0),yk(h+k-1,0)],"Başlangıca süreyi ekle.")},
 R=>{const a=R(2,4)*10,b=R(3,5)*10-5;return S(`Tünelin bir parçası ${a}, öteki ${b} metre. Hepsi kaç metre?`,a+b,[10,-5],"İki parçayı topla.",0,100)},
 R=>{const v=sec(R,[65,75,85,55]);return S(`Sepet ${v} lira. 100 lira veren kaç lira para üstü alır?`,100-v,[10,-5],`${ek(v,"den")} 100'e kadar say.`,0,100)},
 R=>{const a=R(2,5),b=R(1,4);return S(`Bir sürahi 5 bardak. ${a} sürahi ve ${b} bardak su kaç bardaktır?`,5*a+b,[5,-b],"Sürahileri beşer say, bardakları ekle.",0,40)},
 R=>{const k=R(24,48),g=R(4,8);return S(`${g} domates toplandı, dalda ${k} domates kaldı. Başta kaç domates vardı?`,k+g,[-2*g,1],"Gidenleri geri ekle.",0,100)},
 R=>{const s=R(4,6),b=R(1,2),k=R(2,4);return S(`${s} kabinin ${b} tanesi boş. Her dolu kabinde ${k} kişi var. Hepsi kaç kişi?`,(s-b)*k,[k,-1],"Önce dolu kabinleri bul.",0,30)},
 R=>{const a=R(20,40),b=R(4,9),c=R(2,5);return S(`Rafta ${a} fide vardı. Sabah ${b}, akşam ${c} fide geldi. Kaç fide oldu?`,a+b+c,[-c,1],"Sırayla ekle.",0,100)},
 R=>{const p=R(2,4);return S(`${p} pizza var. Herkese bir çeyrek veriliyor. Kaç kişiye yeter?`,4*p,[-2*p,1],"Her pizzadan 4 çeyrek çıkar.",0,20)}];
P4.b[2]=[R=>{const L=kar(R,[sec(R,[["kapı: 2 cm",0],["defter: 20 m",0],["kaşık: 15 m",0]]),["kalem: 15 cm",1],["otobüs: 12 m",1],["silgi: 4 cm",1]]).sort((a,b)=>0),y=L.find(q=>!q[1])[0];return T("Hangi ölçü yanlış?",y,L.filter(q=>q[1]).map(q=>q[0]),"Eşyayı gözünün önüne getir.")},
 R=>{const g=R(0,6),k=R(2,3);return T(`Bugün ${GA[g]}. ${k} gün önce hangi gündü?`,GA[(g+7-k)%7],[GA[(g+k)%7],GA[(g+6)%7]],"Geriye doğru gün gün say.")},
 R=>{const a=2*R(3,9)+1,b=R(6,19),c=(a+b)%2;return T(`${a} ile ${b} toplanınca sonuç nasıl olur?`,c?"tek":"çift",[c?"çift":"tek","ikisi de olmaz"],"Son rakamları topla, tek mi bak.")},
 R=>{const a=R(2,4)*10,b=R(1,3)*10+5,L=kar(R,[[`${a} + ${b} = ${a+b}`,1],[`${a+b} − ${b} = ${a}`,1],[`${a+b} + ${a} = ${b}`,0]]);return T(`${a}, ${b}, ${a+b} ailesinde hangi işlem yanlış?`,L.find(q=>!q[1])[0],L.filter(q=>q[1]).map(q=>q[0]),"Bütün en büyük sayıdır.")},
 R=>{const n=R(2,4);return S(`${2*n} çeyrek kaç yarım eder?`,n,[n,1],"İki çeyrek bir yarım.",0,20)},
 R=>{const L=kar(R,["küre","küp","üçgen prizma"]),I={"küre":"köşesi yok, her yöne yuvarlanır","küp":"6 yüzü var, hepsi kare","üçgen prizma":"iki yüzü üçgen, üç yüzü dikdörtgen"};return T(`Ben kimim: ${I[L[0]]}?`,L[0],[L[1],L[2]],"Cisimleri gözünün önüne getir.")},
 R=>{const a=R(12,18),w=[0,5,10,15].map(x=>a+x),k=R(1,2),y=w.slice();y[k]+=1;return T(`Beşer artıyor: ${y.join(", ")}. Hangi sayı yanlış?`,y[k],[y[0],y[3]],"Her sayı bir öncekinden 5 fazla olmalı.")},
 R=>{const A=kar(R,["Mavi","Sarı","Yeşil"]),t=R(5,7)*10,u=q=>q===A[0]?t-15:q===A[1]?t:t+10;return T(`Mavi yol ${u("Mavi")}, sarı yol ${u("Sarı")}, yeşil yol ${u("Yeşil")} metre. En kısa yol hangisi?`,A[0].toLocaleLowerCase("tr"),[A[1].toLocaleLowerCase("tr"),A[2].toLocaleLowerCase("tr")],"En küçük sayıyı bul.")},
 R=>{const n=R(5,9);return S(`Bir sayının yarısı ${n}. Bu sayı kaç?`,2*n,[-n,2],"Yarısını iki kez al.",0,100)},
 R=>{const a=R(3,8)*10+R(3,7);return S(`${a+10}, bir sayıdan 10 fazla. O sayı kaç?`,a,[20,1],"10 geri git.",0,100)}];
// NİSAN 3-4. sınıf: geometri, sıvı, çevre, açı, uzunluk (KAGIT2.Z: ekN34.js)
const Zg=()=>KAGIT2.Z,QQ=(x,y,w,h)=>({x,y,w,h}),cokg=(a,o)=>Zg().cok(QQ(30,8,300,154),typeof a==="string"?Zg().sek[a]:a,o),cism=(a,o)=>Zg().cisim(a,180,86,150,o),tnk=(m,d,v,o)=>Zg().tank(190,86,110,150,m,d,v,o),acg=(a,o)=>Zg().aci(a>95?200:130,140,110,a,o),mts=c=>{const m=Math.floor(c/100),k=c%100;return(m?m+" m":"")+(m&&k?" ":"")+(k||!m?k+" cm":"")},kms=c=>{const m=Math.floor(c/1000),k=c%1000;return(m?m+" km":"")+(m&&k?" ":"")+(k||!m?k+" m":"")},cms=c=>Math.floor(c/10)+" cm"+(c%10?" "+c%10+" mm":""),
KEN=[["üçgen",3,"ucgen"],["dörtgen",4,"yamuk"],["beşgen",5,"besgen"],["altıgen",6,"altigen"],["sekizgen",8,"sekizgen"]];
P4.r[3]=[R=>{const a=R(6,15);return S(`Bir kenarı ${a} metre olan karenin çevresi kaç metredir?`,4*a,[-a,-2*a],"4 kenar eşit: 4 ile çarp.",0,1000)},
 R=>{const a=R(8,15),b=R(3,7);return S(`Kenarları ${a} m ve ${b} m olan dikdörtgenin çevresi kaç metredir?`,2*(a+b),[-(a+b),-b],"Uzun ve kısa kenarı topla, iki katını al.",0,1000)},
 R=>{const n=R(3,9);return S(`${n} litre kaç yarım litredir?`,2*n,[-n,1],"Her litrede 2 yarım var.",0,99)},
 R=>{const n=R(2,6);return S(`${n} litre kaç çeyrek litredir?`,4*n,[-2*n,-1],"Her litrede 4 çeyrek var.",0,99)},
 R=>{const a=R(2,8),b=R(5,95);return S(`${a} metre ${b} santimetre kaç santimetredir?`,100*a+b,[-90*a,100],"1 metre 100 santimetredir.",0,1000)},
 R=>{const n=R(2,6);return S(`${n} küpün toplam kaç yüzü vardır?`,6*n,[2*n,-n],"Bir küpün 6 yüzü var.",0,99)},
 R=>{const n=R(2,5);return S(`${n} küpün toplam kaç köşesi vardır?`,8*n,[-2*n,4*n],"Bir küpte üstte 4, altta 4 köşe var.",0,99)},
 R=>{const t=R(3,9)*4;return S(`Çevresi ${t} santimetre olan karenin bir kenarı kaç santimetredir?`,t/4,[t/4,1],"4 eş kenar: 4'e böl.",0,99)},
 R=>{const a=R(24,60),b=R(8,20);return S(`${a} litre ile ${b} litre arasındaki fark kaç litredir?`,a-b,[10,-1],"Çoktan azı çıkar.",0,99)},
 R=>{const a=R(4,9),b=R(4,9),t=a+b+R(4,Math.min(9,a+b-1));return S(`Üçgenin iki kenarı ${a} ve ${b} santimetre, çevresi ${t} santimetre. Üçüncü kenar kaç?`,t-a-b,[a,1],"Bilinen kenarları çevreden çıkar.",0,99)}];
P4.g[3]=[R=>{const k=sec(R,[["küp","kup"],["silindir","silindir"],["küre","kure"],["üçgen prizma","ucgenp"]]),A=["küp","silindir","küre","üçgen prizma"].filter(x=>x!==k[0]);return T("Bu cismin adı nedir?",k[0],kar(R,A).slice(0,2),"Yüzleri düz mü, yuvarlak mı diye bak.",cism(k[1]))},
 R=>{const d=sec(R,[1,2,5]),v=R(2,9);return S("Tankta kaç litre su var?",v*d,[d,-d],"Önce çizgilerin kaçar arttığına bak.",tnk(10*d,d,v*d,{yaz:[2*d,4*d,6*d,8*d,10*d]}),1000)},
 R=>{const a=R(7,12),b=R(3,6);return S("Şeklin çevresi kaç metredir?",2*(a+b),[-(a+b),b],"Dört kenarın dördünü de topla.",cokg("dikd",{k:[a,b,a,b]}),1000)},
 R=>{const k=sec(R,KEN);return S("Bu şeklin kaç kenarı var?",k[1],[1,-1],"Bir kenara parmağını koy, dönerek say.",cokg(k[2]),20)},
 R=>{const e=R(1,4),L=kar(R,[0,1,2,3,4,5,6,7,8,9,10,11]).slice(0,e);return S("Küpün kaç ayrıtı eksik?",e,[1,-1],"Bir küpte 12 ayrıt olur. Olanları say.",cism("kup",{tel:1,nok:1,eks:L}),12)},
 R=>{const k=R(0,2);return T("Turuncu çizgi nedir?",k?"köşegen":"kenar",[k?"kenar":"köşegen","çevre"],"Karşı köşeleri mi, yan yana köşeleri mi birleştiriyor?",cokg(k===2?"yamuk":"dikd",{kos:[k?(k===1?[0,2]:[1,3]):[1,2]]}))},
 R=>{const v=R(1,4);return T("Kap 1 litrelik. Ne kadarı dolu?",["çeyrek","yarım","üç çeyrek","tam"][v-1],kar(R,["çeyrek","yarım","üç çeyrek","tam"].filter((_,i)=>i!==v-1)).slice(0,2),"4 eş parçadan kaçı dolu, say.",tnk(4,1,v,{ust:"1 L",yaz:[4]}))},
 R=>{const w=R(3,6),h=R(2,3);return S("Boyalı dikdörtgenin çevresi kaç birimdir?",2*(w+h),[w*h===2*(w+h)-2?1:-2,-(w+h)],"Dış kenarları birer birer say.",Zg().nokta(QQ(30,8,300,154),10,5,{kare:1,u:36,S:[[[1,0],[1+w,0],[1+w,h],[1,h]]]}),99)},
 R=>{const L=["A","B","C","D"],k=R(0,3);return T("Boş köşenin harfi hangisidir?",L[k],[L[(k+1)%4],L[(k+2)%4]],"A, B, C, D sırayla dönerek yazılır.",cokg("dikd",{pay:30,h:L.map((x,i)=>i===k?"?":x)}))},
 R=>{const a=R(0,3),b=a+R(4,6);return S("Kalem kaç santimetredir?",b-a,[a||1,-1],"0'dan başlamıyorsa sondan başı çıkar.",Zg().cetm(QQ(6,20,348,130),10,a,b),99)}];
P4.y[3]=[R=>{const a=R(12,25),b=R(6,11),k=R(2,3);return S(`Kenarları ${a} m ve ${b} m olan dikdörtgen bahçede ${k} tur atıldı. Kaç metre yüründü?`,2*(a+b)*k,[-2*(a+b),a],"Önce bir turu bul, sonra tur sayısıyla çarp.",0,1000)},
 R=>{const t=R(4,9),i=R(1,3);return S(`${t} litre limonata yarım litrelik bardaklara kondu. ${i} bardak içildi. Kaç bardak kaldı?`,2*t-i,[i,-t],"Önce kaç bardak dolduğunu bul.",0,99)},
 R=>{const a=R(20,40),b=R(8,15),c=R(3,6);return S(`Tankta ${a} litre su vardı. ${b} litresi kullanıldı, ${c} litre eklendi. Kaç litre oldu?`,a-b+c,[-c,c],"Kullanılanı çıkar, ekleneni topla.",0,99)},
 R=>{const n=R(3,6),m=R(2,9);return S(`Her küp kutunun 8 köşesine birer yıldız yapışacak. ${n} kutu var, elde ${8*n-m} yıldız var. Kaç yıldız eksik?`,m,[1,8],"Gereken yıldızı bul, eldekini çıkar.",0,99)},
 R=>{const a=R(6,15);return S(`Kare seranın bir kenarı ${a} m. Bir kenarı duvara dayalı. Kaç metre çit gerekir?`,3*a,[a,-a],"Duvara dayalı kenara çit gerekmez.",0,1000)},
 R=>{const d=sec(R,[5,10]),n=R(4,9);return S(`Çevresi ${d*n} m olan bahçe ${d} metrelik çit parçalarıyla kapanacak. Kaç parça gerekir?`,n,[1,-1],"Çevreyi bir parçanın boyuna böl.",0,99)},
 R=>{const a=R(3,6),b=R(2,5);return S(`Mozaikte ${a} üçgen ve ${b} kare var. Hepsinin toplam kaç kenarı var?`,3*a+4*b,[a,-b],"Üçgenleri 3, kareleri 4 ile çarp.",0,99)},
 R=>{const g=R(35,50),f=R(2,6),s=R(0,1);return S(`Çit ${g} metre. Ela ${s?g-f:g+f} metre tahmin etti. Tahmini kaç metre şaştı?`,f,[1,2],"Tahmin ile ölçüm arasındaki farkı bul.",0,99)},
 R=>{const a=R(2,3),b=R(20,60);return S(`Marangoz ${a} metrelik tahtadan ${b} santimetre kesti. Kaç santimetre kaldı?`,100*a-b,[b,-100],"Metreyi santimetreye çevir, sonra çıkar.",0,1000)},
 R=>{const a=R(5,9),b=R(1,4),k=2;return S(`Mavi havuzda ${a*10} litre, sarı havuzda ${(a-b)*10} litre su var. Fark 5 litrelik kovayla kaç kovadır?`,b*2,[-b,2],"Farkı bul, 5'e böl.",0,99)}];
P4.b[3]=[R=>T("Hem kayar hem yuvarlanır. Hangi cisim?","silindir",["küp","küre"],"Düz yüzü de, eğri yüzü de olanı ara."),
 R=>{const L=kar(R,[["Küpün 6 yüzü vardır.",1],["Kürenin 1 köşesi vardır.",0],["Üçgen prizmanın 6 köşesi vardır.",1]]);return T("Hangi cümle yanlış?",L.find(q=>!q[1])[0],L.filter(q=>q[1]).map(q=>q[0]),"Her cismi gözünün önüne getir.")},
 R=>{const a=R(3,6);return T("Hangisinin çevresi en uzun?",`kenarı ${a+4} m kare`,[`kenarı ${a+4} m eşkenar üçgen`,`kenarı ${a+1} m kare`],"Kenar sayısını kenar uzunluğuyla çarp.")},
 R=>{const n=R(5,9);return S(`${n} nokta sırayla birleşti ve şekil kapandı. Kaç kenar oldu?`,n,[-1,1],"Son nokta ilk noktaya da bağlanır.",0,20)},
 R=>T("Bütün izleri kare olan cisim hangisidir?","küp",["silindir","üçgen prizma"],"6 yüzü de aynı olanı düşün."),
 R=>{const k=sec(R,[["okul bahçesinin boyunu","şerit metre",["cetvel","pergel"]],["defterin kenarını","cetvel",["pergel","kilometre sayacı"]],["dik bir köşeyi","gönye",["pergel","şerit metre"]]]);return T(`${k[0].replace(/^o/,"O").replace(/^d/,"D")} hangi araçla ölçeriz?`,k[1],k[2],"Uzun yer mi, kısa yer mi, köşe mi?")},
 R=>T("Aynı ip ataşla ve kalemle ölçüldü. Hangisinin sayısı daha büyük çıkar?","ataş",["kalem","ikisi eşit"],"Küçük parçadan daha çok sığar."),
 R=>{const a=R(3,7),b=R(1,2);return S(`Dikdörtgenin çevresi ${2*(a+b+a)} m, uzun kenarı ${a+b} m. Kısa kenarı kaç metredir?`,a,[b,-1],"Çevrenin yarısı bir uzun, bir kısa kenardır.",0,99)},
 R=>{const L=kar(R,[["3 çeyrek litre",3],["yarım litre",2],["5 çeyrek litre",5]]);return T("Hangisi 1 litreden çoktur?","5 çeyrek litre",L.filter(q=>q[1]<4).map(q=>q[0]),"4 çeyrek 1 litre eder.")},
 R=>{const k=R(2,4);return S(`Yan yana ${k} kare taş birleşti. Kenarlar 1 metre. Şeklin çevresi kaç metredir?`,2*k+2,[2*k-2,-1],"Aradaki kenarlar çevreye girmez. Çizip say.",0,99)}];
P4.r[4]=[R=>{const a=R(3,12),b=R(1,9);return S(`${a} santimetre ${b} milimetre kaç milimetredir?`,10*a+b,[-9*a,90],"1 santimetre 10 milimetredir.")},
 R=>{const a=R(1,6),b=R(1,19)*5;return S(`${a} metre ${b} santimetre kaç santimetredir?`,100*a+b,[-90*a,100],"1 metre 100 santimetredir.")},
 R=>{const a=R(1,6),b=R(1,19)*50;return S(`${a} kilometre ${b} metre kaç metredir?`,1000*a+b,[-900*a,1000],"1 kilometre 1000 metredir.")},
 R=>{const a=R(3,16)*5;return S(`Dik açının bir parçası ${a} derece. Öteki parça kaç derece?`,90-a,[10,-5],"Dik açı 90 derece: çıkar.")},
 R=>{const a=R(5,34)*5;return S(`Doğru açının bir parçası ${a} derece. Öteki parça kaç derece?`,180-a,[10,-5],"Doğru açı 180 derece: çıkar.")},
 R=>{const n=R(3,9);return S(`Çevresi ${3*n} santimetre olan eşkenar üçgenin bir kenarı kaç santimetredir?`,n,[1,n],"Üç kenar eşit: 3'e böl.")},
 R=>{const a=R(4,15);return S(`Bir ayrıtı ${a} santimetre olan küpün bütün ayrıtları toplam kaç santimetredir?`,12*a,[-6*a,-4*a],"Küpün 12 eş ayrıtı var.")},
 R=>{const a=R(2,4),b=R(3,18)*5;return T(`${a} metreden ${b} santimetre çıkınca ne kalır?`,mts(100*a-b),[mts(100*a-b+10),mts(100*a-b-20)],"Metreyi santimetreye çevirip çıkar.")},
 R=>{const a=R(5,14),b=R(4,9);return S(`İkizkenar üçgenin tabanı ${b}, eş kenarları ${a} santimetre. Çevresi kaç santimetredir?`,2*a+b,[-a,b],"Eş kenardan iki tane var.")},
 R=>{const a=R(2,5),b=R(1,9)*100;return T(`${1000*a+b} metre ne kadardır?`,kms(1000*a+b),[kms(1000*a+b/10),kms(1000*b/100+a*100)===kms(1000*a+b)?kms(1000*a+b+1000):kms(1000*b/100+a*100)],"Her 1000 metre 1 kilometre.")}];
P4.g[4]=[R=>{const k=sec(R,[["dar",R(3,7)*10],["dik",90],["geniş",R(11,15)*10],["doğru",180]]);return T("Bu açının türü nedir?",k[0],kar(R,["dar","dik","geniş","doğru"].filter(x=>x!==k[0])).slice(0,2),"Kâğıdın köşesiyle karşılaştır.",acg(k[1]))},
 R=>{const a=sec(R,[30,60,120,150,40,70,110,140]);return S("Açıölçer kaç dereceyi gösteriyor?",a,[180-2*a,10],"Alttaki kol 0'da. Oradan başlayıp oku.",Zg().ilet(180,142,118,a))},
 R=>{const k=sec(R,[["eşkenar","ucgen",a=>[a,a,a]],["ikizkenar","ikiz",a=>[a-2,a,a]],["çeşitkenar","cesit",a=>[a+2,a-2,a]]]),a=R(6,9);return T("Üçgen kenarlarına göre hangi türdendir?",k[0],["eşkenar","ikizkenar","çeşitkenar"].filter(x=>x!==k[0]),"Eş kenarları say: üç mü, iki mi, hiç mi?",cokg(k[1],{k:k[2](a)}))},
 R=>{const a=R(1,7),b=R(1,9),c=a+b/10;return T("Çivi ne kadar uzun?",`${a} cm ${b} mm`,[b===a?`${a+1} cm ${b} mm`:`${b} cm ${a} mm`,`${a} cm ${b===9?8:b+1} mm`],"Önce santimetreyi, sonra küçük çizgileri say.",Zg().cetm(QQ(6,20,348,130),8,0,c,{u:42}))},
 R=>{const n=R(3,4),L=n===3?[20,80,145]:[15,60,110,160],D=Math.PI/180;return S("Işınlar kaç açı yapıyor? Büyükleri de say.",n===3?3:6,[n===3?-1:-2,1],"Her iki ışın bir açı yapar.",L.map(d=>cz(180,140,180+Math.cos(d*D)*118,140-Math.sin(d*D)*118,{k:3.4})).join("")+Y("O",180,157,15))},
 R=>{const N=[[[[0,1],[1,1],[2,1],[3,1],[1,0],[1,2]],1],[[[0,0],[1,0],[1,1],[2,1],[2,2],[3,2]],1],[[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],0],[[[0,0],[1,0],[2,0],[3,0],[4,0],[2,1]],0]],k=sec(R,N);return T("Bu şekil katlanınca küp olur mu?",k[1]?"olur":"olmaz",[k[1]?"olmaz":"olur","yalnız büyükse olur"],"İki yüz üst üste gelirse küp kapanmaz.",Zg().acin(QQ(30,8,300,154),k[0],{u:44}))},
 R=>{const L="ABCDEF".split(""),k=R(0,3),H=[[0,1],[1,1],[2,1],[3,1],[1,0],[1,2]].map((h,i)=>[...h,L[i]]);return T(`${L[k]} yüzünün karşısına hangi yüz gelir?`,L[(k+2)%4],[L[(k+1)%4],"E"],"Sırada bir kare atla.",Zg().acin(QQ(30,8,300,154),H,{u:46}))},
 R=>{const a=R(2,3),H=[[a,R(1,2)],[R(1,2),1]],t=H.flat().reduce((x,y)=>x+y,0);return S("Yapıda saklananlarla birlikte kaç küp var?",t,[-1,1],"Üstte küp varsa altında da küp vardır.",Zg().yapi(QQ(90,4,180,162),H,34))},
 R=>{const k=sec(R,[["kare",4],["dikd",2],["ucgen",3]]);return S("Bu şeklin kaç simetri doğrusu var?",k[1],k[1]===4?[-2,-1]:[1,2],"Kaç yerden katlayınca üst üste gelir?",cokg(k[0],{k:k[0]==="ucgen"?["5","5","5"]:0}))},
 R=>{const a=R(4,14)*5;return S("Soru işaretli açı kaç derecedir?",90-a,[10,-5],"Dik açı 90 derece. Bilineni çıkar.",(r=>cz(120,148,260,148,{k:3})+cz(120,148,120,12,{k:3})+cz(120,148,120+Math.cos(a*r)*130,148-Math.sin(a*r)*130,{k:3,c:"#e0651f"})+Y(a,120+Math.cos(a/2*r)*92,148-Math.sin(a/2*r)*92,17)+Y("?",120+Math.cos((a+90)/2*r)*(a>50?104:70),148-Math.sin((a+90)/2*r)*(a>50?104:70),20))(Math.PI/180))}];
P4.y[4]=[R=>{const a=R(3,6),n=R(3,4),k=R(3,9)*5;return S(`${a} metre kurdeleden ${n} tane ${k} santimetrelik parça kesildi. Kaç santimetre kaldı?`,100*a-n*k,[k,-k],"Kesilen toplamı bul, sonra çıkar.")},
 R=>{const a=R(11,19)*100,b=R(11,19)*100;return S(`Bisikletli 5 kilometrelik yolda önce ${a}, sonra ${b} metre gitti. Kaç metre kaldı?`,5000-a-b,[100,-1000],"5 kilometre 5000 metredir.")},
 R=>{const a=R(3,8)*5,b=R(2,6)*5;return S(`Köprü kolu ${a} derece açıktı, ${b} derece daha açıldı. Dik olması için kaç derece daha gerekir?`,90-a-b,[b,10],"Açılanları topla, 90'dan çıkar.")},
 R=>{const t=R(42,48),k=R(3,9);return S(`Tünel 4 santimetre geniş. Kirpi ${40+k} milimetre. Tünel en az kaç milimetre genişlemeli?`,k,[1,2],"Tüneli milimetreye çevir.")},
 R=>{const a=R(6,14),b=R(4,9);return S(`Kenarları ${a+b} cm ve ${a} cm olan dikdörtgen tabelanın çevresine şerit geçecek. Kaç santimetre şerit gerekir?`,2*(2*a+b),[-(2*a+b),b],"İki kenarı topla, iki katını al.")},
 R=>{const a=R(10,25);return S(`Küp kutunun bir ayrıtı ${a} santimetre. Yalnız üst yüzün ayrıtlarına kurdele geçecek. Kaç santimetre gerekir?`,4*a,[8*a,-a],"Üst yüzde 4 ayrıt var.")},
 R=>{const n=R(4,9);return S(`Bir kano 4 metre. Nehrin genişliği ${n} kano boyu. İki yanda 1'er metre taşan köprü kaç metre olur?`,4*n+2,[-2,-1],"Nehri bul, iki yandaki payı ekle.")},
 R=>{const a=R(9,15),b=R(4,8),k=R(3,5);return S(`Yapının altında ${a}, ortasında ${b}, üstünde ${k-2} küp var. Her küp ${k} kilo. Yapı kaç kilo?`,(a+b+k-2)*k,[-k,k],"Önce küpleri topla, sonra çarp.")},
 R=>{const a=R(2,6)*50,b=R(7,15)*50;return S(`Arı ${1000+a} metre, kelebek ${b} metre uçtu. Arı kaç metre fazla uçtu?`,1000+a-b,[100,-50],"Çoktan azı çıkar.")},
 R=>{const k=sec(R,[6,8,10,12]);return S(`Bütün pasta 360 derece ve ${k} eş dilim. Bir dilim kaç derecedir?`,360/k,[10,-5],`360'ı ${ek(k,"e")} böl.`)}];
P4.b[4]=[R=>{const L=kar(R,["ABC","KLM","PRS","DEF"]),x=L[0];return T(`${x} açısının köşesi hangi harftir?`,x[1],[x[0],x[2]],"Köşenin harfi ortada yazılır.")},
 R=>{const L=kar(R,[["3 m 5 cm = 305 cm",1],["2 cm 4 mm = 204 mm",0],["1 km 50 m = 1050 m",1]]);return T("Hangisi yanlış?",L.find(q=>!q[1])[0],L.filter(q=>q[1]).map(q=>q[0]),"Her birini küçük birime çevir.")},
 R=>{const a=R(3,6);return T("Hangi üç çubukla üçgen kurulamaz?",`${a}, ${a}, ${2*a+3}`,[`${a}, ${a}, ${a}`,`${a+2}, ${a+2}, ${a}`],"İki kısa çubuk uzun çubuğu geçmeli.")},
 R=>{const a=R(2,5),L=[[`${a} m`,a*100],[`${a*100-R(1,9)} cm`,0],[`${a} m ${R(1,9)} cm`,2e3]];return T("En uzun olan hangisi?",L[2][0],[L[0][0],L[1][0]],"Hepsini santimetreye çevir.")},
 R=>{const n=R(2,6);return S(`Nokta aynadan ${n} kare uzakta. Nokta simetriğinden kaç kare uzakta?`,2*n,[-n,1],"Aynanın öbür yanında da o kadar kare var.")},
 R=>{const k=sec(R,[["Köyler arası uzaklık","km",["cm","mm"]],["Düğmenin kalınlığı","mm",["m","km"]],["Sınıfın boyu","m",["km","mm"]]]);return T(`${k[0]} hangi birimle ölçülür?`,k[1],k[2],"Uzun yere büyük, küçük şeye küçük birim.")},
 R=>T("Açının kolları uzatıldı. Açı nasıl değişir?","aynı kalır",["büyür","küçülür"],"Açı, kolların açıklığıdır."),
 R=>{const L=kar(R,[["Düzlemin 4 kenarı vardır.",0],["Kare düzlemsel bir şekildir.",1],["Düzlem her yöne uzar.",1]]);return T("Hangi cümle yanlış?",L.find(q=>!q[1])[0],L.filter(q=>q[1]).map(q=>q[0]),"Düzlemin sınırı yoktur.")},
 R=>{const w=kar(R,["LALE","KOVA","MASA"]);return T("ELMA dikdörtgeninde EL kenarına hangi kenar eşittir?","MA",["LM","EA"],"Ortak köşesi olmayan, karşıdaki kenarı bul.")},
 R=>{const a=R(3,8)*5,b=R(2,4)*10;return S(`Açı ${b} derece kapandı, sonra ${b/2} derece açıldı, ${a+b/2} derece oldu. Başta kaç dereceydi?`,a+b,[-b,-b/2],"Sondan başa git, işlemleri ters çevir.")}];
/* MAYIS kalıpları: P5[tür][sınıf] = 10 kalıp (şehir, bayram teması) */
const P5=P.mayis={r:{},g:{},y:{},b:{}};
const katN=(L,ad)=>L.map((n,k)=>Array.from({length:n},(_,i)=>kut(180+(k-(L.length-1)/2)*84,132-i*12,46,12,{r:0,k:1.4,f:RK[k%5]})).join("")+Y(ad[k],180+(k-(L.length-1)/2)*84,154,16)).join("");
const teraziN=(a,b,e)=>{const d=e*14;return cz(80,80-d,280,80+d,{k:6})+`<path d="M180 82l-20 58h40Z" ${st("#e3b27a")}/>`+kut(84,56-d,48,42,{f:"#fff1d6"})+Y(a,84,56-d,22)+kut(276,56+d,48,42,{f:"#cfe8f7"})+Y(b,276,56+d,22)};
P5.r[1]=[R=>{const a=R(6,9),b=R(4,9);return S(`${a} + ${b} = ?`,a+b,[1,-1],"Önce 10'a tamamla, kalanı ekle.",0,20)},
 R=>{const a=R(12,18),b=R(4,9);return S(`${a} − ${b} = ?`,a-b,[1,-1],a-b>=10?"Birliklerden çıkar, 10 yerinde kalsın.":"Önce 10'a in, kalanı çıkar.",0,20)},
 R=>{const a=R(5,8);return S(`${a}, ${a+2}, ${a+4}, ? Sıradaki kaç?`,a+6,[-1,1],"Sayılar ikişer artıyor.",0,20)},
 R=>{const a=R(12,18);return S(`${a}, ${a-1}, ${a-2}, ? Sıradaki kaç?`,a-3,[1,-1],"Sayılar birer azalıyor.",0,20)},
 R=>{const n=R(11,19);return S(`${n}: 1 palet ve kaç tek? Bir palet 10 tuğla.`,n-10,[1,-1],"10'un üstünde kaç var?",0,20)},
 R=>{const L=kar(R,[R(6,9),R(11,13),R(15,19)]),m=Math.max(...L);return T("En büyük sayı hangisi?",m,L.filter(x=>x!==m),"Önce onluğu olan sayılara bak.")},
 R=>{const t=R(7,12),a=R(2,t-3);return S(`${a} + ? = ${t}`,t-a,[1,-1],`${ek(a,"den")} ${ek(t,"e")} kadar say.`,0,20)},
 R=>{const n=sec(R,[["on iki",12],["on yedi",17],["yirmi",20],["on dört",14],["on dokuz",19],["on bir",11]]);return T(`Hangisi ${n[0]}?`,n[1],[n[1]===20?12:n[1]%10,n[1]===11?12:n[1]===20?2:n[1]-1],"Yüksek sesle söyle, onluğu duy.")},
 R=>{const n=R(2,5);return S(`${n} direkte 2'şer bayrak var. Hepsi kaç?`,2*n,[2,-1],"İkişer say.",0,20)},
 R=>{const a=R(2,4),b=R(4,6);return S(`Asansör ${a}. katta. ${b} kat çıkarsa kaçıncı kata gelir?`,a+b,[1,-1],"Bir sonraki kattan saymaya başla.",0,20)}];
P5.g[1]=[R=>{const e=sec(R,[-1,1]);return T("Hangisi daha ağır?",e<0?"A":"B",[e<0?"B":"A","ikisi eşit"],"Aşağı inen kefe ağırdır.",teraziN("A","B",e))},
 R=>{const h=R(1,11),m=sec(R,[0,30]);return T("Saat kaç?",yk(h,m),[yk(h===11?10:h+1,m),yk(h,m?0:30)],"Uzun ibre 6'daysa buçuk.",saat(180,85,78,h,m))},
 R=>{const L=kar(R,[2,4,6,8]).slice(0,3),A=["A","B","C"],k=L.indexOf(Math.max(...L));return T("En uzun bina hangisi?",A[k],A.filter((_,i)=>i!==k),"Kat sayılarını karşılaştır.",katN(L,A))},
 R=>{const L=kar(R,["küre","küp","silindir"]),D={"küre":["topu",2],"küp":["sandik",0],silindir:["bardak",0]};return T("Bu eşya hangi cisme benzer?",L[0],[L[1],L[2]],"Köşesi var mı, yuvarlanır mı?",({küre:`<circle cx="180" cy="85" r="56" ${st("#ff9e7a",2.4)}/><path d="M126 76Q180 50 234 76M130 108Q180 134 230 108" fill="none" stroke="${INK}" stroke-width="2"/>`,"küp":`<path d="M130 60H210V140H130Z" ${st("#ffc35c",2.4)}/><path d="M130 60L160 34H240L210 60ZM210 60L240 34V114L210 140Z" ${st("#ffe08a",2.4)}/>`,silindir:`<path d="M132 46V126Q180 152 228 126V46" ${st("#a5dba0",2.4)}/><ellipse cx="180" cy="46" rx="48" ry="16" ${st("#d9f2df",2.4)}/>`})[L[0]])},
 R=>{const L=kar(R,[3,5,7,4,6]).slice(0,3),A=["top","balon","araba"],k=R(0,2);return S(`Grafikte ${A[k]} kaç oy aldı?`,L[k],[1,-1],"Sütundaki kareleri say.",katN(L,A),10)},
 R=>{const n=R(3,7);return S("Hendek kaç boru boyunda?",n,[1,-1],"Boruları uçtan uca say.",kut(180,56,n*44,22,{r:2,f:"#c98d4b"})+Array.from({length:n},(_,i)=>kut(180+(i-(n-1)/2)*44,104,44,24,{r:8,k:1.8,f:"#8fd0f0"})).join(""),20)},
 R=>{const n=R(6,8),k=R(2,n-1),d=n+1-k;return S("Yıldızlı kutu sondan kaçıncı?",d,[d===k?1:k-d,1],"Saymaya sondan başla.",Array.from({length:n},(_,i)=>kut(44+i*40,82,34,34,{k:1.8,f:"#eef8fd"})+(i===k-1?DN("yildiz",44+i*40,82,28,0):"")).join("")+Y("baş",44,126,15)+Y("son",44+(n-1)*40,126,15),20)},
 R=>{const a=R(5,8),b=R(2,a-2);return S("Her çocuğa bir top. Kaç top eksik?",a-b,[1,-1],"Topu olmayanları say.",Array.from({length:a},(_,i)=>`<circle cx="${50+i*36}" cy="48" r="12" ${st("#ffdcb8",1.8)}/><path d="M${50+i*36} 60L${39+i*36} 88H${61+i*36}Z" ${st("#cbb8f5",1.8)}/>`+(i<b?`<circle cx="${50+i*36}" cy="112" r="11" ${st("#8fd0f0",1.8)}/>`:"")).join(""),20)},
 R=>{const L=kar(R,[[5,1,1],[10,5,1],[5,5,5],[10,1],[10,5],[5,5,1,1]])[0],t=L.reduce((a,b)=>a+b);return S("Zarfta kaç lira var?",t,[1,-1],"Büyük paradan başlayıp say.",pp(L),20)},
 R=>{const n=R(1,3),h=2*n+1;return S("Bu yarımlardan kaç bütün olur?",n,[1,h],"İkişer eşleştir. Biri artar.",F.butun(0,h)(180,85,330,86),20)}];
P5.y[1]=[R=>{const a=R(8,12),b=R(3,6);return S(`Serviste ${a} işçi vardı. ${b} işçi indi. Kaç işçi kaldı?`,a-b,[1,b],"İndi: çıkar.",0,20)},
 R=>{const a=R(5,9),b=R(3,6);return S(`Filede ${a} limon vardı. Annem ${b} limon koydu. Kaç limon oldu?`,a+b,[1,-1],"Koydu: ekle.",0,20)},
 R=>{const a=R(6,9),b=R(3,5),c=R(2,4);return S(`Otoparkta ${a} araba vardı. ${b} geldi, ${c} çıktı. Kaç araba var?`,a+b-c,[c,1],"Önce ekle, sonra çıkar.",0,20)},
 R=>{const h=R(2,7),k=R(1,3);return T(`Gösteri ${ek2(yk(h,0))} başladı, ${k} saat sürdü. Ne zaman bitti?`,yk(h+k,0),[yk(h+k+1,0),yk(h+k,30)],"Kısa ibreyi ileri götür.")},
 R=>{const t=R(8,12),a=R(3,t-3);return S(`Tabakta ${t} lokum var. ${a} tanesi görünüyor. Kaç lokum örtülü?`,t-a,[1,a===t-a?-1:2*a-t],"Görünenden hepsine kadar say.",0,20)},
 R=>{const c=R(6,10),k=R(2,c-2);return S(`${c} çocuk var. ${k} külah hazır. Herkese yetmesi için kaç külah daha gerekir?`,c-k,[1,k===c-k?-1:2*k-c],"Külahtan çocuğa kadar say.",0,20)},
 R=>{const a=R(3,6),b=R(2,4);return S(`Kortejde davul baştan ${a}., sondan ${b}. çocukta. Kaç çocuk var?`,a+b-1,[1,-1],"O çocuğu iki kez sayma.",0,20)},
 R=>{const a=R(11,15),b=R(16,19);return S(`Ela'nın ${a} lirası var. Araba ${b} lira. Kaç lira eksik?`,b-a,[1,a],"Paradan fiyata kadar say.",0,20)},
 R=>{const a=R(5,9),b=R(2,4);return S(`Mavi demlik ${a}, sarı demlik ${a-b} bardak alıyor. Mavi kaç bardak fazla alır?`,b,[1,-1],"Fark soruluyor: çıkar.",0,20)},
 R=>{const k=R(6,9),z=R(3,6);return S(`Kedi ${k}. karede. Zar ${z} geldi. Hangi kareye gider?`,k+z,[-1,1],"Bir sonraki kareden say.",0,20)}];
P5.b[1]=[R=>{const g=R(0,6);return T(`Bugün ${GA[g]}. Dün hangi gündü?`,GA[(g+6)%7],[GA[(g+1)%7],GA[(g+5)%7]],"Bir gün geri git.")},
 R=>{const L=kar(R,[["kahvaltı","sabah"],["yıldızlara bakmak","gece"]])[0];return T(`${L[0]==="kahvaltı"?"Kahvaltı":"Yıldızlara bakmak"} günün hangi zamanında yapılır?`,L[1],["öğle",L[1]==="gece"?"sabah":"gece"],"Güneşi düşün.")},
 R=>{const A=kar(R,["A","B","C"]);return T(`${A[0]} kutusu, ${A[1]} kutusundan ağır. ${A[1]} kutusu, ${A[2]} kutusundan ağır. En hafif hangisi?`,A[2],[A[0],A[1]],"Üçünü sıraya diz.")},
 R=>{const A=kar(R,["top","ayı","araba"]);return T(`Rafta ${A[0]} en solda. ${A[1].replace(/^./,c=>c.toLocaleUpperCase("tr"))} onun hemen sağında. En sağda ne var?`,A[2],[A[0],A[1]],"Üç yer çiz, ikisini doldur.")},
 R=>{const w=[5,10,15,20],k=R(1,2);w[k]+=sec(R,[1,-1]);return T(`Beşer sayılıyor: ${w.join(", ")}. Hangi sayı yanlış?`,w[k],w.filter((_,i)=>i!==k).slice(0,2),"Beşer sayarken sonu 0 ya da 5 olur.")},
 R=>{const n=R(5,12);return S(`${ek(n-1,"den")} büyük, ${ek(n+1,"den")} küçük sayı hangisi?`,n,[1,-1],"İki sayının arasına bak.",0,20)},
 R=>{const q=sec(R,[["üçgen",3],["kare",4],["dikdörtgen",4]]);return T(`Bir ${q[0]} ters çevrildi. Kaç köşesi olur?`,q[1],[q[1]+1,q[1]-1],"Çevirmek şekli değiştirmez.")},
 R=>{const a=["sarı","mor"],k=sec(R,[0,1]),L=k?["sarı","mor","mor"]:["sarı","sarı","mor"],n=sec(R,[6,7,8]);return T(`Çiçekler ${L.join(", ")} diye tekrar ediyor. ${n+1}. çiçek hangi renk?`,L[n%3],[a.find(q=>q!==L[n%3]),"kırmızı"],"Takımı baştan tekrar et.")},
 R=>{const h=2*R(1,5)+1;return T(`Bu yanda kapılar ${h}, ${h+2}, ${h+4}. Hangi kapı bu yanda olamaz?`,h+5,[h+6,h+8],"Bu yanda numaralar ikişer artıyor.")},
 R=>{const L=kar(R,sec(R,[[["8 + 4 = 12",1],["9 + 5 = 13",0],["7 + 7 = 14",1]],[["8 + 6 = 15",0],["9 + 4 = 13",1],["6 + 6 = 12",1]],[["7 + 5 = 12",1],["8 + 8 = 16",1],["9 + 6 = 14",0]]]));return T("Hangi işlem yanlış?",L.find(q=>!q[1])[0],L.filter(q=>q[1]).map(q=>q[0]),"Üçünü de yeniden topla.")}];
P5.r[2]=[R=>{const a=R(2,5)*10+R(4,9),b=R(1,3)*10+R(3,9);return S(`${a} + ${b} = ?`,a+b,[-10,1],"Birlikler 10'u geçerse onluk 1 artar.",0,100)},
 R=>{const a=R(5,9)*10+R(0,5),b=R(1,3)*10+R(6,9);return S(`${a} − ${b} = ?`,a-b,[10,-1],"Birlik yetmezse bir onluk boz.",0,100)},
 R=>{const n=R(2,8)*10+sec(R,[2,3,5,7,8]);return S(`${n} hangi onluğa yuvarlanır?`,Math.round(n/10)*10,[n%10<5?10:-10,n%10<5?-10:10],"Birlik 5 ya da büyükse yukarı git.",0,100)},
 R=>{const a=R(2,5),b=R(2,5);return S(`${a} × ${b} = ?`,a*b,[b,-1],`${a} tane ${b} topla.`,0,40)},
 R=>{const b=sec(R,[2,3,4,5]),k=R(2,5);return S(`${b*k} ÷ ${b} = ?`,k,[1,-1],`${b*k} içinde kaç tane ${b} var, say.`,0,30)},
 R=>{const a=R(2,8)*10+R(1,9);return S(`${ek(a,"gen")} 10 fazlası kaçtır?`,a+10,[-9,-20],"Yalnız onluk 1 artar.",0,100)},
 R=>{const n=R(3,9);return S(`${ek(2*n,"gen")} yarısı kaçtır?`,n,[1,-1],"İki eş gruba ayır.",0,20)},
 R=>{const a=R(3,9)*10,b=R(1,2)*10;return S(`${a} − ${b} = ?`,a-b,[10,-10],"Onlukları çıkar.",0,100)},
 R=>{const k=sec(R,[3,4]),n=R(1,4);return S(`${k}'er say: `.replace("3'er","3'er").replace("4'er","4'er")+`${k*n}, ${k*(n+1)}, ${k*(n+2)}, ?`,k*(n+3),[1,-1],`Her adımda ${k} ekle.`,0,40)},
 R=>{const h=R(1,3),d=R(1,6);return S(`${7*h+d} gün, ${h} hafta ve kaç gündür?`,d,[1,-1],"Haftaları yedişer ayır.",0,30)}];
P5.g[2]=[R=>{const m=sec(R,[15,45]);let h=R(1,10);if(m===45&&h===8||m===15&&h===3)h=5;return T("Saat kaç?",yk(h,m),[yk(h,60-m),yk(h+1,m)],"Uzun ibre 3'te 15, 9'da 45 dakikayı gösterir.",saat(180,85,78,h,m))},
 R=>{const n=R(2,6),k=sec(R,[2,5]);return S(`Bir yıldız ${k} kişi. Kaç kişi seçmiş?`,n*k,[-k,k],`Yıldızları ${k===2?"ikişer":"beşer"} say.`,yigin("yildiz",n,180-(n-1)*24,85,8,48,0),40)},
 R=>{const n=R(8,19);return S("Çetelede kaç var?",n,[1,-5],"Demetleri beşer say.",ct(n),100)},
 R=>{const p=R(1,3);return T("Pastanın ne kadarı duruyor?",["çeyreği","yarısı","üç çeyreği"][p-1],["çeyreği","yarısı","üç çeyreği"].filter((_,i)=>i!==p-1),"Dört eş parça var, boyalıları say.",dilim(4,p))},
 R=>{const a=R(1,3),b=a+R(4,6);return S("Balık kaç santimetre?",b-a,[a,-1],"Bitişten başlangıcı çıkar.",cet(a,b,10),20)},
 R=>{const g=R(1,17);return S("Boyalı günden 2 hafta sonra ayın kaçı olur?",g+14,[-7,1],"İki satır aşağı in.",F.aytk(31,5,[g])(180,85,300,168),31)},
 R=>{const L=kar(R,[["üçgen",3],["kare",4],["beşgen",5],["altıgen",6]])[0];return S("Bu levha için kaç çubuk gerekir?",L[1],[1,-1],"Her kenar bir çubuk.",sekN(L[0],180,85,64),20)},
 R=>{const r=R(2,4),c=R(3,5);return S("Tepside kaç kurabiye var?",r*c,[c,-1],"Bir sırayı say, sıra sayısıyla çarp.",ort("kurabiye",r,c,38,0),40)},
 R=>{const n0=R(3,5);return S("Her adımda 2 kare ekleniyor. 4. adımda kaç kare olur?",n0+6,[-2,1],"Üçüncü adımdan 2 fazla.",[0,1,2].map(k=>{const n=n0+2*k;return Array.from({length:n},(_,i)=>kut(70+k*110-((Math.ceil(n/2)-1)*8)+(i%Math.ceil(n/2))*16,104-Math.floor(i/Math.ceil(n/2))*16,16,16,{r:0,k:1.4,f:RK[k]})).join("")+Y((k+1)+". adım",70+k*110,134,15)}).join(""),20)},
 R=>{const x=R(1,3),y=R(1,2);return S("Mavi noktadan eve kaç kare gidilir?",x+y+1,[-1,1],"Çizgideki her kareyi say.",(()=>{const u=34,X=i=>112+i*u,V=j=>136-j*u,a=x+1;let s="";for(let i=0;i<5;i++)for(let j=0;j<4;j++)s+=kut(X(i),V(j),u,u,{r:0,k:1.3});s+=cz(X(0),V(0),X(a),V(0),{k:4,c:"#e0651f"})+cz(X(a),V(0),X(a),V(y),{k:4,c:"#e0651f"});return s+`<circle cx="${X(0)}" cy="${V(0)}" r="9" ${st("#8fd0f0",2)}/><path d="M${X(a)-10} ${V(y)+9}V${V(y)-2}L${X(a)} ${V(y)-11}L${X(a)+10} ${V(y)-2}V${V(y)+9}Z" ${st("#ffc35c",2)}/>`})(),20)}];
P5.y[2]=[R=>{const k=sec(R,[40,45,48,50]),o=R(20,34);return S(`Gezi otobüsünde ${k} koltuk var. ${o} öğrenci oturdu. Kaç koltuk boş?`,k-o,[10,-1],"Hepsinden oturanları çıkar.",0,100)},
 R=>{const f=R(3,8)*5,v=f<=20?sec(R,[50]):50;return S(`Oyuncak ${f} lira. ${v} lira veren kaç lira para üstü alır?`,v-f,[5,-5],`${ek(f,"den")} ${ek(v,"e")} kadar say.`,0,100)},
 R=>{const k=sec(R,[2,3,4,5]),n=R(3,5);return S(`${n*k} lokum ${k}'erli kutulara konuyor. Kaç kutu gerekir?`.replace("2'erli","2'şerli"),n,[1,-1],"Kutu kutu ayırıp say.",0,30)},
 R=>{const h=R(7,10),m=sec(R,[0,15,30]);return T(`Otobüs ${ek2(yk(h,m))} kalktı, yolculuk yarım saat sürdü. Ne zaman vardı?`,yk(h+Math.floor((m+30)/60),(m+30)%60),[yk(h+1,(m+30)%60===0?30:m),yk(h,m===0?15:m===15?30:45)].map((q,i,A)=>q),"Yarım saat 30 dakikadır.")},
 R=>{const t=R(6,9)*10,a=R(2,4)*5;return S(`${t} santimetrelik elbise ${a} santimetre kısaltıldı. Yeni boyu kaç santimetre?`,t-a,[10,-5],"Kısaldı: çıkar.",0,100)},
 R=>{const a=R(8,14),f=2*R(1,3);return S(`Üst kasada ${a+f}, altta ${a} meyve var. Eşit olsun diye kaç meyve taşınmalı?`,f/2,[f/2,1],"Farkı bul, yarısını taşı.",0,30)},
 R=>{const a=R(2,4)*10,b=R(1,2)*10,c=R(1,3)*10;return S(`Depoda ${a} kitap vardı. Sabah ${b}, akşam ${c} kitap geldi. Kaç kitap oldu?`,a+b+c,[-10,10],"Onar onar ekle.",0,100)},
 R=>{const n=R(5,9);return S(`Sofrada ${2*n+1} misafir var. Bir sırada 2 kişi oturuyor. Herkese kaç sıra gerekir?`,n+1,[-1,1],"Artan misafir için bir sıra daha.",0,30)},
 R=>{const r=R(3,4),c=R(4,5),y=R(2,6);return S(`Tepside ${r} sıra, her sırada ${c} kurabiye var. ${y} tanesi yendi. Kaç kurabiye kaldı?`,r*c-y,[y,-1],"Önce hepsini bul, sonra çıkar.",0,30)},
 R=>{const g=R(8,13);return S(`Kamp 3 hafta sürüyor. ${g} gün geçti. Kaç gün kaldı?`,21-g,[1,-1],"3 hafta 21 gündür.",0,30)}];
P5.b[2]=[R=>{const x=R(2,4),y=R(1,3);return T(`Robot ${x} sağ, ${y} yukarı gitti. Hangi yol aynı yere götürür?`,`${y} yukarı, ${x} sağ`,[`${x} yukarı, ${y} sağ`.replace(x===y?`${x} yukarı, ${y} sağ`:"","")||`${x+1} sağ, ${y+1} yukarı`,`${x} sol, ${y} yukarı`],"Adımların sırası değişebilir, yönü değişmez.")},
 R=>{const z=sec(R,["L","F","N"]),L=kar(R,["A","T","M","H"]);return T("Hangi harfi dik ortadan katlayınca iki yanı eş olmaz?",z,L.slice(0,2),"Harfin sağını ve solunu karşılaştır.")},
 R=>{const m=R(0,11),k=R(2,3);return T(`Şimdi ${AYA[m]} ayındayız. ${k} ay sonra hangi ay olur?`,AYA[(m+k)%12],[AYA[(m+k+1)%12],AYA[(m+1)%12]],"Ayları sırayla say.")},
 R=>{const L=kar(R,[["küp",6],["silindir",2]])[0];return L[0]==="küp"?S("Bir küpün kaç yüzü var?",6,[-2,2],"Üstü ve altı da say.",0,20):S("Bir silindirin kaç daire yüzü var?",2,[-1,1],"Altına ve üstüne bak.",0,20)},
 R=>{const p=kar(R,[2,3,4,6,7,8]).slice(0,3).sort((a,b)=>b-a);return T(`${kar(R,p).join(", ")} rakamlarından ikisiyle kurulan en büyük sayı kaçtır?`,p[0]*10+p[1],[p[1]*10+p[0],p[0]*10+p[2]],"En büyük rakamı onluklara koy.")},
 R=>{const a=2*R(3,9)+1,b=2*R(3,9)+R(0,1),t=(a+b)%2;return T(`${a} ile ${b} toplanınca sonuç nasıl olur?`,t?"tek":"çift",[t?"çift":"tek","hem tek hem çift"],"Sonucun birler basamağına bak.")},
 R=>{const a=R(3,6)*10,L=kar(R,[a-3,a+4,a+6]);return T(`Hangi sayı ${ek(a,"e")} yuvarlanmaz?`,a+6,[a-3,a+4],"Her sayının en yakın onluğunu bul.")},
 R=>{const q=sec(R,[["2'şer","5'er",10,-5],["2'şer","3'er",6,-3],["3'er","4'er",12,-4],["3'er","5'er",15,-5]]);return S(`İki işçi 0'dan başlıyor. Biri ${q[0]}, öteki ${q[1]} sayıyor. İlk ortak sayı kaç?`,q[2],[q[3],2],"İki sırayı yan yana yaz.",0,30)},
 R=>{const L=kar(R,sec(R,[[["1 yarım = 2 çeyrek",1],["3 çeyrek = 1 bütün",0],["2 yarım = 1 bütün",1]],[["4 çeyrek = 1 bütün",1],["2 yarım = 1 bütün",1],["1 yarım = 3 çeyrek",0]],[["2 çeyrek = 1 bütün",0],["4 yarım = 2 bütün",1],["1 yarım = 2 çeyrek",1]]]));return T("Hangisi yanlış?",L.find(q=>!q[1])[0],L.filter(q=>q[1]).map(q=>q[0]),"Bir bütünde 4 çeyrek var.")},
 R=>{const n=R(3,7),b=R(2,8);return T(`${n} paket ve ${b} tek kitap hangi sayıdır? Bir paket 10 kitap.`,n*10+b,[b===n?n*10+b+10:b*10+n,n+b],"Paketler onluk, tekler birlik.")}];
// MAYIS 3-4. sınıf (KAGIT2.Z: ekM34, ekN34; soru_nisan yardımcıları: Zg, QQ, cokg, cism, tnk, acg, mts, kms, cms)
const ROM=n=>[[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]].reduce((s,[v,t])=>{while(n>=v){s+=t;n-=v}return s},""),kgs=g=>{const k=Math.floor(g/1000),r=g%1000;return(k?k+" kg":"")+(k&&r?" ":"")+(r||!k?r+" g":"")},sut5=(L,a,s)=>Zg().sut(QQ(20,4,320,160),L,a,s),izg5=(c,r,u,f)=>Array.from({length:c*r},(_,i)=>`<rect x="${180+(i%c-c/2)*u}" y="${85+(Math.floor(i/c)-r/2)*u}" width="${u}" height="${u}" ${st(f?f(i%c,Math.floor(i/c)):"#ffe9bd",1.4)}/>`).join(""),dai5=(x,q,p,r)=>kesSek(x,85,r||140,r||140,p,q,"daire",0),bos4=n=>{const s=String(n);return s.length>3?s.slice(0,-3)+" "+s.slice(-3):s};
P5.r[3]=[R=>{const a=R(12,24),b=R(3,4);return S(`${a} × ${b} = ?`,a*b,[-b*(a%10||1),b],"Onluğu ve birliği ayrı çarp, topla.",0,1000)},
 R=>{const a=R(4,9),b=R(6,9);return S(`${a*b} ÷ ${a} = ?`,b,[1,-1],`${a} kere kaç ${a*b} eder?`,0,99)},
 R=>{const a=R(23,78);return S(`${a} + ? = 100`,100-a,[10,-1],"Önce onluğa, sonra 100'e tamamla.",0,99)},
 R=>{const a=R(12,60);return S(`${a} × 10 = ?`,a*10,[-9*a,100],"10 ile çarpınca sona bir sıfır gelir.",0,1000)},
 R=>{const a=R(4,8)*100+R(10,99),b=R(1,3)*100+R(1,9)*10;return S(`${a} − ${b} = ?`,a-b,[100,-10],"Yüzlük, onluk ve birlikleri ayrı ayrı çıkar.",0,1000)},
 R=>{const y=R(2,9),o=R(1,9),b=R(0,9);return S(`${100*y+10*o+b} sayısında onlar basamağının değeri kaçtır?`,10*o,[-9*o,90*o],"Onlar basamağındaki rakamı 10 ile çarp.",0,1000)},
 R=>{const a=R(2,8)*100+R(12,88);return S(`${a} en yakın hangi yüzlüğe yuvarlanır?`,Math.round(a/100)*100,[100,-100],"Onlar basamağı 5 ya da daha büyükse yukarı yuvarla.",0,1000)},
 R=>{const d=sec(R,[10,20,25,50]),a=R(1,6)*d+100;return S(`${a}, ${a+d}, ${a+2*d}, ? Sıradaki sayı kaç?`,a+3*d,[-d,10],"Kaçar arttığını bul.",0,1000)},
 R=>{const b=sec(R,[2,3,4,5]),a=R(3,7);return S(`${ek(a*b,"gen")} 1/${b} kadarı kaçtır?`,a,[1,b],`${ek(b,"e")} böl.`,0,99)},
 R=>{const n=R(4,19);return T(`${n} sayısı Romen rakamıyla nasıl yazılır?`,ROM(n),[ROM(n+1),ROM(n-1)],"X 10, V 5, I 1. Soldaki küçük işaret çıkarılır.")}];
P5.g[3]=[R=>{const L=kar(R,[5,10,15,20,25,30]).slice(0,4),A=["pazartesi","salı","çarşamba","perşembe"],k=R(0,3);return S(`Grafikte ${A[k]} günü kaç bisiklet kiralandı?`,L[k],[5,-5],"Sütunun ucundan yandaki sayılara git.",sut5([["Pzt",L[0]],["Sal",L[1]],["Çar",L[2]],["Per",L[3]]],5,30),99)},
 R=>{const c=R(4,7),r=R(3,4);return S("Şeklin alanı kaç birim karedir?",c*r,[-(c*r-c-r),c],"Bir sırayı say, sıra sayısıyla çarp.",izg5(c,r,34),99)},
 R=>{const q=sec(R,[2,3,4,6,8]);return T("Pastanın boyalı kısmı hangi kesirdir?",`1/${q}`,[`1/${q+1}`,`1/${q===2?5:q-1}`],"Altına bütün dilimlerin sayısını yaz.",dai5(180,q,1))},
 R=>{const k=R(0,2),y=85,o=(x,d)=>`<path d="M${x} ${y}l${-12*d}-8v16Z" fill="${INK}"/>`,n=x=>`<circle cx="${x}" cy="${y}" r="6" fill="${INK}"/>`;return T("Bu çizginin adı nedir?",["doğru parçası","ışın","doğru"][k],["doğru parçası","ışın","doğru"].filter((_,i)=>i!==k),"Uçlarına bak: nokta biter, ok sürer.",cz(60,y,300,y,{k:4})+(k===2?o(60,-1):n(60))+(k===0?n(300):o(300,1)))},
 R=>{const k=sec(R,[["kare",4],["dikd",2],["ucgen",3]]);return S("Şekil kaç farklı yerden katlanınca yarıları üst üste gelir?",k[1],k[1]===4?[-2,-1]:[1,2],"Ortadan ve köşeden katlamayı düşün.",cokg(k[0],{k:k[0]==="ucgen"?["5","5","5"]:0}),9)},
 R=>{const h=R(1,10),k=sec(R,[15,30,45]);return T("Saat kaç?",yk(h,k),[yk(h+1,k),yk(h,k===30?15:60-k)],"Kısa kol saati, uzun kol dakikayı gösterir.",saat(180,85,78,h,k))},
 R=>{const v=R(1,3);return S("Kaptaki limonata kaç yarım litre eder?",2*v,[-v,1],"Her litrede 2 yarım var.",tnk(3,1,v,{c:"#ffe08a",br:" L"}),9)},
 R=>{const k=sec(R,[["yüzü",6],["köşesi",8],["ayrıtı",12]]);return S(`Kutunun kaç ${k[1]===6?"yüzü":k[0]} var?`,k[1],k[1]===8?[-2,4]:k[1]===6?[2,6]:[-4,-6],"Arkada kalanları da say.",cism("kup"),20)},
 R=>{const g=R(3,20);return S("Boyalı günden 10 gün sonra ayın kaçı olur?",g+10,[-3,1],"Bir satır in, 3 gün daha say.",F.aytk(31,0,[g])(180,85,300,164),31)},
 R=>{const a=R(3,6),b=R(4,7);return S("Tepside kaç lokum var?",a*b,[a,-b],"Sıraları çarp.",ort("lokum",a,b,Math.min(34,150/a),1),99)}];
P5.y[3]=[R=>{const k=R(3,5),y=sec(R,[10,20]),d=R(8,28);return S(`Otopark ${k} katlı, her katta ${y} yer var. ${d} yer dolu. Kaç yer boş?`,k*y-d,[d,10],"Önce çarp, sonra dolu olanı çıkar.",0,1000)},
 R=>{const n=R(3,8),r=R(4,6);return S(`${n*r} kitap ${r} rafa eşit dağıtıldı. Bir rafa kaç kitap kondu?`,n,[1,-1],"Raf sayısına böl.",0,99)},
 R=>{const a=R(3,9)*5,b=R(5,9)*5,h=R(8,11);return T(`Otobüs ${ek2(yk(h,a))} kalktı, yolculuk ${b} dakika sürdü. Kaçta vardı?`,saatle(h*60+a+b),[saatle(h*60+a+b+10),saatle(h*60+a+b-15)],"Önce saat başına kadar, sonra kalanı ekle.")},
 R=>{const a=R(3,8)*10,b=R(2,5)*10;return S(`Ela ${a} TL'lik kitap ve ${b} TL'lik defter aldı. 200 TL verdi. Kaç TL geri aldı?`,200-a-b,[b,-10],"Önce ikisini topla.",0,1000)},
 R=>{const q=sec(R,[2,3,4]),n=q*R(4,8);return S(`Satıcının ${n} balonu vardı, 1/${q} kadarını sattı. Kaç balonu kaldı?`,n-n/q,[-1,1],"Satılanı bul, hepsinden çıkar.",0,99)},
 R=>{const s=R(3,6),f=R(4,9),e=R(3,8);return S(`Gösteride ${s} saf, her safta ${f} çocuk var. ${e} çocuk daha geldi. Kaç çocuk oldu?`,s*f+e,[-e,s],"Önce safları çarp.",0,99)},
 R=>{const m=R(2,5),k=R(3,18)*5;return S(`${m} metre kumaştan ${k} santimetre kesildi. Kaç santimetre kaldı?`,100*m-k,[k,-100],"Metreyi santimetre yap, çıkar.",0,1000)},
 R=>{const a=R(3,6)*100,b=R(1,3)*50+100;return S(`Çantada ${a} gram kitap, ${b} gram defter var. 1 kilograma kaç gram kaldı?`,1000-a-b,[100,b],"1 kilogram 1000 gram. Topla, çıkar.",0,1000)},
 R=>{const g=R(24,28),n=R(9,13);return S(`Boya işi ${g} Mayıs'ta başladı, ${n} gün sürdü. Mayıs 31 gün. Haziranda kaç gün çalışıldı?`,n-(32-g),[1,2],"Mayısta kalan günleri say, başlama günü de sayılır.",0,31)},
 R=>{const d=R(4,8),t=R(1,9);return S(`Ela dansı 1 dakika ${d*5} saniyede, Can ${60+d*5+t} saniyede bitirdi. Kaç saniye fark var?`,t,[1,5],"Ela'nın süresini saniyeye çevir.",0,99)}];
P5.b[3]=[R=>{const L=kar(R,[2,3,4,5,6,8,10]).slice(0,3),m=Math.min(...L);return T("En büyük kesir hangisidir?",`1/${m}`,L.filter(x=>x!==m).map(x=>`1/${x}`),"Dilim sayısı azsa dilim büyüktür.")},
 R=>{const k=R(2,5),n=R(2,4),d=k*n;return T(`Robot ${d} kare gidecek. Hangi kod doğru?`,`${k} kez tekrarla: ${n} ileri`,[`${k+1} kez tekrarla: ${n} ileri`,`${k} kez tekrarla: ${n+1} ileri`],"Tekrar sayısını adımla çarp.")},
 R=>{const b=R(3,7),a=R(4,9),c=R(5,15);return S(`Bir sayıyı ${b} ile çarptım, ${c} ekledim, ${a*b+c} buldum. Sayı kaçtı?`,a,[1,-1],"Sondan başa git: çıkar, sonra böl.",0,99)},
 R=>{const L=kar(R,[["8 × 7 = 56",1],["6 × 9 = 52",0],["7 × 7 = 49",1]]);return T("Hangi işlem yanlış?",L.find(q=>!q[1])[0],L.filter(q=>q[1]).map(q=>q[0]),"Üçünü de yeniden çarp.")},
 R=>{const a=R(2,5);return T("Alanı 12 birim kare olan dikdörtgen hangisidir?","4'e 3",["5'e 2","6'ya 3"],"İki kenarı çarp.")},
 R=>{const s=R(2,8),d=sec(R,[20,25,50]),b=s*50+100,L=[0,1,2,3].map(i=>b+i*d),k=R(1,2),w=L.slice();w[k]+=5;return T(`Sayılar hep ${d} artıyor: ${w.join(", ")}. Hangisi yanlış?`,w[k],w.filter((_,i)=>i!==k&&i),`Her sayıya ${d} ekle.`)},
 R=>{const L=kar(R,[["kedi: 4 kilogram",1],["kalem: 5 kilogram",0],["yumurta: 60 gram",1]]);return T("Hangi etiket yanlış?",L.find(q=>!q[1])[0],L.filter(q=>q[1]).map(q=>q[0]),"Elinde tuttuğunu düşün.")},
 R=>{const r=kar(R,[1,2,3,4,5,6,7,8,9]).slice(0,3).sort((a,b)=>b-a);return S(`${kar(R,r).join(", ")} rakamlarıyla kurulan en büyük sayı kaçtır?`,+r.join(""),[+(""+r[0]+r[2]+r[1])-+r.join(""),+(""+r[1]+r[0]+r[2])-+r.join("")],"En büyük rakamı en sola yaz.",0,1000)},
 R=>{const n=sec(R,[24,36,40]),D={24:[6,[5,7]],36:[9,[8,7]],40:[8,[6,7]]}[n];return T(`${n} kitap artmadan dağılacak. Kaç raf uygundur?`,D[0],D[1],"Hangisine bölünce kalan 0?")},
 R=>{const e=R(1,3);return T("Çevresi 20 metre olan parkta hangi kenarlar olabilir?",`${10-e} m ve ${e} m`,[`${20-e} m ve ${e} m`,`${10-e} m ve ${e+1} m`],"Bir uzun, bir kısa kenar toplamı 10.")}];
P5.r[4]=[R=>{const a=R(12,28),b=R(11,19);return S(`${a} × ${b} = ?`,a*b,[-a,b],"Birini onluk ve birliğe ayır, çarp, topla.")},
 R=>{const b=R(3,6),s=R(12,Math.floor(96/b));return S(`${b*s} ÷ ${b} = ?`,s,[1,-10],"Önce onlukları, sonra birlikleri böl.")},
 R=>{const a=R(12,95),k=sec(R,[10,100]);return S(`${a} × ${k} = ?`,a*k,[-(a*k)+a*(k===10?100:10),k],`Sona ${k===10?"bir":"iki"} sıfır gelir.`)},
 R=>{const p=R(7,12),a=R(1,3),b=R(2,p-a-1);return T(`${a}/${p} + ${b}/${p} = ?`,`${a+b}/${p}`,[`${a+b}/${2*p}`,`${a+b+1}/${p}`],"Payda aynı kalır, payları topla.")},
 R=>{const b=sec(R,[3,4,5,6]),p=R(2,b-1),k=R(3,7);return S(`${ek(b*k,"gen")} ${p}/${b} kadarı kaçtır?`,p*k,[-(p-1)*k,1],`${ek(b,"e")} böl, ${p} ile çarp.`)},
 R=>{const b=R(3,6),t=R(1,3),p=R(1,b-1);return T(`${t*b+p}/${b} kesri tam sayılı nasıl yazılır?`,`${t} tam ${p}/${b}`,[`${t+1} tam ${p}/${b}`,`${t} tam ${p}/${b+1}`],"Payın içinde kaç bütün olduğunu bul.")},
 R=>{const a=R(12,48)*100+R(1,9)*10,b=R(11,29)*100;return S(`${bos4(a)} + ${bos4(b)} = ?`,a+b,[100,-1000],"Basamakları alt alta getir.")},
 R=>{const a=R(1,8)*1000+R(1,9)*100+R(1,9)*10;return S(`${bos4(a)} en yakın hangi binliğe yuvarlanır?`,Math.round(a/1000)*1000,[1000,-1000],"Yüzler basamağı 5 ya da daha büyükse yukarı yuvarla.")},
 R=>{const a=R(1,4),b=R(1,19)*50;return S(`${a} litre ${b} mililitre kaç mililitredir?`,1000*a+b,[-900*a,1000],"1 litre 1000 mililitredir.")},
 R=>{const b=R(5,9),k=R(4,9),r=R(1,b-1);return S(`${b*k+r} ÷ ${b} işleminde kalan kaçtır?`,r,[1,2],`${ek(b,"gen")} katlarından en yakınını bul.`)}];
P5.g[4]=[R=>{const s=[0,1,2].map(()=>R(1,4)*10),t=s.map(x=>x+R(0,1)*10+(x<20?10:0)),k=R(0,2),A=["Pazartesi","Salı","Çarşamba"];return S(`${A[k]} günü sabah ve akşam toplam kaç araba var?`,s[k]+t[k],[10,-10],"İki sütunu da oku, topla.",Zg().anah(120,12,["Sabah","Akşam"])+Zg().sut(QQ(20,22,320,144),A.map((a,i)=>[a,[s[i],t[i]]]),10,60))},
 R=>{const c=R(5,8),r=R(3,5);return S("Dikdörtgenin alanı kaç birim karedir?",c*r,[c,-r],"İki kenarı çarp.",izg5(c,r,30))},
 R=>{const a=sec(R,[40,50,70,110,130,140]);return S("Açı kaç derecedir?",a,[180-2*a,10],"Alttaki kol 0'da. Önce dar mı, geniş mi diye bak.",Zg().ilet(180,142,118,a))},
 R=>{const w=R(4,7),h=R(3,4),a=R(1,w-2),b=R(1,h-1);return S("Girintili şeklin çevresi kaç birimdir?",2*(w+h),[-(a+b),2],"Dışarıya bakan bütün kenarları say.",Array.from({length:w*h},(_,i)=>{const x=i%w,y=Math.floor(i/w);return x>=w-a&&y<b?"":`<rect x="${180+(x-w/2)*34}" y="${85+(y-h/2)*34}" width="34" height="34" ${st("#ffe9bd",1.4)}/>`}).join(""))},
 R=>{const q=R(4,8),p=R(1,q-1);return T("Bayrak sayı doğrusunda hangi kesirde?",`${p}/${q}`,[`${p}/${q+1}`,p+1<q?`${p+1}/${q}`:`${p-1||2}/${q}`],"0 ile 1 arasındaki aralıkları say.",(X=>cz(40,100,320,100,{k:3.4})+Array.from({length:q+1},(_,i)=>cz(X(i),90,X(i),110,{k:2.2})).join("")+Y(0,40,130,18)+Y(1,320,130,18)+cz(X(p),100,X(p),50,{k:2.6})+`<path d="M${X(p)} 50l24 9l-24 9Z" fill="#ff9e7a" stroke="${INK}" stroke-width="1.8"/>`)(i=>40+280*i/q))},
 R=>{const q=sec(R,[3,4,5,6]),p=R(1,q-1);return T("Boyalı kısım tam sayılı kesirle nasıl yazılır?",`1 tam ${p}/${q}`,[`2 tam ${p}/${q}`,`1 tam ${p+1<q?p+1:p-1}/${q}`],"Dolu daire 1 bütün. Ötekinin dilimlerini say.",dai5(105,q,q,130)+dai5(255,q,p,130))},
 R=>{const v=R(2,9)*100;return S("Kapta kaç mililitre su var?",v,[100,-100],"Her çizgi 100 mililitre.",tnk(1000,100,v,{yaz:[500,1000]}))},
 R=>{const k=sec(R,[["eşkenar",["8","8","8"],"ucgen"],["ikizkenar",["5","9","9"],"ikiz"],["çeşitkenar",["9","6","7"],"cesit"]]);return T("Çatının üçgeni hangi türdendir?",k[0],["eşkenar","ikizkenar","çeşitkenar"].filter(x=>x!==k[0]),"Kaç kenarı eş?",cokg(k[2],{k:k[1]}))},
 R=>{const h=R(1,10),m=R(1,11)*5;return T("Saat 20 dakika sonra kaç olur?",saatle(h*60+m+20),[saatle(h*60+m+10),saatle(h*60+m+80)],"Önce şimdiki saati oku.",saat(180,85,78,h,m))},
 R=>{const H=kar(R,Array.from({length:16},(_,i)=>[i%4,Math.floor(i/4)])).slice(0,5),k=R(1,3),L=H.concat(H.slice(0,k).map(([x,y])=>[7-x,y]));return S("Simetrik olsun diye sağ yana kaç kare daha boyanmalı?",5-k,[1,k],"Sol yandaki kareleri say, sağda olanları çıkar.",izg5(8,4,34,(x,y)=>L.some(q=>q[0]===x&&q[1]===y)?"#cbb8f5":"#fff")+cz(180,12,180,158,{k:3.4,c:"#e0651f",d:"7 5"}))}];
P5.y[4]=[R=>{const y=sec(R,[6,8]),g=R(3,6),r=R(1,y-1);return S(`${g*y+r} kişi ${y} kişilik minibüslere binecek. Kimse kalmasın diye en az kaç minibüs gerekir?`,g+1,[-1,1],"Böl. Artan kişiler için bir minibüs daha.")},
 R=>{const h=R(13,17),m=R(3,10)*5,a=R(5,9)*5,b=R(3,6)*5;return T(`Gösteri ${ek2(yk(h,m))} başladı. ${a} dakika dans, ${b} dakika şarkı var. Kaçta biter?`,saatle(h*60+m+a+b),[saatle(h*60+m+a+b+10),saatle(h*60+m+a)],"Önce süreleri topla.")},
 R=>{const n=sec(R,[48,56,64,72]),p=R(3,7);return S(`Apartmanda ${n} pencere var. ${p}/8 kadarı yandı. Kaç pencere karanlık kaldı?`,n-n/8*p,[n/8,-1],"Yananları bul, hepsinden çıkar.")},
 R=>{const u=2*R(4,7),k=2*R(2,3);return S(`Kenarları ${u} m ve ${k} m olan parkın çevresine 2 metrelik çit parçaları konacak. Kaç parça gerekir?`,u+k,[u,-k+1||1],"Çevreyi bul, 2'ye böl.")},
 R=>{const a=R(6,9),b=R(4,6),k=R(3,9);return S(`Mutfağın kenarları ${a} ve ${b} birim. Her birime 1 karo. Elde ${a*b-k} karo var. Kaç karo eksik?`,k,[1,b],"Alanı bul, eldekini çıkar.")},
 R=>{const t=R(8,12),d=R(12,20),v=R(20,50);return S(`Fırında ${t} tepsi, her tepside ${d} simit var. ${v} simit satıldı. Kaç simit kaldı?`,t*d-v,[v,-10],"Önce çarp, sonra çıkar.")},
 R=>{const a=R(12,24)*50,b=R(11,19)*50;return T(`Kurye önce ${a}, sonra ${b} metre gitti. Toplam ne kadar gitti?`,kms(a+b),[kms(a+b+100),kms(a+b-1000>0?a+b-1000:a+b+1000)],"Topla, 1000 metreyi 1 kilometre yap.")},
 R=>{const a=R(1,3),b=R(2,9)*50,c=R(3,9)*50;return T(`Çantada ${kgs(a*1000+b)} kitap ve ${c} g defter var. Hepsi ne kadar?`,kgs(a*1000+b+c),[kgs(a*1000+b+c+100),kgs(a*1000+b+c+1000)],"Gramları topla. 1000 olursa kilograma ekle.")},
 R=>{const a=R(20,45)*100+50,b=R(11,18)*100;return S(`Müzeye cumartesi ${bos4(a)}, pazar ondan ${bos4(b)} az kişi geldi. Pazar kaç kişi geldi?`,a-b,[100,-1000],"Az: çıkar.")},
 R=>{const n=R(8,12)*10,i=R(3,5)*10,b=R(1,2)*10;return S(`Metroda ${n} kişi vardı. ${i} kişi indi, ${b} kişi bindi. Sonra yarısı indi. Kaç kişi kaldı?`,(n-i+b)/2,[(n-i+b)/2,-10],"Adım adım yaz: in, bin, yarısı.")}];
P5.b[4]=[R=>{const p=R(7,12),L=kar(R,[1,2,3,4,5,6]).slice(0,3),m=Math.max(...L);return T("En büyük kesir hangisidir?",`${m}/${p}`,L.filter(x=>x!==m).map(x=>`${x}/${p}`),"Paydalar aynı: paylara bak.")},
 R=>{const p=R(2,4),L=kar(R,[5,6,8,9,10]).slice(0,3),m=Math.min(...L);return T("En büyük kesir hangisidir?",`${p}/${m}`,L.filter(x=>x!==m).map(x=>`${p}/${x}`),"Paylar aynı: az dilimli pastanın dilimi büyüktür.")},
 R=>{const a=R(10,20)*10,L=[a,a-20,a-10,a-30,a-20];return S(`Sayılar 20 azalıp 10 artıyor: ${L.join(", ")}, ? Sıradaki kaç?`,a-40,[30,10],"Son adım artmaydı, şimdi azalma.")},
 R=>{return T("Alanları eşit iki saha var. Çevreleri için ne söylenir?","farklı olabilir",["hep eşittir","hep farklıdır"],"6'ya 2 ile 4'e 3 sahayı dene.")},
 R=>{const k=R(5,9);return S(`Karenin alanı ${k*k} birim kare. Çevresi kaç birimdir?`,4*k,[k,-k],"Önce kenarı bul: hangi sayı kendisiyle çarpıldı?")},
 R=>{const L=kar(R,[["3 kg 40 g = 3040 g",1],["2 km 5 m = 2500 m",0],["1 L 50 mL = 1050 mL",1]]);return T("Hangisi yanlış?",L.find(q=>!q[1])[0],L.filter(q=>q[1]).map(q=>q[0]),"Bin birimle başla, kalanı ekle.")},
 R=>{const g=R(8,20),n=R(2,3);return S(`Bayram ${g} Mayıs'ta. ${n} hafta önce hazırlık başlarsa kaç gün hazırlanılır?`,7*n,[7,-n],"1 hafta 7 gün.")},
 R=>{const b=R(6,9),a=R(4,8),c=R(2,5)*10;return S(`Bir sayıyı ${ek(b,"e")} böldüm, ${c} ekledim, ${a+c} buldum. Sayı kaçtı?`,a*b,[b,-b],"Sondan başa git: çıkar, sonra çarp.")},
 R=>{const n=R(12,48)*1000+R(1,9)*100+R(10,99);return S(`${bos4(n)} sayısının binler bölüğünde hangi sayı var?`,Math.floor(n/1000),[n%1000-Math.floor(n/1000),1],"Sağdan üç rakam ayır.")},
 R=>{const q=sec(R,[5,6,8,9]),p=R(2,q-2);return T(`Pankartın ${p}/${q} kadarı boyandı. Kalan hangi kesir?`,`${q-p}/${q}`,[`${q-p+1}/${q}`,`${q-p}/${q-1}`],"Bütün, pay ile paydanın eşit olduğu kesirdir.")}];
/*AY-SON*/
P.uret=(t,g,tohum,ay)=>{let h=2166136261;for(const c of t+g+"|"+tohum)h=Math.imul(h^c.charCodeAt(0),16777619);const rnd=()=>{h=Math.imul(h^h>>>15,2246822519)+0x9e3779b9|0;let x=h;x=Math.imul(x^x>>>13,3266489909);return((x^x>>>16)>>>0)/4294967296};rnd();const R=(a,b)=>b<a?a:a+Math.floor(rnd()*(b-a+1));
 return({2:P2,3:P3,4:P.nisan,5:P.mayis}[ay]||P)[t][g].map(f=>{const s=f(R);s.s=kar(R,[s.a].concat(s.y.slice(0,2)));return s})};
})();

/* Ay sonu veli raporu + 10 pekiştirme sorusu (ekranda ve kâğıtta). Kaynak: store.olc (ilk oynanış), yoksa store.days. */
;(function(){"use strict";try{
if(window.SAYIGO_RAPOR)return;const Q=window.SAYIGO_SORU,YIL="2027";let AY=1,AYAD="Ocak",GUN=31,GID,TG,turu;
const TUR={r:{ad:"Rakamsal",ac:"Sayılar ve işlemler",ev:"Alışverişte ve oyunda kısa hesaplar yaptırın. Cevabı söylemeden önce nasıl bulduğunu sorun."},g:{ad:"Görsel",ac:"Şekil, yer, ölçme ve resimden sayma",ev:"Blokla yapı kurun, basit harita çizin, eşyaları birlikte ölçün."},y:{ad:"Yazısal",ac:"Okuyup anlayarak problem çözme",ev:"Problemi iki kez okuyun. Çocuğunuz ne sorulduğunu önce kendi sözleriyle anlatsın."},b:{ad:"Bilişsel",ac:"Düşünme, sıralama ve plan yapma",ev:"İpuçlu bulmaca ve sıra oyunları oynayın. Hamleden önce planını anlatmasını isteyin."}},SIRA=["r","g","y","b"];
/* oyunun ilk dört turunun türü, sınıf ve güne göre 2027 dizilişinden; final hep yazısal */
const AYLAR={1:{ad:"Ocak",gun:31,gid:{"1": ["kabarcik", "dkatla", "mtep1", "omer1", "aile1", "bbal1", "bhar1", "agla1", "halat1", "ypus1", "ksif1", "denge", "boy", "dboya", "mask1", "olcu", "dsudoku", "dyaris", "balikagi", "pbal1", "dboy", "dterazi", "iskel1", "toca1cubuk", "toca1geri", "kgemi1", "tdal1", "dhazine", "fkod1", "balikboy", "esles"], "2": ["dhata", "ddalga", "dyunus2", "mtep2", "omer2", "aile2", "mask2", "bbal2", "bhar2", "agla2", "halat2", "ypus2", "ksif2", "scub2", "pbal2", "dcetvel", "dsaat", "aile", "kgemi2", "iskel2", "incikutu", "inci", "dalgic", "tdal2", "yunus", "yengec", "dhafiza", "yunustf", "dsandik", "fkod2", "araba"], "3": ["dizi", "dyunus3", "dhata3", "mtep3", "omer3", "aile3", "bbal3", "bhar3", "agla3", "halat3", "ypus3", "ksif3", "scub3", "pbal3", "mask3", "tdal3", "akvaryum", "kgemi3", "dcboya", "iskel3", "blok", "labirent", "balinatf", "dcozum", "dkasa", "denizalti", "dtahmin", "fkod3", "mercanes", "veral", "sonar"], "4": ["mercankesir", "dhata4", "dyunus4", "mtep4", "omer4", "aile4", "mask4", "bbal4", "bhar4", "agla4", "halat4", "ypus4", "ksif4", "scub4", "pbal4", "dkesir", "dalan", "kgemi4", "hazinek", "iskel4", "dboya4", "dkasa4", "tdal4", "esit", "balikci", "dtahmin4", "fenertf", "fkod4", "dcozum4", "sagla", "kalan"]},tg:{1:"rgbbbrgbggrggrbgbrrrgrbgrgbrrgr",2:"rrrbbbbrgbggrbbggrgbrrrbrrrrbrr",3:"rrrbbbbrgbggrbbbrgrbggrrbrrrrrr".split("").map((c,i)=>i===5?"b":i===6?"r":i===7?"g":i===8?"b":i===9?"g":i===10?"g":i===11?"r":i===12?"b":i===13?"b":i===14?"b":i===15?"b":i===16?"r":i===17?"g":c).join(""),4:"grrbbbbrgbggrbbgggrbrbbrrrrrrrr"}},
 2:{ad:"Şubat",gun:28,gid:{"1": ["ayakizi", "kemik", "trex1", "boys1", "tkal1", "tsub1graf", "tsub1ucg", "tsub1kres", "kimd1", "tsub1vitr", "tsub1tren", "atas1", "fkart1", "kement1", "tsub1rota", "domino", "tsub1elma", "tsub1kaya", "tsub1fpar", "yayr1", "dhik1", "dgun1", "r1yuv1", "r1raf1", "tsub1kurb", "onluk", "yavruhata", "dinotf"], "2": ["dinodizi", "trex2", "boys2", "tkal2", "otab2", "kimd2", "dtren2", "atas2", "fkart2", "arota2", "tsub2yuva", "dgun2", "dhik2", "tsub2yaprak", "kaya2", "fpar2", "kement2", "r2kaz2", "yayr2", "graf2", "ucgen2", "vitr2", "r2tas2", "dinoyol", "yumurtasira", "tablet", "yaprak2", "dinoes"], "3": ["trex3", "arota3", "boys3", "tkal3", "otab3", "kimd3", "tsub3tren", "atas3", "fkart3", "lavritim", "tsub3kaya", "dgun3", "tsub3vitr", "tsub3payl", "tsub3bilet", "dhik3", "fpar3", "ucgen3", "kement3", "graf3", "tsub3fosil", "yayr3", "tablo", "dinoterazi", "dinoboy", "fosilhata", "tsub3kisa", "fosilhaf"], "4": ["arota4", "dogru", "birimhata", "trex4", "boys4", "tkal4", "ucgen4", "otab4", "kimd4", "vitr4", "dtren4", "atas4", "fkart4", "pizza", "kesirsira", "r4sul4", "cikotablet", "kesirdog", "fpar4", "kement4", "cokluk", "kaya4", "graf4", "dhik4", "birim", "yayr4", "dgun4", "kesires"]},tg:{1:"rrrgrggrbrbrrgbgrrbbyrrbbrbr",2:"grgrrbbrrbgbyrrrgrbggrrbbrbr",3:"rbgrrbbrrrbbrbyyrgggrbrbgbrr",4:"ggrgrrgrbrbrrgbgggrrrrgybbrg"}},
 3:{ad:"Mart",gun:31,gid:{"1": ["mkim1", "mcsr1", "mesle1", "mhoroz1", "tmar1cikar", "msep1", "mtak1", "tmar1trak", "mkoli1", "mkuzu1", "mcvc1", "mhav1", "msayi1", "mkur1", "mgir1", "mtam1", "tmar1kuzu", "mbilm1", "mcet1", "msekil1", "mtav1", "mkum1", "mon101", "mkomsu1", "mtah1", "mokun1", "tmar1kuyruk", "monk1", "mcift1", "mesit1", "mbac1"], "2": ["tmar2sira", "tmar2defter", "tmar2birim", "tmar2bilmece", "tmar2kim", "tmar2saat", "tmar2kasa", "tmar2kurdele", "tmar2tahmin", "tmar2tabela", "tmar2bahce", "tmar2pasta", "tmar2cicek", "tmar2inek", "tmar2sepet", "tmar2avi", "tmar2tavsan", "tmar2koli", "tmar2grafik", "tmar2ordek", "tmar2demet", "tmar2tezgah", "tmar2civciv", "tmar2aylar", "tmar2cetele", "tmar2onluk", "tmar2takvim", "tmar2aysonu", "tmar2kurus", "tmar2kumbara", "tmar2ayak"], "3": ["tmar3hasat", "tmar3probes", "tmar3tek", "tmar3sorar", "tmar3cit", "tmar3sayim", "tmar3kuzu", "tmar3prob", "tmar3kare", "tmar3tarla", "tmar3esit", "tmar3amb", "tmar3tav", "tmar3elma", "tmar3ahir", "tmar3tak", "tmar3ayak", "tmar3koli", "tmar3sagim", "tmar3trs", "tmar3art", "tmar3kurd", "tmar3sut", "tmar3parc", "tmar3kur", "tmar3kan", "tmar3pey", "tmar3fidan", "tmar3hang", "tmar3trak", "tmar3bas"], "4": ["tmar4kur", "tmar4ambar", "tmar4yolcu", "tmar4hata", "tmar4tahmin", "tmar4dogru", "tmar4hasat", "tmar4ritim", "tmar4ser", "tmar4takvim", "tmar4peynir", "tmar4hesap", "tmar4islem", "tmar4yol", "tmar4gece", "tmar4kova", "tmar4koli", "tmar4kesir", "tmar4demet", "tmar4pasta", "tmar4pazar", "tmar4ayak", "tmar4agac", "tmar4okuma", "tmar4tarla", "tmar4cevir", "tmar4trak", "tmar4parca", "tmar4kantar", "tmar4tarih", "tmar4artik"]},tg:{1:"bbgrrbrrrbrrbgygrgggrrrbgyrgrbr",2:"rgrgbgrgyggrbggyrgbgrbrbrrgbrry",3:"rybrgrrygrrgrybryryrrgygyrrrbbr",4:"ggybbrgbgggryrrrrrgygybrrrrrgrb"}}/*AY4*/,
 4:{ad:"Nisan",gun:30,gid:{"1": ["tnis1aile", "nkiy1", "n5cis1", "n6ord1", "n6sir1", "n6saa1", "ngrf1", "nail1", "n5sak1", "tnis1denge", "tnis1dikim", "ntek1", "n6faz1", "n7ucu1", "nbag1", "nyar1", "nboy1", "nhik1", "n5esl1", "n5dog1", "tnis1kayip", "ncik1", "tnis1hata", "nikiz1", "nsay1", "nort1", "nonla1", "n6par1", "n7tas1", "n7yag1"], "2": ["tnis2saat", "tnis2gun", "tnis2takvim", "nkiy2", "nsrl2", "nyolu2", "n5bir2", "n7ank2", "ngrf2", "npay2", "ntek2", "n5yc2", "n6ken2", "n7sal2", "n7hav2", "nikiz2", "nboy2", "n7cis2", "npet2", "nail2", "n6grp2", "n5dog2", "n6faz2", "nbag2", "nort2", "nonla2", "ncik2", "nhik2", "n6par2", "nzih2"], "3": ["tnis3cisim", "tnis3kose", "tnis3nokta", "tnis3raf", "tnis3kav", "tnis3fide", "tnis3kar", "tnis3saksi", "tnis3bsek", "tnis3tab", "tnis3arac", "tnis3yuz", "tnis3yol", "tnis3olc", "tnis3kant", "tnis3sres", "tnis3sev", "tnis3bilm", "tnis3eks", "tnis3pay", "tnis3faz", "tnis3kova", "tnis3arik", "tnis3toh", "tnis3ug", "tnis3tah", "tnis3adim", "tnis3atas", "tnis3cit", "tnis3tas"], "4": ["tnis4ucgen", "tnis4sim", "tnis4kh", "tnis4sut", "tnis4fsim", "tnis4cet", "tnis4srl", "tnis4bsek", "tnis4atb", "tnis4tabl", "tnis4lale", "tnis4duz", "tnis4bayr", "tnis4tah", "tnis4bir", "tnis4akut", "tnis4aav", "tnis4plan", "tnis4dil", "tnis4gec", "tnis4mcm", "tnis4asay", "tnis4kule", "tnis4km", "tnis4aci", "tnis4hes", "tnis4eks", "tnis4ilet", "tnis4toh", "tnis4faz"]},tg:{1:"rrgbbggrrbrrygyggyrryrbrrbryrb",2:"gbbrryggrrrggygrggrrrryrbryryr",3:"gggggbybggbgrbggrbgryrggbbygyg",4:"gggbggrgggbbrbbggggrrbgrgyrgyy"}}/*AY5*/,
 5:{ad:"Mayıs",gun:31,gid:{"1": ["r1den1", "duraksay", "y6gun1", "y6kon1", "y8boy1", "y10gun1", "y11cic1", "y12cis1", "sekil1", "y11buc1", "y2gra1", "y4saa1", "y8esl1", "atasolc", "y4kor1", "y7bal1", "kumbara", "y2apt1", "y5ekm1", "y7yay1", "y9bar1", "otobus", "y2vit1", "y1paz1", "y9vag1", "y1bay1", "y3oto1", "y3kap1", "y5cic1", "y10sek1", "y12oku1"], "2": ["yon2", "simetri2", "birimsec", "y1sat2", "y2pas2", "y6kal2", "y10mev2", "y12cyr2", "y5kav2", "y11grf2", "y3don2", "y4san2", "parastu", "y10lev2", "y12frk2", "y11klm2", "cetvelol", "y5ban2", "y9kat2", "r2tug2", "y1tri2", "y7tak2", "y8mer2", "y2gez2", "y9krs2", "y3kol2", "y4met2", "y6kit2", "y7kos2", "y8dol2", "y12onl2"], "3": ["simetri3", "kodla3", "alankare", "y5kir3", "y9dog3", "y5bis3", "y2pas3", "y4lim3", "y12brm3", "y10kan3", "cit", "y1kut3", "y3bal3", "y4diz3", "y6rom3", "y9cis3", "y12iki3", "lig3", "y3tek3", "y1yol3", "kutlehata", "y11yuz3", "y2sin3", "y10elm3", "y7kro3", "y7fid3", "y8bas3", "y8kur3", "y11pos3", "y6tah3", "y12tkv3"], "4": ["y1ala4", "y7vin4", "y12ksd4", "y5cat4", "y9sim4", "y7pid4", "y10tak4", "y2tak4", "y4prg4", "y4fid4", "y9pen4", "alan4", "stad4", "y8oru4", "y1kes4", "y6tar4", "y11sut4", "cevre4", "y5duv4", "y3sim4", "y12ilt4", "uzunluk4", "y2sin4", "y10yuv4", "mesafe", "y12bin4", "y6dep4", "y8kar4", "y2sey4", "y3hat4", "y11bol4"]},tg:{1:"brbggbbggggyrgbrrygrgyryrrrbrrr",2:"bggggbbgggrgygyrgrrbrbrybrrrrrr",3:"gbgyggrgbygrrrbgyryybrrbrrbgbrb",4:"ggrggrybybrgbbyyggrrgyrryrrbyyr"}}/*AYSON*/};
/* seçili ayı kurar */
const ayla=n=>{AY=n;const A=AYLAR[n];AYAD=A.ad;GUN=A.gun;GID=A.gid;TG=A.tg;turu={};for(let g=1;g<5;g++)for(let d=1;d<=GUN;d++)turu[g+"|"+GID[g][d-1]]=[TG[g][d-1],d]};ayla(1);const ay2=()=>String(AY).padStart(2,"0");
const puan=d=>d<=1?1:d===2?.5:0,yz=x=>Math.round(x*100),hukum=p=>p>=90?["Çok iyi","#17703f","#e3f5ea"]:p>=80?["İyi","#1f5bb8","#e4eefc"]:p>=55?["Pekiştirmeli","#965a00","#fdf0d9"]:["Desteğe ihtiyacı var","#b5322c","#fde9e7"];
const esc=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;");
function veri(g,ornek){if(ornek)return ornek;const L=[];for(let d=1;d<=GUN;d++){const ds=YIL+"-"+ay2()+"-"+String(d).padStart(2,"0"),o=(store.olc||{})[g+"|"+ds];let r=null,id="";
  if(o){r=o.r;id=o.o}else{const D=((store.daysG||{})[g]||{})[ds]||(g===+store.grade?store.days[ds]:null);if(D&&D.rounds&&D.rounds.length&&(D.grade==null||+D.grade===g)){r=D.rounds.map((q,i)=>({n:i,d:q.tries,s:q.sec}));id=GID[g][d-1]}}
  if(r&&r.length)L.push({d,id,r})}return L}
function hesap(g,L){const T={};SIRA.forEach(k=>T[k]={n:0,p:0,konu:{}});const H=[[1,7],[8,14],[15,21],[22,GUN]].map(h=>({h,n:0,p:0,o:0}));let n=0,ilk=0,sn=0;
  L.forEach(o=>{const t=turu[g+"|"+o.id]||[TG[g][o.d-1],o.d],w=H.find(q=>o.d>=q.h[0]&&o.d<=q.h[1]);w.o++;o.r.forEach((q,i)=>{const k=(q.n==null?i:q.n)===4?"y":t[0],p=puan(q.d);T[k].n++;T[k].p+=p;const K=T[k].konu[t[1]]||(T[k].konu[t[1]]={n:0,p:0});K.n++;K.p+=p;n++;w.n++;if(q.d<=1){ilk++;w.p++}sn+=q.s||0})});
  const konuAd=d=>{try{return KAGIT2.L[g][AY>1?AY*100+d:d].konu}catch(e){return""}};
  SIRA.forEach(k=>{const t=T[k];t.yz=t.n?yz(t.p/t.n):0;t.yeter=t.n>=6;t.zor=Object.entries(t.konu).map(([d,q])=>({ad:konuAd(d),o:q.p/q.n,n:q.n})).filter(q=>q.ad&&q.o<.8).sort((a,b)=>a.o-b.o).slice(0,3).map(q=>q.ad)});
  const y=SIRA.filter(k=>T[k].yeter),top=y.length?Math.round(y.reduce((s,k)=>s+T[k].yz,0)/y.length):0,zayif=y.filter(k=>T[k].yz<80).sort((a,b)=>T[a].yz-T[b].yz).slice(0,2);
  return{T,H,gun:L.length,n,ilk:n?yz(ilk/n):0,top,zayif,yeter:L.length>=8}}
/* ---- grafikler ---- */
function egri(H){const X=i=>62+i*82,Yy=p=>136-p*1.08,P=H.map((w,i)=>w.o>=2?{x:X(i),y:Yy(yz(w.p/w.n)),p:yz(w.p/w.n)}:null);let s="";[0,50,100].forEach(v=>s+=`<line x1="40" x2="336" y1="${Yy(v)}" y2="${Yy(v)}" stroke="#c9cedb" stroke-width="1" ${v?'stroke-dasharray="3 4"':""}/><text x="34" y="${Yy(v)+4}" text-anchor="end" font-size="12" fill="#5a6277">${v}</text>`);
  for(let i=1;i<4;i++)if(P[i]&&P[i-1])s+=`<line x1="${P[i-1].x}" y1="${P[i-1].y}" x2="${P[i].x}" y2="${P[i].y}" stroke="${hukum(P[i].p)[1]}" stroke-width="4" stroke-linecap="round"/>`;
  P.forEach((q,i)=>{s+=`<text x="${X(i)}" y="156" text-anchor="middle" font-size="12.500" fill="#3a4157">${H[i].h[0]}-${H[i].h[1]} ${AYAD}</text>`;if(q)s+=`<circle cx="${q.x}" cy="${q.y}" r="6.500" fill="${hukum(q.p)[1]}" stroke="#fff" stroke-width="2"/><text x="${q.x}" y="${q.y<34?q.y+23:q.y-12}" text-anchor="middle" font-size="14" font-weight="800" fill="#1b2a4a" stroke="#fff" stroke-width="4" paint-order="stroke">%${q.p}</text>`;else s+=`<text x="${X(i)}" y="112" text-anchor="middle" font-size="12" fill="#5a6277">az oyun</text>`});
  return`<svg viewBox="0 0 356 164" role="img" aria-label="Haftalık gelişim: ${P.map((q,i)=>(i+1)+". hafta "+(q?"yüzde "+q.p:"az oyun")).join(", ")}" font-family="Nunito,sans-serif">${s}</svg>`}
const ozet=R=>{const y=SIRA.filter(k=>R.T[k].yeter),ad=L=>{const a=L.map((k,i)=>i?TUR[k].ad.toLocaleLowerCase("tr"):TUR[k].ad);return(a.length>1?a.slice(0,-1).join(", ")+" ve "+a[a.length-1]:a[0])+" sorular"},iyi=y.filter(k=>R.T[k].yz>=80),az=y.filter(k=>R.T[k].yz<80);return y.length?`<div class="ry-oz">${iyi.length?`<p><b>İyi yaptığı:</b> ${ad(iyi)}</p>`:""}${az.length?`<p><b>Zorlandığı:</b> ${ad(az)}</p>`:""}</div>`:""};
const cubuk=R=>SIRA.map(k=>{const t=R.T[k],h=hukum(t.yz);return`<div class="ry-c"><div class="ry-cb"><b>${TUR[k].ad}</b><span>${TUR[k].ac}</span></div>${t.yeter?`<div class="ry-yol"><i style="width:${Math.max(3,t.yz)}%;background:${h[1]}"></i></div><div class="ry-cs"><b>%${t.yz}</b><em style="color:${h[1]};background:${h[2]}">${h[0]}</em></div>`:`<div class="ry-cs"><span>Henüz yeterli soru yok</span></div>`}</div>`}).join("");
const gelisim=H=>{const P=H.filter(w=>w.o>=2).map(w=>yz(w.p/w.n));if(P.length<2)return"Eğri, iki haftada yeterli oyun olunca çizilir.";const i0=H.findIndex(w=>w.o>=2),h0=i0?H[i0].h[0]+"-"+H[i0].h[1]+" "+AYAD+" haftasına":"İlk haftaya",f=P[P.length-1]-P[0];if(Math.abs(f)<8&&Math.max(...P)-Math.min(...P)>=15)return"Ay içinde iniş çıkışlar oldu, ay sonunda başladığı düzeye döndü.";return f>=8?`${h0} göre ${f} puan yükseldi.`:f<=-8?`${h0} göre ${-f} puan düştü. Oyunlar her gün başka konudan geldiği için tek başına gerileme anlamına gelmez.`:"Ay boyunca benzer bir düzeyde kaldı."};
function govde(g,R,ornek){const h=hukum(R.top);return`<div class="ry-bas"><div><b>${ornek?"Örnek çocuk":"Çocuğunuz"}</b>, ${g}. sınıf</div><div>${R.gun} gün oynadı, ${R.n} soru</div></div>
 <div class="ry-ust"><div class="ry-puan"><strong>${R.top}</strong><span>100 üzerinden</span></div><div><em style="color:${h[1]};background:${h[2]}">${h[0]}</em><p>Soruların %${R.ilk} kadarını ilk denemede buldu.</p></div></div>${ozet(R)}
 <h4>Gelişim eğrisi</h4><p class="ry-k">Her hafta ilk denemede bulduğu soruların yüzdesi.</p>${egri(R.H)}<p>${gelisim(R.H)}</p>
 <h4>Hangi tür soruda ne durumda?</h4>${cubuk(R)}
 <h4>${R.zayif.length?"Destek önerisi":"Destek gereken alan görünmüyor"}</h4>${R.zayif.length?R.zayif.map(k=>`<div class="ry-o"><b>${TUR[k].ad} destek</b>${R.T[k].zor.length?`<p>En çok zorlandığı konular: ${esc(R.T[k].zor.join("; "))}.</p>`:""}<p>${TUR[k].ev}</p></div>`).join("")+(SIRA.filter(k=>R.T[k].yeter&&R.T[k].yz<80).length>2?`<p>Başka türler de zorlayıcı görünüyor. Önce bu ikisinden başlayın.</p>`:""):(()=>{const ek=SIRA.filter(k=>!R.T[k].yeter).map(k=>TUR[k].ad);return`<p>${ek.length?`Ölçülen türlerin hepsi iyi. ${ek.join(" ve ")} sorular için biraz daha oyun gerekiyor.`:"Bütün türlerde iyi."} İsterseniz yine 10 soruyla tekrar yapabilirsiniz.</p>`})()}`}
const NOT="Bu sonuç yalnız Sayıgo oyunlarındaki cevaplara dayanır. Bir test ya da tanı değildir. Kaygınız varsa öğretmenine danışın.";
/* ---- pencere ---- */
const css=document.createElement("style");css.textContent=`#ry{position:fixed;inset:0;z-index:100001;background:#f4f2fb;color:#1b2a4a;overflow:auto;-webkit-overflow-scrolling:touch;font:600 16px/1.45 Nunito,system-ui,sans-serif}
#ry .ry-ic{max-width:560px;margin:0 auto;padding:12px 14px 40px}#ry .ry-tp{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}#ry h3{margin:0;font-size:21px;color:#1b2a4a}.ry-ka{background:#fff;color:#1b2a4a;border-radius:18px;padding:16px;box-shadow:0 1px 6px rgba(40,30,90,.12);margin-bottom:12px}
#ry button,.ry-kart button{font:800 16px Nunito,system-ui,sans-serif;min-height:46px;border-radius:14px;border:2px solid #6b3fe0;background:#6b3fe0;color:#fff;padding:8px 14px;cursor:pointer;box-shadow:none;margin:0}#ry button.ik,.ry-kart button.ik{background:#fff;color:#5a2fd0}#ry .ry-dg{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}#ry .ry-dg button{flex:1 1 150px}
.ry-r h4{margin:16px 0 4px;font-size:17px;color:#1b2a4a}.ry-r p{margin:4px 0;font-size:15px;color:#1b2a4a}.ry-r .ry-k{color:#5a6277;font-size:14px}.ry-r svg{width:100%;height:auto;display:block}.ry-bas{display:flex;justify-content:space-between;flex-wrap:wrap;gap:2px 12px;font-size:15px}.ry-oz{background:#f3f6fb;border-radius:12px;padding:9px 13px;margin-top:10px;font-size:15.5px}.ry-oz p{margin:2px 0}.ry-ust{display:flex;gap:14px;align-items:center;margin-top:10px}.ry-puan{background:#efeafd;border-radius:16px;padding:8px 14px;text-align:center;min-width:104px}.ry-puan strong{display:block;font-size:38px;line-height:1.1;color:#5a2fd0}.ry-puan span{font-size:13px;color:#3a4157}.ry-r em{font-style:normal;font-weight:800;border-radius:10px;padding:3px 10px;display:inline-block}
.ry-c{margin:10px 0}.ry-cb{display:flex;flex-wrap:wrap;gap:0 8px;align-items:baseline}.ry-cb span{font-size:14px;color:#5a6277}.ry-yol{height:16px;border-radius:9px;background:#e6e3f1;overflow:hidden;margin:4px 0}.ry-yol i{display:block;height:100%;border-radius:9px}.ry-cs{display:flex;justify-content:space-between;align-items:center;font-size:15px}.ry-o{border-left:5px solid #6b3fe0;background:#f7f5fe;border-radius:0 12px 12px 0;padding:8px 12px;margin:8px 0}.ry-n{font-size:13.500px!important;color:#5a6277!important}
#ry .ry-ib{height:10px;border-radius:6px;background:#ddd8ee;overflow:hidden;margin-bottom:12px}#ry .ry-ib i{display:block;height:100%;background:#6b3fe0}#ry .ry-s{font-size:20px;font-weight:800;line-height:1.35;margin:0 0 8px}#ry .ry-sk{display:grid;gap:10px;margin-top:12px}#ry .ry-sk button{background:#fff;color:#1b2a4a;border-color:#a99be6;font-size:20px;min-height:54px}#ry .ry-sk button.dog{background:#d9f3e3;border-color:#1f8a55}#ry .ry-sk button.yan{background:#fde8e6;border-color:#b5322c;opacity:.75}#ry .ry-ip{min-height:26px;font-size:16px;margin:12px 0 0}
#ry-print{display:none}@media print{body.ry-bas-p>*{display:none!important}body.ry-bas-p>#ry-print{display:block!important;background:#fff;color:#1b2a4a;font:600 14.500px/1.38 Nunito,sans-serif}body.ry-bas-p{background:#fff!important;margin:0!important;padding:0!important}@page{size:A4;margin:11mm}#ry-print .sy{break-after:page}#ry-print .sy:last-child{break-after:auto}#ry-print h2{font-size:20px;margin:0 0 6px}#ry-print *{-webkit-print-color-adjust:exact;print-color-adjust:exact}#ry-print .bl{display:flex;justify-content:space-between;border-bottom:2px solid #1b2a4a;padding-bottom:4px;margin-bottom:8px;font-size:14px}#ry-print .iz{display:grid;grid-template-columns:1fr 1fr;gap:3mm}#ry-print .kt{border:1.500px solid #a99be6;border-radius:10px;padding:2.500mm 3mm;break-inside:avoid;display:flex;flex-direction:column;box-sizing:border-box}#ry-print .kt b{font-size:17px;line-height:1.3}#ry-print .kt svg{width:100%;max-height:44mm;margin:1mm 0}#ry-print .ck{display:flex;justify-content:space-between;gap:6px;margin-top:auto;font-size:18px;font-weight:800}#ry-print .ck span{border:1.500px solid #1b2a4a;border-radius:8px;padding:2px 8px;flex:1;text-align:center}#ry-print .ry-r svg{max-width:125mm;margin:0 auto}#ry-print .ry-r h4{margin:9px 0 2px}#ry-print .ry-c{margin:6px 0}}`;document.head.appendChild(css);
let kut=null;const kapat=()=>{if(kut){kut.remove();kut=null}try{speechSynthesis.cancel()}catch(e){}document.documentElement.style.overflow=""};
function pencere(bas,ic,geri){if(!kut){kut=document.createElement("div");kut.id="ry";kut.setAttribute("role","dialog");kut.setAttribute("aria-modal","true");document.body.appendChild(kut);document.documentElement.style.overflow="hidden"}kut.innerHTML=`<div class="ry-ic"><div class="ry-tp"><h3>${bas}</h3><button class="ik" data-k>${geri?"Geri":"Kapat"}</button></div>${ic}</div>`;kut.scrollTop=0;kut.querySelector("[data-k]").onclick=geri||kapat;return kut}
function yazdir(html){let p=document.getElementById("ry-print");if(p)p.remove();p=document.createElement("div");p.id="ry-print";p.innerHTML=html;document.body.appendChild(p);document.body.classList.add("ry-bas-p");const son=()=>{document.body.classList.remove("ry-bas-p");removeEventListener("afterprint",son)};addEventListener("afterprint",son);setTimeout(()=>window.print(),60)}
const raporK=(g,R,o)=>`<div class="sy"><h2>Sayıgo ${AYAD} raporu</h2><div class="ry-r">${govde(g,R,o)}</div><p class="ry-n">${NOT}</p></div>`;
const svg=v=>v?`<svg viewBox="0 0 360 170" font-family="Nunito,sans-serif" aria-hidden="true">${v}</svg>`:"";
function kagit(t,g,th){const L=Q.uret(t,g,th,AY),bir=a=>`<div class="iz">${a.map(([s,i])=>`<div class="kt" style="min-height:${L.some(q=>q.v)?"76mm":"44mm"}"><b>${i+1}. ${esc(s.q)}</b>${svg(s.v)}<div class="ck">${s.s.map(x=>`<span>${esc(x)}</span>`).join("")}</div></div>`).join("")}</div>`,N=L.map((s,i)=>[s,i]),bas=`<h2>Sayıgo, 10 soruyla pekiştir</h2><div class="bl"><span>${g}. sınıf, ${TUR[t].ad.toLocaleLowerCase("tr")} sorular</span><span>Adım: ______________________</span></div><p>Doğru cevabı yuvarlak içine al.</p>`,grs=t==="g";
 return(grs?`<div class="sy">${bas}${bir(N.slice(0,6))}</div><div class="sy">${bir(N.slice(6))}</div>`:t==="b"&&L.some(q=>q.v)?`<div class="sy">${bas}<div class="iz">${N.map(([s,i])=>`<div class="kt" style="min-height:42mm"><b>${i+1}. ${esc(s.q)}</b>${svg(s.v).replace("<svg","<svg style='max-height:30mm'")}<div class="ck">${s.s.map(x=>`<span>${esc(x)}</span>`).join("")}</div></div>`).join("")}</div></div>`:`<div class="sy">${bas}${bir(N)}</div>`)+`<div class="sy"><h2>Veli için cevaplar</h2><p>Her doğru 1 puan. Önce ipucunu okuyun, sonra yeniden denesin. 8 ve üstü doğruysa konu pekişmiştir.</p>${L.map((s,i)=>`<p><b>${i+1}. ${esc(s.q)}</b><br>Cevap: <b>${esc(s.a)}</b>. İpucu: ${esc(s.i)}</p>`).join("")}</div>`}
/* ---- ekranda 10 soru ---- */
const okut=t=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/★/g,"yıldız").replace(/×/g," çarpı ").replace(/÷/g," bölü ").replace(/−/g," eksi ").replace(/=/g," eşittir ").replace(/\?$/,""));u.lang="tr-TR";const v=speechSynthesis.getVoices().find(q=>/^tr/i.test(q.lang));if(v)u.voice=v;u.rate=.9;speechSynthesis.speak(u)}catch(e){}};
let sayac=0;const tohumla=()=>Date.now()%1e7+(++sayac);
function coz(t,g,th,geri,ornek){const L=Q.uret(t,g,th,AY);let i=0,p=0;const sor=()=>{const s=L[i];let dn=0,bt=false;pencere(`${TUR[t].ad} sorular`,`<div class="ry-ib"><i style="width:${i*10}%"></i></div><div class="ry-ka"><p class="ry-k" style="margin:0 0 4px">Soru ${i+1} / 10</p><p class="ry-s">${esc(s.q)}</p>${window.speechSynthesis?`<button class="ik" data-o style="min-height:40px;font-size:15px">🔊 Dinle</button>`:""}${svg(s.v)}<div class="ry-sk">${s.s.map(x=>`<button>${esc(x)}</button>`).join("")}</div><p class="ry-ip" role="status"></p></div>`,geri);
  const ip=kut.querySelector(".ry-ip"),B=[...kut.querySelectorAll(".ry-sk button")],o=kut.querySelector("[data-o]");if(o)o.onclick=()=>okut(s.q);const ilr=()=>{bt=true;B.forEach(b=>b.disabled=true);const d=document.createElement("button");d.textContent=i<9?"Sonraki soru":"Sonucu gör";d.style.cssText="width:100%;margin-top:12px";d.onclick=()=>{i++;i<10?sor():son()};ip.after(d);d.scrollIntoView({block:"nearest"})};
  B.forEach((b,k)=>b.onclick=()=>{if(bt||b.classList.contains("yan"))return;dn++;if(s.s[k]===s.a){b.classList.add("dog");p+=dn===1?1:.5;ip.textContent=dn===1?"Doğru, ilk denemede buldun!":"Doğru, bu kez buldun.";try{sfx.good&&sfx.good()}catch(e){}ilr()}else{b.classList.add("yan");if(dn===1)ip.textContent="İpucu: "+s.i;else{B[s.s.indexOf(s.a)].classList.add("dog");ip.textContent="Doğru cevap: "+s.a+". "+s.i;ilr()}}})};
 const son=()=>{const tam=p>=8,Pk=String(p).replace(".",",");if(!ornek){const k=YIL+"-"+ay2()+"|"+g+"|"+t,O=store.pek||(store.pek={}),e=O[k]||{k:0,en:0};O[k]={k:e.k+1,son:p,en:Math.max(e.en,p),z:Date.now()};save()}
  pencere("Sonuç",`<div class="ry-ka ry-r" style="text-align:center"><p style="font-size:44px;font-weight:800;margin:6px 0">${Pk} / 10</p><p style="font-size:20px;font-weight:800">${tam?"Pekiştirdi! 🌟":"Biraz daha çalışalım"}</p><p>${tam?`${TUR[t].ad} soruları artık daha iyi yapıyor.`:"Yarın yeni 10 soruyla tekrar deneyin. Sorular her seferinde değişir."}</p><p class="ry-k">İlk denemede doğru 1 puan, ikinci denemede yarım puan.</p></div><div class="ry-dg"><button data-y>Yeni 10 soru</button><button class="ik" data-b>Yeni kâğıt bas</button></div>`,geri);kut.querySelector("[data-y]").onclick=()=>coz(t,g,tohumla(),geri,ornek);kut.querySelector("[data-b]").onclick=()=>yazdir(kagit(t,g,tohumla()))};sor()}
/* ---- örnek veri: hocalar ve henüz oynamayan veliler için ---- */
function ornekV(g){const zy=["y","b","g","r"][g-1],iki=["r","y","b","g"][g-1],L=[];let h=g*7919;const r=()=>{h=(h*48271)%2147483647;return h/2147483647};for(let d=1;d<=GUN;d++){if(r()<.16)continue;const tp=TG[g][d-1];L.push({d,id:GID[g][d-1],r:[0,1,2,3,4].map(n=>{const k=n===4?"y":tp,z=(k===zy?.42:k===iki?.62:.86)+(d-16)*.008,x=r();return{n,d:x<z?1:x<z+(1-z)*.55?2:3,s:20}})})}return L}
function ac(g,ornek){const L=ornek?ornekV(g):veri(g),R=hesap(g,L),don=()=>ac(g,ornek);
 if(!R.yeter&&!ornek){pencere(AYAD+" raporu",`<div class="ry-ka ry-r"><p><b>Henüz yeterli oyun yok.</b></p><p>Rapor, bu ayda en az 8 gün oynanınca açılır. Şimdiye kadar ${R.gun} gün oynandı.</p></div><div class="ry-dg"><button class="ik" data-e>Örnek raporu gör</button></div>`);kut.querySelector("[data-e]").onclick=()=>ac(g,1);return}
 const hed=ornek?SIRA:(R.zayif.length?R.zayif:SIRA.filter(k=>R.T[k].yeter).sort((a,b)=>R.T[a].yz-R.T[b].yz).slice(0,1));
 pencere(ornek?"Örnek veli raporu":AYAD+" raporu",`${ornek?`<div class="ry-ka ry-r"><p><b>Bu bir örnektir.</b> Sonuçlar uydurmadır, gerçek bir çocuğa ait değildir.</p></div>`:""}<div class="ry-ka ry-r">${govde(g,R,ornek)}<p class="ry-n" style="margin-top:12px">${NOT}</p><div class="ry-dg"><button class="ik" data-p>Raporu yazdır</button></div></div><div class="ry-ka ry-r"><h4 style="margin-top:0">10 soruyla pekiştir</h4><p>${ornek?"Veli burada yalnız çocuğunun zorlandığı türü görür. İnceleme için dördü de açık.":R.zayif.length?"Sorular, desteğe en çok ihtiyaç duyduğu türden gelir ve her seferinde değişir.":"Destek gereken alan görünmüyor. İsterseniz tekrar için 10 soru çözebilir. Sorular her seferinde değişir."}</p>${hed.map(k=>{const e=(store.pek||{})[YIL+"-"+ay2()+"|"+g+"|"+k];return`<p style="margin-top:12px"><b>${TUR[k].ad} sorular</b>${e&&!ornek?`, en iyi sonuç ${String(e.en).replace(".",",")} / 10${e.en>=8?", pekiştirdi":""}`:""}</p><div class="ry-dg" style="margin-top:4px"><button data-c="${k}">Ekranda çöz</button><button class="ik" data-y="${k}">Kâğıda bas</button></div>`}).join("")}</div>`);
 kut.querySelector("[data-p]").onclick=()=>yazdir(raporK(g,R,ornek));kut.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>coz(b.dataset.c,g,tohumla(),don,ornek));kut.querySelectorAll("[data-y]").forEach(b=>b.onclick=()=>yazdir(kagit(b.dataset.y,g,tohumla())))}
window.SAYIGO_RAPOR={ayla,AYLAR,ac,hesap,veri,ornekV,kagit,raporK,coz,kapat,TG,GID,yazdir};
/* ---- veli sekmesi kartı ---- */
const vs=document.getElementById("tab-veli");if(vs){const k=document.createElement("div");k.className="card stack ry-kart";k.id="rapor-card";const ciz=()=>{const g=+store.grade||1,bugun=new Date(),bAy=bugun.getFullYear()===+YIL?bugun.getMonth()+1:0,L=Object.keys(AYLAR).map(Number).map(n=>{ayla(n);return{n,ad:AYAD,R:hesap(g,veri(g))}}),G=L.filter(q=>q.R.gun||q.n===bAy),V=G.length?G:[L[0]];
  k.innerHTML=V.map(q=>`<div class="ry-ay"><h3>📈 ${q.ad} raporu</h3><p class="muted">${q.R.yeter?`${q.R.gun} gün oynandı. Gelişim eğrisi, güçlü yanlar ve destek önerisi hazır.`:`En az 8 gün oynanınca açılır. Şimdiye kadar ${q.R.gun} gün oynandı.`}</p><button data-a="${q.n}" data-y="${q.R.yeter?1:0}">${q.R.yeter?"Raporu aç":"Örnek raporu gör"}</button></div>`).join("");k.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{ayla(+b.dataset.a);ac(+store.grade||1,b.dataset.y==="1"?0:1)})};
 const ilk=vs.firstElementChild;ilk?ilk.after(k):vs.appendChild(k);ciz();if(typeof showTab==="function"){const _s=showTab;showTab=function(t){const r=_s.apply(this,arguments);if(t==="veli")try{ciz()}catch(e){}return r}}}
/* ---- hocaların inceleme çubuğu ---- */
const cub=b=>{if(b.querySelector("[data-ry]"))return;const d=document.createElement("div"),n=document.createElement("button");n.type="button";n.dataset.ry=1;n.textContent="Örnek veli raporu ve 10 soru";n.onclick=()=>{const on=b.querySelector("div button.on"),g=on?parseInt(on.textContent):1;ayla(1);b.classList.remove("acik");ac(g,1)};d.appendChild(n);const h=b.querySelector(".ocakic")||b;{const s=h.children[2],k=document.createElement("button");k.type="button";k.className="ry-k";k.textContent="Rapor";k.onclick=()=>n.onclick();s&&s.appendChild(k)}h.appendChild(d)};
const bak=()=>{const b=document.getElementById("ocakbar");if(b){cub(b);new MutationObserver(()=>cub(b)).observe(b,{childList:true})}};if(document.readyState==="complete")setTimeout(bak,200);else addEventListener("load",()=>setTimeout(bak,200));
}catch(e){console.error("RAPOR",e)}})();
