/* Orla Açaí · comportamento da página (demo Riese IT) */
(()=>{
const d=document,h=d.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,G=!!(window.gsap&&window.ScrollTrigger)&&!RM;
const seg=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a))),io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,lerp=(a,b,t)=>a+(b-a)*t;
const WA='5551995640090',DEMO='Olá! Vi o site demonstração da Orla Açaí e quero um site assim.';
const wa=extra=>'https://wa.me/'+WA+'?text='+encodeURIComponent(extra?DEMO+'\n\nPedido de teste: '+extra:DEMO);
d.querySelectorAll('[data-wa]').forEach(a=>{a.href=wa(a.dataset.wa?'1x '+a.dataset.wa:'')});

/* ---------- abertura curta: a marca se desenha e some ---------- */
const L=d.querySelector('.loader');let delay=0;
// ?p=0.99 abre o hero já naquele ponto, sem a abertura (usado para tirar o print do portfólio)
const SHOT=parseFloat(new URLSearchParams(location.search).get('p'));
if(L){if(RM||SHOT>=0){L.remove()}else{delay=1500;Promise.race([d.fonts?d.fonts.ready:Promise.resolve(),new Promise(r=>setTimeout(r,500))]).then(()=>L.classList.add('go'));
 setTimeout(()=>{L.classList.add('out');h.classList.add('loaded')},1500);setTimeout(()=>L.remove(),2300)}}

/* ---------- cabeçalho, menu, botão flutuante ---------- */
const hdr=d.querySelector('.hdr'),mb=d.querySelector('.menu-btn'),waf=d.querySelector('.wa-float');
let lenis=null,tick=false;
// o cabeçalho só ganha fundo depois que o hero (fixo por 3 telas) termina
const heroEnd=()=>window.__heroEnd||innerHeight*.9;
const onScroll=()=>{tick=false;const y=scrollY;hdr.classList.toggle('scrolled',y>heroEnd()-hdr.offsetHeight);waf.classList.toggle('on',y>innerHeight*.5)};
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();
const setMenu=o=>{h.classList.toggle('nav-open',o);mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Fechar menu':'Abrir menu');if(lenis)o?lenis.stop():lenis.start()};
mb.addEventListener('click',()=>setMenu(!h.classList.contains('nav-open')));
d.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape'&&h.classList.contains('nav-open'))setMenu(false)});

/* ---------- revelar ao entrar na tela ---------- */
const startRv=()=>{const els=d.querySelectorAll('.rv');if(!('IntersectionObserver' in window)||RM){els.forEach(e=>e.classList.add('in'));return}
 const ob=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ob.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
 els.forEach((e,i)=>{const sib=[...e.parentElement.children].filter(x=>x.classList.contains('rv'));e.style.setProperty('--d',Math.min(4,sib.indexOf(e))*70+'ms');ob.observe(e)})};
setTimeout(startRv,delay?delay-300:0);

/* ---------- aberto agora / ano ---------- */
const now=new Date(),day=now.getDay(),mins=now.getHours()*60+now.getMinutes();
const st=d.querySelector('[data-hours]');
if(st){const H=JSON.parse(st.dataset.hours);let open=false;const chk=(r,off)=>(r||[]).forEach(([a,b])=>{const[ah,am]=a.split(':').map(Number),[bh,bm]=b.split(':').map(Number);let s=ah*60+am,e=bh*60+bm;if(e<=s)e+=1440;if(mins+off>=s&&mins+off<e)open=true});
 chk(H[day],0);chk(H[(day+6)%7],1440);st.classList.add(open?'is-open':'is-closed');st.querySelector('b').textContent=open?'Aberto agora':'Fechado agora'}
d.querySelectorAll('[data-day]').forEach(r=>{if(r.dataset.day.split(',').map(Number).includes(day))r.classList.add('today')});
d.querySelectorAll('[data-y]').forEach(e=>e.textContent=now.getFullYear());

/* ---------- monte o seu: comanda + mensagem pronta ---------- */
const F=d.getElementById('monte');
if(F){const fmt=v=>'R$ '+v.toFixed(2).replace('.',','),list=d.getElementById('tk-list'),tot=d.getElementById('tk-total'),go=d.getElementById('tk-go'),cn=d.getElementById('comp-n');
 const render=()=>{const tam=F.querySelector('[name=tam]:checked'),base=F.querySelector('[name=base]:checked'),cob=F.querySelector('[name=cob]:checked'),comps=[...F.querySelectorAll('[name=comp]:checked')].map(c=>c.value);
  const extra=Math.max(0,comps.length-3),total=+tam.dataset.p+extra*3+(+cob.dataset.p);
  const rows=[['k','1x Açaí '+tam.value,fmt(+tam.dataset.p)],['','Base: '+base.value.toLowerCase(),'']];
  comps.forEach((c,i)=>rows.push(['',c,i<3?'incluso':'+ R$ 3,00']));
  if(cob.value)rows.push(['','Cobertura: '+cob.value.toLowerCase(),'+ R$ 5,00']);
  list.innerHTML=rows.map(([k,a,b])=>`<li class="${k}"><span>${a}</span><span>${b}</span></li>`).join('');
  tot.textContent=fmt(total);
  cn.textContent=comps.length<=3?`${3-comps.length===0?'3 inclusos':'faltam '+(3-comps.length)+' inclusos'} · extra R$ 3`:`${extra} extra${extra>1?'s':''} · + ${fmt(extra*3)}`;
  const msg=`1x Açaí ${tam.value} (${base.value.toLowerCase()})`+(comps.length?`\nComplementos: ${comps.join(', ')}`:'')+(cob.value?`\nCobertura: ${cob.value}`:'')+`\nTotal: ${fmt(total)}\nNome:\nRetirada ou entrega:`;
  go.href=wa(msg)};
 F.addEventListener('change',render);render()}

if(!G){window.__motion={gsap:false};d.querySelector('.hero-fallback').style.objectPosition='50% 45%';return}

/* ================= GSAP + Lenis ================= */
gsap.registerPlugin(ScrollTrigger);h.classList.add('gsap-on');
if(window.Lenis){lenis=new Lenis({duration:1,easing:x=>Math.min(1,1.001-Math.pow(2,-10*x)),smoothWheel:true});h.classList.add('lenis');
 lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
 d.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');if(id.length<2)return;const tg=id==='#topo'?0:d.querySelector(id);if(tg===null)return;e.preventDefault();
  // o hero fica fixo por 3 telas: "Monte o seu" e afins pulam direto, sem tocar a animação inteira
  lenis.scrollTo(tg,{offset:tg?-(hdr.offsetHeight)+1:0,duration:1.2})}))}
