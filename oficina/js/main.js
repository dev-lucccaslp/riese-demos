/* Torque Box · comportamento da página (demo Riese IT) */
(()=>{
const d=document,h=d.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,G=!!(window.gsap&&window.ScrollTrigger)&&!RM;
const seg=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a))),io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const WA='5551995640090',DEMO='Olá! Vi o site demonstração da Torque Box e quero um site assim.';
const wa=extra=>'https://wa.me/'+WA+'?text='+encodeURIComponent(extra?DEMO+'\n\n'+extra:DEMO);
d.querySelectorAll('[data-wa]').forEach(a=>a.href=wa(''));
const SHOT=parseFloat(new URLSearchParams(location.search).get('p'));
const brl=v=>'R$ '+Math.round(v).toLocaleString('pt-BR');

/* abertura: o torquímetro sobe até travar */
const L=d.querySelector('.loader');let delay=0;
if(L){if(RM||SHOT>=0)L.remove();else{delay=1500;const nm=L.querySelector('[data-ld]');
 Promise.race([d.fonts?d.fonts.ready:Promise.resolve(),new Promise(r=>setTimeout(r,500))]).then(()=>{L.classList.add('go');const t0=performance.now();
  (function run(t){const k=Math.min(1,(t-t0)/1100);nm.textContent=String(Math.round(io(k)*110)).padStart(3,'0')+' N·m';if(k<1)requestAnimationFrame(run)})(t0)});
 setTimeout(()=>L.classList.add('out'),1500);setTimeout(()=>L.remove(),2300)}}

const hdr=d.querySelector('.hdr'),mb=d.querySelector('.menu-btn'),waf=d.querySelector('.wa-float');let lenis=null,tick=false;
const onScroll=()=>{tick=false;const y=scrollY,he=window.__heroEnd||innerHeight;hdr.classList.toggle('scrolled',y>he-hdr.offsetHeight);waf.classList.toggle('on',y>he-innerHeight*.6)};
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();
const setMenu=o=>{h.classList.toggle('nav-open',o);mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Fechar menu':'Abrir menu');if(lenis)o?lenis.stop():lenis.start()};
mb.addEventListener('click',()=>setMenu(!h.classList.contains('nav-open')));d.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});

setTimeout(()=>{const els=d.querySelectorAll('.rv');if(!('IntersectionObserver' in window)||RM){els.forEach(e=>e.classList.add('in'));return}
 const ob=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ob.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
 els.forEach(e=>{const sib=[...e.parentElement.children].filter(x=>x.classList.contains('rv'));e.style.setProperty('--d',Math.min(4,sib.indexOf(e))*80+'ms');ob.observe(e)})},delay?delay-300:0);

const now=new Date(),day=now.getDay(),mins=now.getHours()*60+now.getMinutes(),st=d.querySelector('[data-hours]');
if(st){const H=JSON.parse(st.dataset.hours);let open=false;(H[day]||[]).forEach(([a,b])=>{const[ah,am]=a.split(':').map(Number),[bh,bm]=b.split(':').map(Number);if(mins>=ah*60+am&&mins<bh*60+bm)open=true});st.classList.add(open?'is-open':'is-closed');st.querySelector('b').textContent=open?'Aberta agora':'Fechada agora'}
d.querySelectorAll('[data-day]').forEach(r=>{if(r.dataset.day.split(',').map(Number).includes(day))r.classList.add('today')});
d.querySelectorAll('[data-y]').forEach(e=>e.textContent=now.getFullYear());

/* ---------- serviços: foto fixa troca e o checklist vai sendo marcado ---------- */
const figs=[...d.querySelectorAll('.svc-media figure')],arts=[...d.querySelectorAll('.sv')];
const tickAll=a=>{if(a.dataset.done)return;a.dataset.done=1;[...a.querySelectorAll('.chk li')].forEach((li,i)=>setTimeout(()=>li.classList.add('ok'),RM?0:180+i*140))};
if('IntersectionObserver' in window){
 const act=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const i=+e.target.dataset.i;figs.forEach((f,j)=>f.classList.toggle('on',j===i))}}),{rootMargin:'-45% 0px -45% 0px'});
 const chk=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){tickAll(e.target);chk.unobserve(e.target)}}),{rootMargin:'0px 0px -30% 0px',threshold:.15});
 arts.forEach(a=>{act.observe(a);chk.observe(a)})}else arts.forEach(tickAll);

