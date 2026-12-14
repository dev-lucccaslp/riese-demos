(()=>{
const d=document,h=d.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,G=!!(window.gsap&&window.ScrollTrigger)&&!RM;
h.classList.add('js');
const REC=/[?&]rec/.test(location.search);if(REC)h.classList.add('rec','loaded');
const WA='5551995640090',wa=t=>'https://wa.me/'+WA+'?text='+encodeURIComponent(t);
const PORT=innerWidth/innerHeight<.9;
const seg=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));

/* abertura: some quando a página carregou (mínimo de 0,9 s para a marca aparecer) */
const t0=performance.now(),open=()=>setTimeout(()=>h.classList.add('loaded'),Math.max(0,900-(performance.now()-t0)));
d.readyState==='complete'?open():addEventListener('load',open);setTimeout(()=>h.classList.add('loaded'),4000);

/* WhatsApp: todo link com data-wa vira conversa com a mensagem pronta */
/* a Lume é fictícia e o número é o da Riese: toda mensagem deixa claro que veio da demonstração */
const DEMO='Olá! Vi a demonstração do site da Lume Estética e quero um site assim para o meu negócio.';
d.querySelectorAll('[data-wa]').forEach(a=>{a.href=wa(DEMO);a.target='_blank';a.rel='noopener'});

/* agendar: monta a mensagem a partir das escolhas (não é sistema de reservas, só abre o WhatsApp) */
const ag=d.querySelector('[data-ag]');
if(ag){const send=ag.querySelector('[data-send]');
 const upd=()=>{const t=[...ag.querySelectorAll('input[type=checkbox]:checked')].map(i=>i.value),p=ag.querySelector('input[name=p]:checked');
  const lista=t.length?t.length>1?t.slice(0,-1).join(', ')+' e '+t[t.length-1]:t[0]:'uma avaliação';
  send.href=wa('Olá! Testei a demonstração do site da Lume Estética. Num site real, o cliente mandaria: "Tenho interesse em '+lista+'. Melhor período: '+(p?p.value:'qualquer')+'." Quero um site assim para o meu negócio.')};
 ag.addEventListener('change',upd);upd()}

/* cabeçalho ganha fundo depois do topo */
const hdr=d.querySelector('.hdr');const hs=()=>hdr.classList.toggle('solid',scrollY>40);addEventListener('scroll',hs,{passive:true});addEventListener('load',hs);hs();

/* revelar ao entrar na tela */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
d.querySelectorAll('.rv').forEach(el=>REC?el.classList.add('in'):io.observe(el));

/* rolagem suave */
let lenis=null;
if(G&&window.Lenis){lenis=new Lenis({lerp:.09,smoothWheel:true});lenis.on('scroll',ScrollTrigger.update);
 gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
 d.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');if(id.length<2)return;const el=d.querySelector(id);if(!el)return;e.preventDefault();lenis.scrollTo(el,{offset:-60})}))}

/* CENA 1 · progresso do hero (0 a 1 enquanto ele está fixo na tela) */
const hero=d.querySelector('.hero');
const heroP=()=>{const r=hero.getBoundingClientRect(),run=hero.offsetHeight-innerHeight;return run>0?Math.max(0,Math.min(1,-r.top/run)):0};

/* sequência de quadros: só liga se o primeiro quadro existir (seq/H001.webp no computador, seq/h001.webp no celular).
   Sem quadros, o hero fica com a foto (img/hero.webp) ou com a arte em CSS. */
const SN=72,first=(PORT?'seq/m/':'seq/d/')+'001.webp',probe=new Image();
probe.onload=()=>{if(!window.Seq)return;const cvs=d.getElementById('seq');cvs.style.transition='none';cvs.style.opacity=0;
 /* a capa em alta resolução fica parada no topo; a câmera (quadros) entra quando a pessoa começa a rolar */
 Seq({canvas:'#seq',after:p=>{cvs.style.opacity=seg(p,.04,.16)},first:PORT?'h':'H',bg:null,blend:true,dprMax:1.5,
 sets:{H:{n:SN,pre:'seq/d/',only:'land'},h:{n:SN,pre:'seq/m/',only:'port',mstep:1}},
 progress:heroP,plan:p=>({layers:[{set:PORT?'h':'H',f:seg(p,0,.85),fit:PORT?'contain':undefined}]})})};
probe.src=first;

if(G){
 gsap.registerPlugin(ScrollTrigger);
 /* hero: a luz se move, o título abre espaço, os chips sobem */
 const tl=gsap.timeline({scrollTrigger:{trigger:hero,start:'top top',end:'bottom bottom',scrub:.6}});
 tl.to('.o1',{xPercent:-25,yPercent:30,scale:1.25,ease:'none'},0)
   .to('.o2',{xPercent:40,yPercent:-35,ease:'none'},0)
   .to('.o3',{scale:2.2,opacity:.9,ease:'none'},0)
   .to('.hero h1 .ln:nth-child(1)',{xPercent:PORT?0:-8,ease:'none'},0)
   .to('.hero h1 .ln:nth-child(3)',{xPercent:PORT?0:8,ease:'none'},0)
   .to('.chips-float li',{y:i=>-60-i*40,stagger:.05,ease:'none'},0)
   .to('.hero-copy',{opacity:0,y:-40,ease:'none'},.72)
   .to('.cue',{opacity:0,ease:'none'},0);

 const mm=gsap.matchMedia();
 /* CENA 2 · computador: o trilho de cards anda na horizontal enquanto a seção fica fixa */
 mm.add('(min-width:861px)',()=>{const tr=d.querySelector('.track'),dist=()=>tr.scrollWidth-innerWidth+40;
  gsap.to(tr,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:'.trat-pin',start:'top top',end:()=>'+='+dist(),pin:true,scrub:.6,invalidateOnRefresh:true}})});
 /* fotos: parallax leve dentro da moldura */
 d.querySelectorAll('.ph img').forEach(im=>gsap.fromTo(im,{yPercent:-6},{yPercent:6,ease:'none',scrollTrigger:{trigger:im.parentElement,start:'top bottom',end:'bottom top',scrub:true}}));
 d.querySelectorAll('.g').forEach((g,i)=>gsap.from(g,{y:60+i%2*40,opacity:0,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:g,start:'top 88%'}}));
 gsap.from('.ft-giant',{yPercent:40,opacity:0,ease:'none',scrollTrigger:{trigger:'footer',start:'top bottom',end:'bottom bottom',scrub:true}});
 addEventListener('load',()=>ScrollTrigger.refresh());
}
})();