window.__motion={gsap:true,lenis};
// faixas de texto andam com o scroll
d.querySelectorAll('[data-mq]').forEach(el=>{const dir=+el.dataset.mq||1;gsap.fromTo(el,{xPercent:dir>0?-28:0},{xPercent:dir>0?0:-28,ease:'none',scrollTrigger:{trigger:el.parentElement,start:'top bottom',end:'bottom top',scrub:true}})});
d.querySelectorAll('[data-count]').forEach(b=>{const o={v:0},n=+b.dataset.count;ScrollTrigger.create({trigger:b,start:'top 88%',once:true,onEnter:()=>gsap.to(o,{v:n,duration:1.4,ease:'power2.out',onUpdate:()=>b.textContent=Math.round(o.v)})})});

/* ---------- HERO: o copo enche com o scroll ----------
   Coordenadas em "unidades de quadro" (vídeo 1280×720). A placa cobre de (-640,-520) a (1920,1240);
   o recorte de cada quadro cobre a faixa x 470–940, y 0–690. Copo: centro x 629, base y 640. */
const A=d.getElementById('hero'),q=s=>A.querySelector(s),copy=q('.hero-copy'),steps=[...A.querySelectorAll('.hero-steps li')],endc=q('.hero-end'),bar=q('.hero-hud .bar i'),hn=q('.hud-n'),cue=q('.hud-cue');
const PORT=innerWidth/innerHeight<.9,N=150;
const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:A,start:'top top',end:()=>'+='+innerHeight*3,pin:true,scrub:true,anticipatePin:1,refreshPriority:10,
 onRefresh:s=>{window.__heroEnd=s.end+A.offsetHeight;onScroll()}}});tl.to({},{duration:1});