/* ---------- orçamento rápido ---------- */
const form=d.getElementById('q-form'),qa=d.getElementById('q-a'),qb=d.getElementById('q-b'),qm=d.getElementById('q-meta'),qg=d.getElementById('q-gauge'),go=d.getElementById('q-go'),model=d.getElementById('q-model');
const r10=v=>Math.round(v/10)*10;
function quote(){const car=form.querySelector('[name=car]:checked'),k=+car.dataset.k,sv=[...form.querySelectorAll('[name=sv]:checked')];
 if(!sv.length){qa.textContent='—';qb.textContent='—';qm.textContent='Escolha ao menos um serviço';qg.style.transform='scaleX(0)';go.href=wa('');go.setAttribute('aria-disabled','true');return}
 let a=0,b=0,hr=0;sv.forEach(i=>{a+=+i.dataset.a*k;b+=+i.dataset.b*k;hr+=+i.dataset.h});a=r10(a);b=r10(b);
 qa.textContent=brl(a);qb.textContent=brl(b);
 const hh=hr%1?String(hr).replace('.',',')+' h':hr+' h';qm.textContent=`${sv.length} ${sv.length>1?'serviços':'serviço'} · cerca de ${hh} de oficina`;
 qg.style.transform=`scaleX(${Math.min(1,b/4200).toFixed(3)})`;go.removeAttribute('aria-disabled');
 const m=model.value.trim();
 go.href=wa(`Orçamento de teste:\nCarro: ${car.value}${m?' — '+m:''}\nServiços: ${sv.map(i=>i.value).join(', ')}\nEstimativa do site: ${brl(a)} a ${brl(b)}`)}
form.addEventListener('change',quote);model.addEventListener('input',quote);quote();

if(!G){window.__motion={gsap:false};const H0=d.getElementById('hero');H0.querySelectorAll('.co,.leaders').forEach(c=>c.style.display='none');   // sem animação: quadro final pronto
 H0.querySelector('[data-nm]').textContent='110';H0.querySelector('.spec-bar i').style.transform='none';H0.querySelector('.spec-st').textContent='pinça travada';return}
gsap.registerPlugin(ScrollTrigger);
if(window.Lenis){lenis=new Lenis({duration:1.1,easing:x=>Math.min(1,1.001-Math.pow(2,-10*x)),smoothWheel:true});h.classList.add('lenis');
 lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
 d.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');if(id.length<2)return;const tg=id==='#topo'?0:d.querySelector(id);if(tg===null)return;e.preventDefault();lenis.scrollTo(tg,{offset:tg?-hdr.offsetHeight+1:0,duration:1.2})}))}
window.__motion={gsap:true,lenis};

/* ---------- HERO: o freio se monta, com cotas de ficha técnica ----------
   Unidades de quadro 1280×720. Placa = fundo amarelo sem as peças (margem 640×520); recorte = faixa STRIP (1,25×).
   SPAN = x da pinça solta (início) até a borda do disco; ANC = onde cada cota aponta no freio montado. */
const HC={top:88,bot:622,SPAN:[218,850],PX:640,PY:520,STRIP:[200,70,860,640],N:130};
const ANC={disc:[612,165],cal:[452,300],pad:[497,342],hub:[588,305]};
const A=d.getElementById('hero'),q=s=>A.querySelector(s),copy=q('.hero-copy'),svg=q('.leaders'),spec=q('.hero-spec'),nmEl=q('[data-nm]'),bar=q('.spec-bar i'),stx=q('.spec-st');
const COS=[...A.querySelectorAll('.co')].map(el=>({el,k:el.dataset.co}));
const NS='http://www.w3.org/2000/svg',mk=(t,at)=>{const e=d.createElementNS(NS,t);for(const k in at)e.setAttribute(k,at[k]);svg.appendChild(e);return e};
COS.forEach(c=>{c.ln=mk('polyline',{fill:'none',stroke:'#1c1e21','stroke-width':'1.3'});c.dot=mk('circle',{r:'4.5',fill:'#1c1e21',stroke:'#ffc629','stroke-width':'2'})});
const PORT=innerWidth/innerHeight<.9;
const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:A,start:'top top',end:()=>'+='+innerHeight*2.4,pin:true,scrub:true,anticipatePin:1,refreshPriority:10,
 onRefresh:s=>{window.__heroEnd=s.end+A.offsetHeight;onScroll();lastG=''}}});tl.to({},{duration:1});
