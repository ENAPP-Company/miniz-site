(()=>{
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),K=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const OV=['Aferin!','Harika!','Süpersin!','Bravo!','Çok güzel!'];
const E=(t,c,p,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;if(p)p.appendChild(e);return e};
const IMG=(k,c,p,st)=>{const e=E('img','spr '+(c||''),p);e.src='sp/'+k+'.png';e.alt='';e.draggable=false;if(st)Object.assign(e.style,st);return e};
function ucur(el,hedef,ms=550,sonra){const a=el.getBoundingClientRect(),b=hedef.getBoundingClientRect();const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
 el.style.pointerEvents='none';el.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${dx*.5}px,${dy*.5-80}px) scale(.9)`,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.5)`,opacity:.0}],{duration:ms,easing:'ease-in',fill:'forwards'}).onfinish=()=>{sonra&&sonra()}}
function zipla(el){el.animate([{transform:'none'},{transform:'translateY(-14%) scale(1.06,.94)'},{transform:'none'}],{duration:450,easing:'cubic-bezier(.3,1.6,.5,1)'})}
function salla(el){el.animate([{transform:'translateX(0)'},{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'none'}],{duration:350})}
function sec(api,secenek,dogru,soru){api.soru(soru);const r=E('div','secenekler',api.st);K(secenek).forEach(v=>{const b=E('button','sbtn',r,v);b.onclick=()=>{if(api.bitti)return;if(v==dogru){b.classList.add('ok');api.kazan()}else{salla(b);api.yanlis()}}});return r}
const OY=[
// 1 Ocak – balık yakala
(st,api)=>{const n=R(2,4);api.soru(n+' balık yakala! Balıklara dokun.');const kova=IMG('hr_bucket','kova',st);const sy=E('div','rozet',st,'0');let c=0;
 const renk=[0,60,140,200,280,320];for(let i=0;i<6;i++){const f=IMG(i%2?'hr_tropical_fish':'hr_fish','balik',st,{top:(18+i*11)+'%',filter:`hue-rotate(${renk[i]}deg) saturate(1.3)`,animationDuration:(5+Math.random()*4)+'s',animationDelay:(-Math.random()*6)+'s'});
  f.onpointerdown=()=>{if(api.bitti)return;c++;sy.textContent=c;f.getAnimations().forEach(a=>a.pause());ucur(f,kova,600,()=>{f.remove();zipla(kova)});if(c==n)setTimeout(api.kazan,600)}}},
// 2 Şubat – yumurta çatlat
(st,api)=>{const n=R(3,5);api.soru('Yuvadaki yumurtaları çatlat!');const y=E('div','yuva',st);let c=0;const D=['dino_g','dino_o','dino_b','dino_p'];
 for(let i=0;i<n;i++){const e=IMG('hr_egg','yum',y,{left:(50+(i-(n-1)/2)*15)+'%'});e.onpointerdown=()=>{if(e.dataset.k)return;e.dataset.k=1;e.animate([{transform:'translateX(-50%) rotate(0)'},{transform:'translateX(-50%) rotate(-12deg)'},{transform:'translateX(-50%) rotate(12deg)'},{transform:'translateX(-50%) rotate(0)'}],{duration:400}).onfinish=()=>{e.src='sp/'+D[i%4]+'.png';e.classList.add('dino');zipla(e);c++;if(c==n)setTimeout(()=>sec(api,[n-1,n,n+1],n,'Kaç dinozor çıktı?'),700)}}}},
// 3 Mart – örüntü
(st,api)=>{const P=K([['hr_ewe','hr_rooster'],['hr_cow','hr_ewe'],['hr_rooster','hr_cow']])[0];api.soru('Sırada hangi hayvan gelir? Doğru hayvana dokun.');const r=E('div','oruntu',st);
 for(let i=0;i<5;i++)IMG(P[i%2],'hay',r);const bos=E('div','bos hay',r,'?');const sec2=E('div','secenekler',st);
 K(['hr_ewe','hr_rooster','hr_cow']).forEach(k=>{const b=E('button','sbtn resim',sec2);IMG(k,'',b);b.onclick=()=>{if(api.bitti)return;if(k==P[1]){bos.textContent='';IMG(k,'hay',bos);zipla(bos);api.kazan()}else{salla(b);api.yanlis()}}})},
// 4 Nisan – göz kararı
(st,api)=>{const n=R(3,6);api.soru('Laleleri iyi bak! Birazdan saklanacaklar.');const L=[];const xs=K([8,22,36,50,64,78,15,43,71]).slice(0,n);
 xs.forEach((x,i)=>{const t=IMG('hr_tulip','lale',st,{left:x+'%',bottom:(8+(i%2)*14)+'%'});L.push(t);t.animate([{transform:'translateY(120%)'},{transform:'none'}],{duration:500,delay:i*120,fill:'backwards',easing:'cubic-bezier(.3,1.4,.5,1)'})});
 setTimeout(()=>{L.forEach(t=>t.animate([{transform:'none'},{transform:'translateY(130%)'}],{duration:400,fill:'forwards'}));sec(api,[n-1,n,n+1],n,'Kaç lale vardı?')},2600)},
// 5 Mayıs – kule
(st,api)=>{const n=R(3,6);api.soru(n+' katlı kule yap! Bloklara dokun, sonra Tamam.');const ts=E('div','tabela',st,n+' kat');const ku=E('div','kule',st);const yi=E('div','bloklar',st);
 const C=['#ff5a7a','#ffc928','#4fc3f7','#7cd36b','#b48cff','#ff9a3c','#5ad1c8','#f78fd0'];let h=0;
 for(let i=0;i<8;i++){const b=E('div','blok',yi);b.style.background=C[i];b.onpointerdown=()=>{if(api.bitti||h>=8)return;const k=E('div','blok kat',ku,String(h+1));k.style.background=C[h%8];k.animate([{transform:'translateY(-260%)'},{transform:'none'}],{duration:400,easing:'cubic-bezier(.3,1.3,.5,1)'});h++;k.onpointerdown=()=>{if(api.bitti)return;ku.lastChild.remove();h--}}}
 const t=E('button','sbtn tamam',st,'Tamam ✓');t.onclick=()=>{if(api.bitti)return;if(h==n){zipla(ku);api.kazan()}else{salla(ku);api.yanlis(h<n?'Biraz daha kat ekle!':'Çok yüksek oldu, üstteki bloğa dokunup çıkar!')}}},
// 6 Haziran – kabuk topla
(st,api)=>{const a=R(1,4),b=R(1,4);api.soru(`Kabukları kovaya topla: ${a} + ${b}`);const kova=IMG('hr_bucket','kova orta',st);let c=0;const sy=E('div','rozet orta',st,'0');
 for(let i=0;i<a+b;i++){const sol=i<a;const s=IMG('hr_spiral_shell','kabuk',st,{left:(sol?6+(i%2)*14:64+((i-a)%2)*14)+'%',bottom:(10+Math.floor((sol?i:i-a)/2)*18)+'%'});
  s.onpointerdown=()=>{if(s.dataset.k)return;s.dataset.k=1;c++;sy.textContent=c;ucur(s,kova,550,()=>{s.remove();zipla(kova)});if(c==a+b)setTimeout(()=>sec(api,[a+b-1,a+b,a+b+1],a+b,`${a} + ${b} kaç eder?`),650)}}},
// 7 Temmuz – penaltı
(st,api)=>{const N=5,kac=R(1,2);const miss=K([0,1,2,3,4]).slice(0,kac);let at=0,gol=0;api.soru('Kaleye dokun, 5 penaltı at!');const k=IMG('hr_goal_net','kale',st);const top=IMG('hr_soccer_ball','top',st);const sk=E('div','rozet sag',st,'0 / 5');
 k.onpointerdown=e=>{if(api.bitti||at>=N||top.dataset.u)return;top.dataset.u=1;const r=k.getBoundingClientRect(),tr=top.getBoundingClientRect();const isM=miss.includes(at);const tx=(isM?(Math.random()<.5?r.left-20:r.right+20):e.clientX)-(tr.left+tr.width/2),ty=(isM?r.top+r.height*.4:e.clientY)-(tr.top+tr.height/2);
  top.animate([{transform:'none'},{transform:`translate(${tx}px,${ty}px) scale(.55)`}],{duration:500,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>{at++;if(!isM){gol++;zipla(k)}else salla(k);api.mesaj(isM?'Direkten döndü! 😮':'GOL! ⚽');sk.textContent=at+' / 5';delete top.dataset.u;
   if(at==N)setTimeout(()=>sec(api,[gol-1,gol,gol+1].filter(v=>v>=0),gol,`5 atıştan ${kac} tanesi kaçtı. Kaç gol oldu?`),600)}}},
// 8 Ağustos – kürsü
(st,api)=>{api.soru('Kupaları küçükten büyüğe kürsüye diz!');const ks=E('div','kursu',st);const B=[0,1,2].map(i=>E('div','bas b'+i,ks,'<i>'+(i+1)+'</i>'));const masa=E('div','masa',st);let sira=0;
 K([0,1,2]).forEach(i=>{const t=IMG('hr_trophy','kupa',masa,{width:(11+i*5)+'%'});t.onpointerdown=()=>{if(api.bitti)return;if(i==sira){t.remove();const y=IMG('hr_trophy','kupa yer',B[sira],{width:(48+i*22)+'%'});zipla(y);sira++;if(sira==3)api.kazan()}else{salla(t);api.yanlis('Önce en küçük kupa!')}}})},
// 9 Eylül – şekil yapbozu
(st,api)=>{const S={ucgen:'<polygon points="50,6 94,92 6,92"/>',kare:'<rect x="8" y="8" width="84" height="84" rx="8"/>',daire:'<circle cx="50" cy="50" r="44"/>',yildiz:'<polygon points="50,4 62,38 98,38 69,59 80,94 50,73 20,94 31,59 2,38 38,38"/>'};const C={ucgen:'#ff8a1a',kare:'#4fc3f7',daire:'#7cd36b',yildiz:'#ffc928'};
 const ks=K(Object.keys(S)).slice(0,3);api.soru('Şekilleri sürükleyip yerine oturt!');const yer=E('div','yerler',st),havuz=E('div','havuz',st);let ok=0;
 const Y={};ks.forEach(k=>{Y[k]=E('div','yer',yer,`<svg viewBox="0 0 100 100" class="silu">${S[k]}</svg>`)});
 K(ks).forEach(k=>{const p=E('div','parca',havuz,`<svg viewBox="0 0 100 100" style="fill:${C[k]}">${S[k]}</svg>`);let sx,sy,dx=0,dy=0;
  p.onpointerdown=e=>{if(p.dataset.ok)return;p.setPointerCapture(e.pointerId);sx=e.clientX;sy=e.clientY;p.classList.add('tut')};
  p.onpointermove=e=>{if(!p.classList.contains('tut'))return;dx=e.clientX-sx;dy=e.clientY-sy;p.style.transform=`translate(${dx}px,${dy}px) scale(1.08)`};
  p.onpointerup=e=>{if(!p.classList.contains('tut'))return;p.classList.remove('tut');const pr=p.getBoundingClientRect(),cx=pr.left+pr.width/2,cy=pr.top+pr.height/2;let hit=null;
   for(const kk of ks){const r=Y[kk].getBoundingClientRect();if(cx>r.left&&cx<r.right&&cy>r.top&&cy<r.bottom)hit=kk}
   if(hit==k){p.dataset.ok=1;p.style.transform='';Y[k].innerHTML=p.innerHTML;Y[k].classList.add('dolu');p.style.visibility='hidden';zipla(Y[k]);ok++;if(ok==3)api.kazan()}
   else{p.animate([{transform:p.style.transform},{transform:'none'}],{duration:250});p.style.transform='';if(hit)api.yanlis('Bu şekil oraya olmaz!')}};
  p.onclick=()=>{}})},
// 10 Ekim – yaprak topla
(st,api)=>{const n=R(3,6);api.soru(`Düşen yapraklardan ${n} tane yakala!`);const sep=IMG('hr_basket','sepet',st);const sy=E('div','rozet orta',st,'0');let c=0,dur=false;
 const yap=()=>{if(dur||!st.isConnected)return;const l=IMG(Math.random()<.5?'hr_maple_leaf':'hr_fallen_leaf','yaprak',st,{left:R(5,85)+'%',filter:`hue-rotate(${R(-30,30)}deg)`});
  const an=l.animate([{transform:'translateY(-30%) rotate(0)'},{transform:`translate(${R(-40,40)}px,${st.clientHeight*.95}px) rotate(${R(-200,200)}deg)`}],{duration:R(3600,5200),easing:'linear'});an.onfinish=()=>l.remove();
  l.onpointerdown=()=>{if(api.bitti||l.dataset.k)return;l.dataset.k=1;an.pause();c++;sy.textContent=c;ucur(l,sep,500,()=>{l.remove();zipla(sep)});if(c==n){dur=true;setTimeout(api.kazan,500)}};setTimeout(yap,R(600,1000))};yap();api.dur=()=>dur=true},
// 11 Kasım – roket
(st,api)=>{const b=R(1,3)*10,seq=[b,b+10,b+20,b+30],mi=R(1,3);api.soru('Roket onar onar yükseliyor! Boşluğa hangi sayı gelir?');const ys=E('div','gezegenler',st);
 seq.forEach((v,i)=>{const g=E('div','gez',ys,i==mi?'?':String(v));g.style.bottom=(26+i*17)+'%';g.style.left=(24+i*17)+'%'});const rk=IMG('hr_rocket','roket',st);
 sec(api,[seq[mi]-10,seq[mi],seq[mi]+10].filter(v=>v>0),seq[mi],'Roket onar onar yükseliyor! Boşluğa hangi sayı gelir?');api.kazanEk=()=>{ys.children[mi].textContent=seq[mi];rk.animate([{transform:'none'},{transform:'translate(40vw,-90vh) rotate(10deg)'}],{duration:1400,easing:'ease-in',fill:'forwards'})}},
// 12 Aralık – ikişer
(st,api)=>{const n=R(3,5);api.soru('Kardan adam çiftlerine sırayla dokun, ikişer ikişer say!');const r=E('div','ciftler',st);let c=0;
 for(let i=0;i<n;i++){const g=E('div','cift',r);IMG('hr_snowman','',g);IMG('hr_snowman','',g);const e=E('span','etk',g);
  g.onpointerdown=()=>{if(api.bitti||g.dataset.k)return;if(i!=c){salla(g);return}g.dataset.k=1;c++;if(c<n){e.textContent=c*2;zipla(g)}else{e.textContent='?';sec(api,[n*2-1,n*2,n*2+2],n*2,'Son çiftte kaç kardan adam oldu?');api.kazanEk=()=>{e.textContent=n*2}}}}}
];
document.querySelectorAll('.oyun').forEach(kutu=>{const i=+kutu.dataset.g,h3=kutu.querySelector('h3'),st=kutu.querySelector('.sahne'),so=kutu.querySelector('.sonuc'),tk=kutu.querySelector('.tekrar'),ok=kutu.querySelector('.ok-okti');
 function kur(){st.querySelectorAll(':scope>*:not(.ok-okti)').forEach(e=>e.remove());so.textContent='';tk.hidden=true;
  const api={st,bitti:false,soru:t=>h3.textContent=t,mesaj:t=>so.textContent=t,
   kazan(){if(api.bitti)return;api.bitti=true;api.dur&&api.dur();api.kazanEk&&api.kazanEk();so.textContent=OV[Math.random()*5|0]+' 🎉';tk.hidden=false;zipla(ok);konfeti(st)},
   yanlis(t){so.textContent=t||'Bir daha dene! 💪';salla(ok)}};kutu._api=api;OY[i](st,api)}
 tk.onclick=()=>{kutu._api&&kutu._api.dur&&kutu._api.dur();kur()};
 const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();kur()}},{threshold:.3});io.observe(kutu)});
function konfeti(st){const C=['#ff5a7a','#ffc928','#4fc3f7','#7cd36b','#b48cff'];for(let j=0;j<26;j++){const p=E('i','konf',st);p.style.background=C[j%5];p.style.left=R(10,90)+'%';
 p.animate([{transform:'translateY(0) rotate(0)',opacity:1},{transform:`translate(${R(-60,60)}px,${R(160,300)}px) rotate(${R(-400,400)}deg)`,opacity:0}],{duration:R(900,1500),easing:'ease-out'}).onfinish=()=>p.remove()}}
})();