// suavização única (com inércia) sobre o progresso da cena: nada de scrub em dobro
const S1={v:0};{let last=performance.now();gsap.ticker.add(()=>{const nw=performance.now(),dt=Math.min(64,nw-last)/16.67;last=nw;const tp=tl.progress();S1.v+=(tp-S1.v)*(1-Math.pow(1-.2,dt));if(Math.abs(tp-S1.v)<1e-4)S1.v=tp})}
const P0=.12,P1=.9,STEPW=[[.015,.63],[.665,.80],[.80,.905],[.915,1.2]];
// celular: onde terminam os textos de cima (botões do início, etapas, cartão final) para o copo nunca ficar embaixo deles
let ctaB=0,txtB=0;const measure=()=>{const c=copy.querySelector('.cta');ctaB=c?copy.offsetTop+c.offsetTop+c.offsetHeight:0;
 txtB=Math.max(endc.offsetTop+endc.offsetHeight,...steps.map(li=>li.parentElement.offsetTop+li.offsetHeight))};
measure();d.fonts&&d.fonts.ready.then(measure);addEventListener('resize',measure);
function geo(p,W,H){const port=W/H<.9;let k,cx,base;
 if(!port){k=Math.max(H*.93/640,H*.6/500);cx=W*(W/H>1.5?.68:.7);base=H*.93}
 else{const kA=Math.min((H*.94-(ctaB+26))/414,W*.56/200),kB=Math.min(H*.94/640,W*.56/200),kC=Math.min((H*.94-(txtB+14))/525,kB);
  const e1=io(seg(p,.03,.14)),f=seg(p,P0,P1),e2=io(seg(f,.6,.7));k=lerp(lerp(kA,kB,e1),kC,e2);cx=W/2;base=H*.94}
 return{k,fx:cx-629*k,fy:base-640*k,cx}}
const WORD='AÇAÍ';let wordFont='';
function drawWord(ctx,W,H,g,p){const port=W/H<.9;const size=port?Math.min(W*.44,H*.3):Math.min(H*.44,W*.3);
 const f=`800 ${size.toFixed(0)}px "Bricolage Grotesque", system-ui, sans-serif`;ctx.font=f;try{ctx.fontStretch='condensed'}catch(e){}
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#97a267';
 const y=g.fy+(port?400:420)*g.k-p*H*.05;ctx.fillText(WORD,g.cx,y)}
function dom(p){const c=io(seg(p,.03,.11));copy.style.opacity=(1-c).toFixed(3);copy.style.transform=PORT?`translateY(${(-30*c).toFixed(1)}px)`:`translateY(calc(-44% - ${(40*c).toFixed(1)}px))`;copy.style.pointerEvents=c>.5?'none':'';
 const f=seg(p,P0,P1);let cur=0;
 steps.forEach((li,i)=>{const[a,b]=STEPW[i],o=seg(f,a,a+.05)*(1-seg(f,b-.04,b))*(1-seg(p,.9,.922));if(o>.5)cur=i;li.style.opacity=o.toFixed(3);li.style.translate=`0 ${((1-seg(f,a,a+.06))*26-seg(f,b-.04,b)*20).toFixed(1)}px`});
 const e=io(seg(p,.928,.97));endc.style.opacity=e.toFixed(3);endc.style.translate=`0 ${(26*(1-e)).toFixed(1)}px`;endc.classList.toggle('on',e>.5);endc.querySelector('a').tabIndex=e>.5?0:-1;
 bar.style.transform=`scaleX(${p.toFixed(4)})`;hn.textContent=p>.93?'✓':'0'+(cur+1);cue&&(cue.style.opacity=(1-seg(p,.01,.05)).toFixed(3))}
window.Seq&&Seq({canvas:'#seq',bg:'#cfdb5e',first:PORT?'p':'P',dprMax:1.75,
 // celular usa os mesmos quadros (1,5×, mais nítidos), carregando 1 a cada 2
 sets:{P:{file:'seq/plate.webp?v=1',n:1,only:'land'},p:{file:'seq/plate.webp?v=1',n:1,only:'port'},O:{pre:'seq/d/o',n:N,only:'land',q:'?v=2'},o:{pre:'seq/d/o',n:N,mstep:2,only:'port',q:'?v=2'}},
 progress:()=>SHOT>=0?Math.min(1,SHOT):S1.v,
 plan:(p,W,H,port)=>{const g=geo(p,W,H),k=g.k,f=seg(p,P0,P1);
  return{key:[p.toFixed(4),W,H],layers:[
   {set:port?'p':'P',f:0,r:[g.fx-640*k,g.fy-520*k,2560*k,1760*k]},
   {op:'multiply',fn:ctx=>drawWord(ctx,W,H,g,p)},
   {set:port?'o':'O',f,r:[g.fx+470*k,g.fy,470*k,690*k]}]}},
 after:p=>dom(p)});
dom(0);
addEventListener('load',()=>ScrollTrigger.refresh());
})();