const S1={v:0};{let last=performance.now();gsap.ticker.add(()=>{const nw=performance.now(),dt=Math.min(64,nw-last)/16.67;last=nw;const tp=tl.progress();S1.v+=(tp-S1.v)*(1-Math.pow(1-.2,dt));if(Math.abs(tp-S1.v)<1e-4)S1.v=tp})}
const P0=.06,P1=.86;
const SHOW={disc:[.78,.83],hub:[.81,.86],cal:[.85,.89],pad:[.88,.92]};   // a ficha técnica se completa quando o freio termina de montar
let cb=-1;addEventListener('resize',()=>{cb=-1});
function geo(W,H){const port=W/H<.9,[s0,s1]=HC.SPAN,sw=s1-s0,oh=HC.bot-HC.top;let k,fx,fy;
 if(!port){const pad=Math.max(20,(W-1320)/2),copyR=pad+Math.min(520,W*.4),r=W-Math.max(pad,40)-40;
  k=Math.min(H*.68/oh,(r-copyR-40)/sw);fx=r-s1*k;fy=H*.5-(HC.top+HC.bot)/2*k+H*.03}
 else{if(cb<0)cb=copy.offsetTop+copy.offsetHeight;k=Math.max(.2,Math.min(W*.92/sw,(H-118-cb-14)/oh));fx=W/2-(s0+sw/2)*k;fy=H-118-HC.bot*k}   // celular baixo: o freio encolhe para não cobrir os botões
 return{k,fx,fy,port}}
let lastG='';
function layout(g,W,H){const key=[W,H,g.k.toFixed(4)].join();if(key===lastG)return;lastG=key;
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 const P=([x,y])=>[g.fx+x*g.k,g.fy+y*g.k],cal=P(ANC.cal);
 const hdrH=hdr.offsetHeight;
 if(g.port){   // retrato: rótulos à direita, logo acima do freio, com linhas em cotovelo que não se cruzam (ordem = x da peça)
  const order=Object.keys(ANC).sort((a,b)=>ANC[a][0]-ANC[b][0]),step=40,top=g.fy+HC.top*g.k,y0=Math.max(hdrH+20,top-34-(order.length-1)*step);
  COS.forEach(c=>{const i=order.indexOf(c.k),ly=y0+i*step,w=c.el.offsetWidth,lx=W-20-w,[ax,ay]=P(ANC[c.k]),sy=ly+9;
   c.el.style.transform=`translate(${lx.toFixed(1)}px,${ly.toFixed(1)}px)`;
   const pts=ax<lx-30?[[lx-22,sy],[ax,sy],[ax,ay]]:[[ax,ly+24],[ax,ay]];
   c.ln.setAttribute('points',pts.map(p=>p.join(',')).join(' '));c.dot.setAttribute('cx',ax);c.dot.setAttribute('cy',ay);
   c.len=pts.reduce((s,p,j)=>j?s+Math.hypot(p[0]-pts[j-1][0],p[1]-pts[j-1][1]):0,0);c.ln.style.strokeDasharray=c.len});
  return}
 const order=['disc','cal','pad','hub'];
 // coluna de rótulos à esquerda do freio montado (paisagem) ou no alto (retrato)
 const colX=g.port?20:Math.max(Math.max(20,(W-1320)/2),cal[0]-400);
 const y0=g.port?hdrH+28:Math.max(hdrH+30,P(ANC.disc)[1]-70),step=g.port?46:Math.max(84,(P(ANC.hub)[1]+90-y0)/3);
 COS.forEach(c=>{const i=order.indexOf(c.k),ly=y0+i*step;c.el.style.transform=`translate(${colX.toFixed(1)}px,${ly.toFixed(1)}px)`;
  const w=c.el.offsetWidth,[ax,ay]=P(ANC[c.k]),sx=colX+w+14,sy=ly+(g.port?8:10),kx=Math.max(sx+16,ax-46-(3-i)*10);
  c.ln.setAttribute('points',`${sx},${sy} ${kx},${sy} ${ax},${ay}`);c.dot.setAttribute('cx',ax);c.dot.setAttribute('cy',ay);
  c.len=Math.hypot(kx-sx,0)+Math.hypot(ax-kx,ay-sy);c.ln.style.strokeDasharray=c.len;})}
function dom(p,W,H,g){const c=io(seg(p,.03,.1));copy.style.opacity=(1-c).toFixed(3);copy.style.translate=`0 ${(-24*c).toFixed(1)}px`;copy.style.pointerEvents=c>.5?'none':'';
 layout(g,W,H);
 COS.forEach(o=>{const[a,b]=SHOW[o.k],e=seg(p,a,b);o.el.style.opacity=io(seg(e,.35,1)).toFixed(3);o.ln.style.strokeDashoffset=(o.len*(1-io(seg(e,0,.7)))).toFixed(1);o.dot.style.opacity=seg(e,0,.2).toFixed(2)});
 const f=seg(p,P0,P1),nm=Math.round(io(seg(f,.55,1))*110);nmEl.textContent=nm;bar.style.transform=`scaleX(${(nm/110).toFixed(3)})`;
 const done=p>=.9;stx.textContent=done?'pinça travada':f>.55?'apertando a pinça':'montando';spec.classList.toggle('done',done)}
window.Seq&&Seq({canvas:'#seq',bg:'#f2bd27',first:PORT?'p':'P',dprMax:1.75,
 sets:{P:{file:'seq/plate.webp?v=1',n:1,only:'land'},p:{file:'seq/plate.webp?v=1',n:1,only:'port'},O:{pre:'seq/d/o',n:HC.N,only:'land',q:'?v=1'},o:{pre:'seq/d/o',n:HC.N,mstep:2,only:'port',q:'?v=1'}},
 progress:()=>SHOT>=0?Math.min(1,SHOT):S1.v,
 plan:(p,W,H,port)=>{const g=geo(W,H),k=g.k,f=seg(p,P0,P1),[x0,y0,x1,y1]=HC.STRIP;
  return{key:[p.toFixed(4),W,H],layers:[
   {set:port?'p':'P',f:0,r:[g.fx-HC.PX*k,g.fy-HC.PY*k,(1280+2*HC.PX)*k,(720+2*HC.PY)*k]},
   {fn:ctx=>{const top=g.fy-HC.PY*k;if(top<=0)return;const cv=ctx.canvas,s=cv.width/W,py=Math.min(cv.height-1,Math.ceil(top*s)+2);  // retrato: estica a 1ª linha da placa até o topo
     ctx.drawImage(cv,0,py,cv.width,1,0,0,W,py/s+.5)}},
   {set:port?'o':'O',f,r:[g.fx+x0*k,g.fy+y0*k,(x1-x0)*k,(y1-y0)*k]}]}},
 after:p=>{const W=A.clientWidth,H=A.clientHeight;dom(p,W,H,geo(W,H))}});
{const W=A.clientWidth,H=A.clientHeight;dom(0,W,H,geo(W,H))}
addEventListener('resize',()=>{lastG=''});
addEventListener('load',()=>ScrollTrigger.refresh());
})();
